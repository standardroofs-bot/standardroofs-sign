import { NextResponse } from "next/server";
import { getPlanConfig, type PlanTier } from "@/lib/plans";

export type FeatureKey =
  | "bulk_csv_send"
  | "multi_party_routing"
  | "priority_reminders"
  | "custom_branding"
  | "pdf_editor"
  | "team_workspace"
  | "usage_reports"
  | "shared_templates"
  | "advanced_workflows"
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
    description: "Route documents across multiple signers in strict order or simultaneously.",
  },
  priority_reminders: {
    label: "Priority Automated Reminders",
    requiredPlan: "PRO",
    description: "Keep pending agreements moving with accelerated follow-up reminders.",
  },
  custom_branding: {
    label: "Custom Organization Branding",
    requiredPlan: "PRO",
    description: "Show your company name, tagline, and sender identity on signing pages.",
  },
  pdf_editor: {
    label: "In-Browser PDF Editor & Merger",
    requiredPlan: "PRO",
    description: "Edit, annotate, and merge PDFs directly inside your workspace.",
  },
  team_workspace: {
    label: "Multi-User Team Workspace & Roles",
    requiredPlan: "BUSINESS",
    description: "Invite colleagues with Owner, Admin, Member, and Viewer permissions.",
  },
  usage_reports: {
    label: "Usage & Activity Reports",
    requiredPlan: "BUSINESS",
    description: "Track signing volume, completion speed, and credit consumption by team.",
  },
  shared_templates: {
    label: "Shared Template Library",
    requiredPlan: "BUSINESS",
    description: "Share approved PDF templates across every member of your organization.",
  },
  advanced_workflows: {
    label: "Advanced Workflow Rules",
    requiredPlan: "BUSINESS_PRO",
    description: "Configure complex approval chains and organization-wide signing defaults.",
  },
  priority_onboarding: {
    label: "Priority Onboarding & Higher Storage",
    requiredPlan: "BUSINESS_PRO",
    description: "Higher attachment limits with guided rollout support from our team.",
  },
};

const TIER_RANK: Record<PlanTier, number> = {
  FREE: 0,
  PRO: 1, // Standard (₹1,500/mo, 100 docs)
  BUSINESS: 2, // Business (500 docs)
  BUSINESS_PRO: 3, // Business Pro (1,000 docs)
  ENTERPRISE: 4,
  PRIVATE_VAULT: 4,
};

export function isSuperAdmin(userRole?: string | null): boolean {
  return String(userRole || "").toUpperCase() === "SUPER_ADMIN";
}

export function hasFeature(
  planTier: string | null | undefined,
  feature: FeatureKey,
  userRole?: string | null
): boolean {
  if (isSuperAdmin(userRole)) return true;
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
  userRole?: string | null
): Record<FeatureKey, boolean> {
  const keys = Object.keys(FEATURE_META) as FeatureKey[];
  return keys.reduce(
    (acc, key) => {
      acc[key] = hasFeature(planTier, key, userRole);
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
