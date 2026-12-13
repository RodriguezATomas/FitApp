"use client";

import { useState, type ComponentProps } from "react";
import { TextField } from "./form-field";

interface PasswordFieldProps extends Omit<ComponentProps<typeof TextField>, "type"> {
  showLabel: string;
  hideLabel: string;
}

export function PasswordField({ showLabel, hideLabel, ...fieldProps }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div className="space-y-1">
      <TextField type={isVisible ? "text" : "password"} {...fieldProps} />
      <button
        type="button"
        className="text-primary text-sm font-medium underline-offset-2 hover:underline"
        aria-pressed={isVisible}
        aria-controls={fieldProps.id ?? `field-${fieldProps.name}`}
        onClick={() => setIsVisible((visible) => !visible)}
      >
        {isVisible ? hideLabel : showLabel}
      </button>
    </div>
  );
}
