import { ServiceError } from "@/shared/lib/service-error";

const POSTGRES_ERROR_CODES = {
  insufficientPrivilege: "42501",
  foreignKeyViolation: "23503",
  checkViolation: "23514",
  invalidParameter: "22023",
  noRowsReturned: "PGRST116",
} as const;

// Traduce errores de Postgres/PostgREST a errores de dominio sin exponer detalles de la base.
export function toServiceError(error: { code?: string; message?: string }): ServiceError {
  switch (error.code) {
    case POSTGRES_ERROR_CODES.insufficientPrivilege:
    case POSTGRES_ERROR_CODES.foreignKeyViolation:
    case POSTGRES_ERROR_CODES.noRowsReturned:
      return new ServiceError("not_found", { detail: `database error ${error.code}` });
    case POSTGRES_ERROR_CODES.checkViolation:
    case POSTGRES_ERROR_CODES.invalidParameter:
      return new ServiceError("invalid_input", { detail: `database error ${error.code}` });
    default:
      return new ServiceError("unexpected", {
        detail: `database error ${error.code ?? "unknown"}`,
      });
  }
}
