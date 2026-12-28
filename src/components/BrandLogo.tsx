import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Standard eSignature mark:
 * A flowing royal-blue (#2563EB) calligraphic "S" monogram that trails
 * seamlessly into a handwritten flourish/underline, with a sleek dark-navy
 * (#0F172A) & silver fountain-pen nib poised right at the finishing tip.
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
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="64" height="64" rx="15" fill="#2563EB" />
        {/* White calligraphic S -> smooth lower loop -> trailing flourish */}
        <path
          d="M31 15C24 12 16 15 15 22C14 28 21 30 27 33C33 36 37 40 33 46C29 52 19 52 14 47C11 44 12 40 16 40C21 40 28 45 36 47C41 48 45 47 48 44"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
          className={animated ? "se-sig-main" : undefined}
        />
        {/* Trailing ink taper */}
        <path
          d="M44 46.5L49 43.5"
          stroke="#BFDBFE"
          strokeWidth="2.8"
          strokeLinecap="round"
          pathLength={100}
          className={animated ? "se-sig-tail" : undefined}
        />
        {/* Poised fountain-pen nib right at the tip */}
        <g transform="translate(48.5 43.5) rotate(-42)">
          <path d="M0 0L6.5 -4.6L13 -2.2L7.4 3.4L0 0Z" fill="#FFFFFF" />
          <path d="M6.5 -4.6L13 -2.2L7.4 3.4L5 0.6Z" fill="#DBEAFE" />
          <line x1="1.2" y1="-0.4" x2="6.2" y2="-2.2" stroke="#2563EB" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="6.8" cy="-2.4" r="1.1" fill="#2563EB" />
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#60A5FA" : "#2563EB";
  const flourish = isInverse ? "#93C5FD" : "#1D4ED8";
  const nibDark = isInverse ? "#FFFFFF" : "#0F172A";
  const nibSteel = isInverse ? "#CBD5E1" : "#64748B";
  const nibSlit = isInverse ? "#0F172A" : "#E2E8F0";
  const inkDot = isInverse ? "#93C5FD" : "#2563EB";
  const markWidth = Math.round(size * (110 / 64));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="0 0 110 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: markWidth, height: size, display: "block", flexShrink: 0 }}
    >
      {/* Sweeping royal-blue calligraphic "S" with smooth lower loop */}
      <path
        d="M36 14C29 9 18 12 16 21C14 29 22 32 30 35C38 38 43 43 38 50C33 56 20 56 14 50C10 46 12 41 18 42C25 43 32 49 44 50C57 51 71 48 84 42"
        stroke={primary}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Delicate trailing flourish flowing right into the pen nib tip */}
      <path
        d="M66 47.5C73 45.8 79.5 43.8 86 40.8"
        stroke={flourish}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Tiny ink bead right where the nib finishes the stroke */}
      <circle
        cx="86"
        cy="40.8"
        r="1.9"
        fill={inkDot}
        className={animated ? "se-sig-dot" : undefined}
      />
      {/* Sleek dark-navy & steel-blue fountain-pen nib poised at the tip */}
      <g transform="translate(86 40.8) rotate(-42)">
        {/* Nib body (left/upper dark navy bevel) */}
        <path
          d="M0 0L8.8 -6.4L18 -3.4L10.6 4.4L0 0Z"
          fill={nibDark}
        />
        {/* Steel/silver right bevel facet */}
        <path
          d="M0 0L10.6 4.4L18 -3.4L11.4 -0.4L0 0Z"
          fill={nibSteel}
          opacity="0.85"
        />
        {/* Center slit */}
        <line
          x1="1.6"
          y1="-0.5"
          x2="8.8"
          y2="-2.9"
          stroke={nibSlit}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Breather hole */}
        <circle cx="9.6" cy="-3.2" r="1.3" fill={inkDot} />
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
      className="se-logo-root inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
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
