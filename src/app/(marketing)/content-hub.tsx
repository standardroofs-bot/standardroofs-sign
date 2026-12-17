import Link from "next/link";
import { ArrowRight, Check, CircleHelp, FileCheck2, ShieldCheck } from "lucide-react";

export interface HubSection {
  title: string;
  description: string;
  points: string[];
  status?: string;
}

export function ContentHub({
  eyebrow,
  title,
  introduction,
  sections,
  primaryHref = "/contact",
  primaryLabel = "Talk to our team",
  secondaryHref = "/features",
  secondaryLabel = "Explore the product",
  note,
}: {
  eyebrow: string;
  title: string;
  introduction: string;
  sections: HubSection[];
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  note?: string;
}) {
  return <>
    <section className="hub-hero"><div className="site-container"><p className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</p><h1>{title}</h1><p>{introduction}</p><div className="hub-actions"><Link className="button button-primary" href={primaryHref}>{primaryLabel}<ArrowRight size={16} /></Link><Link className="button button-secondary" href={secondaryHref}>{secondaryLabel}</Link></div></div></section>
    <section className="site-container hub-content"><div className="hub-sections">{sections.map((section, index) => <article className="hub-section" key={section.title}><div className="hub-section-index">{String(index + 1).padStart(2, "0")}</div><div className="hub-section-body">{section.status && <span className={`hub-status ${section.status === "Available now" ? "hub-status-live" : ""}`}>{section.status}</span>}<h2>{section.title}</h2><p>{section.description}</p><ul>{section.points.map((point) => <li key={point}><Check size={15} />{point}</li>)}</ul></div></article>)}</div>
      <aside className="hub-aside"><div className="hub-aside-mark"><ShieldCheck size={23} /></div><h2>Clear about what’s available.</h2><p>Product descriptions on this site reflect the current Standard eSignature workspace. Planned services are labeled; they are not represented as live integrations.</p><Link href="/trust">Visit the trust center <ArrowRight size={14} /></Link></aside>
    </section>
    {note && <section className="hub-note site-container"><CircleHelp size={17} /><p>{note}</p></section>}
    <section className="hub-bottom"><div className="site-container"><FileCheck2 size={20} /><div><h2>Have a specific workflow in mind?</h2><p>Tell us about the document, the signers and the records your team needs to keep.</p></div><Link href="/contact">Share your workflow <ArrowRight size={15} /></Link></div></section>
  </>;
}
