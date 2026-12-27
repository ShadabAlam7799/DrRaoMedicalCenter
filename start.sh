#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker info >/dev/null || { echo 'Start Docker Engine in your WSL distribution and check Docker permissions.'; exit 1; }
docker compose version
docker compose config --quiet
docker compose up --build -d --wait
docker compose exec -T app python -m tests.smoke
echo "Open http://$(docker compose port app 8000 | head -n 1) in Windows."
