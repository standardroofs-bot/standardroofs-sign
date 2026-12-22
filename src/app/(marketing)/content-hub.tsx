import Link from "next/link";
import { ArrowRight, Check, CircleHelp, ShieldCheck } from "lucide-react";
import { Subpage3DHero } from "./subpage-3d-hero";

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
  const lower = `${eyebrow} ${title}`.toLowerCase();
  const variant = lower.includes("trust") || lower.includes("secur")
    ? "security"
    : lower.includes("integrat") || lower.includes("api") || lower.includes("develop") || lower.includes("connect")
    ? "integrations"
    : "emblem";
  return <div className="v3-hub-page">
    <section className="v3-hub-hero"><div className="v3-hub-hero-index"><span>STANDARD ESIGNATURE</span><span>{eyebrow}</span></div><div className="v3-hub-hero-main"><div><h1>{title}</h1><p style={{ marginTop: 18, color: "#475569", fontSize: 15, lineHeight: 1.7, maxWidth: 520 }}>{introduction}</p><div className="v3-hub-actions" style={{ marginTop: 22 }}><Link className="v3-button v3-button-blue" href={primaryHref}>{primaryLabel}<ArrowRight size={15} /></Link><Link className="v3-hub-secondary" href={secondaryHref}>{secondaryLabel}<ArrowRight size={14}/></Link></div></div><div className="flex w-full justify-start md:justify-end"><Subpage3DHero variant={variant} /></div></div><div className="v3-hub-hero-bottom"><span>Clarity at every step</span><span><i/> Current product information</span></div></section>
    <section className="v3-hub-main"><div className="v3-hub-content"><div className="v3-hub-list">{sections.map((section, index) => <article className="v3-hub-row" key={section.title}><span className="v3-hub-index">{String(index + 1).padStart(2, "0")}</span><div className="v3-hub-row-content">{section.status && <span className={`v3-hub-status ${section.status === "Available now" ? "is-live" : ""}`}><i/>{section.status}</span>}<h2>{section.title}</h2><p>{section.description}</p><ul>{section.points.map((point) => <li key={point}><Check size={14}/>{point}</li>)}</ul></div><ArrowRight className="v3-hub-row-arrow" size={17}/></article>)}</div>
      <aside className="v3-hub-aside"><span><ShieldCheck size={19}/></span><small>PRODUCT STATUS</small><h2>Clear about what’s available.</h2><p>Product descriptions reflect the current Standard eSignature workspace. Planned services are labeled and are not represented as live integrations.</p><Link href="/trust">Visit the trust center <ArrowRight size={14}/></Link></aside>
    </div></section>
    {note && <section className="v3-hub-note"><CircleHelp size={17}/><p>{note}</p></section>}
    <section className="v3-hub-cta"><div><p className="v3-overline v3-overline-light"><span/> Need help with your workflow?</p><h2>Let’s make the next step clear.</h2><p>Tell us about the document, the signers and the record your team needs to keep.</p></div><Link className="v3-button v3-button-light" href="/contact">Share your workflow <ArrowRight size={15}/></Link></section>
  </div>;
}
