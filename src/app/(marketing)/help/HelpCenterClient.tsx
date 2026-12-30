"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Camera,
  ChevronDown,
  Code2,
  CreditCard,
  Files,
  Mail,
  MessageCircle,
  Rocket,
  Search,
  Send,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const CATEGORIES = [
  {
    icon: Rocket,
    title: "Getting Started",
    description: "Create your workspace, invite teammates, and send your first signature request.",
    href: "/how-it-works",
    keywords: "signup onboarding workspace account login start",
  },
  {
    icon: Files,
    title: "Templates & Sending",
    description: "Build reusable PDF templates, assign signer roles, and set signing order.",
    href: "/products/templates",
    keywords: "template pdf roles fields sequential parallel send",
  },
  {
    icon: Send,
    title: "WhatsApp, Email & SMS Delivery",
    description: "Deliver mobile-friendly signing links globally with automated follow-ups.",
    href: "/products/request-signatures",
    keywords: "whatsapp email sms reminders otp delivery link",
  },
  {
    icon: Camera,
    title: "Selfie & GPS Verification",
    description: "Capture consent-based live selfie and location evidence on high-value agreements.",
    href: "/security",
    keywords: "selfie gps photo location verification evidence",
  },
  {
    icon: CreditCard,
    title: "Billing, Credits & Optional GST",
    description: "Understand plan allowances, USD/INR pricing, top-ups, and optional GSTIN.",
    href: "/pricing",
    keywords: "billing credits plan gst gstin invoice usd inr razorpay",
  },
  {
    icon: Code2,
    title: "API & Outbound Webhooks",
    description: "Connect Zoho CRM, ERPs, n8n, or Zapier using Bearer API keys and HMAC webhooks.",
    href: "/developers",
    keywords: "api key webhook rest integration erp zoho n8n zapier hmac",
  },
  {
    icon: ShieldCheck,
    title: "Security & Audit Trails",
    description: "Verify SHA-256 sealed PDFs, review audit logs, and manage session security.",
    href: "/verify",
    keywords: "security audit hash sha256 verify pdf certificate",
  },
];

const FAQS = [
  {
    q: "I requested a sign-in OTP but didn't receive the email. What should I check?",
    a: "First check your Spam, Junk, or Promotions folder for a message from Standard eSignature (info@standardesignature.com). You can request a fresh code after 30 seconds (up to 5 requests per hour). If it still does not arrive, sign in using your password or Continue with Google, or contact support.",
    keywords: "otp email code login missing spam not arriving",
  },
  {
    q: "How do I reset or change my password?",
    a: "Click Forgot password? on the Sign In page to verify your email with a 6-digit OTP and set a new password. Once logged in, you can also update your password anytime from Settings → Security & OTP.",
    keywords: "forgot password reset change security otp",
  },
  {
    q: "What happens if a signer's link expires?",
    a: "Open the agreement in your dashboard and send a fresh reminder or recreate the request from your saved template. Completed agreements remain available for download and verification.",
    keywords: "expired link signer reminder resend",
  },
  {
    q: "Is GST / GSTIN required to sign up or upgrade?",
    a: "No. GSTIN is strictly optional and only shown when your selected country is India. International customers outside India do not need a GST number to create a workspace or subscribe.",
    keywords: "gst gstin tax vat optional india international",
  },
  {
    q: "How do I connect my ERP, CRM, or automation tool via API?",
    a: "Go to Settings → Workspace & Team → Developer & ERP Integrations. Generate a workspace-scoped API key, pass it as Authorization: Bearer <api_key> to /api/v1/requests, and verify completed PDFs via /api/v1/requests/[id]/download.",
    keywords: "api key bearer rest v1 requests erp zoho crm",
  },
  {
    q: "How do outbound webhooks and signatures work?",
    a: "Add your HTTPS endpoint under Developer & ERP Integrations and save the generated whsec_ secret. We send signed JSON POST payloads with X-StandardSign-Signature: sha256=<hmac> on sent, viewed, signed, completed, and declined events. Use Send Test Webhook anytime to verify connectivity.",
    keywords: "webhook signature hmac test retry secret",
  },
];

export function HelpCenterClient() {
  const [query, setQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const normalized = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalized) return CATEGORIES;
    return CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(normalized) ||
        c.description.toLowerCase().includes(normalized) ||
        c.keywords.includes(normalized)
    );
  }, [normalized]);

  const filteredFaqs = useMemo(() => {
    if (!normalized) return FAQS;
    return FAQS.filter(
      (f) =>
        f.q.toLowerCase().includes(normalized) ||
        f.a.toLowerCase().includes(normalized) ||
        f.keywords.includes(normalized)
    );
  }, [normalized]);

  return (
    <div className="bg-white">
      {/* Hero + Live Search */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-[#F4F8FF] to-white py-14 sm:py-20">
        <div className="mx-auto max-w-[920px] px-4 sm:px-6 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Help Center
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            How can we help you today?
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-slate-600">
            Search guides, billing questions, API setup docs, and troubleshooting answers.
          </p>
          <div className="relative mx-auto mt-7 max-w-xl">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search OTP, GST, templates, webhooks, API keys..."
              className="w-full rounded-full border border-slate-300 bg-white py-3.5 pl-11 pr-5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#2563EB] focus:ring-4 focus:ring-blue-500/15"
            />
          </div>
        </div>
      </section>

      {/* Quick-Start Categories */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-14">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
          Browse by topic
        </h2>
        {filteredCategories.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No topics match &ldquo;{query}&rdquo;. Try searching for OTP, GST, or API.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCategories.map(({ icon: Icon, title, description, href }) => (
              <Link
                key={title}
                href={href}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 text-sm font-bold text-slate-900 group-hover:text-[#2563EB] transition">
                  {title}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">
                  {description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                  Explore <ArrowRight size={12} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Expandable FAQ Accordion */}
      <section className="border-t border-slate-200/80 bg-[#F8FAFF] py-14">
        <div className="mx-auto max-w-[920px] px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Frequently asked questions
          </h2>
          <div className="mt-6 space-y-3">
            {filteredFaqs.length === 0 ? (
              <p className="text-sm text-slate-500">No FAQs match your search yet.</p>
            ) : (
              filteredFaqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={faq.q}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50 transition"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 text-slate-500 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Contact Support Box */}
          <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl border border-blue-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Still need help?</h3>
              <p className="mt-1 text-xs text-slate-600">
                Reach our team directly via email, WhatsApp, or the contact form.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="mailto:info@standardesignature.com"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:border-blue-300 hover:text-[#2563EB]"
              >
                <Mail size={13} /> info@standardesignature.com
              </a>
              <a
                href="https://wa.me/919686475787"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <MessageCircle size={13} /> WhatsApp
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]"
              >
                Contact form
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
