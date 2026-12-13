import "server-only";
import { notFound } from "next/navigation";
import { recordIdSchema } from "./routines.schemas";

// Un ID con formato inválido se trata igual que uno inexistente o ajeno.
export function requireRecordId(value: string): string {
  const result = recordIdSchema.safeParse(value);
  if (!result.success) notFound();
  return result.data;
}

export function readOptionalRecordId(value: string | string[] | undefined): string | undefined {
  const result = recordIdSchema.safeParse(Array.isArray(value) ? value[0] : value);
  return result.success ? result.data : undefined;
}
