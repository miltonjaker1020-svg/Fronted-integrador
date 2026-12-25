import React, { useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Clock,
  LockOpen,
  FileText,
  ShieldCheck,
  PenTool,
  UserCheck,
  Check,
  Lock,
  ArrowRight,
} from "lucide-react";
import { FoxAvatar } from "./MascotFox.jsx";
import StageIcon from "./StageIcon.jsx";

const CHIP_ICONS = {
  clock: Clock,
  "lock-open": LockOpen,
  "file-text": FileText,
  "shield-check": ShieldCheck,
  "pen-tool": PenTool,
  "user-check": UserCheck,
};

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
            className="relative w-full max-w-[820px] max-h-[88vh] md:max-h-full overflow-y-auto rounded-[24px] border border-violet-300/35 bg-gradient-to-br from-[#1B0F47]/97 via-[#150A38]/97 to-[#110730]/98 text-white shadow-[0_28px_85px_rgba(5,2,20,0.88),0_0_50px_rgba(124,77,255,0.2)] backdrop-blur-2xl"
          >
            {/* Header with full-width bottom divider matching Penpot */}
            <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b border-violet-400/20">
              <div>
                <h2 className="text-xl sm:text-[23px] font-bold tracking-tight text-white">
                  Tu ruta de ingreso en Riwi
                </h2>
                <p className="mt-1 text-xs sm:text-[13.5px] text-violet-200/80">
                  Pasa el cursor sobre cada icono para conocer cada fase del proceso.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar modal"
                className="w-9 h-9 rounded-full border border-violet-300/30 bg-white/[0.06] flex items-center justify-center text-violet-100 hover:bg-violet-500/30 hover:text-white cursor-pointer transition-colors shrink-0"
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
                              ? `${nodeSizeIdle} bg-emerald-500/25 text-emerald-200 border-2 border-emerald-400/60 hover:scale-105 z-10`
                              : `${nodeSizeIdle} bg-[#211450]/85 text-violet-300/75 border border-violet-400/35 hover:border-violet-300/75 hover:scale-105 z-10`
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

              {/* Right: Phase Detail Glass Card */}
              <div className="md:col-span-7">
                <motion.div
                  key={activePhase.id + "-" + activePhase.status}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-[20px] border border-violet-400/28 bg-[#1F124E]/80 p-5 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                >
                  {/* Status badge pill */}
                  <span
                    className={`inline-flex items-center rounded-full px-3.5 py-1 text-[11.5px] font-semibold border ${
                      activePhase.status === "completed"
                        ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                        : activePhase.status === "active"
                          ? "bg-[#382775]/90 border-violet-400/35 text-violet-100"
                          : "bg-[#302068]/90 border-violet-400/25 text-violet-200/85"
                    }`}
                  >
                    {activePhase.badge}
                  </span>

                  <h3 className="mt-3.5 text-[20px] sm:text-[22px] font-bold text-white tracking-tight">
                    {activePhase.title}
                  </h3>

                  <div className="mt-4 text-[11px] font-bold tracking-wider uppercase text-[#A78BFA]">
                    ¿EN QUÉ CONSISTE?
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-violet-100/90">
                    {activePhase.description}
                  </p>

                  {/* Chips */}
                  {activePhase.chips.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {activePhase.chips.map((chip) => {
                        const ChipIcon = CHIP_ICONS[chip.icon] || Clock;
                        return (
                          <span
                            key={chip.label}
                            className="inline-flex items-center gap-2 rounded-lg border border-violet-400/28 bg-[#2A1C63]/80 px-3 py-1.5 text-[12px] text-violet-100"
                          >
                            <ChipIcon className="w-3.5 h-3.5 text-violet-300" />
                            {chip.label}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Checklist */}
                  {activePhase.checklist.length > 0 && (
                    <>
                      <div className="mt-4 text-[11px] font-bold tracking-wider uppercase text-[#A78BFA]">
                        {activePhase.prepTitle}
                      </div>
                      <ul className="mt-2 space-y-2 text-[12.5px] text-violet-100/90">
                        {activePhase.checklist.map((item) => (
                          <li key={item} className="flex items-center gap-2.5">
                            <Check className="w-3.5 h-3.5 text-[#9B7CFF] stroke-[2.6] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {/* Fox Tip box */}
                  {activePhase.tip && (
                    <div className="mt-4 rounded-xl border border-violet-400/25 bg-[#291B61]/70 px-3.5 py-2.5 flex items-center gap-3">
                      <FoxAvatar size={36} />
                      <p className="text-[12px] text-violet-100/90 leading-snug">
                        <strong className="text-white">Tip:</strong> {activePhase.tip}
                      </p>
                    </div>
                  )}

                  {/* CTA */}
                  <div
                    className={`mt-5 flex ${
                      activePhase.ctaDisabled ? "justify-center" : "justify-end"
                    }`}
                  >
                    <button
                      type="button"
                      disabled={activePhase.ctaDisabled}
                      onClick={() => onPhaseAction(activePhase.ctaAction)}
                      className={`inline-flex items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition-all ${
                        activePhase.ctaDisabled
                          ? "w-full py-2.5 px-5 border border-violet-400/28 bg-[#281A5E]/70 text-violet-200/75 cursor-not-allowed"
                          : "px-6 py-2.5 text-white riwi-glow-btn cursor-pointer active:scale-[0.98]"
                      }`}
                    >
                      {activePhase.ctaDisabled && <Lock className="w-3.5 h-3.5" />}
                      <span>{activePhase.ctaLabel}</span>
                      {!activePhase.ctaDisabled && <ArrowRight className="w-4 h-4 stroke-[2.4]" />}
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
