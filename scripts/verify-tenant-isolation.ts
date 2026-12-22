import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors: string[] = [];
const passed: string[] = [];

function checkFile(relPath: string, patterns: { label: string; regex: RegExp }[]) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`MISSING: ${relPath}`);
    return;
  }
  const src = fs.readFileSync(full, "utf8");
  for (const p of patterns) {
    if (p.regex.test(src)) {
      passed.push(`OK [${relPath}]: ${p.label}`);
    } else {
      errors.push(`FAIL [${relPath}]: missing ${p.label}`);
    }
  }
}

// 1. Multi-org switch strictly verifies Prisma membership
checkFile("src/app/api/orgs/switch/route.ts", [
  { label: "getSessionUser auth check", regex: /getSessionUser\(\)/ },
  { label: "membership lookup by userId_organizationId", regex: /userId_organizationId/ },
  { label: "403 on non-member", regex: /status:\s*403/ },
]);

// 2. Organizations route enforces RBAC + plan entitlement
checkFile("src/app/api/organizations/route.ts", [
  { label: "canManageOrganization RBAC check", regex: /canManageOrganization/ },
  { label: "team_workspace plan entitlement check", regex: /hasFeature\(.*team_workspace/ },
  { label: "planUpgradeErrorResponse(team_workspace)", regex: /planUpgradeErrorResponse\("team_workspace"\)/ },
  { label: "org ownership check on remove_member", regex: /targetMembership\.organizationId !== user\.activeOrg\.id/ },
]);

// 3. Requests & Templates scoped by organizationId
checkFile("src/app/api/requests/route.ts", [
  { label: "requests scoped by organizationId", regex: /organizationId:\s*user\.activeOrg\.id/ },
]);
checkFile("src/app/api/templates/route.ts", [
  { label: "templates scoped by organizationId", regex: /organizationId:\s*user\.activeOrg\.id/ },
]);

// 4. Dashboard & Settings scoped by organizationId
checkFile("src/app/dashboard/page.tsx", [
  { label: "dashboard requests scoped by organizationId", regex: /organizationId:\s*user\.activeOrg\.id/ },
  { label: "dashboard templateCount scoped by organizationId", regex: /template\.count\(\{[\s\S]*?organizationId:\s*user\.activeOrg\.id/ },
]);
checkFile("src/app/settings/page.tsx", [
  { label: "settings memberships scoped by organizationId", regex: /organizationId:\s*user\.activeOrg\.id/ },
  { label: "global settings restricted to SUPER_ADMIN", regex: /user\.role === "SUPER_ADMIN"\s*\?\s*globalSettings\s*:\s*null/ },
]);

// 5. Entitlements helper defines all required tiers & features
checkFile("src/lib/entitlements.ts", [
  { label: "PLAN_UPGRADE_REQUIRED error code", regex: /PLAN_UPGRADE_REQUIRED/ },
  { label: "bulk_csv_send feature", regex: /bulk_csv_send/ },
  { label: "team_workspace feature", regex: /team_workspace/ },
  { label: "advanced_workflows feature", regex: /advanced_workflows/ },
]);

console.log(`Tenant isolation & entitlement checks: ${passed.length} passed, ${errors.length} failed.`);
for (const line of errors) console.error(line);
if (errors.length > 0) process.exit(1);
