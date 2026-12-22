"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Search } from "lucide-react";

const entries = [
  ["WhatsApp Business", "Communication", "Configured", "Signer link delivery when an organization’s Meta Business credentials and messaging setup are ready."],
  ["Email / SMTP", "Communication", "Configured", "Request and reminder email through configured organization or platform SMTP."],
  ["Razorpay", "Payments", "Sandbox review", "Subscription route exists; verify provider sandbox and plan reconciliation before live billing."],
  ["Zoho CRM", "CRM", "Planned", "No customer OAuth connection or CRM sync is available yet."],
  ["Salesforce", "CRM", "Planned", "No customer OAuth connection or Salesforce sync is available yet."],
  ["HubSpot", "CRM", "Planned", "CRM connector is on the roadmap."],
  ["Google Drive", "Cloud storage", "Planned", "No user-connected Drive import or archive flow is available."],
  ["Microsoft 365 / OneDrive", "Cloud storage", "Planned", "No user-connected OneDrive synchronization is available."],
  ["Dropbox", "Cloud storage", "Planned", "A customer-facing Dropbox connection is not currently implemented."],
  ["Slack", "Communication", "Planned", "No Slack workspace app or event notifications are available."],
  ["Microsoft Teams", "Communication", "Planned", "No Teams app or notifications are available."],
  ["Zapier, Make & n8n", "Automation", "Planned", "No supported public API or automation trigger contract is available yet."],
  ["Stripe", "Payments", "Planned", "No Stripe payment integration is available."],
];
const categories = ["All", ...Array.from(new Set(entries.map(([name, category]) => category)))];
export function IntegrationMarketplace() {
  const [query, setQuery] = useState(""); const [category, setCategory] = useState("All");
  const filtered = useMemo(() => entries.filter(([name, group]) => (category === "All" || group === category) && name.toLowerCase().includes(query.toLowerCase())), [category, query]);
  return <><section className="marketplace-tools site-container"><label className="marketplace-search" htmlFor="integration-search"><Search size={17}/><input id="integration-search" name="integration-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find an integration" aria-label="Search integrations"/></label><div className="marketplace-filters" aria-label="Filter integrations">{categories.map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div></section><section className="site-container marketplace-grid" aria-live="polite">{filtered.map(([name, group, state, description]) => <article className="marketplace-entry" key={name}><div className="marketplace-entry-top"><span className="marketplace-icon"><CheckCircle2 size={19}/></span><span className={`marketplace-status ${state === "Configured" ? "is-configured" : ""}`}>{state}</span></div><small>{group}</small><h2>{name}</h2><p>{description}</p><Link href={`/integrations/${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`}>Details <ArrowRight size={14}/></Link></article>)}</section>{filtered.length === 0 && <p className="site-container marketplace-empty">No integrations match that search.</p>}</>;
}
