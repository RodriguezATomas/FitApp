export const progress = {
  navProgress: "Progreso",

  progressTitle: "Progreso",
  progressDescription:
    "Registrá lo que entrenaste y mirá cómo evolucionan tus cargas y repeticiones.",
  disclaimerTitle: "Solo para tu seguimiento personal",
  disclaimer:
    "Estos registros y gráficos no son consejo médico ni un plan de entrenamiento. Ante dolor, lesiones o dudas sobre tu salud, consultá a un profesional.",
  noExercisesTitle: "Primero creá un ejercicio",
  noExercisesDescription:
    "El progreso se registra por ejercicio. Creá uno en tu biblioteca para empezar.",
  createExercise: "Crear ejercicio",
  viewProgress: "Ver progreso",
  backToProgress: "Volver a progreso",

  filtersLabel: "Filtros del progreso",
  exerciseFilterLabel: "Ejercicio",
  rangeFilterLabel: "Período",
  metricFilterLabel: "Medida",
  applyFilters: "Aplicar",
  rangeLabels: {
    "30d": "Últimos 30 días",
    "90d": "Últimos 90 días",
    "365d": "Último año",
    all: "Todo el historial",
  },
  metricLabels: {
    topWeight: "Peso máximo",
    volume: "Volumen total",
    repetitions: "Repeticiones totales",
  },
  metricDescriptions: {
    topWeight: "El peso más alto que registraste cada día.",
    volume: "Peso × series × repeticiones, sumado por día.",
    repetitions: "Series × repeticiones, sumadas por día.",
  },

  statsLabel: "Resumen del período",
  statSessions: "Días con registros",
  statLatest: "Último valor",
  statBest: "Mejor valor",
  statOnDate: (date: string) => `El ${date}`,
  statNoData: "Sin datos",

  chartSummary: (details: {
    metric: string;
    exercise: string;
    count: number;
    first: string;
    last: string;
    latest: string;
    best: string;
  }) =>
    `Gráfico de líneas de ${details.metric} en ${details.exercise}: ${
      details.count === 1 ? "1 día" : `${details.count} días`
    } entre el ${details.first} y el ${details.last}. Último valor: ${details.latest}. Mejor valor: ${details.best}.`,
  chartKeyboardHint: "Con el gráfico enfocado, usá las flechas para recorrer los días.",
  chartPointReadout: (value: string, date: string) => `${value}, ${date}`,
  chartLatestLabel: "Último",
  chartEmptyTitle: "No hay datos para mostrar",
  chartEmptyDescription:
    "No hay registros en este período. Cambiá el período o agregá un registro.",
  chartNoLogsDescription:
    "Todavía no registraste este ejercicio. Usá el formulario «Nuevo registro» para empezar.",
  chartNoWeightDescription:
    "Los registros de este período no tienen peso. Probá con la medida «Repeticiones totales».",
  chartSinglePoint: "Registrá al menos dos días distintos para ver la evolución.",
  mixedUnitsNote: (unit: string) =>
    `Hay registros en kg y en lb: los valores se muestran convertidos a ${unit}.`,
  truncatedNote: (max: number) =>
    `Se cargaron los ${max} registros más recientes. Acotá el período para ver los anteriores.`,
  showDataTable: "Ver los datos del gráfico en una tabla",
  dateColumn: "Fecha",
  valueColumn: "Valor",
  repetitionsUnit: "rep.",

  historyTitle: "Historial",
  historyEmptyTitle: "Todavía no hay registros",
  historyEmptyDescription: "Usá el formulario «Nuevo registro» para guardar lo que entrenaste.",
  historyRangeEmptyDescription:
    "No hay registros en este período. Elegí «Todo el historial» para ver los anteriores.",
  weightColumn: "Peso",
  setsRepetitionsColumn: "Series × repeticiones",
  notesColumn: "Notas",
  withoutWeight: "Sin peso",
  setsByRepetitions: (sets: number, repetitions: number) => `${sets} × ${repetitions}`,
  editLog: "Editar",
  editLogLabel: (date: string) => `Editar registro del ${date}`,
  deleteLog: "Eliminar",
  deleteLogLabel: (date: string) => `Eliminar registro del ${date}`,
  deleteLogTitle: "¿Eliminar este registro?",
  deleteLogDescription: (date: string) =>
    `Se eliminará el registro del ${date}. Esta acción no se puede deshacer.`,
  deletePending: "Eliminando…",
  paginationLabel: "Páginas del historial",
  newerPage: "Más recientes",
  olderPage: "Anteriores",
  pageStatus: (page: number, total: number) => `Página ${page} de ${total}`,

  newLogTitle: "Nuevo registro",
  editLogTitle: "Editar registro",
  exerciseLabel: "Ejercicio",
  chooseExercise: "Elegí un ejercicio",
  exerciseRequired: "Elegí un ejercicio.",
  performedOnLabel: "Fecha",
  dateInvalid: "Ingresá una fecha válida.",
  dateTooEarly: "Ingresá una fecha a partir del año 2000.",
  dateInFuture: "La fecha no puede ser posterior a hoy.",
  weightLabel: "Peso",
  weightHint: "Dejalo vacío si el ejercicio es con tu peso corporal.",
  weightUnitLabel: "Unidad",
  weightUnitLabels: { kg: "Kilogramos (kg)", lb: "Libras (lb)" },
  weightUnitInvalid: "Elegí kilogramos o libras.",
  setsLabel: "Series",
  repetitionsLabel: "Repeticiones por serie",
  notesLabel: "Notas",
  createLogSubmit: "Guardar registro",
  saveLogSubmit: "Guardar cambios",
  logCreated: "Registro guardado.",
};
