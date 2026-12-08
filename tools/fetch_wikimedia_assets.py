#!/usr/bin/env python3
"""
fetch_wikimedia_assets.py — turn wikimedia_search_images results into validated,
attributed project assets for the Remotion pipeline (stdlib-only).

The MCP tool (server `wikimedia-image-search`, tool `wikimedia_search_images`)
returns a THUMBNAIL url, a Special:Redirect description url, and license metadata.
This tool derives the ORIGINAL file url, downloads it, validates HTTP status /
content type / magic bytes / dimensions, dedupes, and writes ONE canonical
per-project manifest with full attribution.

It never picks images and never calls the MCP itself: the agent does the visual
research, chooses the beat-to-image mapping, and passes the chosen raw results
in a spec. Failed downloads are RECORDED, never silently swapped for another image.

Spec (JSON):
{
  "project": "short-27-roadmarkings",
  "out_dir": "media/projects/short-27-roadmarkings/images",   // optional; default shown
  "manifest": "media/projects/short-27-roadmarkings/assets_manifest.json", // optional
   "assets": [
     {
       "beat": "REVEAL 2 — glass beads close-up",
       "review": "metadata-only",                 // or "manual" when uncertain
       "filename": "glass-microspheres.jpg",      // optional; slugified title if omitted
       "result": { ...ONE raw wikimedia_search_images result... },
       "license_name": "Public domain",           // optional manual overrides
       "author": "Cjp24",
       "original_file_url": "https://upload.wikimedia.org/...",
       "file_page_url": "https://commons.wikimedia.org/wiki/File:Glass_microspheres.jpg",

       // OPTIONAL explanation-plan fields (all pass through to the canonical manifest).
       // Fill these from the visual explanation plan in .claude/skills/source-wikimedia-images.
       "scene_id": "scene_04",
       "narration_segment": "...",
       "duration": 2.5,
       "explanation_goal": "What the viewer should understand",
       "visual_subject": "Glass beads embedded in a retroreflective marking",
       "visual_type": "microscopy",
       "visual_description": "What must appear on screen",
       "visual_action": "What changes or moves during this scene",
       "search_query": "road marking glass beads microscopy",
       "asset_source": "wikimedia",               // wikimedia | existing_asset | remotion_graphic
       "explanation_reason": "Why this visual explains the narration",
       "edit_plan": "Crop to subject, clinical grade, slow push-in, spotlight the region",
       "composition": "image+overlay",            // image+overlay | subject+supporting-graphic
                                                   // | split-comparison | layered-cinematic
       "edited_asset": "projects/<proj>/images/edited/window-graded.jpg"
     }
   ]
}

Usage (from repo root):
  python3 tools/fetch_wikimedia_assets.py spec.json
  python3 tools/fetch_wikimedia_assets.py spec.json --force --allow-restricted
"""
import argparse
import datetime as _dt
import hashlib
import html
import json
import os
import re
import struct
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "faceless-shorts-creator/1.0 (Wikimedia asset sourcing; contact: project owner)"
MAX_BYTES = 80 * 1024 * 1024
SCHEMA = "wikimedia-assets-v1"

RESTRICTED = re.compile(r"non-?commercial|\bnc\b|no-?deriv|\bnd\b", re.I)
SHARE_ALIKE = re.compile(r"share.?alike|\bsa\b", re.I)
UNRESTRICTED = re.compile(r"^cc0|public domain|^pd\b|no rights reserved", re.I)

# Optional visual-explanation-plan fields, passed through from the spec into the
# canonical manifest. Empty/absent fields are omitted so older specs stay unchanged.
EXPLANATION_FIELDS = (
    "scene_id", "narration_segment", "duration", "explanation_goal",
    "visual_subject", "visual_type", "visual_description", "visual_action",
    "search_query", "asset_source", "selected_asset", "explanation_reason",
    "edit_plan", "composition", "edited_asset",
)


def clean_text(value):
    if not value:
        return ""
    text = html.unescape(str(value))
    text = re.sub(r"<[^>]+>", " ", text)
    return " ".join(text.split())


