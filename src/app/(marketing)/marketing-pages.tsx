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

export function PageIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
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
        <div className="v3-page-hero-mark" aria-hidden="true">
          <span>
            <FileCheck2 size={26} />
          </span>
          <i />
          <i />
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
      qty: "10 documents",
      monthly: "₹0",
      yearly: "₹0",
      suffix: "/ Free",
      detail: "For personal use and getting started",
      features: [
        "10 documents each month",
        "WhatsApp signing links",
        "Selfie and GPS options",
        "Signing records",
      ],
      featured: false,
    },
    {
      name: "Standard",
      qty: "100 documents",
      monthly: "₹1,500",
      yearly: "₹18,000",
      suffix: "/ mo",
      detail: "For teams with regular signing needs",
      features: [
        "100 documents each month",
        "Multi-party signing",
        "Bulk CSV send",
        "Priority email support",
      ],
      featured: true,
    },
    {
      name: "Business",
      qty: "500 documents",
      monthly: "Contact",
      yearly: "Contact",
      suffix: "/ Custom",
      detail: "For growing teams and workflows",
      features: [
        "500 documents each month",
        "Team workflows",
        "Usage review",
        "Dedicated onboarding",
      ],
      badge: "Coming Soon / Contact Sales",
    },
    {
      name: "Business Pro",
      qty: "1,000 documents",
      monthly: "Contact",
      yearly: "Contact",
      suffix: "/ Custom",
      detail: "For high-volume operations",
      features: [
        "1,000 documents each month",
        "Advanced workflow support",
        "Priority onboarding",
        "Flexible implementation",
      ],
    },
    {
      name: "Enterprise",
      qty: "Custom limit",
      monthly: "Custom",
      yearly: "Custom",
      suffix: " Pricing",
      detail: "For complex or dedicated needs",
      features: [
        "Custom document limit",
        "Enterprise workflow review",
        "Deployment options",
        "Custom support plan",
      ],
    },
  ];
  const comparisons = [
    ["Monthly document credits", "10", "100", "500", "1,000", "Custom"],
    ["WhatsApp and email signing links", "Included", "Included", "Included", "Included", "Included"],
    ["Sequential and parallel signing", "Included", "Included", "Included", "Included", "Included"],
    ["Selfie and GPS controls", "Included", "Included", "Included", "Included", "Included"],
    ["Bulk CSV sending", "—", "Included", "Included", "Included", "Included"],
    ["Team workspace", "—", "—", "Included", "Included", "Custom"],
    ["Onboarding and support", "Standard", "Priority email", "Dedicated", "Priority", "Custom"],
  ];
  return (
    <>
      <PageIntro
        eyebrow="Plans for every stage"
        title="Clear limits. Room to grow."
        text="Start with free document credits, then choose monthly capacity that fits your signing volume. Business and Enterprise plans are arranged with our team."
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
                {["Included", "Personal Free", "Standard", "Business", "Business Pro", "Enterprise"].map(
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
            <p className="eyebrow">Need more this month?</p>
            <h3>Ask about additional document credits.</h3>
            <p>
              When your included credits run low, contact our team to discuss a one-time top-up or
              a plan that better fits your volume. Top-up purchases are not self-serve yet.
            </p>
          </div>
          <Link className="button button-secondary" href="/contact">
            Ask about credits <ArrowRight size={16} />
          </Link>
        </aside>
      </Reveal>
    </>
  );
}
