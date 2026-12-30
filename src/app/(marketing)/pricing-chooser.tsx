"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Minus,
  ShieldCheck,
  Send,
  Layers,
  Users,
  Sparkles,
} from "lucide-react";

type Plan = {
  name: string;
  qty: string;
  monthly: string;
  yearly: string;
  suffix: string;
  detail: string;
  features: string[];
  moreFeatures?: string[];
  featured?: boolean;
  badge?: string;
};

type FeatureRow = {
  label: string;
  values: [string, string, string, string];
};

type FeatureGroup = {
  id: string;
  title: string;
  icon: typeof Layers;
  rows: FeatureRow[];
};

const GROUPS: FeatureGroup[] = [
  {
    id: "main",
    title: "Plan Allowances & Core Features",
    icon: Layers,
    rows: [
      { label: "Price / month", values: ["Free", "₹499", "₹1,499", "Custom"] },
      { label: "Documents", values: ["10 total", "100/month", "500/month", "Custom"] },
      { label: "Users", values: ["1", "1", "10", "Custom"] },
      { label: "Storage", values: ["Limited", "Unlimited*", "Unlimited*", "Custom"] },
      { label: "Signers / document", values: ["2", "3", "5", "Custom"] },
      { label: "PDF upload", values: ["Yes", "Yes", "Yes", "Yes"] },
      { label: "E-signature", values: ["Yes", "Yes", "Yes", "Yes"] },
      { label: "Templates", values: ["Basic", "Yes", "Advanced", "Unlimited"] },
    ],
  },
  {
    id: "verify",
    title: "Evidence & Audit Trail",
    icon: ShieldCheck,
    rows: [
      { label: "GPS capture", values: ["—", "Yes", "Yes", "Advanced"] },
      { label: "Selfie capture", values: ["—", "Yes", "Yes", "Advanced"] },
      { label: "Photo-integrated signature", values: ["—", "Yes", "Yes", "Yes"] },
      { label: "Audit trail", values: ["Basic", "Standard", "Advanced", "Advanced"] },
    ],
  },
  {
    id: "delivery",
    title: "Delivery & Reminders",
    icon: Send,
    rows: [
      { label: "WhatsApp links", values: ["—", "Yes", "Yes", "Yes"] },
      { label: "Email reminders", values: ["—", "Yes", "Yes", "Yes"] },
    ],
  },
  {
    id: "team",
    title: "Teams, API & Branding",
    icon: Users,
    rows: [
      { label: "Team management", values: ["—", "—", "Yes", "Yes"] },
      { label: "API integration", values: ["—", "—", "Limited", "Advanced"] },
      { label: "White labelling", values: ["—", "—", "—", "Yes"] },
    ],
  },
  {
    id: "support",
    title: "Support",
    icon: Sparkles,
    rows: [
      { label: "Priority support", values: ["—", "—", "Yes", "Dedicated"] },
    ],
  },
];

function CellValue({ value }: { value: string }) {
  if (value === "Yes" || value === "Included") {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600" title="Yes">
        <Check size={14} strokeWidth={2.6} />
      </span>
    );
  }
  if (value === "—") {
    return <Minus size={15} className="mx-auto text-slate-300" />;
  }
  if (value === "Coming soon") {
    return (
      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
        Coming soon
      </span>
    );
  }
  return <span className="text-xs font-semibold text-slate-800">{value}</span>;
}

