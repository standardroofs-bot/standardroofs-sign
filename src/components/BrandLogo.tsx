import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Stylish calligraphic italic "S" signature monogram with smooth
 * CSS fountain-pen draw animation on load and hover.
 * Uses pathLength="100" for crisp, zero-JS pen-signing stroke playback.
 */
export function BrandLogoMark({
  className = "",
  size = 48,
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
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        <g transform="translate(2, 11) scale(0.76)">
          <path
            d="M12 38C18 22 39 5 52 10C60 13 51 25 36 26C19 27 14 40 28 44C41 48 56 42 70 33"
            stroke="#FFFFFF"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          <path
            d="M18 49C33 46 50 43 68 41"
            stroke="#BFDBFE"
            strokeWidth="2.8"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          <circle
            cx="71"
            cy="40.5"
            r="2.2"
            fill="#FFFFFF"
            className={animated ? "se-sig-dot" : undefined}
          />
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#FFFFFF" : "#2563EB";
  const accent = isInverse ? "#93C5FD" : "#1D4ED8";
  const dot = isInverse ? "#DBEAFE" : "#2563EB";
  const height = Math.round(size * (44 / 72));

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 72 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: size, height, display: "block", flexShrink: 0, overflow: "visible" }}
    >
      {/* Continuous flowing italic calligraphic "S" signature stroke */}
      <path
        d="M9 32C15 16 35 2.5 47 7C55 10 47 20.5 32.5 21.5C16.5 22.6 12.5 33.5 25.5 36.8C37.5 39.8 51.5 35 64.5 26.5"
        stroke={primary}
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Effortless graceful underline pen-flourish tail */}
      <path
        d="M14 40.5C28 38.2 46 36.2 63 35.5"
        stroke={accent}
        strokeWidth="1.9"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Subtle pen-lift ink dot at tip of flourish */}
      <circle
        cx="66.5"
        cy="35.2"
        r="1.65"
        fill={dot}
        className={animated ? "se-sig-dot" : undefined}
      />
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
  size = 50,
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
