import Link from "next/link";
import { ExtendedPage } from "../extended-page";
import { ArrowRight, Code2, KeyRound, Webhook } from "lucide-react";

export const metadata = { title: "Developers" };

const EVENTS = [
  "document.sent",
  "document.viewed",
  "document.signed",
  "document.completed",
  "document.declined",
  "document.recalled",
];

export default function DevelopersPage() {
  return (
    <ExtendedPage pageKey="developers">
      <section className="border-t border-slate-200/80 bg-[#F8FAFF] py-16">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl">
            <div className="v3-page-hero-label">
              <span className="v3-page-hero-rule" />
              ERP &amp; Webhook Reference
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Connect your ERP, CRM, or automation flow.
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">
              Generate workspace-scoped API keys (SHA-256 hashed at rest) and receive HMAC-SHA256 signed webhook events inside Settings → Workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
              <KeyRound size={20} className="text-[#2563EB]" />
              <h3 className="text-sm font-bold text-slate-900">Scoped API Keys</h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Create, label, copy once, and revoke keys strictly scoped to your organization.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
              <Webhook size={20} className="text-[#2563EB]" />
              <h3 className="text-sm font-bold text-slate-900">Signed Outbound Webhooks</h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Every webhook POST includes <code className="font-mono">x-standard-signature: sha256=&lt;hmac&gt;</code> for verification.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
              <Code2 size={20} className="text-[#2563EB]" />
              <h3 className="text-sm font-bold text-slate-900">Test Ping Built In</h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Use <strong>Send Test Webhook</strong> in your workspace settings to verify ERP, Zoho, n8n, or Zapier endpoints.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Supported Webhook Events</h3>
            <div className="flex flex-wrap gap-2">
              {EVENTS.map((ev) => (
                <code
                  key={ev}
                  className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-mono text-xs font-semibold text-[#2563EB]"
                >
                  {ev}
                </code>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/settings?tab=workspace"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]"
              >
                Open Developer Settings <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </ExtendedPage>
  );
}
