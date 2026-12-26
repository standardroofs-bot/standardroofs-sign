import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
}

/**
 * Custom calligraphic "S" + fountain-pen nib signature monogram.
 * Features a bold sweeping cursive "S" stroke (viewBox 0 0 64 56),
 * a tapered upward-right pen-flick exit stroke, and a minimal tilted
 * fountain-pen nib accent aligned cleanly at the flourish tip.
 */
export function BrandLogoMark({
  className = "",
  size = 38,
  variant = "monogram",
}: BrandLogoMarkProps) {
  const isInverse = variant === "inverse";
  const isEmblem = variant === "emblem";

  const height = Math.round(size * (56 / 64));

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
        <g transform="translate(3, 6) scale(0.9)">
          {/* Primary bold calligraphic "S" stroke */}
          <path
            d="M42.8 14.2C38.2 8.4 27.6 7.8 20.8 12.8C13.8 18 14.2 26.6 22.4 30.2C29.4 33.2 37.8 34 41.6 38.6C45.5 43.3 41.6 50.2 32.8 51.6C23.8 53 14.8 49.4 11.4 42.8"
            stroke="#FFFFFF"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Tapered upward-right pen-flick exit stroke */}
          <path
            d="M10.4 44.8C19.6 36.2 34.4 25.4 48.2 16.4"
            stroke="#BFDBFE"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Minimal tilted fountain-pen nib at the flourish tip */}
          <path
            d="M47.6 16.8L54.2 9.4L56.8 12L49.4 18.6Z"
            fill="#FFFFFF"
          />
          <circle cx="52.6" cy="13.6" r="1.1" fill="#2563EB" />
        </g>
      </svg>
    );
  }

  const primary = isInverse ? "#FFFFFF" : "#2563EB";
  const accent = isInverse ? "#93C5FD" : "#1D4ED8";
  const nibHole = isInverse ? "#0F172A" : "#FFFFFF";

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: size, height, display: "block", flexShrink: 0 }}
    >
      {/* Primary bold calligraphic "S" stroke (smooth flowing curves) */}
      <path
        d="M42.8 12.2C38.2 6.4 27.6 5.8 20.8 10.8C13.8 16 14.2 24.6 22.4 28.2C29.4 31.2 37.8 32 41.6 36.6C45.5 41.3 41.6 48.2 32.8 49.6C23.8 51 14.8 47.4 11.4 40.8"
        stroke={primary}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Subtle inner upper-loop calligraphy sheen */}
      <path
        d="M21.8 12.6C27.2 8.8 34.4 8.6 39.2 11.4"
        stroke={accent}
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Tapered upward-right signature pen-flick exit stroke */}
      <path
        d="M9.8 43.2C19.6 34.2 35.2 23.2 49.8 13.8"
        stroke={accent}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Sleek tilted fountain-pen nib accent aligned at the flourish tip */}
      <path
        d="M49 14.4L56.4 6.2L59.4 9.2L51.2 16.6Z"
        fill={primary}
      />
      <circle cx="54.6" cy="11" r="1.15" fill={nibHole} />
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
  size = 40,
  wordmarkClassName = "text-[19px]",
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
