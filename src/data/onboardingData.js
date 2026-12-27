export const STAGE_STORAGE_KEY = "riwi_onboarding_stages_v1";
export const PROGRESS_STORAGE_KEY = "riwi_onboarding_progress_v1";

export const STAGE_ICON_OPTIONS = [
  { id: "clipboard-list", label: "Evaluación" },
  { id: "file-up", label: "Documentos" },
  { id: "pen-tool", label: "Firma" },
  { id: "code", label: "Código" },
  { id: "book-open", label: "Inducción" },
  { id: "users", label: "Entrevista" },
  { id: "calendar", label: "Agenda" },
  { id: "briefcase", label: "Perfil" },
  { id: "award", label: "Logro" },
  { id: "check-circle", label: "Validación" },
];

export const STAGE_CATEGORY_OPTIONS = [
  { id: "evaluacion", label: "Evaluación" },
  { id: "documentacion", label: "Documentación" },
  { id: "legal", label: "Legal / Contrato" },
  { id: "induccion", label: "Inducción" },
  { id: "tecnico", label: "Reto técnico" },
  { id: "entrevista", label: "Entrevista" },
];

export const DEFAULT_STAGES = [
  {
    id: "stage-exams",
    order: 1,
    name: "Exámenes de ingreso",
    subtitle: "Lógica e Inglés",
    description:
      "Evaluamos tu razonamiento lógico y nivel de inglés mediante dos pruebas cronometradas en línea.",
    icon: "clipboard-list",
    category: "evaluacion",
    estimatedMinutes: 180,
    estimatedResponseTime: "Inmediato al finalizar",
    updatedAt: "2026-12-27T12:00:00.000Z",
    nextStep:
      "Inicia y completa la Prueba de Inglés (90 min) para habilitar automáticamente la fase de Carga de documentos.",
    isRequired: true,
    isActive: true,
    chips: [
      { icon: "clock", label: "180 min totales" },
      { icon: "lock-open", label: "Desbloqueo progresivo" },
    ],
    prepTitle: "PREPÁRATE ASÍ",
    checklist: [
      "Entorno tranquilo y conexión estable",
      "El temporizador corre de forma continua al iniciar",
      "Pruebas individuales, sin herramientas externas ni IA",
    ],
    tip: "Al terminar Lógica e Inglés se habilita automáticamente la carga de documentos.",
    ctaLabel: "Ir a Prueba de Inglés",
    systemKey: "exams",
  },
  {
    id: "stage-docs",
    order: 2,
    name: "Carga de documentos",
    subtitle: "Habilitado al finalizar exámenes",
    description:
      "Envío de tu documentación personal y académica en formato digital para validación del equipo Riwi.",
    icon: "file-up",
    category: "documentacion",
    estimatedMinutes: 15,
    estimatedResponseTime: "24 a 48 horas hábiles",
    updatedAt: "2026-12-27T12:00:00.000Z",
    nextStep:
      "Sube tu documento de identidad, certificado de estudios y hoja de vida en PDF para iniciar la validación del staff Riwi.",
    isRequired: true,
    isActive: true,
    chips: [
      { icon: "file-text", label: "3 archivos requeridos" },
      { icon: "shield-check", label: "Revisión del staff" },
    ],
    prepTitle: "PREPÁRATE DESDE YA",
    checklist: [
      "Documento de identidad (ambas caras en PDF)",
      "Certificado de estudios / Bachiller",
      "Hoja de vida actualizada",
    ],
    tip: "Si ya tienes tu cédula y diploma en PDF en tu PC, esta fase te tomará menos de 3 minutos.",
    ctaLabel: "Ir a cargar documentos",
    systemKey: "docs",
  },
  {
    id: "stage-contract",
    order: 3,
    name: "Firma de contrato",
    subtitle: "Fase final tras validación",
    description:
      "Formalización digital de tu compromiso formativo y términos de participación en el programa Riwi.",
    icon: "pen-tool",
    category: "legal",
    estimatedMinutes: 20,
    estimatedResponseTime: "Hasta 24 horas hábiles",
    updatedAt: "2026-12-27T12:00:00.000Z",
    nextStep:
      "Revisa los términos del bootcamp y completa tu firma electrónica para recibir tu bienvenida oficial y cronograma de inicio.",
    isRequired: true,
    isActive: true,
    chips: [
      { icon: "pen-tool", label: "Firma electrónica" },
      { icon: "user-check", label: "Aprobación final" },
    ],
    prepTitle: "QUÉ NECESITARÁS",
    checklist: [
      "Validación aprobada de tus 3 documentos",
      "Correo personal activo para recibir el enlace",
      "Lectura de términos y condiciones del bootcamp",
    ],
    tip: "Una vez firmado el contrato recibirás tu bienvenida oficial y cronograma de inicio.",
    ctaLabel: "Firmar contrato",
    systemKey: "contract",
  },
];

