import importlib.util
from pathlib import Path
import tempfile
import unittest
import sys

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts" / "youtube_analytics_audit.py"
SPEC = importlib.util.spec_from_file_location("youtube_analytics_audit", MODULE_PATH)
assert SPEC and SPEC.loader
mod = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = mod
SPEC.loader.exec_module(mod)


class YouTubeAnalyticsAuditTests(unittest.TestCase):
    def test_current_export_reports_short_feed_share_and_no_rpm(self):
        csv_text = (
            "Traffic source,Average percentage viewed (%),Views,Watch time (hours),"
            "Average view duration,Thumbnail impressions,Thumbnail click-through rate (%)\n"
            "Total,68.15,5734,52.3414,0:01:02,243,2.88\n"
            "Shorts feed,68.62,5650,52.0026,0:01:03,,\n"
        )
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "traffic.csv"
            path.write_text(csv_text, encoding="utf-8")
            result = mod.audit_traffic(path, "test")
        self.assertEqual(result.total_views, "5734")
        self.assertEqual(result.shorts_feed_views, "5650")
        self.assertAlmostEqual(float(result.shorts_feed_share_percent), (5650 / 5734) * 100, places=8)
        self.assertIsNone(result.rpm_value)
        self.assertTrue(any("RPM" in item for item in result.missing_metrics))

    def test_rpm_is_derived_only_when_revenue_and_views_exist_together(self):
        csv_text = (
            "Traffic source,Views,Estimated revenue\n"
            "Total,2000,2400\n"
            "Shorts feed,1900,\n"
        )
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "revenue.csv"
            path.write_text(csv_text, encoding="utf-8")
            result = mod.audit_traffic(path, "test")
        self.assertEqual(float(result.rpm_value), 1200.0)
        self.assertEqual(result.estimated_revenue, "2400")

    def test_duration_render_does_not_invent_missing_values(self):
        self.assertEqual(mod.fmt_duration("1:02"), "1 phút 02 giây")
        self.assertEqual(mod.fmt_duration("0:01:02"), "1 phút 02 giây")
        self.assertEqual(mod.fmt_duration(None), "Chưa có dữ liệu")

    def test_thousands_separator_is_not_a_decimal_separator(self):
        # B-16: English YouTube CSV exports use "," for thousands.
        self.assertEqual(mod.parse_decimal("1,234"), mod.Decimal("1234"))
        self.assertEqual(mod.parse_decimal("1,234,567"), mod.Decimal("1234567"))
        self.assertEqual(mod.parse_decimal("12,5"), mod.Decimal("12.5"))
        self.assertEqual(mod.parse_decimal("1.234,5"), mod.Decimal("1234.5"))
        self.assertEqual(mod.parse_decimal("1,234.5"), mod.Decimal("1234.5"))
        self.assertEqual(mod.parse_decimal("5734"), mod.Decimal("5734"))

    def test_thousands_grouping_does_not_inflate_rpm_by_1000x(self):
        csv_text = (
            "Traffic source,Views,Estimated revenue\n"
            "Total,\"1,234\",\"1,234\"\n"
            "Shorts feed,\"1,200\",\n"
        )
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "thousands.csv"
            path.write_text(csv_text, encoding="utf-8")
            result = mod.audit_traffic(path, "test")
        self.assertEqual(result.total_views, "1234")
        # revenue 1234 / views 1234 * 1000 = RPM 1000, not 1,000,000 or 1.
        self.assertEqual(float(result.rpm_value), 1000.0)


if __name__ == "__main__":
    unittest.main()
