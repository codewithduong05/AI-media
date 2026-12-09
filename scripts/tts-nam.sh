#!/bin/zsh
# TTS_NAM_ADAPTER — local Vietnamese voice "Hải Đăng" (VieNeu-TTS v3 Turbo).
#
# Contract (same as scripts/speak.sh): $1 = input .txt, $2 = output .wav
# Only ONE voice exists in the local tool (a.py hardcodes VOICE_NAME = "Hải Đăng").
# There is NO separate female preset: the old edge-tts vi-VN-HoaiMyNeural voice
# was auditioned and rejected by the reference project, so TTS_NU_ADAPTER is
# intentionally NOT created rather than faking a second voice.
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: tts-nam.sh input.txt output.wav" >&2
  exit 64
fi

INPUT_TXT="$1"
OUTPUT_WAV="$2"
[[ -f "$INPUT_TXT" ]] || { echo "Input not found: $INPUT_TXT" >&2; exit 66; }

TTS_PYTHON="${SHORTS_TTS_PYTHON:-/Users/duongdev/.pyenv/versions/tts-env/bin/python}"
TTS_SCRIPT="${SHORTS_TTS_SCRIPT:-/Users/duongdev/Desktop/2026/yt/a.py}"
SPEED="${TTS_SPEED:-1.05}"

[[ -x "$TTS_PYTHON" ]] || { echo "TTS python missing: $TTS_PYTHON" >&2; exit 67; }
[[ -f "$TTS_SCRIPT" ]] || { echo "TTS script missing: $TTS_SCRIPT" >&2; exit 68; }

mkdir -p "$(dirname "$OUTPUT_WAV")"
RAW="${OUTPUT_WAV%.wav}.raw.wav"

# a.py writes a WAV at the requested path. Keep the raw render, then normalise
# loudness to broadcast-ish -16 LUFS so all clips sit at the same level.
"$TTS_PYTHON" "$TTS_SCRIPT" tts "$INPUT_TXT" "$RAW" --speed "$SPEED"
[[ -s "$RAW" ]] || { echo "TTS produced an empty file: $RAW" >&2; exit 70; }

ffmpeg -y -v error -i "$RAW" -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -ac 2 "$OUTPUT_WAV"
rm -f "$RAW"
[[ -s "$OUTPUT_WAV" ]] || { echo "Normalised WAV missing: $OUTPUT_WAV" >&2; exit 71; }
printf 'TTS OK (Hải Đăng, speed %s) -> %s\n' "$SPEED" "$OUTPUT_WAV" >&2
