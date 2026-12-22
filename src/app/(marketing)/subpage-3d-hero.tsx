"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  CreditCard,
  FileSignature,
  FileText,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
} from "lucide-react";
import type { SceneVariant } from "./subpage-3d-canvas";

export type ExtendedSceneVariant = SceneVariant | "mobile";

export function Subpage3DHero({
  variant = "emblem",
  label,
}: {
  variant?: ExtendedSceneVariant;
  label?: string;
}) {
  const [tilt, setTilt] = useState({ rx: -4, ry: 8 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -y * 16, ry: x * 18 });
  }

  function handleLeave() {
    setTilt({ rx: -4, ry: 8 });
  }

  return (
    <div
      className="relative flex min-h-[260px] w-full max-w-[390px] items-center justify-center overflow-visible py-4"
      style={{ perspective: "1200px" }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* Ambient soft blue aura */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(37,99,235,0.22) 0%, rgba(147,197,253,0.18) 50%, transparent 75%)",
        }}
      />

      <motion.div
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative w-full"
      >
        {variant === "pricing" && <PricingMockup />}
        {variant === "workflow" && <WorkflowMockup />}
        {variant === "features" && <DocumentEditorMockup />}
        {variant === "mobile" && <MobileSigningMockup />}
        {variant === "security" && <SecurityShieldMockup />}
        {variant === "industry" && <IndustryCardMockup label={label} />}
        {variant === "integrations" && <IntegrationsHubMockup />}
        {variant === "emblem" && <EmblemCardMockup />}
      </motion.div>
    </div>
  );
}

