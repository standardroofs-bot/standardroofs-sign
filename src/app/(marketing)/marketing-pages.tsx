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
import { Subpage3DHero, type ExtendedSceneVariant as SceneVariant } from "./subpage-3d-hero";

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
  compact = false,
}: {
  eyebrow: string;
  title: string;
  text: string;
  variant?: SceneVariant;
  compact?: boolean;
}) {
  const sceneVariant = variant ?? inferVariant(eyebrow, title);
  return (
    <section className={`v3-page-hero${compact ? " v3-page-hero-compact" : ""}`}>
      <div className="v3-page-hero-inner">
        <Reveal className="v3-page-hero-copy" y={16}>
          <div className="v3-page-hero-label">
            <span className="v3-page-hero-rule" />
            {eyebrow}
          </div>
          <h1>{title}</h1>
          <p>{text}</p>
        </Reveal>
        <div className="flex w-full items-center justify-center md:justify-end">
          <Subpage3DHero variant={sceneVariant} compact={compact} />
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
      name: "Personal",
      qty: "10 documents total",
      monthly: "Free",
      yearly: "Free",
      suffix: "",
      detail: "For individuals getting started with digital signatures.",
      features: [
        "10 documents total",
        "1 user · 2 signers / document",
        "Limited storage",
        "PDF upload & E-signature",
      ],
      moreFeatures: [
        "Basic templates",
        "Basic audit trail",
      ],
      featured: false,
    },
    {
      name: "Standard",
      qty: "100 documents / month",
      monthly: "₹499",
      yearly: "₹5,988",
      suffix: "/ mo",
      detail: "Everything solo operators and consultants need for verified signing.",
      features: [
        "100 documents / month",
        "1 user · 3 signers / document",
        "Unlimited* storage",
        "GPS, Selfie & Photo-integrated signature",
      ],
      moreFeatures: [
        "WhatsApp links & Email reminders",
        "Standard audit trail",
        "Reusable templates",
      ],
      featured: true,
    },
    {
      name: "Business",
      qty: "500 documents / month",
      monthly: "₹1,499",
      yearly: "₹17,988",
      suffix: "/ mo",
      detail: "Built for growing teams up to 10 users managing daily agreements.",
      features: [
        "500 documents / month",
        "Up to 10 users · 5 signers / document",
        "Unlimited* storage",
        "Team management & Priority support",
      ],
      moreFeatures: [
        "Advanced templates",
        "Advanced audit trail",
        "Limited API integration",
      ],
      badge: "For Teams",
    },
    {
      name: "Business Pro",
      qty: "Custom volume",
      monthly: "Custom",
      yearly: "Custom",
      suffix: "",
      detail: "White labelling, advanced API, and dedicated support at scale.",
      features: [
        "Custom documents, users & storage",
        "Custom signers / document",
        "White labelling & Dedicated support",
        "Advanced API integration",
      ],
      moreFeatures: [
        "Unlimited templates",
        "Advanced GPS & Selfie capture",
        "Advanced audit trail",
      ],
      badge: "Enterprise",
    },
  ];
  return (
    <>
      <PageIntro
        eyebrow="Plans for every stage"
        title="Simple, transparent pricing."
        text="Start free with 10 total documents, upgrade to Standard (₹499/mo) for GPS, Selfie & WhatsApp signing, or scale with Business (₹1,499/mo) for teams up to 10 users."
        variant="pricing"
        compact
      />
      <PricingChooser plans={plans} />
      <div className="mx-auto mb-16 max-w-[1220px] px-4 sm:px-6">
        <aside className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-blue-200 bg-gradient-to-r from-[#F0F6FF] to-white p-7 shadow-xs">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Need white labelling or custom volume?
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-slate-900">
              Talk to us about Business Pro or credit top-ups.
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Get custom document allowances, advanced API integration, white labelling, and
              dedicated support—or buy instant credit top-ups inside Settings.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
            href="/contact"
          >
            Talk to our team <ArrowRight size={16} />
          </Link>
        </aside>
      </div>
    </>
  );
}
