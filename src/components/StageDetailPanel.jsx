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
  AlertTriangle,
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
  darkMode = true,
  onPhaseAction,
  onSelectPhase,
  onOpenRouteModal,
}) {
  if (!phase) return null;

  const isCompleted = phase.status === "completed";
  const isActive = phase.status === "active";
  const isLocked = phase.status === "locked";
  const isRejected = Boolean(phase.hasRejectionWarning);
  const isInline = variant === "inline";

  const statusBadgeClass = isRejected
    ? darkMode
      ? "bg-rose-500/22 border-rose-400/55 text-rose-100"
      : "bg-rose-100 border-rose-300 text-rose-800"
    : isCompleted
      ? darkMode
        ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
        : "bg-emerald-100 border-emerald-300 text-emerald-800"
      : isActive
        ? darkMode
          ? "bg-[#3A2580]/90 border-violet-300/45 text-violet-100"
          : "bg-violet-100 border-violet-300 text-violet-900"
        : darkMode
          ? "bg-[#2C1C63]/90 border-violet-400/25 text-violet-200/85"
          : "bg-slate-100 border-slate-300 text-slate-700";

  const nextStepCardClass = isRejected
    ? darkMode
      ? "border-rose-400/60 bg-gradient-to-br from-rose-950/65 via-[#30103E]/90 to-[#1B0B3B]/95 shadow-[0_0_28px_rgba(244,63,94,0.28)]"
      : "border-rose-300 bg-gradient-to-br from-rose-50 via-[#FFF5F7] to-white shadow-[0_10px_26px_rgba(225,29,72,0.1)]"
    : isCompleted
      ? darkMode
        ? "border-emerald-400/45 bg-gradient-to-br from-emerald-500/18 via-[#1E134F]/90 to-[#160B3B]/95 shadow-[0_0_26px_rgba(16,185,129,0.2)]"
        : "border-emerald-300 bg-gradient-to-br from-emerald-50 via-[#F2FDF7] to-white shadow-[0_10px_24px_rgba(16,185,129,0.1)]"
      : isActive
        ? darkMode
          ? "border-[#A78BFA]/70 bg-gradient-to-br from-[#6B3BF0]/35 via-[#321982]/85 to-[#1B0E4A]/95 shadow-[0_0_32px_rgba(124,77,255,0.34)]"
          : "border-violet-300 bg-gradient-to-br from-[#EFE9FF] via-[#F7F4FF] to-white shadow-[0_12px_28px_rgba(109,40,217,0.12)]"
        : darkMode
          ? "border-amber-400/35 bg-gradient-to-br from-amber-500/12 via-[#24145A]/85 to-[#170B3D]/95 shadow-[0_0_22px_rgba(245,158,11,0.14)]"
          : "border-amber-300/80 bg-gradient-to-br from-amber-50/90 via-[#FFFDF5] to-white shadow-[0_8px_20px_rgba(217,119,6,0.08)]";

  return (
    <motion.section
      key={`${phase.id}-${phase.status}-${variant}`}
      initial={{ opacity: 0, y: isInline ? 6 : 0, x: isInline ? 0 : 8 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.18 }}
      aria-label={`Detalle de etapa: ${phase.name}`}
      className={
        isInline
          ? `riwi-glass-card rounded-[22px] p-5 sm:p-6 ${darkMode ? "text-white" : "text-[#1c103d]"}`
          : `rounded-[20px] border p-5 sm:p-6 ${
              darkMode
                ? "border-violet-400/28 bg-[#1F124E]/80 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "border-violet-200/90 bg-white/95 text-[#1c103d] shadow-[0_14px_34px_rgba(67,32,158,0.08)]"
            }`
      }
    >
      {/* Top Header: Icon + Status & Category + Optional Route Map Button */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 ${
              isRejected
                ? darkMode
                  ? "bg-rose-500/25 border-rose-400/60 text-rose-100"
                  : "bg-rose-100 border-rose-300 text-rose-700"
                : isActive
                  ? "bg-gradient-to-br from-[#7E52FF] to-[#5625C9] border-violet-200/75 text-white shadow-[0_0_18px_rgba(124,77,255,0.45)]"
                  : isCompleted
                    ? darkMode
                      ? "bg-emerald-500/20 border-emerald-400/55 text-emerald-200"
                      : "bg-emerald-100 border-emerald-300 text-emerald-700"
                    : darkMode
                      ? "bg-[#231457] border-violet-400/30 text-violet-300"
                      : "bg-violet-100 border-violet-200 text-violet-700"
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
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium ${
                  darkMode
                    ? "border-violet-400/25 bg-white/[0.05] text-violet-200/90"
                    : "border-violet-200 bg-violet-50 text-violet-800"
                }`}
              >
                {getCategoryLabel(phase.category)}
              </span>
            </div>

            <h3 className="mt-2 text-[19px] sm:text-[21px] font-bold tracking-tight leading-snug">
              {phase.title}
            </h3>
            {phase.subtitle && (
              <p
                className={`mt-0.5 text-[12px] ${
                  darkMode ? "text-violet-200/75" : "text-[#584290]"
                }`}
              >
                {phase.subtitle}
              </p>
            )}
          </div>
        </div>

        {isInline && onOpenRouteModal && (
          <button
            type="button"
            onClick={() => onOpenRouteModal(phase.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors shrink-0 ${
              darkMode
                ? "border-violet-400/35 bg-[#261563]/85 text-violet-100 hover:bg-violet-600/40 hover:border-violet-300"
                : "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100 hover:border-violet-400"
            }`}
          >
            <Compass className={`w-3.5 h-3.5 ${darkMode ? "text-[#A78BFA]" : "text-violet-600"}`} />
            <span>Ver mapa de ruta</span>
          </button>
        )}
      </div>

      {/* Filter Description */}
      <div
        className={`mt-4 pt-3.5 border-t ${
          darkMode ? "border-violet-400/18" : "border-violet-200/80"
        }`}
      >
        <div
          className={`text-[11px] font-bold tracking-wider uppercase ${
            darkMode ? "text-[#A78BFA]" : "text-violet-700"
          }`}
        >
          Descripción del filtro
        </div>
        <p
          className={`mt-1.5 text-[13px] leading-relaxed ${
            darkMode ? "text-violet-100/90" : "text-[#35206b]"
          }`}
        >
          {phase.description}
        </p>
      </div>

      {/* Estimated Response Time & Update Date */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          className={`riwi-hover-card rounded-xl border px-3.5 py-2.5 flex items-center gap-3 ${
            darkMode
              ? "border-violet-400/25 bg-[#190D44]/80"
              : "border-violet-200/90 bg-[#F6F3FF]"
          }`}
        >
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              darkMode
                ? "bg-[#7C4DFF]/20 border-violet-400/30 text-[#B49BFF]"
                : "bg-violet-100 border-violet-300/70 text-violet-700"
            }`}
          >
            <Hourglass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div
              className={`text-[10.5px] font-semibold uppercase tracking-wider ${
                darkMode ? "text-violet-300/75" : "text-violet-700/80"
              }`}
            >
              Tiempo estimado de respuesta
            </div>
            <div className="mt-0.5 text-[13px] font-bold truncate">
              {phase.estimatedResponseTime}
            </div>
          </div>
        </div>

        <div
          className={`riwi-hover-card rounded-xl border px-3.5 py-2.5 flex items-center gap-3 ${
            darkMode
              ? "border-violet-400/25 bg-[#190D44]/80"
              : "border-violet-200/90 bg-[#F6F3FF]"
          }`}
        >
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              darkMode
                ? "bg-[#7C4DFF]/20 border-violet-400/30 text-[#B49BFF]"
                : "bg-violet-100 border-violet-300/70 text-violet-700"
            }`}
          >
            <CalendarClock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div
              className={`text-[10.5px] font-semibold uppercase tracking-wider ${
                darkMode ? "text-violet-300/75" : "text-violet-700/80"
              }`}
            >
              Fecha de actualización
            </div>
            <div className="mt-0.5 text-[13px] font-bold truncate">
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
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] ${
                  darkMode
                    ? "border-violet-400/25 bg-[#2A1C63]/75 text-violet-100"
                    : "border-violet-200 bg-violet-50/90 text-violet-900"
                }`}
              >
                <ChipIcon
                  className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`}
                />
                {chip.label}
              </span>
            );
          })}
        </div>
      )}

      {/* Checklist */}
      {phase.checklist && phase.checklist.length > 0 && (
        <div className="mt-4">
          <div
            className={`text-[11px] font-bold tracking-wider uppercase ${
              darkMode ? "text-[#A78BFA]" : "text-violet-700"
            }`}
          >
            {phase.prepTitle}
          </div>
          <ul
            className={`mt-2 space-y-1.5 text-[12.5px] ${
              darkMode ? "text-violet-100/90" : "text-[#35206b]"
            }`}
          >
            {phase.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check
                  className={`w-3.5 h-3.5 mt-0.5 stroke-[2.6] shrink-0 ${
                    darkMode ? "text-[#9B7CFF]" : "text-violet-600"
                  }`}
                />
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
                  isRejected
                    ? "bg-rose-500 border-rose-300/60 text-white shadow-[0_0_12px_rgba(244,63,94,0.5)]"
                    : isCompleted
                      ? darkMode
                        ? "bg-emerald-500/25 border-emerald-300/50 text-emerald-100"
                        : "bg-emerald-600 border-emerald-500 text-white"
                      : isActive
                        ? "bg-[#7C4DFF] border-violet-300/60 text-white shadow-[0_0_12px_rgba(124,77,255,0.45)]"
                        : darkMode
                          ? "bg-amber-500/20 border-amber-300/45 text-amber-100"
                          : "bg-amber-100 border-amber-300 text-amber-900"
                }`}
              >
                {isRejected ? (
                  <AlertTriangle className="w-3 h-3" />
                ) : isCompleted ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : isLocked ? (
                  <Lock className="w-3 h-3" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                {isRejected ? "Acción requerida" : "Próximo paso"}
              </span>
            </div>

            <h4
              className={`mt-2 text-[14.5px] font-bold leading-snug ${
                darkMode ? "text-white" : "text-[#1c103d]"
              }`}
            >
              {phase.nextStepTitle}
            </h4>
            <p
              className={`mt-1 text-[12.5px] leading-relaxed ${
                darkMode ? "text-violet-100/90" : "text-[#3b2575]"
              }`}
            >
              {phase.nextStepDescription}
            </p>
          </div>

          <div className="shrink-0">
            {(isActive || isRejected) && onPhaseAction ? (
              <button
                type="button"
                onClick={() => onPhaseAction(phase.ctaAction)}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-semibold text-white cursor-pointer transition-all active:scale-[0.98] ${
                  isRejected
                    ? "bg-rose-600 hover:bg-rose-700 border border-rose-400/60 shadow-[0_8px_20px_rgba(225,29,72,0.35)]"
                    : "riwi-glow-btn"
                }`}
              >
                <span>{phase.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </button>
            ) : isCompleted && phase.nextStageId && onSelectPhase ? (
              <button
                type="button"
                onClick={() => onSelectPhase(phase.nextStageId)}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-[12.5px] font-semibold cursor-pointer transition-colors ${
                  darkMode
                    ? "border-emerald-300/50 bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-50"
                    : "border-emerald-400 bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                <span>Ver siguiente fase</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : isLocked && phase.prevStageId && onSelectPhase ? (
              <button
                type="button"
                onClick={() => onSelectPhase(phase.prevStageId)}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[12px] font-semibold cursor-pointer transition-colors ${
                  darkMode
                    ? "border-violet-300/35 bg-[#2A1B66]/85 hover:bg-[#382585] text-violet-100"
                    : "border-violet-300 bg-white hover:bg-violet-50 text-violet-900"
                }`}
              >
                <Lock className={`w-3.5 h-3.5 ${darkMode ? "text-amber-300" : "text-amber-600"}`} />
                <span>Ver etapa previa</span>
              </button>
            ) : (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold ${
                  darkMode
                    ? "border-emerald-400/40 bg-emerald-500/18 text-emerald-200"
                    : "border-emerald-300 bg-emerald-100 text-emerald-800"
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                {phase.ctaLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Fox Tip (shown in modal) */}
      {phase.tip && !isInline && (
        <div
          className={`mt-3.5 rounded-xl border px-3.5 py-2.5 flex items-center gap-3 ${
            darkMode
              ? "border-violet-400/25 bg-[#291B61]/70 text-violet-100/90"
              : "border-violet-200 bg-violet-50/90 text-[#35206b]"
          }`}
        >
          <FoxAvatar size={36} />
          <p className="text-[12px] leading-snug">
            <strong className={darkMode ? "text-white" : "text-[#1c103d]"}>Tip:</strong> {phase.tip}
          </p>
        </div>
      )}
    </motion.section>
  );
}
