#!/usr/bin/env python3
"""Render QA stills for the ticker upgrade — DEMO data only, output to output/ticker-qa/.

Never used for production. Uses the dedicated TickerDemo composition.
Run from project root. Renders sequentially (concurrency 1) for 8GB Macs.
"""
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "output", "ticker-qa")
BRAVE = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"

BASE = {
    "tickerSnapshotAt": "2026-11-30T01:00:00Z",
}

def item(id_, category, label, value, detail="DỮ LIỆU MINH HỌA", valid="2099-01-01T00:00:00Z"):
    return {
        "id": id_, "category": category, "label": label, "value": value,
        "detail": detail, "sourceName": "DEMO", "sourceUrl": "https://example.invalid/",
        "observedAt": "2026-11-30T01:00:00Z", "fetchedAt": "2026-11-30T01:00:00Z",
        "validUntil": valid, "status": "verified",
    }

CASES = {
    "01-kinh-te": {**BASE, "edition": "vietnam", "category": "kinh-te",
        "title": "Demo: kinh tế", "tickerMode": "marquee",
        "tickerItems": [item("g", "gold", "GIÁ VÀNG SJC · DEMO", "MUA 000 · BÁN 000"), item("f", "fuel", "RON95 · DEMO", "00000")]},
    "02-thoi-tiet": {**BASE, "edition": "vietnam", "category": "thoi-tiet",
        "title": "Demo: thời tiết", "tickerMode": "marquee",
        "tickerItems": [item("hn", "weather", "HÀ NỘI", "00°C", "ĐẠI DIỆN · DEMO"),
                        item("dn", "weather", "ĐÀ NẴNG", "00°C", "ĐẠI DIỆN · DEMO"),
                        item("hcm", "weather", "TP.HCM", "00°C", "ĐẠI DIỆN · DEMO")]},
    "03-cong-nghe": {**BASE, "edition": "world", "category": "cong-nghe",
        "title": "Demo: công nghệ quốc tế", "tickerMode": "marquee",
        "tickerItems": [item("g", "gold", "GIÁ VÀNG · DEMO", "000")]},
    "04-stale": {**BASE, "edition": "vietnam", "category": "kinh-te",
        "title": "Demo: dữ liệu hết hạn", "tickerMode": "marquee",
        "tickerItems": [item("x", "gold", "HẾT HẠN · DEMO", "000", valid="2020-01-02T00:00:00Z")]},
    "05-static": {**BASE, "edition": "world", "category": "context",
        "title": "Demo: một item", "tickerMode": "static",
        "tickerItems": [item("c", "context", "BỐI CẢNH · DEMO", "số liệu minh họa")]},
}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, props in CASES.items():
        fd, path = tempfile.mkstemp(suffix=".json")
        os.close(fd)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(props, f, ensure_ascii=False)
        dest = os.path.join(OUT, name + ".png")
        cmd = [
            "npx", "remotion", "still", "src/index.ts", "TickerDemo", dest,
            "--frame=90", f"--props={path}",
            f"--browser-executable={BRAVE}", "--log=error",
        ]
        print("->", name)
        subprocess.run(cmd, cwd=os.path.join(ROOT, "remotion"), check=True)
        os.remove(path)
    print("QA stills ->", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()
