import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  FileArchive,
  FileCheck2,
  Files,
  MapPin,
  MessageCircle,
  PenTool,
  QrCode,
  ShieldCheck,
  Smartphone,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import { PricingChooser } from "./pricing-chooser";
import { Reveal, StaggerContainer, StaggerItem, TiltCard } from "./motion-primitives";
import { WorkflowVisualizer } from "./workflow-visualizer";
import { Subpage3DHero } from "./subpage-3d-hero";
import type { SceneVariant } from "./subpage-3d-canvas";

function inferVariant(eyebrow: string, title: string): SceneVariant {
  const s = `${eyebrow} ${title}`.toLowerCase();
  if (s.includes("plan") || s.includes("pric") || s.includes("credit")) return "pricing";
  if (s.includes("how") || s.includes("step") || s.includes("flow") || s.includes("work")) return "workflow";
  if (s.includes("secur") || s.includes("trust") || s.includes("legal") || s.includes("audit")) return "security";
  if (s.includes("feature") || s.includes("capabilit") || s.includes("prepare")) return "features";
  if (s.includes("integrat") || s.includes("connect") || s.includes("channel") || s.includes("api")) return "integrations";
  if (s.includes("industr") || s.includes("solution") || s.includes("construct") || s.includes("estate")) return "industry";
  return "emblem";
}

export function PageIntro({
  eyebrow,
  title,
  text,
  variant,
}: {
  eyebrow: string;
  title: string;
  text: string;
  variant?: SceneVariant;
}) {
  const sceneVariant = variant ?? inferVariant(eyebrow, title);
  return (
    <section className="v3-page-hero">
      <div className="v3-page-hero-inner">
        <div className="v3-page-hero-label">
          <span className="v3-page-hero-rule" />
          {eyebrow}
        </div>
        <Reveal className="v3-page-hero-copy" y={18}>
          <h1>{title}</h1>
          <p>{text}</p>
        </Reveal>
        <div className="flex w-full justify-start md:justify-end">
          <Subpage3DHero variant={sceneVariant} />
        </div>
      </div>
    </section>
  );
}

