import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  ArrowRight,
  ArrowLeft,
  Lock,
  ShieldCheck,
  Check,
  Clock,
  RefreshCw,
  AlertCircle,
  Sparkles,
  MailCheck,
} from "lucide-react";
import RiwiLogo from "../components/RiwiLogo.jsx";
import BlueprintBackdrop from "../components/BlueprintBackdrop.jsx";
import OtpCodeInput from "../components/OtpCodeInput.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import {
  DOCUMENT_TYPE_OPTIONS,
  DEMO_LEARNER_DOCUMENT,
  OTP_LENGTH,
  OTP_RESEND_SECONDS,
  OTP_EXPIRY_MS,
  sanitizeDocumentInput,
  validateDocumentId,
  generateVerificationCode,
  validateVerificationCode,
  formatCountdown,
} from "../auth/authLogic.js";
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
      className={`pointer-events-none hidden sm:block absolute ${posClasses[position]} text-[#5534A8]/45`}
    >
      <path d="M2 14H20M14 2V20" stroke="currentColor" strokeWidth="1" />
      <path d="M8 18H18V8" stroke="currentColor" strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

export default function Login({ onBackLanding, onOpenInfo }) {
  const { loginLearnerByDocument } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Step 1 state: ID document entry
  const [step, setStep] = useState(1); // 1 | 2
  const [documentType, setDocumentType] = useState("CC");
  const [documentNumber, setDocumentNumber] = useState("");
  const [docSession, setDocSession] = useState(null);

  // Step 2 state: 6-digit OTP verification + resend countdown timer
  const [otpCode, setOtpCode] = useState("");
  const [expectedCode, setExpectedCode] = useState("");
  const [codeExpiresAt, setCodeExpiresAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [error, setError] = useState("");

  const redirectFrom = location.state?.from || null;

  // Resend countdown timer tick
  useEffect(() => {
    if (step !== 2 || secondsLeft <= 0) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, secondsLeft > 0]);

  const selectedDocRule =
    DOCUMENT_TYPE_OPTIONS.find((opt) => opt.id === documentType) || DOCUMENT_TYPE_OPTIONS[0];

  function goAfterLogin() {
    const destination =
      redirectFrom &&
      redirectFrom !== "/login" &&
      redirectFrom !== "/admin/login" &&
      !redirectFrom.startsWith("/admin")
        ? redirectFrom
        : "/app/inicio";
    navigate(destination, { replace: true });
  }

  function issueVerificationCode(verifiedDoc, isResend = false) {
    const code = generateVerificationCode();
    setExpectedCode(code);
    setCodeExpiresAt(Date.now() + OTP_EXPIRY_MS);
    setSecondsLeft(OTP_RESEND_SECONDS);
    setOtpCode("");
    setError("");
    if (isResend) {
      setResendCount((c) => c + 1);
      onOpenInfo?.(`Se envió un nuevo código de 6 dígitos a ${verifiedDoc.maskedEmail}.`);
    } else {
      onOpenInfo?.(`Código de 6 dígitos enviado a ${verifiedDoc.maskedEmail}.`);
    }
  }

  function handleDocumentTypeChange(nextType) {
    setDocumentType(nextType);
    setDocumentNumber((prev) => sanitizeDocumentInput(nextType, prev));
    if (error) setError("");
  }

  function handleDocumentNumberChange(e) {
    setDocumentNumber(sanitizeDocumentInput(documentType, e.target.value));
    if (error) setError("");
  }

  function handleFillDemoDocument() {
    setDocumentType(DEMO_LEARNER_DOCUMENT.documentType);
    setDocumentNumber(DEMO_LEARNER_DOCUMENT.documentNumber);
    setError("");
  }

  function handleRequestCode(e) {
    e.preventDefault();
    const result = validateDocumentId(documentType, documentNumber);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setDocSession(result);
    setStep(2);
    issueVerificationCode(result, false);
  }

  function handleResendCode() {
    if (secondsLeft > 0 || !docSession) return;
    issueVerificationCode(docSession, true);
  }

  function handleBackToDocument() {
    setStep(1);
    setOtpCode("");
    setError("");
    setSecondsLeft(0);
  }

  function handleVerifyCode(e) {
    e.preventDefault();
    if (!docSession) return;

    const check = validateVerificationCode(otpCode, expectedCode, {
      expiresAt: codeExpiresAt,
    });

    if (!check.ok) {
      setError(check.error);
      return;
    }

    setError("");
    loginLearnerByDocument({
      documentType: docSession.documentType,
      documentNumber: docSession.documentNumber,
      displayName: docSession.displayName,
      email: docSession.email,
    });
    onOpenInfo?.(`¡Bienvenido, ${docSession.displayName}! Acceso verificado.`);
    goAfterLogin();
  }

  const resendProgressPct = Math.round(
    ((OTP_RESEND_SECONDS - secondsLeft) / OTP_RESEND_SECONDS) * 100
  );

  return (
    <div className="min-h-screen w-full riwi-cosmic-bg-light relative overflow-hidden flex flex-col">
      <BlueprintBackdrop variant="light" />

      {/* Dark top navbar matching Penpot Login */}
      <header className="relative z-20 flex items-center justify-between px-5 sm:px-9 lg:px-14 h-[64px] bg-[#140A38] border-b border-violet-400/20 text-white shadow-[0_4px_20px_rgba(12,5,36,0.35)]">
        <button
          type="button"
          onClick={onBackLanding}
          className="bg-transparent border-0 p-0 cursor-pointer"
        >
          <RiwiLogo size="md" darkText={false} />
        </button>
        <nav className="flex items-center gap-4 sm:gap-8 text-xs sm:text-[14px] font-medium text-violet-100/90">
          <button
            type="button"
            onClick={() => onOpenInfo("Documentación disponible al iniciar sesión.")}
            className="hidden sm:inline-block bg-transparent border-0 text-violet-100/90 hover:text-white cursor-pointer transition-colors"
          >
            Documentación
          </button>
          <button
            type="button"
            onClick={() => onOpenInfo("Soporte Riwi: soporte@riwi.io")}
            className="hidden sm:inline-block bg-transparent border-0 text-violet-100/90 hover:text-white cursor-pointer transition-colors"
          >
            Soporte
          </button>
          <button
            type="button"
            onClick={onBackLanding}
            className="bg-transparent border-0 text-white hover:text-violet-300 cursor-pointer font-semibold whitespace-nowrap transition-colors"
          >
            Volver al Inicio
          </button>
        </nav>
      </header>

      {/* Center login card */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="relative w-full max-w-[454px]">
          <CardCornerMark position="tl" />
          <CardCornerMark position="tr" />
          <CardCornerMark position="bl" />
          <CardCornerMark position="br" />

          {/* Ambient violet aura behind login card */}
          <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-[#7C4DFF]/30 blur-2xl" />

          <div className="relative rounded-[22px] border border-violet-300/35 bg-gradient-to-b from-[#34168C] via-[#26106B] to-[#1D0C54] px-6 py-7 sm:px-9 sm:py-8 text-white shadow-[0_24px_80px_rgba(44,16,112,0.62)]">
            <div className="flex flex-col items-center text-center mb-5">
              <RiwiLogo size="lg" darkText={false} />
              <div className="text-[26px] font-bold tracking-tight leading-tight mt-0.5">
                onboarding
              </div>
              <p className="mt-1.5 text-[13px] text-violet-200/85">
                {step === 1
                  ? "Ingresa tu documento de identidad para continuar"
                  : "Valida tu identidad con el código de 6 dígitos"}
              </p>
            </div>

            {/* Two-step progress indicator */}
            <div className="mb-5 flex items-center gap-2" aria-label="Pasos de inicio de sesión">
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border transition-all ${
                    step > 1
                      ? "bg-emerald-500/25 border-emerald-400/70 text-emerald-200"
                      : "bg-[#7C4DFF] border-violet-200 text-white shadow-[0_0_12px_rgba(124,77,255,0.65)]"
                  }`}
                >
                  {step > 1 ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : "1"}
                </span>
                <span
                  className={`text-[11.5px] font-semibold ${
                    step === 1 ? "text-white" : "text-emerald-200"
                  }`}
                >
                  Documento
                </span>
              </div>

              <div className="flex-1 h-[3px] rounded-full bg-violet-300/20 overflow-hidden">
                <div
                  className="h-full rounded-full riwi-progress-beam transition-all duration-300"
                  style={{ width: step === 1 ? "45%" : "100%" }}
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border transition-all ${
                    step === 2
                      ? "bg-[#7C4DFF] border-violet-200 text-white shadow-[0_0_12px_rgba(124,77,255,0.65)]"
                      : "bg-white/[0.06] border-violet-300/30 text-violet-200/70"
                  }`}
                >
                  2
                </span>
                <span
                  className={`text-[11.5px] font-semibold ${
                    step === 2 ? "text-white" : "text-violet-200/70"
                  }`}
                >
                  Código
                </span>
              </div>
            </div>

            {redirectFrom && (
              <div
                role="status"
                className="mb-4 rounded-xl border border-violet-300/35 bg-white/[0.08] px-3.5 py-2.5 text-xs text-violet-100 flex items-center gap-2"
              >
                <Lock className="w-3.5 h-3.5 text-violet-200 shrink-0" />
                <span>
                  Inicia sesión para acceder a{" "}
                  <code className="rounded bg-black/25 px-1.5 py-0.5 text-[11px]">
                    {redirectFrom}
                  </code>
                  .
                </span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.form
                  key="step-document"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleRequestCode}
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="learner-doc-type"
                      className="block text-[12px] font-medium text-white/95 mb-1.5"
                    >
                      Tipo de documento
                    </label>
                    <select
                      id="learner-doc-type"
                      value={documentType}
                      onChange={(e) => handleDocumentTypeChange(e.target.value)}
                      className="w-full rounded-xl border border-violet-300/35 bg-white/[0.07] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-200/90 focus:bg-white/[0.11] transition-colors cursor-pointer"
                    >
                      {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id} className="bg-[#1D0C54] text-white">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="learner-doc-number"
                      className="block text-[12px] font-medium text-white/95 mb-1.5"
                    >
                      Número de documento
                    </label>
                    <div className="relative">
                      <CreditCard className="w-4 h-4 text-violet-200/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="learner-doc-number"
                        type="text"
                        inputMode={selectedDocRule.numericOnly ? "numeric" : "text"}
                        autoComplete="off"
                        value={documentNumber}
                        onChange={handleDocumentNumberChange}
                        placeholder={
                          selectedDocRule.numericOnly ? "Ej. 1000123456" : "Ej. AB1234567"
                        }
                        className={`w-full rounded-xl border bg-white/[0.07] pl-10 pr-4 py-2.5 text-sm text-white placeholder-violet-200/45 focus:outline-none focus:bg-white/[0.11] transition-colors ${
                          error
                            ? "border-rose-400"
                            : "border-violet-300/35 focus:border-violet-200/90"
                        }`}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-violet-200/75">
                      Enviaremos un código temporal de 6 dígitos al correo asociado a tu documento.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl bg-rose-500/20 border border-rose-400/45 px-3 py-2.5 text-xs text-rose-100 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <span>Enviar código de verificación</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* Demo Document Helper */}
                  <div className="rounded-xl border border-violet-300/25 bg-[#190B4A]/75 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11.5px] text-violet-200/90">
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
                      <span className="truncate">
                        Demo: <strong className="text-white">CC {DEMO_LEARNER_DOCUMENT.documentNumber}</strong>
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleFillDemoDocument}
                      className="shrink-0 rounded-full border border-violet-300/35 bg-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/[0.16] cursor-pointer transition-colors"
                    >
                      Usar demo
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.form
                  key="step-otp"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleVerifyCode}
                  noValidate
                  className="space-y-4"
                >
                  {/* Verified Document Pill + Change Document */}
                  <div className="rounded-xl border border-violet-300/25 bg-[#1B0C4D]/80 px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#7C4DFF]/25 border border-violet-300/35 flex items-center justify-center shrink-0">
                        <MailCheck className="w-4 h-4 text-violet-200" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[12px] font-bold text-white truncate">
                          {docSession?.documentType} • {docSession?.documentNumber}
                        </div>
                        <div className="text-[11px] text-violet-200/80 truncate">
                          Enviado a <strong className="text-violet-100">{docSession?.maskedEmail}</strong>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleBackToDocument}
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-300/30 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-violet-100 hover:bg-white/[0.14] cursor-pointer shrink-0 transition-colors"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Cambiar</span>
                    </button>
                  </div>

                  {/* 6-Digit OTP Input */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[12px] font-semibold text-white/95">
                        Código de verificación (6 dígitos)
                      </label>
                      <span className="text-[11px] text-violet-200/75">
                        {otpCode.length}/{OTP_LENGTH}
                      </span>
                    </div>

                    <OtpCodeInput
                      value={otpCode}
                      onChange={(nextVal) => {
                        setOtpCode(nextVal);
                        if (error) setError("");
                      }}
                      hasError={Boolean(error)}
                    />
                  </div>

                  {/* Resend Countdown Timer Bar */}
                  <div className="rounded-xl border border-violet-300/20 bg-[#1A0C4A]/70 px-3.5 py-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      {secondsLeft > 0 ? (
                        <span className="inline-flex items-center gap-1.5 text-violet-200/85">
                          <Clock className="w-3.5 h-3.5 text-[#A78BFA]" />
                          <span>
                            Reenviar código en{" "}
                            <strong className="text-white tabular-nums">
                              {formatCountdown(secondsLeft)}
                            </strong>
                          </span>
                        </span>
                      ) : (
                        <span className="text-violet-100/90">¿No recibiste el código?</span>
                      )}

                      <button
                        type="button"
                        disabled={secondsLeft > 0}
                        onClick={handleResendCode}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all ${
                          secondsLeft > 0
                            ? "border border-violet-300/20 bg-white/[0.04] text-violet-200/45 cursor-not-allowed"
                            : "border border-violet-300/45 bg-[#7C4DFF]/35 text-white hover:bg-[#7C4DFF]/55 cursor-pointer"
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Reenviar código</span>
                      </button>
                    </div>

                    {secondsLeft > 0 && (
                      <div className="h-1 w-full rounded-full bg-violet-300/15 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#C4B5FD] transition-all duration-1000 ease-linear"
                          style={{ width: `${resendProgressPct}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Simulated Delivery Helper Banner (for demo verification) */}
                  {expectedCode && (
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/12 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11.5px] text-emerald-100">
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        <span>
                          Código demo{resendCount > 0 ? ` (#${resendCount + 1})` : ""}:{" "}
                          <strong className="font-mono tracking-widest text-white">
                            {expectedCode}
                          </strong>
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpCode(expectedCode);
                          setError("");
                        }}
                        className="shrink-0 rounded-full border border-emerald-300/40 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/35 cursor-pointer transition-colors"
                      >
                        Pegar código
                      </button>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl bg-rose-500/20 border border-rose-400/45 px-3 py-2.5 text-xs text-rose-100 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <span>Verificar código e ingresar</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="mt-5 text-center text-[11.5px] text-violet-200/80 space-y-2">
              <div>
                ¿Problemas con tu documento o código?{" "}
                <button
                  type="button"
                  onClick={() => onOpenInfo("Soporte Riwi: soporte@riwi.io")}
                  className="bg-transparent border-0 p-0 text-violet-100 hover:underline cursor-pointer"
                >
                  Contacta a soporte
                </button>
              </div>
              <div className="pt-2.5 border-t border-violet-300/20">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-violet-200 hover:text-white font-semibold no-underline"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-violet-300" />
                  <span>Acceso administrativo (/admin/login)</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
