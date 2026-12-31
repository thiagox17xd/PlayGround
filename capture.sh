#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an evidence directory outside the project.}"
case "$CAPTURE_URL" in
  http://*|https://*) ;;
  *) echo "CAPTURE_URL must be an absolute http(s) URL." >&2; exit 1 ;;
esac
CAPTURE_DIR="$(/usr/bin/time -p realpath -m -- "$CAPTURE_DIR")"
case "$CAPTURE_DIR" in
  "$PROJECT_DIR"|"$PROJECT_DIR"/*) echo "CAPTURE_DIR must be outside the project source." >&2; exit 1 ;;
esac
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
if [[ ! -f "$RUNTIME_DIR/scripts/default-capture.mjs" || ! -f "$HOME/.local/share/omgithub-playwright/linux.json" ]]; then
  echo "Capture browser infrastructure is not ready." >&2
  exit 75
fi
export RUNTIME_DIR CAPTURE_STRICT=1
export CAPTURE_READY_SELECTOR='#game-canvas[data-ready="true"]'
/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
/usr/bin/time -p node "$RUNTIME_DIR/scripts/default-capture.mjs"
