import type { ZodError } from "zod";

export type FieldErrors = Record<string, string[] | undefined>;

export interface ActionState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: FieldErrors;
  // Motivo del error de servicio, para que la interfaz ofrezca una salida específica (por ejemplo, volver a ingresar).
  reason?: string;
}

export const INITIAL_ACTION_STATE: ActionState = { status: "idle" };

export function successState(message?: string): ActionState {
  return { status: "success", message };
}

export function errorState(message: string, fieldErrors?: FieldErrors): ActionState {
  return { status: "error", message, fieldErrors };
}

export function validationErrorState(message: string, error: ZodError): ActionState {
  return errorState(message, groupIssuesByField(error));
}

export function groupIssuesByField(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return fieldErrors;
}
