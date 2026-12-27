import React, { useState, useEffect } from "react";
import {
  Lock,
  Check,
  Zap,
  ArrowRight,
  Clock,
  Settings,
} from "lucide-react";
import MascotFox from "../components/MascotFox.jsx";
import StageIcon from "../components/StageIcon.jsx";
import StageDetailPanel from "../components/StageDetailPanel.jsx";

export default function MiProgreso({
  phases,
  englishDone,
  docsUploaded,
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

  return (
    <div className="relative flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 pt-1 flex-1">
      {/* Left main column */}
      <div className="flex-1 max-w-[700px] w-full pb-5 lg:pb-7 z-10">
        <h1 className="text-3xl sm:text-[42px] font-bold tracking-tight leading-tight">
          Mi progreso en <span className="text-[#8B5CF6]">Riwi</span>
        </h1>
        <p className="mt-2 text-sm sm:text-[16px] text-violet-100/85">
          Sigue el estado de tu proceso de onboarding y de ingreso paso a paso.
        </p>
        <div className="mt-3.5 h-[3.5px] w-16 rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.75)]" />

        {/* Clickable Dynamic Horizontal Stepper */}
        <div className="mt-8">
          {phases.length === 0 ? (
            <div className="riwi-glass-card rounded-2xl p-5 text-sm text-violet-200">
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
                  <div className="absolute left-[10%] right-[10%] top-[28px] sm:top-[32px] h-[5px] rounded-full bg-violet-400/20 overflow-visible">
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
                  const isSelected = selectedPhase?.id === phase.id;

                  return (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => setSelectedPhaseId(phase.id)}
                      onDoubleClick={() => onOpenRouteModal(phase.id)}
                      aria-pressed={isSelected}
                      className={`relative z-10 flex-1 min-w-0 flex flex-col items-center text-center bg-transparent border-0 cursor-pointer group/node px-1.5 py-1 rounded-2xl transition-colors ${
                        isSelected ? "bg-violet-500/[0.12]" : "hover:bg-violet-500/[0.06]"
                      }`}
                    >
                      {/* Node with luminous double halo when active or selected */}
                      <div
                        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all duration-200 group-hover/node:scale-105 ${
                          isActive
                            ? "bg-gradient-to-br from-[#7E52FF] via-[#6B3BF0] to-[#5625C9] text-white border-2 border-violet-200/85 riwi-node-glow"
                            : isDone
                              ? "bg-emerald-500/25 text-emerald-300 border-2 border-emerald-400/65 shadow-[0_0_20px_rgba(16,185,129,0.45)]"
                              : "bg-[#221454]/85 text-violet-300/70 border border-violet-400/35 group-hover/node:border-violet-300/70"
                        } ${isSelected ? "ring-2 ring-violet-200/90 ring-offset-2 ring-offset-[#120833]" : ""}`}
                      >
                        <StageIcon name={phase.icon} className="w-6 h-6 sm:w-7 sm:h-7" />

                        {isLocked && (
                          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1C1046] border border-violet-400/40 flex items-center justify-center text-violet-200 shadow">
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                        {isDone && (
                          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[#150b35] flex items-center justify-center text-white shadow">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div
                        className={`mt-3 text-xs sm:text-[13.5px] font-bold leading-tight ${
                          isActive || isDone ? "text-white" : "text-violet-200/80"
                        }`}
                      >
                        {phase.shortTitle}
                      </div>

                      <span
                        className={`mt-1.5 inline-flex items-center rounded-full px-3 py-0.5 text-[10.5px] sm:text-[11px] font-semibold border leading-tight ${
                          isActive
                            ? "bg-[#2E1E6B]/90 border-violet-400/35 text-white"
                            : isDone
                              ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                              : "bg-[#241658]/80 border-violet-400/20 text-violet-200/75"
                        }`}
                      >
                        {phase.stepperBadge}
                      </span>

                      <div className="mt-1.5 text-[11px] text-violet-300/70 line-clamp-2">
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
              onPhaseAction={onPhaseAction}
              onSelectPhase={setSelectedPhaseId}
              onOpenRouteModal={onOpenRouteModal}
            />
          </div>
        )}

        {/* Cards: Prueba de Lógica + Prueba de Inglés */}
        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Lógica */}
          <div className="riwi-glass-card rounded-[20px] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[17px] font-bold text-white">Prueba de Lógica</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/18 border border-emerald-400/40 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-emerald-300">
                  <Check className="w-3 h-3 stroke-[2.8]" />
                  COMPLETADO
                </span>
              </div>
              <ul className="mt-3.5 space-y-2 text-[12px] text-violet-100/85">
                <li className="flex items-center gap-2">
                  <span>🧠</span>
                  <span>Lógica de programación</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                  <span>90 min • 25 preguntas • Lógica y razonamiento</span>
                </li>
                <li className="flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                  <span>Resultado registrado • ¡Buen trabajo!</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              disabled
              className="mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-violet-400/25 bg-[#291B5F]/55 py-2.5 text-[13px] font-semibold text-violet-200/65 cursor-not-allowed"
            >
              <span>Completada</span>
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Inglés */}
          <div className="riwi-glass-card rounded-[20px] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[17px] font-bold text-white">Prueba de Inglés</h3>
                {englishDone ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/18 border border-emerald-400/40 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-emerald-300">
                    <Check className="w-3 h-3 stroke-[2.8]" />
                    COMPLETADO
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#7A4DFF] border border-violet-300/45 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-white shadow-[0_0_12px_rgba(122,77,255,0.65)]">
                    <Zap className="w-3 h-3 fill-white" />
                    DISPONIBLE
                  </span>
                )}
              </div>
              <ul className="mt-3.5 space-y-2 text-[12px] text-violet-100/85">
                <li className="flex items-center gap-2">
                  <span>🗣️</span>
                  <span>Inglés y competencias</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                  <span>90 min • 30 preguntas • Comprensión y gramática</span>
                </li>
                <li className="flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-violet-300 shrink-0" />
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

        {/* Next stage banner matching Penpot */}
        <div className="mt-4 rounded-xl border border-violet-400/25 bg-[#190D44]/75 px-4 py-2.5 flex items-center gap-2.5 text-[12px] text-violet-100/85 backdrop-blur-md">
          <Lock className="w-3.5 h-3.5 text-violet-300 shrink-0" />
          <span>
            {nextLockedPhase ? (
              <>
                <strong className="text-white">Próxima etapa: {nextLockedPhase.shortTitle}</strong>{" "}
                se desbloqueará automáticamente al completar{" "}
                <strong className="text-white">{activePhase?.name}</strong>.
              </>
            ) : activePhase && activePhase.status === "active" ? (
              <>
                <strong className="text-white">{activePhase.title}</strong> ya está habilitada. Haz
                click en la barra de progreso para ver tu ruta.
              </>
            ) : (
              <>
                <strong className="text-white">¡Ruta completada!</strong> Has finalizado todas las
                etapas activas de tu onboarding en Riwi.
              </>
            )}
          </span>
        </div>
      </div>

      {/* Right Mascot Fox resting flush on top of bottom tip bar (peeks nicely beside modal when open) */}
      <div className="w-full lg:w-auto flex justify-center lg:justify-end shrink-0 lg:-mr-12 lg:-ml-10 z-20">
        <MascotFox
          pose="progreso"
          hideBubble={routeModalOpen}
          bubbleTitle="¡Bienvenido a tu progreso!"
          bubbleIcon="rocket"
          bubbleText="Aquí verás tu avance. Completa tus exámenes de Lógica e Inglés para habilitar la carga de documentos. ¡Vamos con toda!"
        />
      </div>
    </div>
  );
}
