import React, { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import StageIcon from "./StageIcon.jsx";
import StageDetailPanel from "./StageDetailPanel.jsx";

function getDiagonalNodeCoords(count) {
  if (count <= 0) return [];
  if (count === 1) {
    return [{ x: 160, y: 180, left: "50%", top: "50%" }];
  }

  const startX = 64;
  const startY = 290;
  const endX = 256;
  const endY = 74;

  return Array.from({ length: count }, (_, idx) => {
    const t = idx / (count - 1);
    const x = startX + (endX - startX) * t;
    const y = startY + (endY - startY) * t;
    return {
      x,
      y,
      left: `${(x / 320) * 100}%`,
      top: `${(y / 360) * 100}%`,
    };
  });
}

export default function RouteProgressModal({
  open,
  phases,
  activePhaseId,
  darkMode = true,
  onSelectPhase,
  onClose,
  onPhaseAction,
}) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const coords = useMemo(() => getDiagonalNodeCoords(phases.length), [phases.length]);

  const activeIndex = Math.max(
    0,
    phases.findIndex((p) => p.id === activePhaseId)
  );
  const activePhase = phases[activeIndex] || phases[0];

  const beamSegment = useMemo(() => {
    if (coords.length < 2) {
      return null;
    }
    const first = coords[0];
    const current = coords[activeIndex] || first;
    if (activeIndex === 0) {
      const next = coords[1];
      return {
        x1: first.x,
        y1: first.y,
        x2: first.x + (next.x - first.x) * 0.55,
        y2: first.y + (next.y - first.y) * 0.55,
      };
    }
    const prev = coords[activeIndex - 1];
    return {
      x1: prev.x + (current.x - prev.x) * 0.35,
      y1: prev.y + (current.y - prev.y) * 0.35,
      x2: current.x,
      y2: current.y,
    };
  }, [coords, activeIndex]);

  const nodeSizeFocused = phases.length > 4 ? "w-[58px] h-[58px]" : "w-[74px] h-[74px]";
  const nodeSizeIdle = phases.length > 4 ? "w-[50px] h-[50px]" : "w-[68px] h-[68px]";

  return (
    <AnimatePresence>
      {open && activePhase && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 md:absolute md:inset-x-0 md:-top-3 md:bottom-3 z-40 flex items-center justify-center lg:justify-start bg-[#08031c]/65 md:bg-transparent p-4 md:p-0 backdrop-blur-sm md:backdrop-blur-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-[820px] max-h-[88vh] md:max-h-full overflow-y-auto rounded-[24px] border backdrop-blur-2xl ${
              darkMode
                ? "border-violet-300/35 bg-gradient-to-br from-[#1B0F47]/97 via-[#150A38]/97 to-[#110730]/98 text-white shadow-[0_28px_85px_rgba(5,2,20,0.88),0_0_50px_rgba(124,77,255,0.2)]"
                : "border-violet-300/80 bg-gradient-to-br from-white via-[#FAF8FF] to-[#F2ECFF] text-[#1c103d] shadow-[0_28px_80px_rgba(45,20,110,0.2)]"
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b ${
                darkMode ? "border-violet-400/20" : "border-violet-200"
              }`}
            >
              <div>
                <h2 className="text-xl sm:text-[23px] font-bold tracking-tight">
                  Tu ruta de ingreso en Riwi
                </h2>
                <p
                  className={`mt-1 text-xs sm:text-[13.5px] ${
                    darkMode ? "text-violet-200/80" : "text-[#493280]"
                  }`}
                >
                  Pasa el cursor sobre cada icono para conocer cada fase del proceso.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar modal"
                className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                  darkMode
                    ? "border-violet-300/30 bg-white/[0.06] text-violet-100 hover:bg-violet-500/30 hover:text-white"
                    : "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: Diagonal Timeline (left) + Phase Detail Card (right) */}
            <div className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Left: Dynamic Diagonal Progress Line */}
              <div className="md:col-span-5 relative h-[260px] sm:h-[320px] md:h-[360px] flex items-center justify-center">
                <div className="relative w-full max-w-[320px] h-full">
                  <svg
                    viewBox="0 0 320 360"
                    className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                  >
                    <defs>
                      <linearGradient id="diagBeam" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#7C4DFF" />
                        <stop offset="65%" stopColor="#A78BFA" />
                        <stop offset="100%" stopColor="#E9D5FF" />
                      </linearGradient>
                      <filter id="beamGlow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation="5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {coords.length >= 2 && (
                      <line
                        x1={coords[0].x}
                        y1={coords[0].y}
                        x2={coords[coords.length - 1].x}
                        y2={coords[coords.length - 1].y}
                        stroke="rgba(167, 139, 250, 0.28)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    )}

                    {beamSegment && (
                      <line
                        x1={beamSegment.x1}
                        y1={beamSegment.y1}
                        x2={beamSegment.x2}
                        y2={beamSegment.y2}
                        stroke="url(#diagBeam)"
                        strokeWidth="7"
                        strokeLinecap="round"
                        filter="url(#beamGlow)"
                      />
                    )}
                  </svg>

                  {/* Interactive Diagonal Nodes */}
                  {phases.map((phase, idx) => {
                    const pos = coords[idx];
                    if (!pos) return null;
                    const isFocused = activePhase.id === phase.id;
                    const isDone = phase.status === "completed";

                    return (
                      <button
                        key={phase.id}
                        type="button"
                        onMouseEnter={() => onSelectPhase(phase.id)}
                        onFocus={() => onSelectPhase(phase.id)}
                        onClick={() => onSelectPhase(phase.id)}
                        aria-label={phase.title}
                        style={{ left: pos.left, top: pos.top, transform: "translate(-50%, -50%)" }}
                        className={`absolute rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                          isFocused
                            ? `${nodeSizeFocused} bg-gradient-to-br from-[#8358FF] via-[#6D3EF2] to-[#5726CC] text-white border-2 border-violet-200 riwi-node-glow z-20`
                            : isDone
                              ? darkMode
                                ? `${nodeSizeIdle} bg-emerald-500/25 text-emerald-200 border-2 border-emerald-400/60 hover:scale-105 z-10`
                                : `${nodeSizeIdle} bg-emerald-100 text-emerald-700 border-2 border-emerald-400 hover:scale-105 z-10`
                              : darkMode
                                ? `${nodeSizeIdle} bg-[#211450]/85 text-violet-300/75 border border-violet-400/35 hover:border-violet-300/75 hover:scale-105 z-10`
                                : `${nodeSizeIdle} bg-white text-violet-700 border border-violet-300 shadow-sm hover:border-violet-500 hover:scale-105 z-10`
                        }`}
                      >
                        <StageIcon
                          name={phase.icon}
                          className={
                            phases.length > 4
                              ? isFocused
                                ? "w-6 h-6"
                                : "w-5 h-5"
                              : isFocused
                                ? "w-8 h-8"
                                : "w-7 h-7"
                          }
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Phase Detail Glass Card (CJY-24) */}
              <div className="md:col-span-7">
                <StageDetailPanel
                  phase={activePhase}
                  variant="modal"
                  darkMode={darkMode}
                  onPhaseAction={onPhaseAction}
                  onSelectPhase={onSelectPhase}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
