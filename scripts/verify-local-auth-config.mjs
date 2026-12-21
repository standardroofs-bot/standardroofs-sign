import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";

const manifest = JSON.parse(await readFile(".preview-build.json", "utf8"));
if (!/^\.next-preview-3032[a-zA-Z0-9-]*$/.test(manifest.directory)) throw new Error("Invalid preview build");
const port = 3043;
const server = spawn(process.execPath, [path.resolve("node_modules/next/dist/bin/next"), "start",
  "--hostname", "127.0.0.1", "--port", String(port)], {
  env: { ...process.env, NODE_ENV: "production", NEXT_DIST_DIR: manifest.directory }, stdio: "ignore" });
let passed = false;
try {
  const base = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let i = 0; i < 90; i++) {
    if (server.exitCode !== null) break;
    try { if ((await fetch(base + "/login", { signal: AbortSignal.timeout(2000) })).ok) { ready = true; break; } } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (!ready) throw new Error("Preview did not become ready");
  const start = await fetch(base + "/api/auth/google/start", { redirect: "manual" });
  const location = new URL(start.headers.get("location") || "/", base);
  const cookie = start.headers.get("set-cookie") || "";
  const invalid = await fetch(base + "/api/auth/google/callback?state=invalid", { redirect: "manual" });
  const dashboard = await fetch(base + "/dashboard", { redirect: "manual" });
  const checks = {
    googleProviderRedirect: start.status === 307 && location.hostname === "accounts.google.com",
    localCallbackMatches: location.searchParams.get("redirect_uri") === "http://localhost:3032/api/auth/google/callback",
    oauthStateCookieIssued: cookie.includes("sr_google_state=") && cookie.toLowerCase().includes("httponly"),
    invalidStateRejected: (invalid.headers.get("location") || "").includes("google-state"),
    dashboardRequiresLogin: dashboard.status >= 300 && dashboard.status < 400 &&
      (dashboard.headers.get("location") || "").includes("/login"),
  };
  console.log(JSON.stringify(checks, null, 2));
  passed = Object.values(checks).every(Boolean);
} finally {
  server.kill();
}
if (!passed) process.exitCode = 1;
