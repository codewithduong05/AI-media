"""Single source of truth for Vietnamese voice production in this repo.

Every Vietnamese short MUST use this preset. Change it here, not per project.
Mirrors /Users/duongdev/Desktop/2026/yt/minecraft_dubber_v4.py:
    VOICE_NAME = "Hải Đăng"
    DEFAULT_SPEED = 1.05
"""
import os

VOICE_NAME = "Hải Đăng"
DEFAULT_SPEED = 1.05
TTS_BACKEND = "vieneu"

# a.py is the user's local VieNeu-TTS v3 Turbo tool that owns the "Hải Đăng" preset.
TTS_SCRIPT = os.environ.get("SHORTS_TTS_SCRIPT", "/Users/duongdev/Desktop/2026/yt/a.py")
TTS_PYTHON = os.environ.get(
    "SHORTS_TTS_PYTHON",
    "/Users/duongdev/.pyenv/versions/tts-env/bin/python",
)

ALIGN_LANGUAGE = "vi"
WHISPER_MODEL = "base"
MAX_ATEMPO = 1.30
MAX_TTS_RETRIES = 3
