-- PostgreSQL equivalent for Hostinger/Neon production. Additive only.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "sessionVersion" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "googleSubject" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "User_googleSubject_key" ON "User"("googleSubject");
CREATE TABLE IF NOT EXISTS "PasswordResetChallenge" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL,
  "codeHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "consumedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "PasswordResetChallenge_email_createdAt_idx" ON "PasswordResetChallenge"("email", "createdAt");
CREATE INDEX IF NOT EXISTS "PasswordResetChallenge_expiresAt_idx" ON "PasswordResetChallenge"("expiresAt");
