import { NextResponse } from "next/server";
import { getPlanConfig, type PlanTier } from "@/lib/plans";

export type FeatureKey =
  | "bulk_csv_send"
  | "multi_party_routing"
  | "priority_reminders"
  | "custom_branding"
  | "pdf_editor"
  | "gps_capture"
  | "selfie_capture"
  | "photo_signature"
  | "whatsapp_links"
  | "email_reminders"
  | "team_workspace"
  | "usage_reports"
  | "shared_templates"
  | "api_limited"
  | "priority_support"
  | "advanced_workflows"
  | "api_advanced"
  | "white_labelling"
  | "dedicated_support"
  | "priority_onboarding";

const FEATURE_META: Record<
  FeatureKey,
  { label: string; requiredPlan: PlanTier; description: string }
> = {
  bulk_csv_send: {
    label: "Bulk CSV Send",
    requiredPlan: "PRO",
    description: "Send signing requests to multiple recipients in one batch from a CSV file.",
  },
  multi_party_routing: {
    label: "Multi-Party Sequential & Parallel Routing",
    requiredPlan: "PRO",
    description: "Route documents across up to 3 signers on Standard, 5 on Business, or Custom on Business Pro.",
  },
  priority_reminders: {
    label: "Priority Automated Reminders",
    requiredPlan: "PRO",
    description: "Keep pending agreements moving with automated follow-up reminders.",
  },
  custom_branding: {
    label: "Custom Organization Branding",
    requiredPlan: "BUSINESS_PRO",
    description: "White-label your signing pages with custom branding and sender identity.",
  },
  pdf_editor: {
    label: "In-Browser PDF Editor & Merger",
    requiredPlan: "PRO",
    description: "Edit, annotate, and merge PDFs directly inside your workspace.",
  },
  gps_capture: {
    label: "GPS Location Capture",
    requiredPlan: "PRO",
    description: "Capture consent-based GPS coordinates as part of the signing evidence trail.",
  },
  selfie_capture: {
    label: "Selfie Identity Capture",
    requiredPlan: "PRO",
    description: "Capture a consent-based live selfie alongside each electronic signature.",
  },
  photo_signature: {
    label: "Photo-Integrated Signature",
    requiredPlan: "PRO",
    description: "Embed signer selfie evidence directly with the completed signature record.",
  },
  whatsapp_links: {
    label: "WhatsApp Signing Links",
    requiredPlan: "PRO",
    description: "Send secure, mobile-friendly signing links directly via WhatsApp.",
  },
  email_reminders: {
    label: "Automated Email Reminders",
    requiredPlan: "PRO",
    description: "Send automatic email reminders until all parties finish signing.",
  },
  team_workspace: {
    label: "Team Management (Up to 15 Users)",
    requiredPlan: "BUSINESS",
    description: "Invite colleagues with Owner, Admin, Member, and Viewer permissions.",
  },
  usage_reports: {
    label: "Advanced Audit Trail & Reports",
    requiredPlan: "BUSINESS",
    description: "Track signing volume, completion speed, and advanced audit events by team.",
  },
  shared_templates: {
    label: "Advanced Shared Templates",
    requiredPlan: "BUSINESS",
    description: "Share approved PDF templates across every member of your organization.",
  },
  api_limited: {
    label: "Limited API Integration",
    requiredPlan: "BUSINESS",
    description: "Connect essential signing workflows via limited REST API access.",
  },
  priority_support: {
    label: "Priority Support",
    requiredPlan: "BUSINESS",
    description: "Priority assistance for active Business teams.",
  },
  advanced_workflows: {
    label: "Advanced Workflow Rules",
    requiredPlan: "BUSINESS_PRO",
    description: "Configure complex approval chains and organization-wide signing defaults.",
  },
  api_advanced: {
    label: "Advanced API Integration",
    requiredPlan: "BUSINESS_PRO",
    description: "High-throughput API access, webhooks, and custom integrations.",
  },
  white_labelling: {
    label: "White Labelling",
    requiredPlan: "BUSINESS_PRO",
    description: "Remove platform branding and serve signing flows under your own brand identity.",
  },
  dedicated_support: {
    label: "Dedicated Support",
    requiredPlan: "BUSINESS_PRO",
    description: "Dedicated account specialist with custom SLA arrangements.",
  },
  priority_onboarding: {
    label: "Dedicated Onboarding & Custom Storage",
    requiredPlan: "BUSINESS_PRO",
    description: "Custom limits with guided rollout support from our team.",
  },
};

