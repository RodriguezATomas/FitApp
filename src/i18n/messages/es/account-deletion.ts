export const accountDeletion = {
  navLabel: "Datos y cuenta",
  title: "Tus datos y tu cuenta",
  description: "Qué guardamos sobre vos y cómo eliminar tu cuenta.",
  storedDataTitle: "Qué datos guardamos",
  storedData: [
    "Tu correo, la contraseña cifrada por el proveedor de autenticación, la verificación en dos pasos y tus sesiones.",
    "Tu perfil: nombre visible y zona horaria.",
    "Tus ejercicios y rutinas, incluidos los videos que subiste.",
    "Tus registros de progreso.",
    "Tus eventos del calendario y sus recordatorios.",
    "Las imágenes de rutinas en papel, sin la ubicación ni otros datos ocultos de la foto.",
    "Contadores de uso para limitar abusos.",
  ],
  notStoredData:
    "Las consultas al asistente de IA no se guardan en FitApp: se envían al proveedor del modelo solo para generar la respuesta.",
  retention:
    "Guardamos estos datos mientras tengas la cuenta. Al eliminarla se borran de inmediato; los respaldos automáticos de la base de datos pueden conservar copias hasta que venzan según su política de retención.",
  deleteTitle: "Eliminar la cuenta",
  deleteDescription:
    "Se borran tu cuenta y todos los datos de la lista, incluidos los videos y las imágenes. Esta acción no se puede deshacer.",
  notAvailable:
    "La eliminación de cuentas no está disponible en este servidor porque falta configurar la clave secreta de Supabase.",
  reauthenticationNotice: (minutes: number) =>
    `Por seguridad, para eliminar la cuenta tenés que haber ingresado hace menos de ${minutes} minutos.`,
  reauthenticationRequired:
    "Por seguridad, volvé a ingresar antes de eliminar la cuenta. Después vas a volver a esta página.",
  reauthenticate: "Volver a ingresar",
  reauthenticatePending: "Cerrando sesión…",
  confirmationLabel: (email: string) => `Para confirmar, escribí tu correo (${email})`,
  confirmationHint: "Así evitamos que la cuenta se elimine por error.",
  confirmationMismatch: "El correo no coincide con el de tu cuenta.",
  submit: "Eliminar mi cuenta definitivamente",
  submitPending: "Eliminando la cuenta…",
  deletedTitle: "Tu cuenta se eliminó",
  deletedDescription:
    "Borramos tu cuenta y todos tus datos de FitApp. Los respaldos automáticos pueden conservar copias hasta que venzan.",
  deletedHome: "Ir al inicio",
};
