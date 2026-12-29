"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowDownCircle,
  Calendar,
  HardDrive,
} from "lucide-react";

interface BillingTransaction {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  referenceId: string | null;
  description: string;
  createdAt: string;
  invoiceUrl: string | null;
}

interface BillingHistory {
  plan: {
    id: string;
    name: string;
    priceInr: number | null;
    priceLabel: string;
    monthlyDocLimit: number;
    storageLabel: string;
  };
  usage: {
    creditBalance: number;
    docsSentThisMonth: number;
    storageUsedBytes: number;
    storageLimitBytes: number;
    renewalDate: string | null;
    hasActiveSubscription: boolean;
  };
  transactions: BillingTransaction[];
}

const TOP_UP_PACKS = [
  { id: "PACK_50", credits: 50, price: "₹850", perDoc: "₹17 / doc" },
  { id: "PACK_100", credits: 100, price: "₹1,500", perDoc: "₹15 / doc", popular: true },
  { id: "PACK_250", credits: 250, price: "₹3,400", perDoc: "₹13.6 / doc" },
  { id: "PACK_500", credits: 500, price: "₹6,250", perDoc: "₹12.5 / doc" },
] as const;

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 MB";
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function BillingPanel({ canManageBilling }: { canManageBilling: boolean }) {
  const [data, setData] = useState<BillingHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [cycle, setCycle] = useState<"monthly" | "yearly">("monthly");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadHistory() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/history", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadHistory();
  }, []);

  async function handleCheckout(payload: Record<string, string>, key: string) {
    setBusyKey(key);
    setMessage(null);
    try {
      const res = await fetch("/api/billing/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok) {
        // When Razorpay Live keys are on hold, automatically submit a clean Upgrade Request instead of failing.
        if (res.status === 503 || String(result.error || "").toLowerCase().includes("not configured")) {
          const reqRes = await fetch("/api/billing/upgrade-request", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              planTier: payload.planTier || "PRO",
              planName: payload.planTier === "BUSINESS" ? "Business" : payload.planTier === "PRO" ? "Standard" : payload.packId || "Upgrade",
              billingCycle: payload.billingCycle || cycle,
            }),
          });
          const reqData = await reqRes.json();
          if (reqRes.ok) {
            setMessage({
              type: "ok",
              text:
                reqData.message ||
                "Upgrade request submitted! Our team at info@standardesignature.com will activate your plan shortly.",
            });
            return;
          }
        }
        setMessage({ type: "err", text: result.error || "Billing action failed." });
        return;
      }
      if (result.orderId && result.keyId) {
        setMessage({
          type: "ok",
          text: `Razorpay order ${result.orderId} created (${result.planName}). Complete payment in your configured Razorpay checkout.`,
        });
      } else {
        setMessage({ type: "ok", text: result.message || "Billing updated successfully." });
        await loadHistory();
      }
    } catch {
      setMessage({ type: "err", text: "Network error while contacting billing service." });
    } finally {
      setBusyKey(null);
    }
  }

  const storagePct =
    data && data.usage.storageLimitBytes > 0
      ? Math.min(100, Math.round((data.usage.storageUsedBytes / data.usage.storageLimitBytes) * 100))
      : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <CreditCard size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Plan, Credits &amp; Billing</h2>
            <p className="text-sm text-slate-500">
              Manage your subscription, purchase extra document credits, and download invoices.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadHistory()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {message && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {message.type === "ok" ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" /> : <AlertCircle size={17} className="mt-0.5 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {loading && !data ? (
        <div className="py-8 text-center text-sm text-slate-500">Loading billing details…</div>
      ) : data ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Current Plan</div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">{data.plan.name}</div>
              <div className="mt-1 text-xs text-slate-600">{data.plan.priceLabel}</div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">Remaining Credits</div>
              <div className="mt-1 text-xl font-extrabold text-blue-900">{data.usage.creditBalance}</div>
              <div className="mt-1 text-xs text-blue-700/80">
                {data.usage.docsSentThisMonth} sent this cycle
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span className="inline-flex items-center gap-1"><HardDrive size={12} /> Storage</span>
                <span>{storagePct}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${storagePct}%` }} />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-600">
                <span>{formatBytes(data.usage.storageUsedBytes)} / {data.plan.storageLabel}</span>
                {data.usage.renewalDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={11} />
                    {new Date(data.usage.renewalDate).toLocaleDateString("en-IN")}
                  </span>
                )}
              </div>
            </div>
          </div>

          {canManageBilling && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                    <Sparkles size={15} className="text-blue-600" />
                    Upgrade / Change Plan
                  </h3>
                  <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setCycle("monthly")}
                      className={`rounded-full px-3 py-1 transition ${cycle === "monthly" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setCycle("yearly")}
                      className={`rounded-full px-3 py-1 transition ${cycle === "yearly" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
                    >
                      Yearly
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  <strong>Standard</strong> (100 docs/mo, 1 user, 3 signers, GPS/Selfie/WhatsApp, Unlimited* storage):{" "}
                  <strong>{cycle === "yearly" ? "₹5,988 / year" : "₹499 / month"}</strong>.{" "}
                  <strong>Business</strong> (500 docs/mo, up to 10 users, 5 signers, Team mgmt, Limited API, Priority support):{" "}
                  <strong>{cycle === "yearly" ? "₹17,988 / year" : "₹1,499 / month"}</strong>.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => void handleCheckout({ action: "subscribe", planTier: "PRO", billingCycle: cycle }, "PRO")}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {busyKey === "PRO" ? "Processing…" : `Select Standard (${cycle === "yearly" ? "₹5,988/yr" : "₹499/mo"})`}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => void handleCheckout({ action: "subscribe", planTier: "BUSINESS", billingCycle: cycle }, "BUSINESS")}
                    className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                  >
                    {busyKey === "BUSINESS" ? "Processing…" : `Select Business (${cycle === "yearly" ? "₹17,988/yr" : "₹1,499/mo"})`}
                  </button>
                  {data.plan.id !== "FREE" && (
                    <button
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => void handleCheckout({ action: "downgrade", planTier: "FREE" }, "FREE")}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <ArrowDownCircle size={13} />
                      {busyKey === "FREE" ? "Updating…" : "Downgrade to Free"}
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  *Unlimited storage is subject to our fair-usage policy for legitimate agreement workflows.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Buy Additional Document Credits</h3>
                <div className="grid grid-cols-2 gap-2">
                  {TOP_UP_PACKS.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => void handleCheckout({ action: "topup", creditPack: pack.id }, pack.id)}
                      className={`rounded-lg border px-3 py-2 text-left transition hover:border-blue-400 hover:bg-blue-50/40 disabled:opacity-50 ${
                        "popular" in pack && pack.popular ? "border-blue-500 bg-blue-50/30" : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{pack.credits} credits</span>
                        <span className="text-xs font-bold text-blue-700">{pack.price}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">{busyKey === pack.id ? "Processing…" : pack.perDoc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-3 text-sm font-bold text-slate-900">Credit &amp; Subscription History</h3>
            {data.transactions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
                No credit transactions recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Description</th>
                      <th className="px-3 py-2.5">Credits</th>
                      <th className="px-3 py-2.5">Balance</th>
                      <th className="px-3 py-2.5 text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/60">
                        <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                          {new Date(tx.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-3 py-2.5 text-slate-800">{tx.description || tx.type.replaceAll("_", " ")}</td>
                        <td className={`whitespace-nowrap px-3 py-2.5 font-semibold ${tx.amount >= 0 ? "text-emerald-700" : "text-slate-700"}`}>
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">{tx.balanceAfter}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right">
                          {tx.invoiceUrl ? (
                            <a
                              href={tx.invoiceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 font-semibold text-blue-700 hover:bg-blue-50"
                            >
                              <Download size={12} />
                              Receipt
                            </a>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="py-6 text-sm text-rose-600">Unable to load billing history.</div>
      )}
    </section>
  );
}
