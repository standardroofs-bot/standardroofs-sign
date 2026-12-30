"use client";

import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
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
import { BrandLogoMark } from "@/components/BrandLogo";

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
  compact = false,
}: {
  variant?: ExtendedSceneVariant;
  label?: string;
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const rawRx = useMotionValue(6);
  const rawRy = useMotionValue(-12);
  const rotateX = useSpring(rawRx, { stiffness: 160, damping: 20 });
  const rotateY = useSpring(rawRy, { stiffness: 160, damping: 20 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce || !stageRef.current) return;
    if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) return;
    const r = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    rawRx.set(6 - y * 16);
    rawRy.set(-12 + x * 20);
  }

  function handleLeave() {
    rawRx.set(6);
    rawRy.set(-12);
  }

  return (
    <div
      ref={stageRef}
      className={`relative flex w-full max-w-full lg:max-w-[520px] items-center justify-center overflow-hidden lg:overflow-visible bg-transparent select-none ${
        compact ? "min-h-[240px] py-2 sm:min-h-[280px]" : "min-h-[260px] py-4 sm:min-h-[340px]"
      }`}
      style={{ perspective: "1200px" }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* Soft ambient radial glow floating directly behind the 3D scene */}
      <div
        className="pointer-events-none absolute inset-x-6 inset-y-4 rounded-full opacity-75 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(37,99,235,0.22) 0%, rgba(147,197,253,0.18) 48%, transparent 76%)",
        }}
      />

      {/* Interactive 3D parallax container with continuous gentle floating */}
      <motion.div
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut" }}
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative z-10 flex w-full items-center justify-center scale-[0.78] sm:scale-95 lg:scale-100 origin-center"
      >
        {variant === "pricing" && <PricingScene reduce={Boolean(reduce)} />}
        {variant === "workflow" && <WorkflowExplodedScene reduce={Boolean(reduce)} />}
        {variant === "features" && <FeaturesExplodedScene />}
        {variant === "editor" && <EditorLayeredScene />}
        {variant === "mobile" && <MobileSigningScene />}
        {variant === "security" && <SecurityOrbScene reduce={Boolean(reduce)} />}
        {variant === "industry" && <IndustryPacketScene label={label} reduce={Boolean(reduce)} />}
        {variant === "teams" && <TeamsPacketScene label={label} />}
        {variant === "integrations" && <IntegrationsOrbitalScene reduce={Boolean(reduce)} />}
        {variant === "emblem" && <EmblemStageScene />}
      </motion.div>
    </div>
  );
}

