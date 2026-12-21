-- PostgreSQL equivalent for production; additive only.
ALTER TABLE "SignatureRequest"
ADD COLUMN IF NOT EXISTS "finalizedSignerCount" INTEGER NOT NULL DEFAULT 0;
