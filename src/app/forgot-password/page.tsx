"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, KeyRound, Lock } from "lucide-react";
import { AuthFrame } from "@/components/AuthFrame";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [authorization, setAuthorization] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function call(path: string, body: object) {
    setBusy(true); setNotice(""); setError("");
    try {
      const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed.");
      return data;
    } catch (err) { setError(err instanceof Error ? err.message : "Request failed."); return null; }
    finally { setBusy(false); }
  }
  return <AuthFrame mode="recovery"><div className="auth-heading"><span className="auth-kicker">PASSWORD HELP</span><h2>Reset your password</h2><p>We’ll email a secure one time recovery code to your account.</p></div>
    {error && <div className="auth-error" role="alert">{error}</div>}{notice && <div className="auth-success" role="status">{notice}</div>}
    {!authorization ? <>
      <form className="auth-form" onSubmit={async (e) => { e.preventDefault(); const result = await call("/api/auth/recovery/request", { email }); if (result) setNotice(result.message); }}>
        <label className="auth-label" htmlFor="recovery-email">Work email</label><div className="auth-input-wrap"><Mail size={17}/><input className="auth-input" id="recovery-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@company.com"/></div>
        <button className="auth-submit" disabled={busy}>{busy ? "Sending…" : "Send recovery code"}<ArrowRight size={16}/></button>
      </form>
      <form className="auth-form auth-step" onSubmit={async (e) => { e.preventDefault(); const result = await call("/api/auth/recovery/verify", { email, code }); if (result) setAuthorization(result.resetAuthorization); }}>
        <label className="auth-label" htmlFor="recovery-code">Six digit code</label><div className="auth-input-wrap"><KeyRound size={17}/><input className="auth-input" id="recovery-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} autoComplete="one-time-code" placeholder="000000"/></div>
        <button className="auth-secondary" disabled={busy}>Verify code</button>
      </form>
    </> : <form className="auth-form" onSubmit={async (e) => { e.preventDefault(); const result = await call("/api/auth/recovery/reset", { resetAuthorization: authorization, password }); if (result) { setAuthorization(""); setNotice("Password updated. All previous sessions have been signed out."); } }}>
      <label className="auth-label" htmlFor="new-password">New password (10+ characters)</label><div className="auth-input-wrap"><Lock size={17}/><input className="auth-input" id="new-password" type="password" minLength={10} required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password"/></div><button className="auth-submit" disabled={busy}>{busy ? "Updating…" : "Update password"}<ArrowRight size={16}/></button>
    </form>}
    <p className="auth-return"><Link href="/login">← Return to sign in</Link></p>
  </AuthFrame>;
}
