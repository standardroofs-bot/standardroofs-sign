"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ChevronDown, FileSignature, Menu, ShieldCheck, X, BriefcaseBusiness, Building2, Code2, Files, Landmark, Layers3, Mail, MessageCircle, Users, Workflow } from "lucide-react";

const menus = [
  {
    label: "Product",
    intro: "A clear path from document to signed record.",
    groups: [
      { title: "Prepare & send", items: [["Electronic signatures", "/products/electronic-signatures", "Prepare, send and track agreements."], ["Request signatures", "/products/request-signatures", "See sender and recipient workflow."], ["Document editor", "/products/document-editor", "Place fields and assign signer roles."]] },
      { title: "Manage & verify", items: [["Document management", "/products/document-management", "Manage requests and completed files."], ["Templates", "/products/templates", "Reuse prepared documents."], ["Bulk sending", "/products/bulk-sending", "Send to a recipient list."], ["Mobile signing", "/products/mobile-signing", "Sign in a phone browser."]] },
    ],
  },
  {
    label: "Solutions",
    intro: "Signing workflows for teams that work in the field and on the move.",
    groups: [
      { title: "Industries", items: [["Construction & roofing", "/industries/construction", "Approvals, work orders and handovers."], ["Real estate", "/industries/real-estate", "Leases, offers and property records."], ["Manufacturing", "/industries/manufacturing", "Purchase orders and delivery records."], ["Healthcare & education", "/industries/healthcare", "Operational documents and approvals."]] },
      { title: "Teams", items: [["Sales", "/teams/sales", "Proposals and customer approvals."], ["HR & recruitment", "/teams/hr", "Offer letters and employee documents."], ["Finance & procurement", "/teams/procurement", "Vendor and purchasing documents."], ["Operations", "/teams/operations", "Field documents and handovers."]] },
    ],
  },
  {
    label: "Industries",
    intro: "Practical agreement flows shaped around the work each industry does.",
    groups: [
      { title: "Field & property", items: [["Construction", "/solutions#construction", "Work orders, approvals and handovers."], ["Roofing", "/solutions#construction", "Estimates and job completion records."], ["Real estate", "/solutions#real-estate", "Leases, offers and tenant documents."]] },
      { title: "Business services", items: [["Manufacturing", "/solutions#manufacturing", "Purchase orders and delivery records."], ["Healthcare & education", "/solutions#business", "Consent and operational paperwork."], ["Financial & insurance", "/solutions#business", "Customer documents and approvals."]] },
    ],
  },
  {
    label: "Integrations",
    intro: "See which communication channels work today and what is planned.",
    groups: [
      { title: "Available with configuration", items: [["WhatsApp Business", "/integrations", "Delivery through an organization connection."], ["Email", "/integrations", "SMTP delivery when configured."], ["Razorpay", "/integrations", "Subscription checkout path; verify sandbox before live use."]] },
      { title: "Planned connectors", items: [["CRM systems", "/integrations", "Zoho, Salesforce and HubSpot are roadmap items."], ["Cloud storage", "/integrations", "Drive, OneDrive and Dropbox are not connected yet."], ["Automation", "/integrations", "Zapier, Make and n8n are roadmap items."]] },
    ],
  },
  {
    label: "Resources",
    intro: "Practical guidance and a direct line to our team.",
    groups: [
      { title: "Learn", items: [["About Standard eSignature", "/about", "Our mission and India-first focus."], ["Security approach", "/security", "How the signing record is assembled."], ["Help center", "/help", "Practical answers for senders and signers."], ["Guides & resources", "/resources", "Short guides to prepare and send."]] },
      { title: "Build & connect", items: [["Integrations", "/integrations", "See current channels and roadmap connectors."], ["Developer portal", "/developers", "Check API availability and roadmap."], ["Trust center", "/trust", "Review product controls and limits."], ["Enterprise inquiry", "/enterprise", "Discuss volume and team workflows."]] },
    ],
  },
] as const;

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);

  return <div className="marketing-site">
    <header className="marketing-header" onMouseLeave={() => setOpen(null)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(null); }}>
      <div className="site-container nav-inner">
        <Link className="brand" href="/" aria-label="Standard eSignature home" onClick={() => setOpen(null)}>
          <span className="brand-mark"><FileSignature size={19} strokeWidth={1.8} /></span>
          <span>Standard <b>eSignature</b></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {menus.filter((menu) => ["Product", "Solutions", "Resources"].includes(menu.label)).map((menu) => <button key={menu.label} id={`trigger-${menu.label.toLowerCase()}`} className={`nav-menu-trigger ${open === menu.label ? "is-open" : ""}`} aria-haspopup="true" aria-expanded={open === menu.label} aria-controls={`mega-${menu.label.toLowerCase()}`} onClick={() => setOpen(open === menu.label ? null : menu.label)} onKeyDown={(event) => { if (event.key === "Escape") setOpen(null); if (event.key === "ArrowDown") { event.preventDefault(); setOpen(menu.label); requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>(`#mega-${menu.label.toLowerCase()} a`)?.focus()); } }}>
            {menu.label}<ChevronDown size={14} />
          </button>)}
          <Link href="/pricing">Pricing</Link><Link href="/enterprise">Enterprise</Link>
        </nav>
        <div className="nav-actions"><Link className="nav-login" href="/login">Log in</Link><Link className="nav-register" href="/signup">Register</Link><Link className="nav-workspace" href="/dashboard">Open workspace</Link><Link className="nav-cta" href="/signup">Get started <ArrowRight size={15} /></Link></div>
        <button ref={mobileMenuButton} className="mobile-menu-button" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="mobile-navigation" onClick={() => { setMobileOpen(!mobileOpen); setOpen(null); }}>{mobileOpen ? <X /> : <Menu />}</button>
      </div>
      {open && <div className="mega-panel" id={`mega-${open.toLowerCase()}`} role="region" aria-label={`${open} navigation`} onKeyDown={(event) => { if (event.key === "Escape") { setOpen(null); document.getElementById(`trigger-${open.toLowerCase()}`)?.focus(); } }}><div className="site-container mega-inner">
          {menus.filter((menu) => menu.label === open).map((menu) => <div className="mega-content" key={menu.label}>
          <div className="mega-intro"><span className="mega-mark"><FileSignature size={20} /></span><h2>{menu.label}</h2><p>{menu.intro}</p><Link href={menu.label === "Solutions" || menu.label === "Industries" ? "/solutions" : menu.label === "Product" ? "/features" : menu.label === "Integrations" ? "/integrations" : "/about"} onClick={() => setOpen(null)}>Explore {menu.label.toLowerCase()} <ArrowRight size={14} /></Link></div>
          {menu.groups.map((group) => <div className="mega-group" key={group.title}><h3>{group.title}</h3>{group.items.map(([label, href, description]) => <Link className="mega-link" key={label} href={href} onClick={() => setOpen(null)}><strong>{label}</strong><span>{description}</span></Link>)}</div>)}
        </div>)}
      </div></div>}
      {mobileOpen && <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation" onKeyDown={(event) => { if (event.key === "Escape") { setMobileOpen(false); mobileMenuButton.current?.focus(); } }}>
        <Link href="/features" onClick={() => setMobileOpen(false)}>Product</Link><Link href="/solutions" onClick={() => setMobileOpen(false)}>Solutions</Link><Link href="/solutions" onClick={() => setMobileOpen(false)}>Industries</Link><Link href="/integrations" onClick={() => setMobileOpen(false)}>Integrations</Link><Link href="/developers" onClick={() => setMobileOpen(false)}>Developers</Link><Link href="/resources" onClick={() => setMobileOpen(false)}>Resources</Link><Link href="/pricing" onClick={() => setMobileOpen(false)}>Pricing</Link><Link href="/enterprise" onClick={() => setMobileOpen(false)}>Enterprise</Link><Link href="/trust" onClick={() => setMobileOpen(false)}>Trust center</Link><Link href="/help" onClick={() => setMobileOpen(false)}>Help center</Link><Link href="/about" onClick={() => setMobileOpen(false)}>About us</Link><Link href="/contact" onClick={() => setMobileOpen(false)}>Contact</Link><Link href="/login" onClick={() => setMobileOpen(false)}>Log in</Link><Link href="/signup" onClick={() => setMobileOpen(false)}>Register</Link><Link href="/dashboard" onClick={() => setMobileOpen(false)}>Open workspace</Link><Link className="mobile-nav-cta" href="/signup" onClick={() => setMobileOpen(false)}>Get started <ArrowRight size={15} /></Link>
      </nav>}
    </header>
    <main>{children}</main>
    <footer className="site-footer"><div className="site-container footer-main">
      <div className="footer-brand"><Link className="brand" href="/"><span className="brand-mark"><FileSignature size={19} /></span><span>Standard <b>eSignature</b></span></Link><p>The agreement workspace for teams that need to move work forward.</p><span className="footer-domain">standardesignature.com</span></div>
      <div className="footer-col"><strong>Product</strong><Link href="/features">Electronic signatures</Link><Link href="/features">Document preparation</Link><Link href="/login">Templates &amp; requests</Link><Link href="/login">Document management</Link><Link href="/security">Verification</Link><Link href="/pricing">Pricing</Link></div>
      <div className="footer-col"><strong>Solutions</strong><Link href="/solutions#construction">Construction</Link><Link href="/solutions#real-estate">Real estate</Link><Link href="/solutions#hr">Human resources</Link><Link href="/solutions#manufacturing">Manufacturing</Link><Link href="/solutions#consultants">Professional services</Link><Link href="/solutions#business">Small business</Link></div>
      <div className="footer-col"><strong>Explore</strong><Link href="/integrations">Integrations</Link><Link href="/developers">Developers</Link><Link href="/resources">Resources</Link><Link href="/help">Help center</Link><Link href="/about">Company</Link><Link href="/contact">Contact</Link><Link href="/request-demo">Request a demo</Link></div>
      <div className="footer-legal"><span className="footer-trust-mark"><ShieldCheck size={17}/> Trust &amp; clarity</span><strong>Built around a verifiable signing record.</strong><p>Standard eSignature supports standard electronic signature workflows. It is separate from UIDAI Aadhaar eSign. Privacy and terms pages are drafts awaiting legal review.</p><Link href="/trust">Visit the trust center <ArrowRight size={14} /></Link></div>
    </div><div className="site-container footer-bottom"><span>© {new Date().getFullYear()} Standard eSignature</span><span><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/security">Security</Link></span><span>Designed for business in India</span></div></footer>
  </div>;
}
