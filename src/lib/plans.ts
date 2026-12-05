export type PlanTier = "FREE" | "PRO" | "ENTERPRISE" | "PRIVATE_VAULT";

export interface PlanConfig {
  id: PlanTier;
  name: string;
  badge: string;
  monthlyDocLimit: number; // 10 for FREE, -1 for unlimited
  storageLimitBytes: bigint;
  storageLabel: string;
  priceInr: number;
  priceLabel: string;
  features: string[];
}

export const PLANS: Record<PlanTier, PlanConfig> = {
  FREE: {
    id: "FREE",
    name: "Starter Free",
    badge: "Free Forever",
    monthlyDocLimit: 10,
    storageLimitBytes: BigInt(1024 * 1024 * 1024), // 1 GB
    storageLabel: "1 GB",
    priceInr: 0,
    priceLabel: "₹0 / month",
    features: [
      "10 Documents / month limit",
      "1 GB Cloud Drive Storage",
      "Sign-on-Selfie & GPS Verification",
      "WhatsApp & SMS 1-Click Delivery",
      "Standard PDF Download & Audit Certificate",
    ],
  },
  PRO: {
    id: "PRO",
    name: "Business Pro",
    badge: "Most Popular",
    monthlyDocLimit: -1, // Unlimited
    storageLimitBytes: BigInt(100) * BigInt(1024 * 1024 * 1024), // 100 GB
    storageLabel: "100 GB",
    priceInr: 499,
    priceLabel: "₹499 / month",
    features: [
      "Unlimited Documents & Signatures",
      "100 GB Cloud Drive Storage",
      "Sign-on-Selfie + GPS Proof Stamping",
      "Full In-Browser PDF Editor & Merger",
      "Team Roles & Multi-User Access",
      "Custom Organization Branding",
    ],
  },
  ENTERPRISE: {
    id: "ENTERPRISE",
    name: "Enterprise 1 TB",
    badge: "Scale & API",
    monthlyDocLimit: -1, // Unlimited
    storageLimitBytes: BigInt(1024) * BigInt(1024 * 1024 * 1024), // 1 TB
    storageLabel: "1 TB",
    priceInr: 1499,
    priceLabel: "₹1,499 / month",
    features: [
      "Unlimited Documents & Signatures",
      "1 TB (1,024 GB) Enterprise Drive",
      "Custom SMTP & Custom Email Branding",
      "Bulk CSV Broadcast (100+ Signers)",
      "Dedicated REST API & Webhooks",
      "Priority SLA Support",
    ],
  },
  PRIVATE_VAULT: {
    id: "PRIVATE_VAULT",
    name: "Private Vault",
    badge: "Dedicated Silo",
    monthlyDocLimit: -1, // Unlimited
    storageLimitBytes: BigInt(5120) * BigInt(1024 * 1024 * 1024), // 5 TB
    storageLabel: "5 TB Dedicated",
    priceInr: 4999,
    priceLabel: "₹4,999 / month",
    features: [
      "Dedicated Private PostgreSQL DB Silo",
      "Dedicated Private Cloudflare R2 / S3 Bucket",
      "5 TB Storage + Unlimited Documents",
      "Section 65B & Custom KYC Annexures",
      "White-Label Subdomain & API Concierge",
      "99.9% Uptime & Compliance Guarantee",
    ],
  },
};

export function getPlanConfig(tier: string | null | undefined): PlanConfig {
  const normalized = (tier || "FREE").toUpperCase();
  if (normalized === "PRO" || normalized === "PRO_100GB") return PLANS.PRO;
  if (normalized === "ENTERPRISE" || normalized === "ENTERPRISE_1TB") return PLANS.ENTERPRISE;
  if (normalized === "PRIVATE_VAULT" || normalized === "VAULT_5TB") return PLANS.PRIVATE_VAULT;
  return PLANS.FREE;
}

export function isPlanEligibleForEditor(tier: string | null | undefined): boolean {
  const plan = getPlanConfig(tier);
  return plan.id === "PRO" || plan.id === "ENTERPRISE" || plan.id === "PRIVATE_VAULT";
}

export function hasExceededMonthlyDocLimit(
  planTier: string,
  docsSentThisMonth: number
): boolean {
  const plan = getPlanConfig(planTier);
  if (plan.monthlyDocLimit === -1) return false;
  return docsSentThisMonth >= plan.monthlyDocLimit;
}

export function hasExceededStorageLimit(
  storageUsedBytes: bigint | number,
  additionalBytes: bigint | number,
  storageLimitBytes: bigint | number
): boolean {
  const used = BigInt(storageUsedBytes);
  const add = BigInt(additionalBytes);
  const limit = BigInt(storageLimitBytes);
  return used + add > limit;
}