const TIER_RANK: Record<PlanTier, number> = {
  FREE: 0, // Personal (Free, 10 total docs, 1 user, 2 signers/doc)
  PRO: 1, // Standard (₹499/mo, 100 docs/mo, 1 user, 3 signers/doc)
  BUSINESS: 2, // Business (₹1,499/mo, 500 docs/mo, 10 users, 5 signers/doc)
  BUSINESS_PRO: 3, // Business Pro (Custom, White labelling, Dedicated support)
  ENTERPRISE: 3,
  PRIVATE_VAULT: 3,
};

export const TRIAL_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface TrialStatus {
  isSuperAdmin: boolean;
  isPaidPlan: boolean;
  isTrialActive: boolean;
  isTrialExpired: boolean;
  daysRemaining: number;
  trialEndsAt: Date | null;
  statusLabel: string;
}

export function isSuperAdmin(userRole?: string | null): boolean {
  return String(userRole || "").toUpperCase() === "SUPER_ADMIN";
}

export function getTrialStatus(
  orgCreatedAt?: Date | string | null,
  planTier?: string | null,
  userRole?: string | null
): TrialStatus {
  if (isSuperAdmin(userRole)) {
    return {
      isSuperAdmin: true,
      isPaidPlan: true,
      isTrialActive: false,
      isTrialExpired: false,
      daysRemaining: TRIAL_DAYS,
      trialEndsAt: null,
      statusLabel: "Super Admin · Unlimited Access",
    };
  }

  const plan = getPlanConfig(planTier);
  if (plan.id !== "FREE") {
    return {
      isSuperAdmin: false,
      isPaidPlan: true,
      isTrialActive: false,
      isTrialExpired: false,
      daysRemaining: 0,
      trialEndsAt: null,
      statusLabel: plan.name,
    };
  }

  const createdMs = orgCreatedAt ? new Date(orgCreatedAt).getTime() : NaN;
  if (!Number.isFinite(createdMs)) {
    return {
      isSuperAdmin: false,
      isPaidPlan: false,
      isTrialActive: false,
      isTrialExpired: true,
      daysRemaining: 0,
      trialEndsAt: null,
      statusLabel: "Limited Access",
    };
  }

  const trialEndsMs = createdMs + TRIAL_DAYS * DAY_MS;
  const remainingMs = trialEndsMs - Date.now();
  const daysRemaining = remainingMs > 0 ? Math.max(1, Math.ceil(remainingMs / DAY_MS)) : 0;
  const isTrialActive = remainingMs > 0;

  return {
    isSuperAdmin: false,
    isPaidPlan: false,
    isTrialActive,
    isTrialExpired: !isTrialActive,
    daysRemaining,
    trialEndsAt: new Date(trialEndsMs),
    statusLabel: isTrialActive
      ? `Trial · ${daysRemaining} ${daysRemaining === 1 ? "day" : "days"} left · Full Access`
      : "Trial ended · Limited Access",
  };
}

export function hasFeature(
  planTier: string | null | undefined,
  feature: FeatureKey,
  userRole?: string | null,
  orgCreatedAt?: Date | string | null
): boolean {
  if (isSuperAdmin(userRole)) return true;
  if (orgCreatedAt && getTrialStatus(orgCreatedAt, planTier, userRole).isTrialActive) {
    return true;
  }
  const current = getPlanConfig(planTier).id;
  const required = FEATURE_META[feature].requiredPlan;
  return TIER_RANK[current] >= TIER_RANK[required];
}

export function getFeatureMeta(feature: FeatureKey) {
  const meta = FEATURE_META[feature];
  return {
    ...meta,
    requiredPlanName: getPlanConfig(meta.requiredPlan).name,
  };
}

export function getPlanEntitlements(
  planTier: string | null | undefined,
  userRole?: string | null,
  orgCreatedAt?: Date | string | null
): Record<FeatureKey, boolean> {
  const keys = Object.keys(FEATURE_META) as FeatureKey[];
  return keys.reduce(
    (acc, key) => {
      acc[key] = hasFeature(planTier, key, userRole, orgCreatedAt);
      return acc;
    },
    {} as Record<FeatureKey, boolean>
  );
}

export function planUpgradeErrorResponse(feature: FeatureKey) {
  const meta = getFeatureMeta(feature);
  return NextResponse.json(
    {
      error: "PLAN_UPGRADE_REQUIRED",
      feature,
      requiredPlan: meta.requiredPlan,
      requiredPlanName: meta.requiredPlanName,
      message: `${meta.label} requires the ${meta.requiredPlanName} plan or higher.`,
    },
    { status: 403 }
  );
}
