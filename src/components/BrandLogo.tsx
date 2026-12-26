import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Authentic handwritten calligraphic "S" signature monogram powered by
 * the master-calligrapher Great Vibes font (loaded via next/font/google)
 * paired with an animated fountain-pen underline flourish & ink dot.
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
  const width = Math.round(size * 1.12);
  const height = Math.round(size * 1.0);

  return (
    <span
      className={`relative inline-flex flex-col items-center justify-center shrink-0 ${className}`}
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
        flexShrink: 0,
      }}
    >
      <span
        className={animated ? "se-sig-glyph" : undefined}
        style={{
          color,
          fontSize: Math.round(size * 1.08),
          lineHeight: 0.82,
          padding: "0 4px",
          transform: "translateY(-1px) rotate(-4deg)",
          userSelect: "none",
        }}
      >
        S
      </span>
      {/* Graceful animated signature underline flourish */}
      <svg
        width={width}
        height={10}
        viewBox="0 0 56 10"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 10,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        <path
          d="M6 7.5C20 4.5 36 3.5 48.5 3.5"
          stroke={accent}
          strokeWidth="1.9"
          strokeLinecap="round"
          pathLength={100}
          className={animated ? "se-sig-tail" : undefined}
        />
        <circle
          cx="52"
          cy="3.4"
          r="1.5"
          fill={dot}
          className={animated ? "se-sig-dot" : undefined}
        />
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
