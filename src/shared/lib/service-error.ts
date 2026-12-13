export type ServiceErrorCode =
  "unauthenticated" | "not_found" | "rate_limited" | "invalid_input" | "unavailable" | "unexpected";

interface ServiceErrorOptions {
  // Motivo específico que la acción puede traducir a un mensaje propio.
  reason?: string;
  detail?: string;
}

// Error de dominio que los servicios lanzan y las acciones traducen a mensajes para el usuario.
export class ServiceError extends Error {
  readonly code: ServiceErrorCode;
  readonly reason?: string;

  constructor(code: ServiceErrorCode, { reason, detail }: ServiceErrorOptions = {}) {
    super(detail ?? reason ?? code);
    this.name = "ServiceError";
    this.code = code;
    this.reason = reason;
  }
}

export function isServiceError(error: unknown): error is ServiceError {
  return error instanceof ServiceError;
}
