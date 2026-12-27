import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ChevronRight,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import {
  FOX_POSES,
  FOX_CONTEXT_TIPS,
  getInitialTipIndex,
} from "../data/foxCompanion.js";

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

function FourPointSparkle({ darkMode }) {
  return (
    <svg
      className={`inline-block w-4 h-4 align-middle ml-1 ${
        darkMode ? "text-[#8B68FF]" : "text-[#7C4DFF]"
      }`}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

export default function MascotFox({
  contextKey = "exams",
  bubbleText,
  bubbleTitle,
  bubbleIcon = "sparkle",
  customTip = "",
  pose = null,
  hideBubble = false,
  darkMode = true,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [reactionTick, setReactionTick] = useState(0);

  // Build contextual tip pool (combining explicit custom message if supplied + curated tips)
  const tipPool = useMemo(() => {
    const basePool = FOX_CONTEXT_TIPS[contextKey] || FOX_CONTEXT_TIPS.exams;
    const items = [];
    if (customTip && customTip.trim()) {
      items.push({
        title: bubbleTitle || "Tip de esta etapa",
        text: customTip.trim(),
        pose: pose && FOX_POSES[pose] ? pose : "focus",
        icon: bubbleIcon || "sparkle",
      });
    } else if (bubbleTitle || bubbleText) {
      const hasExact = basePool.some(
        (t) => t.title === bubbleTitle && t.text === bubbleText
      );
      if (!hasExact) {
        items.push({
          title: bubbleTitle || "Riwi Fox",
          text: bubbleText || "",
          pose:
            pose && FOX_POSES[pose]
              ? pose
              : contextKey === "rejected"
                ? "alert"
                : contextKey === "completed"
                  ? "celebrate"
                  : "welcome",
          icon: bubbleIcon || "sparkle",
        });
      }
    }
    return [...items, ...basePool];
  }, [contextKey, bubbleTitle, bubbleText, bubbleIcon, customTip, pose]);

  const [tipIndex, setTipIndex] = useState(() =>
    getInitialTipIndex(contextKey, tipPool.length)
  );

  // Preload all 4 poses for instant transitions
  useEffect(() => {
    Object.values(FOX_POSES).forEach((p) => {
      const img = new Image();
      img.src = p.src;
    });
  }, []);

  // React smoothly when the user's onboarding phase/context changes
  useEffect(() => {
    setTipIndex(getInitialTipIndex(contextKey, tipPool.length));
    setBubbleDismissed(false);
    setReactionTick((t) => t + 1);
  }, [contextKey, tipPool.length]);

  const activeTip = tipPool[tipIndex % tipPool.length] || tipPool[0];
  const resolvedPoseId =
    activeTip?.pose && FOX_POSES[activeTip.pose]
      ? activeTip.pose
      : pose && FOX_POSES[pose]
        ? pose
        : "welcome";
  const currentPose = FOX_POSES[resolvedPoseId] || FOX_POSES.welcome;
  const isAlertPose = resolvedPoseId === "alert";

  useEffect(() => {
    setImgError(false);
  }, [currentPose.src]);

  function handleCycleTip() {
    if (bubbleDismissed) {
      setBubbleDismissed(false);
    } else if (tipPool.length > 1) {
      setTipIndex((prev) => (prev + 1) % tipPool.length);
    }
    setReactionTick((t) => t + 1);
  }

  const bubbleClasses = isAlertPose
    ? darkMode
      ? "border-rose-400/55 bg-[#2A1038]/95 text-rose-50 shadow-[0_14px_38px_rgba(225,29,72,0.28)]"
      : "border-rose-300 bg-white/97 text-rose-950 shadow-[0_14px_34px_rgba(225,29,72,0.14)]"
    : darkMode
      ? "border-violet-400/45 bg-[#1D1148]/94 text-violet-100/95 shadow-[0_14px_38px_rgba(7,3,24,0.65)] hover:border-violet-300/70"
      : "border-violet-300/85 bg-white/96 text-[#2d1766] shadow-[0_16px_36px_rgba(67,32,158,0.12)] hover:border-violet-400";

  const tailFill = isAlertPose
    ? darkMode
      ? "#2A1038"
      : "#FFFFFF"
    : darkMode
      ? "#1D1148"
      : "#FFFFFF";

  const tailStroke = isAlertPose
    ? darkMode
      ? "rgba(251, 113, 133, 0.55)"
      : "rgba(253, 164, 175, 0.9)"
    : darkMode
      ? "rgba(167, 139, 250, 0.45)"
      : "rgba(124, 77, 255, 0.35)";

  return (
    <div className="relative flex flex-col items-center lg:items-end justify-end select-none pointer-events-none">
      {/* Interactive Speech Bubble */}
      <AnimatePresence mode="wait">
        {!hideBubble && !bubbleDismissed && activeTip && (
          <motion.div
            key={`${contextKey}-${tipIndex}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={`pointer-events-auto relative mb-3 lg:mb-4 lg:mr-14 max-w-[275px] sm:max-w-[295px] rounded-[20px] border px-4 py-3.5 text-[12.5px] leading-[1.45] backdrop-blur-md transition-colors ${bubbleClasses}`}
          >
            {/* Header row */}
            <div className="flex items-start justify-between gap-2 mb-1">
              <div
                className={`font-bold text-[13.5px] flex items-center flex-wrap ${
                  isAlertPose
                    ? darkMode
                      ? "text-rose-100"
                      : "text-rose-900"
                    : darkMode
                      ? "text-white"
                      : "text-[#1c103d]"
                }`}
              >
                <span>{activeTip.title}</span>
                {activeTip.icon === "sparkle" && <FourPointSparkle darkMode={darkMode} />}
                {activeTip.icon === "rocket" && <span className="ml-1.5">🚀</span>}
                {activeTip.icon === "alert" && (
                  <AlertTriangle
                    className={`w-3.5 h-3.5 ml-1.5 ${
                      darkMode ? "text-rose-300" : "text-rose-600"
                    }`}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={() => setBubbleDismissed(true)}
                aria-label="Ocultar mensaje de Riwi Fox"
                title="Ocultar mensaje"
                className={`w-5 h-5 rounded-full flex items-center justify-center bg-transparent border-0 cursor-pointer shrink-0 transition-colors ${
                  darkMode
                    ? "text-violet-300/65 hover:text-white hover:bg-white/10"
                    : "text-violet-500 hover:text-violet-900 hover:bg-violet-100"
                }`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <div
              className={
                isAlertPose
                  ? darkMode
                    ? "text-rose-100/90"
                    : "text-rose-900/90"
                  : darkMode
                    ? "text-violet-100/85"
                    : "text-[#432c7d]"
              }
            >
              {activeTip.text}
            </div>

            {/* Interactive Companion Footer: Dots + Next Tip */}
            {tipPool.length > 1 && (
              <div
                className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-2 ${
                  isAlertPose
                    ? darkMode
                      ? "border-rose-400/25"
                      : "border-rose-200"
                    : darkMode
                      ? "border-violet-400/20"
                      : "border-violet-200/80"
                }`}
              >
                <div className="flex items-center gap-1" aria-hidden="true">
                  {tipPool.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === tipIndex % tipPool.length
                          ? isAlertPose
                            ? "w-4 bg-rose-400"
                            : "w-4 bg-[#8B5CF6]"
                          : darkMode
                            ? "w-1.5 bg-violet-400/35"
                            : "w-1.5 bg-violet-300"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCycleTip}
                  className={`inline-flex items-center gap-0.5 text-[11px] font-semibold bg-transparent border-0 p-0 cursor-pointer transition-colors ${
                    isAlertPose
                      ? darkMode
                        ? "text-rose-200 hover:text-white"
                        : "text-rose-700 hover:text-rose-950"
                      : darkMode
                        ? "text-violet-300 hover:text-white"
                        : "text-violet-700 hover:text-violet-950"
                  }`}
                >
                  <span>Otro tip</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Pointed speech-bubble tail */}
            <svg
              width="28"
              height="22"
              viewBox="0 0 28 22"
              fill="none"
              className="hidden lg:block absolute -bottom-[20px] right-10"
            >
              <path d="M2 0 L22 20 L16 0 Z" fill={tailFill} fillOpacity="0.96" />
              <path
                d="M2 0.5 L22 20 L16 0.5"
                stroke={tailStroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Restore Bubble Pill when minimized */}
      {!hideBubble && bubbleDismissed && (
        <button
          type="button"
          onClick={handleCycleTip}
          className={`pointer-events-auto mb-2 lg:mr-14 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold cursor-pointer shadow-lg backdrop-blur-md transition-all hover:scale-105 ${
            darkMode
              ? "border-violet-400/45 bg-[#1D1148]/92 text-violet-100 hover:border-violet-300"
              : "border-violet-300 bg-white/95 text-violet-800 hover:border-violet-500"
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#8B5CF6]" />
          <span>Ver tip de Riwi Fox</span>
        </button>
      )}

      {/* Interactive Living Fox Companion */}
      <motion.button
        type="button"
        onClick={handleCycleTip}
        title="Haz clic en Riwi Fox para cambiar de expresión y ver otro consejo"
        aria-label={`Riwi Fox (${currentPose.label}). Haz clic para ver otro consejo`}
        className="pointer-events-auto relative group bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, -4, 0],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: 4.4,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        whileHover={prefersReducedMotion ? undefined : { scale: 1.025, rotate: -1 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.97, y: 2 }}
      >
        {/* Subtle mood-matched ambient halo behind fox */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-10 bottom-4 top-12 rounded-full blur-3xl transition-colors duration-500 ${
            isAlertPose
              ? darkMode
                ? "bg-rose-500/20"
                : "bg-rose-400/15"
              : resolvedPoseId === "celebrate"
                ? darkMode
                  ? "bg-violet-500/28"
                  : "bg-violet-400/18"
                : darkMode
                  ? "bg-[#7C4DFF]/20"
                  : "bg-[#7C4DFF]/12"
          }`}
        />

        {/* Subtle interactive badge on hover */}
        <span
          className={`pointer-events-none hidden lg:inline-flex items-center gap-1 absolute bottom-3 right-12 z-20 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200 backdrop-blur-md ${
            darkMode
              ? "border-violet-300/40 bg-[#170B3D]/90 text-violet-100"
              : "border-violet-300 bg-white/95 text-violet-800 shadow-sm"
          }`}
        >
          <Sparkles className="w-2.5 h-2.5 text-[#8B5CF6]" />
          <span>Click para otro tip</span>
        </span>

        {!imgError ? (
          <AnimatePresence mode="wait">
            <motion.img
              key={`${currentPose.id}-${reactionTick}`}
              src={currentPose.src}
              alt={currentPose.alt}
              onError={() => setImgError(true)}
              initial={
                prefersReducedMotion
                  ? { opacity: 0.85 }
                  : { opacity: 0, scale: 0.94, y: 8 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, y: 0 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0.85 }
                  : { opacity: 0, scale: 0.96, y: 4 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className={`relative z-10 block w-[220px] sm:w-[270px] lg:w-[355px] xl:w-[405px] max-w-none h-auto object-contain object-bottom ${
                darkMode
                  ? isAlertPose
                    ? "drop-shadow-[0_14px_34px_rgba(244,63,94,0.28)]"
                    : "drop-shadow-[0_14px_36px_rgba(109,40,217,0.34)]"
                  : "drop-shadow-[0_16px_28px_rgba(67,32,158,0.16)]"
              }`}
            />
          </AnimatePresence>
        ) : (
          <div
            className={`w-[220px] h-[240px] flex items-center justify-center rounded-2xl border text-xs ${
              darkMode
                ? "bg-violet-950/50 border-violet-400/25 text-violet-300"
                : "bg-violet-100/70 border-violet-300 text-violet-700"
            }`}
          >
            Riwi Fox
          </div>
        )}
      </motion.button>
    </div>
  );
}