function IndustryPacketScene({ label, reduce }: { label?: string; reduce: boolean }) {
  const title = label || "Agreement Packet";
  return (
    <div className="relative h-[300px] w-[330px]" style={{ transformStyle: "preserve-3d" }}>
      {/* Back sheet depth layer */}
      <div
        className="absolute inset-0 rounded-3xl border border-blue-200/90 bg-gradient-to-br from-[#DBEAFE] to-[#BFDBFE] shadow-xl"
        style={{ transform: "translate3d(22px, 18px, -36px) rotate(6deg)" }}
      />
      {/* Mid sheet depth layer */}
      <div
        className="absolute inset-0 rounded-3xl border border-blue-200 bg-[#EFF6FF] shadow-lg"
        style={{ transform: "translate3d(10px, 8px, -16px) rotate(2.5deg)" }}
      />
      {/* Main realistic tilted agreement document */}
      <div
        className="relative h-full rounded-3xl border border-white/80 bg-white p-6 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.16),0_8px_20px_-6px_rgba(37,99,235,0.14)]"
        style={{ transform: "translateZ(20px)" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
            <FileSignature size={14} /> Standard eSignature
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[9px] font-bold text-amber-700">
            Verified Flow
          </span>
        </div>

        <h3 className="mt-4 text-lg font-extrabold leading-tight tracking-tight text-slate-900">
          {title}
        </h3>

        <div className="mt-3 space-y-2">
          <div className="h-2 w-full rounded-full bg-slate-100" />
          <div className="h-2 w-5/6 rounded-full bg-slate-100" />
          <div className="h-2 w-2/3 rounded-full bg-slate-100" />
        </div>

        {/* Animated glowing SVG signature stroke */}
        <div className="mt-5 rounded-2xl border border-dashed border-blue-300 bg-[#F5F9FF] px-4 py-3">
          <div className="text-[9px] font-bold uppercase tracking-wider text-blue-500">
            Authorized Signature
          </div>
          <svg viewBox="0 0 220 44" className="mt-1 h-9 w-full overflow-visible">
            <motion.path
              d="M8 32 C 28 6, 42 40, 62 18 C 78 2, 92 38, 114 20 C 132 6, 148 34, 174 22 C 190 16, 200 22, 212 18"
              fill="none"
              stroke="#2563EB"
              strokeWidth="3.2"
              strokeLinecap="round"
              initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 2 }}
            />
          </svg>
        </div>
      </div>

      {/* 3 Orbiting Z-depth proof badges */}
      <motion.div
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3.8, ease: "easeInOut" }}
        className="absolute -left-8 top-6 flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3.5 py-2 text-[11px] font-bold text-blue-700 shadow-[0_14px_28px_rgba(37,99,235,0.2)]"
        style={{ transform: "translateZ(65px)" }}
      >
        <Camera size={13} className="text-blue-600" /> Selfie Captured
      </motion.div>

      <motion.div
        animate={reduce ? undefined : { y: [0, 7, 0] }}
        transition={{ repeat: Infinity, duration: 4.4, ease: "easeInOut", delay: 0.4 }}
        className="absolute -right-8 top-24 flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-2 text-[11px] font-bold text-emerald-700 shadow-[0_14px_28px_rgba(16,185,129,0.2)]"
        style={{ transform: "translateZ(80px)" }}
      >
        <MapPin size={13} className="text-emerald-600" /> GPS location captured with signer consent
      </motion.div>

      <motion.div
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ repeat: Infinity, duration: 4.1, ease: "easeInOut", delay: 0.8 }}
        className="absolute -bottom-4 left-6 flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#0F172A] px-4 py-2 text-[11px] font-bold text-white shadow-[0_16px_32px_rgba(15,23,42,0.3)]"
        style={{ transform: "translateZ(72px)" }}
      >
        <ShieldCheck size={13} className="text-sky-400" /> SHA-256 Sealed
      </motion.div>
    </div>
  );
}

