export const assistant = {
  navLabel: "Asistente",
  title: "Asistente de entrenamiento",
  description:
    "Consultá dudas sobre técnica, rutinas y progresión. Las respuestas las genera una IA.",
  notConfiguredTitle: "Asistente no disponible",
  notConfigured:
    "El asistente no está disponible en este servidor porque falta configurar el proveedor de IA.",
  privacyTitle: "Antes de consultar",
  privacyNotice:
    "Lo que escribas se envía a Anthropic, el proveedor del modelo de IA, para generar la respuesta. No incluyas tu nombre, datos de contacto ni información de salud. FitApp no guarda la conversación: se borra al salir de esta página.",
  providerPrivacyLink: "Política de privacidad de Anthropic",
  opensInNewTab: "(se abre en otra pestaña)",
  safetyNotice:
    "El asistente no reemplaza a un profesional: no da diagnósticos ni tratamientos. Si tenés dolor, una lesión o una condición de salud, consultá con un médico o un kinesiólogo.",
  limitsNotice: (hourly: number, daily: number, exchanges: number) =>
    `Podés hacer hasta ${hourly} consultas por hora y ${daily} por día. El asistente tiene en cuenta solo los últimos ${exchanges} intercambios.`,
  conversationLabel: "Conversación con el asistente",
  emptyTitle: "Todavía no hiciste consultas",
  emptyDescription:
    "Por ejemplo: «¿Cuánto descanso conviene entre series de sentadilla?» o «¿Cómo progreso en dominadas?».",
  userLabel: "Vos",
  assistantLabel: "Asistente de FitApp",
  aiGeneratedBadge: "Generado por IA",
  aiGeneratedNotice:
    "Respuesta generada por IA. Puede contener errores y no reemplaza a un profesional.",
  truncatedNotice: "La respuesta quedó incompleta porque superó el largo máximo.",
  waitingAnswer: "Generando la respuesta…",
  questionLabel: "Tu consulta",
  questionHint: (maxLength: number) =>
    `Hasta ${maxLength} caracteres. Evitá incluir datos personales o de salud.`,
  includeRoutinesLabel: "Incluir mis rutinas en esta consulta",
  includeRoutinesHint:
    "Opcional. Sirve para recibir sugerencias sobre tus rutinas. Solo se usa en esta consulta.",
  includeRoutinesDetailsSummary: "Qué datos se envían",
  includeRoutinesDetails: (maxRoutines: number) =>
    `Los nombres de tus últimas ${maxRoutines} rutinas y, de cada ejercicio, el nombre, los grupos musculares, la dificultad, las series, las repeticiones y el descanso. No se envían tu correo, tu nombre, tus notas, tus registros de progreso, tus eventos ni tus imágenes.`,
  submit: "Enviar consulta",
  submitPending: "Consultando…",
  newConversation: "Nueva conversación",
  newConversationTitle: "¿Empezar una conversación nueva?",
  newConversationDescription:
    "Se borrarán las preguntas y respuestas de esta página. No se pueden recuperar.",
  newConversationConfirm: "Borrar y empezar de nuevo",
  invalidHistory: "La conversación no es válida. Empezá una conversación nueva.",
  providerUnavailable:
    "El asistente no está disponible en este momento. Intentá de nuevo en unos minutos.",
  refused: "El asistente no puede responder esa consulta. Probá reformularla.",
  incomplete: "El asistente no pudo generar una respuesta. Intentá de nuevo.",
  contextNoRoutines: "La persona todavía no cargó rutinas.",
  contextNoExercises: "- (sin ejercicios)",
  contextRoutine: (name: string) => `Rutina: ${name}`,
  contextSets: (sets: number) => `${sets} series`,
  contextRepetitions: (repetitions: number) => `${repetitions} repeticiones`,
  contextRest: (seconds: number) => `${seconds} s de descanso`,
};
