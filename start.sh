#!/usr/bin/env bash
set -euo pipefail

# This project is dependency-free static content; dist/ is its deployable build.
PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
[[ "$PORT" =~ ^[0-9]+$ ]] && (( PORT > 0 && PORT < 65536 )) || { echo "PORT must be between 1 and 65535." >&2; exit 1; }
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
OUTPUT_DIR="$PROJECT_DIR/dist"

/usr/bin/time -p mkdir -p "$OUTPUT_DIR" "$OPENCODE_WEB_DIR"
[[ -f "$PROJECT_DIR/index.html" ]] || { echo "Missing project source: $PROJECT_DIR/index.html" >&2; exit 1; }

# Install only when a package manifest exists; this static game has no dependencies.
if [[ -f "$PROJECT_DIR/package.json" ]]; then
  if [[ -f "$PROJECT_DIR/package-lock.json" ]]; then
    /usr/bin/time -p npm ci --no-audit --no-fund
  else
    /usr/bin/time -p npm install --no-audit --no-fund
  fi
  if /usr/bin/time -p node -e 'const p=require(process.argv[1]);process.exit(p.scripts?.build?0:1)' "$PROJECT_DIR/package.json"; then
    /usr/bin/time -p npm run build
  else
    echo "package.json exists but has no build script; refusing to publish an unbuilt package project." >&2
    exit 1
  fi
else
  /usr/bin/time -p cp "$PROJECT_DIR/index.html" "$OUTPUT_DIR/index.html"
fi

/usr/bin/time -p node -e 'const fs=require("node:fs");const path=require("node:path");const project=path.resolve(process.argv[1]);const directory=path.resolve(process.argv[2]);if(!directory.startsWith(project+path.sep))throw Error("Static output must stay inside the project directory");fs.writeFileSync(process.argv[3],JSON.stringify({project,directory}));' "$PROJECT_DIR" "$OUTPUT_DIR" "$OPENCODE_WEB_DIR/deployment-output.json"
echo "Serving $OUTPUT_DIR on 0.0.0.0:$PORT"
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$OUTPUT_DIR"
