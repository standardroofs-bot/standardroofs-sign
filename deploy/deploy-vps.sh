#!/usr/bin/env bash
set -euo pipefail

cd /var/www/standard-esign

echo "[1/5] Pulling latest code..."
git pull origin main

echo "[2/5] Installing dependencies..."
npm ci

echo "[3/5] Switching Prisma schema to PostgreSQL & syncing schema..."
npm run db:postgres
npx prisma db push

echo "[4/5] Building Next.js production bundle..."
npm run build

echo "[5/5] Restarting PM2 service & verifying health..."
pm2 restart deploy/ecosystem.config.cjs --update-env
sleep 3
curl -fsS http://127.0.0.1:3030/api/health
echo ""
echo "Deployment completed successfully."
