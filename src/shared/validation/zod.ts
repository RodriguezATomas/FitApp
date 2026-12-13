import { z } from "zod";

// Mensajes de validación por defecto en español; los campos clave usan mensajes propios.
z.config(z.locales.es());

export { z };
