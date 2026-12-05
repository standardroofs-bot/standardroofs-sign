# Hostinger KVM 2 VPS + Domain + Neon PostgreSQL + Cloudflare R2 Deployment Guide

This guide takes you from a fresh **Hostinger KVM 2 Ubuntu VPS** to a live, SSL-secured production SaaS running **Standard e-Sign**.

---

## Architecture in Production
* **Compute:** Hostinger KVM 2 VPS (2 vCPU, 8 GB RAM) running Ubuntu + Node.js 22 + PM2 + Nginx
* **Domain & HTTPS SSL:** Custom domain pointed via `A` record to your VPS IP + Certbot Let's Encrypt SSL (mandatory for browser Webcam Selfie & GPS Geolocation!)
* **Database:** **Neon Serverless PostgreSQL** (using `DATABASE_URL` pooled + `DIRECT_URL` direct)
* **Object Storage:** **Cloudflare R2** (`@aws-sdk/client-s3` with `STORAGE_DRIVER="r2"`)

---

## Step 1: Prepare External Cloud Services (10 Minutes)

### A. Neon PostgreSQL
1. Sign into **Neon.tech** -> Create a Project (choose **Mumbai / Singapore** region for lowest India latency).
2. Copy **both** connection strings from the Neon Dashboard:
   * **Pooled connection string** (contains `-pooler`) -> paste into `DATABASE_URL`
   * **Direct connection string** (without `-pooler`) -> paste into `DIRECT_URL`

### B. Cloudflare R2 Bucket
1. Sign into **Cloudflare Dashboard -> R2 Object Storage** -> **Create bucket** named e.g. `standard-esign-documents`.
2. Go to **Manage R2 API Tokens** -> **Create API token** with **Object Read & Write** permission for that bucket.
3. Copy `Account ID`, `Access Key ID`, `Secret Access Key`, and set `R2_ENDPOINT="https://<ACCOUNT_ID>.r2.cloudflarestorage.com"`.

### C. Custom Domain DNS
1. Open your domain registrar DNS settings (Hostinger / Cloudflare DNS).
2. Add an **`A` record**:
   * **Host / Name:** `sign` *(for `sign.yourdomain.com`)* or `@` *(for root domain)*
   * **Points to / Value:** `<YOUR_HOSTINGER_KVM2_IP>`
   * **TTL:** Automatic / `300`

---

## Step 2: Initial Setup on Hostinger KVM 2 VPS (Ubuntu)

Connect to your VPS via SSH:
```bash
ssh root@<YOUR_HOSTINGER_VPS_IP>
```

Install Node.js 22, Git, Nginx, Certbot, and PM2:
```bash
apt update && apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs nginx certbot python3-certbot-nginx git
npm install -g pm2
```

Verify firewall allows HTTP/HTTPS and SSH:
```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable
```

---

## Step 3: Clone Code & Configure `.env`

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/Srimani26/standard-esign.git standard-esign
cd standard-esign
cp .env.example .env
```

Generate strong production secrets on the server:
```bash
openssl rand -hex 32   # Paste this as APP_SECRET in .env
openssl rand -hex 24   # Paste this as CRON_SECRET in .env
```

Edit `.env` (`nano .env`) and fill in:
* `NEXT_PUBLIC_APP_URL="https://sign.yourdomain.com"`
* `APP_SECRET="..."`
* `DATABASE_URL="..."` (Neon pooled)
* `DIRECT_URL="..."` (Neon direct)
* `STORAGE_DRIVER="r2"` + your Cloudflare R2 credentials
* `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
* `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`

---

## Step 4: Switch Schema to PostgreSQL, Build & Launch

Run these commands inside `/var/www/standard-esign`:
```bash
npm ci
npm run db:postgres
npx prisma db push
node prisma/seed.mjs   # Creates initial Super Admin account if DB is empty
npm run build
pm2 start deploy/ecosystem.config.cjs
pm2 save
pm2 startup
```

Check health endpoint locally on the VPS:
```bash
curl http://127.0.0.1:3030/api/health
```
You should see `{"ok":true,"service":"standard-esign","database":"connected","storage":"cloudflare-r2",...}`.

---

## Step 5: Configure Nginx + Free HTTPS SSL

```bash
cp deploy/nginx-standard-esign.conf /etc/nginx/sites-available/standard-esign
# Replace sign.yourdomain.com with your real domain:
nano /etc/nginx/sites-available/standard-esign

ln -s /etc/nginx/sites-available/standard-esign /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

# Issue free auto-renewing Let's Encrypt HTTPS certificate:
certbot --nginx -d sign.yourdomain.com
```

---

## Step 6: Future Updates (Whenever You Push New Code)

Run the included updater script on your VPS:
```bash
cd /var/www/standard-esign
bash deploy/deploy-vps.sh
```

Or enable automated reminder emails/WhatsApp cron via crontab (`crontab -e`):
```cron
0 9 * * * curl -s -H "Authorization: Bearer YOUR_CRON_SECRET" https://sign.yourdomain.com/api/cron/reminders > /dev/null
```
