"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  CreditCard,
  FileSignature,
  FileText,
  Layers,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  Webhook,
} from "lucide-react";

export type ExtendedSceneVariant =
  | "pricing"
  | "workflow"
  | "features"
  | "editor"
  | "mobile"
  | "security"
  | "industry"
  | "teams"
  | "integrations"
  | "emblem";

export function Subpage3DHero({
  variant = "emblem",
  label,
}: {
  variant?: ExtendedSceneVariant;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: -4, ry: 7 });
  const [hovered, setHovered] = useState(false);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -y * 16, ry: x * 18 });
  }

  function handleLeave() {
    setHovered(false);
    setTilt({ rx: -4, ry: 7 });
  }

  return (
    <div
      className="relative flex min-h-[360px] w-full max-w-[500px] items-center justify-center overflow-visible py-6 select-none"
      style={{ perspective: "1400px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* Ambient diffused royal-blue aura */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full opacity-80 blur-3xl transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(circle, rgba(37,99,235,0.24) 0%, rgba(147,197,253,0.22) 48%, transparent 76%)",
        }}
      />

      <motion.div
        animate={reduce ? { rotateX: 0, rotateY: 0 } : { rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: "spring", stiffness: 210, damping: 22 }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full scale-[1.06] sm:scale-[1.12]"
      >
        {variant === "pricing" && <PricingMockup hovered={hovered} />}
        {variant === "workflow" && <WorkflowMockup />}
        {variant === "features" && <ExplodedLayersMockup hovered={hovered} />}
        {variant === "editor" && <DocumentEditorMockup hovered={hovered} />}
        {variant === "mobile" && <MobileSigningMockup />}
        {variant === "security" && <SecurityShieldMockup reduce={Boolean(reduce)} />}
        {variant === "industry" && <IndustryCardMockup label={label} hovered={hovered} />}
        {variant === "teams" && <TeamsPacketMockup label={label} hovered={hovered} />}
        {variant === "integrations" && <IntegrationsOrbitalMockup reduce={Boolean(reduce)} />}
        {variant === "emblem" && <EmblemCardMockup />}
      </motion.div>
    </div>
  );
}