def original_url(thumb_url):
    """https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Name.jpg/330px-Name.jpg
       -> https://upload.wikimedia.org/wikipedia/commons/c/cd/Name.jpg"""
    if not thumb_url:
        return ""
    parts = urllib.parse.urlsplit(thumb_url)
    path = parts.path
    marker = "/commons/thumb/"
    if marker not in path:
        return urllib.parse.urlunsplit(("https", "upload.wikimedia.org", path, "", ""))
    prefix, tail = path.split(marker, 1)
    segments = tail.split("/")
    if len(segments) < 3:
        raise ValueError(f"unexpected Wikimedia thumb url: {thumb_url}")
    original_path = prefix + "/commons/" + "/".join(segments[:-1])
    return urllib.parse.urlunsplit(("https", "upload.wikimedia.org", original_path, "", ""))


THUMB_WIDTHS = (640, 800, 1024, 1280, 1920, 2560, 3840, 4096)


def widened_thumbs(thumb_url, needed):
    """MCP-documented fallback: its thumb url may be widened up to the original width.
    Returns candidate urls of the SAME image, largest-needed first, for hosts where
    upload.wikimedia.org is rate-limited."""
    if not thumb_url:
        return []
    match = re.search(r"/\d+px-", thumb_url)
    if not match:
        return []
    widths = [w for w in THUMB_WIDTHS if w >= needed] or [THUMB_WIDTHS[-1]]
    return [thumb_url[:match.start()] + f"/{w}px-" + thumb_url[match.end():] for w in widths]


def download_image(candidates):
    """Try original first, then the MCP's widened thumbnail urls (same image)."""
    errors = []
    for label, url in candidates:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as resp:
                ctype = resp.headers.get("Content-Type", "")
                data = resp.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                raise ValueError("file exceeds 80 MB safety cap")
            mime, width, height = probe_image(data)
            if not ctype.startswith("image/") and "octet-stream" not in ctype:
                raise ValueError(f"unexpected Content-Type: {ctype}")
            return {"data": data, "mime": mime, "width": width, "height": height,
                    "source": label, "url": url}
        except Exception as exc:
            errors.append(f"{label}: {type(exc).__name__}: {exc}")
    raise RuntimeError(" | ".join(errors))


def file_page_url(title):
    name = str(title or "").replace(" ", "_")
    return "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(name, safe="_().,-'")


def extension_of(url, fallback=".jpg"):
    path = urllib.parse.urlsplit(url or "").path
    ext = os.path.splitext(path)[1].lower()
    return ext if ext in {".jpg", ".jpeg", ".png", ".gif", ".webp", ".tif", ".tiff", ".svg"} else fallback


def slugify(title):
    slug = re.sub(r"[^a-z0-9]+", "-", clean_text(title).lower()).strip("-")
    return slug or "wikimedia-asset"


def probe_image(data):
    """Return (mime, width, height) from magic bytes; raise ValueError if not an image."""
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
        w, h = struct.unpack(">II", data[16:24])
        return "image/png", w, h
    if data[:6] in (b"GIF87a", b"GIF89a") and len(data) >= 10:
        w, h = struct.unpack("<HH", data[6:10])
        return "image/gif", w, h
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
                i += 2
                continue
            seg_len = struct.unpack(">H", data[i + 2:i + 4])[0]
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
                          0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return "image/jpeg", w, h
            i += 2 + seg_len
        raise ValueError("JPEG has no readable SOF dimensions")
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        chunk = data[12:16]
        if chunk == b"VP8X" and len(data) >= 30:
            w = 1 + int.from_bytes(data[24:27], "little")
            h = 1 + int.from_bytes(data[27:30], "little")
            return "image/webp", w, h
        idx = data.find(b"\x9d\x01\x2a")
        if idx != -1 and idx + 7 < len(data):
            w = int.from_bytes(data[idx + 3:idx + 5], "little") & 0x3FFF
            h = int.from_bytes(data[idx + 5:idx + 7], "little") & 0x3FFF
            return "image/webp", w, h
    raise ValueError("unrecognised or non-image file (magic bytes)")