function WorkflowExplodedScene({ reduce }: { reduce: boolean }) {
  const steps = [
    { num: "01", title: "Upload PDF", sub: "Drag & assign fields", icon: Upload, tone: "bg-blue-50 text-blue-600", z: 18 },
    { num: "02", title: "SMS, Email & WhatsApp", sub: "Instant browser link", icon: MessageCircle, tone: "bg-emerald-50 text-emerald-600", z: 36 },
    { num: "03", title: "Selfie & GPS Verify", sub: "Optional consent proof", icon: Camera, tone: "bg-sky-50 text-sky-600", z: 54 },
    { num: "04", title: "Sealed SHA-256 PDF", sub: "QR audit certificate", icon: ShieldCheck, tone: "bg-[#2563EB] text-white", z: 72 },
  ];

  return (
    <div className="relative w-full max-w-[390px] space-y-3" style={{ transformStyle: "preserve-3d" }}>
      {/* Animated vertical glowing connector beam */}
      <div className="pointer-events-none absolute left-[34px] top-6 bottom-6 w-[3px] overflow-hidden rounded-full bg-blue-100">
        {!reduce && (
          <motion.div
            animate={{ y: ["-100%", "260%"] }}
            transition={{ repeat: Infinity, duration: 2.8, ease: "linear" }}
            className="h-1/3 w-full bg-gradient-to-b from-transparent via-[#2563EB] to-transparent"
          />
        )}
      </div>

      {steps.map((s, idx) => {
        const Icon = s.icon;
        return (
          <motion.div
            key={s.num}
            initial={reduce ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.45 }}
            className="relative flex items-center gap-3.5 rounded-2xl border border-blue-200/90 bg-white px-4 py-3 shadow-[0_14px_32px_rgba(37,99,235,0.14)]"
            style={{ transform: `translateZ(${s.z}px)` }}
          >
            <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl shadow-sm ${s.tone}`}>
              <Icon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[9px] font-bold uppercase tracking-wider text-blue-500">
                Step {s.num}
              </div>
              <div className="truncate text-sm font-extrabold text-slate-900">{s.title}</div>
              <div className="text-[11px] text-slate-500">{s.sub}</div>
            </div>
            <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
          </motion.div>
        );
      })}
    </div>
  );
}

function PricingScene({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative h-[250px] w-full max-w-[390px]" style={{ transformStyle: "preserve-3d" }}>
      {/* Back left card: Business */}
      <motion.div
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ repeat: Infinity, duration: 4.8, ease: "easeInOut" }}
        className="absolute right-0 top-0 w-[235px] rounded-2xl border border-white/80 bg-gradient-to-br from-[#F1F6FF] to-[#DBEAFE] px-4 py-3.5 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.14),0_8px_20px_-6px_rgba(37,99,235,0.12)]"
        style={{ transform: "translate3d(14px, -6px, -40px) rotate(6deg)" }}
      >
        <div className="flex items-center justify-between text-[11px] font-bold text-blue-700">
          <span>BUSINESS</span>
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px]">₹1,499/mo</span>
        </div>
        <div className="mt-2 text-xs font-medium text-slate-600">500 docs · Up to 10 users</div>
      </motion.div>

      {/* Mid left card: Personal */}
      <motion.div
        animate={reduce ? undefined : { y: [0, 4, 0] }}
        transition={{ repeat: Infinity, duration: 5.2, ease: "easeInOut", delay: 0.3 }}
        className="absolute left-0 top-8 w-[225px] rounded-2xl border border-white/80 bg-gradient-to-br from-white to-[#F3F7FF] px-4 py-3.5 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.14),0_8px_20px_-6px_rgba(37,99,235,0.10)]"
        style={{ transform: "translate3d(-16px, 4px, -12px) rotate(-6deg)" }}
      >
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
          <span>PERSONAL</span>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] text-blue-700">10 total</span>
        </div>
        <div className="mt-2 text-xs font-medium text-slate-500">Free · 2 signers / doc</div>
      </motion.div>

      {/* Front center hero card: Standard Plan */}
      <div
        className="absolute left-1/2 top-[76px] w-[308px] -translate-x-1/2 rounded-3xl border-2 border-[#2563EB] bg-white p-5 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.18),0_12px_30px_-6px_rgba(37,99,235,0.28)]"
        style={{ transform: "translate3d(-50%, 0, 48px)" }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
            <CreditCard size={17} className="text-[#2563EB]" />
            Standard Plan
          </span>
          <span className="rounded-full bg-[#2563EB] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white shadow-sm">
            MOST POPULAR
          </span>
        </div>
        <div className="mt-3.5 flex items-baseline gap-1.5">
          <span className="text-4xl font-bold tracking-tight text-slate-900">₹499</span>
          <span className="text-sm font-medium text-slate-500">/ mo</span>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} /> 100 docs / month
          </span>
          <span>Unlimited*</span>
        </div>
      </div>
    </div>
  );
}

function FeaturesExplodedScene() {
  const layers = [
    { label: "Document Layer", sub: "PDF, DOCX & Templates", icon: FileText, bg: "bg-white border-slate-200", z: 10, bottom: 0 },
    { label: "Signature Layer", sub: "Multi-party field routing", icon: FileSignature, bg: "bg-[#F5F9FF] border-blue-200", z: 30, bottom: 48 },
    { label: "Selfie & GPS Proof", sub: "Optional consent evidence", icon: Camera, bg: "bg-sky-50 border-sky-200", z: 50, bottom: 96 },
    { label: "SHA-256 Audit Seal", sub: "Tamper-evident hash & QR", icon: ShieldCheck, bg: "bg-[#2563EB] border-[#1D4ED8] text-white", z: 72, bottom: 144, dark: true },
  ];
  return (
    <div className="relative h-[250px] w-[330px]" style={{ transformStyle: "preserve-3d" }}>
      {layers.map((l) => {
        const Icon = l.icon;
        return (
          <div
            key={l.label}
            style={{ transform: `translateZ(${l.z}px)`, bottom: l.bottom }}
            className={`absolute inset-x-0 flex items-center gap-3.5 rounded-2xl border border-white/80 px-4 py-3.5 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.14),0_8px_20px_-6px_rgba(37,99,235,0.12)] ${l.bg}`}
          >
            <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${l.dark ? "bg-white/20 text-white" : "bg-blue-100 text-blue-600"}`}>
              <Icon size={18} />
            </div>
            <div>
              <div className={`text-sm font-extrabold ${l.dark ? "text-white" : "text-slate-900"}`}>{l.label}</div>
              <div className={`text-[11px] ${l.dark ? "text-blue-100" : "text-slate-500"}`}>{l.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EditorLayeredScene() {
  return (
    <div className="relative h-[290px] w-[330px]" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="h-full rounded-3xl border border-white/80 bg-white p-6 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.16),0_8px_20px_-6px_rgba(37,99,235,0.14)]"
        style={{ transform: "translateZ(18px)" }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-900">
            <Layers size={15} className="text-[#2563EB]" /> Agreement.pdf
          </span>
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
            Page 1 / 2
          </span>
        </div>
        <div className="mt-5 space-y-2.5">
          <div className="h-2.5 w-4/5 rounded-full bg-slate-100" />
          <div className="h-2.5 w-full rounded-full bg-slate-100" />
          <div className="h-2.5 w-3/4 rounded-full bg-slate-100" />
        </div>
        <div className="mt-7 rounded-2xl border-2 border-dashed border-[#2563EB] bg-blue-50/80 px-4 py-3 text-sm font-bold text-blue-700">
          ✎ Signature Field
        </div>
      </div>

      <div className="absolute -right-7 top-10 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-blue-700 shadow-xl" style={{ transform: "translateZ(68px)" }}>
        + Date Stamp
      </div>
      <div className="absolute -left-7 top-28 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-xl" style={{ transform: "translateZ(56px)" }}>
        + Initials
      </div>
      <div className="absolute -left-5 bottom-8 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[11px] font-bold text-emerald-700 shadow-xl" style={{ transform: "translateZ(76px)" }}>
        <span className="inline-flex items-center gap-1.5"><Camera size={12} /> Selfie Box</span>
      </div>
    </div>
  );
}

function MobileSigningScene() {
  return (
    <div className="relative flex justify-center" style={{ transformStyle: "preserve-3d" }}>
      <div
        className="w-[215px] rounded-[34px] border-[7px] border-slate-900 bg-white p-3.5 shadow-[0_34px_72px_rgba(15,23,42,0.3)]"
        style={{ transform: "translateZ(26px)" }}
      >
        <div className="mx-auto mb-3 h-3 w-16 rounded-full bg-slate-900" />
        <div className="rounded-2xl border border-slate-100 bg-[#F8FAFF] p-3.5">
          <div className="text-[9px] font-bold tracking-wider text-blue-600">STANDARD SIGN</div>
          <div className="mt-1 text-sm font-extrabold text-slate-900">Service Approval</div>
          <div className="mt-2.5 space-y-1.5">
            <div className="h-1.5 w-full rounded bg-slate-200" />
            <div className="h-1.5 w-4/5 rounded bg-slate-200" />
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-blue-400 bg-blue-50 p-2.5 text-center font-serif text-lg italic text-blue-700">
            Priya Mehta
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-[#2563EB] py-2.5 text-center text-xs font-bold text-white shadow-sm">
          Sign &amp; Complete
        </div>
      </div>

      <div
        className="absolute -right-8 bottom-12 rounded-full border border-emerald-200 bg-white px-4 py-2 shadow-xl"
        style={{ transform: "translateZ(72px)" }}
      >
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
          <CheckCircle2 size={14} /> Verified &amp; Signed
        </div>
      </div>
    </div>
  );
}

function SecurityOrbScene({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative flex h-[280px] w-[340px] items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
      <motion.div
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
        className="pointer-events-none absolute h-[240px] w-[240px] rounded-full border-2 border-dashed border-blue-300"
      />
      <div
        className="relative z-10 w-[305px] rounded-3xl border border-white/80 bg-white p-6 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.16),0_8px_20px_-6px_rgba(37,99,235,0.16)]"
        style={{ transform: "translateZ(42px)" }}
      >
        <div className="flex items-center gap-3.5">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-lg">
            <ShieldCheck size={28} />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">SHA-256 Tamper Seal</div>
            <div className="font-mono text-[11px] text-slate-500">9f4c...a821 • Verified</div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs font-bold">
          <div className="flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2.5 text-blue-700">
            <Lock size={14} /> PIN Protected
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-emerald-700">
            <QrCode size={14} /> QR Verified
          </div>
        </div>
      </div>
    </div>
  );
}

function TeamsPacketScene({ label }: { label?: string }) {
  const title = label || "Offer Letter & Onboarding Packet";
  const signers = [
    { step: "1", name: "HR Manager", role: "Sent & Approved", done: true, color: "bg-[#2563EB] text-white" },
    { step: "2", name: "Candidate", role: "Signed in Browser", done: true, color: "bg-emerald-600 text-white" },
    { step: "3", name: "Director", role: "Final Seal Ready", done: false, color: "bg-slate-200 text-slate-700" },
  ];
  return (
    <div className="relative h-[285px] w-[340px]" style={{ transformStyle: "preserve-3d" }}>
      <div className="absolute inset-0 -translate-x-3 -translate-y-2 rounded-3xl border border-blue-200 bg-[#EFF6FF]" style={{ transform: "translateZ(-22px) rotate(-3deg)" }} />
      <div className="relative rounded-3xl border border-white/80 bg-white p-6 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.16),0_8px_20px_-6px_rgba(37,99,235,0.14)]" style={{ transform: "translateZ(26px)" }}>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Multi-Signer Packet</span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">1 → 2 → 3</span>
        </div>
        <h3 className="mt-3 text-base font-extrabold text-slate-900 line-clamp-1">{title}</h3>
        <div className="mt-3.5 space-y-2.5">
          {signers.map((s) => (
            <div key={s.step} className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F8FAFF] px-3.5 py-2">
              <div className="flex items-center gap-3">
                <span className={`grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ${s.color}`}>{s.step}</span>
                <div>
                  <div className="text-xs font-bold text-slate-900">{s.name}</div>
                  <div className="text-[10px] text-slate-500">{s.role}</div>
                </div>
              </div>
              {s.done && <CheckCircle2 size={15} className="text-emerald-600" />}
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-3 right-3 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-emerald-700 shadow-lg" style={{ transform: "translateZ(68px)" }}>
        <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} /> Completed Packet</span>
      </div>
    </div>
  );
}

function IntegrationsOrbitalScene({ reduce }: { reduce: boolean }) {
  const channels = [
    {
      name: "WhatsApp Business",
      status: "Live",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: MessageCircle,
      iconClass: "bg-emerald-500 text-white",
      pos: "left-0 top-2",
      z: 52,
    },
    {
      name: "Email SMTP",
      status: "Live",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: Mail,
      iconClass: "bg-[#2563EB] text-white",
      pos: "right-0 top-8",
      z: 64,
    },
    {
      name: "SMS Gateway",
      status: "Live",
      statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: Smartphone,
      iconClass: "bg-sky-500 text-white",
      pos: "left-2 bottom-2",
      z: 58,
    },
    {
      name: "Webhooks / API",
      status: "Roadmap",
      statusClass: "bg-slate-100 text-slate-600 border-slate-200",
      icon: Webhook,
      iconClass: "bg-slate-700 text-white",
      pos: "right-2 bottom-0",
      z: 44,
    },
  ];
  return (
    <div
      className="relative flex h-[290px] w-full max-w-[430px] items-center justify-center"
      style={{ transformStyle: "preserve-3d", transform: "rotateX(10deg) rotateY(-8deg)" }}
    >
      {/* Animated SVG light-pulse arcs radiating from core */}
      <svg
        viewBox="0 0 430 290"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orbPulseBlue" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <motion.path
          d="M215 145 Q130 95 76 42"
          fill="none"
          stroke="url(#orbPulseBlue)"
          strokeWidth="2.2"
          strokeDasharray="6 6"
          initial={reduce ? undefined : { strokeDashoffset: 0 }}
          animate={reduce ? undefined : { strokeDashoffset: -48 }}
          transition={{ repeat: Infinity, duration: 2.8, ease: "linear" }}
        />
        <motion.path
          d="M215 145 Q295 100 350 56"
          fill="none"
          stroke="url(#orbPulseBlue)"
          strokeWidth="2.2"
          strokeDasharray="6 6"
          initial={reduce ? undefined : { strokeDashoffset: 0 }}
          animate={reduce ? undefined : { strokeDashoffset: -48 }}
          transition={{ repeat: Infinity, duration: 3.1, ease: "linear" }}
        />
        <motion.path
          d="M215 145 Q135 205 84 248"
          fill="none"
          stroke="url(#orbPulseBlue)"
          strokeWidth="2.2"
          strokeDasharray="6 6"
          initial={reduce ? undefined : { strokeDashoffset: 0 }}
          animate={reduce ? undefined : { strokeDashoffset: -48 }}
          transition={{ repeat: Infinity, duration: 3.4, ease: "linear" }}
        />
        <motion.path
          d="M215 145 Q300 205 348 250"
          fill="none"
          stroke="url(#orbPulseBlue)"
          strokeWidth="2.2"
          strokeDasharray="6 6"
          initial={reduce ? undefined : { strokeDashoffset: 0 }}
          animate={reduce ? undefined : { strokeDashoffset: -48 }}
          transition={{ repeat: Infinity, duration: 3.7, ease: "linear" }}
        />
      </svg>

      {/* Soft orbital halo */}
      <div
        className="pointer-events-none absolute h-[210px] w-[210px] rounded-full border border-blue-200/70 bg-blue-500/5"
        style={{ transform: "translateZ(-10px)" }}
      />

      {/* Glowing metallic royal-blue core emblem */}
      <div
        className="relative z-10 grid h-20 w-20 place-items-center rounded-3xl border border-white/60 bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] text-white shadow-[0_25px_50px_-12px_rgba(37,99,235,0.48),inset_0_2px_6px_rgba(255,255,255,0.45)]"
        style={{ transform: "translateZ(36px)" }}
      >
        <Sparkles size={30} />
      </div>

      {/* 4 Staggered Z-depth glass channel cards */}
      {channels.map((ch, idx) => {
        const Icon = ch.icon;
        return (
          <motion.div
            key={ch.name}
            animate={reduce ? undefined : { y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
            transition={{ repeat: Infinity, duration: 4.2 + idx * 0.4, ease: "easeInOut" }}
            className={`absolute ${ch.pos} flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/95 px-3.5 py-2.5 backdrop-blur-md shadow-[0_25px_50px_-12px_rgba(15,23,42,0.14),0_8px_20px_-6px_rgba(37,99,235,0.12)]`}
            style={{ transform: `translateZ(${ch.z}px)` }}
          >
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl shadow-sm ${ch.iconClass}`}>
              <Icon size={15} />
            </span>
            <div className="min-w-0">
              <div className="whitespace-nowrap text-xs font-bold text-slate-900">{ch.name}</div>
              <span className={`mt-0.5 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold leading-none ${ch.statusClass}`}>
                {ch.status}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function EmblemStageScene() {
  return (
    <div className="w-[310px] rounded-3xl border border-white/80 bg-white p-8 text-center shadow-[0_25px_50px_-12px_rgba(15,23,42,0.16),0_8px_20px_-6px_rgba(37,99,235,0.14)]" style={{ transform: "translateZ(34px)" }}>
      <div className="mx-auto flex justify-center">
        <BrandLogoMark size={64} className="drop-shadow-[0_12px_24px_rgba(37,99,235,0.3)]" />
      </div>
      <div className="mt-4 font-display text-xl font-bold tracking-[-0.015em] text-[#0F172A]">
        Standard <span className="font-semibold text-[#2563EB]">eSignature</span>
      </div>
      <p className="mt-1.5 text-sm text-slate-500">Trusted agreements, built for speed.</p>
      <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={14} /> 10 Free Documents Included
      </div>
    </div>
  );
}
