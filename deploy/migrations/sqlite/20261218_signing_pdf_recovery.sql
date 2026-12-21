-- Track which signer evidence was included in the latest built PDF.
ALTER TABLE "SignatureRequest"
ADD COLUMN "finalizedSignerCount" INTEGER NOT NULL DEFAULT 0;