export function PricingChooser({ plans }: { plans: Plan[] }) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    main: true,
    verify: true,
    delivery: true,
    team: true,
    support: true,
  });

  const formatDisplayPrice = (planName: string, rawPrice: string, yearly: boolean) => {
    if (currency === "INR" || rawPrice === "Free" || rawPrice === "Contact" || rawPrice === "Custom") {
      return rawPrice;
    }
    if (planName === "Standard") return yearly ? "$72" : "$6";
    if (planName === "Business") return yearly ? "$216" : "$18";
    return rawPrice;
  };

  const toggleCard = (name: string) =>
    setExpandedCards((prev) => ({ ...prev, [name]: !prev[name] }));
  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="mx-auto w-full max-w-[1220px] px-4 pt-6 pb-10 sm:px-6">
      {/* Billing Toggle */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-4">
        <div
          className="inline-flex items-center rounded-full border border-blue-200 bg-[#F3F7FF] p-1"
          role="group"
          aria-label="Billing period"
        >
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              billing === "monthly"
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-slate-600 hover:text-blue-700"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
              billing === "yearly"
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-slate-600 hover:text-blue-700"
            }`}
          >
            Yearly
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                billing === "yearly"
                  ? "bg-white/20 text-white"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              Annual billing
            </span>
          </button>
        </div>

        <div
          className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1"
          role="group"
          aria-label="Currency selector"
        >
          <button
            type="button"
            onClick={() => setCurrency("USD")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              currency === "USD" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            USD $
          </button>
          <button
            type="button"
            onClick={() => setCurrency("INR")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              currency === "INR" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            INR ₹
          </button>
        </div>

        <p className="text-xs font-medium text-slate-500">
          {currency === "USD"
            ? billing === "yearly"
              ? "Approx. Standard: $58 / year · Business: $173 / year (billed in INR via Razorpay)."
              : "Approx. Standard: $6 / month · Business: $18 / month (up to 15 users, billed in INR)."
            : billing === "yearly"
              ? "Standard: ₹4,790 / year (save 20%) · Business: ₹14,390 / year (save 20%). 1 doc = 1 envelope sent."
              : "Standard: ₹499 / month · Business: ₹1,499 / month (up to 15 users). 1 doc = 1 envelope sent."}
        </p>
      </div>

      {/* 4-Card Pricing Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => {
          const yearly = billing === "yearly";
          const rawPrice = yearly ? p.yearly : p.monthly;
          const price = formatDisplayPrice(p.name, rawPrice, yearly);
          const contact = rawPrice === "Contact" || rawPrice === "Custom";
          const expanded = Boolean(expandedCards[p.name]);
          const allFeatures = [...p.features, ...(p.moreFeatures || [])];

          return (
            <article
              key={p.name}
              className={`flex flex-col rounded-2xl border bg-white p-6 transition-all duration-200 hover:-translate-y-1 ${
                p.featured
                  ? "border-2 border-[#2563EB] bg-gradient-to-b from-[#F5F9FF] to-white shadow-[0_18px_40px_rgba(37,99,235,0.14)]"
                  : "border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md"
              }`}
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                    {p.name}
                  </h2>
                  <p className="whitespace-nowrap text-xs font-semibold text-blue-600">{p.qty}</p>
                </div>
                {p.featured && (
                  <span className="shrink-0 rounded-full bg-[#2563EB] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    Most Popular
                  </span>
                )}
                {!p.featured && p.badge && (
                  <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                    {p.badge}
                  </span>
                )}
              </div>

              <p className="min-h-[42px] text-xs leading-relaxed text-slate-600">
                {p.detail}
              </p>

              <div className="my-5 border-t border-slate-100 pt-4">
                <div className="flex items-baseline gap-1.5">
                  <strong className="text-3xl font-extrabold tracking-tight text-slate-900">
                    {price}
                  </strong>
                  <span className="text-xs font-medium text-slate-500">
                    {contact
                      ? ""
                      : p.name === "Personal"
                      ? "/ forever"
                      : yearly
                      ? "/ year"
                      : p.suffix}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {p.name === "Standard"
                    ? yearly
                      ? "₹499 × 12 billed annually"
                      : "Or ₹4,790 billed yearly (save 20%)"
                    : p.name === "Business"
                    ? yearly
                      ? "₹1,499 × 12 billed annually · Up to 10 users"
                      : "Or ₹14,390 billed yearly · Up to 15 users"
                    : p.name === "Personal"
                    ? "No card required"
                    : "White labelling & dedicated support"}
                </p>
              </div>

              <Link
                href={contact ? "/contact" : "/signup"}
                className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition ${
                  p.featured
                    ? "bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8]"
                    : "border border-slate-300 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {p.name === "Personal"
                  ? "Start free"
                  : contact
                  ? "Contact sales"
                  : `Choose ${p.name}`}
                <ArrowRight size={15} />
              </Link>

              <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
                {(expanded ? allFeatures : p.features).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check size={14} className="mt-0.5 shrink-0 text-[#2563EB]" strokeWidth={2.5} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {(p.moreFeatures?.length || 0) > 0 && (
                <button
                  type="button"
                  onClick={() => toggleCard(p.name)}
                  className="mt-4 inline-flex items-center justify-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  {expanded ? "Hide features" : "See all features"}
                  {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {/* SignNow-Style Grouped Collapsible Comparison Table */}
      <div className="mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Full comparison
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Compare every feature across plans
            </h2>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs">
            <input
              type="checkbox"
              checked={differencesOnly}
              onChange={(e) => setDifferencesOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Show differences only
          </label>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-[#F5F9FF] border-b border-blue-100">
              <tr>
                <th className="sticky left-0 z-20 bg-[#F5F9FF] w-[34%] min-w-[145px] px-4 sm:px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Features
                </th>
                {plans.map((p) => (
                  <th key={p.name} className="px-3 py-4 text-center">
                    <div className="text-sm font-extrabold text-slate-900">{p.name}</div>
                    <Link
                      href={p.monthly === "Contact" || p.monthly === "Custom" ? "/contact" : "/signup"}
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        p.featured
                          ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                          : "border border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700"
                      }`}
                    >
                      {p.monthly === "Contact" || p.monthly === "Custom" ? "Contact" : "Start"}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GROUPS.map((group) => {
                const Icon = group.icon;
                const isOpen = openGroups[group.id];
                const visibleRows = differencesOnly
                  ? group.rows.filter((r) => new Set(r.values).size > 1)
                  : group.rows;
                if (visibleRows.length === 0) return null;

                return (
                  <GroupRows
                    key={group.id}
                    group={group}
                    Icon={Icon}
                    isOpen={isOpen}
                    onToggle={() => toggleGroup(group.id)}
                    rows={visibleRows}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          *<strong>Unlimited storage</strong> is subject to our fair-usage policy for legitimate
          agreement and business document workflows. Automated abuse or non-agreement archival may
          be reviewed with the workspace owner.
        </p>
      </div>
    </div>
  );
}

function GroupRows({
  group,
  Icon,
  isOpen,
  onToggle,
  rows,
}: {
  group: FeatureGroup;
  Icon: typeof Layers;
  isOpen: boolean;
  onToggle: () => void;
  rows: FeatureRow[];
}) {
  return (
    <>
      <tr className="border-t border-slate-200 bg-slate-50/80">
        <td colSpan={5} className="px-5 py-3">
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full items-center justify-between text-left text-sm font-bold text-slate-900"
          >
            <span className="inline-flex items-center gap-2">
              <Icon size={15} className="text-[#2563EB]" />
              {group.title}
            </span>
            {isOpen ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
          </button>
        </td>
      </tr>
      {isOpen &&
        rows.map((row) => (
          <tr key={row.label} className="border-t border-slate-100 hover:bg-blue-50/30">
            <td className="sticky left-0 z-10 bg-white px-4 sm:px-5 py-3.5 text-sm text-slate-700">{row.label}</td>
            {row.values.map((val, idx) => (
              <td key={`${row.label}-${idx}`} className="px-3 py-3.5 text-center">
                <CellValue value={val} />
              </td>
            ))}
          </tr>
        ))}
    </>
  );
}
