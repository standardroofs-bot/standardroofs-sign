import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Restored Standard eSignature mark:
 * Royal-blue cursive "S" signature loop + dark navy diagonal fountain pen,
 * rendered inside a padded 116x116 viewBox (+8px margin on all four sides)
 * so zero strokes or nib points are ever clipped at any size.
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
        viewBox="0 0 116 116"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="116" height="116" rx="28" fill="#2563EB" />
        <g transform="translate(8, 8) rotate(90 50 50)">
          {/* Exact traced flowing S loop */}
          <path
            d="M54 84C52 68 62 60 76 60C82 60 89 60 91 49C93 34 80 26 67 27C55 28 46 36 39 43C31 51 22 50 18 41C14 31 18 24 26 28C33 32 39 40 46 50C54 61 63 72 69 80"
            stroke="#FFFFFF"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          <path
            d="M91 49C94 68 85 88 73 91"
            stroke="#BFDBFE"
            strokeWidth="4.4"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          {/* Minimalist angled pen body pointing directly into the signing tip */}
          <path
            d="M29 10L74 55L70 59L25 14Z"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Pen nib cone */}
          <path d="M74 55L79 62L70 59Z" fill="#DBEAFE" />
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#FFFFFF" : "#2563EB";
  const accent = isInverse ? "#93C5FD" : "#1D4ED8";
  const penFill = isInverse ? "#FFFFFF" : "#0F172A";
  const penTip = isInverse ? "#93C5FD" : "#2563EB";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 116 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: size, height: size, display: "block", flexShrink: 0, overflow: "visible" }}
    >
      <g transform="translate(8, 8) rotate(90 50 50)">
        {/* Left teardrop loop -> crossing waist -> wide right arch -> inner bottom curl */}
        <path
          d="M54 83C52 67 62 60 75 60C83 60 89 56 90 46C92 31 79 24 65 26C53 28 45 36 38 43C30 51 20 50 16 40C12 30 17 22 25 26C33 30 40 39 48 50C56 61 64 71 70 79"
          stroke={primary}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
          className={animated ? "se-sig-main" : undefined}
        />
        {/* Graceful outer bottom-right sweep */}
        <path
          d="M90 46C94 67 85 88 71 91"
          stroke={accent}
          strokeWidth="4.2"
          strokeLinecap="round"
          pathLength={100}
          className={animated ? "se-sig-tail" : undefined}
        />
        {/* Sleek diagonal pen shaft pointing straight from top-left into the signing knot */}
        <path
          d="M31 11L74 54L69 59L26 16Z"
          fill={penFill}
          stroke={penFill}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Subtle pen clip / top bevel accent */}
        <path
          d="M26 16L22 12C20.5 10.5 22.5 8 24.5 9L31 11Z"
          fill={penTip}
        />
        {/* Crisp fountain-pen nib tip touching the exact signing node */}
        <path
          d="M74 54L79.5 62L69 59Z"
          fill={penTip}
        />
        <circle
          cx="79.5"
          cy="62"
          r="2.2"
          fill={primary}
          className={animated ? "se-sig-dot" : undefined}
        />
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
