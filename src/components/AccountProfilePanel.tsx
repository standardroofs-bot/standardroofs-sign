"use client";

import { type ReactNode, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Lock,
  Bell,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Save,
  ShieldCheck,
  Mail,
  Phone,
  Briefcase,
  Building2,
  LogOut,
  KeyRound,
  Copy,
  Check,
  LifeBuoy,
} from "lucide-react";
import BillingPanel from "@/components/BillingPanel";
import SupportTicketPanel from "@/components/SupportTicketPanel";
import { PhoneInput } from "@/components/PhoneInput";
import { formatE164, parseE164 } from "@/lib/countries";

type SettingsTab = "profile" | "security" | "notifications" | "billing" | "support" | "workspace";

interface AccountProfilePanelProps {
  initialProfile: {
    id: string;
    userTrackingId?: string;
    orgTrackingId?: string;
    name: string;
    email: string;
    mobileNumber: string;
    title: string;
    companyName: string;
    googleLinked: boolean;
    canManageBilling: boolean;
    planName: string;
  };
  workspaceContent?: ReactNode;
}

interface NotifPrefs {
  docSigned: { email: boolean; sms: boolean; whatsapp: boolean };
  reminders: { email: boolean; sms: boolean; whatsapp: boolean };
  verification: { email: boolean; sms: boolean; whatsapp: boolean };
  billing: { email: boolean; sms: boolean; whatsapp: boolean };
}

const DEFAULT_PREFS: NotifPrefs = {
  docSigned: { email: true, sms: false, whatsapp: true },
  reminders: { email: true, sms: false, whatsapp: true },
  verification: { email: true, sms: false, whatsapp: false },
  billing: { email: true, sms: false, whatsapp: false },
};

const PREF_ROWS: { key: keyof NotifPrefs; label: string; desc: string }[] = [
  { key: "docSigned", label: "Document Signed", desc: "When a signer completes or declines an agreement." },
  { key: "reminders", label: "Reminder Alerts", desc: "Automated follow-ups for pending signature requests." },
  { key: "verification", label: "Selfie & GPS Verification", desc: "When consent-based verification evidence is captured." },
  { key: "billing", label: "Billing & Credit Receipts", desc: "Plan renewals, top-up invoices, and low-credit warnings." },
];

