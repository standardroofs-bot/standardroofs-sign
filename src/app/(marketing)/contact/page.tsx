import { ContactForm } from "./contact-form";
import { PageIntro } from "../marketing-pages";
import { Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <PageIntro
        eyebrow="Contact our team"
        title="Tell us what your team needs to sign."
        text="Ask about Business plans, higher document volumes or a product question. We’ll get back to you."
      />
      <section className="site-container contact-layout">
        <div className="contact-aside space-y-6">
          <div>
            <h2>Customer Support</h2>
            <p>
              Reach our team directly for onboarding, billing, API integrations, or urgent signing
              support.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#2563EB]">
                <Phone size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Phone / WhatsApp Support
                </p>
                <a
                  href="tel:+919686475787"
                  className="mt-0.5 block text-base font-bold text-slate-900 hover:text-[#2563EB] transition"
                >
                  +91 96864 75787
                </a>
                <a
                  href="https://wa.me/919686475787"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  <MessageCircle size={13} />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#2563EB]">
                <Mail size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Email Support
                </p>
                <a
                  href="mailto:info@standardesignature.com"
                  className="mt-0.5 block break-all text-base font-bold text-slate-900 hover:text-[#2563EB] transition"
                >
                  info@standardesignature.com
                </a>
              </div>
            </div>
          </div>

          <div className="contact-assurance">
            <span>
              <ShieldCheck size={17} />
            </span>
            <p>Your details are sent securely and used to respond to this inquiry.</p>
          </div>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
