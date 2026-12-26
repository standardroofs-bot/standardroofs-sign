import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
}

/**
 * Custom hand-drawn calligraphic "S" signature monogram for Standard eSignature.
 * Features a smooth infinity-style flowing "S" stroke with a tapered pen-flick tail.
 */
export function BrandLogoMark({
  className = "",
  size = 36,
  variant = "emblem",
}: BrandLogoMarkProps) {
  const isInverse = variant === "inverse";
  const isMonogram = variant === "monogram";

  if (isMonogram) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M31.8 14.2C29.4 10.6 22.8 9.9 18.2 12.8C13.7 15.6 13.8 20.6 18.5 22.8C22.3 24.6 27.9 25.1 30.8 28.1C33.9 31.3 32.1 36.2 26.8 37.8C21.2 39.5 14.6 37.7 12.4 33.4"
          stroke={isInverse ? "#FFFFFF" : "#2563EB"}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 34.1C17.2 31.4 26.8 31.1 37.2 33.2"
          stroke={isInverse ? "#93C5FD" : "#1D4ED8"}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M34.2 13.1C35.8 12.1 37.3 11.4 38.6 11"
          stroke={isInverse ? "#93C5FD" : "#2563EB"}
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.8"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="se-brand-bg" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isInverse ? "#1E293B" : "#3B82F6"} />
          <stop offset="52%" stopColor={isInverse ? "#0F172A" : "#2563EB"} />
          <stop offset="100%" stopColor={isInverse ? "#020617" : "#1D4ED8"} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill="url(#se-brand-bg)" />
      <rect
        x="0.75"
        y="0.75"
        width="46.5"
        height="46.5"
        rx="12.25"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      {/* Calligraphic flowing "S" monogram stroke */}
      <path
        d="M31.6 14.1C29.1 10.6 22.6 9.8 18 12.7C13.5 15.5 13.6 20.6 18.4 22.8C22.2 24.6 27.9 25.1 30.8 28.2C33.8 31.4 31.9 36.2 26.6 37.8C20.9 39.5 14.2 37.6 12.1 33.2"
        stroke="white"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tapered executive pen-flick underline tail */}
      <path
        d="M11.8 34.4C17.4 31.5 27.2 31.1 37.4 33.1"
        stroke="#BFDBFE"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="38" cy="33.2" r="1.25" fill="#DBEAFE" />
    </svg>
  );
}

interface BrandLogoProps {
  size?: number;
  wordmarkClassName?: string;
  showTagline?: boolean;
  tagline?: string;
  lightText?: boolean;
}

export function BrandLogo({
  size = 36,
  wordmarkClassName = "",
  showTagline = false,
  tagline = "Workspace Platform",
  lightText = false,
}: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <BrandLogoMark size={size} className="shrink-0 drop-shadow-[0_4px_10px_rgba(37,99,235,0.22)]" />
      <span className="leading-tight">
        <span
          className={`inline-flex items-baseline gap-1 font-display tracking-[-0.015em] ${wordmarkClassName}`}
        >
          <span className={lightText ? "font-bold text-white" : "font-bold text-[#0F172A]"}>
            Standard
          </span>
          <span className={lightText ? "font-semibold text-blue-300" : "font-semibold text-[#2563EB]"}>
            eSignature
          </span>
        </span>
        {showTagline && (
          <span className="block text-[10px] font-medium tracking-wide text-slate-500">
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
