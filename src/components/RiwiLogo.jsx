import React from "react";

export default function RiwiLogo({ size = "md", darkText = false, className = "" }) {
  const dimensions = {
    sm: { height: 24 },
    md: { height: 30 },
    lg: { height: 48 },
    hero: { height: 82 },
  };

  const { height } = dimensions[size] || dimensions.md;
  const textColor = darkText ? "#1B114A" : "#FFFFFF";
  const accentColor = "#7E5BFF";

  return (
    <span
      className={`inline-flex items-center select-none shrink-0 ${className}`}
      aria-label="Riwi"
    >
      <svg
        height={height}
        viewBox="0 0 264 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-auto overflow-visible"
      >
        {/* Left angle bracket < */}
        <path
          d="M36 24L13 38L36 52"
          stroke={accentColor}
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Slanted slash / */}
        <path
          d="M64 11L44 65"
          stroke={accentColor}
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Stylized geometric R (open left stem matching Penpot Riwi brand) */}
        <path
          d="M73 16H94C107.5 16 115.5 23 115.5 34C115.5 42.8 109.8 48.8 100.5 50.8L116 64H101.2L87.2 50.6H74.5C71.5 50.6 69.5 48.6 69.5 45.6C69.5 42.6 71.5 40.6 74.5 40.6H92.5C99.5 40.6 103.5 37.8 103.5 33.4C103.5 28.8 99.5 26 92.5 26H73C70 26 68 24 68 21C68 18 70 16 73 16Z"
          fill={textColor}
        />

        {/* First i */}
        <circle cx="131" cy="14" r="6.5" fill={textColor} />
        <rect x="125" y="27" width="12" height="37" rx="6" fill={textColor} />

        {/* Rounded w */}
        <path
          d="M148 29L157.5 60C158.3 62.6 161.9 62.6 162.8 60L171.2 35.5C172 33.2 175.2 33.2 176 35.5L184.4 60C185.3 62.6 188.9 62.6 189.7 60L199.2 29"
          stroke={textColor}
          strokeWidth="11.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Second i */}
        <circle cx="213" cy="14" r="6.5" fill={textColor} />
        <rect x="207" y="27" width="12" height="37" rx="6" fill={textColor} />

        {/* Right angle bracket > */}
        <path
          d="M232 24L255 38L232 52"
          stroke={accentColor}
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