function PricingMockup({ hovered }: { hovered: boolean }) {
  return (
    <div className="relative mx-auto h-[250px] w-[315px]" style={{ transformStyle: "preserve-3d" }}>
      <motion.div
        animate={{ y: hovered ? -12 : 0, rotate: hovered ? -8 : -5 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="absolute inset-x-5 top-0 rounded-2xl border border-blue-200 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] p-4 shadow-lg"
        style={{ transform: "translateZ(-28px)" }}
      >
        <div className="flex justify-between text-[10px] font-bold text-blue-700">
          <span>BUSINESS</span>
          <span>500 docs / mo</span>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: hovered ? -4 : 0, rotate: hovered ? 5 : 3 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="absolute inset-x-3 top-8 rounded-2xl border border-blue-300 bg-gradient-to-br from-white to-[#EFF6FF] p-4 shadow-xl"
        style={{ transform: "translateZ(-10px)" }}
      >
        <div className="flex justify-between text-[10px] font-bold text-blue-700">
          <span>PERSONAL FREE</span>
          <span>10 docs / mo</span>
        </div>
      </motion.div>

      <div
        className="absolute inset-x-0 top-16 rounded-3xl border-2 border-[#2563EB] bg-white p-5 shadow-[0_28px_56px_rgba(37,99,235,0.22)]"
        style={{ transform: "translateZ(26px)" }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
            <CreditCard size={15} className="text-[#2563EB]" />
            Standard Plan
          </span>
          <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[9px] font-bold tracking-wide text-white">
            MOST POPULAR
          </span>
        </div>
        <div className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          ₹1,500 <span className="text-xs font-medium text-slate-500">/ mo</span>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[10px] font-semibold text-emerald-700">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 size={12} /> 100 Monthly Credits
          </span>
          <span>GST Receipt</span>
        </div>
      </div>
    </div>
  );
}

function WorkflowMockup() {
  const nodes = [
    { num: "01", title: "Upload PDF", sub: "Drag & place fields", icon: Upload, color: "bg-blue-50 text-blue-600" },
    { num: "02", title: "Share Link", sub: "SMS, Email & WhatsApp", icon: MessageCircle, color: "bg-emerald-50 text-emerald-600" },
    { num: "03", title: "Selfie & GPS", sub: "Consent proof", icon: Camera, color: "bg-sky-50 text-sky-600" },
    { num: "04", title: "Sealed PDF", sub: "SHA-256 + QR audit", icon: ShieldCheck, color: "bg-blue-600 text-white" },
  ];
  return (
    <div
      className="mx-auto w-[340px] rounded-3xl border border-blue-200 bg-white p-5 shadow-[0_26px_54px_rgba(37,99,235,0.16)]"
      style={{ transform: "translateZ(22px)" }}
    >
      <div className="mb-3.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-blue-600">
        <span>4-Step Signing Pipeline</span>
        <span className="inline-flex items-center gap-1 text-emerald-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Flow
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {nodes.map((n) => {
          const Icon = n.icon;
          return (
            <div
              key={n.num}
              className="rounded-2xl border border-slate-100 bg-[#F8FAFF] p-3 transition hover:border-blue-200 hover:bg-blue-50/50"
            >
              <div className={`mb-2 inline-grid h-8 w-8 place-items-center rounded-xl ${n.color}`}>
                <Icon size={15} />
              </div>
              <div className="text-[9px] font-bold tracking-wider text-slate-400">STEP {n.num}</div>
              <div className="text-xs font-extrabold text-slate-900">{n.title}</div>
              <div className="text-[10px] text-slate-500">{n.sub}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExplodedLayersMockup({ hovered }: { hovered: boolean }) {
  const layers = [
    { label: "Document Layer", sub: "PDF, DOCX & Templates", icon: FileText, bg: "bg-white border-slate-200", z: 0, y: 0 },
    { label: "Signature Layer", sub: "Multi-party field routing", icon: FileSignature, bg: "bg-[#F5F9FF] border-blue-200", z: 18, y: hovered ? -18 : -8 },
    { label: "Selfie & GPS Proof", sub: "Optional consent evidence", icon: Camera, bg: "bg-sky-50 border-sky-200", z: 34, y: hovered ? -36 : -16 },
    { label: "SHA-256 Audit Seal", sub: "Tamper-evident hash & QR", icon: ShieldCheck, bg: "bg-[#2563EB] border-[#1D4ED8] text-white", z: 50, y: hovered ? -54 : -24, dark: true },
  ];

  return (
    <div className="relative mx-auto flex h-[250px] w-[300px] items-end justify-center pb-2" style={{ transformStyle: "preserve-3d" }}>
      {layers.map((l, i) => {
        const Icon = l.icon;
        return (
          <motion.div
            key={l.label}
            animate={{ y: l.y, scale: 1 - (layers.length - 1 - i) * 0.015 }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            style={{ transform: `translateZ(${l.z}px)`, bottom: i * 18 }}
            className={`absolute inset-x-2 flex items-center gap-3 rounded-2xl border p-3.5 shadow-xl ${l.bg}`}
          >
            <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${l.dark ? "bg-white/20 text-white" : "bg-blue-100 text-blue-600"}`}>
              <Icon size={17} />
            </div>
            <div>
              <div className={`text-xs font-extrabold ${l.dark ? "text-white" : "text-slate-900"}`}>{l.label}</div>
              <div className={`text-[10px] ${l.dark ? "text-blue-100" : "text-slate-500"}`}>{l.sub}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function DocumentEditorMockup({ hovered }: { hovered: boolean }) {
  return (
    <div className="relative mx-auto h-[260px] w-[310px]" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="h-full rounded-3xl border border-blue-200 bg-white p-5 shadow-[0_26px_54px_rgba(37,99,235,0.16)]"
        style={{ transform: "translateZ(10px)" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
            <Layers size={14} className="text-[#2563EB]" />
            Agreement.pdf
          </span>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700">
            Page 1 / 2
          </span>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-2 w-4/5 rounded bg-slate-100" />
          <div className="h-2 w-full rounded bg-slate-100" />
          <div className="h-2 w-3/4 rounded bg-slate-100" />
        </div>
        <div className="mt-6 rounded-xl border-2 border-dashed border-[#2563EB] bg-blue-50/80 px-3.5 py-2.5 text-xs font-bold text-blue-700">
          ✎ Signature Field
        </div>
      </div>

      <motion.div
        animate={{ x: hovered ? 6 : 0, y: hovered ? -4 : 0 }}
        className="absolute -right-5 top-10 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-[10px] font-bold text-blue-700 shadow-xl"
        style={{ transform: "translateZ(42px)" }}
      >
        + Date Stamp
      </motion.div>
      <motion.div
        animate={{ x: hovered ? -6 : 0, y: hovered ? -6 : 0 }}
        className="absolute -left-5 top-24 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-700 shadow-xl"
        style={{ transform: "translateZ(34px)" }}
      >
        + Initials
      </motion.div>
      <motion.div
        animate={{ x: hovered ? -5 : 0, y: hovered ? 5 : 0 }}
        className="absolute -left-4 bottom-7 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 shadow-xl"
        style={{ transform: "translateZ(46px)" }}
      >
        <span className="inline-flex items-center gap-1">
          <Camera size={11} /> Selfie Box
        </span>
      </motion.div>
    </div>
  );
}

function MobileSigningMockup() {
  return (
    <div className="relative mx-auto flex justify-center" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="w-[192px] rounded-[30px] border-[6px] border-slate-900 bg-white p-3 shadow-[0_30px_65px_rgba(15,23,42,0.28)]"
        style={{ transform: "translateZ(20px)" }}
      >
        <div className="mx-auto mb-3 h-2.5 w-14 rounded-full bg-slate-900" />
        <div className="rounded-2xl border border-slate-100 bg-[#F8FAFF] p-3">
          <div className="text-[9px] font-bold tracking-wider text-blue-600">STANDARD SIGN</div>
          <div className="mt-1 text-xs font-extrabold text-slate-900">Service Approval</div>
          <div className="mt-2 space-y-1.5">
            <div className="h-1.5 w-full rounded bg-slate-200" />
            <div className="h-1.5 w-4/5 rounded bg-slate-200" />
          </div>
          <div className="mt-3 rounded-xl border border-dashed border-blue-400 bg-blue-50 p-2 text-center font-serif text-base italic text-blue-700">
            Priya Mehta
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-[#2563EB] py-2 text-center text-[10px] font-bold text-white shadow-sm">
          Sign &amp; Complete
        </div>
      </div>

      <div
        className="absolute -right-2 bottom-10 rounded-2xl border border-emerald-200 bg-white px-3.5 py-2 shadow-xl"
        style={{ transform: "translateZ(48px)" }}
      >
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
          <CheckCircle2 size={13} /> Verified &amp; Ready
        </div>
      </div>
    </div>
  );
}

function SecurityShieldMockup({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative mx-auto flex h-[250px] w-[320px] items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
      <motion.div
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 22, ease: "linear" }}
        className="pointer-events-none absolute h-[210px] w-[210px] rounded-full border border-dashed border-blue-300"
      />
      <div
        className="relative z-10 w-[290px] rounded-3xl border border-blue-200 bg-white/95 p-5 shadow-[0_26px_54px_rgba(37,99,235,0.18)] backdrop-blur-md"
        style={{ transform: "translateZ(20px)" }}
      >
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-lg">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900">SHA-256 Tamper Seal</div>
            <div className="font-mono text-[10px] text-slate-500">9f4c...a821 • Verified</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] font-bold">
          <div className="flex items-center gap-1.5 rounded-xl bg-blue-50 px-2.5 py-2 text-blue-700">
            <Lock size={12} /> PIN Protected
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 py-2 text-emerald-700">
            <QrCode size={12} /> QR Verified
          </div>
        </div>
      </div>
    </div>
  );
}

function IndustryCardMockup({ label, hovered }: { label?: string; hovered: boolean }) {
  const title = label || "Construction & Roofing Work Order";
  return (
    <div className="relative mx-auto h-[245px] w-[320px]" style={{ transformStyle: "preserve-3d" }}>
      <motion.div
        animate={{ rotate: hovered ? 5 : 3 }}
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-blue-200 bg-blue-100/80"
        style={{ transform: "translateZ(-16px)" }}
      />
      <div
        className="relative rounded-3xl border border-blue-200 bg-white p-5 shadow-[0_26px_54px_rgba(37,99,235,0.18)]"
        style={{ transform: "translateZ(20px)" }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-600">
            <FileSignature size={13} /> Standard eSignature
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[9px] font-bold text-amber-700">
            Ready to Sign
          </span>
        </div>
        <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900">{title}</h3>
        <div className="mt-3 space-y-1.5">
          <div className="h-2 w-full rounded bg-slate-100" />
          <div className="h-2 w-2/3 rounded bg-slate-100" />
        </div>
        <div className="mt-4 flex items-center justify-between text-[10px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
            <Camera size={11} /> Selfie
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <MapPin size={11} /> GPS Pin
          </span>
        </div>
      </div>
      <div
        className="absolute -bottom-3 right-3 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-[10px] font-bold text-emerald-700 shadow-lg"
        style={{ transform: "translateZ(42px)" }}
      >
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 size={12} /> Selfie + GPS Verified
        </span>
      </div>
    </div>
  );
}

function IntegrationsOrbitalMockup({ reduce }: { reduce: boolean }) {
  const channels = [
    { name: "WhatsApp", icon: MessageCircle, pos: "top-0 left-1/2 -translate-x-1/2", color: "text-emerald-600 border-emerald-200" },
    { name: "Email SMTP", icon: Mail, pos: "bottom-0 left-1/2 -translate-x-1/2", color: "text-blue-600 border-blue-200" },
    { name: "SMS Gate", icon: Smartphone, pos: "left-0 top-1/2 -translate-y-1/2", color: "text-sky-600 border-sky-200" },
    { name: "Webhooks", icon: Webhook, pos: "right-0 top-1/2 -translate-y-1/2", color: "text-blue-700 border-blue-200" },
  ];
  return (
    <div className="relative mx-auto flex h-[250px] w-[310px] items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
      <motion.div
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
        className="pointer-events-none absolute h-[196px] w-[196px] rounded-full border border-dashed border-blue-300"
      />
      <div
        className="z-10 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-[0_14px_30px_rgba(37,99,235,0.35)]"
        style={{ transform: "translateZ(26px)" }}
      >
        <Sparkles size={26} />
      </div>
      {channels.map((ch) => {
        const Icon = ch.icon;
        return (
          <div
            key={ch.name}
            className={`absolute ${ch.pos} inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-[10px] font-bold text-slate-800 shadow-lg ${ch.color}`}
            style={{ transform: "translateZ(36px)" }}
          >
            <Icon size={13} />
            {ch.name}
          </div>
        );
      })}
    </div>
  );
}

function TeamsPacketMockup({ label, hovered }: { label?: string; hovered: boolean }) {
  const title = label || "Offer Letter & Onboarding Packet";
  const signers = [
    { step: "1", name: "HR Manager", role: "Sent & Approved", done: true, color: "bg-blue-600 text-white" },
    { step: "2", name: "Candidate", role: "Signed in Browser", done: true, color: "bg-emerald-600 text-white" },
    { step: "3", name: "Director", role: "Final Seal Ready", done: false, color: "bg-slate-200 text-slate-700" },
  ];
  return (
    <div className="relative mx-auto h-[255px] w-[330px]" style={{ transformStyle: "preserve-3d" }}>
      <motion.div
        animate={{ y: hovered ? -6 : 0, rotate: hovered ? -4 : -2 }}
        className="absolute inset-0 -translate-x-2 -translate-y-2 rounded-3xl border border-blue-200 bg-[#EFF6FF]"
        style={{ transform: "translateZ(-16px)" }}
      />
      <div
        className="relative rounded-3xl border border-blue-200 bg-white p-5 shadow-[0_26px_54px_rgba(37,99,235,0.18)]"
        style={{ transform: "translateZ(20px)" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
            Multi-Signer Packet
          </span>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
            1 → 2 → 3
          </span>
        </div>
        <h3 className="mt-2.5 text-sm font-extrabold text-slate-900 line-clamp-1">{title}</h3>
        <div className="mt-3 space-y-2">
          {signers.map((s) => (
            <div key={s.step} className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F8FAFF] px-3 py-1.5">
              <div className="flex items-center gap-2.5">
                <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${s.color}`}>
                  {s.step}
                </span>
                <div>
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">{s.name}</div>
                  <div className="text-[9px] text-slate-500">{s.role}</div>
                </div>
              </div>
              {s.done && <CheckCircle2 size={14} className="text-emerald-600" />}
            </div>
          ))}
        </div>
      </div>
      <div
        className="absolute -bottom-3 right-3 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-[10px] font-bold text-emerald-700 shadow-lg"
        style={{ transform: "translateZ(44px)" }}
      >
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 size={12} /> Completed Packet
        </span>
      </div>
    </div>
  );
}

function EmblemCardMockup() {
  return (
    <div
      className="mx-auto w-[290px] rounded-3xl border border-blue-200 bg-white p-6 text-center shadow-[0_26px_54px_rgba(37,99,235,0.16)]"
      style={{ transform: "translateZ(22px)" }}
    >
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-lg">
        <FileSignature size={26} />
      </div>
      <div className="mt-4 text-lg font-extrabold tracking-tight text-slate-900">
        Standard <span className="text-[#2563EB]">eSignature</span>
      </div>
      <p className="mt-1 text-xs text-slate-500">Trusted agreements, built for speed.</p>
      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
        <CheckCircle2 size={12} /> 10 Free Credits Included
      </div>
    </div>
  );
}
