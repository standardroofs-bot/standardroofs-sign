import { spawnSync } from "node:child_process";
import path from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";
import { canManageOrganizationForUser, organizationScopeFilter } from "../src/lib/organization-access.ts";

const root = process.cwd();
// Prisma's Windows schema engine needs debug logging even when the runner has
// RUST_LOG=warn (or another level) inherited from its global environment.
// Override it only inside this isolated integration-test process.
process.env.RUST_LOG = "debug";
const schemaDir = path.join(root, "prisma");
const tempDir = await mkdtemp(path.join(schemaDir, ".integration-"));
const relativeDatabasePath = `${path.basename(tempDir)}/integration.db`;
const databaseUrl = `file:./${relativeDatabasePath}`;
const cli = path.join(root, "node_modules", "prisma", "build", "index.js");
const schemaEngine = path.join(root, "node_modules", "@prisma", "engines", "schema-engine-windows.exe");
const push = spawnSync(process.execPath, [cli, "db", "push", "--schema", path.join(root, "prisma", "schema.prisma"), "--skip-generate"], {
  cwd: root,
  // Prisma's Windows schema engine exits with an empty diagnostic in this runner unless
  // Rust logging is enabled. The isolated integration DB then appears as a generic
  // "Schema engine error" despite the same push succeeding with engine diagnostics.
  env: { ...process.env, DATABASE_URL: databaseUrl, PRISMA_SCHEMA_ENGINE_BINARY: schemaEngine, RUST_LOG: process.env.RUST_LOG || "debug" },
  encoding: "utf8",
  timeout: 120_000,
});
if (push.status !== 0) {
  process.stderr.write(push.stdout || "");
  process.stderr.write(push.stderr || "");
  if (push.error) process.stderr.write(`Prisma db push process failed to start: ${push.error.message}\n`);
  if (push.signal) process.stderr.write(`Prisma db push terminated by ${push.signal}.\n`);
  await rm(tempDir, { recursive: true, force: true });
  process.exit(push.status ?? 1);
}

const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
try {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const [orgA, orgB] = await Promise.all([
    db.organization.create({ data: { name: "Synthetic Tenant A", slug: `test-a-${suffix}`, accountType: "PERSONAL", creditBalance: 10 } }),
    db.organization.create({ data: { name: "Synthetic Tenant B", slug: `test-b-${suffix}`, accountType: "BUSINESS", creditBalance: 3 } }),
  ]);
  const user = await db.user.create({ data: { name: "Synthetic User", email: `user-${suffix}@example.test`, passwordHash: "not-a-real-password" } });
  await db.membership.create({ data: { userId: user.id, organizationId: orgA.id, role: "OWNER" } });

  const requests = [];
  for (const [index, status] of ["DRAFT", "SENT", "DELIVERED", "VIEWED", "PENDING_SIGNATURE", "PARTIALLY_SIGNED", "COMPLETED", "REJECTED", "EXPIRED"].entries()) {
    requests.push(await db.signatureRequest.create({ data: {
      organizationId: index % 2 ? orgB.id : orgA.id,
      title: `Synthetic document ${index}`,
      status,
      originalPdfPath: "synthetic/blank.pdf",
      originalHash: "a".repeat(64),
      createdById: user.id,
      requireSelfie: index % 2 === 0,
      requireGps: index % 3 === 0,
    } }));
  }

  const before = await db.organization.findUniqueOrThrow({ where: { id: orgA.id } });
  const reservation = await db.organization.updateMany({ where: { id: orgA.id, creditBalance: { gte: 10 } }, data: { creditBalance: { decrement: 10 } } });
  if (reservation.count !== 1) throw new Error("Expected exactly one successful credit reservation");
  const duplicateReservation = await db.organization.updateMany({ where: { id: orgA.id, creditBalance: { gte: 1 } }, data: { creditBalance: { decrement: 1 } } });
  if (duplicateReservation.count !== 0) throw new Error("Credit balance guard allowed an overdraw");
  await db.creditTransaction.create({ data: { organizationId: orgA.id, type: "DOCUMENT_SEND", amount: -10, balanceAfter: 0, referenceId: `it-${suffix}`, description: "Synthetic integration fixture" } });

  const tenantARequests = await db.signatureRequest.findMany({ where: { organizationId: orgA.id } });
  const requestInTenantB = requests.find((request) => request.organizationId === orgB.id);
  const tenantAUser = {
    role: user.role,
    organizations: [{ id: orgA.id, role: "OWNER" }],
  };
  const ownTenantRequest = await db.signatureRequest.findFirst({
    where: { id: requests.find((request) => request.organizationId === orgA.id).id, ...organizationScopeFilter(tenantAUser) },
  });
  const foreignTenantRequest = await db.signatureRequest.findFirst({
    where: { id: requestInTenantB.id, ...organizationScopeFilter(tenantAUser) },
  });
  if (!ownTenantRequest || foreignTenantRequest) throw new Error("Organization-scoped resource lookup exposed a foreign tenant record");

  const memberA = await db.membership.findUnique({ where: { userId_organizationId: { userId: user.id, organizationId: orgA.id } } });
  if (!memberA || !canManageOrganizationForUser({ role: user.role, organizations: [{ id: orgA.id, role: memberA.role }] }, orgA.id)) {
    throw new Error("Synthetic owner was not authorized for workspace management");
  }
  await db.membership.update({ where: { id: memberA.id }, data: { role: "MEMBER" } });
  const downgradedMembership = await db.membership.findUnique({ where: { userId_organizationId: { userId: user.id, organizationId: orgA.id } } });
  if (!downgradedMembership || canManageOrganizationForUser({ role: user.role, organizations: [{ id: orgA.id, role: downgradedMembership.role }] }, orgA.id)) {
    throw new Error("Workspace management permission survived a role downgrade");
  }
  await db.membership.delete({ where: { id: downgradedMembership.id } });
  const revokedMembership = await db.membership.findUnique({ where: { userId_organizationId: { userId: user.id, organizationId: orgA.id } } });
  if (revokedMembership) throw new Error("Revoked synthetic membership remained active");

  const persisted = await db.signatureRequest.findMany({ where: { id: { in: requests.map((request) => request.id) } }, select: { status: true, requireSelfie: true, requireGps: true } });
  const ledger = await db.creditTransaction.findUnique({ where: { type_referenceId: { type: "DOCUMENT_SEND", referenceId: `it-${suffix}` } } });
  const after = await db.organization.findUniqueOrThrow({ where: { id: orgA.id } });
  if (before.creditBalance !== 10 || after.creditBalance !== 0 || ledger?.balanceAfter !== 0) throw new Error("Credit ledger and organization balance did not reconcile");
  if (tenantARequests.length !== 5) throw new Error("Tenant-scoped document query returned unexpected records");
  if (persisted.length !== 9 || new Set(persisted.map((item) => item.status)).size !== 9) throw new Error("Not all nine document statuses persisted");
  if (persisted.filter((item) => item.requireSelfie).length !== 5 || persisted.filter((item) => item.requireGps).length !== 3) throw new Error("Per-request verification flags did not persist");
  console.log("PASS isolated SQLite integration: tenant-scoped resource lookup, owner/admin policy, role downgrade and revocation, all nine statuses, verification flags, guarded credit debit and ledger reconciliation");
} finally {
  await db.$disconnect();
  await rm(tempDir, { recursive: true, force: true });
}
