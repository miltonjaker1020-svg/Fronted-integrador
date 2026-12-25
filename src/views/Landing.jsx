import React from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import RiwiLogo from "../components/RiwiLogo.jsx";
import BlueprintBackdrop from "../components/BlueprintBackdrop.jsx";

function CornerMark({ position }) {
  const posClasses = {
    tl: "-top-5 -left-5",
    tr: "-top-5 -right-5 -scale-x-100",
    bl: "-bottom-5 -left-5 -scale-y-100",
    br: "-bottom-5 -right-5 -scale-x-100 -scale-y-100",
  };

  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      className={`pointer-events-none absolute ${posClasses[position]} text-violet-300/45`}
    >
      <path d="M2 16H26M16 2V26" stroke="currentColor" strokeWidth="1" />
      <path d="M8 21H21V8" stroke="currentColor" strokeWidth="1" opacity="0.7" />
    </svg>
  );
}

export default function Landing({ onGoLogin, onGoAdminLogin, onOpenInfo }) {
  return (
    <div className="min-h-screen w-full riwi-landing-bg relative overflow-hidden flex flex-col">
      <BlueprintBackdrop variant="dark" />

      {/* Center ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[620px] rounded-full bg-[#7C4DFF]/25 blur-[120px]" />

      {/* Light top navbar matching Penpot Landing */}
      <header className="relative z-20 flex items-center justify-between px-5 sm:px-9 lg:px-14 h-[64px] bg-gradient-to-r from-[#C8BFE3] via-[#DFD8F0] to-[#CBC2E6] border-b border-white/40 shadow-[0_2px_18px_rgba(15,8,45,0.22)]">
        <RiwiLogo size="md" darkText={true} />
        <nav className="flex items-center gap-4 sm:gap-8 text-xs sm:text-[14px] font-semibold">
          <button
            type="button"
            onClick={() => onOpenInfo("Documentación disponible al iniciar sesión.")}
            className="hidden sm:inline-block bg-transparent border-0 text-[#1D124B] hover:text-[#6D3BFF] cursor-pointer transition-colors"
          >
            Documentación
          </button>
          <button
            type="button"
            onClick={() => onOpenInfo("Soporte Riwi: soporte@riwi.io")}
            className="hidden sm:inline-block bg-transparent border-0 text-[#1D124B] hover:text-[#6D3BFF] cursor-pointer transition-colors"
          >
            Soporte
          </button>
          <button
            type="button"
            onClick={onGoAdminLogin}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#6F3BFF]/30 bg-white/50 px-3 py-1.5 text-[#3B1E8C] hover:bg-white/80 hover:text-[#5521DF] cursor-pointer font-semibold whitespace-nowrap transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
          <button
            type="button"
            onClick={onGoLogin}
            className="bg-transparent border-0 text-[#6F3BFF] hover:text-[#5521DF] cursor-pointer font-bold whitespace-nowrap transition-colors"
          >
            Iniciar Sesión
          </button>
        </nav>
      </header>

      {/* Center hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 text-center py-10">
        {/* Blueprint crosshair frame around </Riwi> + onboarding */}
        <div className="relative px-8 sm:px-14 py-6 sm:py-7">
          {/* Corner registration marks */}
          <CornerMark position="tl" />
          <CornerMark position="tr" />
          <CornerMark position="bl" />
          <CornerMark position="br" />

          {/* Extended dashed guide lines */}
          <div className="pointer-events-none absolute -inset-x-10 sm:-inset-x-16 top-1 border-t border-dashed border-violet-300/30" />
          <div className="pointer-events-none absolute -inset-x-10 sm:-inset-x-16 bottom-1 border-b border-dashed border-violet-300/30" />
          <div className="pointer-events-none absolute -inset-y-8 sm:-inset-y-10 left-2 border-l border-dashed border-violet-300/30" />
          <div className="pointer-events-none absolute -inset-y-8 sm:-inset-y-10 right-2 border-r border-dashed border-violet-300/30" />

          <div className="relative flex flex-col items-center">
            <div className="drop-shadow-[0_0_24px_rgba(124,77,255,0.35)]">
              <RiwiLogo size="hero" darkText={false} />
            </div>

            {/* Subtle dashed separator between logo and onboarding */}
            <div className="pointer-events-none relative w-[calc(100%+7rem)] sm:w-[calc(100%+10rem)] my-1.5 border-t border-dashed border-violet-300/25" />

            <h1 className="text-[42px] sm:text-[54px] font-bold tracking-tight text-white leading-[1.05] drop-shadow-[0_4px_20px_rgba(15,6,48,0.45)]">
              onboarding
            </h1>
          </div>
        </div>

        <p className="mt-5 max-w-xl text-sm sm:text-[17px] text-white/90 font-normal leading-relaxed">
          Bienvenido a tu proceso de onboarding.
          <br />
          Aprende, crea y conviértete en protagonista del cambio.
        </p>

        <button
          type="button"
          onClick={onGoLogin}
          className="mt-8 inline-flex items-center gap-2.5 rounded-full px-9 py-3.5 text-[15px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
        >
          <span>Comenzar</span>
          <ArrowRight className="w-4 h-4 stroke-[2.4]" />
        </button>
      </main>
    </div>
  );
}
