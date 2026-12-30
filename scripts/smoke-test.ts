/**
 * REQ-ADD-21: Deploy-time smoke test.
 * Usage: BASE_URL=https://standardesignature.com node --experimental-strip-types scripts/smoke-test.ts
 */
const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:3049").replace(/\/$/, "");

interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

async function checkHttp(name: string, path: string, expected: number[]): Promise<CheckResult> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, { redirect: "manual" });
    const ok = expected.includes(res.status);
    return { name, ok, detail: `HTTP ${res.status} (expected ${expected.join("|")})` };
  } catch (err) {
    return { name, ok: false, detail: `Network error: ${err instanceof Error ? err.message : String(err)}` };
  }
}

async function checkHealth(): Promise<CheckResult> {
  try {
    const res = await fetch(`${BASE_URL}/api/health`, { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    const ok = res.ok && data.ok === true && data.database === "connected";
    return { name: "API Health & DB Connected", ok, detail: JSON.stringify(data) };
  } catch (err) {
    return { name: "API Health & DB Connected", ok: false, detail: String(err) };
  }
}

async function checkNoDraftLegal(): Promise<CheckResult> {
  const issues: string[] = [];
  for (const path of ["/privacy", "/terms"]) {
    const res = await fetch(`${BASE_URL}${path}`);
    const html = await res.text();
    if (/implementation draft|drafts? awaiting legal review|not a final privacy policy|not a binding agreement/i.test(html)) {
      issues.push(path);
    }
  }
  return {
    name: "Legal pages free of draft notices (REQ-P0-01)",
    ok: issues.length === 0,
    detail: issues.length === 0 ? "Clean" : `Draft copy found on: ${issues.join(", ")}`,
  };
}

async function main() {
  const results: CheckResult[] = await Promise.all([
    checkHealth(),
    checkHttp("Homepage (/)", "/", [200]),
    checkHttp("Pricing (/pricing)", "/pricing", [200]),
    checkHttp("Refunds (/refunds)", "/refunds", [200]),
    checkHttp("Retention (/retention)", "/retention", [200]),
    checkHttp("Legal Validity (/legal-validity)", "/legal-validity", [200]),
    checkHttp("Login (/login)", "/login", [200]),
    checkHttp("Signup (/signup)", "/signup", [200]),
    checkHttp("Verify (/verify)", "/verify", [200]),
    checkHttp("Help (/help)", "/help", [200]),
    checkHttp("Contact (/contact)", "/contact", [200]),
    checkHttp("Templates API auth gate", "/api/templates", [401]),
    checkHttp("Requests API auth gate", "/api/requests", [401]),
    checkHttp("Owner API auth gate", "/api/owner/overview", [401]),
    checkHttp("Dashboard redirect (unauth)", "/dashboard", [302, 307]),
    checkHttp("Owner redirect (unauth)", "/owner", [302, 307]),
    checkNoDraftLegal(),
  ]);

  let failed = 0;
  for (const r of results) {
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name} — ${r.detail}`);
    if (!r.ok) failed++;
  }
  console.log(`\nSmoke test summary: ${results.length - failed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error("Smoke test crashed:", err);
  process.exit(1);
});
