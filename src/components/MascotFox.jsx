import React, { useState } from "react";

export function FoxAvatar({ size = 34 }) {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="/assets/fox-avatar.png"
        alt="Riwi Fox"
        width={size}
        height={size}
        onError={() => setImgError(true)}
        className="rounded-full object-cover shrink-0 border-2 border-violet-400/55 shadow-[0_0_12px_rgba(139,92,246,0.45)]"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="rounded-full shrink-0 bg-[#1d1148] border border-violet-400/40"
    >
      <circle cx="32" cy="32" r="30" fill="#231257" />
      <polygon points="14,24 22,10 29,22" fill="#f97316" />
      <polygon points="50,24 42,10 35,22" fill="#f97316" />
      <ellipse cx="32" cy="36" rx="18" ry="15" fill="#ea580c" />
      <path d="M16 37 Q32 48 48 37 Q44 50 32 51 Q20 50 16 37Z" fill="#fff7ed" />
    </svg>
  );
}

function FourPointSparkle() {
  return (
    <svg className="inline-block w-4 h-4 text-[#8B68FF] align-middle ml-1" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

export default function MascotFox({
  bubbleText,
  bubbleTitle,
  bubbleIcon = "sparkle", // sparkle | rocket | none
  pose = "inicio",
  hideBubble = false,
}) {
  const [imgError, setImgError] = useState(false);
  const src = pose === "progreso" ? "/assets/fox-progreso.png" : "/assets/fox-inicio.png";

  return (
    <div className="relative flex flex-col items-center lg:items-end justify-end select-none pointer-events-none">
      {/* Speech Bubble matching Penpot */}
      {!hideBubble && (bubbleTitle || bubbleText) && (
        <div className="pointer-events-auto relative mb-3 lg:mb-4 lg:mr-14 max-w-[265px] sm:max-w-[285px] rounded-[20px] border border-violet-400/45 bg-[#1D1148]/92 px-5 py-3.5 text-[12.5px] leading-[1.45] text-violet-100/95 shadow-[0_14px_38px_rgba(7,3,24,0.65)] backdrop-blur-md">
          {bubbleTitle && (
            <div className="font-bold text-[14px] text-white mb-1 flex items-center">
              <span>{bubbleTitle}</span>
              {bubbleIcon === "sparkle" && <FourPointSparkle />}
              {bubbleIcon === "rocket" && <span className="ml-1.5">🚀</span>}
            </div>
          )}
          <div className="text-violet-100/85">{bubbleText}</div>

          {/* Sharp pointed speech-bubble tail matching Penpot */}
          <svg
            width="28"
            height="22"
            viewBox="0 0 28 22"
            fill="none"
            className="hidden lg:block absolute -bottom-[20px] right-10"
          >
            <path
              d="M2 0 L22 20 L16 0 Z"
              fill="#1D1148"
              fillOpacity="0.94"
            />
            <path
              d="M2 0.5 L22 20 L16 0.5"
              stroke="rgba(167, 139, 250, 0.45)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* High-res Fox Mascot resting cleanly on top of the bottom tip bar */}
      {!imgError ? (
        <img
          src={src}
          alt="Mascota Riwi"
          onError={() => setImgError(true)}
          className="block w-[220px] sm:w-[270px] lg:w-[360px] xl:w-[415px] max-w-none h-auto object-contain object-bottom drop-shadow-[0_12px_36px_rgba(109,40,217,0.32)]"
        />
      ) : (
        <div className="w-[220px] h-[240px] flex items-center justify-center rounded-2xl bg-violet-950/50 border border-violet-400/25 text-xs text-violet-300">
          Riwi Fox
        </div>
      )}
    </div>
  );
}
