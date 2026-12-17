import Link from "next/link";
import {
  ArrowDownRight, ArrowRight, BadgeCheck, BellRing, Check, CheckCircle2,
  Cloud, Code2, FileCheck2, FileSignature, Files, Fingerprint, Layers3, Mail, MessageCircle,
  PenLine, ShieldCheck, Smartphone, Users, Zap,
} from "lucide-react";
import { SigningDemo } from "./signing-demo";
import { HeroExperience } from "./hero-experience";
import { AgreementJourney } from "./agreement-journey";
import { MotionChoreography } from "./motion-choreography";

const platform = [
  { icon: PenLine, title: "Prepare every detail", copy: "Add signers, place fields and set the signing order before a request leaves your workspace.", link: "/features", size: "platform-feature-large", tag: "DOCUMENT PREPARATION" },
  { icon: Users, title: "Keep everyone moving", copy: "Coordinate sequential or parallel signers and see where each request stands.", link: "/features", size: "", tag: "SIGNING WORKFLOWS" },
  { icon: Files, title: "Start with a template", copy: "Reuse the documents your team sends again and again.", link: "/login", size: "", tag: "REUSABLE DOCUMENTS" },
  { icon: FileCheck2, title: "Keep the final record", copy: "Find completed PDFs, certificates and activity history in one workspace.", link: "/security", size: "platform-feature-wide", tag: "DOCUMENT MANAGEMENT" },
  { icon: Fingerprint, title: "Request proof with consent", copy: "Set selfie and GPS requirements per request when your workflow calls for them.", link: "/security", size: "", tag: "SIGNER CONTROLS" },
  { icon: BellRing, title: "Follow up with context", copy: "Pending reminders help bring an open agreement back into view.", link: "/features", size: "", tag: "REQUEST TRACKING" },
];
const industries = [
  { icon: Zap, title: "Construction & roofing", use: "Work orders · Site approvals · Handovers", href: "/solutions#construction", tone: "ind-construction" },
  { icon: Files, title: "Real estate", use: "Leases · Offers · Property records", href: "/solutions#real-estate", tone: "ind-property" },
  { icon: Cloud, title: "Human resources", use: "Offer letters · Onboarding · Policies", href: "/solutions#hr", tone: "ind-people" },
  { icon: FileCheck2, title: "Manufacturing", use: "Purchase orders · Delivery records", href: "/solutions#manufacturing", tone: "ind-industry" },
  { icon: BadgeCheck, title: "Professional services", use: "Proposals · Scopes · Approvals", href: "/solutions#consultants", tone: "ind-services" },
  { icon: ArrowDownRight, title: "Growing businesses", use: "Everyday agreements · Customer forms", href: "/solutions#business", tone: "ind-business" },
];
const faqs = [
  ["What is Standard eSignature?", "Standard eSignature brings document preparation, signature requests, signer progress and completed records together in one workspace."],
  ["Can people sign without an account?", "Yes. Signers can open a secure request in their mobile browser without installing an app or creating a Standard eSignature workspace account."],
  ["Can I send through WhatsApp?", "WhatsApp delivery is available when the organization has configured its WhatsApp Business connection. Email can also be configured for delivery."],
  ["Can multiple people sign one agreement?", "Yes. A request can include multiple recipients, with sequential or parallel signing flows."],
  ["How are completed documents verified?", "Completed requests include a signed PDF, event history and document integrity information. Review the Security page for implementation and legal limits."],
  ["Is this UIDAI Aadhaar eSign?", "No. Standard eSignature is a standard electronic-signature workflow. It is not a UIDAI Aadhaar eSign service or a certified identity check."],
];

export const metadata = {
  title: "Standard eSignature | Every agreement, beautifully finished.",
  description: "Prepare business agreements, coordinate each signer and keep the completed record in one connected workspace.",
  alternates: { canonical: "/" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", name: "Standard eSignature", url: "https://standardesignature.com/" },
    { "@type": "WebSite", name: "Standard eSignature", url: "https://standardesignature.com/", inLanguage: "en" },
    { "@type": "SoftwareApplication", name: "Standard eSignature", applicationCategory: "BusinessApplication", operatingSystem: "Web", url: "https://standardesignature.com/", description: "Prepare agreements, collect electronic signatures and manage completed business records in one workspace." },
  ],
};

