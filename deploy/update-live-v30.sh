#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/standard-esign-releases/20261222t130652241z"
ARCHIVE="/tmp/standard-esign-v30.tar.gz"

echo "[1/4] Extracting v30 (Guided Onboarding Checklist REQ-ADD-17, Low-Credit Alert REQ-OWN-06a, Drive Filters T5, D15 Invite Note) into $APP_DIR..."
tar -xzf "$ARCHIVE" -C "$APP_DIR"
rm -f "$ARCHIVE"

echo "[2/4] Rebuilding Next.js production bundle..."
cd "$APP_DIR"
rm -rf .next/types
npm run build

echo "[3/4] Restarting PM2 id 36..."
pm2 restart 36 --update-env
sleep 3

echo "[4/4] Running deploy-time smoke test (REQ-ADD-21)..."
BASE_URL="http://127.0.0.1:3049" node --experimental-strip-types scripts/smoke-test.ts
echo "DONE: v30 is live!"
