import React from "react";
import {
  Clock,
  Layers,
  Lock,
  AlertTriangle,
  Check,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Target,
  Brain,
  Handshake,
  FileUp,
  FileCheck2,
  Hourglass,
  CalendarClock,
  Sparkles,
  Trophy,
  FolderOpen,
} from "lucide-react";
import MascotFox from "../components/MascotFox.jsx";
import StageIcon from "../components/StageIcon.jsx";
import { REQUIRED_DOCUMENT_SLOTS } from "../data/documentsStore.js";
import { formatUpdateDate } from "../data/onboardingData.js";

function BaselineChecklistIcon({ darkMode }) {
  return (
    <div className="relative w-[92px] h-[98px] shrink-0 flex items-center justify-center">
      <div
        className={`pointer-events-none absolute inset-2 rounded-2xl blur-xl ${
          darkMode ? "bg-[#7C4DFF]/30" : "bg-[#7C4DFF]/18"
        }`}
      />
      <svg
        viewBox="0 0 100 106"
        fill="none"
        className="relative w-full h-full overflow-visible drop-shadow-[0_8px_20px_rgba(124,77,255,0.35)]"
      >
        <g transform="rotate(-7 46 50)">
          <rect
            x="10"
            y="10"
            width="66"
            height="80"
            rx="12"
            fill={darkMode ? "url(#docFillDark)" : "url(#docFillLight)"}
            stroke={darkMode ? "#9B7CFF" : "#7C4DFF"}
            strokeWidth="3.5"
          />
          <path
            d="M22 31 L26 35 L33 27"
            stroke={darkMode ? "#B49BFF" : "#7C4DFF"}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="40" y="29" width="24" height="5" rx="2.5" fill={darkMode ? "#A68BFF" : "#8B5CF6"} />

          <path
            d="M22 50 L26 54 L33 46"
            stroke={darkMode ? "#B49BFF" : "#7C4DFF"}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="40" y="48" width="24" height="5" rx="2.5" fill={darkMode ? "#A68BFF" : "#8B5CF6"} />

          <path
            d="M22 69 L26 73 L33 65"
            stroke={darkMode ? "#B49BFF" : "#7C4DFF"}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="40" y="67" width="18" height="5" rx="2.5" fill={darkMode ? "#A68BFF" : "#8B5CF6"} />
        </g>

        <circle
          cx="73"
          cy="76"
          r="21"
          fill="url(#badgeFill)"
          stroke={darkMode ? "#C4B5FD" : "#DDD6FE"}
          strokeWidth="2.5"
        />
        <rect x="63" y="75" width="4.5" height="10" rx="2" fill="#FFFFFF" />
        <rect x="70.5" y="69" width="4.5" height="16" rx="2" fill="#FFFFFF" />
        <rect x="78" y="65" width="4.5" height="20" rx="2" fill="#FFFFFF" />

        <defs>
          <linearGradient id="docFillDark" x1="10" y1="10" x2="76" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2B186B" stopOpacity="0.95" />
            <stop offset="1" stopColor="#1B0E47" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="docFillLight" x1="10" y1="10" x2="76" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#EFE9FF" />
          </linearGradient>
          <linearGradient id="badgeFill" x1="52" y1="55" x2="94" y2="97" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#6D28D9" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function UkFlagIcon() {
  return (
    <svg className="w-4 h-3 rounded-[2px] shrink-0" viewBox="0 0 60 36" aria-hidden="true">
      <rect width="60" height="36" fill="#012169" />
      <path d="M0 0L60 36M60 0L0 36" stroke="#FFF" strokeWidth="7" />
      <path d="M0 0L60 36M60 0L0 36" stroke="#C8102E" strokeWidth="3.6" />
      <path d="M30 0V36M0 18H60" stroke="#FFF" strokeWidth="11" />
      <path d="M30 0V36M0 18H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

export default function Inicio({
  phases = [],
  userDocuments = [],
  rejectedDocs = [],
  darkMode = true,
  onStartEvaluation,
  onGoDocuments,
  onPhaseAction,
}) {
  const completedPhases = phases.filter((p) => p.status === "completed");
  const activePhase = phases.find((p) => p.status === "active") || null;
  const allCompleted = phases.length > 0 && completedPhases.length === phases.length;
  const progressPct =
    phases.length === 0
      ? 0
      : Math.round((completedPhases.length / phases.length) * 100);

  const hasRejected = rejectedDocs.length > 0;
  const isExamsActive = activePhase?.systemKey === "exams";
  const isDocsActive = activePhase?.systemKey === "docs";
  const isContractActive = activePhase?.systemKey === "contract";

  const docsBySlot = {};
  for (const slot of REQUIRED_DOCUMENT_SLOTS) {
    docsBySlot[slot.id] = userDocuments.find((d) => d.slotId === slot.id) || null;
  }

  let subtitleText = "Demuestra tus conocimientos y avanza en tu perfil.";
  if (hasRejected) {
    subtitleText =
      "El staff dejó observaciones en tu documentación. Revisa y vuelve a subir los archivos rechazados.";
  } else if (allCompleted) {
    subtitleText =
      "¡Completaste todas las fases de tu proceso de ingreso en Riwi! Revisa tus documentos y tu progreso.";
  } else if (isDocsActive) {
    subtitleText =
      "¡Excelente avance en tus exámenes! Ahora sube tu documentación para continuar con tu ingreso.";
  } else if (isContractActive) {
    subtitleText =
      "Estás en la recta final: formaliza tu firma de contrato digital para iniciar tu bootcamp.";
  } else if (activePhase && !isExamsActive) {
    subtitleText = `Actualmente te encuentras en ${activePhase.title}. Revisa los detalles y continúa tu ruta.`;
  }

  let foxBubbleTitle = "¡Hola, bro!";
  let foxBubbleText =
    "Esta es tu evaluación Baseline. Hazla con calma, yo te acompaño en todo el proceso. 💜";
  if (hasRejected) {
    foxBubbleTitle = "¡Ojo con tus documentos!";
    foxBubbleText =
      "El staff rechazó uno o más archivos. Entra a Documentos, revisa el motivo y súbelos de nuevo para seguir avanzando.";
  } else if (allCompleted) {
    foxBubbleTitle = "¡Lo lograste, Coder!";
    foxBubbleText =
      "Completaste todas las fases de tu onboarding en Riwi. ¡Bienvenido oficialmente al bootcamp! 🚀";
  } else if (isDocsActive) {
    foxBubbleTitle = "¡Fase 1 superada!";
    foxBubbleText =
      "Tus exámenes ya están listos. Ahora sube tu cédula, certificado de estudios y hoja de vida en PDF. ¡Vas con toda!";
  } else if (isContractActive) {
    foxBubbleTitle = "¡Último paso!";
    foxBubbleText =
      "Tus documentos ya fueron enviados. Firma tu contrato digital para recibir tu bienvenida oficial y cronograma.";
  } else if (activePhase && !isExamsActive) {
    foxBubbleTitle = `Fase ${activePhase.order} activa`;
    foxBubbleText =
      activePhase.tip ||
      "Completa esta etapa para desbloquear automáticamente la siguiente fase de tu ruta.";
  }

  const chipSurface = darkMode
    ? "border-violet-400/25 bg-[#2A1966]/75 text-violet-100/95"
    : "border-violet-200 bg-violet-50/90 text-[#2b1762]";
  const ruleSurface = darkMode
    ? "border-violet-400/20 bg-[#231357]/75 text-violet-100/90"
    : "border-violet-200/80 bg-[#F6F3FF] text-[#35206b]";
  const dividerClass = darkMode ? "border-violet-400/18" : "border-violet-200/80";
  const bodyTextClass = darkMode ? "text-violet-100/85" : "text-[#412b78]";
  const strongTextClass = darkMode ? "text-white" : "text-[#1c103d]";

  return (
    <div className="relative flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 pt-1 flex-1">
      {/* Left main column */}
      <div className="flex-1 max-w-[700px] w-full pb-5 lg:pb-7 z-10">
        <h1 className="text-3xl sm:text-[42px] font-bold tracking-tight leading-tight">
          ¡Bienvenido a <span className={darkMode ? "text-[#8B5CF6]" : "text-[#6D28D9]"}>Riwi!</span>
        </h1>
        <p className={`mt-2 text-sm sm:text-[16px] ${bodyTextClass}`}>{subtitleText}</p>
        <div className="mt-3.5 h-[3.5px] w-16 rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.55)]" />

        {/* Dynamic Current Phase Progress Strip */}
        {phases.length > 0 && (
          <div
            className={`mt-5 riwi-hover-card rounded-2xl border px-4 py-3 backdrop-blur-md ${
              darkMode
                ? "border-violet-400/25 bg-[#180C42]/80"
                : "border-violet-200/90 bg-white/88 shadow-[0_8px_24px_rgba(67,32,158,0.06)]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider border ${
                    allCompleted
                      ? darkMode
                        ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
                        : "bg-emerald-100 border-emerald-300 text-emerald-800"
                      : darkMode
                        ? "bg-[#7C4DFF]/25 border-violet-300/45 text-violet-100"
                        : "bg-violet-100 border-violet-300 text-violet-800"
                  }`}
                >
                  {allCompleted ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      Onboarding completado
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      Fase {activePhase?.order} de {phases.length}
                    </>
                  )}
                </span>
                <span className={`font-semibold ${strongTextClass}`}>
                  {allCompleted ? "Todas las fases finalizadas" : activePhase?.name}
                </span>
              </div>
              <button
                type="button"
                onClick={onStartEvaluation}
                className={`inline-flex items-center gap-1 text-[11.5px] font-semibold bg-transparent border-0 p-0 cursor-pointer transition-colors ${
                  darkMode
                    ? "text-[#C4B5FD] hover:text-white"
                    : "text-violet-700 hover:text-violet-950"
                }`}
              >
                <span>Ver Mi progreso ({progressPct}%)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div
              className={`mt-2 h-1.5 w-full rounded-full overflow-hidden ${
                darkMode ? "bg-violet-400/20" : "bg-violet-200/80"
              }`}
            >
              <div
                className="h-full rounded-full riwi-progress-beam transition-all duration-500"
                style={{ width: `${Math.max(8, progressPct)}%` }}
              />
            </div>
          </div>
        )}

        {/* Rejected Documents Urgent Alert */}
        {hasRejected && (
          <div
            role="alert"
            className={`mt-4 rounded-2xl border px-4 sm:px-5 py-4 ${
              darkMode
                ? "border-rose-400/60 bg-gradient-to-r from-rose-950/80 via-[#2E0E3F]/92 to-[#190A38]/92 text-rose-50 shadow-[0_0_26px_rgba(244,63,94,0.25)]"
                : "border-rose-300 bg-gradient-to-r from-rose-50 via-[#FFF5F7] to-white text-rose-950 shadow-[0_12px_28px_rgba(225,29,72,0.1)]"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
                    darkMode
                      ? "bg-rose-500/25 border-rose-400/60 text-rose-200"
                      : "bg-rose-100 border-rose-300 text-rose-700"
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className={`text-[13.5px] font-bold ${darkMode ? "text-white" : "text-rose-950"}`}>
                    Debes volver a subir{" "}
                    {rejectedDocs.length === 1
                      ? "un documento rechazado"
                      : `${rejectedDocs.length} documentos rechazados`}
                  </div>
                  <p
                    className={`mt-0.5 text-[12px] leading-relaxed ${
                      darkMode ? "text-rose-100/90" : "text-rose-800"
                    }`}
                  >
                    {rejectedDocs
                      .map((d) =>
                        d.reviewReason ? `${d.title}: ${d.reviewReason}` : d.title
                      )
                      .join(" • ")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onGoDocuments}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 border border-rose-400/60 px-4 py-2 text-xs font-semibold text-white cursor-pointer transition-colors shadow-[0_6px_18px_rgba(225,29,72,0.35)]"
              >
                <span>Subir de nuevo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Main Card based on current active phase */}
        {allCompleted ? (
          /* ALL PHASES COMPLETED CARD */
          <div className="mt-5 riwi-glass-card rounded-[24px] p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div
                className={`w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 ${
                  darkMode
                    ? "bg-gradient-to-br from-emerald-500/35 to-[#7C4DFF]/35 border-emerald-400/55 text-emerald-200 shadow-[0_0_26px_rgba(16,185,129,0.35)]"
                    : "bg-gradient-to-br from-emerald-100 to-violet-100 border-emerald-300 text-emerald-700 shadow-sm"
                }`}
              >
                <Trophy className="w-8 h-8" />
              </div>
              <div className="flex-1 min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                    darkMode
                      ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
                      : "bg-emerald-100 border-emerald-300 text-emerald-800"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Proceso completado al 100%
                </span>
                <h2 className="mt-2.5 text-[23px] sm:text-[26px] font-bold tracking-tight leading-tight">
                  ¡Tu onboarding en Riwi está listo!
                </h2>
                <p className={`mt-1.5 text-[13px] leading-relaxed ${bodyTextClass}`}>
                  Has superado todas las etapas activas de ingreso. Mantente atento a tu correo
                  registrado para recibir tu bienvenida oficial y cronograma de inicio.
                </p>
              </div>
            </div>

            <div className={`mt-5 pt-4 border-t ${dividerClass} grid grid-cols-1 sm:grid-cols-3 gap-2.5`}>
              {completedPhases.map((phase) => (
                <div
                  key={phase.id}
                  className={`riwi-hover-card rounded-xl border px-3 py-2.5 flex items-center gap-2.5 ${
                    darkMode
                      ? "border-emerald-400/30 bg-emerald-500/10"
                      : "border-emerald-200 bg-emerald-50/90"
                  }`}
                >
                  <Check
                    className={`w-4 h-4 stroke-[2.8] shrink-0 ${
                      darkMode ? "text-emerald-300" : "text-emerald-600"
                    }`}
                  />
                  <span className={`text-xs font-semibold truncate ${strongTextClass}`}>
                    {phase.name}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onStartEvaluation}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[13.5px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
              >
                <span>Ver mi progreso</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onGoDocuments}
                className={`inline-flex items-center gap-2 rounded-full border px-6 py-2.5 text-[13.5px] font-semibold cursor-pointer transition-colors ${
                  darkMode
                    ? "border-violet-300/40 bg-[#251560]/85 hover:bg-violet-600/35 text-violet-100"
                    : "border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-900"
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                <span>Ver mis documentos</span>
              </button>
            </div>
          </div>
        ) : isExamsActive || !activePhase ? (
          /* PHASE 1: EVALUACIÓN BASELINE */
          <div className="mt-5 riwi-glass-card rounded-[24px] p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-6">
              <BaselineChecklistIcon darkMode={darkMode} />

              <div className="flex-1 min-w-0">
                <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight leading-tight">
                  Evaluación Baseline
                </h2>

                <div className="mt-3 flex flex-wrap gap-2 text-[11.5px]">
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${chipSurface}`}>
                    <Clock className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                    180 min (3 horas)
                  </span>
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${chipSurface}`}>
                    <Layers className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                    2 evaluaciones (Lógica + Competencias)
                  </span>
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${chipSurface}`}>
                    <Lock className={`w-3.5 h-3.5 ${darkMode ? "text-amber-400" : "text-amber-600"}`} />
                    Desbloqueo progresivo
                  </span>
                </div>

                <div className={`mt-2.5 flex items-center gap-2 text-[12px] ${bodyTextClass}`}>
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-amber-400" : "text-amber-600"}`}
                  />
                  <span>El temporizador corre de forma continua una vez iniciada cada prueba.</span>
                </div>

                <div className="mt-3.5">
                  <div className={`text-[13px] font-semibold mb-2 ${strongTextClass}`}>
                    Esta evaluación medirá tu nivel actual en:
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <span
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${chipSurface}`}
                    >
                      <span>🧠</span>
                      <span>Lógica</span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${chipSurface}`}
                    >
                      <UkFlagIcon />
                      <span>Inglés</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className={`mt-5 pt-4 border-t ${dividerClass}`}>
              <div className={`text-[14px] font-bold mb-2.5 ${strongTextClass}`}>
                ¿Cómo funciona?
              </div>
              <ul className={`space-y-2 text-[13px] ${bodyTextClass}`}>
                {[
                  "Responde una serie de preguntas de opción múltiple.",
                  "Recibe retroalimentación al finalizar.",
                  "Descubre tus resultados y recomendaciones.",
                ].map((step) => (
                  <li key={step} className="flex items-center gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-[#7C5CFF] flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(124,92,255,0.5)]">
                      <Check className="w-2.5 h-2.5 text-white stroke-[3.2]" />
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4">
              <div className={`text-[13.5px] font-bold mb-2.5 ${strongTextClass}`}>
                Reglas clave para la prueba:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11.5px]">
                <div className={`riwi-hover-card flex items-center gap-2 rounded-lg border px-3 py-2 ${ruleSurface}`}>
                  <Handshake className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-amber-300" : "text-amber-600"}`} />
                  <span>
                    <strong className={strongTextClass}>Honestidad:</strong> Responde con sinceridad y
                    autenticidad.
                  </span>
                </div>
                <div className={`riwi-hover-card flex items-center gap-2 rounded-lg border px-3 py-2 ${ruleSurface}`}>
                  <Target className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-rose-400" : "text-rose-600"}`} />
                  <span>
                    <strong className={strongTextClass}>Concentración:</strong> Evita distracciones y
                    entornos ruidosos.
                  </span>
                </div>
                <div className={`riwi-hover-card flex items-center gap-2 rounded-lg border px-3 py-2 ${ruleSurface}`}>
                  <Brain className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-pink-300" : "text-fuchsia-600"}`} />
                  <span>
                    <strong className={strongTextClass}>Autonomía:</strong> Sin herramientas externas ni
                    IA.
                  </span>
                </div>
                <div className={`riwi-hover-card flex items-center gap-2 rounded-lg border px-3 py-2 ${ruleSurface}`}>
                  <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-sky-300" : "text-sky-600"}`} />
                  <span>
                    <strong className={strongTextClass}>Responsabilidad:</strong> Prueba individual, sin
                    plagio.
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <div className="relative inline-flex items-center">
                <svg
                  width="26"
                  height="24"
                  viewBox="0 0 26 24"
                  fill="none"
                  className={`pointer-events-none hidden sm:block absolute -left-8 top-0 ${
                    darkMode ? "text-[#9B7CFF]" : "text-violet-500"
                  }`}
                >
                  <path d="M15 3 L19 10" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M4 13 L12 16" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                </svg>
                <button
                  type="button"
                  onClick={onStartEvaluation}
                  className="inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-[14px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
                >
                  <span>Comenzar evaluación</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.4]" />
                </button>
              </div>
            </div>
          </div>
        ) : isDocsActive ? (
          /* PHASE 2: CARGA DE DOCUMENTOS */
          <div className="mt-5 riwi-glass-card rounded-[24px] p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div
                className={`w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 ${
                  hasRejected
                    ? darkMode
                      ? "bg-rose-500/25 border-rose-400/60 text-rose-200 shadow-[0_0_24px_rgba(244,63,94,0.35)]"
                      : "bg-rose-100 border-rose-300 text-rose-700"
                    : "bg-gradient-to-br from-[#7E52FF] to-[#5625C9] border-violet-200/70 text-white shadow-[0_0_24px_rgba(124,77,255,0.4)]"
                }`}
              >
                {hasRejected ? <AlertTriangle className="w-8 h-8" /> : <FileUp className="w-8 h-8" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                      darkMode
                        ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
                        : "bg-emerald-100 border-emerald-300 text-emerald-800"
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                    Exámenes completados
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border ${
                      hasRejected
                        ? darkMode
                          ? "bg-rose-500/25 border-rose-400/55 text-rose-100"
                          : "bg-rose-100 border-rose-300 text-rose-800"
                        : darkMode
                          ? "bg-[#7C4DFF]/25 border-violet-300/45 text-violet-100"
                          : "bg-violet-100 border-violet-300 text-violet-800"
                    }`}
                  >
                    {activePhase.badge}
                  </span>
                </div>

                <h2 className="mt-2.5 text-[22px] sm:text-[26px] font-bold tracking-tight leading-tight">
                  {activePhase.title}
                </h2>
                <p className={`mt-1.5 text-[13px] leading-relaxed ${bodyTextClass}`}>
                  {activePhase.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-2 text-[11.5px]">
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${chipSurface}`}>
                    <Hourglass className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                    Respuesta: {activePhase.estimatedResponseTime}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${chipSurface}`}>
                    <CalendarClock className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                    Actualizado: {formatUpdateDate(activePhase.updatedAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Required Documents Checklist */}
            <div className={`mt-5 pt-4 border-t ${dividerClass}`}>
              <div className={`text-[13.5px] font-bold mb-2.5 ${strongTextClass}`}>
                Estado de tus documentos obligatorios:
              </div>
              <div className="space-y-2">
                {REQUIRED_DOCUMENT_SLOTS.map((slot) => {
                  const doc = docsBySlot[slot.id];
                  const isRej = doc?.status === "rejected";
                  const isOk = doc && !isRej;
                  return (
                    <div
                      key={slot.id}
                      className={`riwi-hover-card rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs ${
                        isRej
                          ? darkMode
                            ? "border-rose-400/50 bg-rose-950/35 text-rose-100"
                            : "border-rose-300 bg-rose-50 text-rose-950"
                          : isOk
                            ? darkMode
                              ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-100"
                              : "border-emerald-300 bg-emerald-50 text-emerald-950"
                            : ruleSurface
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isRej ? (
                          <AlertTriangle className={`w-4 h-4 shrink-0 ${darkMode ? "text-rose-300" : "text-rose-600"}`} />
                        ) : isOk ? (
                          <FileCheck2 className={`w-4 h-4 shrink-0 ${darkMode ? "text-emerald-300" : "text-emerald-600"}`} />
                        ) : (
                          <FileUp className={`w-4 h-4 shrink-0 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                        )}
                        <div className="min-w-0">
                          <div className={`font-semibold truncate ${strongTextClass}`}>{slot.title}</div>
                          {isRej && doc.reviewReason && (
                            <div className={`text-[11px] truncate ${darkMode ? "text-rose-200" : "text-rose-700"}`}>
                              Motivo: {doc.reviewReason}
                            </div>
                          )}
                          {isOk && (
                            <div className="text-[11px] opacity-80 truncate">{doc.fileName}</div>
                          )}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border ${
                          isRej
                            ? darkMode
                              ? "border-rose-400/55 bg-rose-500/25 text-rose-100"
                              : "border-rose-300 bg-rose-100 text-rose-800"
                            : doc?.status === "approved"
                              ? darkMode
                                ? "border-emerald-400/50 bg-emerald-500/25 text-emerald-100"
                                : "border-emerald-300 bg-emerald-100 text-emerald-800"
                              : isOk
                                ? darkMode
                                  ? "border-sky-400/40 bg-sky-500/20 text-sky-100"
                                  : "border-sky-300 bg-sky-100 text-sky-800"
                                : darkMode
                                  ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                                  : "border-amber-300 bg-amber-100 text-amber-900"
                        }`}
                      >
                        {isRej
                          ? "Rechazado"
                          : doc?.status === "approved"
                            ? "Aprobado"
                            : doc?.status === "in_review"
                              ? "En revisión"
                              : isOk
                                ? "Cargado"
                                : "Pendiente"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onGoDocuments}
                className={`inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-[14px] font-semibold text-white cursor-pointer transition-all active:scale-[0.98] ${
                  hasRejected
                    ? "bg-rose-600 hover:bg-rose-700 border border-rose-400/60 shadow-[0_8px_22px_rgba(225,29,72,0.4)]"
                    : "riwi-glow-btn"
                }`}
              >
                <span>
                  {hasRejected ? "Corregir y subir documentos" : "Ir a cargar documentos"}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </button>
            </div>
          </div>
        ) : (
          /* PHASE 3 (FIRMA DE CONTRATO) OR CUSTOM ADMIN STAGE */
          <div className="mt-5 riwi-glass-card rounded-[24px] p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7E52FF] to-[#5625C9] border border-violet-200/70 flex items-center justify-center text-white shadow-[0_0_24px_rgba(124,77,255,0.4)] shrink-0">
                <StageIcon name={activePhase.icon} className="w-8 h-8" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {completedPhases.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                        darkMode
                          ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
                          : "bg-emerald-100 border-emerald-300 text-emerald-800"
                      }`}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                      {completedPhases.length} {completedPhases.length === 1 ? "fase completada" : "fases completadas"}
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                      darkMode
                        ? "bg-[#7C4DFF]/25 border-violet-300/45 text-violet-100"
                        : "bg-violet-100 border-violet-300 text-violet-800"
                    }`}
                  >
                    {activePhase.badge}
                  </span>
                </div>

                <h2 className="mt-2.5 text-[22px] sm:text-[26px] font-bold tracking-tight leading-tight">
                  {activePhase.title}
                </h2>
                <p className={`mt-1.5 text-[13px] leading-relaxed ${bodyTextClass}`}>
                  {activePhase.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-2 text-[11.5px]">
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${chipSurface}`}>
                    <Hourglass className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                    Respuesta: {activePhase.estimatedResponseTime}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${chipSurface}`}>
                    <CalendarClock className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                    Actualizado: {formatUpdateDate(activePhase.updatedAt)}
                  </span>
                </div>
              </div>
            </div>

            {activePhase.checklist && activePhase.checklist.length > 0 && (
              <div className={`mt-5 pt-4 border-t ${dividerClass}`}>
                <div className={`text-[13.5px] font-bold mb-2.5 ${strongTextClass}`}>
                  {activePhase.prepTitle || "QUÉ NECESITARÁS"}
                </div>
                <ul className={`space-y-2 text-[13px] ${bodyTextClass}`}>
                  {activePhase.checklist.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="w-4 h-4 rounded-full bg-[#7C5CFF] flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(124,92,255,0.5)]">
                        <Check className="w-2.5 h-2.5 text-white stroke-[3.2]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Highlighted Next Step Box */}
            <div
              className={`mt-4 rounded-2xl border px-4 py-3.5 ${
                darkMode
                  ? "border-[#A78BFA]/55 bg-gradient-to-r from-[#6B3BF0]/30 via-[#2E1778]/85 to-[#1A0D48]/90"
                  : "border-violet-300 bg-gradient-to-r from-[#EFE9FF] via-[#F7F4FF] to-white"
              }`}
            >
              <div
                className={`text-[10.5px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${
                  darkMode ? "text-violet-200" : "text-violet-700"
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${darkMode ? "text-[#C4B5FD]" : "text-violet-600"}`} />
                Próximo paso
              </div>
              <p className={`mt-1 text-[12.5px] leading-relaxed ${bodyTextClass}`}>
                {activePhase.nextStepDescription}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onPhaseAction ? onPhaseAction(activePhase.id) : onStartEvaluation()
                }
                className="inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-[14px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
              >
                <span>{activePhase.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </button>
              <button
                type="button"
                onClick={onStartEvaluation}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-[13px] font-semibold cursor-pointer transition-colors ${
                  darkMode
                    ? "border-violet-300/35 bg-[#251560]/80 hover:bg-violet-600/35 text-violet-100"
                    : "border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-900"
                }`}
              >
                <span>Ver detalle en Mi progreso</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Mascot Fox resting flush on top of bottom tip bar */}
      <div className="w-full lg:w-auto flex justify-center lg:justify-end shrink-0 lg:-mr-12 lg:-ml-10 z-20">
        <MascotFox
          pose="inicio"
          darkMode={darkMode}
          bubbleTitle={foxBubbleTitle}
          bubbleIcon="sparkle"
          bubbleText={foxBubbleText}
        />
      </div>
    </div>
  );
}
