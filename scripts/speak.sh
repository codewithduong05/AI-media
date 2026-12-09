#!/bin/zsh
set -euo pipefail
if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "Usage: ./scripts/speak.sh input.txt output.wav [nam|nu]" >&2
  exit 64
fi
INPUT_TXT="$1"
OUTPUT_WAV="$2"
VOICE="${3:-nu}"
if [[ ! -f "$INPUT_TXT" ]]; then
  echo "Input text file not found: $INPUT_TXT" >&2
  exit 66
fi
case "$VOICE" in
  nam) ADAPTER="${TTS_NAM_ADAPTER:-${TTS_ADAPTER:-}}" ;;
  nu) ADAPTER="${TTS_NU_ADAPTER:-${TTS_ADAPTER:-}}" ;;
  *) echo "Voice must be nam or nu" >&2; exit 64 ;;
esac
if [[ -z "$ADAPTER" || ! -x "$ADAPTER" ]]; then
  echo "Set TTS_NAM_ADAPTER or TTS_NU_ADAPTER to an executable local wrapper" >&2
  exit 69
fi
mkdir -p "$(dirname "$OUTPUT_WAV")"
"$ADAPTER" "$INPUT_TXT" "$OUTPUT_WAV"
if [[ ! -s "$OUTPUT_WAV" ]]; then
  echo "TTS adapter did not create WAV: $OUTPUT_WAV" >&2
  exit 70
fi
