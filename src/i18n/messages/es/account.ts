export const account = {
  navLabel: "Cuenta",
  sectionsLabel: "Secciones de la cuenta",
  profileNavLabel: "Perfil",
  profileTitle: "Perfil",
  profileDescription:
    "Tu nombre visible y la zona horaria con la que se muestran fechas y horarios.",
  displayNameLabel: "Nombre visible",
  displayNameHint: "Solo lo ves vos dentro de FitApp.",
  timeZoneLabel: "Zona horaria",
  timeZoneHint:
    "Se usa en el calendario, los recordatorios y para saber qué día es hoy en Progreso. Cambiarla no mueve tus eventos: se muestran a la hora equivalente.",
  useDeviceTimeZone: "Usar la zona horaria de este dispositivo",
  deviceTimeZoneApplied: (timeZone: string) =>
    `Elegimos ${timeZone.replaceAll("_", " ")}. Guardá para aplicar el cambio.`,
  saveProfile: "Guardar perfil",
  profileSaved: "Perfil actualizado.",
  invalidTimeZone: "Elegí una zona horaria de la lista.",
};
