import { SITE_CONFIG } from "@/lib/site-config";

export const metadata = {
  title: "Data Retention & Deletion Policy | Standard eSignature",
  description: "How Standard eSignature retains, archives, exports, and deletes documents, signer evidence, and audit records.",
};

export default function RetentionPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Data Retention &amp; Deletion Policy · Version 1.0 · Last updated: December 30, 2026
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Data retention, export &amp; permanent deletion
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Aligned with the Digital Personal Data Protection Act, 2023 (DPDP Act 2023), {SITE_CONFIG.legalEntityName}{" "}
          follows clear retention schedules for workspace documents, verification evidence, and billing records.
        </p>
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="bg-slate-50 uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Data Category</th>
                <th className="px-4 py-3 font-bold">Retention Period</th>
                <th className="px-4 py-3 font-bold">Deletion Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">Uploaded PDFs &amp; Sealed Agreements</td>
                <td className="px-4 py-3">While workspace is active (or until owner deletes)</td>
                <td className="px-4 py-3">Workspace owner export &amp; deletion</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">Consent-Based Selfie &amp; GPS Evidence</td>
                <td className="px-4 py-3">Same as parent completed agreement</td>
                <td className="px-4 py-3">Deleted with parent envelope or erasure request</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">OTP &amp; Ephemeral Auth Tokens</td>
                <td className="px-4 py-3">10 minutes to 24 hours</td>
                <td className="px-4 py-3">Automatic expiration &amp; invalidation</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">Security &amp; Audit Logs</td>
                <td className="px-4 py-3">Up to 24 months for fraud/tamper verification</td>
                <td className="px-4 py-3">Append-only; anonymized upon account erasure where lawful</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">Billing Invoices &amp; Tax Records</td>
                <td className="px-4 py-3">8 years per Indian statutory accounting rules</td>
                <td className="px-4 py-3">Retained strictly for statutory compliance</td>
              </tr>
            </tbody>
          </table>
        </div>

        <section className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="text-base font-bold text-slate-900">Request Data Export or Erasure</h2>
          <p>
            Write to our Grievance Officer ({SITE_CONFIG.grievanceOfficer.name}) at{" "}
            <a href={`mailto:${SITE_CONFIG.grievanceOfficer.email}`} className="font-semibold text-blue-700 hover:underline">
              {SITE_CONFIG.grievanceOfficer.email}
            </a>
            . {SITE_CONFIG.grievanceOfficer.responseSla}.
          </p>
        </section>
      </div>
    </main>
  );
}
