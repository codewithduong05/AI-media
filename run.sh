#!/usr/bin/env bash
# Chạy ĐỦ THỨ HAY Studio tại http://127.0.0.1:4173/
# Chỉ cần: ./run.sh

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

PORT=4173

# Giải phóng port nếu có process cũ đang chiếm (ví dụ dashboard animated-test-human).
if command -v lsof >/dev/null 2>&1; then
  PIDS="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN || true)"
  if [ -n "$PIDS" ]; then
    echo "Đang dừng process cũ trên port $PORT: $PIDS"
    echo "$PIDS" | xargs kill
    sleep 1
  fi
fi

# Build giao diện nếu chưa có dist/index.html.
if [ ! -f "$ROOT/studio/dist/index.html" ]; then
  echo "Chưa có dist, đang build studio..."
  (cd "$ROOT/studio" && npm run build)
fi

echo "Studio: http://127.0.0.1:$PORT"
cd "$ROOT/studio"
# Dùng watch để tự reload khi sửa server code (npm start thường không watch).
exec env STUDIO_PORT="$PORT" ./node_modules/.bin/tsx watch server/index.ts
