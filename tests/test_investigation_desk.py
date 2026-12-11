"""T-11 / B-12 regression tests cho investigation_desk.

Chạy: python3 -m unittest tests.test_investigation_desk
"""
from __future__ import annotations

import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import investigation_desk as desk  # noqa: E402


def make_source(url: str) -> dict:
    return {
        "publisher": "Example News",
        "url": url,
        "title": "Test article",
        "published_at": "2026-12-10T00:00:00Z",
        "accessed_at": "2026-12-11T00:00:00Z",
    }


def make_candidate(cid: str) -> dict:
    return {
        "candidate_id": cid,
        "event_title": f"Event {cid}",
        "category": "Kinh tế",
        "priority_score": 3,
        "original_sources": [make_source(f"https://example.com/{cid}")],
        "corroborating_sources": [],
        "official_sources": [],
        "unresolved_questions": [],
        "factual_conflicts": [],
        "verification_status": "unverified",
        "editorial_angle": " angle",
        "recommended_style": "breaking",
        "publication_status": "new",
    }


class SaveTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)
        self.patcher = mock.patch.object(desk, "RESEARCH", self.base)
        self.patcher.start()

    def tearDown(self):
        self.patcher.stop()
        self.tmp.cleanup()

    def test_refuse_overwrite_without_force(self):
        desk.save("2026-12-11", desk.empty_store("2026-12-11"))
        with self.assertRaises(FileExistsError):
            desk.save("2026-12-11", desk.empty_store("2026-12-11"))

    def test_atomic_write_leaves_no_temp_files(self):
        desk.save("2026-12-11", desk.empty_store("2026-12-11"))
        day = self.base / "2026-12-11"
        self.assertEqual(list(day.glob(".candidates-*.tmp")), [])
        self.assertTrue(json.loads((day / "candidates.json").read_text())["candidates"] == [])

    def test_update_flag_allows_in_place_change(self):
        store = desk.empty_store("2026-12-11")
        desk.save("2026-12-11", store)
        store["candidates"].append(make_candidate("C-01"))
        p = desk.save("2026-12-11", store, update=True)
        self.assertEqual(len(json.loads(p.read_text())["candidates"]), 1)


class CmdAddTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)
        self.patcher = mock.patch.object(desk, "RESEARCH", self.base)
        self.patcher.start()

    def tearDown(self):
        self.patcher.stop()
        self.tmp.cleanup()

    def _args(self, file: Path, force: bool = False):
        import argparse
        return argparse.Namespace(date="2026-12-11", file=str(file), force=force)

    def test_batch_with_invalid_item_writes_nothing(self):
        good = make_candidate("C-01")
        bad = make_candidate("C-02")
        bad["priority_score"] = 9  # invalid
        f = self.base / "batch.json"
        f.write_text(json.dumps([good, bad]), encoding="utf-8")

        rc = desk.cmd_add(self._args(f))
        self.assertEqual(rc, 2)
        path = self.base / "2026-12-11" / "candidates.json"
        self.assertFalse(path.exists())

    def test_valid_batch_persists_all(self):
        f = self.base / "batch.json"
        f.write_text(json.dumps([make_candidate("C-01"), make_candidate("C-02")]), encoding="utf-8")
        rc = desk.cmd_add(self._args(f))
        self.assertEqual(rc, 0)
        data = json.loads((self.base / "2026-12-11" / "candidates.json").read_text())
        self.assertEqual(len(data["candidates"]), 2)

    def test_second_add_requires_force(self):
        f1 = self.base / "one.json"
        f1.write_text(json.dumps([make_candidate("C-01")]), encoding="utf-8")
        desk.cmd_add(self._args(f1))
        f2 = self.base / "two.json"
        f2.write_text(json.dumps([make_candidate("C-02")]), encoding="utf-8")
        rc = desk.cmd_add(self._args(f2))
        self.assertEqual(rc, 2)
        rc = desk.cmd_add(self._args(f2, force=True))
        self.assertEqual(rc, 0)
        data = json.loads((self.base / "2026-12-11" / "candidates.json").read_text())
        self.assertEqual(len(data["candidates"]), 2)


if __name__ == "__main__":
    unittest.main()
