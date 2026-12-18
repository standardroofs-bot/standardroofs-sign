"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, FileSignature, Menu, ShieldCheck, Sparkles, X } from "lucide-react";

const navigation = {
  Product: {
    summary: "A considered path from document to signed record.",
    links: [["Electronic signatures", "/products/electronic-signatures", "Prepare and complete agreements."], ["Request signatures", "/products/request-signatures", "Invite recipients and follow progress."], ["Document editor", "/products/document-editor", "Place fields and assign signers."], ["Templates", "/products/templates", "Reuse your prepared documents."], ["Mobile signing", "/products/mobile-signing", "Sign in a phone browser."]],
    feature: ["The workspace", "See every request and its next step.", "/how-it-works"],
  },
  Solutions: {
    summary: "Workflows shaped around the way your teams work.",
    links: [["Construction & roofing", "/industries/construction", "Approvals, work orders and handovers."], ["Real estate", "/industries/real-estate", "Leases and property records."], ["Human resources", "/teams/hr", "Offer letters and onboarding."], ["Sales teams", "/teams/sales", "Proposals and customer approvals."], ["Manufacturing", "/industries/manufacturing", "Purchase and delivery records."]],
    feature: ["Find your workflow", "See how teams use eSignature.", "/solutions"],
  },
  Resources: {
    summary: "Practical guidance, product details and a direct line to our team.",
    links: [["How it works", "/how-it-works", "Follow the signing journey."], ["Security & trust", "/security", "Understand the signing record."], ["Help center", "/help", "Answers for senders and signers."], ["Integrations", "/integrations", "See connection availability."], ["Developer portal", "/developers", "Review the current API roadmap."]],
    feature: ["Talk to our team", "Tell us about your agreement flow.", "/contact"],
  },
} as const;

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<keyof typeof navigation | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(null); setMobileOpen(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return <div className="marketing-site v3-site">
    <header className={`v3-header ${open ? "menu-open" : ""}`} onMouseLeave={() => setOpen(null)}>
      <div className="v3-nav-inner">
        <Link className="v3-brand" href="/" onClick={() => { setOpen(null); setMobileOpen(false); }}><span><FileSignature size={17}/></span><b>standard<span>esignature</span></b></Link>
        <nav className="v3-nav-main" aria-label="Main navigation">{(Object.keys(navigation) as (keyof typeof navigation)[]).map((label) => <button key={label} aria-expanded={open === label} aria-controls="v3-mega-menu" onClick={() => setOpen(open === label ? null : label)}>{label}<ChevronDown size={13}/></button>)}<Link href="/pricing">Pricing</Link><Link href="/enterprise">Enterprise</Link></nav>
        <div className="v3-nav-actions"><Link className="v3-login" href="/login">Log in</Link><Link className="v3-nav-cta" href="/signup">Get started <ArrowUpRight size={15}/></Link></div>
        <button className="v3-mobile-toggle" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="v3-mobile-menu" onClick={() => { setMobileOpen(!mobileOpen); setOpen(null); }}>{mobileOpen ? <X size={21}/> : <Menu size={21}/>}</button>
      </div>
      {open && <div className="v3-mega" id="v3-mega-menu"><div className="v3-mega-inner"><div className="v3-mega-intro"><span className="v3-mega-mark"><Sparkles size={17}/></span><h2>{open}</h2><p>{navigation[open].summary}</p><Link href={open === "Product" ? "/features" : open === "Solutions" ? "/solutions" : "/resources"} onClick={() => setOpen(null)}>Explore {open.toLowerCase()} <ArrowUpRight size={14}/></Link></div><div className="v3-mega-links">{navigation[open].links.map(([label, href, detail]) => <Link href={href} key={label} onClick={() => setOpen(null)}><b>{label}</b><small>{detail}</small><ArrowUpRight size={13}/></Link>)}</div><Link href={navigation[open].feature[2]} className="v3-mega-feature" onClick={() => setOpen(null)}><span><ShieldCheck size={18}/></span><small>DISCOVER</small><b>{navigation[open].feature[0]}</b><p>{navigation[open].feature[1]}</p><i>Explore <ArrowUpRight size={14}/></i></Link></div></div>}
      {mobileOpen && <nav className="v3-mobile-menu" id="v3-mobile-menu" aria-label="Mobile navigation">{(Object.keys(navigation) as (keyof typeof navigation)[]).map((label) => <div className="v3-mobile-group" key={label}><button onClick={() => setOpen(open === label ? null : label)} aria-expanded={open === label}>{label}<ChevronDown size={15}/></button>{open === label && navigation[label].links.map(([name, href]) => <Link href={href} key={name} onClick={() => setMobileOpen(false)}>{name}</Link>)}</div>)}<Link href="/pricing" onClick={() => setMobileOpen(false)}>Pricing</Link><Link href="/enterprise" onClick={() => setMobileOpen(false)}>Enterprise</Link><Link href="/security" onClick={() => setMobileOpen(false)}>Trust center</Link><div className="v3-mobile-actions"><Link href="/login" onClick={() => setMobileOpen(false)}>Log in</Link><Link className="v3-nav-cta" href="/signup" onClick={() => setMobileOpen(false)}>Get started <ArrowUpRight size={15}/></Link></div></nav>}
    </header>
    <main className={`v3-main ${pathname === "/" ? "v3-home-main" : "v3-inner-page"}`}>{children}</main>
    <footer className="v3-footer"><div className="v3-footer-main"><div className="v3-footer-brand"><Link className="v3-brand" href="/"><span><FileSignature size={17}/></span><b>standard<span>esignature</span></b></Link><p>Every agreement, from the first draft to the final record.</p><span className="v3-footer-domain">standardesignature.com</span></div><div className="v3-footer-column"><b>Product</b><Link href="/features">Electronic signatures</Link><Link href="/how-it-works">How it works</Link><Link href="/products/document-editor">Document preparation</Link><Link href="/products/templates">Templates</Link><Link href="/pricing">Pricing</Link></div><div className="v3-footer-column"><b>Solutions</b><Link href="/solutions">All solutions</Link><Link href="/industries/construction">Construction</Link><Link href="/industries/real-estate">Real estate</Link><Link href="/teams/hr">Human resources</Link><Link href="/industries/manufacturing">Manufacturing</Link></div><div className="v3-footer-column"><b>Explore</b><Link href="/integrations">Integrations</Link><Link href="/developers">Developers</Link><Link href="/resources">Resources</Link><Link href="/help">Help center</Link><Link href="/contact">Contact</Link><Link href="/request-demo">Request a demo</Link></div><div className="v3-footer-trust"><ShieldCheck size={19}/><b>Clear about the record.</b><p>Standard eSignature is not UIDAI Aadhaar eSign. Privacy and terms pages are drafts awaiting legal review.</p><Link href="/trust">Visit the trust center <ArrowUpRight size={14}/></Link></div></div><div className="v3-footer-bottom"><span>© {new Date().getFullYear()} Standard eSignature</span><span><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/security">Security</Link></span><span>Designed for business in India</span></div></footer>
  </div>;
}