def license_status(entry):
    name = entry.get("license_name") or ""
    terms = entry.get("license_usage_terms") or ""
    blob = f"{name} {terms}"
    if RESTRICTED.search(blob):
        return "rejected"
    if SHARE_ALIKE.search(blob):
        return "review"
    if UNRESTRICTED.search(blob):
        return "unrestricted"
    return "review"


def build_entry(asset, project):
    result = asset.get("result") or {}
    license_info = result.get("license") or {}
    title = clean_text(asset.get("title") or result.get("caption") or result.get("title") or "Untitled")
    author = clean_text(asset.get("author") or result.get("artist") or result.get("credit") or "Unknown")
    license_name = clean_text(asset.get("license_name") or license_info.get("name") or "Unknown")
    usage = clean_text(asset.get("license_usage_terms") or license_info.get("usageTerms"))
    lic_url = clean_text(asset.get("license_url") or license_info.get("url"))
    src = asset.get("original_file_url") or original_url(result.get("url"))
    page_title = title
    if not os.path.splitext(title)[1] and extension_of(src):
        page_title = title + extension_of(src)
    page = asset.get("file_page_url") or file_page_url(page_title)
    attribution = clean_text(asset.get("attribution") or (
        f"{title} — {author} — {license_name}" + (f" ({lic_url})" if lic_url else "") +
        f" — Wikimedia Commons: {page}"
    ))
    filename = clean_text(asset.get("filename") or (slugify(title) + extension_of(src)))
    name, ext = os.path.splitext(filename)
    if not ext:
        filename = name + extension_of(src)
    entry = {
        "beat": asset.get("beat") or "",
        "review": asset.get("review") or "metadata-only",
        "status": "pending",
        "title": title,
        "description": clean_text(result.get("description")),
        "date": clean_text(result.get("date")),
        "original_file_url": src,
        "file_page_url": page,
        "description_url": clean_text(result.get("descriptionurl")),
        "author": author,
        "credit": clean_text(result.get("credit")),
        "license_name": license_name,
        "license_usage_terms": usage,
        "license_url": lic_url,
        "license_status": license_status({"license_name": license_name, "license_usage_terms": usage}),
        "attribution": attribution,
        "downloaded_filename": filename,
        "expected_width": result.get("width"),
        "expected_height": result.get("height"),
    }
    for key in EXPLANATION_FIELDS:
        value = asset.get(key)
        if value not in (None, ""):
            entry[key] = value
    return entry


