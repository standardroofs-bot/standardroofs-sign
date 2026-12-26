import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
}

/**
 * Custom hand-drawn calligraphic infinity-loop "S" signature monogram
 * matching the Standard eSignature notebook sketch: tall flowing figure-8 "S"
 * with smooth teardrop loops and a crisp tapered pen-flick flourish tail.
 */
export function BrandLogoMark({
  className = "",
  size = 38,
  variant = "monogram",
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
        className={className}
        aria-hidden="true"
        style={{ display: "block", flexShrink: 0 }}
      >
        <defs>
          <linearGradient id="se-emblem-grad" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#se-emblem-grad)" />
        <rect
          x="0.75"
          y="0.75"
          width="62.5"
          height="62.5"
          rx="15.25"
          stroke="white"
          strokeOpacity="0.24"
          strokeWidth="1.5"
        />
        {/* Tall flowing figure-8 / infinity-loop calligraphic "S" */}
        <path
          d="M27.5 14.2C31.8 9.2 39.8 9.6 40.9 15.2C42.1 21.4 34.4 27.6 25.8 33.4C17.4 39.1 13.6 45.1 17.8 49.4C22.4 54.1 33.8 52.8 39.6 45.8C44.8 39.5 41.2 32.1 31.8 29.4C22.6 26.8 18.2 21.6 21.4 16.8"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tapered diagonal pen-flick flourish tail */}
        <path
          d="M12.2 41.6C21.8 37.2 34.6 33.2 50.8 29.6"
          stroke="#DBEAFE"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.95"
        />
        <circle cx="51.6" cy="29.4" r="1.2" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="se-sig-stroke" x1="12" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isInverse ? "#FFFFFF" : "#1D4ED8"} />
          <stop offset="55%" stopColor={isInverse ? "#DBEAFE" : "#2563EB"} />
          <stop offset="100%" stopColor={isInverse ? "#93C5FD" : "#3B82F6"} />
        </linearGradient>
      </defs>
      {/* Tall flowing figure-8 / infinity-loop calligraphic "S" matching notebook sketch */}
      <path
        d="M27.2 12.6C32.2 6.8 41.4 7.3 42.6 14C44 21.2 35.1 28.4 25.1 35C15.5 41.5 11.1 48.5 16 53.4C21.3 58.7 34.6 57.2 41.3 49.2C47.4 41.9 43.2 33.3 32.2 30.2C21.4 27.2 16.4 21.2 20.1 15.6"
        stroke="url(#se-sig-stroke)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Crisp tapered diagonal flourish tail */}
      <path
        d="M9.6 44.2C20.8 39 36.2 34.2 55.2 29.8"
        stroke={isInverse ? "#93C5FD" : "#1D4ED8"}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M46.5 13.6C48.6 11.8 50.8 10.6 52.8 9.8"
        stroke={isInverse ? "#BFDBFE" : "#60A5FA"}
        strokeWidth="1.6"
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
  size = 38,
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
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      <BrandLogoMark size={size} variant={variant} className="shrink-0" />
      <span className="leading-tight whitespace-nowrap shrink-0">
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
