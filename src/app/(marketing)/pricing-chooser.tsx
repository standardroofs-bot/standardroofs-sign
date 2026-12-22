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
    title: "Main features",
    icon: Layers,
    rows: [
      { label: "Monthly document credits", values: ["10", "100", "500", "1,000"] },
      { label: "Electronic signatures in browser", values: ["Included", "Included", "Included", "Included"] },
      { label: "Multi-Signature workflows", values: ["Included", "Included", "Included", "Included"] },
      { label: "Reusable PDF templates", values: ["Included", "Included", "Included", "Included"] },
      { label: "Cloud Drive storage", values: ["1 GB", "100 GB", "100 GB", "1 TB"] },
    ],
  },
  {
    id: "delivery",
    title: "Delivery & Signing Experience",
    icon: Send,
    rows: [
      { label: "SMS, Email & WhatsApp signing links", values: ["Included", "Included", "Included", "Included"] },
      { label: "No app install required for signers", values: ["Included", "Included", "Included", "Included"] },
      { label: "Mobile-friendly browser signing", values: ["Included", "Included", "Included", "Included"] },
      { label: "Automated 24-hour reminders", values: ["Included", "Included", "Included", "Included"] },
    ],
  },
  {
    id: "verify",
    title: "Identity & Verification",
    icon: ShieldCheck,
    rows: [
      { label: "Optional selfie evidence", values: ["Included", "Included", "Included", "Included"] },
      { label: "Optional GPS location stamp", values: ["Included", "Included", "Included", "Included"] },
      { label: "SHA-256 tamper-evident hash", values: ["Included", "Included", "Included", "Included"] },
      { label: "QR verification & audit certificate", values: ["Included", "Included", "Included", "Included"] },
      { label: "UIDAI Aadhaar eSign integration", values: ["Coming soon", "Coming soon", "Coming soon", "Coming soon"] },
    ],
  },
  {
    id: "team",
    title: "Automation & Team Controls",
    icon: Users,
    rows: [
      { label: "Sequential & parallel routing", values: ["Included", "Included", "Included", "Included"] },
      { label: "Bulk CSV sending", values: ["—", "Included", "Included", "Included"] },
      { label: "Team workspace & role permissions", values: ["—", "Included", "Included", "Included"] },
      { label: "Credit top-up packs (50–500 docs)", values: ["Included", "Included", "Included", "Included"] },
      { label: "Public REST API & outgoing webhooks", values: ["Coming soon", "Coming soon", "Coming soon", "Coming soon"] },
    ],
  },
  {
    id: "security",
    title: "Security & Support",
    icon: Sparkles,
    rows: [
      { label: "Expiring signing links", values: ["Included", "Included", "Included", "Included"] },
      { label: "Access passcode / PIN protection", values: ["Included", "Included", "Included", "Included"] },
      { label: "Onboarding & support", values: ["Standard", "Priority email", "Dedicated", "Priority"] },
    ],
  },
];

function CellValue({ value }: { value: string }) {
  if (value === "Included") {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <Check size={14} strokeWidth={2.6} />
      </span>
    );
  }
  if (value === "—") {
    return <Minus size={15} className="mx-auto text-slate-300" />;
  }
  if (value === "Coming soon") {
    return (
      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
        Coming soon
      </span>
    );
  }
  return <span className="text-xs font-semibold text-slate-800">{value}</span>;
}

export function PricingChooser({ plans }: { plans: Plan[] }) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    main: true,
    delivery: true,
    verify: true,
    team: true,
    security: true,
  });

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
        <p className="text-xs font-medium text-slate-500">
          {billing === "yearly"
            ? "Standard: ₹18,000 billed annually."
            : "Standard: ₹1,500 billed monthly. Top up extra credits anytime."}
        </p>
      </div>

      {/* 4-Card Pricing Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => {
          const yearly = billing === "yearly";
          const price = yearly ? p.yearly : p.monthly;
          const contact = price === "Contact" || price === "Custom";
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
                      ? "/ custom"
                      : p.name === "Personal Free"
                      ? "/ free"
                      : yearly
                      ? "/ year"
                      : p.suffix}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {p.name === "Standard"
                    ? yearly
                      ? "Includes 1,200 annual document credits"
                      : "Or ₹18,000 billed yearly"
                    : p.name === "Personal Free"
                    ? "No card required"
                    : "Tailored with our team"}
                </p>
              </div>

              <Link
                href={contact ? "/contact" : "/signup"}
                className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-bold transition ${
                  p.featured
                    ? "bg-[#2563EB] text-white shadow-sm hover:bg-[#1D4ED8]"
                    : "border border-slate-300 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {p.name === "Personal Free"
                  ? "Start free"
                  : contact
                  ? "Contact sales"
                  : "Choose Standard"}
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
                <th className="w-[34%] px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Features
                </th>
                {plans.map((p) => (
                  <th key={p.name} className="px-3 py-4 text-center">
                    <div className="text-sm font-extrabold text-slate-900">{p.name}</div>
                    <Link
                      href={p.monthly === "Contact" ? "/contact" : "/signup"}
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        p.featured
                          ? "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                          : "border border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700"
                      }`}
                    >
                      {p.monthly === "Contact" ? "Contact" : "Start"}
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
            <td className="px-5 py-3.5 text-sm text-slate-700">{row.label}</td>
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
