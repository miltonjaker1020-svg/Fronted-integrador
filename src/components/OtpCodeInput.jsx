import React, { useRef, useEffect } from "react";
import { OTP_LENGTH } from "../auth/authLogic.js";

export default function OtpCodeInput({
  value = "",
  onChange,
  hasError = false,
  disabled = false,
  autoFocus = true,
}) {
  const inputRefs = useRef([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, idx) => value[idx] || "");

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  function commitDigits(nextDigits) {
    onChange(nextDigits.join(""));
  }

  function focusIndex(idx) {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, idx));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  }

  function handleChange(idx, raw) {
    const numeric = String(raw || "").replace(/\D+/g, "");
    if (!numeric) {
      const next = [...digits];
      next[idx] = "";
      commitDigits(next);
      return;
    }

    // Handle multi-digit paste/autofill directly into a single box
    if (numeric.length > 1) {
      const next = [...digits];
      for (let i = 0; i < numeric.length && idx + i < OTP_LENGTH; i += 1) {
        next[idx + i] = numeric[i];
      }
      commitDigits(next);
      focusIndex(Math.min(OTP_LENGTH - 1, idx + numeric.length));
      return;
    }

    const next = [...digits];
    next[idx] = numeric[0];
    commitDigits(next);

    if (idx < OTP_LENGTH - 1) {
      focusIndex(idx + 1);
    }
  }

  function handleKeyDown(idx, e) {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[idx]) {
        next[idx] = "";
        commitDigits(next);
      } else if (idx > 0) {
        next[idx - 1] = "";
        commitDigits(next);
        focusIndex(idx - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusIndex(idx - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusIndex(idx + 1);
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = (e.clipboardData?.getData("text") || "")
      .replace(/\D+/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array.from({ length: OTP_LENGTH }, (_, i) => pasted[i] || "");
    commitDigits(next);
    focusIndex(Math.min(OTP_LENGTH - 1, pasted.length));
  }

  return (
    <div
      role="group"
      aria-label="Código de verificación de 6 dígitos"
      onPaste={handlePaste}
      className="grid grid-cols-6 gap-2 sm:gap-2.5"
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={OTP_LENGTH}
          disabled={disabled}
          value={digit}
          aria-label={`Dígito ${idx + 1} de ${OTP_LENGTH}`}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onFocus={(e) => e.target.select()}
          className={`h-12 sm:h-13 w-full rounded-xl border text-center text-lg sm:text-xl font-bold tracking-wider transition-all focus:outline-none ${
            hasError
              ? "border-rose-400 bg-rose-500/15 text-white shadow-[0_0_14px_rgba(244,63,94,0.3)]"
              : digit
                ? "border-violet-300/85 bg-[#2F1A78]/90 text-white shadow-[0_0_16px_rgba(139,92,246,0.38)]"
                : "border-violet-300/35 bg-white/[0.06] text-white focus:border-violet-200 focus:bg-white/[0.12] focus:shadow-[0_0_16px_rgba(139,92,246,0.4)]"
          } disabled:opacity-50`}
        />
      ))}
    </div>
  );
}
