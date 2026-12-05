"""One JSON object per log line, as docs/logging.md lays out, switched on by LOG_FORMAT=json.

Without it the service keeps its plain-text lines for local runs.
"""

from __future__ import annotations

import json
import logging
import os
import sys
import threading
import time
import traceback
from datetime import datetime, timezone
from types import TracebackType
from typing import Any, Optional

TEXT_FORMAT = "%(asctime)s %(levelname)s %(name)s: %(message)s"

# Docker splits a line over 16 KiB into records that no longer parse; these are the caps docs/logging.md sets.
MAX_MESSAGE = 4_000
MAX_ERROR_MESSAGE = 2_000
MAX_STACK = 8_000
MAX_LINE_BYTES = 15_000
TRUNCATED = "...[truncated]"

# Everything a bare LogRecord carries, plus what formatters add to it. Any other attribute came from `extra=`.
_RECORD_ATTRS = frozenset(vars(logging.makeLogRecord({}))) | {"message", "asctime"}


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        try:
            return _line(record)
        except Exception:  # noqa: BLE001 - logging must never raise; say what broke on a line of its own
            return _dumps(
                {
                    "time": _time(time.time()),
                    "level": "error",
                    "message": _cap("Could not format log record: " + _safe_str(record.msg), MAX_MESSAGE),
                    "logger": _safe_str(record.name),
                    "error": _error(*sys.exc_info()),
                }
            )


def configure_logging(level: int = logging.INFO) -> None:
    """JSON lines on stderr when LOG_FORMAT=json, with uncaught exceptions logged as fatal; otherwise plain text."""
    if os.environ.get("LOG_FORMAT") != "json":
        logging.basicConfig(level=level, format=TEXT_FORMAT)
        return
    handler = logging.StreamHandler()
    handler.setFormatter(JsonFormatter())
    # force: a handler installed before this one would write non-JSON lines.
    logging.basicConfig(level=level, handlers=[handler], force=True)
    sys.excepthook = _log_uncaught
    threading.excepthook = _log_uncaught_in_thread


def _log_uncaught(
    exc_type: type[BaseException], exc_value: BaseException, exc_tb: Optional[TracebackType]
) -> None:
    # The interpreter still exits with status 1 once this returns, as with the default hook.
    logging.getLogger("amazon_sync").critical("Uncaught exception", exc_info=(exc_type, exc_value, exc_tb))


def _log_uncaught_in_thread(args: threading.ExceptHookArgs) -> None:
    if args.exc_type is SystemExit:  # the default hook ignores these too
        return
    logging.getLogger("amazon_sync").critical(
        "Uncaught exception in thread %s",
        args.thread.name if args.thread else "?",
        exc_info=(args.exc_type, args.exc_value, args.exc_traceback),
    )


def _line(record: logging.LogRecord) -> str:
    entry: dict[str, Any] = {
        "time": _time(record.created),
        "level": _level(record.levelno),
        "message": _cap(record.getMessage(), MAX_MESSAGE),
        "logger": record.name,
    }
    context = {key: value for key, value in vars(record).items() if key not in _RECORD_ATTRS}
    if record.stack_info:
        context["stack_info"] = _cap(record.stack_info, MAX_STACK, keep_end=True)
    if context:
        entry["context"] = context
    if record.exc_info and record.exc_info[0] is not None:
        entry["error"] = _error(*record.exc_info)

    line = _dumps(entry)
    # ensure_ascii (the default) keeps the line pure ASCII, so its length is its size in bytes.
    if len(line) > MAX_LINE_BYTES and context:
        entry["context"] = {"truncated": True}
        line = _dumps(entry)
    return line


def _dumps(entry: dict[str, Any]) -> str:
    try:
        return json.dumps(entry, default=str, allow_nan=False, separators=(",", ":"))
    except (TypeError, ValueError):
        # Something in context JSON can't hold even through str(): NaN, a non-string dict key, a cycle.
        context = {key: _safe_str(value) for key, value in entry.get("context", {}).items()}
        return json.dumps({**entry, "context": context}, separators=(",", ":"))


def _error(
    exc_type: type[BaseException], exc_value: Optional[BaseException], exc_tb: Optional[TracebackType]
) -> dict[str, str]:
    stack = "".join(traceback.format_exception(exc_type, exc_value, exc_tb)).rstrip("\n")
    return {
        "type": exc_type.__qualname__,
        "message": _cap(_safe_str(exc_value), MAX_ERROR_MESSAGE),
        # The end of a Python traceback holds the failing frame and the exception line, so keep that end.
        "stack": _cap(stack, MAX_STACK, keep_end=True),
    }


def _level(levelno: int) -> str:
    if levelno >= logging.CRITICAL:
        return "fatal"
    if levelno >= logging.ERROR:
        return "error"
    if levelno >= logging.WARNING:
        return "warn"
    if levelno >= logging.INFO:
        return "info"
    if levelno >= logging.DEBUG:
        return "debug"
    return "trace"


def _time(timestamp: float) -> str:
    return datetime.fromtimestamp(timestamp, timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _cap(text: str, limit: int, *, keep_end: bool = False) -> str:
    if len(text) <= limit:
        return text
    room = limit - len(TRUNCATED)
    return TRUNCATED + text[-room:] if keep_end else text[:room] + TRUNCATED


def _safe_str(value: object) -> str:
    try:
        return str(value)
    except Exception:  # noqa: BLE001 - a broken __str__ must not break the log line
        return f"<{type(value).__qualname__}: str() failed>"
