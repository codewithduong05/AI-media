import importlib.util
import json
import pathlib
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("studio_qa", ROOT / "tools" / "studio_qa.py")
studio_qa = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(studio_qa)


class StudioQaTests(unittest.TestCase):
    def test_fraction_parser_handles_ffprobe_values(self):
        self.assertEqual(studio_qa.fraction("30/1"), 30.0)
        self.assertEqual(studio_qa.fraction("39.5"), 39.5)
        self.assertIsNone(studio_qa.fraction("N/A"))
        self.assertIsNone(studio_qa.fraction("0/0"))

    def test_check_records_severity_and_repair_policy(self):
        record = studio_qa.check("video_decode", "FAIL", "decode error", severity="critical", fix="rerender")
        self.assertEqual(record["severity"], "critical")
        self.assertEqual(record["recommended_fix"], "rerender")
        self.assertEqual(record["automatic_repair"], "possible")

    def test_qa_decision_distinguishes_failure_review_and_pass(self):
        with tempfile.TemporaryDirectory() as temporary:
            report_dir = pathlib.Path(temporary)
            cases = [
                ([studio_qa.check("decode", "FAIL", "broken")], "FAIL"),
                ([studio_qa.check("voice", "NEEDS_REVIEW", "not listened")], "NEEDS_REVIEW"),
                ([studio_qa.check("decode", "PASS", "decoded")], "PASS"),
            ]
            for checks, expected in cases:
                json_path, markdown_path = studio_qa.write_report(
                    report_dir,
                    "sample-episode",
                    pathlib.Path("sample.mp4"),
                    {"checks": checks, "metrics": {}, "evidence_files": [], "video_sha256": "abc"},
                )
                self.assertEqual(json.loads(json_path.read_text())["status"], expected)
                self.assertIn(f"**Status:** {expected}", markdown_path.read_text())


if __name__ == "__main__":
    unittest.main()
