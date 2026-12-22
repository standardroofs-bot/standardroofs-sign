import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check, CircleHelp, ShieldCheck } from "lucide-react";
import { Subpage3DHero } from "./subpage-3d-hero";
import { Reveal, StaggerContainer, StaggerItem, TiltCard } from "./motion-primitives";

export interface HubSection {
  title: string;
  description: string;
  points: string[];
  status?: string;
}

export function ContentHub({
  eyebrow,
  title,
  introduction,
  sections,
  primaryHref = "/contact",
  primaryLabel = "Talk to our team",
  secondaryHref = "/features",
  secondaryLabel = "Explore the product",
  note,
  children,
}: {
  eyebrow: string;
  title: string;
  introduction: string;
  sections: HubSection[];
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  note?: string;
  children?: ReactNode;
}) {
  const lower = `${eyebrow} ${title}`.toLowerCase();
  const variant = lower.includes("trust") || lower.includes("secur")
    ? "security"
    : lower.includes("integrat") || lower.includes("api") || lower.includes("develop") || lower.includes("connect")
    ? "integrations"
    : "emblem";

  return (
    <div className="v3-hub-page">
      <section className="v3-hub-hero">
        <div className="v3-hub-hero-main">
          <Reveal className="v3-hub-hero-copy" y={16}>
            <div className="v3-page-hero-label">
              <span className="v3-page-hero-rule" />
              {eyebrow}
            </div>
            <h1>{title}</h1>
            <p>{introduction}</p>
            <div className="v3-hub-actions">
              <Link className="v3-button v3-button-blue" href={primaryHref}>
                {primaryLabel}
                <ArrowRight size={15} />
              </Link>
              <Link className="v3-hub-secondary" href={secondaryHref}>
                {secondaryLabel}
                <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
          <div className="flex w-full items-center justify-center md:justify-end">
            <Subpage3DHero variant={variant} />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-14 sm:px-6 lg:py-16">
        <StaggerContainer className="grid grid-cols-1 gap-6 md:grid-cols-3" stagger={0.08}>
          {sections.map((section, index) => {
            const isLive = section.status === "Available now";
            return (
              <StaggerItem key={section.title}>
                <TiltCard maxTilt={5} glowColor="rgba(37, 99, 235, 0.12)">
                  <article className="flex h-full flex-col rounded-[22px] border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition-all duration-200 hover:border-blue-300 hover:shadow-[0_20px_42px_rgba(37,99,235,0.12)] sm:p-7">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-xs font-extrabold text-[#2563EB]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {section.status && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                            isLive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isLive ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                          {section.status}
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                      {section.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {section.description}
                    </p>
                    <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                      {section.points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <Check size={15} className="mt-0.5 shrink-0 text-[#2563EB]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Sleek horizontal Product Status Banner */}
        <Reveal className="mt-8" y={14}>
          <aside className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-200/80 bg-gradient-to-r from-[#F3F7FF] via-white to-[#F3F7FF] px-6 py-5 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5 sm:items-center">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#2563EB] text-white shadow-sm">
                <ShieldCheck size={19} />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Clear about what’s available.
                </h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  Descriptions reflect the current Standard eSignature workspace. Planned connectors are labeled honestly and never presented as live integrations.
                </p>
              </div>
            </div>
            <Link
              href="/trust"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-[#2563EB] transition hover:bg-blue-50"
            >
              Visit trust center <ArrowRight size={13} />
            </Link>
          </aside>
        </Reveal>
      </section>

      {children}

      {note && (
        <section className="mx-auto mb-12 flex max-w-[1240px] items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/60 px-5 py-4 text-sm text-slate-700 sm:mx-auto">
          <CircleHelp size={18} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="m-0 leading-relaxed">{note}</p>
        </section>
      )}

      <section className="v3-hub-cta">
        <div>
          <p className="v3-overline v3-overline-light">
            <span /> Need help with your workflow?
          </p>
          <h2>Let’s make the next step clear.</h2>
          <p>
            Tell us about the document, the signers and the record your team needs to keep.
          </p>
        </div>
        <Link className="v3-button v3-button-light" href="/contact">
          Share your workflow <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}
