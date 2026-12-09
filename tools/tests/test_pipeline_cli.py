import importlib.util
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("pipeline", ROOT / "pipeline.py")
pipeline = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(pipeline)


class PipelineCliTests(unittest.TestCase):
    def test_episode_slug_is_constrained(self):
        self.assertTrue(pipeline.valid_slug("why-mirrors-reverse"))
        self.assertFalse(pipeline.valid_slug("../outside"))
        self.assertFalse(pipeline.valid_slug("UPPERCASE"))

    def test_api_json_response_decodes(self):
        self.assertEqual(pipeline.decode_api_body('{"ok":true}', "application/json", "/api/status", 200), {"ok": True})

    def test_api_html_fallback_has_actionable_error(self):
        with self.assertRaisesRegex(pipeline.PipelineError, "returned HTML instead of JSON"):
            pipeline.decode_api_body("<!DOCTYPE html>", "text/html", "/api/episodes", 200)

    def test_unknown_content_type_does_not_get_parsed_as_json(self):
        with self.assertRaisesRegex(pipeline.PipelineError, "not JSON"):
            pipeline.decode_api_body("upstream proxy page", "text/plain", "/api/jobs", 502)


if __name__ == "__main__":
    unittest.main()
