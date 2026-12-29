import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Globe2,
  Lock,
  Send,
  ShieldCheck,
  Target,
  Upload,
} from "lucide-react";

export const metadata = {
  title: "About",
  description:
    "Learn how Standard eSignature helps teams globally send, verify, and seal business agreements with confidence.",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: Upload,
    title: "Upload PDF or pick a template",
    description:
      "Prepare contracts, invoices, offer letters, or NDAs with drag-and-drop signature, date, and text fields.",
  },
  {
    step: "02",
    icon: Send,
    title: "Send via Email, SMS & WhatsApp",
    description:
      "Deliver mobile-friendly signing links globally with automated reminders and sequential or parallel routing.",
  },
  {
    step: "03",
    icon: Camera,
    title: "Optional Selfie & GPS Verify",
    description:
      "Collect consent-based live selfie and location evidence alongside every signature for higher-assurance approvals.",
  },
  {
    step: "04",
    icon: Lock,
    title: "Sealed SHA-256 PDF",
    description:
      "Every completed agreement is cryptographically hashed with a verifiable audit certificate you can check anytime.",
  },
];

const PILLARS = [
  {
    icon: Target,
    eyebrow: "Our Mission",
    title: "Make every agreement effortless to finish",
    description:
      "Remove paper delays, scattered PDFs, and back-and-forth email threads so businesses close approvals in minutes on any device.",
  },
  {
    icon: Compass,
    eyebrow: "Our Vision",
    title: "Trusted verification built into every signature",
    description:
      "Combine simplicity for everyday signers with transparent audit trails, tamper-evident hashing, and clean API connectivity.",
  },
  {
    icon: Globe2,
    eyebrow: "Global + India-Ready",
    title: "Built for teams anywhere in the world",
    description:
      "International E.164 phone delivery, USD & INR pricing, optional GSTIN for India, and REST API/webhooks for modern ERPs.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Crisp Hero */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-[#F4F8FF] to-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB] shadow-2xs">
            <ShieldCheck size={14} />
            About Standard eSignature
          </div>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.1]">
            Modern electronic signatures built for real-world business.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            We help organizations worldwide prepare, deliver, verify, and archive signed agreements
            with clear audit trails, mobile-first signing, and seamless software integrations.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
            >
              Start free trial <ArrowRight size={15} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-blue-300 hover:text-[#2563EB]"
            >
              Contact our team
            </Link>
          </div>
        </div>
      </section>

      {/* Clean 4-Step Workflow */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Four steps from draft to sealed record
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map(({ step, icon: Icon, title, description }) => (
            <div
              key={step}
              className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Icon size={20} />
                </span>
                <span className="font-mono text-xs font-bold text-slate-400">{step}</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Balanced 3-Column Mission / Vision / Global */}
      <section className="border-y border-slate-200/80 bg-[#F8FAFF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map(({ icon: Icon, eyebrow, title, description }) => (
              <div
                key={eyebrow}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-xs"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#2563EB]/10 text-[#2563EB]">
                  <Icon size={20} />
                </span>
                <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  {eyebrow}
                </p>
                <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-900">
                  {title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ready to start bottom CTA */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#13264D] to-[#0F172A] p-8 sm:p-12 text-white shadow-xl md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-300">
              <CheckCircle2 size={14} /> 14-day full-access trial
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to streamline your approvals?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Create your workspace in under a minute with 10 free document credits and zero setup fees.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1D4ED8]"
            >
              Get started free <ArrowRight size={15} />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
