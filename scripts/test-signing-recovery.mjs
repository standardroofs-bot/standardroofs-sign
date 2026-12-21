import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { once } from "node:events";
import { PrismaClient } from "@prisma/client";

const root = process.cwd();
const temp = await mkdtemp(path.join(root, "prisma", ".signing-recovery-"));
const databaseUrl = `file:./${path.basename(temp)}/recovery.db`;
const nextDir = `.next-signing-recovery-${randomBytes(6).toString("hex")}`;
const originalTsconfig = await readFile("tsconfig.json");
const originalNextEnv = await readFile("next-env.d.ts");
const cli = path.join(root, "node_modules", "prisma", "build", "index.js");
const schemaEngine = path.join(root, "node_modules", "@prisma", "engines", "schema-engine-windows.exe");
let app;

const reserve = net.createServer();
reserve.listen(0, "127.0.0.1");
await once(reserve, "listening");
const port = reserve.address().port;
await new Promise((resolve) => reserve.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const env = {
  ...process.env,
  NODE_ENV: "development",
  NEXT_DIST_DIR: nextDir,
  DATABASE_URL: databaseUrl,
  APP_SECRET: randomBytes(48).toString("hex"),
  NEXT_PUBLIC_APP_URL: origin,
  RUST_LOG: "debug",
  ...(process.platform === "win32" ? { PRISMA_SCHEMA_ENGINE_BINARY: schemaEngine } : {}),
};

const push = spawnSync(process.execPath, [cli, "db", "push", "--schema", path.join(root, "prisma", "schema.prisma"), "--skip-generate"], {
  cwd: root,
  env,
  encoding: "utf8",
  timeout: 120_000,
});
assert.equal(push.status, 0, `Isolated schema setup failed: ${push.stderr || push.stdout}`);

try {
  app = spawn(process.execPath, [path.join(root, "node_modules", "next", "dist", "bin", "next"), "dev", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: root, env, stdio: "ignore" });
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (app.exitCode !== null) throw new Error("Next dev exited before readiness");
    try { if ((await fetch(`${origin}/api/health`)).ok) { ready = true; break; } } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, "Current-source Next dev server did not become ready");

  const post = (route, body, cookie) => fetch(`${origin}${route}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
  const signup = await post("/api/auth/signup", {
    accountType: "BUSINESS", name: "Recovery Owner", companyName: "Recovery Test", email: `recovery-${randomBytes(4).toString("hex")}@example.test`, password: "synthetic-recovery-password",
  });
  assert.equal(signup.status, 201, "Synthetic signup failed");
  const cookie = signup.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie, "Signup session cookie missing");

  const form = new FormData();
  form.set("name", "Recovery fixture");
  form.set("sampleKind", "quotation");
  const templateResponse = await fetch(`${origin}/api/templates`, { method: "POST", headers: { cookie }, body: form });
  assert.equal(templateResponse.status, 201, "Synthetic template creation failed");
  const { template } = await templateResponse.json();
  const requestResponse = await post("/api/requests", {
    templateId: template.id,
    title: "Recovery fixture agreement",
    channels: ["NONE"],
    requireSelfie: false,
    requireGps: false,
    signers: [{ role: "Client", name: "Synthetic Signer", email: "signer@example.test" }],
  }, cookie);
  assert.equal(requestResponse.status, 201, "Synthetic request creation failed");
  const { request } = await requestResponse.json();
  const token = request.signers[0].token;
  const signature = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=";
  assert.equal((await post(`/api/sign/${token}`, { rawSignatureDataUrl: signature, fieldValues: { f_client_date: "2026-12-18" } })).status, 200, "Initial signing failed");

  const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  await db.signatureRequest.update({ where: { id: request.id }, data: { status: "PARTIALLY_SIGNED", finalizedSignerCount: 0, completedAt: null } });
  await db.$disconnect();

  const recovery = await post(`/api/sign/${token}`, {});
  const recoveryPayload = await recovery.json();
  assert.equal(recovery.status, 200, `Persisted evidence recovery failed: ${JSON.stringify(recoveryPayload)}`);
  assert.equal(recoveryPayload.recovered, true, "Recovery path was not used");
  const completedResponse = await fetch(`${origin}/api/requests/${request.id}`, { headers: { cookie } });
  assert.equal((await completedResponse.json()).request.status, "COMPLETED", "Recovery did not restore completion");
  const verificationResponse = await fetch(`${origin}/api/verify?id=${encodeURIComponent(request.id)}`);
  const verification = await verificationResponse.json();
  assert.equal(verification.verified, true, "Stored final PDF did not pass current-source hash verification");
  assert.equal(verification.matchType, "FINAL_SIGNED_PDF");
  assert.ok(!JSON.stringify(verification).includes("signer@example.test"), "Public verification exposed a signer email");
  console.log("PASS current-source signing recovery and PDF verification: evidence rebuilt, completed and hash-verified");
} finally {
  if (app && app.exitCode === null) { app.kill(); await Promise.race([once(app, "exit"), new Promise((resolve) => setTimeout(resolve, 5000))]); }
  const currentTsconfig = await readFile("tsconfig.json", "utf8");
  const currentNextEnv = await readFile("next-env.d.ts", "utf8");
  if (currentTsconfig.includes(nextDir)) await writeFile("tsconfig.json", originalTsconfig);
  if (currentNextEnv.includes(nextDir)) await writeFile("next-env.d.ts", originalNextEnv);
  await rm(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
  const resolvedNextDir = path.resolve(root, nextDir);
  if (resolvedNextDir.startsWith(path.resolve(root) + path.sep)) await rm(resolvedNextDir, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
}
