export type PlanTier = "FREE" | "PRO" | "BUSINESS" | "BUSINESS_PRO" | "ENTERPRISE" | "PRIVATE_VAULT";

export interface PlanConfig {
  id: PlanTier;
  name: string;
  badge: string;
  monthlyDocLimit: number; // 10 total for FREE, 100/mo PRO, 500/mo BUSINESS; -1 is custom/uncapped
  maxUsers: number; // -1 for custom
  maxSignersPerDoc: number; // -1 for custom
  storageLimitBytes: bigint;
  storageLabel: string;
  priceInr: number | null;
  yearlyPriceInr: number | null;
  contactOnly?: boolean;
  priceLabel: string;
  documentsLabel: string;
  features: string[];
}

export const PLANS: Record<PlanTier, PlanConfig> = {
  FREE: {
    id: "FREE",
    name: "Personal",
    badge: "Free Forever",
    monthlyDocLimit: 10,
    maxUsers: 1,
    maxSignersPerDoc: 2,
    storageLimitBytes: BigInt(1024 * 1024 * 1024), // 1 GB (Limited)
    storageLabel: "Limited",
    priceInr: 0,
    yearlyPriceInr: 0,
    priceLabel: "Free",
    documentsLabel: "10 total",
    features: [
      "10 documents total",
      "1 user · 2 signers / document",
      "Limited storage",
      "PDF upload & E-signature",
      "Basic templates & Basic audit trail",
    ],
  },
  PRO: {
    id: "PRO",
    name: "Standard",
    badge: "Most Popular",
    monthlyDocLimit: 100,
    maxUsers: 1,
    maxSignersPerDoc: 3,
    storageLimitBytes: BigInt(100) * BigInt(1024 * 1024 * 1024), // 100 GB fair-usage cap
    storageLabel: "Unlimited*",
    priceInr: 499,
    yearlyPriceInr: 499 * 12,
    priceLabel: "₹499 / month",
    documentsLabel: "100/month",
    features: [
      "100 documents / month",
      "1 user · 3 signers / document",
      "Unlimited* storage (fair-usage policy)",
      "GPS, Selfie & Photo-integrated signature",
      "WhatsApp links & Email reminders",
      "Standard audit trail & templates",
    ],
  },
  BUSINESS: {
    id: "BUSINESS",
    name: "Business",
    badge: "For Teams",
    monthlyDocLimit: 500,
    maxUsers: 10,
    maxSignersPerDoc: 5,
    storageLimitBytes: BigInt(250) * BigInt(1024 * 1024 * 1024), // 250 GB fair-usage cap
    storageLabel: "Unlimited*",
    priceInr: 1499,
    yearlyPriceInr: 1499 * 12,
    priceLabel: "₹1,499 / month",
    documentsLabel: "500/month",
    features: [
      "500 documents / month",
      "Up to 10 users · 5 signers / document",
      "Unlimited* storage (fair-usage policy)",
      "Team management & Advanced templates",
      "Advanced audit trail & Limited API",
      "Priority support",
    ],
  },
  BUSINESS_PRO: {
    id: "BUSINESS_PRO",
    name: "Business Pro",
    badge: "Custom",
    monthlyDocLimit: -1,
    maxUsers: -1,
    maxSignersPerDoc: -1,
    storageLimitBytes: BigInt(1024) * BigInt(1024 * 1024 * 1024),
    storageLabel: "Custom",
    priceInr: null,
    yearlyPriceInr: null,
    priceLabel: "Custom",
    documentsLabel: "Custom",
    contactOnly: true,
    features: [
      "Custom documents, users & storage",
      "Custom signers / document",
      "Unlimited templates & Advanced API",
      "Advanced GPS & Selfie capture",
      "White labelling & Dedicated support",
    ],
  },
  ENTERPRISE: {
    id: "ENTERPRISE",
    name: "Business Pro",
    badge: "Custom",
    monthlyDocLimit: -1, // Unlimited / Custom
    maxUsers: -1,
    maxSignersPerDoc: -1,
    storageLimitBytes: BigInt(1024) * BigInt(1024 * 1024 * 1024), // 1 TB
    storageLabel: "Custom",
    priceInr: null,
    yearlyPriceInr: null,
    priceLabel: "Custom",
    documentsLabel: "Custom",
    contactOnly: true,
    features: [
      "Custom documents, users & storage",
      "Custom signers / document",
      "Unlimited templates & Advanced API",
      "White labelling & Dedicated support",
    ],
  },
  PRIVATE_VAULT: {
    id: "PRIVATE_VAULT",
    name: "Private Vault",
    badge: "Legacy plan",
    monthlyDocLimit: -1, // Unlimited
    maxUsers: -1,
    maxSignersPerDoc: -1,
    storageLimitBytes: BigInt(5120) * BigInt(1024 * 1024 * 1024), // 5 TB
    storageLabel: "5 TB Dedicated",
    priceInr: null,
    yearlyPriceInr: null,
    priceLabel: "Custom",
    documentsLabel: "Custom",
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
