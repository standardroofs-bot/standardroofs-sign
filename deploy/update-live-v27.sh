#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/standard-esign-releases/20261222t130652241z"
ARCHIVE="/tmp/standard-esign-v27.tar.gz"
MIGRATION_SQL="$APP_DIR/prisma/migrations/20261229_saas_owner_agreements/migration.postgresql.sql"

echo "[1/5] Extracting v27 (P0 batch: site-config, Refunds/Retention/IT Act 10A, anti-phishing, bulk CSV, SignForms opt-in, Upload & Send) into $APP_DIR..."
tar -xzf "$ARCHIVE" -C "$APP_DIR"
rm -f "$ARCHIVE"

cd "$APP_DIR"

echo "[2/5] Ensuring additive PostgreSQL migration (REQ-OWN-10) is applied..."
if [ -f "$MIGRATION_SQL" ] && [ -f ".env" ]; then
  DB_URL="$(grep -E '^DATABASE_URL=' .env | head -n1 | cut -d= -f2- | sed 's/^["'"'"']//;s/["'"'"']$//')"
  if [ -n "${DB_URL:-}" ] && command -v psql >/dev/null 2>&1; then
    psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$MIGRATION_SQL"
    echo "  Migration verified cleanly."
  fi
fi

echo "[3/5] Rebuilding Next.js production bundle..."
rm -rf .next/types
npm run build

echo "[4/5] Restarting PM2 id 36..."
pm2 restart 36 --update-env
sleep 3

echo "[5/5] Running deploy-time smoke test (REQ-ADD-21)..."
BASE_URL="http://127.0.0.1:3049" node --experimental-strip-types scripts/smoke-test.ts
echo "DONE: v27 P0 batch is live!"
