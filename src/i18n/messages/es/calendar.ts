const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  if (hours === 0) return plural(rest, "minuto", "minutos");
  if (rest === 0) return plural(hours, "hora", "horas");
  return `${plural(hours, "hora", "horas")} y ${plural(rest, "minuto", "minutos")}`;
}

export const calendar = {
  navCalendar: "Calendario",
  title: "Calendario",
  description: "Agendá clases y entrenamientos, marcá lo que hiciste y recibí recordatorios.",
  newEvent: "Nuevo evento",
  newEventTitle: "Nuevo evento",
  editEventTitle: "Editar evento",
  eventDetailTitle: "Detalle del evento",
  backToCalendar: "Volver al calendario",
  timeZoneNote: (timeZone: string) => `Los horarios se muestran en la zona ${timeZone}.`,
  changeTimeZone: "Cambiar zona horaria",
  viewSwitchLabel: "Vista del calendario",
  periodNavigationLabel: "Cambiar de período",
  viewLabels: { month: "Mes", week: "Semana" },
  previousPeriod: { month: "Mes anterior", week: "Semana anterior" },
  nextPeriod: { month: "Mes siguiente", week: "Semana siguiente" },
  previousShort: "Anterior",
  nextShort: "Siguiente",
  today: "Hoy",
  todaySuffix: "(hoy)",
  weekTitle: (range: string) => `Semana del ${range}`,
  weekRangeSameMonth: (firstDay: string, lastDay: string, monthYear: string) =>
    `${firstDay} al ${lastDay} de ${monthYear}`,
  weekRangeAcrossMonths: (firstDate: string, lastDate: string) => `${firstDate} al ${lastDate}`,
  moreEvents: (count: number) => `+${count} más`,
  moreEventsLabel: (count: number, date: string) =>
    `Ver ${plural(count, "evento más", "eventos más")} del ${date} en la vista semanal`,
  addEventOnDay: (date: string) => `Agregar evento el ${date}`,
  addShort: "Agregar",
  noEventsDay: "Sin eventos",
  noEventsMonthTitle: "No hay eventos este mes",
  noEventsMonthDescription: "Creá un evento para agendar una clase o un entrenamiento.",
  truncatedNote: (max: number) =>
    `Este período tiene más de ${max} eventos; se muestran los primeros ${max}.`,
  statusLabels: { pending: "Pendiente", done: "Hecho", cancelled: "Cancelado" },
  statusSuffix: { pending: "", done: "(hecho)", cancelled: "(cancelado)" },
  titleLabel: "Título",
  titleHint: "Por ejemplo: Clase de spinning.",
  dateLabel: "Fecha",
  startTimeLabel: "Hora de inicio",
  startTimeHint: (timeZone: string) => `En tu zona horaria (${timeZone}).`,
  durationLabel: "Duración",
  durationOption: formatDuration,
  locationLabel: "Lugar",
  routineLabel: "Rutina",
  noRoutineOption: "Sin rutina",
  routineHint: "Enlazá la rutina que vas a hacer, si corresponde.",
  reminderLabel: "Recordatorio",
  noReminderOption: "Sin recordatorio",
  reminderOption: (minutes: number) => {
    if (minutes === 0) return "A la hora del evento";
    if (minutes % MINUTES_PER_DAY === 0)
      return `${plural(minutes / MINUTES_PER_DAY, "día", "días")} antes`;
    return `${formatDuration(minutes)} antes`;
  },
  reminderHint:
    "Lo vas a ver dentro de FitApp y, si lo activás, también como aviso del navegador mientras FitApp esté abierta.",
  notesLabel: "Notas",
  createSubmit: "Crear evento",
  saveSubmit: "Guardar cambios",
  invalidDate: "Ingresá una fecha válida.",
  dateOutOfRange: (minYear: number, maxYear: number) =>
    `Elegí una fecha entre los años ${minYear} y ${maxYear}.`,
  invalidTime: "Ingresá una hora válida (HH:MM).",
  skippedTime:
    "Esa hora no existe ese día en tu zona horaria por el cambio de horario. Elegí otra hora.",
  invalidRoutine: "Elegí una rutina de la lista.",
  invalidStatus: "Elegí un estado válido.",
  detailDate: "Fecha",
  detailTime: "Horario",
  detailStatus: "Estado",
  detailLocation: "Lugar",
  detailRoutine: "Rutina",
  detailReminder: "Recordatorio",
  detailNotes: "Notas",
  endsNextDay: (time: string) => `${time} del día siguiente`,
  markDone: "Marcar como hecho",
  markPending: "Volver a pendiente",
  cancelEvent: "Cancelar evento",
  cancelEventTitle: "¿Cancelar este evento?",
  cancelEventDescription:
    "Queda en el calendario como cancelado y no vas a recibir su recordatorio. Podés volver a ponerlo como pendiente cuando quieras.",
  keepEvent: "Volver",
  cancelling: "Cancelando…",
  deleteEvent: "Eliminar evento",
  deleteEventTitle: "¿Eliminar este evento?",
  deleteEventDescription: (title: string) =>
    `Se eliminará «${title}» del calendario junto con su recordatorio. Esta acción no se puede deshacer.`,
  deleting: "Eliminando…",
  updating: "Actualizando…",
  statusUpdated: "Estado actualizado.",
  remindersTitle: "Recordatorios",
  reminderStartsAt: (when: string) => `Empieza ${when}`,
  reminderStartedAt: (when: string) => `Empezó ${when}`,
  reminderAt: (date: string, time: string) => `el ${date} a las ${time}`,
  reminderAtToday: (time: string) => `hoy a las ${time}`,
  viewEvent: "Ver evento",
  acknowledgeReminder: "Entendido",
  acknowledgeReminderLabel: (title: string) => `Marcar como visto el recordatorio de ${title}`,
  reminderAcknowledged: "Recordatorio marcado como visto.",
  reminderAcknowledgeFailed: "No pudimos guardar que viste el recordatorio. Intentá de nuevo.",
  notificationsTitle: "Avisos del navegador",
  notificationsUnsupported:
    "Este navegador no permite avisos. Los recordatorios aparecen dentro de FitApp.",
  notificationsDefault: "Podés recibir también un aviso del navegador cuando llegue la hora.",
  notificationsEnable: "Activar avisos del navegador",
  notificationsGranted: "Los avisos del navegador están activados en este dispositivo.",
  notificationsDenied:
    "Los avisos están bloqueados en este navegador. Podés habilitarlos desde la configuración del sitio; mientras tanto, los recordatorios aparecen dentro de FitApp.",
  notificationsLimitation:
    "Solo llegan mientras FitApp esté abierta en alguna pestaña de este dispositivo y pueden demorarse hasta un minuto. Si la cerrás, vas a ver los recordatorios pendientes al volver.",
  notificationBody: (when: string) => `Empieza ${when}.`,
  upcomingTitle: "Próximos eventos",
  upcomingEmpty: "No tenés eventos pendientes.",
  openCalendar: "Ver calendario",
};
