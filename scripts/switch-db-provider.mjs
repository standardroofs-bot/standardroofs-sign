import fs from "node:fs";
import path from "node:path";

/**
 * Copies either the PostgreSQL or SQLite Prisma schema onto prisma/schema.prisma.
 * Usage: node scripts/switch-db-provider.mjs [postgres|sqlite]
 */
const target = (process.argv[2] || "postgres").toLowerCase();
const rootDir = path.resolve(import.meta.dirname, "..");
const prismaDir = path.join(rootDir, "prisma");
const targetSchema = path.join(prismaDir, "schema.prisma");
const pgSchema = path.join(prismaDir, "schema.postgresql.prisma");

if (target === "postgres" || target === "postgresql") {
  if (!fs.existsSync(pgSchema)) {
    console.error("Missing prisma/schema.postgresql.prisma");
    process.exit(1);
  }
  fs.copyFileSync(pgSchema, targetSchema);
  console.log("Switched prisma/schema.prisma to PostgreSQL (Neon-ready with DIRECT_URL).");
} else if (target === "sqlite") {
  const current = fs.readFileSync(targetSchema, "utf8");
  const updated = current
    .replace(/provider\s*=\s*"postgresql"/, 'provider = "sqlite"')
    .replace(/\r?\n\s*directUrl\s*=\s*env\("DIRECT_URL"\)/, "");
  fs.writeFileSync(targetSchema, updated, "utf8");
  console.log("Switched prisma/schema.prisma back to SQLite local development.");
} else {
  console.error("Invalid argument. Use: postgres | sqlite");
  process.exit(1);
}
