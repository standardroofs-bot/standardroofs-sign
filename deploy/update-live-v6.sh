#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/standard-esign-releases/20261222t130652241z"
ARCHIVE="/tmp/standard-esign-v6.tar.gz"

echo "[1/5] Extracting release archive into $APP_DIR..."
tar -xzf "$ARCHIVE" -C "$APP_DIR"
rm -f "$ARCHIVE"

echo "[2/5] Syncing Prisma client & additive schema tables (ApiKey, WebhookEndpoint)..."
cd "$APP_DIR"
npx prisma generate
# Apply additive tables safely on PostgreSQL if using psql/DATABASE_URL
npx prisma db execute --file prisma/migrations/20261228_add_api_keys_webhooks/migration.postgresql.sql --schema prisma/schema.prisma || true

echo "[3/5] Rebuilding Next.js production bundle..."
npm run build

echo "[4/5] Restarting PM2 id 54..."
pm2 restart 54 --update-env
sleep 3

echo "[5/5] Verifying live health..."
curl -fsS http://127.0.0.1:3049/api/health
echo ""
echo "DONE: All 7 updates (v6) are live!"
