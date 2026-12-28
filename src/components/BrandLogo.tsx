import React from "react";

interface BrandLogoMarkProps {
  className?: string;
  size?: number;
  variant?: "emblem" | "monogram" | "inverse";
  animated?: boolean;
}

/**
 * Standard eSignature mark:
 * Renders the exact transparent calligraphic "S" + fountain-pen signing
 * logo image from /logo-mark.png cleanly without distortion or clipping.
 */
export function BrandLogoMark({
  className = "",
  size = 38,
  variant = "monogram",
}: BrandLogoMarkProps) {
  const isInverse = variant === "inverse";
  const isEmblem = variant === "emblem";

  if (isEmblem || isInverse) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-white ${
          isEmblem ? "rounded-xl p-1 shadow-sm" : "rounded-lg px-1 py-0.5"
        } ${className}`}
        style={{
          height: isEmblem ? size : size + 4,
          width: isEmblem ? size : "auto",
          flexShrink: 0,
        }}
      >
        <img
          src="/logo-mark.png"
          alt="Standard eSignature"
          className="h-full w-auto object-contain select-none"
          style={{
            height: "100%",
            width: "auto",
            maxWidth: "none",
            display: "block",
          }}
          draggable={false}
        />
      </span>
    );
  }

  return (
    <img
      src="/logo-mark.png"
      alt="Standard eSignature"
      className={`shrink-0 object-contain select-none ${className}`}
      style={{
        height: size,
        width: "auto",
        maxWidth: "none",
        display: "block",
        flexShrink: 0,
      }}
      draggable={false}
    />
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
      className="se-logo-root inline-flex items-center gap-2 whitespace-nowrap shrink-0"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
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
