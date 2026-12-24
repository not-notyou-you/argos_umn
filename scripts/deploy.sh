#!/usr/bin/env bash
# Deploy di server: ambil kode terbaru main, build, migrasi, lalu jalankan.
# Dipanggil oleh GitHub Actions (self-hosted runner) atau manual: bash scripts/deploy.sh
set -euo pipefail
cd /opt/argos

git fetch --quiet origin main
git reset --hard "${1:-origin/main}"   # .env, compose.override.yaml, dan data tidak dilacak git, jadi aman

docker compose --profile tools build
docker compose run --rm tools npm run db:migrate
docker compose up -d --remove-orphans

for i in $(seq 1 60); do
  status=$(docker inspect -f '{{.State.Health.Status}}' "$(docker compose ps -q app)" 2>/dev/null || echo unknown)
  [ "$status" = healthy ] && { echo "app healthy"; docker image prune -f >/dev/null; exit 0; }
  sleep 5
done
echo "app tidak healthy setelah 5 menit" >&2
docker compose logs --tail 50 app >&2
exit 1
