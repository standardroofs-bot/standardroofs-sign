import { createHash } from "node:crypto";
import { copyFile, lstat, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Package source only. No environment files, databases, storage, build output or credentials.
const root = process.cwd();
const stamp = new Date().toISOString().replace(/[-:.]/g, "");
const target = path.join(root, "artifacts", "release-candidates", `standard-esign-${stamp}`);
const fixed = ["package.json", "package-lock.json", "next.config.ts", "tsconfig.json", "postcss.config.mjs", ".eslintrc.json", "playwright.config.ts", "prisma/schema.prisma", "prisma/schema.postgresql.prisma", "scripts/switch-db-provider.mjs", "scripts/test-integration.mjs", "scripts/test-auth-workflow.mjs", "scripts/capture-preview.mjs", "scripts/visual-qa.mjs"];
const files = [...fixed];
async function collect(relative, extensions) {
  const entries = await readdir(path.join(root, relative), { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const name = path.join(relative, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Refusing symbolic link: ${name}`);
    if (entry.isDirectory()) await collect(name, extensions);
    else if (entry.isFile() && extensions.has(path.extname(entry.name).toLowerCase())) files.push(name);
  }
}
await collect("src", new Set([".ts", ".tsx", ".css", ".svg", ".json", ".html"]));
await collect("tests", new Set([".ts", ".mjs"]));
await collect("public", new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".ico", ".pdf", ".js", ".mjs", ".css", ".gif", ".woff", ".woff2"]));
await collect("deploy/migrations", new Set([".sql"]));
await mkdir(target, { recursive: true });
const manifest = [];
for (const relative of files.sort()) {
  const source = path.join(root, relative);
  if (!(await lstat(source)).isFile()) throw new Error(`Not a regular file: ${relative}`);
  const destination = path.join(target, relative);
  await mkdir(path.dirname(destination), { recursive: true });
  if (relative === "tsconfig.json") {
    const config = JSON.parse(await readFile(source, "utf8"));
    config.include = config.include.filter((entry) => !entry.startsWith(".next-preview-"));
    await writeFile(destination, JSON.stringify(config, null, 2) + "\n");
  } else await copyFile(source, destination);
  const sha256 = createHash("sha256").update(await readFile(destination)).digest("hex");
  manifest.push({ path: relative.split(path.sep).join("/"), sha256 });
}
await writeFile(path.join(target, "source-manifest.json"), JSON.stringify({ createdAt: new Date().toISOString(), scope: "source only; not approved for production", files: manifest }, null, 2) + "\n");
console.log(`Prepared ${manifest.length} source files in ${target}`);
