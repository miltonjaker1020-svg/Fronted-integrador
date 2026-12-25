import React from "react";

/**
 * Architectural blueprint wireframe panels & sweeping organic waves
 * matching Penpot Landing (dark) and Login (light) screens.
 */
export default function BlueprintBackdrop({ variant = "dark" }) {
  const isDark = variant === "dark";
  const stroke = isDark ? "rgba(196, 181, 253, 0.28)" : "rgba(76, 46, 158, 0.28)";
  const strokeStrong = isDark ? "rgba(196, 181, 253, 0.5)" : "rgba(76, 46, 158, 0.52)";
  const cardFill = isDark ? "rgba(167, 139, 250, 0.05)" : "rgba(109, 70, 210, 0.06)";
  const barFill = isDark ? "rgba(196, 181, 253, 0.22)" : "rgba(92, 62, 178, 0.2)";

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Sweeping organic diagonal ribbons */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id={`wave1-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop
              offset="0%"
              stopColor={isDark ? "#5B21B6" : "#8B5CF6"}
              stopOpacity={isDark ? "0.28" : "0.18"}
            />
            <stop
              offset="100%"
              stopColor={isDark ? "#7C3AED" : "#6D28D9"}
              stopOpacity={isDark ? "0.08" : "0.06"}
            />
          </linearGradient>
          <linearGradient id={`wave2-${variant}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor={isDark ? "#8B5CF6" : "#7C3AED"}
              stopOpacity={isDark ? "0.26" : "0.2"}
            />
            <stop
              offset="100%"
              stopColor={isDark ? "#311078" : "#A78BFA"}
              stopOpacity={isDark ? "0.05" : "0.05"}
            />
          </linearGradient>
        </defs>
        <path
          d="M-120 560 C 210 210, 560 90, 960 120 C 1220 140, 1380 40, 1520 -40 L 1520 860 L -120 860 Z"
          fill={`url(#wave1-${variant})`}
        />
        <path
          d="M 880 860 C 1020 620, 1180 460, 1520 350 L 1520 860 Z"
          fill={`url(#wave2-${variant})`}
        />
      </svg>

      {/* Left architectural blueprint panel */}
      <svg
        viewBox="0 0 320 820"
        fill="none"
        className="hidden md:block absolute left-0 top-0 h-full w-[240px] lg:w-[290px]"
      >
        {/* Vertical rail */}
        <line x1="178" y1="0" x2="178" y2="820" stroke={stroke} strokeWidth="1" />
        {/* Horizontal divider */}
        <line x1="0" y1="420" x2="178" y2="420" stroke={stroke} strokeWidth="1" />

        {/* Top-left rounded box */}
        <rect
          x="-24"
          y="64"
          width="175"
          height="200"
          rx="22"
          fill={cardFill}
          stroke={stroke}
          strokeWidth="1.2"
        />

        {/* Dashed upper connector */}
        <path
          d="M 178 134 H 268 Q 282 134 282 120 V 0"
          stroke={stroke}
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />

        {/* Angled node connector with circle and X */}
        <circle cx="80" cy="212" r="5" fill={strokeStrong} />
        <polyline
          points="80,212 124,168 214,168"
          stroke={strokeStrong}
          strokeWidth="1.4"
        />
        <g stroke={strokeStrong} strokeWidth="1.6" strokeLinecap="round">
          <line x1="226" y1="162" x2="238" y2="174" />
          <line x1="238" y1="162" x2="226" y2="174" />
        </g>

        {/* </> code symbol */}
        <g stroke={strokeStrong} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="69,336 52,352 69,368" />
          <line x1="94" y1="326" x2="80" y2="378" />
          <polyline points="105,336 122,352 105,368" />
        </g>

        {/* Lower constellation network card */}
        <rect
          x="-18"
          y="456"
          width="170"
          height="238"
          rx="22"
          fill={cardFill}
          stroke={stroke}
          strokeWidth="1.2"
        />
        {/* Network mesh */}
        <g stroke={strokeStrong} strokeWidth="1.2">
          <line x1="26" y1="526" x2="64" y2="496" />
          <line x1="64" y1="496" x2="106" y2="508" />
          <line x1="106" y1="508" x2="88" y2="546" />
          <line x1="88" y1="546" x2="42" y2="554" />
          <line x1="42" y1="554" x2="26" y2="526" />
          <line x1="26" y1="526" x2="106" y2="508" />
          <line x1="64" y1="496" x2="42" y2="554" />
          <line x1="64" y1="496" x2="88" y2="546" />
        </g>
        {[
          [26, 526],
          [64, 496],
          [106, 508],
          [88, 546],
          [42, 554],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="4.5"
            fill={isDark ? "#23115E" : "#D4CEE6"}
            stroke={strokeStrong}
            strokeWidth="1.4"
          />
        ))}
        {/* Skeleton lines under network */}
        <rect x="2" y="582" width="122" height="8" rx="4" fill={barFill} />
        <rect x="2" y="604" width="102" height="8" rx="4" fill={barFill} />
        <rect x="2" y="626" width="128" height="8" rx="4" fill={barFill} />
        <rect x="2" y="648" width="76" height="8" rx="4" fill={barFill} />

        {/* Bottom-left rounded frame & crosshair */}
        <rect
          x="-20"
          y="724"
          width="172"
          height="110"
          rx="20"
          fill={cardFill}
          stroke={stroke}
          strokeWidth="1.2"
        />
        <line
          x1="154"
          y1="764"
          x2="294"
          y2="764"
          stroke={strokeStrong}
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />
        <line
          x1="230"
          y1="700"
          x2="230"
          y2="820"
          stroke={strokeStrong}
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />
        {!isDark && (
          <>
            <rect
              x="114"
              y="704"
              width="14"
              height="14"
              rx="2"
              stroke={strokeStrong}
              strokeWidth="1.5"
            />
            <line x1="128" y1="711" x2="222" y2="711" stroke={strokeStrong} strokeWidth="1.4" />
            <circle cx="230" cy="711" r="7" stroke={strokeStrong} strokeWidth="1.5" />
          </>
        )}
      </svg>

      {/* Right architectural blueprint panel */}
      <svg
        viewBox="0 0 320 820"
        fill="none"
        className="hidden md:block absolute right-0 top-0 h-full w-[240px] lg:w-[290px]"
      >
        {/* Vertical rail */}
        <line x1="142" y1="0" x2="142" y2="820" stroke={stroke} strokeWidth="1" />
        {/* Horizontal dividers */}
        <line x1="142" y1="226" x2="320" y2="226" stroke={stroke} strokeWidth="1" />
        <line x1="142" y1="470" x2="320" y2="470" stroke={stroke} strokeWidth="1" />

        {/* Top-right box */}
        <rect
          x="168"
          y="-20"
          width="175"
          height="212"
          rx="22"
          fill={cardFill}
          stroke={stroke}
          strokeWidth="1.2"
        />

        {/* Diamond to Square connector */}
        <line x1="94" y1="0" x2="94" y2="112" stroke={strokeStrong} strokeWidth="1.4" />
        <polygon
          points="94,112 106,124 94,136 82,124"
          stroke={strokeStrong}
          strokeWidth="1.5"
          fill="none"
        />
        <line x1="106" y1="124" x2="196" y2="124" stroke={strokeStrong} strokeWidth="1.4" />
        <rect
          x="196"
          y="114"
          width="20"
          height="20"
          rx="3"
          stroke={strokeStrong}
          strokeWidth="1.5"
        />

        {/* Dashed path with circle node */}
        <path
          d="M 24 0 V 210 Q 24 226 40 226 H 82"
          stroke={stroke}
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />
        <circle cx="94" cy="226" r="10" stroke={strokeStrong} strokeWidth="1.4" />
        <line
          x1="104"
          y1="226"
          x2="142"
          y2="226"
          stroke={stroke}
          strokeWidth="1.2"
          strokeDasharray="5 5"
        />

        {/* Checklist wireframe module */}
        <line x1="186" y1="298" x2="186" y2="322" stroke={strokeStrong} strokeWidth="1.4" />
        <line x1="186" y1="354" x2="186" y2="378" stroke={strokeStrong} strokeWidth="1.4" />
        {[282, 338, 394].map((cy, idx) => (
          <g key={cy}>
            <circle cx="186" cy={cy} r="15" stroke={strokeStrong} strokeWidth="1.5" />
            {idx < 2 && (
              <polyline
                points={`${180},${cy} ${184.5},${cy + 4.5} ${193},${cy - 4.5}`}
                stroke={strokeStrong}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <rect x="214" y={cy - 7} width="110" height="7" rx="3.5" fill={barFill} />
            <rect x="214" y={cy + 6} width="74" height="6" rx="3" fill={barFill} />
          </g>
        ))}

        {/* Bottom-right rounded box + curved growth arrow */}
        <rect
          x="168"
          y="510"
          width="175"
          height="182"
          rx="22"
          fill={cardFill}
          stroke={stroke}
          strokeWidth="1.2"
        />
        <rect
          x="168"
          y="724"
          width="175"
          height="110"
          rx="20"
          fill={cardFill}
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M 192 778 C 216 742, 240 704, 254 654"
          stroke={strokeStrong}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <polyline
          points="242,664 254,652 263,668"
          stroke={strokeStrong}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 114 786 Q 138 796 168 792"
          stroke={strokeStrong}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
