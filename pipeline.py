#!/usr/bin/env python3
"""Single CLI for the existing MindoMation Local Studio production controller.

The TypeScript Studio controller owns stage execution and persistent jobs. This
stdlib-only CLI is a command-line front end to that same controller plus local
doctor, cache/report, and versioned package operations; it does not maintain a
second orchestration engine.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
STUDIO_DIR = ROOT / "studio"
DATA_FILE = STUDIO_DIR / "data" / "studio.json"
EPISODES_DIR = ROOT / "episodes"
DEFAULT_URL = os.environ.get("STUDIO_URL", "http://127.0.0.1:3099").rstrip("/")
STAGES = (
    "research", "script_writing", "script_review", "visual_direction", "scene_generation",
    "tts_generation", "remotion_implementation", "video_rendering", "quality_assurance", "seo_generation",
)
TERMINAL_JOBS = {"completed", "failed", "cancelled"}

TOOL_REGISTRY: list[dict[str, Any]] = [
    {"name": "opencode", "capability": "research synthesis, script writing/review, visual planning, code generation, semantic QA, SEO", "command": "opencode", "classification": "model-backed; provider may be remote", "cost_type": "depends on selected provider", "requirements": ["OpenCode CLI", "configured provider/model"], "input_schema": {"episode_slug": "lowercase slug", "stage": "production stage", "prompt": "stage-specific instruction"}, "output_schema": {"artifacts": "files under episodes/<slug>/", "exit_code": "integer", "logs": "redacted lines"}, "timeout_seconds": 3600, "retry_policy": "retry transient transport/gateway failures twice; never retry quota/billing/auth failures", "deterministic": False, "uses_ai": True},
    {"name": "node", "capability": "Node.js runtime for Studio, Remotion and local JavaScript tooling", "command": "node", "classification": "local runtime", "cost_type": "local compute", "requirements": ["Node.js on PATH"], "input_schema": {"script": "JavaScript/TypeScript entry point", "arguments": "argument array"}, "output_schema": {"exit_code": "integer", "stdout": "process output"}, "timeout_seconds": 3600, "retry_policy": "do not retry syntax, dependency or build errors without a code change", "deterministic": True, "uses_ai": False},
    {"name": "ffmpeg", "capability": "audio/video conversion, decode, loudness, silence/black-frame analysis, frame sampling, narration mux", "command": "ffmpeg", "classification": "local deterministic tool", "cost_type": "local compute", "requirements": ["ffmpeg executable on PATH", "source media paths"], "input_schema": {"media": "source path(s)", "options": "argument array"}, "output_schema": {"media": "encoded or inspected output", "exit_code": "integer"}, "timeout_seconds": 600, "retry_policy": "retry once only after checking input and available disk", "deterministic": True, "uses_ai": False},
    {"name": "ffprobe", "capability": "media stream, codec, dimensions, FPS, loudness-independent duration inspection", "command": "ffprobe", "classification": "local deterministic tool", "cost_type": "local compute", "requirements": ["ffprobe executable on PATH", "media path"], "input_schema": {"media": "file path"}, "output_schema": {"metadata": "JSON or measured duration", "exit_code": "integer"}, "timeout_seconds": 60, "retry_policy": "retry transient file access once", "deterministic": True, "uses_ai": False},
    {"name": "remotion", "capability": "composition discovery and video rendering", "command": "node scripts/render-all.mjs <composition-id> --scale=1 --output-name=<version>", "classification": "local deterministic renderer", "cost_type": "local compute", "requirements": ["Node dependencies in remotion/", "registered composition", "media assets"], "input_schema": {"composition_id": "manifest ID", "output_name": "versioned basename", "scale": "positive number"}, "output_schema": {"video": "remotion/out/<output-name>.mp4", "exit_code": "integer"}, "timeout_seconds": 900, "retry_policy": "retry manually after fixing render error; keep prior version", "deterministic": True, "uses_ai": False},
    {"name": "kokoro", "capability": "local English TTS and faster-whisper word alignment", "command": "SHORTS_KOKORO_PYTHON tools/gen_voice_mindo.py", "classification": "local model when installed; first weight load may require network", "cost_type": "local compute after model weights are available", "requirements": ["Python modules kokoro, faster-whisper, numpy, soundfile", "ffmpeg", "ffprobe"], "input_schema": {"narration": "script Voiceover/Narration", "voice": "Kokoro voice ID", "speed": "0.5–2"}, "output_schema": {"audio": "WAV", "alignment": "narration-alignment.json", "timing_source": "faster-whisper or proportional fallback"}, "timeout_seconds": 1200, "retry_policy": "retry after checking local runtime; do not switch to paid API", "deterministic": False, "uses_ai": True},
    {"name": "edge-tts", "capability": "network-backed speech synthesis", "command": "edge-tts", "classification": "remote network service; not offline", "cost_type": "network service; terms/access depend on provider", "requirements": ["edge-tts executable", "network access"], "input_schema": {"text": "narration text", "voice": "Edge voice ID", "rate": "percentage", "pitch": "Hz"}, "output_schema": {"audio": "MP3", "alignment": "NEEDS_REVIEW unless local ASR is run"}, "timeout_seconds": 120, "retry_policy": "retry transient network errors with backoff; no quota/billing retry", "deterministic": False, "uses_ai": True},
    {"name": "ElevenLabs API", "capability": "legacy short-track voice, sound effect, and music generation", "command": "ELEVENLABS_API_KEY", "classification": "external API", "cost_type": "paid/provider quota", "requirements": ["API key", "optional SDK/model access"], "input_schema": {"text_or_prompt": "service request", "voice_or_model": "provider ID"}, "output_schema": {"media": "audio file"}, "timeout_seconds": 300, "retry_policy": "never retry quota, authentication, or billing failures", "deterministic": False, "uses_ai": True},
    {"name": "Gemini API", "capability": "legacy image generation", "command": "GEMINI_API_KEY", "classification": "external API", "cost_type": "provider quota", "requirements": ["API key", "google-genai SDK"], "input_schema": {"prompt": "image direction", "reference": "optional image path"}, "output_schema": {"image": "generated image path"}, "timeout_seconds": 300, "retry_policy": "never retry quota, authentication, or billing failures", "deterministic": False, "uses_ai": True},
    {"name": "fal.ai API", "capability": "legacy generative video clips", "command": "FAL_KEY", "classification": "external API", "cost_type": "paid/provider quota", "requirements": ["API key", "model-specific input schema"], "input_schema": {"prompt": "clip prompt", "model": "fal model ID"}, "output_schema": {"video": "generated clip path"}, "timeout_seconds": 900, "retry_policy": "never retry quota, authentication, or billing failures", "deterministic": False, "uses_ai": True},
    {"name": "Wikimedia Commons", "capability": "licensed public image search and asset provenance", "command": "tools/fetch_wikimedia_assets.py", "classification": "network API", "cost_type": "public service; network usage", "requirements": ["network access", "search results from Wikimedia integration"], "input_schema": {"search_results": "Wikimedia image records", "output_dir": "project asset directory"}, "output_schema": {"assets": "validated downloads", "manifest": "source/license attribution"}, "timeout_seconds": 180, "retry_policy": "retry transient network failures", "deterministic": False, "uses_ai": False},
]

OPENCODE_MCPS = ("context7", "ddg-search", "duckduckgo", "exa", "free-search", "tinyfish", "youtube")
for mcp_name in OPENCODE_MCPS:
    TOOL_REGISTRY.append({
        "name": f"MCP:{mcp_name}",
        "capability": "OpenCode MCP server; exact tool/input schema is provided by the server at runtime.",
        "command": "opencode mcp list",
        "classification": "configured MCP; may launch a local process or use a remote service",
        "cost_type": "depends on the configured service and account plan",
        "requirements": ["OpenCode CLI", "MCP server configuration", "server-specific credentials if required"],
        "input_schema": {"tool": "server-provided tool name", "arguments": "server-provided JSON schema"},
        "output_schema": {"result": "server-provided response"},
        "timeout_seconds": 25,
        "retry_policy": "retry only transient transport errors; inspect server configuration after repeated failures",
        "deterministic": False,
        "uses_ai": False,
    })


class PipelineError(RuntimeError):
    pass


def valid_slug(slug: str) -> bool:
    return bool(re.fullmatch(r"[a-z0-9][a-z0-9-]{0,63}", slug))


def load_json(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise PipelineError(f"Cannot read {path.relative_to(ROOT)}: {error}") from error


def api_request(base_url: str, method: str, route: str, payload: Any = None, timeout: float = 10) -> Any:
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {"Accept": "application/json"}
    if body is not None:
        headers["Content-Type"] = "application/json"
    request = urllib.request.Request(base_url + route, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8", errors="replace")
            content_type = response.headers.get("Content-Type", "")
            return decode_api_body(raw, content_type, route, response.status)
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", errors="replace")
        try:
            body_value = decode_api_body(raw, error.headers.get("Content-Type", ""), route, error.code)
        except PipelineError:
            raise
        message = body_value.get("error") if isinstance(body_value, dict) else None
        raise PipelineError(str(message or f"Studio API returned HTTP {error.code} for {route}")) from error
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        raise PipelineError(f"Cannot reach Studio at {base_url}: {error}") from error


def decode_api_body(raw: str, content_type: str, route: str, status: int) -> Any:
    if raw and "application/json" not in content_type.lower():
        if raw.lstrip().startswith("<"):
            raise PipelineError(f"Studio API {route} returned HTML instead of JSON (HTTP {status}); check the Studio server/port and restart it.")
        raise PipelineError(f"Studio API {route} returned {content_type or 'an unknown content type'}, not JSON (HTTP {status}).")
    if not raw:
        return {}
    try:
        return json.loads(raw)
    except json.JSONDecodeError as error:
        raise PipelineError(f"Studio API {route} returned invalid JSON (HTTP {status}): {error}") from error


def ensure_studio(base_url: str) -> None:
    try:
        api_request(base_url, "GET", "/api/status", timeout=2)
        return
    except PipelineError:
        pass

    node = shutil.which("node")
    tsx = STUDIO_DIR / "node_modules" / ".bin" / ("tsx.cmd" if os.name == "nt" else "tsx")
    if not node or not tsx.exists():
        raise PipelineError("Studio is not running and its local Node/tsx dependencies are unavailable. Run `cd studio && npm install && npm run dev`.")

    log_dir = STUDIO_DIR / "data" / "logs"
    log_dir.mkdir(parents=True, exist_ok=True)
    log_path = log_dir / "pipeline-cli-server.log"
    log_stream = log_path.open("a", encoding="utf-8")
    try:
        subprocess.Popen(
            [node, str(tsx), str(STUDIO_DIR / "server" / "index.ts")],
            cwd=STUDIO_DIR,
            stdin=subprocess.DEVNULL,
            stdout=log_stream,
            stderr=subprocess.STDOUT,
            start_new_session=(os.name != "nt"),
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if os.name == "nt" else 0,
        )
    finally:
        log_stream.close()

    for _ in range(40):
        try:
            api_request(base_url, "GET", "/api/status", timeout=1)
            return
        except PipelineError:
            time.sleep(0.5)
    tail = "\n".join(log_path.read_text(encoding="utf-8", errors="replace").splitlines()[-20:]) if log_path.exists() else ""
    raise PipelineError(f"Studio did not become ready at {base_url}. Server log ({log_path.relative_to(ROOT)}):\n{tail}")


def local_tool_status() -> dict[str, dict[str, Any]]:
    results: dict[str, dict[str, Any]] = {}
    for definition in TOOL_REGISTRY:
        name = definition["name"]
        command = definition["command"]
        if name in {"ElevenLabs API", "Gemini API", "fal.ai API"}:
            env_name = command
            available = bool(os.environ.get(env_name))
            results[name] = {"available": available, "configured": available, "details": "credential present" if available else "credential not configured"}
        elif name == "Wikimedia Commons":
            results[name] = {"available": (ROOT / command).is_file(), "details": "local search utility; network access required"}
        elif name == "kokoro":
            configured = os.environ.get("SHORTS_KOKORO_PYTHON")
            documented_local = Path.home() / ".pyenv" / "versions" / "tts-env" / "bin" / "python"
            interpreter = configured or (str(documented_local) if documented_local.is_file() else sys.executable)
            check_script = "import importlib.util,json; print(json.dumps({m: importlib.util.find_spec(m) is not None for m in ['kokoro','faster_whisper']}))"
            try:
                probe = subprocess.run([interpreter, "-c", check_script], capture_output=True, text=True, timeout=8, check=False)
                modules = json.loads(probe.stdout.strip()) if probe.returncode == 0 else {}
                results[name] = {"available": bool(modules.get("kokoro") and modules.get("faster_whisper")), "interpreter": interpreter, "modules": modules, "details": "local synthesis and word alignment"}
            except (OSError, subprocess.TimeoutExpired, json.JSONDecodeError):
                results[name] = {"available": False, "interpreter": interpreter, "details": "local runtime or required Python modules unavailable"}
        elif name == "remotion":
            binary = shutil.which("remotion") or (ROOT / "remotion" / "node_modules" / ".bin" / ("remotion.cmd" if os.name == "nt" else "remotion"))
            results[name] = {"available": bool(binary), "path": str(binary) if binary else None}
        elif name == "ffmpeg" or name == "ffprobe" or name == "opencode" or name == "edge-tts":
            binary = shutil.which(command)
            results[name] = {"available": bool(binary), "path": binary}
        else:
            results[name] = {"available": bool(shutil.which(command)), "path": shutil.which(command)}

    opencode = shutil.which("opencode")
    mcp_output = ""
    if opencode:
        try:
            result = subprocess.run([opencode, "mcp", "list"], cwd=ROOT, capture_output=True, text=True, timeout=25, check=False)
            mcp_output = result.stdout + result.stderr
        except (OSError, subprocess.TimeoutExpired) as error:
            mcp_output = f"MCP status unavailable: {error}"
    for name in OPENCODE_MCPS:
        line = next((value.strip() for value in mcp_output.splitlines() if re.search(rf"\b{re.escape(name)}\b", value)), "")
        results[f"MCP:{name}"] = {
            "available": bool(line and re.search(r"connected|ready|✓", line, re.I) and not re.search(r"failed|✗|error", line, re.I)),
            "classification": "OpenCode MCP; remote capability or local process",
            "details": line or ("not listed by `opencode mcp list`" if opencode else "OpenCode CLI unavailable"),
            "command": "opencode mcp list",
        }
    return results


def doctor(base_url: str) -> dict[str, Any]:
    tools = local_tool_status()
    env_names = ["ELEVENLABS_API_KEY", "GEMINI_API_KEY", "FAL_KEY"]
    report: dict[str, Any] = {
        "project_root": str(ROOT),
        "python": sys.version.split()[0],
        "node": shutil.which("node"),
        "environment": {name: bool(os.environ.get(name)) for name in env_names},
        "tools": tools,
        "studio_server": {"url": base_url, "ready": False},
        "opencode_mcp": None,
    }

    try:
        api_request(base_url, "GET", "/api/status", timeout=2)
        report["studio_server"]["ready"] = True
    except PipelineError as error:
        report["studio_server"]["details"] = str(error)

    report["opencode_mcp"] = {name.removeprefix("MCP:"): value for name, value in tools.items() if name.startswith("MCP:")}
    opencode = tools.get("opencode", {}).get("path")

    required = ["ffmpeg", "ffprobe", "node", "remotion"]
    report["ready_for_local_render"] = all(tools.get(name, {}).get("available") for name in required)
    report["ready_for_ai_stages"] = bool(opencode)
    return report


def get_episode(base_url: str, slug: str) -> dict[str, Any]:
    ensure_studio(base_url)
    return api_request(base_url, "GET", f"/api/episodes/{urllib.parse.quote(slug)}")


def start_job(base_url: str, slug: str, stage: str | None = None, prompt: str | None = None) -> dict[str, Any]:
    ensure_studio(base_url)
    route = f"/api/episodes/{urllib.parse.quote(slug)}/run-pipeline" if stage is None else f"/api/episodes/{urllib.parse.quote(slug)}/run-stage"
    payload = {} if stage is None else {"stage": stage, **({"prompt": prompt} if prompt else {})}
    return api_request(base_url, "POST", route, payload, timeout=30)


def wait_for_job(base_url: str, job_id: str, json_mode: bool = False) -> dict[str, Any]:
    emitted = 0
    while True:
        data = api_request(base_url, "GET", "/api/jobs", timeout=10)
        job = next((item for item in data.get("jobs", []) if item.get("id") == job_id), None)
        if not job:
            raise PipelineError(f"Production job {job_id} disappeared from the job store.")
        logs = job.get("logs", [])
        if len(logs) < emitted:
            emitted = 0
        if not json_mode:
            for line in logs[emitted:]:
                print(line, flush=True)
        emitted = len(logs)
        if job.get("status") in TERMINAL_JOBS:
            if job["status"] != "completed":
                message = job.get("error") or f"Job ended with status {job['status']}"
                raise PipelineError(f"{job.get('title', job_id)}: {message}")
            return job
        time.sleep(1)


def episode_file(slug: str, filename: str) -> Path:
    if not valid_slug(slug):
        raise PipelineError("Invalid episode slug; use lowercase letters, numbers, and hyphens.")
    path = (EPISODES_DIR / slug / filename).resolve()
    if not path.is_relative_to(EPISODES_DIR.resolve()):
        raise PipelineError("Path traversal blocked")
    return path


def command_status(slug: str) -> dict[str, Any]:
    meta_path = episode_file(slug, "episode.json")
    meta = load_json(meta_path)
    if not isinstance(meta, dict):
        raise PipelineError(f"Episode '{slug}' does not exist or episode.json is invalid.")
    workflow = load_json(episode_file(slug, "workflow.json"), {"stages": {}, "history": []})
    return {"episode": meta, "workflow": workflow}


def command_cache(slug: str) -> dict[str, Any]:
    state = command_status(slug)
    records = state["workflow"].get("stages", {})
    summary = []
    for stage in STAGES:
        record = records.get(stage, {})
        outputs = record.get("output_files", [])
        summary.append({
            "stage": stage,
            "status": record.get("status", state["episode"].get("stages", {}).get(stage, "pending")),
            "input_hash": record.get("input_hash"),
            "outputs": [{"path": value, "exists": (ROOT / value).is_file()} for value in outputs],
            "attempts": record.get("attempts", 0),
            "last_outcome": record.get("last_outcome"),
        })
    return {"episode_slug": slug, "stages": summary}


def command_report(slug: str) -> dict[str, Any]:
    state = command_status(slug)
    meta = state["episode"]
    qa_path = episode_file(slug, "qa-report.json")
    qa = load_json(qa_path, {})
    stages = meta.get("stages", {})
    lines = [
        f"# Production Report: {meta.get('title', slug)}", "",
        f"- Episode: `{slug}`", f"- Topic: {meta.get('topic', '')}",
        f"- Status: **{meta.get('status', 'unknown')}**", f"- Generated: {datetime.now(timezone.utc).isoformat()}",
        f"- QA: **{qa.get('status', qa.get('final_decision', 'not run'))}**", "", "## Stage status", "",
        "| Stage | Status | Attempts | Latest error |", "|---|---|---:|---|",
    ]
    for stage in STAGES:
        record = state["workflow"].get("stages", {}).get(stage, {})
        status = record.get("status", stages.get(stage, "pending"))
        error = str(record.get("error", "")).replace("|", "\\|").replace("\n", " ")
        lines.append(f"| {stage} | {status} | {record.get('attempts', 0)} | {error} |")
    lines.extend(["", "## QA evidence", "", f"Video SHA-256: `{qa.get('video_sha256', 'unavailable')}`", ""])
    report_path = episode_file(slug, "production-report.md")
    temporary = report_path.with_suffix(".md.tmp")
    temporary.write_text("\n".join(lines), encoding="utf-8")
    temporary.replace(report_path)
    return {"path": str(report_path.relative_to(ROOT)), "episode_slug": slug, "qa_status": qa.get("status", qa.get("final_decision", "not run"))}


def command_tools() -> dict[str, Any]:
    status = local_tool_status()
    return {"tools": [{**item, **status.get(item["name"], {}), "available": status.get(item["name"], {}).get("available", False)} for item in TOOL_REGISTRY]}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def command_package(slug: str) -> dict[str, Any]:
    state = command_status(slug)
    meta = state["episode"]
    qa = load_json(episode_file(slug, "qa-report.json"), {})
    qa_status = str(qa.get("status", qa.get("final_decision", ""))).upper()
    if qa_status != "PASS":
        raise PipelineError(f"Delivery is blocked: QA status is '{qa_status or 'unknown'}'; only a verified PASS can be packaged.")

    studio_state = load_json(DATA_FILE, {})
    render = next((item for item in studio_state.get("renders", []) if item.get("episodeSlug") == slug and item.get("status") == "completed"), None)
    if not render:
        raise PipelineError("No successful render is recorded for this episode.")
    video = (ROOT / render["outputFile"]).resolve()
    if not video.is_relative_to(ROOT) or not video.is_file() or video.stat().st_size == 0:
        raise PipelineError(f"Rendered output is missing or outside this repository: {render.get('outputFile')}")

    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    parent = ROOT / "output" / "final" / slug
    destination = parent / stamp
    suffix = 1
    while destination.exists():
        suffix += 1
        destination = parent / f"{stamp}-v{suffix}"
    destination.mkdir(parents=True, exist_ok=False)

    shutil.copytree(EPISODES_DIR / slug, destination / "episode", ignore=shutil.ignore_patterns("*.tmp", ".DS_Store"))
    (destination / "video").mkdir(parents=True, exist_ok=True)
    shutil.copy2(video, destination / "video" / f"{slug}.mp4")
    remotion_source = destination / "source" / "remotion"
    shutil.copytree(ROOT / "remotion" / "src", remotion_source / "src", ignore=shutil.ignore_patterns(".DS_Store"))
    for name in ("package.json", "package-lock.json", "remotion.config.ts"):
        source_file = ROOT / "remotion" / name
        if source_file.is_file():
            shutil.copy2(source_file, remotion_source / name)
    project_assets = ROOT / "media" / "projects" / slug
    if project_assets.is_dir():
        shutil.copytree(project_assets, destination / "source" / "media" / "projects" / slug, ignore=shutil.ignore_patterns(".DS_Store"))
    library_assets = ROOT / "media" / "library"
    if library_assets.is_dir():
        shutil.copytree(library_assets, destination / "source" / "media" / "library", ignore=shutil.ignore_patterns(".DS_Store"))
    (destination / "source" / "docs").mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT / "docs" / "channel-bible.md", destination / "source" / "docs" / "channel-bible.md")

    manifest_files = []
    for file_path in sorted(path for path in destination.rglob("*") if path.is_file() and path.name != "delivery-manifest.json"):
        manifest_files.append({"path": file_path.relative_to(destination).as_posix(), "size_bytes": file_path.stat().st_size, "sha256": sha256(file_path)})
    manifest = {
        "schema_version": 1,
        "episode_slug": slug,
        "title": meta.get("title"),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "qa_status": qa_status,
        "video_sha256": sha256(destination / "video" / f"{slug}.mp4"),
        "files": manifest_files,
    }
    manifest_path = destination / "delivery-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return {"path": str(destination.relative_to(ROOT)), "video": str((destination / "video" / f"{slug}.mp4").relative_to(ROOT)), "manifest": str(manifest_path.relative_to(ROOT)), "file_count": len(manifest_files), "qa_status": qa_status}


def print_result(value: Any, json_mode: bool = False) -> None:
    if json_mode:
        print(json.dumps(value, indent=2, ensure_ascii=False, default=str))
    elif isinstance(value, dict):
        for key, item in value.items():
            print(f"{key}: {json.dumps(item, ensure_ascii=False) if isinstance(item, (dict, list)) else item}")
    else:
        print(value)


def add_slug_command(subparsers: Any, name: str, help_text: str) -> argparse.ArgumentParser:
    command = subparsers.add_parser(name, help=help_text)
    command.add_argument("slug")
    return command


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Tool-first, resumable MindoMation production controller.")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON instead of progress text.")
    parser.add_argument("--url", default=DEFAULT_URL, help=f"Local Studio API URL (default: {DEFAULT_URL}).")
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser("doctor", help="Check local dependencies, credentials, MCPs, and Studio readiness.")
    subparsers.add_parser("tools", help="List known tools, capabilities, cost type, and availability.")

    init = add_slug_command(subparsers, "init", "Create a new episode through Local Studio.")
    init.add_argument("--title")
    init.add_argument("--topic")
    init.add_argument("--runtime", type=float, default=40)
    init.add_argument("--language", default="en-US")

    for command, description in (("run", "Run the full production pipeline."), ("resume", "Resume from validated checkpoints."), ("status", "Show episode and workflow state."), ("cache", "Inspect stage fingerprints and cached outputs."), ("report", "Write a production report."), ("package", "Create a versioned delivery package after QA PASS.")):
        add_slug_command(subparsers, command, description)
    add_slug_command(subparsers, "approve-script", "Approve the current script version and record its hash.")

    stage = add_slug_command(subparsers, "stage", "Run one dependency-checked production stage.")
    stage.add_argument("stage", choices=STAGES)
    stage.add_argument("--prompt")
    stage.add_argument("--no-wait", action="store_true")

    retry = add_slug_command(subparsers, "retry", "Retry one failed stage.")
    retry.add_argument("stage", choices=STAGES)
    retry.add_argument("--no-wait", action="store_true")

    qa = add_slug_command(subparsers, "qa", "Run technical and semantic QA.")
    qa.add_argument("--no-wait", action="store_true")
    seo = add_slug_command(subparsers, "seo", "Generate and validate SEO metadata.")
    seo.add_argument("--no-wait", action="store_true")
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.command not in {"doctor", "tools"}:
        slug = getattr(args, "slug", None)
        if slug and not valid_slug(slug):
            parser.error("slug must use lowercase letters, numbers, and hyphens")
    base_url = args.url.rstrip("/")
    try:
        if args.command == "doctor":
            result = doctor(base_url)
            print_result(result, args.json)
            return 0 if result["ready_for_local_render"] else 3
        if args.command == "tools":
            result = command_tools()
            print_result(result, args.json)
            return 0
        if args.command == "status":
            print_result(command_status(args.slug), args.json)
            return 0
        if args.command == "cache":
            print_result(command_cache(args.slug), args.json)
            return 0
        if args.command == "report":
            print_result(command_report(args.slug), args.json)
            return 0
        if args.command == "package":
            print_result(command_package(args.slug), args.json)
            return 0
        if args.command == "init":
            ensure_studio(base_url)
            title = args.title or args.slug.replace("-", " ").title()
            result = api_request(base_url, "POST", "/api/episodes", {
                "slug": args.slug, "title": title, "topic": args.topic or title,
                "targetRuntime": args.runtime, "language": args.language,
            })
            print_result(result, args.json)
            return 0

        if args.command == "approve-script":
            ensure_studio(base_url)
            result = api_request(base_url, "POST", f"/api/episodes/{urllib.parse.quote(args.slug)}/approve-script", {"approvedBy": "pipeline-cli"})
            print_result(result, args.json)
            return 0

        if args.command == "run" or args.command == "resume":
            if not args.json:
                print("Starting validated, resumable production pipeline…", flush=True)
            started = start_job(base_url, args.slug)
            if not args.json:
                print(f"Job {started.get('id')} started. Live output:", flush=True)
            result = wait_for_job(base_url, started["id"], args.json)
            print_result(result, args.json)
            return 0

        if args.command in {"stage", "retry", "qa", "seo"}:
            stage_name = args.stage if args.command in {"stage", "retry"} else "quality_assurance" if args.command == "qa" else "seo_generation"
            if args.command == "retry":
                current = get_episode(base_url, args.slug)
                status = current.get("meta", {}).get("stages", {}).get(stage_name)
                if status not in {"failed", "cancelled", "completed"}:
                    raise PipelineError(f"Stage '{stage_name}' has status '{status}'; retry is only for failed/cancelled stages or invalidated outputs.")
            if not args.json:
                print(f"Starting {stage_name.replace('_', ' ')}…", flush=True)
            started = start_job(base_url, args.slug, stage_name, getattr(args, "prompt", None))
            if getattr(args, "no_wait", False):
                print_result(started, args.json)
                return 0
            result = wait_for_job(base_url, started["id"], args.json)
            print_result(result, args.json)
            return 0

        parser.error(f"Unknown command: {args.command}")
    except KeyboardInterrupt:
        print("Interrupted. The Studio job continues in the background and can be resumed.", file=sys.stderr)
        return 130
    except PipelineError as error:
        if args.json:
            print(json.dumps({"error": str(error)}, ensure_ascii=False), file=sys.stderr)
        else:
            print(f"ERROR: {error}", file=sys.stderr)
        return 4
    except (OSError, ValueError, KeyError) as error:
        message = str(error)
        if args.json:
            print(json.dumps({"error": message}, ensure_ascii=False), file=sys.stderr)
        else:
            print(f"ERROR: {message}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
