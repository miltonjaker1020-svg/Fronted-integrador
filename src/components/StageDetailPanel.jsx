import React from "react";
import { motion } from "framer-motion";
import {
  Clock,
  CalendarClock,
  Hourglass,
  Sparkles,
  Check,
  Lock,
  ArrowRight,
  LockOpen,
  FileText,
  ShieldCheck,
  PenTool,
  UserCheck,
  Compass,
  CheckCircle2,
} from "lucide-react";
import StageIcon from "./StageIcon.jsx";
import { FoxAvatar } from "./MascotFox.jsx";
import {
  formatUpdateDate,
  getCategoryLabel,
} from "../data/onboardingData.js";

const CHIP_ICONS = {
  clock: Clock,
  "lock-open": LockOpen,
  "file-text": FileText,
  "shield-check": ShieldCheck,
  "pen-tool": PenTool,
  "user-check": UserCheck,
};

export default function StageDetailPanel({
  phase,
  variant = "inline", // "inline" | "modal"
  onPhaseAction,
  onSelectPhase,
  onOpenRouteModal,
}) {
  if (!phase) return null;

  const isCompleted = phase.status === "completed";
  const isActive = phase.status === "active";
  const isLocked = phase.status === "locked";
  const isInline = variant === "inline";

  const statusBadgeClass = isCompleted
    ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
    : isActive
      ? "bg-[#3A2580]/90 border-violet-300/45 text-violet-100"
      : "bg-[#2C1C63]/90 border-violet-400/25 text-violet-200/85";

  const nextStepCardClass = isCompleted
    ? "border-emerald-400/45 bg-gradient-to-br from-emerald-500/18 via-[#1E134F]/90 to-[#160B3B]/95 shadow-[0_0_26px_rgba(16,185,129,0.2)]"
    : isActive
      ? "border-[#A78BFA]/70 bg-gradient-to-br from-[#6B3BF0]/35 via-[#321982]/85 to-[#1B0E4A]/95 shadow-[0_0_32px_rgba(124,77,255,0.34)]"
      : "border-amber-400/35 bg-gradient-to-br from-amber-500/12 via-[#24145A]/85 to-[#170B3D]/95 shadow-[0_0_22px_rgba(245,158,11,0.14)]";

  return (
    <motion.section
      key={`${phase.id}-${phase.status}-${variant}`}
      initial={{ opacity: 0, y: isInline ? 6 : 0, x: isInline ? 0 : 8 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.18 }}
      aria-label={`Detalle de etapa: ${phase.name}`}
      className={
        isInline
          ? "riwi-glass-card rounded-[22px] p-5 sm:p-6 text-white"
          : "rounded-[20px] border border-violet-400/28 bg-[#1F124E]/80 p-5 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      }
    >
      {/* Top Header: Icon + Status & Category + Optional Route Map Button */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 ${
              isActive
                ? "bg-gradient-to-br from-[#7E52FF] to-[#5625C9] border-violet-200/75 text-white shadow-[0_0_18px_rgba(124,77,255,0.5)]"
                : isCompleted
                  ? "bg-emerald-500/20 border-emerald-400/55 text-emerald-200"
                  : "bg-[#231457] border-violet-400/30 text-violet-300"
            }`}
          >
            <StageIcon name={phase.icon} className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-semibold border ${statusBadgeClass}`}
              >
                {phase.badge}
              </span>
              <span className="inline-flex items-center rounded-full border border-violet-400/25 bg-white/[0.05] px-2.5 py-0.5 text-[10.5px] font-medium text-violet-200/90">
                {getCategoryLabel(phase.category)}
              </span>
            </div>

            <h3 className="mt-2 text-[19px] sm:text-[21px] font-bold text-white tracking-tight leading-snug">
              {phase.title}
            </h3>
            {phase.subtitle && (
              <p className="mt-0.5 text-[12px] text-violet-200/75">{phase.subtitle}</p>
            )}
          </div>
        </div>

        {isInline && onOpenRouteModal && (
          <button
            type="button"
            onClick={() => onOpenRouteModal(phase.id)}
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-[#261563]/85 px-3.5 py-1.5 text-[11.5px] font-semibold text-violet-100 hover:bg-violet-600/40 hover:border-violet-300 cursor-pointer transition-colors shrink-0"
          >
            <Compass className="w-3.5 h-3.5 text-[#A78BFA]" />
            <span>Ver mapa de ruta</span>
          </button>
        )}
      </div>

      {/* Filter Description */}
      <div className="mt-4 pt-3.5 border-t border-violet-400/18">
        <div className="text-[11px] font-bold tracking-wider uppercase text-[#A78BFA]">
          Descripción del filtro
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-violet-100/90">
          {phase.description}
        </p>
      </div>

      {/* Estimated Response Time & Update Date */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-violet-400/25 bg-[#190D44]/80 px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7C4DFF]/20 border border-violet-400/30 flex items-center justify-center text-[#B49BFF] shrink-0">
            <Hourglass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-violet-300/75">
              Tiempo estimado de respuesta
            </div>
            <div className="mt-0.5 text-[13px] font-bold text-white truncate">
              {phase.estimatedResponseTime}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-violet-400/25 bg-[#190D44]/80 px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7C4DFF]/20 border border-violet-400/30 flex items-center justify-center text-[#B49BFF] shrink-0">
            <CalendarClock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-violet-300/75">
              Fecha de actualización
            </div>
            <div className="mt-0.5 text-[13px] font-bold text-white truncate">
              {formatUpdateDate(phase.updatedAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Chips */}
      {phase.chips && phase.chips.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-2">
          {phase.chips.map((chip) => {
            const ChipIcon = CHIP_ICONS[chip.icon] || Clock;
            return (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/25 bg-[#2A1C63]/75 px-2.5 py-1 text-[11.5px] text-violet-100"
              >
                <ChipIcon className="w-3.5 h-3.5 text-violet-300" />
                {chip.label}
              </span>
            );
          })}
        </div>
      )}

      {/* Checklist */}
      {phase.checklist && phase.checklist.length > 0 && (
        <div className="mt-4">
          <div className="text-[11px] font-bold tracking-wider uppercase text-[#A78BFA]">
            {phase.prepTitle}
          </div>
          <ul className="mt-2 space-y-1.5 text-[12.5px] text-violet-100/90">
            {phase.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 mt-0.5 text-[#9B7CFF] stroke-[2.6] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Highlighted "Next Step" Card */}
      <div className={`mt-4 rounded-2xl border p-4 transition-all ${nextStepCardClass}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider border ${
                  isCompleted
                    ? "bg-emerald-500/25 border-emerald-300/50 text-emerald-100"
                    : isActive
                      ? "bg-[#8B5CF6] border-violet-200/60 text-white shadow-[0_0_12px_rgba(139,92,246,0.75)]"
                      : "bg-amber-500/20 border-amber-300/45 text-amber-100"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : isLocked ? (
                  <Lock className="w-3 h-3" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                Próximo paso
              </span>
            </div>

            <h4 className="mt-2 text-[14.5px] font-bold text-white leading-snug">
              {phase.nextStepTitle}
            </h4>
            <p className="mt-1 text-[12.5px] leading-relaxed text-violet-100/90">
              {phase.nextStepDescription}
            </p>
          </div>

          <div className="shrink-0">
            {isActive && onPhaseAction ? (
              <button
                type="button"
                onClick={() => onPhaseAction(phase.ctaAction)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
              >
                <span>{phase.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </button>
            ) : isCompleted && phase.nextStageId && onSelectPhase ? (
              <button
                type="button"
                onClick={() => onSelectPhase(phase.nextStageId)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-emerald-300/50 bg-emerald-500/25 hover:bg-emerald-500/35 px-4 py-2.5 text-[12.5px] font-semibold text-emerald-50 cursor-pointer transition-colors"
              >
                <span>Ver siguiente fase</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : isLocked && phase.prevStageId && onSelectPhase ? (
              <button
                type="button"
                onClick={() => onSelectPhase(phase.prevStageId)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-violet-300/35 bg-[#2A1B66]/85 hover:bg-[#382585] px-4 py-2 text-[12px] font-semibold text-violet-100 cursor-pointer transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-amber-300" />
                <span>Ver etapa previa</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/18 px-3.5 py-2 text-[12px] font-semibold text-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                {phase.ctaLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Fox Tip (shown in modal or when distinct from next step) */}
      {phase.tip && !isInline && (
        <div className="mt-3.5 rounded-xl border border-violet-400/25 bg-[#291B61]/70 px-3.5 py-2.5 flex items-center gap-3">
          <FoxAvatar size={36} />
          <p className="text-[12px] text-violet-100/90 leading-snug">
            <strong className="text-white">Tip:</strong> {phase.tip}
          </p>
        </div>
      )}
    </motion.section>
  );
}
