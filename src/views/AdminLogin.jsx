import React, { useState } from "react";
import {
  ShieldCheck,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Lock,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import RiwiLogo from "../components/RiwiLogo.jsx";
import BlueprintBackdrop from "../components/BlueprintBackdrop.jsx";
import { useAuth, ADMIN_DEMO_CREDENTIALS } from "../auth/AuthContext.jsx";
import { useLocation, useNavigate, Link } from "../router/Router.jsx";

function CardCornerMark({ position }) {
  const posClasses = {
    tl: "-top-5 -left-5",
    tr: "-top-5 -right-5 -scale-x-100",
    bl: "-bottom-5 -left-5 -scale-y-100",
    br: "-bottom-5 -right-5 -scale-x-100 -scale-y-100",
  };

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={`pointer-events-none hidden sm:block absolute ${posClasses[position]} text-violet-300/45`}
    >
      <path d="M2 14H20M14 2V20" stroke="currentColor" strokeWidth="1" />
      <path d="M8 18H18V8" stroke="currentColor" strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

export default function AdminLogin({ onOpenInfo }) {
  const { user, loginAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const redirectFrom = location.state?.from || null;
  const redirectReason = location.state?.reason || null;

  function handleFillDemo() {
    setEmail(ADMIN_DEMO_CREDENTIALS.email);
    setPassword(ADMIN_DEMO_CREDENTIALS.password);
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const result = loginAdmin({ email, password, rememberMe });
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError("");
    const destination =
      redirectFrom && redirectFrom !== "/admin/login" && redirectFrom !== "/login"
        ? redirectFrom
        : "/admin/etapas";

    if (onOpenInfo) {
      onOpenInfo("Sesión administrativa iniciada correctamente.");
    }
    navigate(destination, { replace: true });
  }

  return (
    <div className="min-h-screen w-full riwi-cosmic-bg relative overflow-hidden flex flex-col text-white">
      <BlueprintBackdrop variant="dark" />

      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[460px] w-[560px] rounded-full bg-[#7C4DFF]/22 blur-[120px]" />

      {/* Admin Top Navbar */}
      <header className="relative z-20 flex items-center justify-between px-5 sm:px-9 lg:px-14 h-[64px] bg-[#11082E]/90 border-b border-violet-400/20 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Link to="/" className="inline-flex items-center no-underline">
            <RiwiLogo size="md" darkText={false} />
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-[#7C4DFF]/25 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-violet-200">
            <ShieldCheck className="w-3 h-3" />
            Admin
          </span>
        </div>

        <nav className="flex items-center gap-4 sm:gap-7 text-xs sm:text-[13.5px] font-medium">
          <Link
            to="/login"
            className="text-violet-200/85 hover:text-white transition-colors no-underline"
          >
            Portal aspirantes
          </Link>
          <Link
            to="/"
            className="text-white hover:text-violet-300 font-semibold transition-colors no-underline whitespace-nowrap"
          >
            Volver al Inicio
          </Link>
        </nav>
      </header>

      {/* Center Admin Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="relative w-full max-w-[464px]">
          <CardCornerMark position="tl" />
          <CardCornerMark position="tr" />
          <CardCornerMark position="bl" />
          <CardCornerMark position="br" />

          <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-[#7C4DFF]/20 blur-2xl" />

          <div className="relative riwi-glass-card rounded-[22px] px-6 py-7 sm:px-9 sm:py-8 text-white">
            {/* Header Crest */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8358FF] via-[#6D3EF2] to-[#4E1FC2] border border-violet-200/55 flex items-center justify-center shadow-[0_0_28px_rgba(124,77,255,0.6)] mb-3.5">
                <ShieldCheck className="w-7 h-7 text-white" />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-[#2A1868]/80 px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-violet-200">
                <Lock className="w-3 h-3" />
                Zona privada • /admin/login
              </span>
              <h1 className="mt-2.5 text-[26px] font-bold tracking-tight leading-tight">
                Acceso Administrativo
              </h1>
              <p className="mt-1.5 text-[12.5px] text-violet-200/80 max-w-sm">
                Autentícate con tu cuenta de staff Riwi para gestionar etapas, orden y
                configuración del onboarding.
              </p>
            </div>

            {/* Guard Redirect Alert */}
            {redirectFrom && (
              <div
                role="status"
                className={`mb-5 rounded-xl border px-3.5 py-3 text-[12px] leading-relaxed ${
                  redirectReason === "insufficient-role"
                    ? "border-amber-400/40 bg-amber-500/15 text-amber-100"
                    : "border-violet-400/40 bg-[#2A186B]/85 text-violet-100"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <div className="space-y-1.5">
                    {redirectReason === "insufficient-role" && user ? (
                      <>
                        <p>
                          Tu sesión actual (<strong>{user.email}</strong>) tiene rol de aspirante y
                          no cuenta con permisos para acceder a{" "}
                          <code className="rounded bg-black/30 px-1.5 py-0.5 text-[11px]">
                            {redirectFrom}
                          </code>
                          .
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate("/app/progreso")}
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-amber-200 hover:text-white underline bg-transparent border-0 p-0 cursor-pointer"
                        >
                          <ArrowLeft className="w-3 h-3" />
                          Volver a Mi progreso
                        </button>
                      </>
                    ) : (
                      <p>
                        Ruta protegida:{" "}
                        <code className="rounded bg-black/30 px-1.5 py-0.5 text-[11px]">
                          {redirectFrom}
                        </code>
                        . Inicia sesión como administrador para continuar.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Admin Login Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[12px] font-semibold text-violet-100 mb-1.5"
                >
                  Correo administrativo
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-violet-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="admin@riwi.io"
                    className="w-full rounded-xl border border-violet-300/35 bg-[#120833]/85 pl-10 pr-4 py-2.5 text-sm text-white placeholder-violet-300/45 focus:outline-none focus:border-violet-300/85 focus:bg-[#190D46] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[12px] font-semibold text-violet-100 mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-violet-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-violet-300/35 bg-[#120833]/85 pl-10 pr-10 py-2.5 text-sm text-white placeholder-violet-300/45 focus:outline-none focus:border-violet-300/85 focus:bg-[#190D46] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 text-violet-200/80 hover:text-white cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember session */}
              <div className="flex items-center justify-between text-[12px]">
                <label className="inline-flex items-center gap-2 cursor-pointer text-violet-200/90 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-violet-400/50 accent-[#7C4DFF] cursor-pointer"
                  />
                  <span>Mantener sesión activa</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onOpenInfo &&
                    onOpenInfo("Contacta a TI Riwi (infra@riwi.io) para restablecer accesos admin.")
                  }
                  className="bg-transparent border-0 p-0 text-violet-300/85 hover:text-white cursor-pointer transition-colors"
                >
                  ¿Problemas de acceso?
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-400/45 bg-rose-500/18 px-3.5 py-2.5 text-xs text-rose-100 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.99]"
              >
                <span>Ingresar al panel administrativo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Demo Credentials Helper */}
            <div className="mt-5 rounded-xl border border-violet-400/25 bg-[#160B3E]/85 p-3.5 text-[11.5px] text-violet-200/90">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-violet-100">
                  <Sparkles className="w-3.5 h-3.5 text-[#A78BFA]" />
                  Credenciales demo de administrador
                </span>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="rounded-full border border-violet-400/40 bg-[#2C1A70] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#3B2491] cursor-pointer transition-colors"
                >
                  Autocompletar
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-violet-200/80">
                <span>
                  Correo: <code className="text-violet-100">{ADMIN_DEMO_CREDENTIALS.email}</code>
                </span>
                <span>
                  Clave: <code className="text-violet-100">{ADMIN_DEMO_CREDENTIALS.password}</code>
                </span>
              </div>
            </div>

            {/* Footer switch to learner portal */}
            <div className="mt-5 pt-4 border-t border-violet-400/18 text-center text-[12px] text-violet-200/80">
              ¿Eres aspirante del bootcamp?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-100 hover:text-white underline"
              >
                Ir al acceso de estudiantes
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
