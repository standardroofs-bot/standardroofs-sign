# Standard e-Sign ⚡

> **Document signing and workflow platform with signing records and optional verification evidence**

[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-6.19-2d3748?style=flat&logo=prisma)](https://www.prisma.io/)
[![User Guide](https://img.shields.io/badge/User%20Guide-A--to--Z%20Manual-indigo?style=flat)](docs/USER_GUIDE.md)

---

## 🌟 Executive Overview

**Standard e-Sign** is a multi-tenant document workflow application for preparing, sharing, signing and tracking agreements. The repository contains a substantial product implementation, but provider delivery, production configuration and key end-to-end workflows still require verification before commercial launch.

The signer flow can request a selfie and location with consent, and the application records signing events and document hashes. These features do not provide certified identity verification, liveness detection, Aadhaar eSign, or a guarantee of legal admissibility. WhatsApp and email delivery depend on correctly configured external providers.

> 📖 **Looking for the everyday Operating Manual?**  
> Check out the complete [**Standard e-Sign A-to-Z User Guide**](docs/USER_GUIDE.md) for step-by-step instructions.

---

## 🚀 Key Feature Matrix

| Capability | Description | Status |
| :--- | :--- | :---: |
| **Signing records** | Audit events, document hashes, verification and completion record code paths. | Implemented; end-to-end verification pending |
| **Optional selfie and location** | Signer flow can request camera and location access according to sender settings. | Implemented; no certified identity or liveness check |
| **Confidential link gate** | A request can require an access passcode before document viewing. | Implemented; broader abuse testing pending |
| **Document preparation** | PDF field placement, templates and supported document conversion paths. | Implemented; workflow coverage varies |
| **Multi-party signing** | Sequential and parallel signing state paths. | Implemented; end-to-end verification pending |
| **Notifications** | Email and WhatsApp dispatch integrations are available in code. | Provider configuration and delivery receipts unverified |
| **Organizations and admin** | Organization, membership and super-admin models and interfaces. | Implemented; tenant and role security review pending |
| **Storage adapters** | Local storage and S3-compatible storage code paths. | Production bucket access and persistence unverified |

---

## 🏛️ System Architecture

```
                               ┌──────────────────────────────────────────────┐
                               │     SUPER ADMIN COMMAND CENTER (/admin)      │
                               │   Governs customer accounts & plan settings   │
                               └──────────────────────┬───────────────────────┘
                                                      │
                       ┌──────────────────────────────┴──────────────────────────────┐
                       ▼                                                             ▼
         ┌───────────────────────────┐                                 ┌───────────────────────────┐
         │ Standard & Business Plans │                                 │  Enterprise Custom Plan│
         │   (Shared Tenant Fleet)   │                                 │ (Custom pricing only) │
         └─────────────┬─────────────┘                                 └─────────────┬─────────────┘
                       │                                                             │
         ┌─────────────▼─────────────┐                                 ┌─────────────▼─────────────┐
         │ Strict Foreign-Key & Row  │                                 │ Dedicated routing unavailable│
         │ Tenant Isolation Engine   │                                 │  Not available in this release │
         └─────────────┬─────────────┘                                 └───────────────────────────┘
                       │
         ┌─────────────▼─────────────────────────────────────────────┐
         │  DOCUMENT SIGNING & AUDIT RECORDS                         │
         │  • Signing events and completion records                   │
         │  • Consent-based selfie and location options               │
         │  • Document hash and QR verification paths                 │
         │  • No Aadhaar eSign or certified liveness service           │
         └───────────────────────────────────────────────────────────┘
```

---

## 💻 Tech Stack

* **Frontend & Backend Framework:** Next.js 15 (App Router), React 19, TypeScript
* **Styling & UI:** Tailwind CSS v4, Lucide Icons
* **Database & ORM:** Prisma ORM (SQLite for local dev, PostgreSQL for production)
* **PDF & Graphics Engine:** `pdf-lib`, `pdfjs-dist`, `canvas`, `@aws-sdk/client-s3`, `qrcode`
* **File Converters:** `mammoth` (Word to PDF), `xlsx` (Excel to PDF)
* **Authentication & Security:** Salted `bcryptjs`, HMAC-SHA256 signed HTTP-only cookies, Session Token rotation
* **Dispatch & Messaging:** Nodemailer (Custom SMTP), Meta WhatsApp Cloud API, MSG91 Flow, Fast2SMS

---

## 📦 Directory Structure

```
standard-esign/
├── docs/
│   └── USER_GUIDE.md               # Complete A-to-Z End-to-End User Manual
├── prisma/
│   ├── schema.prisma               # Multi-tenant data models & indexes
│   ├── dev.db                      # Local SQLite development database
│   └── seed.mjs                    # Initial demo & admin seed script
├── public/                         # Static assets & public icons
├── storage/                        # Local file storage (uploads, signed PDFs)
│   ├── uploads/                    # Master unsigned template PDFs
│   └── signed/                     # Final sealed execution PDFs
├── src/
│   ├── app/
│   │   ├── (auth)/                 # Login & Signup routes
│   │   ├── admin/                  # Super Admin Command Center (/admin)
│   │   ├── dashboard/              # Main Agreements Fleet Dashboard
│   │   ├── drive/                  # Real Cloud Drive storage & Quota meters
│   │   ├── editor/                 # In-browser PDF Merger & Page Splitter
│   │   ├── requests/               # Create & View Signature Requests
│   │   ├── s/[token]/              # Mobile-first Signer Portal
│   │   ├── settings/               # Organization Branding & Custom SMTP
│   │   ├── templates/              # Reusable Document Templates Builder
│   │   ├── verify/                 # Public QR Code Audit Verification
│   │   └── api/                    # RESTful Next.js API endpoints
│   ├── components/                 # Reusable React client components
│   └── lib/                        # Core utilities (pdf, storage, auth, geocode, dispatch)
├── .env.example                    # Comprehensive production environment template
└── package.json
```

---

## ⚙️ Quick Start (Local Development)

### 1. Prerequisites
* **Node.js:** v18.18 or higher (Node 20+ recommended)
* **Git:** Installed on your system

### 2. Clone and Install Dependencies
```bash
git clone https://github.com/Srimani26/standard-esign.git
cd standard-esign
npm install
```

### 3. Setup Environment Variables
Use `.env.local.example` as a reference for local-only settings. If `.env` or `.env.local` already exists, preserve it and add only missing values; do not replace an existing `APP_SECRET`, database URL, or OAuth credentials. Keep local OAuth credentials in ignored `.env.local`.

### 4. Push Database Schema & Seed Admin
```bash
npx prisma db push
node prisma/seed.mjs
```

### 5. Start the Server
```bash
npm run dev
```
Open **[http://localhost:3032](http://localhost:3032)** in your browser.

* **Super Admin Login:** Create the initial administrator using the private `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` environment variables. The seed script has no default credentials.
* **Super Admin Command Center:** [http://localhost:3032/admin](http://localhost:3032/admin).

---

## 🚀 Commercial Production Deployment (4 Steps)

Deploying to production on **Vercel**, **Railway**, or **AWS** takes approximately 15 minutes:

### Step 1: Cloud Database (PostgreSQL)
1. Create a free hosted PostgreSQL database on **[Neon.tech](https://neon.tech)** or **[Supabase.com](https://supabase.com)**.
2. In `prisma/schema.prisma`, switch datasource to PostgreSQL:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Push your schema: `npx prisma db push`.

### Step 2: Cloud Object Storage (Cloudflare R2 / AWS S3)
In production, container filesystems are ephemeral. Standard e-Sign includes a built-in S3 adapter in `src/lib/storage.ts`:
1. Create a bucket in **Cloudflare R2** (e.g., `standard-esign-documents`).
2. Add the R2 keys to your environment variables:
   ```env
   STORAGE_DRIVER="r2"
   R2_ACCOUNT_ID="your_account_id"
   R2_ACCESS_KEY_ID="your_access_key"
   R2_SECRET_ACCESS_KEY="your_secret_key"
   R2_BUCKET_NAME="standard-esign-documents"
   ```

### Step 3: Connect to Vercel / Railway
1. Push your repository to GitHub.
2. Log in to **Vercel.com**, click **"Add New Project"**, and select your repo.
3. Add your environment variables (Database URL, App Secret, Storage credentials).
4. Click **Deploy**.

### Step 4: Payment Gateway (Razorpay)
Configure and verify the payment provider in test mode first. Do not enable live charges until the product plan catalog, subscription lifecycle and webhook handling have passed acceptance checks.

---

## 💰 Commercial SaaS Pricing Tiers

The current product requirement specifies these initial tiers. Business prices are not yet decided, and live billing is not ready for activation:

| Tier | Price | Monthly Docs | Cloud Storage | Key Features |
| :--- | :---: | :---: | :---: | :--- |
| **Personal Free** | Free | 10 documents | — | Personal signing and download |
| **Standard** | ₹1,500 / month | 100 documents | — | Paid monthly plan |
| **Business** | To be decided | 500 documents | — | Business workspace |
| **Business Pro** | To be decided | 1,000 documents | — | Higher-volume business workspace |
| **Enterprise** | Custom | Custom limit | — | Contact for requirements |

---

## 🔒 Security and legal boundaries

The application provides standard electronic-signature workflows and audit records. A captured signature, selfie, GPS coordinate, document hash or completion certificate does not by itself establish a particular legal outcome, certified identity, or a regulated electronic signature. Standard e-Sign is not UIDAI Aadhaar eSign. Evaluate authorized providers and obtain qualified legal advice when a document or workflow requires a regulated signature or specific evidentiary treatment. Review the [trust center](/trust), [privacy information](/privacy) and [terms](/terms); those policies require legal review before commercial launch.

---

## 📄 License & Intellectual Property

Proprietary and Confidential Commercial Software.  
Copyright © 2026 Srimani / Invi Creation. All Rights Reserved.  
Unauthorized copying, reverse engineering, or redistribution of this repository is strictly prohibited.
