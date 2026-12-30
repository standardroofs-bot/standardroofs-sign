"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  ArrowRight,
} from "lucide-react";
import { PLANS } from "@/lib/plans";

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

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on?: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;
function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

interface BillingHistory {
  isSuperAdmin?: boolean;
  tracking?: {
    userTrackingId: string;
    orgTrackingId: string;
  };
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
  const router = useRouter();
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
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setMessage({
            type: "err",
            text: "Unable to load Razorpay Checkout popup. Please disable ad blockers or check your internet connection and try again.",
          });
          return;
        }

        const rzp = new window.Razorpay({
          key: result.keyId,
          amount: result.amount,
          currency: result.currency || "INR",
          order_id: result.orderId,
          name: "Standard eSignature",
          description: result.planName || "Plan Upgrade",
          prefill: {
            name: result.userName || "",
            email: result.userEmail || "",
          },
          notes: {
            orgTrackingId: result.orgTrackingId || data?.tracking?.orgTrackingId || "",
            userTrackingId: result.userTrackingId || data?.tracking?.userTrackingId || "",
            planTier: result.planTier || payload.planTier || "",
          },
          theme: {
            color: "#2563EB",
          },
          handler: async (response: {
            razorpay_order_id?: string;
            razorpay_payment_id?: string;
            razorpay_signature?: string;
          }) => {
            setBusyKey(key);
            setMessage(null);
            try {
              const verifyRes = await fetch("/api/billing/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  planTier: result.planTier || payload.planTier || "PRO",
                  billingCycle: result.billingCycle || payload.billingCycle || cycle,
                  purchaseType: result.purchaseType || "SUBSCRIPTION",
                  creditAmount: result.creditAmount || 0,
                }),
              });
              const verifyData = await verifyRes.json().catch(() => ({}));
              if (!verifyRes.ok) {
                setMessage({
                  type: "err",
                  text: verifyData.error || "Payment verification failed. No plan changes were made.",
                });
                return;
              }
              setMessage({
                type: "ok",
                text: `Payment verified! ${verifyData.planName || "Your plan"} is now active for this workspace.`,
              });
              await loadHistory();
              router.refresh();
            } catch {
              setMessage({
                type: "err",
                text: "Network error while verifying payment. Please refresh in a moment or contact info@standardesignature.com.",
              });
            } finally {
              setBusyKey(null);
            }
          },
          modal: {
            ondismiss: () => {
              setMessage({
                type: "err",
                text: "Payment cancelled. No plan changes were made.",
              });
              setBusyKey(null);
            },
          },
        });

        rzp.on?.("payment.failed", (resp) => {
          setMessage({
            type: "err",
            text: resp.error?.description || "Payment failed. Please try again with a different payment method.",
          });
          setBusyKey(null);
        });

        rzp.open();
      } else {
        setMessage({ type: "ok", text: result.message || "Billing updated successfully." });
        await loadHistory();
        router.refresh();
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
          {data.isSuperAdmin && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
              <div>
                <span className="font-bold">Super Admin — Unlimited Platform Access.</span>{" "}
                <span className="text-emerald-800">
                  This account is never restricted by Free plan caps or 14-day trial expiration.
                </span>
              </div>
            </div>
          )}

          {!data.isSuperAdmin && data.usage.creditBalance <= 5 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0 text-amber-600" />
                <span>
                  <strong>Low credits alert:</strong> Only <strong>{data.usage.creditBalance}</strong>{" "}
                  document credit{data.usage.creditBalance === 1 ? "" : "s"} remaining. Top up below or upgrade to avoid send interruptions.
                </span>
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Current Plan</div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">{data.plan.name}</div>
              <div className="mt-1 text-xs text-slate-600">{data.plan.priceLabel}</div>
              {data.tracking && (
                <div className="mt-2 pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono text-slate-500">
                  <span>Org: <strong className="text-slate-700">{data.tracking.orgTrackingId}</strong></span>
                  <span>·</span>
                  <span>User: <strong className="text-slate-700">{data.tracking.userTrackingId}</strong></span>
                </div>
              )}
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
            <div className="space-y-6">
              {/* Full 4-Card Plans & Document Limits Grid */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                      <Sparkles size={15} className="text-blue-600" />
                      Plans &amp; Document Limits
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Compare plans and upgrade your workspace in one place.
                    </p>
                  </div>
                  <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setCycle("monthly")}
                      className={`rounded-full px-3.5 py-1.5 transition ${cycle === "monthly" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setCycle("yearly")}
                      className={`rounded-full px-3.5 py-1.5 transition ${cycle === "yearly" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
                    >
                      Yearly
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Object.values(PLANS)
                    .filter((p) => p.id !== "PRIVATE_VAULT" && p.id !== "ENTERPRISE")
                    .map((p) => {
                      const isCurrent = data.plan.id === p.id;
                      const isPro = p.id === "PRO";
                      const displayPrice =
                        p.priceInr === null
                          ? "Custom"
                          : p.priceInr === 0
                            ? "Free"
                            : cycle === "yearly"
                              ? `₹${(p.yearlyPriceInr || p.priceInr * 12).toLocaleString("en-IN")} / year`
                              : `₹${p.priceInr.toLocaleString("en-IN")} / month`;

                      return (
                        <div
                          key={p.id}
                          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                            isCurrent
                              ? "border-blue-600 bg-blue-50/40 shadow-xs ring-1 ring-blue-600/20"
                              : isPro
                                ? "border-blue-200 hover:border-blue-300 bg-white"
                                : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900">{p.name}</span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                                  isCurrent
                                    ? "bg-blue-600 text-white"
                                    : isPro
                                      ? "bg-blue-100 text-blue-800"
                                      : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {isCurrent ? "Active Plan" : p.badge}
                              </span>
                            </div>
                            <div>
                              <div className="text-lg font-black text-slate-900">{displayPrice}</div>
                              <div className="text-[11px] text-blue-700 font-semibold mt-0.5">
                                {p.storageLabel} •{" "}
                                {p.monthlyDocLimit === -1 ? "Custom limit" : `${p.monthlyDocLimit} docs/mo`}
                              </div>
                            </div>
                            <ul className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                              {p.features.map((feat, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-4 mt-3 border-t border-slate-100">
                            {isCurrent ? (
                              <button
                                type="button"
                                disabled
                                className="w-full py-2 rounded-xl bg-blue-100 text-blue-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-default"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                                Current Plan
                              </button>
                            ) : p.contactOnly ? (
                              <button
                                type="button"
                                disabled={busyKey !== null}
                                onClick={() =>
                                  void handleCheckout(
                                    { action: "subscribe", planTier: p.id, billingCycle: cycle },
                                    p.id
                                  )
                                }
                                className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                              >
                                Contact sales <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            ) : p.id === "FREE" ? (
                              <button
                                type="button"
                                disabled={busyKey !== null}
                                onClick={() =>
                                  void handleCheckout({ action: "downgrade", planTier: "FREE" }, "FREE")
                                }
                                className="w-full py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-50"
                              >
                                <ArrowDownCircle size={13} />
                                {busyKey === "FREE" ? "Updating…" : "Switch to Free"}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busyKey !== null}
                                onClick={() =>
                                  void handleCheckout(
                                    { action: "subscribe", planTier: p.id, billingCycle: cycle },
                                    p.id
                                  )
                                }
                                className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition disabled:opacity-50 ${
                                  isPro
                                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                    : "bg-slate-900 hover:bg-slate-800 text-white"
                                }`}
                              >
                                {busyKey === p.id ? "Processing…" : `Upgrade to ${p.name}`}
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
                <p className="text-[11px] text-slate-400">
                  *Unlimited storage is subject to our fair-usage policy for legitimate agreement workflows.
                </p>
              </div>

              {/* Additional Credits */}
              <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Buy Additional Document Credits</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                      <div className="flex items-center justify-between gap-2">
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