def load_manifest(path):
    if not os.path.exists(path):
        return {"schema": SCHEMA, "project": "", "generated_by": os.path.relpath(os.path.abspath(__file__), ROOT),
                "updated_at": "", "assets": []}
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    if data.get("schema") != SCHEMA:
        raise SystemExit(f"Refusing to extend {path}: unexpected schema {data.get('schema')!r}")
    return data


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("spec", help="JSON spec of chosen MCP results")
    ap.add_argument("--force", action="store_true", help="re-download even if the file already exists")
    ap.add_argument("--allow-restricted", action="store_true",
                    help="download NC/ND assets anyway (NOT recommended for an edited video)")
    args = ap.parse_args()

    with open(args.spec, encoding="utf-8") as fh:
        spec = json.load(fh)
    project = spec.get("project")
    if not project:
        raise SystemExit("spec must set 'project'")
    out_dir = spec.get("out_dir") or os.path.join("media", "projects", project, "images")
    manifest_path = spec.get("manifest") or os.path.join(
        os.path.dirname(out_dir.rstrip("/")), "assets_manifest.json")
    out_abs = out_dir if os.path.isabs(out_dir) else os.path.join(ROOT, out_dir)
    man_abs = manifest_path if os.path.isabs(manifest_path) else os.path.join(ROOT, manifest_path)
    os.makedirs(out_abs, exist_ok=True)

    manifest = load_manifest(man_abs)
    manifest["project"] = project
    manifest["updated_at"] = _dt.datetime.now(_dt.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    seen_urls = {a.get("original_file_url") for a in manifest["assets"]}
    seen_hashes = {a.get("sha256") for a in manifest["assets"] if a.get("sha256")}

    failures = []
    for raw in spec.get("assets", []):
        entry = build_entry(raw, project)
        entry["path"] = os.path.join(out_dir, entry["downloaded_filename"])
        if entry["license_status"] == "rejected" and not args.allow_restricted:
            entry["status"] = "rejected"
            entry["download_error"] = "license has NC/ND restrictions; use --allow-restricted only if you accept the risk"
            manifest["assets"].append(entry)
            failures.append(entry)
            print(f"REJECT {entry['beat']}: {entry['license_name']}")
            continue
        if entry["original_file_url"] in seen_urls and not args.force:
            entry["status"] = "skipped"
            entry["download_error"] = "duplicate original_file_url already in manifest"
            manifest["assets"].append(entry)
            print(f"SKIP   {entry['beat']}: duplicate URL")
            continue
        dest = os.path.join(out_abs, entry["downloaded_filename"])
        try:
            needed = max(entry.get("expected_width") or 0, entry.get("expected_height") or 0, 1280)
            candidates = [("original", entry["original_file_url"])]
            candidates += [("thumbnail-fallback", u) for u in widened_thumbs(
                (raw.get("result") or {}).get("url"), needed)]
            got = download_image(candidates)
            data, mime, width, height = got["data"], got["mime"], got["width"], got["height"]
            entry["download_source"] = got["source"]
            entry["download_url_used"] = got["url"]
            if got["source"] != "original":
                entry["download_note"] = ("upload.wikimedia.org unavailable; used the MCP "
                                          "thumbnail url widened to full resolution (same image)")
            digest = hashlib.sha256(data).hexdigest()
            if digest in seen_hashes and not args.force:
                entry["status"] = "skipped"
                entry["download_error"] = "duplicate bytes (sha256) already in manifest"
                entry["width"], entry["height"] = width, height
                entry["size_bytes"], entry["sha256"] = len(data), digest
                manifest["assets"].append(entry)
                print(f"SKIP   {entry['beat']}: duplicate bytes")
                continue
            if os.path.exists(dest) and not args.force:
                name, ext = os.path.splitext(entry["downloaded_filename"])
                entry["downloaded_filename"] = f"{name}-2{ext}"
                entry["path"] = os.path.join(out_dir, entry["downloaded_filename"])
                dest = os.path.join(out_abs, entry["downloaded_filename"])
            with open(dest, "wb") as fh:
                fh.write(data)
            entry.update(status="ok", mime=mime, width=width, height=height,
                         size_bytes=len(data), sha256=digest, download_error=None)
            if not entry.get("selected_asset"):
                entry["selected_asset"] = entry["path"]
            exp_w, exp_h = entry.get("expected_width"), entry.get("expected_height")
            if exp_w and exp_h and (abs(width - exp_w) > 2 or abs(height - exp_h) > 2):
                entry["dimension_note"] = f"downloaded {width}x{height} vs reported {exp_w}x{exp_h}"
            seen_urls.add(entry["original_file_url"])
            seen_hashes.add(digest)
            print(f"OK     {entry['beat']}: {entry['downloaded_filename']} {width}x{height} {len(data)//1024}KB [{entry['license_status']}]")
        except Exception as exc:
            entry["status"] = "failed"
            entry["download_error"] = f"{type(exc).__name__}: {exc}"
            failures.append(entry)
            print(f"FAIL   {entry['beat']}: {entry['download_error']}", file=sys.stderr)
        manifest["assets"].append(entry)

    with open(man_abs, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    print(f"\nmanifest: {man_abs}  ({len(manifest['assets'])} entries, {len(failures)} need attention)")
    if failures:
        print("Failed/rejected assets were RECORDED, not replaced. Re-search and add a new entry.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