function PricingMockup() {
  return (
    <div className="relative mx-auto h-[235px] w-[300px]" style={{ transformStyle: "preserve-3d" }}>
      {/* Back glass card */}
      <div
        className="absolute inset-x-4 top-2 rounded-2xl border border-blue-200 bg-blue-100/80 p-4 shadow-lg"
        style={{ transform: "translateZ(-24px) rotate(-6deg)" }}
      >
        <div className="flex justify-between text-[10px] font-bold text-blue-700">
          <span>BUSINESS</span>
          <span>500 docs / mo</span>
        </div>
      </div>
      {/* Middle card */}
      <div
        className="absolute inset-x-2 top-8 rounded-2xl border border-blue-300 bg-gradient-to-br from-[#EFF6FF] to-white p-4 shadow-xl"
        style={{ transform: "translateZ(-8px) rotate(3deg)" }}
      >
        <div className="flex justify-between text-[10px] font-bold text-blue-700">
          <span>PERSONAL FREE</span>
          <span>10 docs / mo</span>
        </div>
      </div>
      {/* Featured front card */}
      <div
        className="absolute inset-x-0 top-14 rounded-2xl border-2 border-[#2563EB] bg-white p-5 shadow-[0_24px_48px_rgba(37,99,235,0.22)]"
        style={{ transform: "translateZ(20px)" }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
            <CreditCard size={15} className="text-[#2563EB]" />
            Standard Plan
          </span>
          <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[9px] font-bold text-white">
            POPULAR
          </span>
        </div>
        <div className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
          ₹1,500 <span className="text-xs font-medium text-slate-500">/ mo</span>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700">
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
    { num: "01", title: "Upload PDF", icon: Upload, color: "bg-blue-50 text-blue-600" },
    { num: "02", title: "Send Link", icon: MessageCircle, color: "bg-indigo-50 text-blue-700" },
    { num: "03", title: "Selfie & GPS", icon: Camera, color: "bg-sky-50 text-sky-600" },
    { num: "04", title: "Sealed PDF", icon: ShieldCheck, color: "bg-emerald-50 text-emerald-600" },
  ];
  return (
    <div
      className="mx-auto w-[320px] rounded-2xl border border-blue-200 bg-white p-5 shadow-[0_24px_50px_rgba(37,99,235,0.16)]"
      style={{ transform: "translateZ(18px)" }}
    >
      <div className="mb-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-blue-600">
        <span>4-Step Signing Pipeline</span>
        <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {nodes.map((n) => {
          const Icon = n.icon;
          return (
            <div
              key={n.num}
              className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition hover:border-blue-200 hover:bg-blue-50/40"
            >
              <div className={`mb-2 inline-grid h-8 w-8 place-items-center rounded-lg ${n.color}`}>
                <Icon size={16} />
              </div>
              <div className="text-[10px] font-bold text-slate-400">STEP {n.num}</div>
              <div className="text-xs font-bold text-slate-900">{n.title}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DocumentEditorMockup() {
  return (
    <div className="relative mx-auto h-[250px] w-[300px]" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="h-full rounded-2xl border border-blue-200 bg-white p-5 shadow-[0_24px_50px_rgba(37,99,235,0.16)]"
        style={{ transform: "translateZ(10px)" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-900">
            <FileText size={13} className="text-[#2563EB]" />
            Agreement.pdf
          </span>
          <span className="text-[9px] font-semibold text-slate-400">Page 1 of 2</span>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-2 w-4/5 rounded bg-slate-100" />
          <div className="h-2 w-full rounded bg-slate-100" />
          <div className="h-2 w-3/4 rounded bg-slate-100" />
        </div>
        <div className="mt-5 rounded-lg border-2 border-dashed border-blue-400 bg-blue-50/70 px-3 py-2 text-xs font-bold text-blue-700">
          ✎ Signature Field
        </div>
      </div>

      {/* Floating chips */}
      <div
        className="absolute -right-4 top-8 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-[10px] font-bold text-blue-700 shadow-lg"
        style={{ transform: "translateZ(36px)" }}
      >
        + Date Stamp
      </div>
      <div
        className="absolute -left-4 bottom-8 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 shadow-lg"
        style={{ transform: "translateZ(42px)" }}
      >
        <span className="inline-flex items-center gap-1">
          <Camera size={11} /> Selfie Box
        </span>
      </div>
    </div>
  );
}

function MobileSigningMockup() {
  return (
    <div className="relative mx-auto flex justify-center" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="w-[180px] rounded-[28px] border-[5px] border-slate-900 bg-white p-3 shadow-[0_28px_60px_rgba(15,23,42,0.28)]"
        style={{ transform: "translateZ(18px)" }}
      >
        <div className="mx-auto mb-2.5 h-2.5 w-14 rounded-full bg-slate-900" />
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
          <div className="text-[9px] font-bold text-blue-600">STANDARD SIGN</div>
          <div className="mt-1 text-[11px] font-extrabold text-slate-900">Service Approval</div>
          <div className="mt-2 space-y-1.5">
            <div className="h-1.5 w-full rounded bg-slate-200" />
            <div className="h-1.5 w-3/4 rounded bg-slate-200" />
          </div>
          <div className="mt-3 rounded-lg border border-dashed border-blue-400 bg-blue-50 p-1.5 text-center font-serif text-sm italic text-blue-700">
            Priya Mehta
          </div>
        </div>
        <div className="mt-2.5 rounded-lg bg-[#2563EB] py-1.5 text-center text-[10px] font-bold text-white">
          Sign &amp; Complete
        </div>
      </div>

      <div
        className="absolute -right-2 bottom-10 rounded-xl border border-emerald-200 bg-white px-3 py-2 shadow-xl"
        style={{ transform: "translateZ(44px)" }}
      >
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
          <CheckCircle2 size={13} /> Verified &amp; Signed
        </div>
      </div>
    </div>
  );
}

function SecurityShieldMockup() {
  return (
    <div className="relative mx-auto h-[230px] w-[300px]" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="rounded-2xl border border-blue-200 bg-white p-5 shadow-[0_24px_50px_rgba(37,99,235,0.16)]"
        style={{ transform: "translateZ(16px)" }}
      >
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-md">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900">SHA-256 Tamper Seal</div>
            <div className="text-[10px] font-mono text-slate-500">9f4c...a821 • Verified</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] font-semibold">
          <div className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-2 text-blue-700">
            <Lock size={12} /> PIN Protected
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-2 text-emerald-700">
            <QrCode size={12} /> QR Verified
          </div>
        </div>
      </div>
      <div
        className="absolute -bottom-2 right-2 rounded-full border border-blue-200 bg-white px-3 py-1.5 text-[10px] font-bold text-blue-700 shadow-md"
        style={{ transform: "translateZ(38px)" }}
      >
        Audit Certificate Ready
      </div>
    </div>
  );
}

function IndustryCardMockup({ label }: { label?: string }) {
  const title = label || "Construction & Roofing Work Order";
  return (
    <div className="relative mx-auto h-[235px] w-[310px]" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border border-blue-200 bg-blue-100/70"
        style={{ transform: "translateZ(-16px) rotate(3deg)" }}
      />
      <div
        className="relative rounded-2xl border border-blue-200 bg-white p-5 shadow-[0_24px_50px_rgba(37,99,235,0.16)]"
        style={{ transform: "translateZ(16px)" }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-600">
            <FileSignature size={13} /> Standard eSignature
          </span>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700 border border-amber-200">
            Ready to Sign
          </span>
        </div>
        <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900">{title}</h3>
        <div className="mt-3 space-y-1.5">
          <div className="h-2 w-full rounded bg-slate-100" />
          <div className="h-2 w-2/3 rounded bg-slate-100" />
        </div>
        <div className="mt-4 flex items-center justify-between text-[10px] font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
            <Camera size={11} /> Selfie
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <MapPin size={11} /> GPS Pin
          </span>
        </div>
      </div>
    </div>
  );
}

function IntegrationsHubMockup() {
  const channels = [
    { name: "WhatsApp", icon: MessageCircle, color: "bg-emerald-50 text-emerald-600 border-emerald-200" },
    { name: "Email SMTP", icon: Mail, color: "bg-blue-50 text-blue-600 border-blue-200" },
    { name: "SMS Gate", icon: Smartphone, color: "bg-sky-50 text-sky-600 border-sky-200" },
    { name: "Webhooks", icon: Sparkles, color: "bg-indigo-50 text-blue-700 border-blue-200" },
  ];
  return (
    <div
      className="mx-auto w-[310px] rounded-2xl border border-blue-200 bg-white p-5 shadow-[0_24px_50px_rgba(37,99,235,0.16)]"
      style={{ transform: "translateZ(18px)" }}
    >
      <div className="mb-3 text-center text-[10px] font-bold uppercase tracking-wider text-blue-600">
        Connected Delivery Hub
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {channels.map((ch) => {
          const Icon = ch.icon;
          return (
            <div
              key={ch.name}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center ${ch.color}`}
            >
              <Icon size={18} />
              <span className="text-[11px] font-bold text-slate-800">{ch.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EmblemCardMockup() {
  return (
    <div
      className="mx-auto w-[280px] rounded-2xl border border-blue-200 bg-white p-6 text-center shadow-[0_24px_50px_rgba(37,99,235,0.16)]"
      style={{ transform: "translateZ(18px)" }}
    >
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-lg">
        <FileSignature size={26} />
      </div>
      <div className="mt-4 text-lg font-extrabold tracking-tight text-slate-900">
        Standard <span className="text-[#2563EB]">eSignature</span>
      </div>
      <p className="mt-1 text-xs text-slate-500">Trusted agreements, built for speed.</p>
      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
        <CheckCircle2 size={12} /> 10 Free Credits Included
      </div>
    </div>
  );
}
