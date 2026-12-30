import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Approved Standard eSignature cursive "S" + actively writing fountain pen:
 * - Exact approved blue cursive "S" stroke intact
 * - Continuous royal-blue ink trail connects directly into nib tip (76, 51) — zero gap
 * - Wet-ink contact dot/flare right at (76, 51)
 * - Fountain pen angled at a natural right-hand writing tilt (-38 deg)
 * - Subtle CSS-only signing animation on load & hover (respects prefers-reduced-motion)
 */
const SKETCH_S_PATH =
  "M38 56C46 45 56 34 63 24C69 15 63 8 54 10C45 12 44 22 51 30C59 38 73 44 71 53C68 63 46 66 29 60C13 54 12 39 23 30C34 22 50 26 54 38C57 46 55 54 57 57";

export function BrandLogoMark({
  className = "",
  size = 40,
  variant = "monogram",
  animated = true,
}: BrandLogoMarkProps) {
  const isInverse = variant === "inverse";
  const isEmblem = variant === "emblem";

  if (isEmblem) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 124 124"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="124" height="124" rx="28" fill="#2563EB" />
        <g transform="translate(-4, 26)">
          <path
            d={SKETCH_S_PATH}
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          <path
            d="M57 57C64 56.5 70.5 54.5 76 51"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          <path d="M44 61Q61 57.5 80 58.5" stroke="#BFDBFE" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="76" cy="51" r="2.6" fill="#DBEAFE" opacity="0.7" />
          <circle cx="76" cy="51" r="1.7" fill="#FFFFFF" />
          <g transform="translate(76 51) rotate(-38)">
            <path d="M0 0L14 -5.6L19 -3.2L19 3.2L14 5.6Z" fill="#FFFFFF" />
            <line x1="1.2" y1="0" x2="11.2" y2="0" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="12.2" cy="0" r="1.4" fill="#2563EB" />
            <rect x="19.2" y="-3.8" width="3.2" height="7.6" rx="1" fill="#BFDBFE" />
            <path d="M22.8 -4.4L50 -2.6C51.8 -2.4 52.8 -1.3 52.8 0C52.8 1.3 51.8 2.4 50 2.6L22.8 4.4Z" fill="#FFFFFF" />
            <line x1="36" y1="-5.6" x2="48.5" y2="-4.7" stroke="#DBEAFE" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#60A5FA" : "#2563EB";
  const flourish = isInverse ? "#93C5FD" : "#1D4ED8";
  const barrel = isInverse ? "#FFFFFF" : "#0F172A";
  const nibLight = isInverse ? "#F8FAFC" : "#E2E8F0";
  const nibShade = isInverse ? "#CBD5E1" : "#94A3B8";
  const collar = isInverse ? "#93C5FD" : "#64748B";
  const slit = isInverse ? "#0F172A" : "#1E293B";
  const markWidth = Math.round(size * (114 / 64));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="10 4 114 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{
        width: markWidth,
        height: size,
        display: "block",
        flexShrink: 0,
      }}
    >
      {/* Approved cursive S — untouched */}
      <path
        d={SKETCH_S_PATH}
        stroke={primary}
        strokeWidth="4.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Continuous royal-blue ink trail touching the exact nib tip (76, 51) — zero white gap */}
      <path
        d="M57 57C64 56.5 70.5 54.5 76 51"
        stroke={primary}
        strokeWidth="3.5"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Subtle curved underline flourish sweeping underneath */}
      <path
        d="M44 61Q61 57.5 80 58.5"
        stroke={flourish}
        strokeWidth="2.3"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-underline" : undefined}
      />
      {/* Pen glide wrapper (subtle CSS-only micro-glide on load & hover) */}
      <g className={animated ? "se-pen-glide" : undefined}>
        {/* Wet-ink contact dot & soft flare locked onto exact nib tip (76, 51) */}
        <circle cx="76" cy="51" r="2.8" fill={primary} opacity="0.28" className={animated ? "se-sig-dot" : undefined} />
        <circle cx="76" cy="51" r="1.75" fill={primary} className={animated ? "se-sig-dot" : undefined} />
        {/* Realistic dark-navy & silver fountain pen at natural right-hand writing tilt (-38 deg) */}
        <g transform="translate(76 51) rotate(-38)">
          <path d="M0 0L14 -5.6L19 -3.2L19 0Z" fill={nibLight} />
          <path d="M0 0L19 0L19 3.2L14 5.6Z" fill={nibShade} />
          <path d="M0 0L14 -5.6L19 -3.2L19 3.2L14 5.6Z" stroke={barrel} strokeWidth="1.05" strokeLinejoin="round" />
          <line x1="1.3" y1="0" x2="11.2" y2="0" stroke={slit} strokeWidth="1.35" strokeLinecap="round" />
          <circle cx="12.2" cy="0" r="1.4" fill={barrel} />
          <rect x="19.2" y="-3.8" width="3.2" height="7.6" rx="1" fill={collar} />
          <path
            d="M22.8 -4.4L50 -2.6C51.8 -2.4 52.8 -1.3 52.8 0C52.8 1.3 51.8 2.4 50 2.6L22.8 4.4Z"
            fill={barrel}
          />
          <rect x="33.5" y="-3.7" width="2.2" height="7.4" rx="0.6" fill={nibLight} opacity="0.85" />
          <line x1="24.2" y1="-2" x2="47.5" y2="-0.9" stroke={nibLight} strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />
          <line x1="36.2" y1="-5.6" x2="48.6" y2="-4.7" stroke={collar} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="49" cy="-3.6" r="1.2" fill={collar} />
        </g>
      </g>
    </svg>
  );
}

interface BrandLogoProps {
  size?: number;
  wordmarkClassName?: string;
  showTagline?: boolean;
  tagline?: string;
  lightText?: boolean;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

export function BrandLogo({
  size = 40,
  wordmarkClassName = "text-[19px]",
  showTagline = false,
  tagline = "Workspace Platform",
  lightText = false,
  variant = "monogram",
  animated = true,
}: BrandLogoProps) {
  return (
    <span
      className="se-logo-root inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        width: "auto",
        height: "auto",
        background: "transparent",
        border: "none",
        overflow: "visible",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      <BrandLogoMark size={size} variant={variant} animated={animated} />
      <span
        className="leading-tight whitespace-nowrap shrink-0"
        style={{ display: "inline-block", width: "auto", height: "auto", background: "transparent" }}
      >
        <span
          className={`inline-flex items-baseline gap-1 font-display tracking-[-0.02em] whitespace-nowrap ${wordmarkClassName}`}
          style={{ whiteSpace: "nowrap", letterSpacing: "-0.02em" }}
        >
          <span className={lightText ? "font-semibold text-white" : "font-semibold text-[#0F172A]"}>
            Standard
          </span>
          <span className={lightText ? "font-bold text-blue-300" : "font-bold text-[#2563EB]"}>
            eSignature
          </span>
        </span>
        {showTagline && (
          <span className="block text-[10px] font-medium tracking-wide text-slate-500 whitespace-nowrap">
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
