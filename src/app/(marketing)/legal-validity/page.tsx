import Link from "next/link";
import { ShieldCheck, AlertTriangle, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Legal Validity of Electronic Signatures in India (IT Act 2000) | Standard eSignature",
  description: "Plain-language guide to Section 10A of the IT Act, 2000, suitable business agreements, and excluded documents.",
};

export default function LegalValidityPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
          <ShieldCheck size={14} /> Legal Validity Guide · India (IT Act, 2000)
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          How electronic signatures work under Indian law
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Under Section 10A of the Information Technology Act, 2000, a contract formed electronically is not
          unenforceable solely because electronic means were used for communication or acceptance.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-emerald-950">
            <CheckCircle2 size={18} className="text-emerald-600" />
            Commonly suited for standard e-signatures
          </h2>
          <ul className="space-y-1.5 text-sm text-emerald-900">
            <li>• Non-Disclosure Agreements (NDAs)</li>
            <li>• Vendor, service &amp; contractor agreements</li>
            <li>• Sales quotations, work orders &amp; purchase orders</li>
            <li>• HR offer letters, onboarding &amp; policy acknowledgements</li>
            <li>• Delivery, installation &amp; site handover confirmations</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-amber-950">
            <AlertTriangle size={18} className="text-amber-600" />
            Require Aadhaar eSign, DSC, stamp paper or registration
          </h2>
          <ul className="space-y-1.5 text-sm text-amber-900">
            <li>• Conveyance / registered sale deeds for immovable property</li>
            <li>• Wills and testamentary dispositions</li>
            <li>• Trusts, powers of attorney &amp; negotiable instruments (other than cheques)</li>
            <li>• Statutory filings explicitly mandating Class 2/3 DSC or UIDAI Aadhaar eSign</li>
          </ul>
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600 space-y-2">
        <p>
          <strong className="text-slate-900">Important notice:</strong> Standard eSignature captures electronic
          signatures, document SHA-256 hashes, timestamps, IP addresses, and optional{" "}
          <strong>GPS location captured with signer consent</strong> and selfie evidence. It is{" "}
          <strong>not</strong> UIDAI Aadhaar eSign or a Certifying Authority DSC.
        </p>
        <p>
          <strong className="text-slate-900">Not legal advice:</strong> This page is for general informational
          purposes only. Always consult qualified Indian legal counsel regarding stamp duty, registration, or
          jurisdiction-specific requirements for your agreements.
        </p>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/signup" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
          Start free (10 docs total)
        </Link>
        <Link href="/verify" className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50">
          Verify a signed PDF
        </Link>
      </div>
    </main>
  );
}
