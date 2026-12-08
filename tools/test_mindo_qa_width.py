#!/usr/bin/env python3
"""Regression test for the mindo_qa.py width-shadowing defect.

Bug: Gate 4's loop did `w = json.load(*.words.json)`, overwriting the `w`
video-width int set by Gate 1. Result: technical-qa.json `width` held a list of
word-timing dicts and qa-report.md Gate 1 read `[{'w': ...}...x1920, ...]`.

This test:
  1. Proves the OLD pattern reproduces the corruption from real artifacts
     (negative control — must show width becomes a list).
  2. Runs the CURRENT mindo_qa.py on a real job and asserts the real outputs
     have integer width/height and a clean Gate 1 markdown line.
  3. Asserts a static source guard: Gate 4 must not assign to `video_width`.

Run from repo root: python3 tools/test_mindo_qa_width.py
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOB = "charging-cable-bead"          # real job with real *.words.json artifacts
QA_DIR = os.path.join(ROOT, "jobs", JOB, "07-qa")
QA_SCRIPT = os.path.join(ROOT, "tools", "mindo_qa.py")


def check_negative_control():
    """Old behavior: w from ffprobe, then w reassigned by the Gate 4 loop."""
    words_files = sorted(
        f for f in os.listdir(os.path.join(ROOT, "jobs", JOB, "03-tts", "lines"))
        if f.endswith(".words.json")
    )
    assert words_files, "no real word-timing artifacts available for negative control"
    w = 1080  # what Gate 1 used to set
    for name in words_files:                # exactly the old loop pattern
        w = json.load(open(os.path.join(ROOT, "jobs", JOB, "03-tts", "lines", name),
                           encoding="utf-8"))
    assert isinstance(w, list), "old code unexpectedly did not corrupt width"
    assert w and isinstance(w[0], dict) and "w" in w[0], "word shape changed"
    print(f"PASS negative control: old pattern reproduces corrupted width "
          f"({len(w)} word entries, type={type(w).__name__})")


def check_static_guard():
    src = open(QA_SCRIPT, encoding="utf-8").read()
    # The corrupted version used `w = json.load(...)` in Gate 4.
    bad = re.search(r"for\s+wf\s+in\s+.*words\.json.*?\n\s*w\s*=\s*json\.load",
                    src, re.S)
    assert not bad, "old shadowing pattern still present in mindo_qa.py"
    assert "video_width = int(ffprobe(video, \"v:0\", \"width\"))" in src
    assert "\"width\": video_width" in src
    assert "{video_width}x{video_height}" in src
    print("PASS static guard: no `w` assignment in Gate 4; video_width used in outputs")


def check_real_qa_outputs():
    """Run current QA on a real render; inspect the files it actually wrote."""
    subprocess.run([sys.executable, QA_SCRIPT, JOB], cwd=ROOT, check=True)

    tech = json.load(open(os.path.join(QA_DIR, "technical-qa.json"), encoding="utf-8"))
    assert type(tech["width"]) is int, f"width is {type(tech['width']).__name__}: {tech['width']!r}"
    assert type(tech["height"]) is int, f"height is {type(tech['height']).__name__}"
    assert tech["width"] == 1080, f"expected 1080, got {tech['width']}"
    assert tech["height"] == 1920, f"expected 1920, got {tech['height']}"
    assert tech["checks"]["resolution_1080x1920"] is True

    # Word data lives in frame-manifest.json narration_segments per the existing schema.
    fm = json.load(open(os.path.join(QA_DIR, "frame-manifest.json"), encoding="utf-8"))
    assert isinstance(fm.get("narration_segments"), list) and fm["narration_segments"]

    md = open(os.path.join(QA_DIR, "qa-report.md"), encoding="utf-8").read()
    gate1 = next(l for l in md.splitlines() if "Gate 1 Technical" in l)
    assert "1080x1920" in gate1, f"Gate 1 line corrupted: {gate1}"
    assert "[{" not in gate1, f"word array leaked into Gate 1 line: {gate1}"
    print(f"PASS real QA outputs: width={tech['width']}, height={tech['height']}; "
          f"Gate 1 line clean: {gate1.strip()}")


if __name__ == "__main__":
    check_negative_control()
    check_static_guard()
    check_real_qa_outputs()
    print("ALL REGRESSION CHECKS PASSED")
