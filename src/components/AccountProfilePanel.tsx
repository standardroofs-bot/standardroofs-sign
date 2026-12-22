"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  Bell,
  CheckCircle2,
  AlertCircle,
  Save,
  ShieldCheck,
  Mail,
  Phone,
  Briefcase,
} from "lucide-react";

interface AccountProfilePanelProps {
  initialProfile: {
    id: string;
    name: string;
    email: string;
    mobileNumber: string;
    title: string;
    googleLinked: boolean;
  };
}

export default function AccountProfilePanel({ initialProfile }: AccountProfilePanelProps) {
  const router = useRouter();
  const [name, setName] = useState(initialProfile.name);
  const [mobileNumber, setMobileNumber] = useState(initialProfile.mobileNumber);
  const [title, setTitle] = useState(initialProfile.title);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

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

  const initials =
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "US";

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-sm font-extrabold text-white shadow-sm">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Account &amp; Profile</h2>
            <p className="text-sm text-slate-500">
              Manage your personal details, login security, and notification preferences.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
          <ShieldCheck size={13} />
          {initialProfile.googleLinked ? "Google Sign-In Linked" : "Email & Password"}
        </span>
      </div>

      {/* Identity Overview */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">User ID</div>
          <div className="mt-1 font-mono text-xs font-bold text-slate-900 break-all">{initialProfile.id}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Mail size={11} /> Email
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-900 break-all">{initialProfile.email}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Login Provider</div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900">
              {initialProfile.googleLinked ? "Google" : "Email / Password"}
            </span>
            {!initialProfile.googleLinked && (
              <a
                href="/api/auth/google/start?link=1"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Link Google
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile + Change Password */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveProfile} className="space-y-4 rounded-xl border border-slate-200 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <User size={15} className="text-blue-600" />
            Personal Information
          </h3>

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

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Display Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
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
                placeholder="Founder, Operations Manager, etc."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Phone size={12} /> Phone Number
              </label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white transition disabled:opacity-50"
          >
            <Save size={14} />
            {savingProfile ? "Saving…" : "Save Profile"}
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="space-y-4 rounded-xl border border-slate-200 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Lock size={15} className="text-blue-600" />
            Change Password
          </h3>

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
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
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
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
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
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white transition disabled:opacity-50"
          >
            <Lock size={13} />
            {savingPassword ? "Updating…" : "Update Password"}
          </button>
        </form>
      </div>

      {/* Notification Preferences */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
          <Bell size={15} className="text-blue-600" />
          Notification Preferences
        </div>
        <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Email signing alerts
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={whatsappAlerts}
              onChange={(e) => setWhatsappAlerts(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            WhatsApp delivery updates
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={smsAlerts}
              onChange={(e) => setSmsAlerts(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            SMS status alerts
          </label>
        </div>
      </div>
    </section>
  );
}
