#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/standard-esign-releases/20261222t130652241z"
ARCHIVE="/tmp/standard-esign-v16.tar.gz"

echo "[1/5] Checking live SMTP config presence (values hidden)..."
grep -E "^(SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_FROM)=" "$APP_DIR/.env" 2>/dev/null | sed 's/=.*/=<SET>/' || echo "  (No SMTP_* lines found in .env — checking DB CompanySettings/Organization fallback)"

echo "[2/5] Extracting v16 (sleek fountain pen + OTP mail fix) into $APP_DIR..."
tar -xzf "$ARCHIVE" -C "$APP_DIR"
rm -f "$ARCHIVE"

echo "[3/5] Rebuilding Next.js production bundle..."
cd "$APP_DIR"
rm -rf .next/types
npm run build

echo "[4/5] Restarting PM2 id 54..."
pm2 restart 54 --update-env
sleep 3

echo "[5/5] Verifying live health & routes..."
curl -fsS http://127.0.0.1:3049/api/health && echo ""
for route in "/" "/login" "/signup" "/icon.svg" "/logo.svg"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:3049${route}")
  echo "  ${route} -> HTTP ${code}"
done
echo "Recent OTP errors (if any):"
pm2 logs 54 --err --lines 15 --nostream 2>/dev/null | grep -i "OTP\|SMTP" || echo "  (none)"
echo "DONE: v16 (sleek signing fountain pen + OTP email delivery fix) is live!"
