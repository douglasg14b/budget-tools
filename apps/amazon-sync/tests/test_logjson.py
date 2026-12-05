"""JSON log lines (docs/logging.md). Imports nothing that needs botocore or amazonorders."""

from __future__ import annotations

import io
import json
import logging
import os
import sys
import threading
import unittest
from unittest import mock

from amazon_sync import logjson
from amazon_sync.logjson import JsonFormatter, configure_logging
from amazon_sync.server import build_server

ALLOWED_KEYS = {"time", "level", "message", "logger", "context", "error"}
TIME = r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$"


class JsonFormatterTest(unittest.TestCase):
    def setUp(self):
        self.stream = io.StringIO()
        handler = logging.StreamHandler(self.stream)
        handler.setFormatter(JsonFormatter())
        self.logger = logging.getLogger("test.logjson")
        self.logger.handlers = [handler]
        self.logger.propagate = False
        self.logger.setLevel(1)

    def tearDown(self):
        self.logger.handlers = []
        self.logger.propagate = True
        self.logger.setLevel(logging.NOTSET)

    def line(self) -> str:
        """The one line written since the last call, checked against the contract."""
        lines = self.stream.getvalue().split("\n")
        self.stream.seek(0)
        self.stream.truncate()
        self.assertEqual(lines[-1], "")
        self.assertEqual(len(lines), 2, lines)
        line = lines[0]
        self.assertNotIn("\r", line)
        self.assertLessEqual(len(line.encode("utf-8")), logjson.MAX_LINE_BYTES)
        entry = json.loads(line)
        self.assertLessEqual(set(entry), ALLOWED_KEYS)
        self.assertRegex(entry["time"], TIME)
        self.assertIn(entry["level"], {"trace", "debug", "info", "warn", "error", "fatal"})
        return line

    def entry(self) -> dict:
        return json.loads(self.line())

    def test_plain_record(self):
        self.logger.info("hello %s", "world")
        entry = self.entry()
        del entry["time"]
        self.assertEqual(entry, {"level": "info", "message": "hello world", "logger": "test.logjson"})

    def test_levels(self):
        cases = [
            (5, "trace"),
            (logging.DEBUG, "debug"),
            (logging.INFO, "info"),
            (25, "info"),
            (logging.WARNING, "warn"),
            (logging.ERROR, "error"),
            (logging.CRITICAL, "fatal"),
        ]
        for levelno, level in cases:
            with self.subTest(levelno=levelno):
                self.logger.log(levelno, "x")
                self.assertEqual(self.entry()["level"], level)

    def test_exception_becomes_one_line_error(self):
        try:
            raise ValueError("bad\nvalue")
        except ValueError:
            self.logger.exception("it failed")
        entry = self.entry()
        self.assertEqual((entry["level"], entry["message"]), ("error", "it failed"))
        self.assertEqual(entry["error"]["type"], "ValueError")
        self.assertEqual(entry["error"]["message"], "bad\nvalue")
        stack = entry["error"]["stack"]
        self.assertTrue(stack.startswith("Traceback (most recent call last):\n"))
        self.assertIn('raise ValueError("bad\\nvalue")', stack)
        self.assertTrue(stack.endswith("ValueError: bad\nvalue"))
        self.assertNotIn("context", entry)

    def test_error_type_is_qualified_name(self):
        class Inner(Exception):
            pass

        try:
            raise Inner("x")
        except Inner:
            self.logger.exception("x")
        self.assertEqual(self.entry()["error"]["type"], "JsonFormatterTest.test_error_type_is_qualified_name.<locals>.Inner")

    def test_extra_goes_under_context(self):
        self.logger.info("x", extra={"order_id": "123-4", "count": 3, "stamp": _Stamp(), "tags": {2}})
        entry = self.entry()
        self.assertEqual(entry["context"], {"order_id": "123-4", "count": 3, "stamp": "stamp", "tags": "{2}"})

    def test_context_json_cannot_hold_is_stringified(self):
        cycle = []
        cycle.append(cycle)
        self.logger.info("x", extra={"nan": float("nan"), "tuple_keys": {(1, 2): "a"}, "cycle": cycle, "ok": "fine"})
        self.assertEqual(
            self.entry()["context"],
            {"nan": "nan", "tuple_keys": "{(1, 2): 'a'}", "cycle": "[[...]]", "ok": "fine"},
        )

    def test_stack_info_goes_under_context(self):
        self.logger.info("x", stack_info=True)
        self.assertTrue(self.entry()["context"]["stack_info"].startswith("Stack (most recent call last):\n"))

    def test_caps(self):
        try:
            raise RuntimeError("START" + "e" * 9_000 + "END")
        except RuntimeError:
            self.logger.exception("m" * 10_000)
        entry = self.entry()
        self.assertEqual(len(entry["message"]), logjson.MAX_MESSAGE)
        self.assertTrue(entry["message"].endswith(logjson.TRUNCATED))
        self.assertEqual(len(entry["error"]["message"]), logjson.MAX_ERROR_MESSAGE)
        self.assertTrue(entry["error"]["message"].startswith("START"))
        stack = entry["error"]["stack"]
        self.assertEqual(len(stack), logjson.MAX_STACK)
        # The end is kept: that's where the failing frame and the exception line are.
        self.assertTrue(stack.startswith(logjson.TRUNCATED))
        self.assertTrue(stack.endswith("eeeEND"))

    def test_oversized_context_is_replaced(self):
        self.logger.info("x", extra={"blob": "b" * 20_000, "small": 1})
        self.assertEqual(self.entry()["context"], {"truncated": True})

    def test_size_counts_escaped_non_ascii(self):
        # 3,000 characters, but each one is 6 bytes on the line once escaped.
        self.logger.info("x", extra={"text": "é" * 3_000})
        self.assertEqual(self.entry()["context"], {"truncated": True})

        self.logger.info("café")
        line = self.line()
        self.assertTrue(line.isascii())
        self.assertEqual(json.loads(line)["message"], "café")

    def test_bad_format_args_never_raise(self):
        self.logger.info("needs %s and %s", "one")
        entry = self.entry()
        self.assertEqual(entry["level"], "error")
        self.assertEqual(entry["logger"], "test.logjson")
        self.assertEqual(entry["message"], "Could not format log record: needs %s and %s")
        self.assertEqual(entry["error"]["type"], "TypeError")

    def test_exception_with_broken_str(self):
        try:
            raise _BrokenStr()
        except _BrokenStr:
            self.logger.exception("x")
        self.assertEqual(self.entry()["error"]["message"], "<_BrokenStr: str() failed>")