export default function AccountProfilePanel({ initialProfile, workspaceContent }: AccountProfilePanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get("tab") as SettingsTab | null;
  const validTabs: SettingsTab[] = workspaceContent
    ? ["profile", "security", "notifications", "billing", "support", "workspace"]
    : ["profile", "security", "notifications", "billing", "support"];

  const [tab, setTab] = useState<SettingsTab>(
    urlTab && validTabs.includes(urlTab) ? urlTab : "profile"
  );

  useEffect(() => {
    if (urlTab && validTabs.includes(urlTab)) {
      setTab(urlTab);
    }
  }, [urlTab]);

  // Profile state
  const parsedPhone = parseE164(initialProfile.mobileNumber);
  const [name, setName] = useState(initialProfile.name);
  const [phoneCountry, setPhoneCountry] = useState(parsedPhone.country.code);
  const [phoneDial, setPhoneDial] = useState(parsedPhone.country.dial);
  const [localPhone, setLocalPhone] = useState(parsedPhone.local);
  const [mobileNumber, setMobileNumber] = useState(initialProfile.mobileNumber);
  const [title, setTitle] = useState(initialProfile.title);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // OTP reset state
  const [otpStep, setOtpStep] = useState<"idle" | "code" | "reset" | "done">("idle");
  const [otpCode, setOtpCode] = useState("");
  const [otpResetToken, setOtpResetToken] = useState("");
  const [otpNewPassword, setOtpNewPassword] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMsg, setOtpMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Sessions state
  const [sessionBusy, setSessionBusy] = useState(false);
  const [sessionMsg, setSessionMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Notifications state (persisted per user in localStorage)
  const prefsKey = `se_notif_prefs_${initialProfile.id}`;
  const [prefs, setPrefs] = useState<NotifPrefs>(DEFAULT_PREFS);
  const [prefsSaved, setPrefsSaved] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function copyTrackingId(value: string, key: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(value).then(() => {
      setCopiedId(key);
      setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    });
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem(prefsKey);
      if (raw) {
        setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(raw) });
      }
    } catch {
      // ignore storage errors
    }
  }, [prefsKey]);

  function togglePref(row: keyof NotifPrefs, channel: "email" | "sms" | "whatsapp") {
    setPrefs((prev) => {
      const next = {
        ...prev,
        [row]: { ...prev[row], [channel]: !prev[row][channel] },
      };
      try {
        localStorage.setItem(prefsKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 1800);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "profile", name, mobileNumber, title }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMsg({ ok: false, text: data.error || "Could not save profile." });
        return;
      }
      setProfileMsg({ ok: true, text: "Profile saved successfully." });
      router.refresh();
    } catch {
      setProfileMsg({ ok: false, text: "Network error while saving profile." });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ ok: false, text: "New passwords do not match." });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ ok: false, text: "New password must be at least 8 characters." });
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password", currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordMsg({ ok: false, text: data.error || "Could not update password." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMsg({ ok: true, text: "Password updated successfully." });
    } catch {
      setPasswordMsg({ ok: false, text: "Network error while updating password." });
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleSendOtp() {
    setOtpBusy(true);
    setOtpMsg(null);
    try {
      const res = await fetch("/api/auth/recovery/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: initialProfile.email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpMsg({ ok: false, text: data.error || "Could not send recovery code." });
        return;
      }
      setOtpStep("code");
      setOtpMsg({ ok: true, text: "A 6-digit recovery code was sent to your email (expires in 10 min)." });
    } catch {
      setOtpMsg({ ok: false, text: "Network error sending recovery code." });
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp() {
    setOtpBusy(true);
    setOtpMsg(null);
    try {
      const res = await fetch("/api/auth/recovery/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: initialProfile.email, code: otpCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpMsg({ ok: false, text: data.error || "Invalid or expired code." });
        return;
      }
      setOtpResetToken(data.resetToken || "");
      setOtpStep("reset");
      setOtpMsg({ ok: true, text: "Code verified. Choose a new password below." });
    } catch {
      setOtpMsg({ ok: false, text: "Network error verifying code." });
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleResetWithOtp() {
    if (otpNewPassword.length < 12) {
      setOtpMsg({ ok: false, text: "Password must be at least 12 characters." });
      return;
    }
    setOtpBusy(true);
    setOtpMsg(null);
    try {
      const res = await fetch("/api/auth/recovery/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: initialProfile.email,
          resetToken: otpResetToken,
          newPassword: otpNewPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpMsg({ ok: false, text: data.error || "Could not reset password." });
        return;
      }
      setOtpStep("done");
      setOtpCode("");
      setOtpResetToken("");
      setOtpNewPassword("");
      setOtpMsg({ ok: true, text: "Password reset successfully via Email OTP." });
    } catch {
      setOtpMsg({ ok: false, text: "Network error resetting password." });
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleSignOutOtherDevices() {
    setSessionBusy(true);
    setSessionMsg(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sign_out_other_devices" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSessionMsg({ ok: false, text: data.error || "Could not revoke other sessions." });
        return;
      }
      setSessionMsg({ ok: true, text: data.message || "All other devices signed out." });
    } catch {
      setSessionMsg({ ok: false, text: "Network error revoking sessions." });
    } finally {
      setSessionBusy(false);
    }
  }

  const initials =
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "US";

  const tabs: { id: SettingsTab; label: string; icon: typeof User }[] = [
    { id: "profile", label: "Profile & Identity", icon: User },
    { id: "security", label: "Security & OTP", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "billing", label: "Plan & Billing", icon: CreditCard },
    { id: "support", label: "Help & Support", icon: LifeBuoy },
    ...(workspaceContent ? [{ id: "workspace" as const, label: "Workspace & Team", icon: Building2 }] : []),
  ];

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-sm font-extrabold text-white shadow-sm">
            {initials}
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              Account &amp; Workspace Settings
            </h1>
            <p className="text-xs text-slate-500">
              Manage your identity, password security, OTP recovery, alerts, and billing plan.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-[#F3F7FF] px-3 py-1 text-xs font-bold text-[#2563EB]">
            {initialProfile.planName}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={13} />
            {initialProfile.googleLinked ? "Google Linked" : "Verified Account"}
          </span>
        </div>
      </div>

      {/* Tab Navigation (smooth horizontal scroll on mobile, zero wrapping/clipping) */}
      <div
        className="flex flex-nowrap overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 p-1"
        role="tablist"
        aria-label="Settings sections"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(t.id);
                router.replace(`/settings?tab=${t.id}`, { scroll: false });
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2.5 sm:py-2 text-xs font-bold transition ${
                active
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-slate-600 hover:bg-white hover:text-[#2563EB]"
              }`}
            >
              <Icon size={14} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Profile & Identity */}
      {tab === "profile" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">User Tracking ID</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-900">
                  {initialProfile.userTrackingId || initialProfile.id}
                </span>
                <button
                  type="button"
                  onClick={() => copyTrackingId(initialProfile.userTrackingId || initialProfile.id, "user")}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:text-blue-700 hover:border-blue-300"
                  title="Copy User Tracking ID"
                >
                  {copiedId === "user" ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                  {copiedId === "user" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Workspace Tracking ID</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-900">
                  {initialProfile.orgTrackingId || "—"}
                </span>
                {initialProfile.orgTrackingId && (
                  <button
                    type="button"
                    onClick={() => copyTrackingId(initialProfile.orgTrackingId!, "org")}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:text-blue-700 hover:border-blue-300"
                    title="Copy Workspace Tracking ID"
                  >
                    {copiedId === "org" ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                    {copiedId === "org" ? "Copied" : "Copy"}
                  </button>
                )}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Mail size={11} /> Primary Email
              </div>
              <div className="mt-1 break-all text-sm font-semibold text-slate-900">{initialProfile.email}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Building2 size={11} /> Active Workspace
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{initialProfile.companyName}</div>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 rounded-xl border border-slate-200 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <User size={15} className="text-[#2563EB]" />
              Personal Information
            </h2>

            {profileMsg && (
              <div
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                  profileMsg.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}
              >
                {profileMsg.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                {profileMsg.text}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Full / Display Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <Briefcase size={12} /> Job Title / Role
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Founder, Operations Manager"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <Phone size={12} /> Phone / WhatsApp Number (E.164)
                </label>
                <PhoneInput
                  id="profile-phone"
                  countryCode={phoneCountry}
                  onCountryChange={(c) => {
                    setPhoneCountry(c.code);
                    setPhoneDial(c.dial);
                    setMobileNumber(formatE164(c.dial, localPhone));
                  }}
                  value={localPhone}
                  onChange={(next) => {
                    setLocalPhone(next);
                    setMobileNumber(formatE164(phoneDial, next));
                  }}
                  placeholder={phoneCountry === "IN" ? "98765 43210" : "415 555 0199"}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              <Save size={14} />
              {savingProfile ? "Saving…" : "Save Profile"}
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Security & OTP */}
      {tab === "security" && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <form onSubmit={handleChangePassword} className="space-y-4 rounded-xl border border-slate-200 p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Lock size={15} className="text-[#2563EB]" />
                Change Password
              </h2>

              {passwordMsg && (
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                    passwordMsg.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {passwordMsg.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  {passwordMsg.text}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Current Password</label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">New Password (8+ characters)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                <Lock size={13} />
                {savingPassword ? "Updating…" : "Update Password"}
              </button>
            </form>

            <div className="space-y-4 rounded-xl border border-slate-200 p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <KeyRound size={15} className="text-[#2563EB]" />
                Reset Password via Email OTP
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Forgot your current password? Request a 6-digit one-time code sent to{" "}
                <strong className="text-slate-900">{initialProfile.email}</strong>. Codes expire in 10 minutes.
              </p>

              {otpMsg && (
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                    otpMsg.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {otpMsg.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  {otpMsg.text}
                </div>
              )}

              {otpStep === "idle" || otpStep === "done" ? (
                <button
                  type="button"
                  disabled={otpBusy}
                  onClick={handleSendOtp}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  <Mail size={13} />
                  {otpBusy ? "Sending code…" : "Send 6-Digit Email OTP"}
                </button>
              ) : otpStep === "code" ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm tracking-widest focus:border-[#2563EB] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={otpBusy || otpCode.trim().length !== 6}
                      onClick={handleVerifyOtp}
                      className="rounded-full bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                    >
                      Verify Code
                    </button>
                    <button
                      type="button"
                      disabled={otpBusy}
                      onClick={handleSendOtp}
                      className="text-xs font-semibold text-slate-600 hover:text-[#2563EB]"
                    >
                      Resend
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="password"
                    minLength={12}
                    value={otpNewPassword}
                    onChange={(e) => setOtpNewPassword(e.target.value)}
                    placeholder="New password (12+ characters)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={otpBusy || otpNewPassword.length < 12}
                    onClick={handleResetWithOtp}
                    className="rounded-full bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                  >
                    Set New Password
                  </button>
                </div>
              )}

              {/* Connected Provider & Active Sessions */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Connected Google Sign-In</span>
                  {initialProfile.googleLinked ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700 border border-emerald-200">
                      Connected
                    </span>
                  ) : (
                    <a
                      href="/api/auth/google/start?link=1"
                      className="font-bold text-[#2563EB] hover:underline"
                    >
                      Link Google
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <span className="text-xs font-semibold text-slate-700">Active Sessions</span>
                  <button
                    type="button"
                    disabled={sessionBusy}
                    onClick={handleSignOutOtherDevices}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    <LogOut size={12} />
                    {sessionBusy ? "Revoking…" : "Sign out all other devices"}
                  </button>
                </div>
                {sessionMsg && (
                  <p className={`text-xs font-medium ${sessionMsg.ok ? "text-emerald-700" : "text-rose-700"}`}>
                    {sessionMsg.text}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Notifications */}
      {tab === "notifications" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Bell size={15} className="text-[#2563EB]" />
              Notification Preferences
            </h2>
            {prefsSaved && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 size={12} /> Saved
              </span>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold uppercase tracking-wider">Event</th>
                  <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">Email</th>
                  <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">SMS</th>
                  <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {PREF_ROWS.map((row) => (
                  <tr key={row.key}>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{row.label}</div>
                      <div className="text-[11px] text-slate-500">{row.desc}</div>
                    </td>
                    {(["email", "sms", "whatsapp"] as const).map((channel) => (
                      <td key={channel} className="px-4 py-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={prefs[row.key][channel]}
                          onChange={() => togglePref(row.key, channel)}
                          aria-label={`${row.label} via ${channel}`}
                          className="h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] cursor-pointer"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Plan, Credits & Billing */}
      {tab === "billing" && (
        <BillingPanel canManageBilling={initialProfile.canManageBilling} />
      )}

      {/* Tab 4b: Customer In-App Help & Support Tickets (D23 / REQ-ADD-18) */}
      {tab === "support" && (
        <SupportTicketPanel />
      )}

      {/* Tab 5: Workspace & Team (unified inside the single Settings card) */}
      {tab === "workspace" && workspaceContent && (
        <div className="space-y-5">{workspaceContent}</div>
      )}
    </section>
  );
}
