import type { ComponentProps, ReactNode } from "react";
import { classNames } from "@/shared/lib/class-names";
import { ERROR_TEXT_CLASSES, HINT_CLASSES, INPUT_CLASSES, LABEL_CLASSES } from "./styles";

interface FieldShellProps {
  id: string;
  extraDescribedBy?: string;
  label: string;
  hint?: string;
  errors?: string[];
  optionalLabel?: string;
  children: (describedBy: string | undefined, isInvalid: boolean) => ReactNode;
}

function FieldShell({
  id,
  extraDescribedBy,
  label,
  hint,
  errors,
  optionalLabel,
  children,
}: FieldShellProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = errors?.length ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId, extraDescribedBy].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={LABEL_CLASSES}>
        {label} {optionalLabel && <span className="text-muted font-normal">{optionalLabel}</span>}
      </label>
      {children(describedBy, Boolean(errorId))}
      {hint && (
        <p id={hintId} className={HINT_CLASSES}>
          {hint}
        </p>
      )}
      {errorId && (
        <p id={errorId} className={ERROR_TEXT_CLASSES}>
          {errors?.join(" ")}
        </p>
      )}
    </div>
  );
}

type SharedFieldProps = Omit<FieldShellProps, "id" | "children" | "extraDescribedBy"> & {
  name: string;
  id?: string;
  "aria-describedby"?: string;
};

export function TextField({
  label,
  hint,
  errors,
  optionalLabel,
  id,
  name,
  className,
  "aria-describedby": extraDescribedBy,
  ...inputProps
}: SharedFieldProps & ComponentProps<"input">) {
  const fieldId = id ?? `field-${name}`;
  return (
    <FieldShell
      id={fieldId}
      extraDescribedBy={extraDescribedBy}
      label={label}
      hint={hint}
      errors={errors}
      optionalLabel={optionalLabel}
    >
      {(describedBy, isInvalid) => (
        <input
          id={fieldId}
          name={name}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || undefined}
          className={classNames(INPUT_CLASSES, className)}
          {...inputProps}
        />
      )}
    </FieldShell>
  );
}

export function TextAreaField({
  label,
  hint,
  errors,
  optionalLabel,
  id,
  name,
  className,
  "aria-describedby": extraDescribedBy,
  ...textareaProps
}: SharedFieldProps & ComponentProps<"textarea">) {
  const fieldId = id ?? `field-${name}`;
  return (
    <FieldShell
      id={fieldId}
      extraDescribedBy={extraDescribedBy}
      label={label}
      hint={hint}
      errors={errors}
      optionalLabel={optionalLabel}
    >
      {(describedBy, isInvalid) => (
        <textarea
          id={fieldId}
          name={name}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || undefined}
          className={classNames(INPUT_CLASSES, "min-h-24", className)}
          {...textareaProps}
        />
      )}
    </FieldShell>
  );
}

export function SelectField({
  label,
  hint,
  errors,
  optionalLabel,
  id,
  name,
  className,
  children,
  "aria-describedby": extraDescribedBy,
  ...selectProps
}: SharedFieldProps & ComponentProps<"select">) {
  const fieldId = id ?? `field-${name}`;
  return (
    <FieldShell
      id={fieldId}
      extraDescribedBy={extraDescribedBy}
      label={label}
      hint={hint}
      errors={errors}
      optionalLabel={optionalLabel}
    >
      {(describedBy, isInvalid) => (
        <select
          id={fieldId}
          name={name}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || undefined}
          className={classNames(INPUT_CLASSES, className)}
          {...selectProps}
        >
          {children}
        </select>
      )}
    </FieldShell>
  );
}
