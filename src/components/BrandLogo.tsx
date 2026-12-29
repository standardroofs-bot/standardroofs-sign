import React, { useId } from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Standard eSignature mark:
 * Sleek metallic royal-blue & chrome fountain pen (#1D4ED8 -> #2563EB -> #60A5FA)
 * angled at -38 deg pointing down-left, actively signing a wide, low-profile
 * flowing cursive "S" signature flourish with zero gap between nib tip and ink.
 */
export function BrandLogoMark({
  className = "",
  size = 38,
  variant = "monogram",
  animated = true,
}: BrandLogoMarkProps) {
  const uid = useId().replace(/:/g, "");
  const barrelGradId = `se-pen-barrel-${uid}`;
  const inkGradId = `se-ink-grad-${uid}`;
  const nibGradId = `se-nib-grad-${uid}`;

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
        <defs>
          <linearGradient id={barrelGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#60A5FA" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="28" fill={`url(#${barrelGradId})`} />
        <g transform="translate(-2, 26)">
          {/* Smooth wide flowing signature S flourish */}
          <path
            d="M41 20C32 13 18 16 17 25C16 34 29 36 37 40C46 44 46 53 33 55C22 57 12 52 14 46C16 40 28 45 43 49C55 52 66 51 76 46"
            stroke="#FFFFFF"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            className={animated ? "se-sig-main" : undefined}
          />
          <circle cx="76" cy="46" r="2.2" fill="#FFFFFF" />
          {/* Chrome & white fountain pen actively signing down-left */}
          <g transform="translate(76 46) rotate(-38)">
            <path d="M0 0L13.5 -5.4L19 -3L19 3L13.5 5.4Z" fill="#FFFFFF" />
            <line x1="1.3" y1="0" x2="10.8" y2="0" stroke="#2563EB" strokeWidth="1.35" strokeLinecap="round" />
            <circle cx="11.8" cy="0" r="1.35" fill="#2563EB" />
            <rect x="19.2" y="-3.6" width="3.2" height="7.2" rx="1" fill="#DBEAFE" />
            <path d="M22.8 -4.2L49 -2.4C50.8 -2.2 51.8 -1.2 51.8 0C51.8 1.2 50.8 2.2 49 2.4L22.8 4.2Z" fill="#FFFFFF" />
            <rect x="33.5" y="-3.5" width="2.2" height="7" rx="0.6" fill="#BFDBFE" />
            <line x1="36" y1="-5.2" x2="47.8" y2="-4.3" stroke="#DBEAFE" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    );
  }

  const markWidth = Math.round(size * (116 / 58));

  return (
    <svg
      width={markWidth}
      height={size}
      viewBox="6 6 116 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      style={{
        width: markWidth,
        height: size,
        display: "block",
        flexShrink: 0,
      }}
    >
      <defs>
        <linearGradient id={inkGradId} x1="10" y1="20" x2="78" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isInverse ? "#93C5FD" : "#1D4ED8"} />
          <stop offset="65%" stopColor={isInverse ? "#60A5FA" : "#2563EB"} />
          <stop offset="100%" stopColor={isInverse ? "#BFDBFE" : "#3B82F6"} />
        </linearGradient>
        <linearGradient id={barrelGradId} x1="22" y1="-4.5" x2="50" y2="4.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="48%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
        <linearGradient id={nibGradId} x1="0" y1="-5.4" x2="18" y2="5.4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="50%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>

      {/* Wide, low-profile flowing cursive "S" signature stroke */}
      <path
        d="M41 20C32 13 18 16 17 25C16 34 29 36 37 40C46 44 46 53 33 55C22 57 12 52 14 46C16 40 28 45 43 49"
        stroke={`url(#${inkGradId})`}
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        className={animated ? "se-sig-main" : undefined}
      />
      {/* Gracefully tapered live tail running straight into the exact nib tip (76, 46) — zero gap */}
      <path
        d="M43 49C55 52 66 51 76 46"
        stroke={`url(#${inkGradId})`}
        strokeWidth="3.1"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-tail" : undefined}
      />
      {/* Subtle wet-ink flourish sweeping softly beneath */}
      <path
        d="M46 55.5Q62 53 77 54"
        stroke={isInverse ? "#93C5FD" : "#2563EB"}
        strokeOpacity="0.45"
        strokeWidth="1.9"
        strokeLinecap="round"
        pathLength={100}
        className={animated ? "se-sig-underline" : undefined}
      />

      {/* Sleek metallic royal-blue & chrome fountain pen actively signing down-left */}
      <g className={animated ? "se-pen-glide" : undefined}>
        {/* Wet-ink contact flare locked directly onto (76, 46) */}
        <circle cx="76" cy="46" r="2.9" fill="#2563EB" opacity="0.28" className={animated ? "se-sig-dot" : undefined} />
        <circle cx="76" cy="46" r="1.8" fill={isInverse ? "#93C5FD" : "#1D4ED8"} className={animated ? "se-sig-dot" : undefined} />

        <g transform="translate(76 46) rotate(-38)">
          {/* Bright steel pointed nib with center slit & breather hole */}
          <path
            d="M0 0L13.5 -5.4L19 -3L19 3L13.5 5.4Z"
            fill={`url(#${nibGradId})`}
            stroke={isInverse ? "#FFFFFF" : "#1E3A8A"}
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <line x1="1.3" y1="0" x2="10.8" y2="0" stroke="#1E3A8A" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="11.8" cy="0" r="1.35" fill="#1D4ED8" />
          {/* Tapered chrome grip collar */}
          <rect x="19.2" y="-3.6" width="3.2" height="7.2" rx="1" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.5" />
          {/* Metallic royal-blue gradient barrel (#1D4ED8 -> #2563EB -> #60A5FA) */}
          <path
            d="M22.8 -4.3L49 -2.5C50.8 -2.3 51.8 -1.2 51.8 0C51.8 1.2 50.8 2.3 49 2.5L22.8 4.3Z"
            fill={`url(#${barrelGradId})`}
            stroke={isInverse ? "#BFDBFE" : "#1E40AF"}
            strokeWidth="0.7"
          />
          {/* Glossy highlight along upper barrel */}
          <line x1="24.2" y1="-2.2" x2="47.2" y2="-1" stroke="#BFDBFE" strokeWidth="1" strokeLinecap="round" opacity="0.85" />
          {/* Bright chrome center ring */}
          <rect x="33.5" y="-3.6" width="2.2" height="7.2" rx="0.6" fill="#F1F5F9" stroke="#64748B" strokeWidth="0.4" />
          {/* Bright chrome pocket clip */}
          <line x1="36" y1="-5.4" x2="48" y2="-4.5" stroke="#E2E8F0" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="36" y1="-5.4" x2="48" y2="-4.5" stroke="#64748B" strokeWidth="0.7" strokeLinecap="round" />
          <circle cx="48.4" cy="-3.5" r="1.15" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.4" />
        </g>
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
      className="se-logo-root inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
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
