import React, { useState, useEffect } from "react";
import {
  Lock,
  Check,
  Zap,
  ArrowRight,
  Clock,
  Settings,
  AlertTriangle,
} from "lucide-react";
import MascotFox from "../components/MascotFox.jsx";
import StageIcon from "../components/StageIcon.jsx";
import StageDetailPanel from "../components/StageDetailPanel.jsx";

export default function MiProgreso({
  phases,
  englishDone,
  docsUploaded,
  rejectedDocs = [],
  darkMode = true,
  routeModalOpen = false,
  onOpenRouteModal,
  onCompleteEnglish,
  onUploadDocs,
  onPhaseAction,
}) {
  const completedCount = phases.filter((p) => p.status === "completed").length;
  const activePhase = phases.find((p) => p.status === "active") || phases[0];
  const nextLockedPhase = phases.find((p) => p.status === "locked");

  const [selectedPhaseId, setSelectedPhaseId] = useState(
    () => activePhase?.id || phases[0]?.id || null
  );

  useEffect(() => {
    if (!phases.length) {
      setSelectedPhaseId(null);
      return;
    }
    const stillExists = phases.some((p) => p.id === selectedPhaseId);
    if (!stillExists) {
      setSelectedPhaseId(activePhase?.id || phases[0].id);
    }
  }, [phases, activePhase?.id, selectedPhaseId]);

  const selectedPhase =
    phases.find((p) => p.id === selectedPhaseId) || activePhase || phases[0];

  const progressRatio =
    phases.length <= 1
      ? completedCount > 0
        ? 100
        : 22
      : completedCount >= phases.length
        ? 100
        : Math.min(
            100,
            Math.max(18, Math.round(((completedCount + 0.35) / phases.length) * 100))
          );

  const progressFillWidth = `${progressRatio}%`;

  const bodyTextClass = darkMode ? "text-violet-100/85" : "text-[#412b78]";
  const strongTextClass = darkMode ? "text-white" : "text-[#1c103d]";

  return (
    <div className="relative flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 pt-1 flex-1">
      {/* Left main column */}
      <div className="flex-1 max-w-[700px] w-full pb-5 lg:pb-7 z-10">
        <h1 className="text-3xl sm:text-[42px] font-bold tracking-tight leading-tight">
          Mi progreso en{" "}
          <span className={darkMode ? "text-[#8B5CF6]" : "text-[#6D28D9]"}>Riwi</span>
        </h1>
        <p className={`mt-2 text-sm sm:text-[16px] ${bodyTextClass}`}>
          Sigue el estado de tu proceso de onboarding y de ingreso paso a paso.
        </p>
        <div className="mt-3.5 h-[3.5px] w-16 rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.55)]" />

        {/* Rejected Documents Urgent Alert */}
        {rejectedDocs.length > 0 && (
          <div
            role="alert"
            className={`mt-5 rounded-2xl border px-4 sm:px-5 py-4 ${
              darkMode
                ? "border-rose-400/55 bg-gradient-to-r from-rose-950/75 via-[#2C0E3E]/90 to-[#180A38]/92 text-rose-50 shadow-[0_0_26px_rgba(244,63,94,0.22)]"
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
                  <div
                    className={`text-[13.5px] font-bold ${
                      darkMode ? "text-white" : "text-rose-950"
                    }`}
                  >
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
                onClick={onUploadDocs}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 border border-rose-400/60 px-4 py-2 text-xs font-semibold text-white cursor-pointer transition-colors shadow-[0_6px_18px_rgba(225,29,72,0.35)]"
              >
                <span>Subir de nuevo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Clickable Dynamic Horizontal Stepper */}
        <div className="mt-7">
          {phases.length === 0 ? (
            <div className="riwi-glass-card rounded-2xl p-5 text-sm">
              No hay etapas activas configuradas en este momento. Activa o crea etapas desde{" "}
              <strong>Administrar etapas</strong>.
            </div>
          ) : (
            <div
              className="group relative rounded-2xl py-2 px-1 transition-all overflow-x-auto"
              title="Haz clic en una etapa para ver su panel de detalle"
            >
              {/* Horizontal track centered vertically through nodes */}
              <div
                className="relative flex items-start justify-between gap-2"
                style={{ minWidth: phases.length > 4 ? `${phases.length * 145}px` : undefined }}
              >
                {phases.length > 1 && (
                  <div
                    className={`absolute left-[10%] right-[10%] top-[28px] sm:top-[32px] h-[5px] rounded-full overflow-visible ${
                      darkMode ? "bg-violet-400/20" : "bg-violet-300/65"
                    }`}
                  >
                    <div
                      className="h-full rounded-full riwi-progress-beam transition-all duration-500"
                      style={{ width: progressFillWidth }}
                    />
                  </div>
                )}

                {phases.map((phase) => {
                  const isDone = phase.status === "completed";
                  const isActive = phase.status === "active";
                  const isLocked = phase.status === "locked";
                  const isRejected = Boolean(phase.hasRejectionWarning);
                  const isSelected = selectedPhase?.id === phase.id;

                  return (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => setSelectedPhaseId(phase.id)}
                      onDoubleClick={() => onOpenRouteModal(phase.id)}
                      aria-pressed={isSelected}
                      className={`relative z-10 flex-1 min-w-0 flex flex-col items-center text-center bg-transparent border-0 cursor-pointer group/node px-1.5 py-1.5 rounded-2xl transition-colors ${
                        isSelected
                          ? darkMode
                            ? "bg-violet-500/[0.14]"
                            : "bg-violet-200/55"
                          : darkMode
                            ? "hover:bg-violet-500/[0.06]"
                            : "hover:bg-violet-200/35"
                      }`}
                    >
                      {/* Node with luminous double halo when active or selected */}
                      <div
                        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all duration-200 group-hover/node:scale-105 ${
                          isRejected
                            ? darkMode
                              ? "bg-rose-500/25 text-rose-100 border-2 border-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.55)]"
                              : "bg-rose-100 text-rose-700 border-2 border-rose-500 shadow-[0_6px_20px_rgba(225,29,72,0.25)]"
                            : isActive
                              ? "bg-gradient-to-br from-[#7E52FF] via-[#6B3BF0] to-[#5625C9] text-white border-2 border-violet-200/85 riwi-node-glow"
                              : isDone
                                ? darkMode
                                  ? "bg-emerald-500/25 text-emerald-300 border-2 border-emerald-400/65 shadow-[0_0_20px_rgba(16,185,129,0.45)]"
                                  : "bg-emerald-100 text-emerald-700 border-2 border-emerald-500 shadow-[0_6px_18px_rgba(16,185,129,0.2)]"
                                : darkMode
                                  ? "bg-[#221454]/85 text-violet-300/70 border border-violet-400/35 group-hover/node:border-violet-300/70"
                                  : "bg-white text-violet-600 border border-violet-300 shadow-sm group-hover/node:border-violet-500"
                        } ${
                          isSelected
                            ? darkMode
                              ? "ring-2 ring-violet-200/90 ring-offset-2 ring-offset-[#120833]"
                              : "ring-2 ring-violet-500 ring-offset-2 ring-offset-[#F2EEFF]"
                            : ""
                        }`}
                      >
                        <StageIcon name={phase.icon} className="w-6 h-6 sm:w-7 sm:h-7" />

                        {isRejected ? (
                          <span
                            className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-500 border-2 flex items-center justify-center text-white shadow ${
                              darkMode ? "border-[#150b35]" : "border-white"
                            }`}
                          >
                            <AlertTriangle className="w-3 h-3" />
                          </span>
                        ) : isLocked ? (
                          <span
                            className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border flex items-center justify-center shadow ${
                              darkMode
                                ? "bg-[#1C1046] border-violet-400/40 text-violet-200"
                                : "bg-violet-100 border-violet-300 text-violet-700"
                            }`}
                          >
                            <Lock className="w-3 h-3" />
                          </span>
                        ) : isDone ? (
                          <span
                            className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 flex items-center justify-center text-white shadow ${
                              darkMode ? "border-[#150b35]" : "border-white"
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        ) : null}
                      </div>

                      <div
                        className={`mt-3 text-xs sm:text-[13.5px] font-bold leading-tight ${
                          isActive || isDone || isRejected
                            ? strongTextClass
                            : darkMode
                              ? "text-violet-200/80"
                              : "text-[#493280]"
                        }`}
                      >
                        {phase.shortTitle}
                      </div>

                      <span
                        className={`mt-1.5 inline-flex items-center rounded-full px-3 py-0.5 text-[10.5px] sm:text-[11px] font-semibold border leading-tight ${
                          isRejected
                            ? darkMode
                              ? "bg-rose-500/25 border-rose-400/55 text-rose-100"
                              : "bg-rose-100 border-rose-300 text-rose-800"
                            : isActive
                              ? darkMode
                                ? "bg-[#2E1E6B]/90 border-violet-400/35 text-white"
                                : "bg-violet-600 border-violet-500 text-white"
                              : isDone
                                ? darkMode
                                  ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                                  : "bg-emerald-100 border-emerald-300 text-emerald-800"
                                : darkMode
                                  ? "bg-[#241658]/80 border-violet-400/20 text-violet-200/75"
                                  : "bg-white/90 border-violet-200 text-violet-800"
                        }`}
                      >
                        {phase.stepperBadge}
                      </span>

                      <div
                        className={`mt-1.5 text-[11px] line-clamp-2 ${
                          darkMode ? "text-violet-300/70" : "text-[#5f4999]"
                        }`}
                      >
                        {phase.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* CJY-24: Stage Detail Panel */}
        {selectedPhase && (
          <div className="mt-5">
            <StageDetailPanel
              phase={selectedPhase}
              variant="inline"
              darkMode={darkMode}
              onPhaseAction={onPhaseAction}
              onSelectPhase={setSelectedPhaseId}
              onOpenRouteModal={onOpenRouteModal}
            />
          </div>
        )}

        {/* Cards: Prueba de Lógica + Prueba de Inglés */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Lógica */}
          <div className="riwi-glass-card riwi-hover-card rounded-[20px] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className={`text-[17px] font-bold ${strongTextClass}`}>Prueba de Lógica</h3>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide ${
                    darkMode
                      ? "bg-emerald-500/18 border-emerald-400/40 text-emerald-300"
                      : "bg-emerald-100 border-emerald-300 text-emerald-800"
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[2.8]" />
                  COMPLETADO
                </span>
              </div>
              <ul className={`mt-3.5 space-y-2 text-[12px] ${bodyTextClass}`}>
                <li className="flex items-center gap-2">
                  <span>🧠</span>
                  <span>Lógica de programación</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                  <span>90 min • 25 preguntas • Lógica y razonamiento</span>
                </li>
                <li className="flex items-center gap-2">
                  <Settings className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                  <span>Resultado registrado • ¡Buen trabajo!</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              disabled
              className={`mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-full border py-2.5 text-[13px] font-semibold cursor-not-allowed ${
                darkMode
                  ? "border-violet-400/25 bg-[#291B5F]/55 text-violet-200/65"
                  : "border-violet-200 bg-violet-100/70 text-violet-500"
              }`}
            >
              <span>Completada</span>
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Inglés */}
          <div className="riwi-glass-card riwi-hover-card rounded-[20px] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className={`text-[17px] font-bold ${strongTextClass}`}>Prueba de Inglés</h3>
                {englishDone ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide ${
                      darkMode
                        ? "bg-emerald-500/18 border-emerald-400/40 text-emerald-300"
                        : "bg-emerald-100 border-emerald-300 text-emerald-800"
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[2.8]" />
                    COMPLETADO
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#7A4DFF] border border-violet-300/45 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-white shadow-[0_0_12px_rgba(122,77,255,0.45)]">
                    <Zap className="w-3 h-3 fill-white" />
                    DISPONIBLE
                  </span>
                )}
              </div>
              <ul className={`mt-3.5 space-y-2 text-[12px] ${bodyTextClass}`}>
                <li className="flex items-center gap-2">
                  <span>🗣️</span>
                  <span>Inglés y competencias</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                  <span>90 min • 30 preguntas • Comprensión y gramática</span>
                </li>
                <li className="flex items-center gap-2">
                  <Settings className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                  <span>
                    {englishDone
                      ? "Resultado registrado • ¡Buen trabajo!"
                      : "Pendiente por realizar"}
                  </span>
                </li>
              </ul>
            </div>

            {englishDone ? (
              <button
                type="button"
                onClick={onUploadDocs}
                className="mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all"
              >
                <span>
                  {docsUploaded
                    ? "Ver mis documentos ✓"
                    : "Ir a Fase 2: Cargar documentos"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onCompleteEnglish}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-[13px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
              >
                <span>Iniciar prueba</span>
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </button>
            )}
          </div>
        </div>

        {/* Next stage banner */}
        <div
          className={`mt-4 rounded-xl border px-4 py-2.5 flex items-center gap-2.5 text-[12px] backdrop-blur-md ${
            darkMode
              ? "border-violet-400/25 bg-[#190D44]/75 text-violet-100/85"
              : "border-violet-200/90 bg-white/88 text-[#3b2575] shadow-sm"
          }`}
        >
          <Lock className={`w-3.5 h-3.5 shrink-0 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
          <span>
            {nextLockedPhase ? (
              <>
                <strong className={strongTextClass}>
                  Próxima etapa: {nextLockedPhase.shortTitle}
                </strong>{" "}
                se desbloqueará automáticamente al completar{" "}
                <strong className={strongTextClass}>{activePhase?.name}</strong>.
              </>
            ) : activePhase && activePhase.status === "active" ? (
              <>
                <strong className={strongTextClass}>{activePhase.title}</strong> ya está habilitada.
                Haz clic en la barra de progreso para ver tu ruta.
              </>
            ) : (
              <>
                <strong className={strongTextClass}>¡Ruta completada!</strong> Has finalizado todas
                las etapas activas de tu onboarding en Riwi.
              </>
            )}
          </span>
        </div>
      </div>

      {/* Right Mascot Fox resting flush on top of bottom tip bar */}
      <div className="w-full lg:w-auto flex justify-center lg:justify-end shrink-0 lg:-mr-12 lg:-ml-10 z-20">
        <MascotFox
          pose="progreso"
          darkMode={darkMode}
          hideBubble={routeModalOpen}
          bubbleTitle={
            rejectedDocs.length > 0
              ? "¡Atención con tus documentos!"
              : completedCount >= phases.length && phases.length > 0
                ? "¡Ruta completada!"
                : englishDone && !docsUploaded
                  ? "¡Exámenes superados!"
                  : "¡Bienvenido a tu progreso!"
          }
          bubbleIcon="rocket"
          bubbleText={
            rejectedDocs.length > 0
              ? "El staff dejó una observación en tus documentos. Vuelve a subirlos desde Mis documentos para continuar."
              : completedCount >= phases.length && phases.length > 0
                ? "¡Felicidades! Completaste todas las fases de tu onboarding en Riwi. Revisa tu correo para el inicio."
                : englishDone && !docsUploaded
                  ? "¡Brutal trabajo en Lógica e Inglés! Ahora carga tus 3 documentos en PDF para que el staff los valide."
                  : "Aquí verás tu avance. Completa tus exámenes de Lógica e Inglés para habilitar la carga de documentos. ¡Vamos con toda!"
          }
        />
      </div>
    </div>
  );
}
