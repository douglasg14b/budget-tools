# Log format

In production every service writes **one JSON object per line** to stdout/stderr. Coolify's log drain (Fluent Bit,
config in the Home-Lab repo under `servers/coolify/log-aggregation/`) parses any line that is a JSON object into
fields, so a record is always one line, including exceptions with stack traces. Without this, Docker ships each line
of a stack trace as its own record.

JSON output is switched on by `LOG_FORMAT=json`, which `docker-compose-prod.yml` sets on `migrator`, `api`, `scorer`,
`amazon-sync` and `web` (where only the TLS entrypoint, `docker/generate-self-signed-cert.sh`, reads it). Without it, they keep their human-readable output for local runs. Two services are set up
differently:

- `web`: nginx's access log is always JSON (`log_format json_access` in `apps/web/nginx.conf`). The health check's
  `/healthz` is not logged at all.
- `cloudflared`: `TUNNEL_LOG_OUTPUT=json` switches on its own JSON format. It shares `time`, `level` and `message`, but
  its `time` has no milliseconds, it puts its own fields at the top level (`connIndex`, `ip`, `event`, `status`, ...),
  and its `error` is a string. OpenObserve flattens nested objects into underscore-joined columns, so our `error`
  object should land as `error_type`, `error_message` and `error_stack` beside cloudflared's `error` string. That
  has not been checked against a real OpenObserve yet.

| Service | Where it is wired up |
| --- | --- |
| `api`, `migrator` | `import '@budget-tools/logging/json-console'` as the entry point's first import (`packages/logging/src/jsonConsole.ts`). Every `console.*` call becomes one line; uncaught exceptions log at `fatal` and exit 1. |
| `scorer` | `JsonLogFormatter` on Serilog's console sink (`apps/categorization-ai/SessionLog.cs`). The `logs/last-session.log` file stays text. |
| `amazon-sync` | `configure_logging()` in `amazon_sync/logjson.py`, plus hooks for uncaught exceptions and the HTTP server's request errors. |
| `web` | `log_format json_access` in `apps/web/nginx.conf`. |
| `cloudflared` | `TUNNEL_LOG_OUTPUT=json` in `docker-compose-prod.yml`. |

## Fields

```json
{"time":"2026-12-04T21:48:38.995Z","level":"error","message":"receipt extract failed","logger":"receipts","context":{"id":"r_123"},"error":{"type":"TypeError","message":"x is undefined","stack":"TypeError: x is undefined\n    at ..."}}
```

| Field | Type | Present | Meaning |
| --- | --- | --- | --- |
| `time` | string | always | ISO 8601, UTC, milliseconds, `Z` suffix. |
| `level` | string | always | One of `trace`, `debug`, `info`, `warn`, `error`, `fatal`. Nothing else. |
| `message` | string | always | The human-readable line. |
| `logger` | string | optional | Where it came from: Python logger name, Serilog `SourceContext`, `nginx.access`. |
| `context` | object | optional | Every other structured value. Never merged into the top level. |
| `error` | object | optional | `{ "type", "message", "stack" }`, all strings. `stack` is the full multi-line trace, escaped. |

Nothing else goes at the top level. The drain and OpenObserve already use `log`, `source`, `container_name`,
`container_name_full`, `container_id`, `_timestamp`, `app_stream` and `coolify_*`. All services share one stream,
so a field must keep one type everywhere: `error` is always an object, `context` always an object.

### Levels

| Source | trace | debug | info | warn | error | fatal |
| --- | --- | --- | --- | --- | --- | --- |
| Node (`console.*`) | `trace` | `debug` | `log`, `info` | `warn` | `error` | uncaught exception |
| Python (`logging`) | below `DEBUG` | `DEBUG` | `INFO` | `WARNING` | `ERROR` | `CRITICAL`, uncaught exception |
| .NET (Serilog) | `Verbose` | `Debug` | `Information` | `Warning` | `Error` | `Fatal` |
| nginx access log | | | status below 500 | | status 500 and up | |
| cloudflared (`--output json`) | | `debug` | `info` | `warn` | `error` | `fatal` |

### Size

Docker splits a line longer than 16 KiB into several records, and each piece then fails to parse as JSON. Writers
cap `message` at 4,000 characters, `error.message` at 2,000 and `error.stack` at 8,000, and if the line is still
over 15,000 bytes, replace `context` with `{"truncated": true}`. The caps count characters, so a line made mostly of
escaped or non-ASCII text can still go over; that has not been worth handling.

## What stays plain text

- nginx's error log, which has no JSON format. Its lines are single lines, and the image sets it to `warn` so a
  start does not write a line per worker. Missing files are not logged there (`log_not_found off`); the access log
  already has the 404.
- A runtime crash before the logger is installed (a syntax error, a missing module).
- `transactions-retrieval` runs as a Coolify scheduled task through `docker exec`. Its output goes to the task's
  log in Coolify, not the container's stdout, so the drain never sees it either way.
