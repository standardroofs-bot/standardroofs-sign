import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
}

/**
 * Custom flowing calligraphic "S" signature monogram — faithful to the
 * horizontal cursive "S" loops in the Standard eSignature notebook sketch:
 * smooth open upper loop, sweeping waist, wide lower cradle, and a clean
 * effortless baseline flourish extending rightward (no harsh crossing slash).
 */
export function BrandLogoMark({
  className = "",
  size = 44,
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
        className={`shrink-0 ${className}`}
        aria-hidden="true"
        style={{ width: size, height: size, display: "block", flexShrink: 0 }}
      >
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        {/* Smooth continuous flowing calligraphic S */}
        <path
          d="M44.5 18.5C41.8 13.8 34.4 12.6 28.4 15.2C21.6 18.2 19.6 24.4 25.4 27.6C31.2 30.8 40.4 31.4 43.2 36.8C46.2 42.6 39.2 48.2 29.8 48.4C21.4 48.6 14.8 45.2 13.6 39.8"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Clean graceful signature baseline swoosh (below, not slashing through) */}
        <path
          d="M14 50.8C24.8 48.2 38.6 46.8 52.4 46.4"
          stroke="#BFDBFE"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const primary = isInverse ? "#FFFFFF" : "#2563EB";
  const accent = isInverse ? "#93C5FD" : "#1D4ED8";
  const height = Math.round(size * (46 / 68));

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 68 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{ width: size, height, display: "block", flexShrink: 0 }}
    >
      {/* Flowing open cursive "S" leaning gently rightward like a real executive signature */}
      <path
        d="M44.2 10.6C40.4 5.8 31.2 4.8 23.8 8.4C15.8 12.2 13.4 19.6 20.6 23.4C27.2 26.8 38.2 27.2 42.2 32.8C46.2 38.4 39.4 42.6 27.8 42.2C18.2 41.9 10.4 38.6 7.8 32.6"
        stroke={primary}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Delicate outer upper ribbon return loop (matches sketched double-loop feel) */}
      <path
        d="M44.2 10.6C47.8 15 41.6 20.6 32.2 20.8C24.4 21 18.8 17.8 18.2 13.4"
        stroke={accent}
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Effortless horizontal pen-flick tail extending smoothly rightward */}
      <path
        d="M8.4 34.4C18.6 39.4 38.8 41.2 63.2 37.8"
        stroke={accent}
        strokeWidth="2.1"
        strokeLinecap="round"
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
  size = 46,
  wordmarkClassName = "text-[19px]",
  showTagline = false,
  tagline = "Workspace Platform",
  lightText = false,
  variant = "monogram",
}: BrandLogoProps) {
  return (
    <span
      className="inline-flex items-center gap-2 whitespace-nowrap shrink-0"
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
