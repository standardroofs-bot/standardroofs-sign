#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/standard-esign-releases/20261222t130652241z"
ARCHIVE="/tmp/standard-esign-v22.tar.gz"

echo "[1/5] Extracting v22 pre-video UX polish archive into $APP_DIR..."
tar -xzf "$ARCHIVE" -C "$APP_DIR"
rm -f "$ARCHIVE"

echo "[2/5] Applying additive PostgreSQL migration & generating Prisma Client..."
cd "$APP_DIR"
npx prisma generate
npx prisma db execute --file prisma/migrations/20261229_saas_owner_agreements/migration.postgresql.sql --schema prisma/schema.prisma || true

echo "[3/5] Rebuilding Next.js production bundle..."
rm -rf .next/types
npm run build

echo "[4/5] Restarting PM2 id 54..."
pm2 restart 54 --update-env
sleep 3

echo "[5/5] Verifying live health & routes..."
curl -fsS http://127.0.0.1:3049/api/health && echo ""
for route in "/" "/login" "/signup" "/pricing" "/about" "/help" "/contact"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:3049${route}")
  echo "  ${route} -> HTTP ${code}"
done
echo "DONE: v22 pre-video UX polish is live!"
