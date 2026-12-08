#!/usr/bin/env bash
set -euo pipefail
SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="${1:-}"
if [[ -z "$TARGET_DIR" ]]; then
  echo "Usage: ./install.sh /absolute/path/to/existing/project" >&2
  exit 2
fi
mkdir -p "$TARGET_DIR"
TARGET_DIR="$(cd "$TARGET_DIR" && pwd)"
BACKUP_DIR="$TARGET_DIR/.mindomation-kit-backup-$(date +%Y%m%d-%H%M%S)"
COPIED=0
BACKED_UP=0
while IFS= read -r -d '' src; do
  rel="${src#"$SOURCE_DIR"/}"
  case "$rel" in install.sh|README.md) continue ;; esac
  dest="$TARGET_DIR/$rel"
  mkdir -p "$(dirname "$dest")"
  if [[ -e "$dest" ]]; then
    backup="$BACKUP_DIR/$rel"
    mkdir -p "$(dirname "$backup")"
    cp -a "$dest" "$backup"
    BACKED_UP=$((BACKED_UP + 1))
  fi
  cp -a "$src" "$dest"
  COPIED=$((COPIED + 1))
done < <(find "$SOURCE_DIR" -type f -print0)
echo "Installed $COPIED files into: $TARGET_DIR"
if [[ $BACKED_UP -gt 0 ]]; then
  echo "Backed up $BACKED_UP pre-existing files to: $BACKUP_DIR"
fi
echo "Review AGENTS.md, opencode.jsonc and backups before running production commands."
