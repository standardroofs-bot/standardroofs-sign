import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Authentic handwritten calligraphic "S" signature monogram (Great Vibes)
 * with generous unclipped swash room, connected underline flourish,
 * and a gliding fountain-pen animation synced to the ink stroke.
 */
export function BrandLogoMark({
  className = "",
  size = 42,
  variant = "monogram",
  animated = true,
}: BrandLogoMarkProps) {
  const isInverse = variant === "inverse";
  const isEmblem = variant === "emblem";

  if (isEmblem) {
    return (
      <span
        className={`relative inline-flex items-center justify-center rounded-2xl bg-[#2563EB] shrink-0 overflow-hidden ${className}`}
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          background: "#2563EB",
          borderRadius: Math.round(size * 0.26),
        }}
      >
        <span
          className={animated ? "se-sig-glyph" : undefined}
          style={{
            color: "#FFFFFF",
            fontSize: Math.round(size * 0.86),
            lineHeight: 0.9,
            padding: "4px 8px",
            transform: "translate(-1px, 1px)",
            userSelect: "none",
          }}
        >
          S
        </span>
      </span>
    );
  }

  const color = isInverse ? "#FFFFFF" : "#2563EB";
  const accent = isInverse ? "#93C5FD" : "#1D4ED8";
  const dot = isInverse ? "#DBEAFE" : "#2563EB";
  const width = Math.round(size * 1.28);
  const height = Math.round(size * 1.05);

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width,
        height,
        background: "transparent",
        border: "none",
        overflow: "visible",
        flexShrink: 0,
      }}
    >
      {/* Handwritten calligraphic "S" with generous room so swashes never clip */}
      <span
        className={animated ? "se-sig-glyph" : undefined}
        style={{
          color,
          fontSize: Math.round(size * 1.12),
          lineHeight: 0.92,
          padding: "4px 12px 6px 8px",
          transform: "translateY(-2px)",
          userSelect: "none",
        }}
      >
        S
      </span>

      {/* Connected underline flourish + gliding fountain-pen animation */}
      <svg
        width={width}
        height={18}
        viewBox="0 0 60 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: "absolute",
          bottom: -1,
          left: 0,
          width: "100%",
          height: 18,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        {/* Connected flowing signature stroke under the S */}
        <path
          d="M5 14.5C19 10.8 36 9.5 51 9.5"
          stroke={accent}
          strokeWidth="2.1"
          strokeLinecap="round"
          pathLength={100}
          className={animated ? "se-sig-tail" : undefined}
        />
        {/* Ink-lift dot */}
        <circle
          cx="54.2"
          cy="9.4"
          r="1.6"
          fill={dot}
          className={animated ? "se-sig-dot" : undefined}
        />
        {/* Gliding mini fountain pen synced with the drawing tail */}
        {animated && (
          <g className="se-sig-pen" transform="translate(0, 0)">
            <path
              d="M0 10L4.5 5.5L8.5 9.5L4 14L0 10Z"
              fill={color}
              stroke={isInverse ? "#0F172A" : "#FFFFFF"}
              strokeWidth="0.6"
            />
            <path d="M4.5 5.5L8.5 1.5L11.5 4.5L7.5 8.5Z" fill={accent} />
          </g>
        )}
      </svg>
    </span>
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
