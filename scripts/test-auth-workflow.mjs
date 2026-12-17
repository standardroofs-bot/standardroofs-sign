import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { once } from "node:events";

// Runs only against a disposable SQLite database and a loopback SMTP sink.
const root = process.cwd();
const schema = await readFile("prisma/schema.prisma", "utf8");
assert.match(schema, /provider\s*=\s*"sqlite"/, "Requires the local SQLite schema");
const manifest = JSON.parse(await readFile(".preview-build.json", "utf8"));
assert.match(manifest.directory, /^\.next-preview-3032(?:-[a-zA-Z0-9-]+)?$/);
await readFile(path.join(manifest.directory, "BUILD_ID"));
const temp = await mkdtemp(path.join(root, "prisma", ".integration-auth-"));
const messages = [];
const smtp = net.createServer((socket) => {
  socket.setEncoding("utf8");
  socket.write("220 localhost test SMTP\r\n");
  let buffer = "", data = false, message = "";
  socket.on("data", (chunk) => {
    buffer += chunk;
    while (buffer.includes("\r\n")) {
      const end = buffer.indexOf("\r\n");
      const line = buffer.slice(0, end); buffer = buffer.slice(end + 2);
      if (data) {
        if (line === ".") { messages.push(message); message = ""; data = false; socket.write("250 accepted\r\n"); }
        else message += line + "\r\n";
      } else if (/^EHLO|^HELO/i.test(line)) socket.write("250-localhost\r\n250 AUTH PLAIN\r\n");
      else if (/^AUTH PLAIN/i.test(line)) socket.write("235 authenticated\r\n");
      else if (/^DATA/i.test(line)) { data = true; socket.write("354 send message\r\n"); }
      else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
      else socket.write("250 OK\r\n");
    }
  });
});
const listen = async (server) => { server.listen(0, "127.0.0.1"); await once(server, "listening"); return server.address().port; };
let app;
try {
  const smtpPort = await listen(smtp);
  const reserve = net.createServer();
  const port = await listen(reserve);
  await new Promise((resolve) => reserve.close(resolve));
  const origin = `http://127.0.0.1:${port}`;
  const env = { ...process.env, NODE_ENV: "production", NEXT_DIST_DIR: manifest.directory,
    DATABASE_URL: `file:./${path.basename(temp)}/auth.db`, APP_SECRET: randomBytes(48).toString("hex"),
    NEXT_PUBLIC_APP_URL: origin, SMTP_HOST: "127.0.0.1", SMTP_PORT: String(smtpPort),
    SMTP_USER: "test", SMTP_PASS: randomBytes(24).toString("hex"), SMTP_FROM: "test@example.test",
    RUST_LOG: "debug", ...(process.platform === "win32" ? { PRISMA_SCHEMA_ENGINE_BINARY: path.join(root, "node_modules", "@prisma", "engines", "schema-engine-windows.exe") } : {}) };
  const push = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "db", "push", "--schema", "prisma/schema.prisma", "--skip-generate"], { cwd: root, env, encoding: "utf8", timeout: 120000 });
  assert.equal(push.status, 0, "Isolated SQLite setup failed");
  app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: root, env, stdio: "ignore" });
  let ready = false;
  for (let i = 0; i < 80; i++) {
    if (app.exitCode !== null) throw new Error("Isolated preview exited before readiness");
    try { const r = await fetch(`${origin}/api/health`); if (r.ok) { ready = true; break; } } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, "Isolated preview did not start");
  const post = async (route, body, cookie) => fetch(`${origin}${route}`, { method: "POST", headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) });
  const cookieOf = (response) => response.headers.get("set-cookie")?.split(";")[0];
  const email = "auth-fixture@example.test", password = "synthetic-original-password", replacement = "synthetic-replacement-password";
  const signup = await post("/api/auth/signup", { accountType: "BUSINESS", name: "Test User", companyName: "Test Workspace", email, password });
  assert.equal(signup.status, 201, "Signup failed");
  const oldCookie = cookieOf(signup); assert.ok(oldCookie, "Signup session missing");
  assert.equal((await fetch(`${origin}/api/auth/me`, { headers: { cookie: oldCookie } })).status, 200, "Session rejected");
  assert.equal((await fetch(`${origin}/dashboard`, { headers: { cookie: oldCookie }, redirect: "manual" })).status, 200, "Dashboard unavailable to signed-in user");
  const linkStart = await fetch(`${origin}/api/auth/google/start?link=1`, { redirect: "manual" });
  assert.equal(new URL(linkStart.headers.get("location")).pathname, "/login", "Linking allowed without a session");
  assert.equal((await post("/api/auth/login", { email, password: "incorrect" })).status, 401);
  assert.equal((await post("/api/auth/login", { email, password })).status, 200);
  assert.equal((await post("/api/auth/recovery/request", { email })).status, 200);
  assert.equal((await post("/api/auth/recovery/request", { email })).status, 200);
  assert.equal((await post("/api/auth/recovery/request", { email })).status, 200);
  assert.equal((await post("/api/auth/recovery/request", { email })).status, 200);
  assert.equal(messages.length, 3, "Recovery rate limit did not hold");
  const codeOf = (message) => message.match(/<strong>(\d{6})<\/strong>/)?.[1];
  const first = codeOf(messages[0]), second = codeOf(messages[2]);
  assert.ok(first && second, "Recovery code missing from local mail");
  if (first !== second) assert.equal((await post("/api/auth/recovery/verify", { email, code: first })).status, 400, "Old code still valid");
  assert.equal((await post("/api/auth/recovery/verify", { email, code: second === "000000" ? "000001" : "000000" })).status, 400, "Wrong code accepted");
  const verified = await post("/api/auth/recovery/verify", { email, code: second });
  assert.equal(verified.status, 200, "Code verification failed");
  const { resetAuthorization } = await verified.json(); assert.ok(resetAuthorization);
  assert.equal((await post("/api/auth/recovery/reset", { resetAuthorization, password: replacement })).status, 200);
  assert.equal((await post("/api/auth/recovery/reset", { resetAuthorization, password: replacement })).status, 400, "Reset authorization replayed");
  assert.equal((await fetch(`${origin}/api/auth/me`, { headers: { cookie: oldCookie } })).status, 401, "Old session not revoked");
  assert.equal((await post("/api/auth/login", { email, password })).status, 401);
  const login = await post("/api/auth/login", { email, password: replacement });
  assert.equal(login.status, 200);
  const newCookie = cookieOf(login); assert.ok(newCookie);
  const fixtureKey = randomBytes(24).toString("hex");
  const settingsWrite = await fetch(`${origin}/api/settings`, { method: "PATCH", headers: { "content-type": "application/json", cookie: newCookie }, body: JSON.stringify({ fast2smsApiKey: fixtureKey }) });
  assert.equal(settingsWrite.status, 200);
  for (const route of ["/api/auth/me", "/api/settings", "/api/organizations"]) {
    const response = await fetch(`${origin}${route}`, { headers: { cookie: newCookie } });
    assert.equal(response.status, 200);
    assert.ok(!(await response.text()).includes(fixtureKey), "Secret returned in a response");
  }
  const form = new FormData();
  form.set("name", "Synthetic signing template");
  form.set("sampleKind", "quotation");
  const templateResponse = await fetch(origin + "/api/templates", { method: "POST", headers: { cookie: newCookie }, body: form });
  assert.equal(templateResponse.status, 201, "Synthetic template creation failed");
  const { template } = await templateResponse.json();
  const other = await post("/api/auth/signup", { accountType: "BUSINESS", name: "Other Test", companyName: "Other Workspace", email: "other-auth@example.test", password });
  assert.equal(other.status, 201);
  const otherCookie = cookieOf(other);
  const requestBody = { templateId: template.id, title: "Synthetic agreement", channels: ["NONE"],
    requireSelfie: false, requireGps: false, signers: [{ role: "Client", name: "Test Signer", email: "signer@example.test" }] };
  const send = (cookie) => fetch(origin + "/api/requests", { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify(requestBody) });
  assert.equal((await send(otherCookie)).status, 404, "Cross-workspace template access was allowed");
  const request = await send(newCookie);
  assert.equal(request.status, 201, "Synthetic signature request failed");
  const { request: created } = await request.json();
  const token = created.signers[0].token;
  assert.equal((await fetch(origin + "/api/sign/" + token)).status, 200, "Signing link unavailable");
  const signature = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=";
  const signed = await post("/api/sign/" + token, { rawSignatureDataUrl: signature, fieldValues: { f_client_date: "2026-12-16" } });
  assert.equal(signed.status, 200, "Synthetic signing failed");
  const completed = await fetch(origin + "/api/requests/" + created.id, { headers: { cookie: newCookie } });
  const completedRequest = (await completed.json()).request;
  assert.equal(completedRequest.status, "COMPLETED", "Request did not complete");
  assert.ok(completedRequest.signedHash, "Signed document hash missing");
  const pdf = await fetch(origin + "/api/requests/" + created.id + "/pdf", { headers: { cookie: newCookie } });
  assert.equal(pdf.status, 200, "Signed PDF unavailable");
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 4).toString(), "%PDF", "Invalid signed PDF");
  assert.equal((await fetch(origin + "/api/requests/" + created.id, { headers: { cookie: otherCookie } })).status, 403);
  const logout = await post("/api/auth/logout", {}, newCookie);
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie") || "", /(?:Max-Age=0|Expires=Thu, 01 Jan 1970)/i);
  console.log("PASS isolated authentication, OTP recovery, session revocation, tenant isolation and signed PDF workflow");
} finally {
  if (app && app.exitCode === null) { app.kill(); await Promise.race([once(app, "exit"), new Promise((resolve) => setTimeout(resolve, 5000))]); }
  await new Promise((resolve) => smtp.close(resolve));
  await rm(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
}
