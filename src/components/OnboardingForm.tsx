"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

export function OnboardingForm({
  initialName,
  initialEmail,
  initialWorkspace,
}: {
  initialName: string;
  initialEmail: string;
  initialWorkspace: string;
}) {
  const router = useRouter();
  const [accountType, setAccountType] = useState<"PERSONAL" | "BUSINESS">("PERSONAL");
  const [name, setName] = useState(initialName);
  const [workspaceName, setWorkspaceName] = useState(initialWorkspace);
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password && password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/account/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType,
          name,
          workspaceName,
          mobileNumber,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete account setup.");
        return;
      }
      router.replace("/dashboard?welcome=1");
      router.refresh();
    } catch {
      setError("Network error while saving setup.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F9FF] via-white to-[#EDF4FF] px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-3xl border border-blue-100 bg-white p-8 shadow-[0_24px_60px_rgba(37,99,235,0.1)]">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700">
            <ShieldCheck size={13} /> Complete Account Setup
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome to Standard eSignature
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <strong>{initialEmail}</strong>. Set up your workspace details and choose a password so you can also sign in with email anytime.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setAccountType("PERSONAL")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
                accountType === "PERSONAL"
                  ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <User size={16} /> Personal
            </button>
            <button
              type="button"
              onClick={() => setAccountType("BUSINESS")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
                accountType === "BUSINESS"
                  ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Building2 size={16} /> Business
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {accountType === "BUSINESS" ? "Company / Organization Name *" : "Workspace Name"}
            </label>
            <input
              type="text"
              required={accountType === "BUSINESS"}
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder={accountType === "BUSINESS" ? "Acme Roofing Pvt Ltd" : "My Workspace"}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Phone size={12} /> Mobile / WhatsApp Number
            </label>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Lock size={12} /> Choose Password
              </label>
              <input
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm Password</label>
              <input
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 size={15} className="shrink-0" />
            10 free document signing credits are ready in your workspace.
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-sm font-bold text-white shadow-sm transition disabled:opacity-50"
          >
            {saving ? "Saving setup…" : "Finish Setup & Go to Dashboard"}
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
