import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Approved Standard eSignature hand-drawn "S" + sleek classic fountain pen signing it:
 * - Unchanged approved sketch "S" loop (zero left/top/bottom clipping)
 * - Graceful rightward ink flourish extending cleanly outside the S loop
 * - Long, slender, unmistakably recognizable fountain pen silhouette with sharp
 *   two-tone nib, slit & breather hole, silver collar, tapered barrel, and clip.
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
        viewBox="0 0 138 138"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="138" height="138" rx="34" fill="#2563EB" />
        <g transform="translate(6, 33)">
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
            d="M57 57C67 56 76 52 86 48"
            stroke="#BFDBFE"
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          <g transform="translate(86 48) rotate(-52)">
            {/* Sleek tapered white fountain pen */}
            <path d="M0 0L13 -4.5L17 -2.6L17 2.6L13 4.5Z" fill="#FFFFFF" />
            <line x1="1.2" y1="0" x2="10.5" y2="0" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="11.2" cy="0" r="1.2" fill="#2563EB" />
            <rect x="17.5" y="-3.2" width="2.6" height="6.4" rx="1" fill="#BFDBFE" />
            <path d="M20.6 -3.5L47 -2.1C48.5 -2 49.4 -1.1 49.4 0C49.4 1.1 48.5 2 47 2.1L20.6 3.5Z" fill="#FFFFFF" />
            <line x1="34" y1="-4.6" x2="45.5" y2="-3.8" stroke="#DBEAFE" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#60A5FA" : "#2563EB";
  const tail = isInverse ? "#93C5FD" : "#1D4ED8";
  const barrel = isInverse ? "#FFFFFF" : "#0F172A";
  const nibLight = isInverse ? "#F8FAFC" : "#E2E8F0";
  const nibShade = isInverse ? "#CBD5E1" : "#94A3B8";
  const collar = isInverse ? "#93C5FD" : "#64748B";
  const slit = isInverse ? "#0F172A" : "#1E293B";
  const markWidth = Math.round(size * (134 / 74));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="0 0 134 74"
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
      {/* Graceful rightward ink trail leading cleanly out to the pen nib */}
      <path
        d="M57 57C67 56 76 52 86 48"
        stroke={tail}
        strokeWidth="2.9"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Tiny blue ink dot right at the nib tip */}
      <circle
        cx="86"
        cy="48"
        r="1.9"
        fill={primary}
        className={animated ? "se-sig-dot" : undefined}
      />
      {/* Sleek classic fountain pen angled upward-right, unmistakably signing */}
      <g transform="translate(86 48) rotate(-52)">
        {/* Two-tone triangular nib */}
        <path d="M0 0L13 -4.6L17 -2.7L17 0Z" fill={nibLight} />
        <path d="M0 0L17 0L17 2.7L13 4.6Z" fill={nibShade} />
        <path d="M0 0L13 -4.6L17 -2.7L17 2.7L13 4.6Z" stroke={barrel} strokeWidth="0.95" strokeLinejoin="round" />
        {/* Crisp center ink slit & breather hole */}
        <line x1="1.2" y1="0" x2="10.2" y2="0" stroke={slit} strokeWidth="1.15" strokeLinecap="round" />
        <circle cx="11.2" cy="0" r="1.2" fill={barrel} />
        {/* Metallic grip ring / collar */}
        <rect x="17.4" y="-3.3" width="2.6" height="6.6" rx="1" fill={collar} />
        {/* Long slender tapered dark-navy fountain pen barrel with rounded end cap */}
        <path
          d="M20.5 -3.6L47 -2.1C48.6 -2 49.6 -1.1 49.6 0C49.6 1.1 48.6 2 47 2.1L20.5 3.6Z"
          fill={barrel}
        />
        {/* Crisp silver highlight strip along barrel */}
        <line x1="22.5" y1="-1.5" x2="44.5" y2="-0.7" stroke={nibLight} strokeWidth="0.8" strokeLinecap="round" opacity="0.55" />
        {/* Subtle fountain pen pocket clip */}
        <line x1="34.5" y1="-4.9" x2="45.8" y2="-4.1" stroke={collar} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="46.2" cy="-3.2" r="1.05" fill={collar} />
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
