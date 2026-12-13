import type { ZodType } from "zod";
import { groupIssuesByField, type FieldErrors } from "./action-state";

export type FormValidationResult<Output> =
  { success: true; data: Output } | { success: false; fieldErrors: FieldErrors };

export function parseFormValues<Output>(
  schema: ZodType<Output>,
  values: unknown,
): FormValidationResult<Output> {
  const result = schema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  return { success: false, fieldErrors: groupIssuesByField(result.error) };
}

export function formDataToRecord(formData: FormData): Record<string, string> {
  const record: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string") record[key] = value;
  });
  return record;
}
