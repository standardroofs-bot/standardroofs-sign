#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/standard-esign-releases/20261222t130652241z"
ARCHIVE="/tmp/standard-esign-v14-sketch.tar.gz"

echo "[1/4] Extracting v14 exact notebook sketch S logo archive into $APP_DIR..."
tar -xzf "$ARCHIVE" -C "$APP_DIR"
rm -f "$ARCHIVE"

echo "[2/4] Rebuilding Next.js production bundle..."
cd "$APP_DIR"
rm -rf .next/types
npm run build

echo "[3/4] Restarting PM2 id 54..."
pm2 restart 54 --update-env
sleep 3

echo "[4/4] Verifying live health & routes..."
curl -fsS http://127.0.0.1:3049/api/health && echo ""
for route in "/" "/login" "/signup" "/icon.svg" "/logo.svg"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:3049${route}")
  echo "  ${route} -> HTTP ${code}"
done
echo "DONE: v14 exact sketch S + signing fountain pen logo is live!"
