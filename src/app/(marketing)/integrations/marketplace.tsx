"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Cloud,
  CreditCard,
  Database,
  Mail,
  MessageCircle,
  MessageSquare,
  Search,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import { TiltCard } from "../motion-primitives";

type Entry = {
  name: string;
  category: string;
  state: "Live" | "Sandbox" | "Planned";
  description: string;
  iconBg: string;
  icon: typeof Mail;
};

const entries: Entry[] = [
  { name: "WhatsApp Business", category: "Communication", state: "Live", description: "Signer link delivery when an organization’s Meta Business credentials and messaging setup are ready.", iconBg: "bg-emerald-500 text-white", icon: MessageCircle },
  { name: "Email / SMTP", category: "Communication", state: "Live", description: "Request and reminder email through configured organization or platform SMTP.", iconBg: "bg-[#2563EB] text-white", icon: Mail },
  { name: "Razorpay", category: "Payments", state: "Sandbox", description: "Subscription route exists; verify provider sandbox and plan reconciliation before live billing.", iconBg: "bg-sky-600 text-white", icon: CreditCard },
  { name: "Zoho CRM", category: "CRM", state: "Planned", description: "No customer OAuth connection or CRM sync is available yet.", iconBg: "bg-amber-500 text-white", icon: Database },
  { name: "Salesforce", category: "CRM", state: "Planned", description: "No customer OAuth connection or Salesforce sync is available yet.", iconBg: "bg-cyan-600 text-white", icon: Cloud },
  { name: "HubSpot", category: "CRM", state: "Planned", description: "CRM connector is on the roadmap.", iconBg: "bg-orange-500 text-white", icon: Sparkles },
  { name: "Google Drive", category: "Cloud storage", state: "Planned", description: "No user-connected Drive import or archive flow is available.", iconBg: "bg-emerald-600 text-white", icon: Cloud },
  { name: "Microsoft 365 / OneDrive", category: "Cloud storage", state: "Planned", description: "No user-connected OneDrive synchronization is available.", iconBg: "bg-blue-600 text-white", icon: Cloud },
  { name: "Dropbox", category: "Cloud storage", state: "Planned", description: "A customer-facing Dropbox connection is not currently implemented.", iconBg: "bg-blue-700 text-white", icon: Cloud },
  { name: "Slack", category: "Communication", state: "Planned", description: "No Slack workspace app or event notifications are available.", iconBg: "bg-rose-500 text-white", icon: MessageSquare },
  { name: "Microsoft Teams", category: "Communication", state: "Planned", description: "No Teams app or notifications are available.", iconBg: "bg-slate-700 text-white", icon: Users },
  { name: "Zapier, Make & n8n", category: "Automation", state: "Planned", description: "No supported public API or automation trigger contract is available yet.", iconBg: "bg-amber-600 text-white", icon: Workflow },
  { name: "Stripe", category: "Payments", state: "Planned", description: "No Stripe payment integration is available.", iconBg: "bg-blue-600 text-white", icon: CreditCard },
];

const categories = ["All", ...Array.from(new Set(entries.map((e) => e.category)))];

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function IntegrationMarketplace() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(
    () =>
      entries.filter(
        (e) =>
          (category === "All" || e.category === category) &&
          (e.name.toLowerCase().includes(query.toLowerCase()) ||
            e.description.toLowerCase().includes(query.toLowerCase()))
      ),
    [category, query]
  );

  return (
    <div className="space-y-8">
      {/* Search + Spring layoutId Filter Tabs */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <label
          htmlFor="integration-search"
          className="flex h-12 w-full max-w-sm items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-100"
        >
          <Search size={17} className="shrink-0 text-slate-400" />
          <input
            id="integration-search"
            name="integration-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find an integration..."
            aria-label="Search integrations"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </label>

        <div
          className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto rounded-full border border-slate-200 bg-white p-1.5 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible"
          aria-label="Filter integrations"
        >
          {categories.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item)}
                className={`relative min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold transition-colors md:min-h-0 ${
                  active ? "text-white" : "text-slate-600 hover:text-[#2563EB]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="marketplace-active-filter"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#2563EB] shadow-sm"
                  />
                )}
                <span className="relative z-10">{item}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {filtered.map((entry) => {
          const Icon = entry.icon;
          const badgeClass =
            entry.state === "Live"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : entry.state === "Sandbox"
              ? "border-amber-200 bg-amber-50 text-amber-700"
              : "border-slate-200 bg-slate-100 text-slate-600";

          return (
            <TiltCard key={entry.name} maxTilt={5} glowColor="rgba(37, 99, 235, 0.11)">
              <article className="flex h-full flex-col rounded-[20px] border border-slate-200 bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-blue-300 hover:shadow-[0_18px_38px_rgba(37,99,235,0.11)]">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl shadow-sm ${entry.iconBg}`}
                  >
                    <Icon size={20} />
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${badgeClass}`}
                  >
                    {entry.state}
                  </span>
                </div>

                <span className="inline-flex w-fit rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  {entry.category}
                </span>

                <h3 className="mt-2.5 text-lg font-extrabold tracking-tight text-slate-900">
                  {entry.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {entry.description}
                </p>

                <Link
                  href={`/integrations/${slugify(entry.name)}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] transition hover:text-[#1D4ED8]"
                >
                  Details <ArrowRight size={14} />
                </Link>
              </article>
            </TiltCard>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-sm font-medium text-slate-500">
          No integrations match “{query}”. Try clearing your search or switching categories.
        </div>
      )}
    </div>
  );
}
