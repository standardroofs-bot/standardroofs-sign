"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  HardDrive,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Clock,
} from "lucide-react";

interface OwnerKpis {
  totalWorkspaces: number;
  activeTrials: number;
  paidSubscribers: number;
  mrrInr: number;
  totalDocuments: number;
  totalStorageBytes: number;
}

interface WorkspaceRow {
  id: string;
  name: string;
  slug: string;
  ownerEmail: string;
  ownerName: string;
  location: string;
  planTier: string;
  planName: string;
  status: string;
  isTrialActive: boolean;
  isTrialExpired: boolean;
  daysRemaining: number;
  trialEndsAt: string | null;
  subscriptionEndsAt: string | null;
  creditBalance: number;
  docsSentThisMonth: number;
  documentCount: number;
  templateCount: number;
  apiKeyCount: number;
  webhookCount: number;
  storageUsedBytes: number;
  createdAt: string;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function OwnerPortalClient() {
  const [kpis, setKpis] = useState<OwnerKpis | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceRow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<WorkspaceRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Manual action inputs
  const [planTier, setPlanTier] = useState("BUSINESS");
  const [planDays, setPlanDays] = useState(30);
  const [trialDays, setTrialDays] = useState(14);
  const [creditAmount, setCreditAmount] = useState(50);

  async function load(q = query) {
    setLoading(true);
    try {
      const res = await fetch(`/api/owner/overview?q=${encodeURIComponent(q)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "Failed to load owner portal." });
        return;
      }
      setKpis(data.kpis);
      setWorkspaces(data.workspaces || []);
      if (selected) {
        const refreshed = (data.workspaces || []).find((w: WorkspaceRow) => w.id === selected.id);
        if (refreshed) setSelected(refreshed);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runAction(orgId: string, payload: Record<string, unknown>, label: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/owner/workspaces/${encodeURIComponent(orgId)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || `${label} failed.` });
        return;
      }
      setFeedback({ ok: true, text: `${label} applied successfully.` });
      await load(query);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#2563EB]">
            <Sparkles size={12} /> SaaS Owner Portal
          </div>
          <h1 className="mt-1.5 text-2xl font-black tracking-tight text-slate-900">
            Platform Clients &amp; Subscriptions
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Monitor workspaces, trials, MRR, and manually activate plans or grant bonus credits.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load(query)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.ok ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
          {feedback.text}
        </div>
      )}

      {/* KPI Cards */}
      {kpis && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          {[
            { label: "Workspaces", value: kpis.totalWorkspaces, icon: Building2 },
            { label: "Active Trials", value: kpis.activeTrials, icon: Clock },
            { label: "Paid Plans", value: kpis.paidSubscribers, icon: CreditCard },
            { label: "Est. MRR", value: `₹${kpis.mrrInr.toLocaleString("en-IN")}`, icon: Sparkles },
            { label: "Documents", value: kpis.totalDocuments, icon: FileText },
            { label: "Storage Used", value: formatBytes(kpis.totalStorageBytes), icon: HardDrive },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <Icon size={16} className="text-[#2563EB]" />
              <div className="mt-2 text-xl font-black text-slate-900">{value}</div>
              <div className="text-[11px] font-medium text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Search + Directory */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 p-4">
          <h2 className="text-sm font-bold text-slate-900">Workspace Directory</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void load(query);
            }}
            className="relative w-full sm:w-72"
          >
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search workspace or email..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Workspace</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Plan / Trial</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Docs</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Loading workspaces…
                  </td>
                </tr>
              ) : workspaces.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No matching workspaces found.
                  </td>
                </tr>
              ) : (
                workspaces.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{w.name}</div>
                      <div className="text-[11px] text-slate-500">{w.location}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{w.ownerName}</div>
                      <div className="text-[11px] text-slate-500">{w.ownerEmail}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB]">
                        {w.planName}
                      </span>
                      {w.isTrialActive && (
                        <div className="mt-0.5 text-[10px] font-semibold text-emerald-700">
                          Trial · {w.daysRemaining}d left
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{w.creditBalance}</td>
                    <td className="px-4 py-3 text-slate-700">{w.documentCount}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          w.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {w.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(w)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-800 hover:border-blue-300 hover:text-[#2563EB]"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inline Manual Actions Drawer */}
      {selected && (
        <div className="rounded-2xl border-2 border-[#2563EB]/30 bg-white p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">{selected.name}</h3>
              <p className="text-xs text-slate-500">
                {selected.ownerEmail} · {selected.planName} · {selected.creditBalance} credits ·{" "}
                {selected.apiKeyCount} API keys · {selected.webhookCount} webhooks
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Activate Plan */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Manual Plan Activation</div>
              <select
                value={planTier}
                onChange={(e) => setPlanTier(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              >
                <option value="FREE">Personal (Free)</option>
                <option value="PRO">Standard</option>
                <option value="BUSINESS">Business</option>
                <option value="BUSINESS_PRO">Business Pro</option>
              </select>
              <input
                type="number"
                min={1}
                max={3650}
                value={planDays}
                onChange={(e) => setPlanDays(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                placeholder="Duration (days)"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void runAction(
                    selected.id,
                    { action: "activate_plan", planTier, days: planDays },
                    `Activate ${planTier} (${planDays}d)`
                  )
                }
                className="w-full rounded-lg bg-[#2563EB] py-1.5 text-xs font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                Activate Plan
              </button>
            </div>

            {/* Extend Trial */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Extend Free Trial</div>
              <input
                type="number"
                min={1}
                max={365}
                value={trialDays}
                onChange={(e) => setTrialDays(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                placeholder="Extra days"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void runAction(
                    selected.id,
                    { action: "extend_trial", days: trialDays },
                    `Extend trial +${trialDays}d`
                  )
                }
                className="w-full rounded-lg bg-slate-900 py-1.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Extend Trial
              </button>
            </div>

            {/* Bonus Credits + Suspend */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-800">Grant Bonus Credits</div>
              <input
                type="number"
                min={1}
                max={100000}
                value={creditAmount}
                onChange={(e) => setCreditAmount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void runAction(
                      selected.id,
                      { action: "grant_credits", amount: creditAmount },
                      `Grant +${creditAmount} credits`
                    )
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Plus size={12} /> Grant
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void runAction(
                      selected.id,
                      { action: selected.status === "ACTIVE" ? "suspend" : "reactivate" },
                      selected.status === "ACTIVE" ? "Suspend workspace" : "Reactivate workspace"
                    )
                  }
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  {selected.status === "ACTIVE" ? (
                    <>
                      <PauseCircle size={12} /> Suspend
                    </>
                  ) : (
                    <>
                      <PlayCircle size={12} /> Reactivate
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
