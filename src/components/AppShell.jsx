import React, { useState, useRef, useCallback } from "react";
import {
  Home,
  ClipboardList,
  BarChart3,
  FileUp,
  FileCheck2,
  Trophy,
  Settings,
  HelpCircle,
  Sun,
  Moon,
  ChevronDown,
  Lightbulb,
  LogOut,
  Menu,
  X,
  Layers,
  ShieldCheck,
  Lock,
} from "lucide-react";
import RiwiLogo from "./RiwiLogo.jsx";

const NAV_ITEMS = [
  { id: "inicio", label: "Inicio", icon: Home },
  { id: "evaluaciones", label: "Mis evaluaciones", icon: ClipboardList },
  { id: "progreso", label: "Mi progreso", icon: BarChart3 },
  { id: "documentos", label: "Documentos", icon: FileUp },
  { id: "logros", label: "Logros", icon: Trophy },
  { id: "configuracion", label: "Configuración", icon: Settings },
  { id: "ayuda", label: "Ayuda", icon: HelpCircle },
];

const ADMIN_NAV_ITEMS = [
  { id: "admin-etapas", label: "Administrar etapas", icon: Layers },
  { id: "admin-documentos", label: "Revisar documentos", icon: FileCheck2 },
];

export default function AppShell({
  activeNav,
  onNavigate,
  darkMode,
  onToggleTheme,
  onLogout,
  user = null,
  documentsBadge = null,
  documentsHasAlert = false,
  adminPendingDocsCount = 0,
  tipBannerText,
  modalContent,
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [knowMoreOpen, setKnowMoreOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const shellRef = useRef(null);
  const [pointerPos, setPointerPos] = useState({ x: 55, y: 35, active: false });

  const handleShellPointerMove = useCallback(
    (e) => {
      if (!darkMode || !shellRef.current) return;
      const rect = shellRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPointerPos({ x, y, active: true });
    },
    [darkMode]
  );

  const handleShellPointerLeave = useCallback(() => {
    setPointerPos((prev) => (prev.active ? { ...prev, active: false } : prev));
  }, []);

  const isAdmin = user?.role === "admin";
  const userInitials = user?.initials || "M";
  const userEmail = user?.email || "ejemplo@riwi.io";

  function handleSelectNav(id) {
    setMobileNavOpen(false);
    onNavigate(id);
  }

  const sidebarContent = (
    <div className="relative flex flex-col justify-between h-full overflow-hidden">
      {/* Decorative lower-left purple wave & 4-point star (coherent in dark & light modes) */}
      <svg
        viewBox="0 0 230 280"
        fill="none"
        className={`pointer-events-none absolute -left-3 bottom-10 w-[236px] h-[260px] transition-opacity duration-300 ${
          darkMode ? "opacity-90" : "opacity-65"
        }`}
      >
        <defs>
          <linearGradient id="sideWaveGlow" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={darkMode ? "#8B5CF6" : "#7C4DFF"} stopOpacity={darkMode ? "0.95" : "0.55"} />
            <stop offset="65%" stopColor={darkMode ? "#6D28D9" : "#8B5CF6"} stopOpacity={darkMode ? "0.45" : "0.24"} />
            <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="sideAreaGlow" cx="20%" cy="85%" r="75%">
            <stop offset="0%" stopColor={darkMode ? "#5B21B6" : "#8B5CF6"} stopOpacity={darkMode ? "0.38" : "0.14"} />
            <stop offset="100%" stopColor={darkMode ? "#120833" : "#F5F2FF"} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M0 175 C 55 150, 95 65, 230 50 L 230 280 L 0 280 Z"
          fill="url(#sideAreaGlow)"
        />
        <path
          d="M-6 218 C 52 178, 76 112, 230 78"
          stroke="url(#sideWaveGlow)"
          strokeWidth="2.2"
        />
        <path
          d="M-6 174 C 48 140, 102 68, 230 34"
          stroke={darkMode ? "rgba(167, 139, 250, 0.22)" : "rgba(124, 77, 255, 0.18)"}
          strokeWidth="1.2"
        />
        <path
          d="M54 114 L57 123 L66 126 L57 129 L54 138 L51 129 L42 126 L51 123 Z"
          fill={darkMode ? "#8B68FF" : "#7C4DFF"}
          opacity={darkMode ? "0.9" : "0.55"}
        />
      </svg>

      <div className="relative z-10">
        <div className="px-3 mb-8 md:mb-10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectNav("inicio")}
            className="cursor-pointer bg-transparent border-0 p-0"
          >
            <RiwiLogo size="md" darkText={!darkMode} />
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Cerrar menú"
            className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-violet-200 hover:bg-violet-500/20 cursor-pointer border-0 bg-transparent"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            const showDocsBadge = item.id === "documentos" && documentsBadge;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`flex items-center justify-between gap-2 w-full rounded-[15px] px-4 py-3 text-[13.5px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? "riwi-nav-active text-white font-semibold"
                    : darkMode
                      ? "border border-transparent text-violet-200/75 hover:bg-violet-500/10 hover:text-white"
                      : "border border-transparent text-[#35206b]/80 hover:bg-violet-500/10 hover:text-[#1d0f47]"
                }`}
              >
                <span className="flex items-center gap-3.5 min-w-0">
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {showDocsBadge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                      documentsHasAlert
                        ? "bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.65)]"
                        : isActive
                          ? "bg-white/20 text-white"
                          : darkMode
                            ? "bg-[#7C4DFF]/25 text-violet-200 border border-violet-400/35"
                            : "bg-violet-200 text-violet-900"
                    }`}
                  >
                    {documentsBadge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-4 pt-4 border-t border-violet-400/20">
            <div
              className={`px-3 mb-2 text-[10.5px] font-bold uppercase tracking-wider ${
                darkMode ? "text-violet-300/65" : "text-[#493280]/70"
              }`}
            >
              Administración
            </div>
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              const showAdminDocsBadge =
                item.id === "admin-documentos" && isAdmin && adminPendingDocsCount > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`flex items-center justify-between gap-2 w-full rounded-[15px] px-4 py-3 text-[13.5px] font-medium transition-all cursor-pointer ${
                    isActive
                      ? "riwi-nav-active text-white font-semibold"
                      : darkMode
                        ? "border border-transparent text-violet-200/80 hover:bg-violet-500/10 hover:text-white"
                        : "border border-transparent text-[#35206b]/85 hover:bg-violet-500/10 hover:text-[#1d0f47]"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {!isAdmin ? (
                    <Lock
                      className="w-3.5 h-3.5 shrink-0 opacity-65"
                      title="Requiere autenticación de administrador"
                    />
                  ) : showAdminDocsBadge ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-sky-500/25 text-sky-200 border border-sky-400/40"
                      }`}
                    >
                      {adminPendingDocsCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Theme toggle pill */}
      <div className="relative z-10 px-3 pt-6">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Cambiar tema"
          className={`inline-flex items-center gap-1.5 rounded-full p-1 border cursor-pointer transition-colors ${
            darkMode
              ? "bg-[#150A3A]/95 border-violet-400/35 shadow-[0_0_16px_rgba(124,77,255,0.2)]"
              : "bg-white/80 border-violet-300"
          }`}
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
              !darkMode
                ? "bg-violet-600 text-white shadow"
                : "text-violet-200/75"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </span>
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
              darkMode
                ? "bg-gradient-to-br from-[#7B4EFF] to-[#6D28D9] text-white shadow-[0_0_14px_rgba(139,92,246,0.8)]"
                : "text-violet-900/50"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>
    </div>
  );

  const parallaxX = darkMode && pointerPos.active ? (pointerPos.x - 50) * -0.14 : 0;
  const parallaxY = darkMode && pointerPos.active ? (pointerPos.y - 50) * -0.14 : 0;

  return (
    <div
      ref={shellRef}
      onMouseMove={handleShellPointerMove}
      onMouseLeave={handleShellPointerLeave}
      className={`min-h-screen w-full flex relative overflow-x-hidden transition-colors duration-300 ${
        darkMode
          ? "riwi-theme-dark riwi-cosmic-bg text-white"
          : "riwi-theme-light riwi-cosmic-bg-light text-[#1c103d]"
      }`}
    >
      {/* Subtle interactive developer blueprint grid & pointer spotlight (dark mode) */}
      {darkMode ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 riwi-dev-grid opacity-30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
            style={{
              opacity: pointerPos.active ? 1 : 0.45,
              background: `radial-gradient(540px circle at ${pointerPos.x}% ${pointerPos.y}%, rgba(124, 77, 255, 0.14), rgba(109, 40, 217, 0.04) 42%, transparent 72%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 riwi-dev-grid transition-opacity duration-300"
            style={{
              opacity: pointerPos.active ? 0.65 : 0,
              maskImage: `radial-gradient(280px circle at ${pointerPos.x}% ${pointerPos.y}%, black 0%, transparent 72%)`,
              WebkitMaskImage: `radial-gradient(280px circle at ${pointerPos.x}% ${pointerPos.y}%, black 0%, transparent 72%)`,
            }}
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 riwi-dev-grid-light opacity-55"
        />
      )}

      {/* Cosmic orbital arcs & subtle 4-point sparkles (coherent in both modes, gentle parallax in dark mode) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="pointer-events-none fixed inset-0 w-full h-full z-0 transition-transform duration-300 ease-out"
        style={{
          transform: darkMode ? `translate3d(${parallaxX}px, ${parallaxY}px, 0)` : undefined,
        }}
      >
        <circle
          cx="580"
          cy="-60"
          r="360"
          stroke={darkMode ? "rgba(167, 139, 250, 0.14)" : "rgba(109, 40, 217, 0.10)"}
          strokeWidth="1.5"
        />
        <circle
          cx="580"
          cy="-60"
          r="410"
          stroke={darkMode ? "rgba(124, 58, 237, 0.08)" : "rgba(124, 77, 255, 0.07)"}
          strokeWidth="1"
        />
        <circle
          cx="1320"
          cy="340"
          r="260"
          stroke={darkMode ? "rgba(139, 92, 246, 0.22)" : "rgba(124, 77, 255, 0.13)"}
          strokeWidth="1.4"
        />
        <circle
          cx="1410"
          cy="470"
          r="220"
          stroke={darkMode ? "rgba(167, 139, 250, 0.25)" : "rgba(109, 40, 217, 0.11)"}
          strokeWidth="1.6"
        />
        <path
          d="M1265 275 L1267.5 282.5 L1275 285 L1267.5 287.5 L1265 295 L1262.5 287.5 L1255 285 L1262.5 282.5 Z"
          fill={darkMode ? "#A78BFA" : "#7C4DFF"}
          opacity={darkMode ? "0.7" : "0.35"}
        />
        <path
          d="M1370 332 L1372 338 L1378 340 L1372 342 L1370 348 L1368 342 L1362 340 L1368 338 Z"
          fill={darkMode ? "#C4B5FD" : "#8B5CF6"}
          opacity={darkMode ? "0.6" : "0.3"}
        />
        <circle cx="1150" cy="180" r="2" fill={darkMode ? "#A78BFA" : "#7C4DFF"} opacity={darkMode ? "0.5" : "0.28"} />
        <circle cx="320" cy="540" r="1.5" fill={darkMode ? "#C4B5FD" : "#7C4DFF"} opacity={darkMode ? "0.4" : "0.22"} />
      </svg>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex relative z-20 w-[224px] shrink-0 flex-col border-r px-4 py-6 backdrop-blur-xl transition-colors duration-300 ${
          darkMode
            ? "bg-[#11082E]/90 border-violet-400/20"
            : "bg-white/82 border-violet-300/55 shadow-[4px_0_24px_rgba(67,32,158,0.05)]"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-[#050212]/70 backdrop-blur-sm"
          />
          <aside
            className={`relative z-10 w-[250px] max-w-[80vw] h-full flex flex-col border-r px-4 py-6 backdrop-blur-xl ${
              darkMode
                ? "bg-[#11082E]/98 border-violet-400/25"
                : "bg-white/95 border-violet-300"
            }`}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="relative z-30 flex items-center justify-between md:justify-end px-4 sm:px-8 lg:px-12 pt-5 pb-1">
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Abrir menú"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                darkMode
                  ? "bg-[#1a0f3e]/90 border-violet-400/30 text-white"
                  : "bg-white/80 border-violet-300 text-[#2c195c]"
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
            <RiwiLogo size="sm" darkText={!darkMode} />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2.5 cursor-pointer bg-transparent border-0"
            >
              {isAdmin && (
                <span
                  className={`hidden sm:inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
                    darkMode
                      ? "border-violet-400/40 bg-[#7C4DFF]/25 text-violet-100"
                      : "border-violet-300 bg-violet-100 text-violet-800"
                  }`}
                >
                  <ShieldCheck className={`w-3.5 h-3.5 ${darkMode ? "text-violet-300" : "text-violet-600"}`} />
                  Admin
                </span>
              )}
              <span
                className={`w-10 h-10 rounded-full border flex items-center justify-center text-sm font-bold transition-transform hover:scale-105 ${
                  darkMode
                    ? "bg-[#2B1D5C]/90 border-violet-400/35 text-white shadow-[0_4px_16px_rgba(10,4,32,0.5)]"
                    : "bg-gradient-to-br from-[#7C4DFF] to-[#5B21B6] border-violet-300 text-white shadow-[0_6px_16px_rgba(109,40,217,0.24)]"
                }`}
              >
                {userInitials}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                } ${darkMode ? "text-violet-200" : "text-[#2c195c]"}`}
              />
            </button>

            {menuOpen && (
              <div
                className={`absolute right-0 mt-2 w-56 rounded-xl border p-1.5 text-sm shadow-2xl backdrop-blur-xl z-50 ${
                  darkMode
                    ? "border-violet-400/30 bg-[#170c3c]/95 text-violet-100"
                    : "border-violet-200 bg-white/95 text-[#1c103d]"
                }`}
              >
                <div
                  className={`px-3 py-2 border-b ${
                    darkMode ? "border-violet-500/20" : "border-violet-200/80"
                  }`}
                >
                  <div className="text-xs font-semibold truncate">{userEmail}</div>
                  {user?.documentNumber && (
                    <div
                      className={`mt-0.5 text-[11px] ${
                        darkMode ? "text-violet-300/85" : "text-violet-700/80"
                      }`}
                    >
                      {user.documentType} • {user.documentNumber}
                    </div>
                  )}
                  <div
                    className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      darkMode
                        ? "bg-violet-500/20 border-violet-400/30 text-violet-200"
                        : "bg-violet-100 border-violet-300 text-violet-800"
                    }`}
                  >
                    {isAdmin ? "Administrador" : "Aspirante"}
                  </div>
                </div>
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate("admin-etapas");
                    }}
                    className={`mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium cursor-pointer border-0 bg-transparent ${
                      darkMode
                        ? "text-violet-200 hover:bg-violet-500/20"
                        : "text-violet-800 hover:bg-violet-100"
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Acceso administrativo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className={`mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium cursor-pointer border-0 bg-transparent ${
                    darkMode
                      ? "text-rose-300 hover:bg-rose-500/15"
                      : "text-rose-600 hover:bg-rose-50"
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main body + Modal overlay scoped nicely inside main workspace */}
        <main className="relative flex-1 px-4 sm:px-8 lg:px-12 pb-6 flex flex-col justify-between">
          <div className="relative flex-1 flex flex-col justify-end min-w-0">
            {children}

            {/* Route Modal sits cleanly inside main workspace so sidebar, user avatar, bottom bar & fox silhouette stay visible */}
            {modalContent}
          </div>

          {/* Bottom info bar spanning cleanly below the content and mascot */}
          {tipBannerText && (
            <div className="relative z-30">
              <div
                className={`rounded-2xl border px-4 sm:px-6 py-3.5 backdrop-blur-xl transition-all ${
                  darkMode
                    ? "bg-[#1A0E46]/88 border-violet-400/30 text-violet-100/90 shadow-[0_12px_36px_rgba(6,2,22,0.55)]"
                    : "bg-white/80 border-violet-300 text-[#2b175e]"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3.5 text-xs sm:text-[13.5px]">
                    <Lightbulb
                      className={`w-6 h-6 shrink-0 ${
                        darkMode
                          ? "text-[#8B68FF] drop-shadow-[0_0_8px_rgba(139,104,255,0.65)]"
                          : "text-violet-600"
                      }`}
                    />
                    <span>{tipBannerText}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setKnowMoreOpen((v) => !v)}
                    className={`self-end sm:self-auto inline-flex items-center gap-2.5 rounded-full border px-5 py-2 text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
                      darkMode
                        ? "bg-[#25165E]/90 border-violet-400/35 text-violet-100 hover:bg-violet-600/35"
                        : "bg-violet-100 border-violet-300 text-violet-900 hover:bg-violet-200"
                    }`}
                  >
                    <span>Saber más</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        knowMoreOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>

                {knowMoreOpen && (
                  <div
                    className={`mt-3 pt-3 border-t text-xs leading-relaxed ${
                      darkMode
                        ? "border-violet-400/20 text-violet-200/90"
                        : "border-violet-200 text-[#3c2774]"
                    }`}
                  >
                    El proceso de ingreso en Riwi consta de 3 fases secuenciales: (1) Exámenes de
                    Lógica e Inglés, (2) Carga de documentos y validación del staff, y (3) Firma
                    digital del contrato. Cada etapa se desbloquea automáticamente al completar la
                    anterior.
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
