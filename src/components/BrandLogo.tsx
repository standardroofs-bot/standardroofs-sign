import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Approved Standard eSignature cursive "S" + actively signing fountain pen:
 * - Unchanged approved "S" loop (zero left/top/bottom clipping)
 * - Nib tip touches the EXACT end point (73, 51) of the continuous ink trail
 * - Subtle curved royal-blue signature flourish sweeps underneath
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
        <rect width="124" height="124" rx="30" fill="#2563EB" />
        <g transform="translate(6, 26)">
          <path
            d={SKETCH_S_PATH}
            stroke="#FFFFFF"
            strokeWidth="4.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          {/* Continuous ink trail ending right under the pen nib tip (73, 51) */}
          <path
            d="M57 57Q66 57 73 51"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          {/* Subtle curved flourish underneath */}
          <path
            d="M44 61Q61 57 78 58"
            stroke="#BFDBFE"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <g transform="translate(73 51) rotate(-48)">
            <path d="M0 0L12 -4.4L16 -2.5L16 2.5L12 4.4Z" fill="#FFFFFF" />
            <line x1="1.2" y1="0" x2="9.8" y2="0" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="10.5" cy="0" r="1.15" fill="#2563EB" />
            <rect x="16.4" y="-3" width="2.5" height="6" rx="1" fill="#BFDBFE" />
            <path d="M19.4 -3.3L42 -1.9C43.4 -1.8 44.2 -1 44.2 0C44.2 1 43.4 1.8 42 1.9L19.4 3.3Z" fill="#FFFFFF" />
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
  const markWidth = Math.round(size * (124 / 76));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="0 0 124 76"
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
      {/* Approved exact cursive S — untouched, zero clipping */}
      <path
        d={SKETCH_S_PATH}
        stroke={primary}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Continuous exit stroke meeting the pen nib tip directly at (73, 51) */}
      <path
        d="M57 57Q66 57 73 51"
        stroke={primary}
        strokeWidth="3.3"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Subtle curved signature flourish sweeping underneath */}
      <path
        d="M44 61Q61 57 78 58"
        stroke={flourish}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Sleek tapered fountain pen nib touching (73, 51) directly */}
      <g transform="translate(73 51) rotate(-48)">
        <path d="M0 0L12 -4.4L16 -2.5L16 0Z" fill={nibLight} />
        <path d="M0 0L16 0L16 2.5L12 4.4Z" fill={nibShade} />
        <path d="M0 0L12 -4.4L16 -2.5L16 2.5L12 4.4Z" stroke={barrel} strokeWidth="0.9" strokeLinejoin="round" />
        <line x1="1.2" y1="0" x2="9.8" y2="0" stroke={slit} strokeWidth="1.15" strokeLinecap="round" />
        <circle cx="10.5" cy="0" r="1.15" fill={barrel} />
        <rect x="16.4" y="-3" width="2.5" height="6" rx="1" fill={collar} />
        <path
          d="M19.4 -3.3L42 -1.9C43.4 -1.8 44.2 -1 44.2 0C44.2 1 43.4 1.8 42 1.9L19.4 3.3Z"
          fill={barrel}
        />
        <line x1="21" y1="-1.4" x2="39.5" y2="-0.6" stroke={nibLight} strokeWidth="0.75" strokeLinecap="round" opacity="0.55" />
        <line x1="30.5" y1="-4.5" x2="40.5" y2="-3.8" stroke={collar} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="40.9" cy="-3" r="1" fill={collar} />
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
