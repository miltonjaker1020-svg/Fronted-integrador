export const FOX_POSES = {
  welcome: {
    id: "welcome",
    src: "/assets/fox-inicio.png",
    label: "Saludo",
    alt: "Riwi Fox saludando",
  },
  focus: {
    id: "focus",
    src: "/assets/fox-focus.png",
    label: "Ánimo",
    alt: "Riwi Fox dando ánimo con el pulgar arriba",
  },
  alert: {
    id: "alert",
    src: "/assets/fox-alert.png",
    label: "Atención",
    alt: "Riwi Fox atento a una alerta importante",
  },
  celebrate: {
    id: "celebrate",
    src: "/assets/fox-celebrate.png",
    label: "Celebrando",
    alt: "Riwi Fox celebrando tu logro",
  },
};

export const FOX_CONTEXT_TIPS = {
  exams: [
    {
      title: "¡Hola, futuro Coder!",
      text: "Esta es tu evaluación Baseline. Hazla con calma, yo te acompaño en cada paso del proceso.",
      pose: "welcome",
      icon: "sparkle",
    },
    {
      title: "Tip de concentración",
      text: "Busca un lugar tranquilo y cierra pestañas extra: el temporizador corre de forma continua al iniciar.",
      pose: "focus",
      icon: "rocket",
    },
    {
      title: "Tu lógica es clave",
      text: "Lee cada enunciado con atención antes de responder. Al terminar Inglés se desbloqueará la carga de documentos.",
      pose: "focus",
      icon: "sparkle",
    },
    {
      title: "¡Vamos con toda!",
      text: "Ya superaste la Prueba de Lógica. Solo te falta Inglés para completar la Fase 1.",
      pose: "celebrate",
      icon: "rocket",
    },
  ],
  docs: [
    {
      title: "¡Exámenes superados!",
      text: "Excelente trabajo en Fase 1. Ahora carga tu documento de identidad, certificado de estudios y hoja de vida.",
      pose: "celebrate",
      icon: "rocket",
    },
    {
      title: "Tip para tus archivos",
      text: "Asegúrate de que tu documento se vea legible por ambas caras en PDF o imagen (máx. 10 MB).",
      pose: "focus",
      icon: "sparkle",
    },
    {
      title: "Revisión del staff",
      text: "Al subir los 3 documentos obligatorios, envíalos a validación. El equipo Riwi responde en 24 a 48 horas hábiles.",
      pose: "welcome",
      icon: "sparkle",
    },
  ],
  rejected: [
    {
      title: "¡Ojo con tus documentos!",
      text: "El staff dejó una observación en tus archivos. Entra a Documentos, revisa el motivo y súbelos de nuevo.",
      pose: "alert",
      icon: "alert",
    },
    {
      title: "Corrigámoslo juntos",
      text: "Verifica buena iluminación y que el archivo no esté cortado ni borroso antes de volver a subirlo.",
      pose: "alert",
      icon: "sparkle",
    },
    {
      title: "Sin estrés, es rápido",
      text: "En cuanto reemplaces el archivo rechazado y lo reenvíes, podrás continuar normalmente con tu ruta.",
      pose: "focus",
      icon: "rocket",
    },
  ],
  contract: [
    {
      title: "¡Último paso!",
      text: "Ya casi eres Coder oficial en Riwi. Formaliza tu firma de contrato digital para recibir tu cronograma.",
      pose: "celebrate",
      icon: "rocket",
    },
    {
      title: "Revisa tu correo",
      text: "Ten a la mano tu correo personal activo y lee con calma los términos formativos antes de firmar.",
      pose: "focus",
      icon: "sparkle",
    },
    {
      title: "¡Qué gran avance!",
      text: "Superaste exámenes y documentación. Solo falta este cierre para arrancar el bootcamp.",
      pose: "welcome",
      icon: "sparkle",
    },
  ],
  completed: [
    {
      title: "¡Lo lograste, Coder!",
      text: "Completaste el 100% de tu onboarding en Riwi. ¡Bienvenido oficialmente al bootcamp!",
      pose: "celebrate",
      icon: "rocket",
    },
    {
      title: "Todo listo para despegar",
      text: "Mantente atento a tu correo registrado con tu fecha de inicio, equipo y primeros retos.",
      pose: "celebrate",
      icon: "sparkle",
    },
    {
      title: "Orgulloso de tu progreso",
      text: "Siempre puedes regresar a Documentos o Mi progreso para consultar tus archivos y constancias.",
      pose: "welcome",
      icon: "sparkle",
    },
  ],
  custom: [
    {
      title: "Nueva etapa activa",
      text: "Revisa los requisitos y el próximo paso destacado para completar esta fase sin contratiempos.",
      pose: "focus",
      icon: "sparkle",
    },
    {
      title: "Paso a paso",
      text: "Al completar esta etapa se habilitará automáticamente la siguiente fase de tu ruta de ingreso.",
      pose: "welcome",
      icon: "rocket",
    },
  ],
};

export function getInitialTipIndex(contextKey, poolLength) {
  if (poolLength <= 1) return 0;
  // On alert/rejected, always lead with the primary clear alert message
  if (contextKey === "rejected") return 0;
  try {
    const storageKey = `riwi_fox_tip_cursor_${contextKey}`;
    const prev = Number(window.sessionStorage.getItem(storageKey));
    const next = Number.isNaN(prev) ? 0 : (prev + 1) % poolLength;
    window.sessionStorage.setItem(storageKey, String(next));
    return next;
  } catch {
    return 0;
  }
}