export function normalizeStageOrders(stages) {
  return stages.map((stage, index) => ({
    ...stage,
    order: index + 1,
  }));
}

export function reorderStages(stages, fromIndex, toIndex) {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= stages.length ||
    toIndex >= stages.length ||
    fromIndex === toIndex
  ) {
    return stages;
  }
  const next = [...stages];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return normalizeStageOrders(next);
}

export function insertStageAtOrder(stages, newStage, targetOrder) {
  const clampedIndex = Math.max(0, Math.min(stages.length, (Number(targetOrder) || stages.length + 1) - 1));
  const next = [...stages];
  next.splice(clampedIndex, 0, newStage);
  return normalizeStageOrders(next);
}

export function updateStageWithOrder(stages, updatedStage, targetOrder) {
  const currentIndex = stages.findIndex((s) => s.id === updatedStage.id);
  if (currentIndex === -1) return stages;

  const withoutCurrent = stages.filter((s) => s.id !== updatedStage.id);
  const clampedIndex = Math.max(
    0,
    Math.min(withoutCurrent.length, (Number(targetOrder) || currentIndex + 1) - 1)
  );
  withoutCurrent.splice(clampedIndex, 0, updatedStage);
  return normalizeStageOrders(withoutCurrent);
}

export function createStageId(name = "etapa") {
  const slug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return `stage-${slug || "custom"}-${Date.now().toString(36)}`;
}

function hydrateStageDefaults(stage) {
  const fallback =
    DEFAULT_STAGES.find(
      (def) =>
        def.id === stage.id ||
        (stage.systemKey && def.systemKey === stage.systemKey)
    ) || null;

  return {
    ...stage,
    ctaLabel:
      stage.systemKey === "docs" && stage.ctaLabel === "Cargar documentos (simular)"
        ? "Ir a cargar documentos"
        : stage.ctaLabel,
    estimatedResponseTime:
      stage.estimatedResponseTime ||
      fallback?.estimatedResponseTime ||
      "24 a 48 horas hábiles",
    updatedAt:
      stage.updatedAt ||
      fallback?.updatedAt ||
      "2026-12-27T12:00:00.000Z",
    nextStep:
      stage.nextStep ||
      fallback?.nextStep ||
      stage.tip ||
      "Completa esta etapa para desbloquear automáticamente la siguiente fase de tu ruta.",
  };
}

export function loadStages() {
  try {
    const raw = window.localStorage.getItem(STAGE_STORAGE_KEY);
    if (!raw) return normalizeStageOrders(DEFAULT_STAGES);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return normalizeStageOrders(DEFAULT_STAGES);
    }
    return normalizeStageOrders(parsed.map(hydrateStageDefaults));
  } catch {
    return normalizeStageOrders(DEFAULT_STAGES);
  }
}

export function saveStages(stages) {
  try {
    window.localStorage.setItem(STAGE_STORAGE_KEY, JSON.stringify(normalizeStageOrders(stages)));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function loadProgressState() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { completedStageIds: [], stageUpdatedAtMap: {} };
    const parsed = JSON.parse(raw);
    return {
      completedStageIds: Array.isArray(parsed?.completedStageIds)
        ? parsed.completedStageIds
        : [],
      stageUpdatedAtMap:
        parsed?.stageUpdatedAtMap && typeof parsed.stageUpdatedAtMap === "object"
          ? parsed.stageUpdatedAtMap
          : {},
    };
  } catch {
    return { completedStageIds: [], stageUpdatedAtMap: {} };
  }
}

