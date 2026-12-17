#!/usr/bin/env bash
set -euo pipefail

if [[ "${STANDARD_ESIGN_PRODUCTION_DEPLOY_APPROVED:-}" != "yes" ]]; then
  echo "Refusing production changes: obtain explicit approval, then set STANDARD_ESIGN_PRODUCTION_DEPLOY_APPROVED=yes."
  exit 2
fi
if [[ "${STANDARD_ESIGN_PRODUCTION_BACKUP_VERIFIED:-}" != "yes" ]]; then
  echo "Refusing production schema changes until a current database backup is verified."
  exit 2
fi

cd /var/www/standard-esign

echo "[1/5] Pulling latest code..."
git pull origin main

echo "[2/5] Installing dependencies..."
npm ci

echo "[3/5] Generating the PostgreSQL client & applying the additive auth migration..."
npx prisma generate --schema=prisma/schema.postgresql.prisma
npx prisma db execute --schema=prisma/schema.postgresql.prisma --file=deploy/migrations/postgresql/20261215_auth_security.sql

echo "[4/5] Building Next.js production bundle..."
npm run build

echo "[5/5] Restarting PM2 service & verifying health..."
pm2 restart deploy/ecosystem.config.cjs --update-env
sleep 3
curl -fsS http://127.0.0.1:3030/api/health
echo ""
echo "Deployment completed successfully."
