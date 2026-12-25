export const STAGE_STORAGE_KEY = "riwi_onboarding_stages_v1";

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
    ctaLabel: "Cargar documentos (simular)",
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

export function loadStages() {
  try {
    const raw = window.localStorage.getItem(STAGE_STORAGE_KEY);
    if (!raw) return normalizeStageOrders(DEFAULT_STAGES);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return normalizeStageOrders(DEFAULT_STAGES);
    }
    return normalizeStageOrders(parsed);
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

export function formatMinutesLabel(minutes) {
  const mins = Number(minutes);
  if (!mins || mins <= 0) return "Sin duración fija";
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hours} h (${mins} min)` : `${hours} h ${rem} min`;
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

export function buildPhasesFromStages(stages, completedStageIds = []) {
  const completedSet = new Set(completedStageIds);
  const activeStages = normalizeStageOrders(
    stages.filter((stage) => stage.isActive !== false)
  );

  let foundActive = false;

  return activeStages.map((stage, index) => {
    const stepNumber = index + 1;
    const isCompleted = completedSet.has(stage.id);
    let status = "locked";

    if (isCompleted) {
      status = "completed";
    } else if (!foundActive) {
      status = "active";
      foundActive = true;
    }

    const prevStage = index > 0 ? activeStages[index - 1] : null;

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
          ? stage.ctaLabel || "Cargar documentos (simular)"
          : prevStage
            ? `Se habilitará al completar ${prevStage.name}`
            : "Se habilitará al completar la etapa anterior";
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

    return {
      id: stage.id,
      order: stepNumber,
      name: stage.name,
      icon: stage.icon || "clipboard-list",
      category: stage.category || "evaluacion",
      estimatedMinutes: stage.estimatedMinutes || 0,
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
