import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FileCheck2, Files, Fingerprint, Layers3, MessageCircle, PenLine, ShieldCheck, Smartphone, Users, Workflow } from "lucide-react";
import { CinematicHero } from "./cinematic-hero";
import { ProductTour } from "./product-tour";

export const metadata = {
  title: "Standard eSignature | Make every agreement feel straightforward.",
  description: "Prepare business agreements, guide every signer and keep the completed record together in one connected workspace.",
  alternates: { canonical: "/" },
};

const capabilities = [
  { icon: PenLine, title: "Prepare with purpose", text: "Place signature, initials, date and text fields on your document, then set the signing order." },
  { icon: Users, title: "Make the next step clear", text: "Coordinate sequential or parallel signers and keep the request status in view." },
  { icon: FileCheck2, title: "Keep a complete record", text: "Find the completed PDF, activity history and integrity information with the request." },
];

const workflows = [
  { id: "01", title: "Set up the document", copy: "Start with a PDF or a supported office document. Add the fields each person needs." },
  { id: "02", title: "Choose the signers", copy: "Invite recipients and decide whether they sign together or in sequence." },
  { id: "03", title: "Follow the request", copy: "See progress and send configured delivery reminders when a request needs attention." },
  { id: "04", title: "Keep the finished record", copy: "Open the signed PDF and review its activity and completion information." },
];

const solutions = [
  { label: "Field work", title: "Keep work orders moving.", copy: "Prepare estimates, approvals and handover records for the teams doing the work.", href: "/industries/construction", icon: Workflow },
  { label: "People operations", title: "Make room for the next hire.", copy: "Send offer letters, onboarding documents and everyday employee agreements.", href: "/teams/hr", icon: Files },
  { label: "Property", title: "Bring every party onto the same page.", copy: "Coordinate leases, offers and property records with a clear signing sequence.", href: "/industries/real-estate", icon: Layers3 },
];

