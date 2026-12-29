import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Exact 1:1 vector trace of the Standard eSignature hand-drawn sketch:
 * - Starts bottom-left interior, sweeps diagonally up-right
 * - Compact rounded top-right teardrop loop
 * - Wide sweeping horizontal-oval lower loop (right -> bottom -> far left -> upper arch)
 * - Finishes downward right inside the curve, with the luxury fountain-pen nib
 *   actively signing off to the right so zero loops are covered or clipped.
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
        viewBox="0 0 116 116"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="116" height="116" rx="28" fill="#2563EB" />
        <g transform="translate(8, 22)">
          <path
            d={SKETCH_S_PATH}
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          {/* Short ink stroke reaching the pen nib tip */}
          <path
            d="M57 57C61 56 64 54 67 52"
            stroke="#BFDBFE"
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          {/* Angled fountain pen actively signing from the right side */}
          <g transform="translate(67 52) rotate(-42)">
            <path d="M0 0L10 -5.6L16.5 -2.5L11.5 4.8L0 0Z" fill="#FFFFFF" />
            <path d="M0 0L11.5 4.8L16.5 -2.5L11 -0.1L0 0Z" fill="#DBEAFE" />
            <line x1="1.5" y1="-0.3" x2="8.8" y2="-2" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="9.6" cy="-2.2" r="1.1" fill="#2563EB" />
            <rect x="15.8" y="-4.1" width="2.5" height="8" rx="1" fill="#BFDBFE" transform="rotate(6 17 0)" />
            <path d="M18.8 -3.7L30 -6.2L27 3.4L18 3.9Z" fill="#FFFFFF" />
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
  const markWidth = Math.round(size * (112 / 74));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="0 0 112 74"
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
      {/* Exact traced notebook sketch S — zero left/top/bottom clipping */}
      <path
        d={SKETCH_S_PATH}
        stroke={primary}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Short ink tail meeting the pen nib tip */}
      <path
        d="M57 57C61 56 64 54 67 52"
        stroke={tail}
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Fresh ink bead under nib tip */}
      <circle
        cx="67"
        cy="52"
        r="1.9"
        fill={primary}
        className={animated ? "se-sig-dot" : undefined}
      />
      {/* Sleek dark-navy & silver fountain pen actively signing from the right side */}
      <g transform="translate(67 52) rotate(-42)">
        <path d="M0 0L10 -5.6L16.5 -2.5L11.5 4.8L0 0Z" fill={nibSilver} />
        <path d="M0 0L11.5 4.8L16.5 -2.5L11 -0.1L0 0Z" fill={nibCollar} opacity="0.55" />
        <path d="M0 0L10 -5.6L16.5 -2.5L11.5 4.8Z" stroke={nibDark} strokeWidth="0.9" strokeLinejoin="round" />
        <line x1="1.5" y1="-0.3" x2="8.8" y2="-2" stroke={nibSlit} strokeWidth="1.15" strokeLinecap="round" />
        <circle cx="9.6" cy="-2.2" r="1.1" fill={nibDark} />
        <rect x="15.8" y="-4.1" width="2.5" height="8" rx="1" fill={nibCollar} transform="rotate(6 17 0)" />
        <path d="M18.8 -3.7L30 -6.2L27 3.4L18 3.9Z" fill={nibDark} />
        <line x1="19.8" y1="-2.1" x2="28.5" y2="-4.1" stroke={nibSilver} strokeWidth="0.85" strokeLinecap="round" opacity="0.6" />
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
