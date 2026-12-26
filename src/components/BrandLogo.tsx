import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
}

/**
 * Smooth, bold calligraphic infinity-loop "S" signature monogram
 * inspired by the Standard eSignature hand-drawn sketch.
 * Uses a consistent 48x48 viewBox and direct solid fills/strokes
 * so it renders crisply everywhere without gradient-ID collisions.
 */
export function BrandLogoMark({
  className = "",
  size = 36,
  variant = "monogram",
}: BrandLogoMarkProps) {
  const isInverse = variant === "inverse";
  const isEmblem = variant === "emblem";

  if (isEmblem) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="48" height="48" rx="12" fill="#2563EB" />
        {/* Smooth bold calligraphic "S" ribbon */}
        <path
          d="M32.4 12.6C29.4 9.2 22.6 9 18.2 12.1C13.6 15.3 13.7 20.8 18.8 23.1C23.1 25.1 28.4 25.6 31.1 28.5C33.8 31.4 31.7 36.2 26.2 37.6C20.5 39.1 14.3 37.1 12.2 33.1"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Flowing diagonal signature loop accent */}
        <path
          d="M11.6 35.1C17.2 29.2 26.8 22.1 36.8 15.6"
          stroke="#BFDBFE"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="37.4" cy="15.2" r="1.3" fill="#FFFFFF" />
      </svg>
    );
  }

  const primary = isInverse ? "#FFFFFF" : "#2563EB";
  const accent = isInverse ? "#93C5FD" : "#1D4ED8";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: size, height: size, display: "block", flexShrink: 0 }}
    >
      {/* Bold, smooth cursive "S" stroke (thick downstroke feel) */}
      <path
        d="M33.2 11.4C29.8 7.5 22 7.2 17 10.9C11.9 14.6 12.2 20.8 18.1 23.4C22.9 25.5 28.9 26.1 31.9 29.4C35 32.8 32.6 38.2 26.3 39.8C19.8 41.5 12.8 39.2 10.4 34.6"
        stroke={primary}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Crisp calligraphic diagonal pen-flick flourish tail */}
      <path
        d="M9.6 36.8C16.2 29.8 27.2 21.8 38.8 14.4"
        stroke={accent}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Subtle infinity return loop hint */}
      <path
        d="M31.6 10.2C33.4 9.1 35.1 8.5 36.6 8.2"
        stroke={primary}
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.7"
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
}

export function BrandLogo({
  size = 36,
  wordmarkClassName = "text-[18px]",
  showTagline = false,
  tagline = "Workspace Platform",
  lightText = false,
  variant = "monogram",
}: BrandLogoProps) {
  return (
    <span
      className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        width: "auto",
        height: "auto",
        background: "transparent",
        border: "none",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      <BrandLogoMark size={size} variant={variant} />
      <span
        className="leading-tight whitespace-nowrap shrink-0"
        style={{ display: "inline-block", width: "auto", height: "auto", background: "transparent" }}
      >
        <span
          className={`inline-flex items-baseline gap-1 font-display tracking-[-0.015em] whitespace-nowrap ${wordmarkClassName}`}
          style={{ whiteSpace: "nowrap" }}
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
