import importlib.util
from pathlib import Path
import sys
import unittest

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "social_scan.py"
SPEC = importlib.util.spec_from_file_location("social_scan", MODULE_PATH)
assert SPEC and SPEC.loader
mod = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = mod
SPEC.loader.exec_module(mod)


def item(title="Iran dùng Starlink", event_id="EV1", status=None, official=None, cred=4, **kw):
    base = {
        "event_id": event_id,
        "title": title,
        "category": "international",
        "platforms": ["rss"],
        "source_urls": [],
        "credibility_score": cred,
        "corroboration": {
            "status": status or "unverified",
            "official_sources": official or [],
        },
    }
    base.update(kw)
    return base


class SocialScanMergeTests(unittest.TestCase):
    def test_second_item_confirmation_is_not_lost(self):
        out = mod.dedupe(
            [
                item(status="unverified", official=["A"]),
                item(status="confirmed", official=["B", "C"]),
            ],
            "2026-12-11",
            "rss",
        )
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["corroboration"]["official_sources"], ["A", "B", "C"])
        # 1 item confirmed + 2 nguồn chính thức phân biệt -> confirmed.
        self.assertEqual(out[0]["verification_status"], "confirmed")

    def test_single_confirmed_declaration_without_evidence_not_upgraded(self):
        out = mod.dedupe([item(status="confirmed", official=[])], "2026-12-11", "rss")
        self.assertEqual(out[0]["verification_status"], "attributed_claim")

    def test_disputed_wins_over_confirmed(self):
        out = mod.dedupe(
            [
                item(status="confirmed", official=["A", "B"]),
                item(status="disputed", official=["C"]),
            ],
            "2026-12-11",
            "rss",
        )
        self.assertEqual(out[0]["verification_status"], "disputed")
        self.assertEqual(out[0]["corroboration"]["official_sources"], ["A", "B", "C"])

    def test_corrected_caps_credibility_at_2(self):
        out = mod.dedupe(
            [item(status="unverified"), item(status="corrected", cred=5)],
            "2026-12-11",
            "rss",
        )
        self.assertEqual(out[0]["verification_status"], "corrected")
        self.assertLessEqual(int(out[0]["credibility_score"]), 2)
        self.assertTrue(out[0]["recency_error"])

    def test_two_independent_confirmed_items(self):
        out = mod.dedupe(
            [item(status="confirmed", official=["A"]), item(status="confirmed", official=["B"])],
            "2026-12-11",
            "rss",
        )
        self.assertEqual(out[0]["verification_status"], "confirmed")


if __name__ == "__main__":
    unittest.main()
