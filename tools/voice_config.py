"""Single source of truth for the optional local Vietnamese voice workflow.

Set SHORTS_TTS_SCRIPT and SHORTS_TTS_PYTHON when the VieNeu tool is installed;
the Kokoro Local Studio pipeline does not depend on this optional integration.
"""
import os
from pathlib import Path

VOICE_NAME = "Hải Đăng"
DEFAULT_SPEED = 1.05
TTS_BACKEND = "vieneu"

# a.py is the user's local VieNeu-TTS v3 Turbo tool that owns the "Hải Đăng" preset.
_DEFAULT_TTS_SCRIPT = Path.home() / "Desktop/2026/yt/a.py"
TTS_SCRIPT = os.environ.get("SHORTS_TTS_SCRIPT", str(_DEFAULT_TTS_SCRIPT) if _DEFAULT_TTS_SCRIPT.is_file() else "")
TTS_PYTHON = os.environ.get("SHORTS_TTS_PYTHON", str(Path.home() / ".pyenv/versions/tts-env/bin/python"))
KOKORO_PYTHON = os.environ.get("SHORTS_KOKORO_PYTHON", str(Path.home() / ".pyenv/versions/tts-env/bin/python"))

ALIGN_LANGUAGE = "vi"
WHISPER_MODEL = "base"
MAX_ATEMPO = 1.30
MAX_TTS_RETRIES = 3