export function saveProgressState(state) {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function formatMinutesLabel(minutes) {
  const mins = Number(minutes);
  if (!mins || mins <= 0) return "Sin duración fija";
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hours} h (${mins} min)` : `${hours} h ${rem} min`;
}

export function formatUpdateDate(isoString) {
  if (!isoString) return "Sin fecha registrada";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Sin fecha registrada";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

export function getCategoryLabel(categoryId) {
  const match = STAGE_CATEGORY_OPTIONS.find((c) => c.id === categoryId);
  return match ? match.label : "General";
}

function buildStageChips(stage) {
  if (Array.isArray(stage.chips) && stage.chips.length > 0) {
    return stage.chips;
  }
  const chips = [];
  if (stage.estimatedMinutes > 0) {
    chips.push({ icon: "clock", label: `${stage.estimatedMinutes} min estimados` });
  }
  chips.push({
    icon: stage.isRequired ? "shield-check" : "lock-open",
    label: stage.isRequired ? "Etapa obligatoria" : "Etapa opcional",
  });
  return chips;
}

export function buildPhasesFromStages(
  stages,
  completedStageIds = [],
  stageUpdatedAtMap = {},
  { rejectedDocs = [] } = {}
) {
  const completedSet = new Set(completedStageIds);
  const hasRejectedDocs = Array.isArray(rejectedDocs) && rejectedDocs.length > 0;
  const activeStages = normalizeStageOrders(
    stages.filter((stage) => stage.isActive !== false).map(hydrateStageDefaults)
  );

  let foundActive = false;

  return activeStages.map((stage, index) => {
    const stepNumber = index + 1;
    const isDocsStage = stage.systemKey === "docs" || stage.id === "stage-docs";
    const isCompleted = isDocsStage && hasRejectedDocs ? false : completedSet.has(stage.id);
    let status = "locked";

    if (isCompleted) {
      status = "completed";
    } else if (!foundActive) {
      status = "active";
      foundActive = true;
    }

    const prevStage = index > 0 ? activeStages[index - 1] : null;
    const nextStage = index < activeStages.length - 1 ? activeStages[index + 1] : null;

    let badge;
    let stepperBadge;
    let ctaLabel;
    let ctaDisabled = status !== "active";

    if (stage.systemKey === "exams") {
      badge = isCompleted
        ? "Completada • 2 de 2 completados"
        : status === "active"
          ? "En curso • 1 de 2 completados"
          : "Bloqueada • Próxima etapa";
      stepperBadge = isCompleted
        ? "Completado • 2 de 2"
        : status === "active"
          ? "En curso • 1 de 2 completados"
          : "Pendiente";
      ctaLabel = isCompleted
        ? "Exámenes completados ✓"
        : status === "active"
          ? stage.ctaLabel || "Ir a Prueba de Inglés"
          : prevStage
            ? `Se habilitará al completar ${prevStage.name}`
            : "Etapa bloqueada";
    } else if (stage.systemKey === "docs") {
      if (hasRejectedDocs) {
        badge = "Acción requerida • Documento rechazado";
        stepperBadge = "Subir de nuevo";
        ctaLabel = "Subir documento de nuevo";
        ctaDisabled = false;
      } else {
        badge = isCompleted
          ? "Completada • Validación enviada"
          : status === "active"
            ? "Disponible • Etapa actual"
            : "Bloqueada • Próxima etapa";
        stepperBadge = isCompleted
          ? "Completado"
          : status === "active"
            ? "Disponible"
            : "Pendiente";
        ctaLabel = isCompleted
          ? "Documentos cargados ✓"
          : status === "active"
            ? stage.ctaLabel || "Ir a cargar documentos"
            : prevStage
              ? `Se habilitará al completar ${prevStage.name}`
              : "Se habilitará al completar la etapa anterior";
      }
    } else if (stage.systemKey === "contract") {
      badge = isCompleted
        ? "Completada • Contrato firmado"
        : status === "active"
          ? "Disponible • Firma pendiente"
          : "Bloqueada • Sujeto a aprobación del staff";
      stepperBadge = isCompleted
        ? "Completado"
        : status === "active"
          ? "Disponible"
          : "Sujeto a aprobación del staff";
      ctaLabel = isCompleted
        ? "Contrato firmado ✓"
        : status === "active"
          ? stage.ctaLabel || "Firmar contrato"
          : prevStage
            ? `Se habilitará al completar ${prevStage.name}`
            : "Se habilitará al validar tus documentos";
    } else {
      badge = isCompleted
        ? "Completada • Etapa superada"
        : status === "active"
          ? "Disponible • Etapa actual"
          : "Bloqueada • Próxima etapa";
      stepperBadge = isCompleted
        ? "Completado"
        : status === "active"
          ? "Disponible"
          : stage.isRequired
            ? "Pendiente"
            : "Opcional";
      ctaLabel = isCompleted
        ? "Etapa completada ✓"
        : status === "active"
          ? stage.ctaLabel || "Completar etapa (simular)"
          : prevStage
            ? `Se habilitará al completar ${prevStage.name}`
            : "Etapa bloqueada";
    }

    const resolvedUpdatedAt =
      stageUpdatedAtMap[stage.id] || stage.updatedAt || "2026-12-27T12:00:00.000Z";

    let nextStepTitle;
    let nextStepDescription;
    if (isDocsStage && hasRejectedDocs) {
      const rejectedSummary = rejectedDocs
        .map((d) =>
          d.reviewReason ? `${d.title} (${d.reviewReason})` : d.title
        )
        .join("; ");
      nextStepTitle = "Acción requerida: vuelve a subir tu documentación";
      nextStepDescription = `El staff rechazó ${rejectedDocs.length === 1 ? "un documento" : `${rejectedDocs.length} documentos`}: ${rejectedSummary}. Reemplázalo en Mis documentos y envíalo nuevamente a validación.`;
    } else if (status === "completed") {
      nextStepTitle = nextStage
        ? `Avanza a Fase ${stepNumber + 1}: ${nextStage.name}`
        : "¡Proceso de ingreso completado!";
      nextStepDescription = nextStage
        ? `Ya superaste esta etapa. Continúa ahora con "${nextStage.name}" para seguir avanzando en tu ingreso.`
        : "Has finalizado todas las etapas activas de tu ruta de onboarding en Riwi. Mantente atento a tu correo.";
    } else if (status === "active") {
      nextStepTitle = `Acción recomendada ahora`;
      nextStepDescription =
        stage.nextStep ||
        stage.tip ||
        "Completa esta fase para habilitar automáticamente la siguiente etapa de tu proceso.";
    } else {
      nextStepTitle = prevStage
        ? `Primero completa: ${prevStage.name}`
        : "Etapa pendiente por habilitar";
      nextStepDescription = prevStage
        ? `Esta fase se desbloqueará automáticamente en cuanto finalices "${prevStage.name}". Mientras tanto puedes revisar los requisitos de preparación.`
        : stage.nextStep || "Esta etapa se habilitará conforme avances en la ruta.";
    }

    return {
      id: stage.id,
      order: stepNumber,
      name: stage.name,
      icon: stage.icon || "clipboard-list",
      category: stage.category || "evaluacion",
      estimatedMinutes: stage.estimatedMinutes || 0,
      estimatedResponseTime: stage.estimatedResponseTime || "24 a 48 horas hábiles",
      updatedAt: resolvedUpdatedAt,
      nextStep: stage.nextStep || "",
      nextStepTitle,
      nextStepDescription,
      nextStageId: nextStage ? nextStage.id : null,
      nextStageName: nextStage ? nextStage.name : null,
      prevStageId: prevStage ? prevStage.id : null,
      prevStageName: prevStage ? prevStage.name : null,
      hasRejectionWarning: isDocsStage && hasRejectedDocs,
      rejectedDocs: isDocsStage ? rejectedDocs : [],
      isRequired: stage.isRequired !== false,
      systemKey: stage.systemKey || null,
      shortTitle: `${stepNumber}. ${stage.name}`,
      title: `Fase ${stepNumber}: ${stage.name}`,
      subtitle: stage.subtitle || "",
      status,
      badge,
      stepperBadge,
      description: stage.description || "",
      chips: buildStageChips(stage),
      prepTitle: stage.prepTitle || "PREPÁRATE ASÍ",
      checklist: Array.isArray(stage.checklist) ? stage.checklist : [],
      tip:
        stage.tip ||
        "Completa esta etapa para avanzar automáticamente a la siguiente fase de tu ruta.",
      ctaLabel,
      ctaDisabled,
      ctaAction: stage.id,
    };
  });
}

export function getPhases(englishDone, docsUploaded) {
  const completed = [];
  if (englishDone) completed.push("stage-exams");
  if (docsUploaded) completed.push("stage-docs");
  return buildPhasesFromStages(DEFAULT_STAGES, completed);
}
