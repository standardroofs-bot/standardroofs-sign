"use client";

import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

export function UpgradeLockBanner({
  featureName,
  requiredPlanName,
  description,
  compact = false,
}: {
  featureName: string;
  requiredPlanName: string;
  description?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-2xl border border-blue-200 bg-gradient-to-r from-[#F3F7FF] via-white to-[#F3F7FF] shadow-xs sm:flex-row sm:items-center ${
        compact ? "px-4 py-3.5" : "p-5"
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-100 text-[#2563EB]">
          <Lock size={16} />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">{featureName}</h3>
            <span className="rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2563EB]">
              {requiredPlanName}+ Plan
            </span>
          </div>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{description}</p>
          )}
        </div>
      </div>

      <Link
        href="/settings?tab=billing"
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
      >
        Upgrade plan <ArrowRight size={13} />
      </Link>
    </div>
  );
}
