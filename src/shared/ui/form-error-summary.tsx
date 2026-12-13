import type { ActionState } from "@/shared/lib/action-state";
import { Alert } from "./alert";
import { FormMessage } from "./form-message";

// Con errores del cliente muestra el resumen; si no, el resultado devuelto por el servidor.
export function FormErrorSummary({
  state,
  hasClientErrors,
  clientErrorMessage,
}: {
  state: ActionState;
  hasClientErrors: boolean;
  clientErrorMessage: string;
}) {
  if (hasClientErrors) return <Alert variant="error">{clientErrorMessage}</Alert>;
  return <FormMessage state={state} />;
}
