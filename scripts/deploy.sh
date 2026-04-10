#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="${APP_ROOT:-$PWD}"
DEPLOY_DIR="${DEPLOY_DIR:-$APP_ROOT/deploy/current}"

echo "[deploy] preparing directories..."
mkdir -p "$DEPLOY_DIR"

echo "[deploy] installing local runtime dependencies if missing..."
if ! command -v node >/dev/null 2>&1; then
  echo "[deploy] node is not installed. Install Node.js before deploy."
  exit 1
fi

echo "[deploy] copying build artifact..."
rm -rf "$DEPLOY_DIR/Front-build" "$DEPLOY_DIR/Back"
cp -R "$APP_ROOT/Front/build" "$DEPLOY_DIR/Front-build"
cp -R "$APP_ROOT/Back" "$DEPLOY_DIR/Back"

echo "[deploy] deploy completed at: $DEPLOY_DIR"
