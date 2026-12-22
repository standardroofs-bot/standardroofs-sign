"use client";

import dynamic from "next/dynamic";
import { ShieldCheck, Layers, CreditCard, GitBranch, Globe, Share2, FileCheck2 } from "lucide-react";
import type { SceneVariant } from "./subpage-3d-canvas";

const Subpage3DCanvas = dynamic(() => import("./subpage-3d-canvas"), {
  ssr: false,
  loading: () => null,
});

const FALLBACK_META: Record<SceneVariant, { icon: typeof ShieldCheck; label: string }> = {
  pricing: { icon: CreditCard, label: "Flexible Credit Tiers" },
  workflow: { icon: GitBranch, label: "4-Step Pipeline" },
  features: { icon: Layers, label: "Layered PDF Engine" },
  security: { icon: ShieldCheck, label: "SHA-256 Cryptographic Seal" },
  industry: { icon: FileCheck2, label: "Verified Agreement" },
  integrations: { icon: Share2, label: "Connected Channels" },
  emblem: { icon: Globe, label: "Standard eSignature" },
};

export function Subpage3DHero({ variant = "emblem" }: { variant?: SceneVariant }) {
  const meta = FALLBACK_META[variant];
  const Icon = meta.icon;

  return (
    <div
      className="relative flex h-[220px] w-full max-w-[340px] items-center justify-center justify-self-end rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-[#F3F7FF] to-[#E8F1FF] shadow-[0_20px_50px_rgba(37,99,235,0.12)] sm:h-[250px]"
      aria-label={meta.label}
    >
      {/* Always-visible graceful CSS fallback underneath WebGL canvas */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-20">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-blue-100 text-blue-600">
          <Icon size={30} />
        </div>
        <span className="text-[11px] font-semibold tracking-wide text-blue-700">{meta.label}</span>
      </div>
      <div className="relative z-10 h-full w-full">
        <Subpage3DCanvas variant={variant} />
      </div>
    </div>
  );
}