class ConfigureLoggingTest(unittest.TestCase):
    def setUp(self):
        root = logging.getLogger()
        self.saved = (root.handlers[:], root.level, sys.excepthook, threading.excepthook)
        root.handlers = []  # so basicConfig(force=True) has nothing of the runner's to close

    def tearDown(self):
        root = logging.getLogger()
        handlers, level, sys.excepthook, threading.excepthook = self.saved
        root.handlers = handlers
        root.setLevel(level)

    def configure(self, **env):
        clean = {key: value for key, value in os.environ.items() if key != "LOG_FORMAT"}
        with mock.patch.dict(os.environ, {**clean, **env}, clear=True):
            configure_logging()
        (handler,) = logging.getLogger().handlers
        stream = io.StringIO()
        handler.setStream(stream)
        return handler, stream

    def test_plain_text_without_env(self):
        handler, stream = self.configure()
        self.assertNotIsInstance(handler.formatter, JsonFormatter)
        self.assertEqual(handler.formatter._fmt, logjson.TEXT_FORMAT)
        self.assertEqual(logging.getLogger().level, logging.INFO)
        self.assertIs(sys.excepthook, self.saved[2])
        self.assertIs(threading.excepthook, self.saved[3])

    def test_json_with_env(self):
        handler, stream = self.configure(LOG_FORMAT="json")
        self.assertIsInstance(handler.formatter, JsonFormatter)
        logging.getLogger("amazon_sync.x").info("up")
        logging.getLogger("amazon_sync.x").debug("hidden")
        (line,) = stream.getvalue().splitlines()
        self.assertEqual(json.loads(line)["message"], "up")

    def test_uncaught_exceptions_log_fatal(self):
        handler, stream = self.configure(LOG_FORMAT="json")
        try:
            raise KeyError("boom")
        except KeyError:
            sys.excepthook(*sys.exc_info())
        thread = threading.Thread(target=_recurse, args=(0, RuntimeError("from a thread")), name="worker")
        thread.start()
        thread.join()

        main, worker = (json.loads(line) for line in stream.getvalue().splitlines())
        self.assertEqual((main["level"], main["message"], main["error"]["type"]), ("fatal", "Uncaught exception", "KeyError"))
        self.assertEqual((worker["level"], worker["message"]), ("fatal", "Uncaught exception in thread worker"))
        self.assertEqual(worker["error"]["message"], "from a thread")


class ServerHandleErrorTest(unittest.TestCase):
    def test_logs_instead_of_printing(self):
        server = build_server(object(), "127.0.0.1", 0)
        try:
            with self.assertLogs("amazon_sync.server", logging.ERROR) as logs, mock.patch("sys.stderr", io.StringIO()) as err:
                try:
                    raise ConnectionResetError("reset by peer")
                except ConnectionResetError:
                    server.handle_error(None, ("10.0.0.5", 51000))
        finally:
            server.server_close()
        (record,) = logs.records
        self.assertEqual(record.getMessage(), "Error handling a request from 10.0.0.5")
        self.assertIs(record.exc_info[0], ConnectionResetError)
        self.assertEqual(err.getvalue(), "")


class _Stamp:
    def __str__(self):
        return "stamp"


class _BrokenStr(Exception):
    def __str__(self):
        raise RuntimeError("no str")


def _recurse(depth: int, error: Exception) -> None:
    if depth == 0:
        raise error
    _recurse(depth - 1, error)


if __name__ == "__main__":
    unittest.main()
