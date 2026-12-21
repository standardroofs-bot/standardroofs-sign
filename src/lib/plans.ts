export type PlanTier = "FREE" | "PRO" | "BUSINESS" | "BUSINESS_PRO" | "ENTERPRISE" | "PRIVATE_VAULT";

export interface PlanConfig {
  id: PlanTier;
  name: string;
  badge: string;
  monthlyDocLimit: number; // 10 for FREE; -1 is an uncapped legacy/custom limit
  storageLimitBytes: bigint;
  storageLabel: string;
  priceInr: number | null;
  contactOnly?: boolean;
  priceLabel: string;
  features: string[];
}

export const PLANS: Record<PlanTier, PlanConfig> = {
  FREE: {
    id: "FREE",
    name: "Personal Free",
    badge: "Free Forever",
    monthlyDocLimit: 10,
    storageLimitBytes: BigInt(1024 * 1024 * 1024), // 1 GB
    storageLabel: "1 GB",
    priceInr: 0,
    priceLabel: "₹0 / month",
    features: [
      "10 Documents / month limit",
      "1 GB Cloud Drive Storage",
      "Optional selfie and location evidence",
      "WhatsApp and SMS links when a provider is configured",
      "Standard PDF Download & Audit Certificate",
    ],
  },
  PRO: {
    id: "PRO",
    name: "Standard",
    badge: "100 documents / month",
    monthlyDocLimit: 100,
    storageLimitBytes: BigInt(100) * BigInt(1024 * 1024 * 1024), // 100 GB
    storageLabel: "100 GB",
    priceInr: 1500,
    priceLabel: "₹1,500 / month",
    features: [
      "100 Documents / month",
      "100 GB Cloud Drive Storage",
      "Optional selfie and location evidence",
      "Full In-Browser PDF Editor & Merger",
      "Team Roles & Multi-User Access",
      "Custom Organization Branding",
    ],
  },
  BUSINESS: {
    id: "BUSINESS",
    name: "Business",
    badge: "Contact for pricing",
    monthlyDocLimit: 500,
    storageLimitBytes: BigInt(100) * BigInt(1024 * 1024 * 1024),
    storageLabel: "Business storage",
    priceInr: null,
    priceLabel: "Contact for pricing",
    contactOnly: true,
    features: ["500 Documents / month", "Multi-user workspace", "Team permissions"],
  },
  BUSINESS_PRO: {
    id: "BUSINESS_PRO",
    name: "Business Pro",
    badge: "Contact for pricing",
    monthlyDocLimit: 1000,
    storageLimitBytes: BigInt(1024) * BigInt(1024 * 1024 * 1024),
    storageLabel: "Business storage",
    priceInr: null,
    priceLabel: "Contact for pricing",
    contactOnly: true,
    features: ["1,000 Documents / month", "Advanced team workflows", "Priority onboarding"],
  },
  ENTERPRISE: {
    id: "ENTERPRISE",
    name: "Enterprise",
    badge: "Custom pricing",
    monthlyDocLimit: -1, // Unlimited
    storageLimitBytes: BigInt(1024) * BigInt(1024 * 1024 * 1024), // 1 TB
    storageLabel: "1 TB",
    priceInr: null,
    priceLabel: "Custom pricing",
    contactOnly: true,
    features: [
      "Custom document limit",
      "1 TB (1,024 GB) Enterprise Drive",
      "Custom document limit",
      "Discuss workflows and integrations with the team",
      "Custom support arrangements",
    ],
  },
  PRIVATE_VAULT: {
    id: "PRIVATE_VAULT",
    name: "Private Vault",
    badge: "Legacy plan",
    monthlyDocLimit: -1, // Unlimited
    storageLimitBytes: BigInt(5120) * BigInt(1024 * 1024 * 1024), // 5 TB
    storageLabel: "5 TB Dedicated",
    priceInr: null,
    priceLabel: "Contact for pricing",
    contactOnly: true,
    features: [
      "Legacy entitlement. Not available for new checkout.",
      "Contact the team to review existing arrangements.",
    ],
  },
};

export function getPlanConfig(tier: string | null | undefined): PlanConfig {
  const normalized = (tier || "FREE").toUpperCase();
  if (normalized === "PRO" || normalized === "PRO_100GB" || normalized === "STANDARD") return PLANS.PRO;
  if (normalized === "BUSINESS") return PLANS.BUSINESS;
  if (normalized === "BUSINESS_PRO") return PLANS.BUSINESS_PRO;
  if (normalized === "ENTERPRISE" || normalized === "ENTERPRISE_1TB") return PLANS.ENTERPRISE;
  if (normalized === "PRIVATE_VAULT" || normalized === "VAULT_5TB") return PLANS.PRIVATE_VAULT;
  return PLANS.FREE;
}

export function isPlanEligibleForEditor(tier: string | null | undefined): boolean {
  const plan = getPlanConfig(tier);
  return plan.id !== "FREE";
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
