import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Standard eSignature mark:
 * Generously padded figure-8 cursive "S" signature loop (zero left/top/bottom/right
 * clipping at any size) with a luxury dark-navy & silver fountain pen actively
 * signing the finishing ink stroke.
 */
export function BrandLogoMark({
  className = "",
  size = 38,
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
        viewBox="0 0 136 136"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="136" height="136" rx="32" fill="#2563EB" />
        <g transform="translate(8, 30)">
          {/* Full unclipped figure-8 cursive S (shifted safely right from left edge) */}
          <path
            d="M46 18C49 11 38 9 33 16C28 22 33 30 39 36C46 44 46 55 35 58C23 61 14 52 19 43C23 34 36 35 47 39C53 41 57 43 61 39C64 36 67 38 71 41C75 44 81 41 87 38"
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          {/* Smooth curved signature underline */}
          <path
            d="M50 53C64 47 79 45 92 48"
            stroke="#BFDBFE"
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          {/* Active signing ink dot right under the nib tip */}
          <circle cx="87" cy="38" r="2.2" fill="#DBEAFE" />
          {/* Fountain pen poised at writing angle actively signing the stroke */}
          <g transform="translate(87 38) rotate(-42)">
            {/* Sharp silver-white nib */}
            <path d="M0 0L11 -6.2L18 -2.8L12.5 5.2L0 0Z" fill="#FFFFFF" />
            <path d="M0 0L12.5 5.2L18 -2.8L12 -0.2L0 0Z" fill="#DBEAFE" />
            {/* Center slit & breather hole */}
            <line x1="1.6" y1="-0.3" x2="9.5" y2="-2.2" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="10.4" cy="-2.4" r="1.2" fill="#2563EB" />
            {/* Collar ring */}
            <rect x="17.2" y="-4.6" width="2.8" height="9" rx="1" fill="#BFDBFE" transform="rotate(6 18 0)" />
            {/* Pen barrel */}
            <path d="M20.5 -4.2L34 -7L30.5 3.8L19.5 4.4Z" fill="#FFFFFF" />
          </g>
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#60A5FA" : "#2563EB";
  const underline = isInverse ? "#93C5FD" : "#1D4ED8";
  const nibDark = isInverse ? "#FFFFFF" : "#0F172A";
  const nibSilver = isInverse ? "#E2E8F0" : "#CBD5E1";
  const nibCollar = isInverse ? "#93C5FD" : "#64748B";
  const nibSlit = isInverse ? "#0F172A" : "#334155";
  const markWidth = Math.round(size * (136 / 74));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="0 0 136 74"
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
      {/* Full unclipped figure-8 cursive "S" (+14px clear left padding, never cut off) */}
      <path
        d="M46 18C49 11 38 9 33 16C28 22 33 30 39 36C46 44 46 55 35 58C23 61 14 52 19 43C23 34 36 35 47 39C53 41 57 43 61 39C64 36 67 38 71 41C75 44 81 41 87 38"
        stroke={primary}
        strokeWidth="3.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Smooth curved signature underline */}
      <path
        d="M50 53C64 47 79 45 92 48"
        stroke={underline}
        strokeWidth="2.9"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Fresh ink bead right where the nib tip finishes the signature stroke */}
      <circle
        cx="87"
        cy="38"
        r="2"
        fill={primary}
        className={animated ? "se-sig-dot" : undefined}
      />
      {/* Luxury dark-navy & silver fountain pen actively signing the stroke */}
      <g transform="translate(87 38) rotate(-42)">
        {/* Two-tone silver & steel nib */}
        <path d="M0 0L11 -6.2L18 -2.8L12.5 5.2L0 0Z" fill={nibSilver} />
        <path d="M0 0L12.5 5.2L18 -2.8L12 -0.2L0 0Z" fill={nibCollar} opacity="0.55" />
        {/* Crisp nib outline */}
        <path d="M0 0L11 -6.2L18 -2.8L12.5 5.2Z" stroke={nibDark} strokeWidth="0.9" strokeLinejoin="round" />
        {/* Center ink slit & breather hole */}
        <line x1="1.6" y1="-0.3" x2="9.5" y2="-2.2" stroke={nibSlit} strokeWidth="1.15" strokeLinecap="round" />
        <circle cx="10.4" cy="-2.4" r="1.2" fill={nibDark} />
        {/* Silver collar ring */}
        <rect x="17.2" y="-4.6" width="2.8" height="9" rx="1" fill={nibCollar} transform="rotate(6 18 0)" />
        {/* Sleek dark-navy fountain-pen barrel */}
        <path d="M20.5 -4.2L35 -7.2L31.2 4L19.5 4.4Z" fill={nibDark} />
        {/* Subtle highlight along the top barrel edge */}
        <line x1="21.5" y1="-2.4" x2="33.2" y2="-4.8" stroke={nibSilver} strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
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
  size = 38,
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
