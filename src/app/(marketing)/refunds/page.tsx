import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata = {
  title: "Refund & Cancellation Policy | Standard eSignature",
  description: "Clear refund, cancellation, downgrade, and billing terms for Standard eSignature subscriptions and credit packs.",
};

export default function RefundsPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Refund &amp; Cancellation Policy · Version 1.0 · Last updated: December 30, 2026
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Simple, transparent refunds &amp; cancellations
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          This policy explains how subscriptions, renewals, downgrades, credit packs, and refunds are handled for{" "}
          <strong>{SITE_CONFIG.legalEntityName}</strong>.
        </p>
      </div>

      <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">1. Self-serve cancellation &amp; downgrades</h2>
          <p>
            You may cancel or downgrade your paid plan at any time from{" "}
            <Link href="/settings?tab=billing" className="font-semibold text-blue-700 underline">
              Settings → Plan &amp; Billing
            </Link>
            . Cancellation stops future renewal charges immediately, and your existing completed agreements and audit
            trails remain downloadable on your workspace.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">2. Refund eligibility</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Duplicate payments or billing errors are refunded in full within 7–10 business days after verification.</li>
            <li>Annual subscriptions cancelled within 7 days of initial purchase with zero paid envelopes sent are eligible for a full refund.</li>
            <li>Partially used monthly cycles and consumed document credits are non-refundable unless required by applicable law.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">3. Document credit top-ups &amp; GST invoices</h2>
          <p>
            One document credit equals one signature request envelope sent, regardless of the number of pages. GST-compliant
            tax invoices are available inside Billing History when a valid GSTIN and billing address are provided.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="text-base font-bold text-slate-900">Billing &amp; Refund Support</h2>
          <p>
            Email:{" "}
            <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="font-semibold text-blue-700 hover:underline">
              {SITE_CONFIG.supportEmail}
            </a>{" "}
            · Phone / WhatsApp:{" "}
            <a href={SITE_CONFIG.supportWhatsAppHref} className="font-semibold text-blue-700 hover:underline">
              {SITE_CONFIG.supportPhone}
            </a>{" "}
            ({SITE_CONFIG.supportHours})
          </p>
        </section>
      </div>
    </main>
  );
}
