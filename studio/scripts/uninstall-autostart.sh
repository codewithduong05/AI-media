#!/usr/bin/env bash
set -euo pipefail

PLIST_PATH="$HOME/Library/LaunchAgents/com.mindomation.local-studio.plist"

if [ -f "$PLIST_PATH" ]; then
  launchctl unload -w "$PLIST_PATH" 2>/dev/null || true
  rm -f "$PLIST_PATH"
  echo "MindoMation Local Studio auto-start removed and service stopped."
else
  echo "Auto-start plist not found at $PLIST_PATH."
fi