export function InfoPage({
  eyebrow,
  title,
  text,
  items,
  cta = true,
}: {
  eyebrow: string;
  title: string;
  text: string;
  items: { title: string; text: string; icon?: string }[];
  cta?: boolean;
}) {
  const icons = [MessageCircle, Camera, PenTool, Users, ShieldCheck, Files, FileArchive, BadgeCheck];
  return (
    <>
      <PageIntro eyebrow={eyebrow} title={title} text={text} />
      <StaggerContainer className="site-container section info-grid" stagger={0.06}>
        {items.map((item, i) => {
          const Icon = icons[i % icons.length];
          return (
            <StaggerItem key={item.title}>
              <TiltCard maxTilt={5} glowColor="rgba(37, 99, 235, 0.1)">
                <article className="info-card v3-tilt-surface">
                  <span className="info-icon">
                    <Icon size={21} />
                  </span>
                  <h2>{item.title}</h2>
                  <p>{item.text}</p>
                </article>
              </TiltCard>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
      {cta && (
        <Reveal className="site-container info-callout">
          <div>
            <p className="eyebrow">Put it to work</p>
            <h2>Make the next signature easy.</h2>
          </div>
          <Link className="button button-primary" href="/signup">
            Start free <ArrowRight size={16} />
          </Link>
        </Reveal>
      )}
    </>
  );
}

export function HowItWorksPage() {
  const sender = [
    "Upload a document",
    "Add signers and choose the order",
    "Place signature and initials fields",
    "Send a secure WhatsApp link",
    "Track progress and download the sealed PDF",
  ];
  const signer = [
    "Open the message on your phone",
    "Review the document in your browser",
    "Give consent for selfie and GPS, if requested",
    "Sign and submit in a few taps",
    "Receive the completed document",
  ];
  return (
    <>
      <PageIntro
        eyebrow="A clear path to signed"
        title="One document. Two simple journeys."
        text="Send from your desk. Sign from any phone. The whole flow stays easy to follow."
      />
      <WorkflowVisualizer />
      <StaggerContainer className="site-container section journey-grid" stagger={0.1}>
        <StaggerItem>
          <Journey title="For the business" icon={<Upload size={21} />} steps={sender} tone="blue" />
        </StaggerItem>
        <StaggerItem>
          <Journey title="For the signer" icon={<Smartphone size={21} />} steps={signer} tone="green" />
        </StaggerItem>
      </StaggerContainer>
      <Reveal className="site-container no-app-note">
        <MessageCircle size={20} />
        <p>
          <strong>No app install for signers.</strong> The secure signing link opens in a mobile
          browser from WhatsApp.
        </p>
      </Reveal>
    </>
  );
}

function Journey({
  title,
  icon,
  steps,
  tone,
}: {
  title: string;
  icon: React.ReactNode;
  steps: string[];
  tone: string;
}) {
  return (
    <article className={`journey-card ${tone}`}>
      <div className="journey-heading">
        <span>{icon}</span>
        <h2>{title}</h2>
      </div>
      <ol>
        {steps.map((step, i) => (
          <li key={step}>
            <span>{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </article>
  );
}

export function SolutionsPage() {
  const rows = [
    [
      "Construction & Roofing",
      "Approve work orders, quotations, safety records and site handovers while teams are in the field.",
      "construction",
    ],
    [
      "Real Estate & Property Management",
      "Collect signatures on leases, maintenance approvals, offers and tenant documents without coordinating visits.",
      "real-estate",
    ],
    [
      "Trading & Manufacturing",
      "Move purchase orders, delivery acknowledgements and vendor agreements through a consistent signing flow.",
      "manufacturing",
    ],
    [
      "Consultants & Service Providers",
      "Get proposals, statements of work and service approvals signed while the conversation is fresh.",
      "consultants",
    ],
    [
      "HR & Recruitment Agencies",
      "Send offer letters, onboarding forms and policy acknowledgements to candidates wherever they are.",
      "hr",
    ],
    [
      "General Businesses & Individuals",
      "Handle everyday agreements and approvals with a simple mobile signing link.",
      "business",
    ],
  ];
  return (
    <>
      <PageIntro
        eyebrow="Made for real work"
        title="A better fit for every kind of paperwork."
        text="From site approvals to hiring documents, keep the signing step moving across teams and locations."
      />
      <StaggerContainer className="site-container section solutions-list" stagger={0.07}>
        {rows.map(([title, text, id], i) => (
          <StaggerItem key={title}>
            <TiltCard maxTilt={3} glowColor="rgba(37, 99, 235, 0.08)">
              <article id={id} className="solution-row v3-solution-tilt">
                <span className="solution-symbol">{["⌂", "▤", "▦", "↗", "◎", "＋"][i]}</span>
                <div>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </div>
                <ArrowRight size={19} />
              </article>
            </TiltCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </>
  );
}

export function SecurityPage() {
  const cards = [
    [
      "HTTPS in transit",
      "Secure connections protect documents and signing links as they move between devices.",
      ShieldCheck,
    ],
    [
      "SHA-256 document hashing",
      "A cryptographic fingerprint helps identify whether the recorded document has changed.",
      FileCheck2,
    ],
    [
      "Tamper-evident certificate",
      "The completion certificate records key events and supports verification with a QR code.",
      QrCode,
    ],
    [
      "Expiring signing links",
      "Links can be configured to expire, limiting access after the signing window closes.",
      Zap,
    ],
    [
      "Camera and GPS consent",
      "Selfie and location capture are requested transparently and only when the sender enables them.",
      MapPin,
    ],
    [
      "Audit events",
      "Document views, signature activity and completion are recorded with available event details.",
      BadgeCheck,
    ],
  ] as const;

  return (
    <>
      <PageIntro
        eyebrow="Security and legal clarity"
        title="A clear trail from the first view to the final PDF."
        text="Protect the document, record the signing journey and give each signer a transparent consent flow."
      />
      <StaggerContainer className="site-container section info-grid security-grid" stagger={0.06}>
        {cards.map(([title, text, Icon]) => (
          <StaggerItem key={title}>
            <TiltCard maxTilt={5} glowColor="rgba(37, 99, 235, 0.1)">
              <article className="info-card v3-tilt-surface">
                <span className="info-icon">
                  <Icon size={21} />
                </span>
                <h2>{title}</h2>
                <p>{text}</p>
              </article>
            </TiltCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
      <Reveal className="site-container legal-note">
        <div className="legal-icon">
          <ShieldCheck size={22} />
        </div>
        <div>
          <h2>Know which signature service you are using</h2>
          <p>
            Standard eSignature provides standard electronic signature workflows and audit records
            designed to support applicable requirements under the Information Technology Act, 2000.
            It is not a regulated UIDAI Aadhaar eSign service, does not authenticate signers
            through Aadhaar, and does not claim the legal status or assurance level of Aadhaar
            eSign. Choose the signing method that fits your document and applicable rules.
          </p>
        </div>
      </Reveal>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <PageIntro
        eyebrow="About Standard eSignature"
        title="Business signing, designed around how India works."
        text="We make it easier for teams and their customers to complete important paperwork from wherever work takes them."
      />
      <StaggerContainer className="site-container section about-grid" stagger={0.08}>
        <StaggerItem>
          <article>
            <span className="info-icon">
              <MessageCircle size={21} />
            </span>
            <h2>Our mission</h2>
            <p>
              Help businesses move documents forward without printing, scanning or asking people to
              install another app. A familiar chat can be the start of a more dependable signing
              journey.
            </p>
          </article>
        </StaggerItem>
        <StaggerItem>
          <article>
            <span className="info-icon">
              <FileCheck2 size={21} />
            </span>
            <h2>Our product vision</h2>
            <p>
              Make every signature step clear: who needs to act, what they are signing and what
              record they will receive when the work is done.
            </p>
          </article>
        </StaggerItem>
        <StaggerItem>
          <article>
            <span className="info-icon">
              <MapPin size={21} />
            </span>
            <h2>India-first workflows</h2>
            <p>
              We focus on the details local businesses need: configured WhatsApp delivery,
              field-ready workflows and audit context for everyday B2B documents.
            </p>
          </article>
        </StaggerItem>
      </StaggerContainer>
      <Reveal className="site-container info-callout">
        <div>
          <p className="eyebrow">See it in your workflow</p>
          <h2>Start with ten documents, free.</h2>
        </div>
        <Link className="button button-primary" href="/signup">
          Create your account <ArrowRight size={16} />
        </Link>
      </Reveal>
    </>
  );
}

export function PricingPage() {
  const plans = [
    {
      name: "Personal Free",
      qty: "10 documents / month",
      monthly: "₹0",
      yearly: "₹0",
      suffix: "/ Free",
      detail: "Best for individuals and freelancers sending occasional agreements.",
      features: [
        "10 documents each month",
        "SMS, Email & WhatsApp signing links",
        "Selfie and optional GPS proof",
        "Signed PDF & audit certificate",
      ],
      featured: false,
    },
    {
      name: "Standard",
      qty: "100 documents / month",
      monthly: "₹1,500",
      yearly: "₹18,000",
      suffix: "/ mo",
      detail: "Best for small teams and growing businesses with steady volume.",
      features: [
        "100 documents each month",
        "Multi-Signature workflows",
        "Bulk CSV sending",
        "Priority email support",
      ],
      featured: true,
    },
    {
      name: "Business",
      qty: "500 documents / month",
      monthly: "Contact",
      yearly: "Contact",
      suffix: "/ Custom",
      detail: "Best for multi-department teams managing daily contracts.",
      features: [
        "500 documents each month",
        "Team workspace & permissions",
        "Usage & audit review",
        "Dedicated onboarding",
      ],
      badge: "Contact Sales",
    },
    {
      name: "Business Pro",
      qty: "1,000 documents / month",
      monthly: "Contact",
      yearly: "Contact",
      suffix: "/ Custom",
      detail: "Best for high-volume field operations, HR & construction teams.",
      features: [
        "1,000 documents each month",
        "Priority workflow support",
        "Guided team onboarding",
        "Flexible channel setup",
      ],
      badge: "High Volume",
    },
  ];
  const comparisons = [
    ["Monthly document credits", "10", "100", "500", "1,000"],
    ["SMS, Email & WhatsApp signing links", "Included", "Included", "Included", "Included"],
    ["Multi-Signature sequential & parallel flows", "Included", "Included", "Included", "Included"],
    ["Selfie & optional GPS verification", "Included", "Included", "Included", "Included"],
    ["Bulk CSV sending", "—", "Included", "Included", "Included"],
    ["Team workspace & role permissions", "—", "—", "Included", "Included"],
    ["Onboarding & support", "Standard", "Priority email", "Dedicated", "Priority"],
  ];
  return (
    <>
      <PageIntro
        eyebrow="Plans for every stage"
        title="Clear limits. Room to grow."
        text="Start free with 10 document credits every month, then upgrade as your signing volume grows. Business plans are tailored directly with our team."
      />
      <PricingChooser plans={plans} />
      <Reveal className="site-container section pricing-compare">
        <div className="section-heading">
          <p className="eyebrow">
            <span className="eyebrow-dot" /> Compare plans
          </p>
          <h2>Know what each workspace includes.</h2>
        </div>
        <div className="pricing-table-wrap">
          <table className="pricing-table">
            <thead>
              <tr>
                {["Included Feature", "Personal Free", "Standard", "Business", "Business Pro"].map(
                  (heading) => (
                    <th scope="col" key={heading}>
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {comparisons.map(([label, ...values]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {values.map((value, index) => (
                    <td key={`${label}-${index}`}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside className="credit-topup">
          <div>
            <p className="eyebrow">Need extra documents this month?</p>
            <h3>Buy instant credit top-ups inside Settings.</h3>
            <p>
              Top up 50, 100, 250, or 500 additional document credits anytime from your workspace
              billing panel with instant GST-ready receipts.
            </p>
          </div>
          <Link className="button button-secondary" href="/contact">
            Talk to our team <ArrowRight size={16} />
          </Link>
        </aside>
      </Reveal>
    </>
  );
}
