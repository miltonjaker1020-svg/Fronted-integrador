import React from "react";
import {
  Clock,
  Layers,
  Lock,
  AlertTriangle,
  Check,
  ArrowRight,
  ShieldCheck,
  Target,
  Brain,
  Handshake,
} from "lucide-react";
import MascotFox from "../components/MascotFox.jsx";

function BaselineChecklistIcon() {
  return (
    <div className="relative w-[92px] h-[98px] shrink-0 flex items-center justify-center">
      {/* Soft purple glow behind icon */}
      <div className="pointer-events-none absolute inset-2 rounded-2xl bg-[#7C4DFF]/30 blur-xl" />
      <svg
        viewBox="0 0 100 106"
        fill="none"
        className="relative w-full h-full overflow-visible drop-shadow-[0_8px_22px_rgba(124,77,255,0.45)]"
      >
        {/* Tilted glowing document card */}
        <g transform="rotate(-7 46 50)">
          <rect
            x="10"
            y="10"
            width="66"
            height="80"
            rx="12"
            fill="url(#docFill)"
            stroke="#9B7CFF"
            strokeWidth="3.5"
          />
          {/* Row 1 check + line */}
          <path
            d="M22 31 L26 35 L33 27"
            stroke="#B49BFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="40" y="29" width="24" height="5" rx="2.5" fill="#A68BFF" />

          {/* Row 2 check + line */}
          <path
            d="M22 50 L26 54 L33 46"
            stroke="#B49BFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="40" y="48" width="24" height="5" rx="2.5" fill="#A68BFF" />

          {/* Row 3 check + line */}
          <path
            d="M22 69 L26 73 L33 65"
            stroke="#B49BFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="40" y="67" width="18" height="5" rx="2.5" fill="#A68BFF" />
        </g>

        {/* Bottom-right circular bar-chart badge */}
        <circle
          cx="73"
          cy="76"
          r="21"
          fill="url(#badgeFill)"
          stroke="#C4B5FD"
          strokeWidth="2.5"
        />
        <rect x="63" y="75" width="4.5" height="10" rx="2" fill="#FFFFFF" />
        <rect x="70.5" y="69" width="4.5" height="16" rx="2" fill="#FFFFFF" />
        <rect x="78" y="65" width="4.5" height="20" rx="2" fill="#FFFFFF" />

        <defs>
          <linearGradient id="docFill" x1="10" y1="10" x2="76" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2B186B" stopOpacity="0.95" />
            <stop offset="1" stopColor="#1B0E47" stopOpacity="0.95" />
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

export default function Inicio({ onStartEvaluation }) {
  return (
    <div className="relative flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 pt-1 flex-1">
      {/* Left main column */}
      <div className="flex-1 max-w-[700px] w-full pb-5 lg:pb-7 z-10">
        <h1 className="text-3xl sm:text-[42px] font-bold tracking-tight leading-tight">
          ¡Bienvenido a <span className="text-[#8B5CF6]">Riwi!</span>
        </h1>
        <p className="mt-2 text-sm sm:text-[16px] text-violet-100/85">
          Demuestra tus conocimientos y avanza en tu perfil.
        </p>
        <div className="mt-3.5 h-[3.5px] w-16 rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.75)]" />

        {/* Evaluación Baseline Glass Card */}
        <div className="mt-6 riwi-glass-card rounded-[24px] p-5 sm:p-7 text-white">
          <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-6">
            <BaselineChecklistIcon />

            <div className="flex-1 min-w-0">
              <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight leading-tight">
                Evaluación Baseline
              </h2>

              {/* 3 meta pills */}
              <div className="mt-3 flex flex-wrap gap-2 text-[11.5px]">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/25 bg-[#2A1966]/75 px-2.5 py-1 text-violet-100/95">
                  <Clock className="w-3.5 h-3.5 text-violet-300" />
                  180 min (3 horas)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/25 bg-[#2A1966]/75 px-2.5 py-1 text-violet-100/95">
                  <Layers className="w-3.5 h-3.5 text-violet-300" />2 evaluaciones (Lógica +
                  Competencias)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/25 bg-[#2A1966]/75 px-2.5 py-1 text-violet-100/95">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  Desbloqueo progresivo
                </span>
              </div>

              {/* Warning row */}
              <div className="mt-2.5 flex items-center gap-2 text-[12px] text-violet-200/85">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>El temporizador corre de forma continua una vez iniciada cada prueba.</span>
              </div>

              {/* Skill pills */}
              <div className="mt-3.5">
                <div className="text-[13px] font-semibold text-white mb-2">
                  Esta evaluación medirá tu nivel actual en:
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-violet-400/25 bg-[#291863]/75 px-3 py-1.5 text-xs font-medium text-violet-100">
                    <span>🧠</span>
                    <span>Lógica</span>
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-lg border border-violet-400/25 bg-[#291863]/75 px-3 py-1.5 text-xs font-medium text-violet-100">
                    <UkFlagIcon />
                    <span>Inglés</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ¿Cómo funciona? */}
          <div className="mt-5 pt-4 border-t border-violet-400/18">
            <div className="text-[14px] font-bold text-white mb-2.5">¿Cómo funciona?</div>
            <ul className="space-y-2 text-[13px] text-violet-100/90">
              {[
                "Responde una serie de preguntas de opción múltiple.",
                "Recibe retroalimentación al finalizar.",
                "Descubre tus resultados y recomendaciones.",
              ].map((step) => (
                <li key={step} className="flex items-center gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-[#7C5CFF] flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(124,92,255,0.65)]">
                    <Check className="w-2.5 h-2.5 text-white stroke-[3.2]" />
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Reglas clave para la prueba */}
          <div className="mt-4">
            <div className="text-[13.5px] font-bold text-white mb-2.5">
              Reglas clave para la prueba:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11.5px]">
              <div className="flex items-center gap-2 rounded-lg border border-violet-400/20 bg-[#231357]/75 px-3 py-2 text-violet-100/90">
                <Handshake className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  <strong className="text-white">Honestidad:</strong> Responde con sinceridad y
                  autenticidad.
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-violet-400/20 bg-[#231357]/75 px-3 py-2 text-violet-100/90">
                <Target className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>
                  <strong className="text-white">Concentración:</strong> Evita distracciones y
                  entornos ruidosos.
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-violet-400/20 bg-[#231357]/75 px-3 py-2 text-violet-100/90">
                <Brain className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                <span>
                  <strong className="text-white">Autonomía:</strong> Sin herramientas externas ni
                  IA.
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-violet-400/20 bg-[#231357]/75 px-3 py-2 text-violet-100/90">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>
                  <strong className="text-white">Responsabilidad:</strong> Prueba individual, sin
                  plagio.
                </span>
              </div>
            </div>
          </div>

          {/* Centered CTA with Penpot accent ticks */}
          <div className="mt-6 flex justify-center">
            <div className="relative inline-flex items-center">
              <svg
                width="26"
                height="24"
                viewBox="0 0 26 24"
                fill="none"
                className="pointer-events-none hidden sm:block absolute -left-8 top-0 text-[#9B7CFF]"
              >
                <path
                  d="M15 3 L19 10"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M4 13 L12 16"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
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
      </div>

      {/* Right Mascot Fox resting flush on top of bottom tip bar */}
      <div className="w-full lg:w-auto flex justify-center lg:justify-end shrink-0 lg:-mr-12 lg:-ml-10 z-20">
        <MascotFox
          pose="inicio"
          bubbleTitle="¡Hola, bro!"
          bubbleIcon="sparkle"
          bubbleText="Esta es tu evaluación Baseline. Hazla con calma, yo te acompaño en todo el proceso. 💜"
        />
      </div>
    </div>
  );
}
