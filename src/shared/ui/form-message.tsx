import type { ActionState } from "@/shared/lib/action-state";
import { Alert } from "./alert";

export function FormMessage({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) return null;
  return <Alert variant={state.status === "error" ? "error" : "success"}>{state.message}</Alert>;
}
