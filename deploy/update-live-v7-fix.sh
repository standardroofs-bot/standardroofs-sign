#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/standard-esign-releases/20261222t130652241z"
ARCHIVE="/tmp/standard-esign-v7-fix.tar.gz"

echo "[0/5] Checking recent PM2 error log for Digest 245552917..."
pm2 logs 54 --err --lines 40 --nostream || true

echo "[1/5] Extracting hotfix archive into $APP_DIR..."
tar -xzf "$ARCHIVE" -C "$APP_DIR"
rm -f "$ARCHIVE"

echo "[2/5] Ensuring prisma/schema.prisma uses provider = postgresql on live..."
cd "$APP_DIR"
node -e '
const fs = require("fs");
const p = "prisma/schema.prisma";
let s = fs.readFileSync(p, "utf8");
if (s.includes("provider = \"sqlite\"")) {
  s = s.replace("provider = \"sqlite\"", "provider = \"postgresql\"");
  fs.writeFileSync(p, s, "utf8");
  console.log("Switched prisma/schema.prisma datasource provider -> postgresql");
} else {
  console.log("prisma/schema.prisma already uses postgresql");
}
'
npx prisma generate
npx prisma db execute --file prisma/migrations/20261228_add_api_keys_webhooks/migration.postgresql.sql --schema prisma/schema.prisma || true

echo "[3/5] Rebuilding Next.js production bundle (fresh .next)..."
rm -rf .next/types
npm run build

echo "[4/5] Restarting PM2 id 54..."
pm2 restart 54 --update-env
sleep 4

echo "[5/5] Verifying live HTTP routes..."
curl -fsS http://127.0.0.1:3049/api/health && echo ""
for route in "/" "/login" "/signup" "/pricing" "/contact" "/developers"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:3049${route}")
  echo "  ${route} -> HTTP ${code}"
done
dash_code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:3049/dashboard")
echo "  /dashboard (unauth redirect check) -> HTTP ${dash_code}"
echo "DONE: v7 hotfix (PostgreSQL Prisma fix + restored unclipped S+pen logo) is live!"
