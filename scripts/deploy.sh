#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="${APP_ROOT:-$PWD}"

echo "[deploy] checking docker..."
if ! command -v docker >/dev/null 2>&1; then
  echo "[deploy] docker is not installed. Install Docker before deploy."
  exit 1
fi

echo "[deploy] stopping existing containers..."
docker compose -f "$APP_ROOT/docker-compose.yml" down --remove-orphans || true

echo "[deploy] building and starting containers..."
docker compose -f "$APP_ROOT/docker-compose.yml" up --build -d

echo "[deploy] running containers:"
docker compose -f "$APP_ROOT/docker-compose.yml" ps

echo "[deploy] deploy completed. Application running at http://localhost"
