import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Exact 1:1 vector trace of the Standard eSignature hand-drawn sketch:
 * - Unchanged approved "S" loop (zero left/top/bottom clipping)
 * - Graceful rightward ink flourish extending cleanly outside the S curve
 * - Sleek, unmistakable dark-navy & silver fountain pen actively signing the tip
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
        viewBox="0 0 132 132"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="132" height="132" rx="32" fill="#2563EB" />
        <g transform="translate(4, 30)">
          <path
            d={SKETCH_S_PATH}
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          {/* Graceful ink tail extending clear of the S loop to the signing nib */}
          <path
            d="M57 57C67 56 76 52 86 48"
            stroke="#BFDBFE"
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          <circle cx="86" cy="48" r="2.2" fill="#FFFFFF" />
          {/* Sleek fountain pen clearly poised outside the S, actively signing */}
          <g transform="translate(86 48) rotate(-46)">
            <path d="M0 0L12 -5.8L19.5 -2.2L13 5.2L0 0Z" fill="#FFFFFF" />
            <path d="M0 0L13 5.2L19.5 -2.2L12.5 -0.2L0 0Z" fill="#DBEAFE" />
            <line x1="1.6" y1="-0.3" x2="10.2" y2="-1.9" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="11.2" cy="-2.1" r="1.2" fill="#2563EB" />
            <rect x="18.6" y="-4.1" width="2.8" height="8.2" rx="1" fill="#BFDBFE" transform="rotate(6 20 0)" />
            <path d="M22 -3.8L38 -6.6L35 3.4L21.2 4Z" fill="#FFFFFF" />
          </g>
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#60A5FA" : "#2563EB";
  const tail = isInverse ? "#93C5FD" : "#1D4ED8";
  const nibDark = isInverse ? "#FFFFFF" : "#0F172A";
  const nibSilver = isInverse ? "#E2E8F0" : "#CBD5E1";
  const nibCollar = isInverse ? "#93C5FD" : "#64748B";
  const nibSlit = isInverse ? "#0F172A" : "#334155";
  const markWidth = Math.round(size * (128 / 74));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="0 0 128 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{
        width: markWidth,
        height: size,
        display: "block",
        flexShrink: 0,
        overflow: "visible",
      }}
    >
      {/* Approved exact sketch S — untouched, zero clipping */}
      <path
        d={SKETCH_S_PATH}
        stroke={primary}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Clean rightward ink flourish clearing the S loop straight to the nib */}
      <path
        d="M57 57C67 56 76 52 86 48"
        stroke={tail}
        strokeWidth="2.9"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Fresh ink bead right where the pen nib touches down */}
      <circle
        cx="86"
        cy="48"
        r="2"
        fill={primary}
        className={animated ? "se-sig-dot" : undefined}
      />
      {/* Unmistakable dark-navy & silver fountain pen actively signing */}
      <g transform="translate(86 48) rotate(-46)">
        {/* Two-tone sharp metallic nib */}
        <path d="M0 0L12 -5.8L19.5 -2.2L13 5.2L0 0Z" fill={nibSilver} />
        <path d="M0 0L13 5.2L19.5 -2.2L12.5 -0.2L0 0Z" fill={nibCollar} opacity="0.55" />
        <path d="M0 0L12 -5.8L19.5 -2.2L13 5.2Z" stroke={nibDark} strokeWidth="0.9" strokeLinejoin="round" />
        {/* Split ink slit & breather hole */}
        <line x1="1.6" y1="-0.3" x2="10.2" y2="-1.9" stroke={nibSlit} strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="11.2" cy="-2.1" r="1.2" fill={nibDark} />
        {/* Silver collar ring */}
        <rect x="18.6" y="-4.1" width="2.8" height="8.2" rx="1" fill={nibCollar} transform="rotate(6 20 0)" />
        {/* Sleek dark-navy fountain pen barrel with bevel highlight */}
        <path d="M22 -3.8L38 -6.6L35 3.4L21.2 4Z" fill={nibDark} />
        <line x1="23" y1="-2" x2="36.2" y2="-4.3" stroke={nibSilver} strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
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
      className="se-logo-root inline-flex items-center gap-2 whitespace-nowrap shrink-0"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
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