export default function HomePage() {
  return <>
    <MotionChoreography />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    <section className="premium-hero premium-hero-cinematic">
      <div className="hero-perspective-grid" aria-hidden="true"/>
      <div className="hero-orbit hero-orbit-one"/><div className="hero-orbit hero-orbit-two"/>
      <div className="site-container premium-hero-grid">
        <div className="premium-hero-copy">
          <p className="hero-kicker"><span className="hero-kicker-mark"><FileSignature size={14}/></span> A considered way to get agreements signed</p>
          <h1>Every agreement.<br/><span>Beautifully finished.</span></h1>
          <p className="premium-hero-lede">Shape the document, guide each signer and keep the completed record together. One composed workspace from the first draft to the final PDF.</p>
          <div className="premium-hero-actions"><Link className="button button-primary" href="/signup">Create your workspace <ArrowRight size={17}/></Link><Link className="button premium-outline" href="#signing-demo">Watch an agreement take shape</Link></div>
          <div className="hero-assurance"><span><CheckCircle2 size={16}/> 10 documents included</span><span><Smartphone size={16}/> Signers use any browser</span></div>
          <Link className="hero-pricing-link" href="/pricing">Find the right plan <ArrowRight size={14}/></Link>
        </div>
        <HeroExperience />
      </div>
    </section>

    <section className="customer-context"><div className="site-container context-inner"><span>For agreements that move across</span><div><b>Customers</b><i/><b>Teams</b><i/><b>Field work</b><i/><b>Daily operations</b></div></div></section>

    <AgreementJourney />

    <SigningDemo />

    <section className="editorial-section"><div className="site-container editorial-grid"><div className="editorial-copy"><p className="eyebrow"><span className="eyebrow-dot"/> A clear place to prepare</p><h2>Put every signature <span>where it belongs.</span></h2><p>Work on the document itself. Place signature, initials, date and text fields, then set the people and order for the request.</p><Link href="/features">Explore document preparation <ArrowRight size={15}/></Link></div><div className="editorial-visual" aria-label="Fictional agreement editor preview"><div className="editorial-document"><small>STANDARD SIGN · SERVICE AGREEMENT</small><b>Agreement for services</b><i/><i/><i/><i/><span className="editorial-signature">Priya Mehta</span><span className="editorial-field">Customer signature</span></div><div className="editorial-toast"><i><Check size={16}/></i><span><b>Signature field placed</b><small>Assigned to Priya Mehta</small></span></div></div></div></section>

    <section className="template-story"><div className="site-container"><div className="template-story-head"><div><p className="eyebrow"><span className="eyebrow-dot"/> Repeat the work that works</p><h2>Start from a strong draft.<br/><span>Keep the review moving.</span></h2></div><p>Save a prepared document as a reusable template, then invite one or more signers in the order the agreement needs.</p></div><div className="template-flow"><article><span>01</span><FileSignature size={20}/><b>Prepare a template</b><small>Reuse your standard fields and clauses.</small></article><i/><article><span>02</span><Users size={20}/><b>Choose recipients</b><small>Set signing order for each request.</small></article><i/><article><span>03</span><CheckCircle2 size={20}/><b>Track completion</b><small>Keep progress with the document record.</small></article></div><Link href="/templates">Explore templates <ArrowRight size={15}/></Link></div></section>

    <section className="platform-section platform-section-midnight"><div className="site-container"><div className="section-heading-row"><div><p className="eyebrow"><span className="eyebrow-dot"/> A connected agreement workspace</p><h2>Everything around the signature, <span>working together.</span></h2></div><p>Give each document a clear next step—from the first field you place to the final PDF you keep.</p></div>
      <div className="platform-grid">{platform.map(({icon:Icon,title,copy,link,size,tag})=><article className={`platform-card ${size}`} key={title}><div className="platform-card-top"><span className="platform-icon"><Icon size={19}/></span><small>{tag}</small></div><h3>{title}</h3><p>{copy}</p>{title === "Prepare every detail" ? <div className="field-placement-preview"><div className="field-paper"><span>FIELD SERVICE AGREEMENT</span><i/><i/><i/><div><PenLine size={13}/><b>Customer signature</b></div></div><span className="field-rail"><i/><i/><i/></span></div> : title === "Keep the final record" ? <div className="record-preview"><span><FileCheck2 size={16}/></span><div><b>Signed agreement.pdf</b><small>Certificate · Event history</small></div><BadgeCheck size={18}/></div> : title === "Keep everyone moving" ? <div className="signers-preview"><span>PM</span><span>RS</span><span>AC</span><b>3 signers · In order</b><i/></div> : title === "Start with a template" ? <div className="templates-preview"><span><FileCheck2 size={16}/><b>Service agreement</b><small>Used 12 times</small></span><span><FileCheck2 size={16}/><b>Offer letter</b><small>Used 8 times</small></span></div> : title === "Ask for proof with consent" ? <div className="consent-preview"><span><Fingerprint size={15}/> Signer checks</span><b><i/> Live selfie <small>On</small></b><b><i/> GPS location <small>Optional</small></b></div> : <div className="reminder-preview"><span><BellRing size={16}/> Pending reminder</span><b>Service Agreement</b><small>Sent to Priya Mehta</small><i>Scheduled follow-up · 24 hours</i></div>}<Link href={link}>Explore {title.toLowerCase()} <ArrowRight size={14}/></Link></article>)}</div>
    </div></section>

    <section className="workflow-premium"><div className="site-container"><div className="workflow-premium-heading"><div><p className="eyebrow"><span className="eyebrow-dot"/> From upload to archive</p><h2>One journey.<br/><span>Every step in view.</span></h2></div><p>Move each agreement forward with a workflow that’s easy for your team to follow—and simple for signers to complete.</p></div>
      <div className="workflow-path"><article><span className="workflow-step-icon"><Files size={19}/></span><small>01 · PREPARE</small><h3>Upload</h3><p>Start from a PDF or convert a common office file.</p></article><article><span className="workflow-step-icon"><PenLine size={19}/></span><small>02 · SET UP</small><h3>Prepare</h3><p>Place fields and choose who signs, and when.</p></article><article><span className="workflow-step-icon"><MessageCircle size={19}/></span><small>03 · INVITE</small><h3>Send</h3><p>Share a secure link through configured channels.</p></article><article><span className="workflow-step-icon"><Smartphone size={19}/></span><small>04 · COMPLETE</small><h3>Sign</h3><p>Recipients review and sign in a mobile browser.</p></article><article><span className="workflow-step-icon"><ShieldCheck size={19}/></span><small>05 · KEEP</small><h3>Manage</h3><p>Find the signed PDF and its event history.</p></article></div>
      <div className="workflow-bottom"><span><ShieldCheck size={17}/> Secure links and a record for every completed request</span><Link href="/how-it-works">See how it works <ArrowRight size={15}/></Link></div>
    </div></section>

    <section className="editorial-section"><div className="site-container editorial-grid"><div className="editorial-visual" aria-label="Fictional document library preview"><div className="editorial-document"><small>ACME WORKSPACE · DOCUMENTS</small><b>Recent agreements</b><i/><i/><i/><span className="editorial-field">Waiting on signer · 2</span><i/><span className="editorial-field">Completed · 8</span></div><div className="editorial-toast"><i><Files size={16}/></i><span><b>Agreement records</b><small>Find the latest status in one place</small></span></div></div><div className="editorial-copy"><p className="eyebrow"><span className="eyebrow-dot"/> Agreements, easy to find</p><h2>From the first draft to the <span>final record.</span></h2><p>See requests alongside their progress, then keep the completed PDF and signing activity together in your workspace.</p><Link href="/login">Explore the workspace <ArrowRight size={15}/></Link></div></div></section>

    <section className="mobile-signing-story"><div className="site-container mobile-signing-grid"><div className="mobile-signing-copy"><p className="eyebrow"><span className="eyebrow-dot"/> Made for a signer on the move</p><h2>Review and sign from a <span>mobile browser.</span></h2><p>Recipients open their secure link on a phone, review the document and complete the requested fields without installing an app or creating a workspace account.</p><div className="mobile-channel-note"><MessageCircle size={17}/><span><b>WhatsApp delivery is supported</b><small>Your organization must connect its WhatsApp Business credentials.</small></span></div><Link href="/how-it-works">See the signer journey <ArrowRight size={15}/></Link></div><div className="phone-visual"><div className="phone-frame"><div className="phone-notch"/><div className="phone-screen"><small>STANDARD SIGN · SECURE LINK</small><b>Service agreement</b><i/><i/><i/><span className="phone-sign-field">Add your signature</span><span className="phone-button">Review &amp; sign</span></div></div><span className="phone-complete"><Check size={15}/> Signed</span></div></div></section>

    <section className="industry-premium"><div className="site-container"><div className="section-heading-row"><div><p className="eyebrow"><span className="eyebrow-dot"/> Built around real work</p><h2>Documents that move<br/>at the pace of <span>business.</span></h2></div><div className="industry-intro-side"><p>From the first site visit to the final handover, give everyday agreements a workflow your teams can repeat.</p><Link href="/solutions">Explore all solutions <ArrowRight size={15}/></Link></div></div>
      <div className="industry-card-grid">{industries.map(({icon:Icon,title,use,href,tone})=><Link className={`industry-card ${tone}`} href={href} key={title}><span className="industry-art"><span className="industry-art-back"/><span className="industry-art-front"><Icon size={29}/></span><i/><i/></span><span className="industry-card-copy"><b>{title}</b><small>{use}</small></span><ArrowRight className="industry-card-arrow" size={18}/></Link>)}</div>
    </div></section>

    <section className="ecosystem-section"><div className="site-container ecosystem-grid"><div className="ecosystem-copy"><p className="eyebrow"><span className="eyebrow-dot"/> Fits the way your team works</p><h2>Connected where it counts.<br/><span>Clear about what’s next.</span></h2><p>Start with the channels and workspace available today. See what needs setup and what is still on the roadmap.</p><Link href="/integrations">Explore integrations <ArrowRight size={15}/></Link><small>Availability depends on organization configuration. No external CRM or cloud-drive connector is represented as live.</small></div><div className="ecosystem-map"><div className="ecosystem-lines"><i/><i/><i/><i/></div><div className="ecosystem-core"><span className="brand-mark"><FileSignature size={24}/></span><b>Standard eSignature</b><small>AGREEMENT WORKSPACE</small></div><div className="ecosystem-node node-wa"><span><MessageCircle size={20}/></span><b>WhatsApp</b><small>Requires setup</small></div><div className="ecosystem-node node-mail"><span><Mail size={20}/></span><b>Email</b><small>Requires setup</small></div><div className="ecosystem-node node-work"><span><Files size={20}/></span><b>Workspace</b><small>Available</small></div><div className="ecosystem-node node-api"><span><Layers3 size={20}/></span><b>CRM &amp; cloud</b><small>Coming later</small></div></div></div></section>

    <section className="developer-story"><div className="site-container developer-story-grid"><div><p className="eyebrow"><span className="eyebrow-dot"/> Built for the next connection</p><h2>Bring your agreement flow closer to <span>your own tools.</span></h2><p>The public REST API, webhooks and SDKs are roadmap capabilities and are not available to connect today. We’re documenting the integration path before opening a developer platform.</p><Link href="/developers">View developer roadmap <ArrowRight size={15}/></Link></div><div className="developer-window" aria-label="Illustrative future API request, not a live integration"><div className="developer-window-top"><i/><i/><i/><span>Illustrative API concept · Roadmap</span></div><pre><code><span>POST</span> /v1/agreements<br/><br/>{"{"}<br/>  <em>"document"</em>: <b>"service-agreement.pdf"</b>,<br/>  <em>"signers"</em>: [<b>"recipient@example.com"</b>],<br/>  <em>"status"</em>: <b>"not available yet"</b><br/>{"}"}</code></pre><div className="developer-window-foot"><Code2 size={15}/> Developer access is not enabled yet</div></div></div></section>

    <section className="trust-premium"><div className="site-container trust-premium-grid"><div className="trust-visual"><div className="trust-paper"><span className="trust-paper-mark"><FileSignature size={14}/> STANDARD SIGN</span><h3>Service agreement</h3><span className="trust-line"/><span className="trust-line short"/><span className="trust-line"/><div className="trust-hash"><ShieldCheck size={17}/><span><b>Document integrity</b><small>SHA-256 fingerprint recorded</small></span><CheckCircle2 size={17}/></div><div className="trust-qr"><div className="qr-visual">▦<br/>▦▦</div><span>Verification details<br/><b>View record</b></span></div></div><div className="trust-visual-badge"><ShieldCheck size={20}/><span>Audit history<br/><b>Available with completion</b></span></div></div><div className="trust-premium-copy"><p className="eyebrow"><span className="eyebrow-dot"/> Trust, with clear boundaries</p><h2>A finished agreement should come with <span>a record you can inspect.</span></h2><p>Review the signed PDF, recorded events, document hash and completion certificate. Signers are asked for permission before optional camera or location checks.</p><div className="trust-check-list"><span><Check size={15}/> Expiring signing links</span><span><Check size={15}/> Document integrity information</span><span><Check size={15}/> Consent-based selfie and GPS</span><span><Check size={15}/> QR verification route</span></div><Link href="/security">Explore security &amp; trust <ArrowRight size={15}/></Link><small>Standard eSignature is not UIDAI Aadhaar eSign. Security descriptions explain current product controls and do not imply third-party certification.</small></div></div></section>

    <section className="pricing-premium"><div className="site-container pricing-premium-inner"><div><p className="eyebrow"><span className="eyebrow-dot"/> Pricing that scales with your work</p><h2>Start small.<br/><span>Grow into your workflow.</span></h2><p>Try Standard eSignature with 10 free documents, then choose a plan that fits your monthly volume.</p><Link href="/pricing" className="button button-light">Compare all plans <ArrowRight size={16}/></Link></div><div className="pricing-preview-card"><div className="pricing-preview-head"><span>PERSONAL FREE</span><span className="pricing-free-badge">NO CARD NEEDED</span></div><div className="pricing-preview-number"><b>₹0</b><small>/ free</small></div><p>10 documents to get started</p><div className="pricing-preview-rule"/><div className="pricing-preview-standard"><span>When your team needs more</span><b>Standard <strong>₹1,500 <small>/ month</small></strong></b><small>100 documents each month</small></div><Link href="/pricing">View plans &amp; limits <ArrowRight size={14}/></Link></div></div></section>

    <section className="faq-premium"><div className="site-container faq-premium-grid"><div><p className="eyebrow"><span className="eyebrow-dot"/> Good to know</p><h2>Clear answers.<br/><span>Confident next steps.</span></h2><p>Need help with a specific signing flow? Our team can point you in the right direction.</p><Link href="/contact">Talk to our team <ArrowRight size={15}/></Link></div><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></div></section>

    <section className="final-cta"><div className="site-container final-cta-inner"><div><p className="eyebrow">Your agreement workspace starts here</p><h2>Make the next agreement<br/>easier for everyone.</h2><p>Create your workspace and send your first document when you’re ready.</p></div><div className="final-cta-actions"><Link className="button button-light" href="/signup">Get started free <ArrowRight size={16}/></Link><Link className="final-cta-link" href="/request-demo">Request a demo</Link></div><span className="final-cta-symbol"><FileSignature size={90}/></span></div></section>
  </>;
}