export default function HomePage() {
  return <div className="v3-home">
    <CinematicHero />
    <ProductTour />

    <section className="v3-capabilities" aria-labelledby="v3-cap-title">
      <div className="v3-section-intro"><p className="v3-overline"><span /> Made for the whole agreement</p><h2 id="v3-cap-title">The details around<br />the signature <em>matter.</em></h2><p>Give every document the structure, context and follow-through it needs.</p></div>
      <div className="v3-capability-list">{capabilities.map(({ icon: Icon, title, text }, index) => <article className="v3-capability" key={title}><span className="v3-cap-number">0{index + 1}</span><span className="v3-cap-icon"><Icon size={19}/></span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={17}/></article>)}</div>
    </section>

    <section className="v3-workflow" aria-labelledby="v3-workflow-title">
      <div className="v3-workflow-heading"><p className="v3-overline v3-overline-light"><span /> A steady path from draft to done</p><h2 id="v3-workflow-title">Keep the work<br />moving <em>forward.</em></h2><p>Prepare, send and finish agreements in a single connected workspace.</p><Link className="v3-button v3-button-outline" href="/how-it-works">See the full signing flow <ArrowUpRight size={16}/></Link></div>
      <div className="v3-workflow-track">{workflows.map((item, index) => <article className="v3-workflow-step" key={item.id}><span className="v3-workflow-mark">{index === 0 ? <Files size={19}/> : index === 1 ? <Users size={19}/> : index === 2 ? <MessageCircle size={19}/> : <ShieldCheck size={19}/>}</span><small>{item.id}</small><h3>{item.title}</h3><p>{item.copy}</p>{index < workflows.length - 1 && <i className="v3-workflow-link" aria-hidden="true"/>}</article>)}</div>
      <div className="v3-workflow-foot"><span><ShieldCheck size={15}/> Secure links for senders and signers</span><span>Recipients sign in a mobile browser</span></div>
    </section>

    <section className="v3-solutions" aria-labelledby="v3-solutions-title">
      <div className="v3-solutions-head"><div><p className="v3-overline"><span /> Built around the work you do</p><h2 id="v3-solutions-title">Good agreements<br />fit <em>real work.</em></h2></div><div><p>Make everyday paperwork easier to prepare, share and complete across the people and places your business depends on.</p><Link href="/solutions">Explore all solutions <ArrowRight size={15}/></Link></div></div>
      <div className="v3-solution-grid">{solutions.map(({ label, title, copy, href, icon: Icon }, index) => <Link className={`v3-solution-card v3-solution-${index + 1}`} href={href} key={title}><span className="v3-solution-icon"><Icon size={21}/></span><small>{label}</small><h3>{title}</h3><p>{copy}</p><span className="v3-card-link">Explore workflow <ArrowUpRight size={15}/></span></Link>)}</div>
    </section>

    <section className="v3-integrations" aria-labelledby="v3-integrations-title"><div className="v3-integration-copy"><p className="v3-overline"><span /> Connections, with clarity</p><h2 id="v3-integrations-title">Works with the channels<br />you <em>set up.</em></h2><p>Use the delivery options available to your organization, and see what still needs a connection.</p><Link href="/integrations">Explore integrations <ArrowRight size={15}/></Link><small>External CRM and cloud-drive connectors are not available yet.</small></div><div className="v3-integration-panel"><div className="v3-connection-row"><span className="v3-connection-icon"><MessageCircle size={19}/></span><span><b>WhatsApp Business</b><small>Available when configured</small></span><i className="v3-connection-state">Setup required</i></div><div className="v3-connection-row"><span className="v3-connection-icon"><FileCheck2 size={19}/></span><span><b>Email delivery</b><small>Use your organization mail settings</small></span><i className="v3-connection-state">Setup required</i></div><div className="v3-connection-divider"/><div className="v3-connection-row v3-connection-muted"><span className="v3-connection-icon"><Layers3 size={19}/></span><span><b>CRM &amp; cloud storage</b><small>Not connected today</small></span><i className="v3-connection-state">Roadmap</i></div><div className="v3-integration-note"><Check size={15}/> Clear about what is available today.</div></div></section>

    <section className="v3-trust-note"><div className="v3-trust-icon"><Fingerprint size={21}/></div><div><p className="v3-overline"><span /> A record you can review</p><h2>Confidence comes from knowing<br />what the record contains.</h2><p>Review the signed PDF, recorded events and document integrity information. Optional selfie and location checks are requested with signer consent.</p><Link href="/security">Read about the signing record <ArrowRight size={15}/></Link></div><div className="v3-trust-meta"><ShieldCheck size={20}/><span><b>Clear assurance boundaries</b><small>Not UIDAI Aadhaar eSign<br/>Not a certified identity check</small></span></div></section>

    <section className="v3-pricing" aria-labelledby="v3-price-title"><div className="v3-price-copy"><p className="v3-overline v3-overline-light"><span /> Begin at your own pace</p><h2 id="v3-price-title">Start with a little.<br />Grow <em>when you're ready.</em></h2><p>Try the workspace with 10 documents each month, then compare plans for your team's volume.</p><Link className="v3-button v3-button-light" href="/pricing">Compare plans <ArrowUpRight size={16}/></Link></div><div className="v3-price-card"><div className="v3-price-card-top"><span>PERSONAL FREE</span><span><Check size={13}/> No card needed</span></div><div className="v3-price-number">₹0 <small>/ free</small></div><p>For personal use and getting started.</p><div className="v3-price-rule"/><div className="v3-price-includes"><span><Check size={14}/> 10 documents each month</span><span><Check size={14}/> WhatsApp signing links</span><span><Check size={14}/> Selfie and GPS options</span></div><Link href="/signup">Create your workspace <ArrowUpRight size={15}/></Link></div></section>

    <section className="v3-last-call"><div><p className="v3-overline"><span /> The next agreement starts here</p><h2>Make it easier<br />to say <em>yes.</em></h2><p>Create a workspace, prepare your document and invite the people who need to sign.</p></div><div className="v3-last-actions"><Link className="v3-button v3-button-blue" href="/signup">Get started <ArrowUpRight size={16}/></Link><Link href="/request-demo">Talk with our team <ArrowRight size={15}/></Link></div><span className="v3-last-art" aria-hidden="true"><FileCheck2 size={100}/></span></section>
  </div>;
}
