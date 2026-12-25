export const ADMIN_DEMO_CREDENTIALS = {
  email: "admin@riwi.io",
  password: "AdminRiwi2026!",
};

export const DOCUMENT_TYPE_OPTIONS = [
  { id: "CC", label: "Cédula de ciudadanía (CC)", numericOnly: true, minLen: 6, maxLen: 12 },
  { id: "TI", label: "Tarjeta de identidad (TI)", numericOnly: true, minLen: 6, maxLen: 12 },
  { id: "CE", label: "Cédula de extranjería (CE)", numericOnly: true, minLen: 6, maxLen: 12 },
  { id: "PAS", label: "Pasaporte (PAS)", numericOnly: false, minLen: 6, maxLen: 15 },
  { id: "PPT", label: "Permiso por Protección Temporal (PPT)", numericOnly: false, minLen: 6, maxLen: 15 },
];

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 60;
export const OTP_EXPIRY_MS = 5 * 60 * 1000;

export const DEMO_LEARNER_DOCUMENT = {
  documentType: "CC",
  documentNumber: "1000123456",
};

const KNOWN_LEARNERS = {
  "CC:1000123456": {
    name: "Milton Ortega",
    email: "milton.ortega@riwi.io",
  },
  "CC:1020304050": {
    name: "Sofía Ramírez",
    email: "sofia.ramirez@riwi.io",
  },
};

const AUTHORIZED_ADMIN_EMAILS = new Set([
  "admin@riwi.io",
  "staff@riwi.io",
  "coordinador@riwi.io",
]);

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function getInitials(nameOrEmail) {
  const cleaned = String(nameOrEmail || "").trim();
  if (!cleaned) return "U";
  const parts = cleaned.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function maskEmail(email) {
  const value = String(email || "").trim();
  const [local, domain] = value.split("@");
  if (!local || !domain) return value;
  if (local.length <= 2) {
    return `${local[0] || "*"}***@${domain}`;
  }
  return `${local[0]}${"*".repeat(Math.min(4, Math.max(2, local.length - 2)))}${local[local.length - 1]}@${domain}`;
}

export function formatCountdown(totalSeconds) {
  const clamped = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function sanitizeDocumentInput(documentType, rawValue) {
  const rule =
    DOCUMENT_TYPE_OPTIONS.find((opt) => opt.id === documentType) || DOCUMENT_TYPE_OPTIONS[0];
  const raw = String(rawValue || "");
  if (rule.numericOnly) {
    return raw.replace(/\D+/g, "").slice(0, rule.maxLen);
  }
  return raw
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, rule.maxLen);
}

export function validateDocumentId(documentType, rawDocumentNumber) {
  const rule = DOCUMENT_TYPE_OPTIONS.find((opt) => opt.id === documentType);
  if (!rule) {
    return {
      ok: false,
      code: "INVALID_DOC_TYPE",
      error: "Selecciona un tipo de documento válido.",
    };
  }

  const trimmed = String(rawDocumentNumber || "").trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "MISSING_DOCUMENT",
      error: "Ingresa tu número de documento para recibir el código de acceso.",
    };
  }

  const normalized = rule.numericOnly
    ? trimmed.replace(/[\s.-]+/g, "")
    : trimmed.replace(/[\s-]+/g, "").toUpperCase();

  if (rule.numericOnly && !/^\d+$/.test(normalized)) {
    return {
      ok: false,
      code: "NON_NUMERIC_DOCUMENT",
      error: `El número de ${rule.id} solo debe contener dígitos.`,
    };
  }

  if (!rule.numericOnly && !/^[A-Z0-9]+$/.test(normalized)) {
    return {
      ok: false,
      code: "INVALID_CHARACTERS",
      error: `El número de ${rule.id} solo puede contener letras y números.`,
    };
  }

  if (normalized.length < rule.minLen || normalized.length > rule.maxLen) {
    return {
      ok: false,
      code: "INVALID_LENGTH",
      error: `El número de ${rule.id} debe tener entre ${rule.minLen} y ${rule.maxLen} caracteres.`,
    };
  }

  const known = KNOWN_LEARNERS[`${rule.id}:${normalized}`];
  const email = known ? known.email : `aspirante.${normalized.slice(-4)}@riwi.io`;
  const displayName = known ? known.name : `Aspirante ${normalized.slice(-4)}`;

  return {
    ok: true,
    documentType: rule.id,
    documentNumber: normalized,
    displayName,
    email,
    maskedEmail: maskEmail(email),
  };
}

export function generateVerificationCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function validateVerificationCode(
  inputCode,
  expectedCode,
  { expiresAt = null, now = Date.now() } = {}
) {
  const cleaned = String(inputCode || "").replace(/\D+/g, "");

  if (cleaned.length < OTP_LENGTH) {
    return {
      ok: false,
      code: "INCOMPLETE_CODE",
      error: `Ingresa los ${OTP_LENGTH} dígitos del código de verificación.`,
    };
  }

  if (expiresAt && now > expiresAt) {
    return {
      ok: false,
      code: "EXPIRED_CODE",
      error: "El código ha expirado. Solicita un nuevo código para continuar.",
    };
  }

  if (cleaned !== String(expectedCode || "")) {
    return {
      ok: false,
      code: "INVALID_CODE",
      error: "El código de 6 dígitos es incorrecto. Verifica e inténtalo de nuevo.",
    };
  }

  return { ok: true, code: "VALID" };
}

export function validateAdminCredentials(email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const rawPassword = String(password || "");

  if (!normalizedEmail || !rawPassword.trim()) {
    return {
      ok: false,
      code: "MISSING_FIELDS",
      error: "Ingresa tu correo administrativo y contraseña para continuar.",
    };
  }

  if (!isValidEmail(normalizedEmail)) {
    return {
      ok: false,
      code: "INVALID_EMAIL",
      error: "Ingresa un correo electrónico válido.",
    };
  }

  if (!AUTHORIZED_ADMIN_EMAILS.has(normalizedEmail)) {
    return {
      ok: false,
      code: "FORBIDDEN_ROLE",
      error:
        "Esta cuenta no tiene permisos de administrador. Ingresa con una cuenta autorizada del staff Riwi.",
    };
  }

  if (rawPassword !== ADMIN_DEMO_CREDENTIALS.password) {
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      error: "Credenciales administrativas incorrectas. Verifica tu correo y contraseña.",
    };
  }

  return {
    ok: true,
    user: {
      email: normalizedEmail,
      name: "Staff Administrador Riwi",
      initials: "AD",
      role: "admin",
      loginAt: new Date().toISOString(),
    },
  };
}

export function validateLearnerCredentials(email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const rawPassword = String(password || "");

  if (!normalizedEmail || !rawPassword.trim()) {
    return {
      ok: false,
      code: "MISSING_FIELDS",
      error: "Ingresa tu correo y contraseña para continuar.",
    };
  }

  if (!isValidEmail(normalizedEmail)) {
    return {
      ok: false,
      code: "INVALID_EMAIL",
      error: "Ingresa un correo electrónico válido.",
    };
  }

  const localPart = normalizedEmail.split("@")[0] || "Aspirante";
  const displayName = localPart.charAt(0).toUpperCase() + localPart.slice(1);

  return {
    ok: true,
    user: {
      email: normalizedEmail,
      name: displayName,
      initials: getInitials(displayName),
      role: "learner",
      loginAt: new Date().toISOString(),
    },
  };
}
