import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Standard eSignature mark:
 * A generous-padded flowing cursive "S" signature stroke that finishes cleanly
 * into a minimal angled fountain-pen nib at the tail — like one continuous
 * pen-signing motion, with zero clipping at any size (24px–64px).
 */
export function BrandLogoMark({
  className = "",
  size = 44,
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
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="120" height="120" rx="28" fill="#2563EB" />
        {/* Flowing cursive S signature stroke */}
        <path
          d="M68 25C58 20 42 25 40 38C38 50 51 54 62 59C73 64 81 71 76 83C71 95 51 98 37 90C28 85 27 77 33 74C39 71 48 76 58 81C67 85 75 87 83 84"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
          className={animated ? "se-sig-main" : undefined}
        />
        {/* Minimal finishing tail sweep */}
        <path
          d="M83 84L90 80"
          stroke="#BFDBFE"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength={100}
          className={animated ? "se-sig-tail" : undefined}
        />
        {/* Minimal fountain-pen nib poised at the finishing tip */}
        <g transform="translate(88 80) rotate(-38)">
          <path
            d="M0 0L11 -8.5L22 -4.5L13 5.5L0 0Z"
            fill="#FFFFFF"
          />
          <line x1="2" y1="-0.8" x2="10.5" y2="-4.2" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="11.5" cy="-4.6" r="1.6" fill="#2563EB" />
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#60A5FA" : "#2563EB";
  const tail = isInverse ? "#93C5FD" : "#1D4ED8";
  const nibBody = isInverse ? "#FFFFFF" : "#0F172A";
  const nibSlit = isInverse ? "#0F172A" : "#FFFFFF";
  const inkDot = isInverse ? "#93C5FD" : "#2563EB";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: size, height: size, display: "block", flexShrink: 0 }}
    >
      {/* Flowing cursive S signature stroke — padded safely inside 18..102 */}
      <path
        d="M68 25C58 20 42 25 40 38C38 50 51 54 62 59C73 64 81 71 76 83C71 95 51 98 37 90C28 85 27 77 33 74C39 71 48 76 58 81C67 85 75 87 83 84"
        stroke={primary}
        strokeWidth="6.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Delicate finishing stroke leading straight into the nib */}
      <path
        d="M83 84L90 80"
        stroke={tail}
        strokeWidth="5.2"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Ink droplet right at the tip */}
      <circle
        cx="90"
        cy="80"
        r="2.4"
        fill={inkDot}
        className={animated ? "se-sig-dot" : undefined}
      />
      {/* Sleek minimal fountain-pen nib sitting cleanly at the finishing tail */}
      <g transform="translate(89 80) rotate(-38)">
        <path
          d="M0 0L12 -8.8L23 -4.5L13.5 5.6L0 0Z"
          fill={nibBody}
        />
        <line
          x1="2.2"
          y1="-0.9"
          x2="11"
          y2="-4.3"
          stroke={nibSlit}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="-4.7" r="1.7" fill={inkDot} />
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
  size = 44,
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
