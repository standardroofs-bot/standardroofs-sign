import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Standard eSignature mark (inline vector SVG — zero stale PNG cache):
 * Features the figure-8 / infinity-style cursive "S" (compact rounded top-right
 * loop, flowing diagonal stem, wide horizontal-oval lower loop) leading into the
 * signature flourish, curved underline, and dark-navy + silver fountain-pen nib.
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
        viewBox="0 0 116 116"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="116" height="116" rx="28" fill="#2563EB" />
        <g transform="translate(0, 24)">
          <path
            d="M40 16C43 9 32 8 27 14C22 20 27 28 33 34C40 42 40 53 29 56C17 59 9 50 13 41C17 32 30 33 41 37C47 39 51 41 55 37C58 34 61 36 65 39C69 42 75 39 81 36"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          <path
            d="M45 50C59 45 73 43 86 46"
            stroke="#BFDBFE"
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          <g transform="translate(81 36) rotate(-52)">
            <path d="M0 0L8 -5.8L17 -3.2L10 4.2L0 0Z" fill="#FFFFFF" />
            <path d="M0 0L10 4.2L17 -3.2L10.6 -0.3L0 0Z" fill="#DBEAFE" opacity="0.95" />
            <line x1="1.5" y1="-0.4" x2="8.2" y2="-2.6" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="9" cy="-2.9" r="1.2" fill="#2563EB" />
            <path d="M17 -3.2L30 -6.5L26 2.8L10 4.2Z" fill="#FFFFFF" />
          </g>
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#60A5FA" : "#2563EB";
  const underline = isInverse ? "#93C5FD" : "#1D4ED8";
  const nibDark = isInverse ? "#FFFFFF" : "#0F172A";
  const nibSilver = isInverse ? "#CBD5E1" : "#94A3B8";
  const nibSlit = isInverse ? "#0F172A" : "#E2E8F0";
  const markWidth = Math.round(size * (116 / 68));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="0 0 116 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: markWidth, height: size, display: "block", flexShrink: 0 }}
    >
      {/* Figure-8 / infinity-style cursive "S": compact rounded top-right loop, diagonal stem, wide sweeping lower oval loop -> signature tail */}
      <path
        d="M40 16C43 9 32 8 27 14C22 20 27 28 33 34C40 42 40 53 29 56C17 59 9 50 13 41C17 32 30 33 41 37C47 39 51 41 55 37C58 34 61 36 65 39C69 42 75 39 81 36"
        stroke={primary}
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Smooth curved signature underline */}
      <path
        d="M45 50C59 45 73 43 86 46"
        stroke={underline}
        strokeWidth="2.9"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Dark-navy & silver fountain-pen nib poised cleanly at the finishing tip */}
      <g transform="translate(81 36) rotate(-52)">
        <path d="M0 0L8 -5.8L17 -3.2L10 4.2L0 0Z" fill={nibDark} />
        <path d="M0 0L10 4.2L17 -3.2L10.6 -0.3L0 0Z" fill={nibSilver} opacity="0.9" />
        <line x1="1.5" y1="-0.4" x2="8.2" y2="-2.6" stroke={nibSlit} strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="9" cy="-2.9" r="1.2" fill={nibDark} />
        <path d="M17 -3.2L30 -6.5L26 2.8L10 4.2Z" fill={nibDark} />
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
