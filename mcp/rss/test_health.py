"""T-09 / B-01 regression tests cho validate_feed_health.

Chạy: python3 -m unittest mcp.rss.test_health  (từ repo root)
hoặc: cd mcp/rss && python3 -m unittest test_health
"""
from __future__ import annotations

import json
import os
import sys
import tempfile
import unittest
import urllib.error
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))

import server  # noqa: E402
import international  # noqa: E402


SAMPLE = {
    "rss_url": "https://example.com/rss",
    "publisher": "Example",
    "source_id": "ex",
    "country": "US",
    "source_type": "rss",
    "source_tier": "secondary",
    "last_checked": "2026-12-10T00:00:00Z",
}


class CheckOneFeedTest(unittest.TestCase):
    def test_network_error_does_not_disable_source(self):
        with mock.patch.object(server, "fetch_feed", side_effect=urllib.error.URLError("timeout")):
            r = server._check_one_feed(SAMPLE, "2026-12-11T00:00:00Z", 8)
        self.assertEqual(r["error_class"], "network")
        self.assertFalse(r["disable_candidate"])
        self.assertEqual(r["feed_status"], "unhealthy_network")

    def test_http_error_is_disable_candidate(self):
        with mock.patch.object(server, "fetch_feed", side_effect=urllib.error.HTTPError("url", 503, "err", None, None)):
            r = server._check_one_feed(SAMPLE, "2026-12-11T00:00:00Z", 8)
        self.assertEqual(r["error_class"], "http")
        self.assertTrue(r["disable_candidate"])
        self.assertEqual(r["http_status"], 503)

    def test_ok_feed_resets_failures(self):
        health = {"newest_utc": "2026-12-11T00:00:00Z", "entry_count": 3, "has_dates": True}
        with mock.patch.object(server, "fetch_feed", return_value=([], health)):
            r = server._check_one_feed(SAMPLE, "2026-12-11T01:00:00Z", 8)
        self.assertEqual(r["error_class"], "ok")
        self.assertEqual(r["feed_status"], "healthy")
        self.assertFalse(r["disable_candidate"])


class TimeAndDedupeTest(unittest.TestCase):
    def test_within_hours_rejects_missing_date(self):
        self.assertFalse(international.within_hours({"headline_original": "x"}, 24))
        self.assertTrue(international.within_hours({"headline_original": "x"}, 0))

    def test_hours_to_int_seven_day_aliases(self):
        for value in ("7 ngày", "7 ngày qua", "7d", "1 tuần", "1w"):
            self.assertEqual(international.hours_to_int(value), 168, value)

    def test_title_key_keeps_vietnamese_letters(self):
        a = international._title_key("Thủ tướng Chính phủ họp")
        b = international._title_key("Thu tuong Chinh phu hop")
        self.assertEqual(a, b)
        self.assertIn("thu tuong", a)

    def test_topic_sort_before_limit(self):
        # B-02: limit=2 nhưng item politics đứng cuối vẫn phải được ưu tiên.
        items = [
            {"headline_original": "world one", "topic": "world"},
            {"headline_original": "world two", "topic": "world"},
            {"headline_original": "politics one", "topic": "international_politics"},
        ]
        politics = [i for i in items if i.get("topic") == "international_politics"]
        rest = [i for i in items if i.get("topic") != "international_politics"]
        limited = server._limit(politics + rest, 2)
        self.assertEqual(limited[0]["topic"], "international_politics")


class AtomicRegistryWriteTest(unittest.TestCase):
    def test_write_is_replace_and_parseable(self):
        with tempfile.TemporaryDirectory() as td:
            target = Path(td) / "registry.json"
            with mock.patch.object(server, "REGISTRY_PATH", target):
                server._write_registry_atomic({"sources": [SAMPLE]})
            data = json.loads(target.read_text(encoding="utf-8"))
            self.assertEqual(data["sources"][0]["source_id"], "ex")
            # Không để lại file tạm
            self.assertEqual(list(Path(td).glob(".registry-*.tmp")), [])


if __name__ == "__main__":
    unittest.main()
