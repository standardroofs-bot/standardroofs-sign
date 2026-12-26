import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Unmistakable stylish calligraphic capital "S" signature monogram
 * with live CSS fountain-pen draw animation on load and hover.
 */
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
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        <g transform="translate(6, 7) scale(0.96)">
          {/* Unmistakable bold stylish calligraphic capital "S" */}
          <path
            d="M42 13C38.5 7 23.5 6.5 18 13.5C13 20 23 23.5 31.5 26C41.5 29 42.5 39 28.5 41.5C18.5 43.2 11.5 39.5 9.5 34.5"
            stroke="#FFFFFF"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          {/* Graceful signature underline flourish */}
          <path
            d="M11 46.5C24 43.8 39 42.5 50 42"
            stroke="#BFDBFE"
            strokeWidth="2.4"
            strokeLinecap="round"
            pathLength={100}
            className={animated ? "se-sig-tail" : undefined}
          />
          <circle
            cx="52.5"
            cy="41.8"
            r="1.9"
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
  const height = Math.round(size * (48 / 56));

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 56 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: size, height, display: "block", flexShrink: 0, overflow: "visible" }}
    >
      {/* Unmistakable stylish italic calligraphic capital "S" */}
      <path
        d="M42.5 11.5C38.5 5 22.5 4.5 17 11.8C11.8 18.6 22.5 22.2 31.2 24.8C41.8 28 42.5 38.2 28.2 40.5C17.8 42.2 10.5 38.2 8.2 33"
        stroke={primary}
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Delicate calligraphic underline signature flourish */}
      <path
        d="M9.5 44.5C23 41.8 39 40.6 50.5 40.2"
        stroke={accent}
        strokeWidth="2.1"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Subtle pen-lift ink dot */}
      <circle
        cx="53.2"
        cy="40"
        r="1.7"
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
  size = 42,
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
