"use client";

import { useState } from "react";
import { getMessages } from "@/i18n";
import type { FieldErrors } from "@/shared/lib/action-state";
import { PasswordField } from "@/shared/ui";
import { PASSWORD_MAX_LENGTH } from "../constants";
import { PasswordRulesList } from "./password-rules-list";

const RULES_LIST_ID = "password-rules";

export function NewPasswordFields({
  email,
  fieldErrors,
  passwordLabel,
}: {
  email?: string;
  fieldErrors: FieldErrors;
  passwordLabel: string;
}) {
  const { auth } = getMessages();
  const [password, setPassword] = useState("");
  return (
    <>
      <PasswordField
        name="password"
        label={passwordLabel}
        autoComplete="new-password"
        required
        maxLength={PASSWORD_MAX_LENGTH}
        aria-describedby={RULES_LIST_ID}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        errors={fieldErrors.password}
        showLabel={auth.showPassword}
        hideLabel={auth.hidePassword}
      />
      <PasswordRulesList id={RULES_LIST_ID} password={password} email={email} />
      <PasswordField
        name="passwordConfirmation"
        label={auth.passwordConfirmationLabel}
        autoComplete="new-password"
        required
        maxLength={PASSWORD_MAX_LENGTH}
        errors={fieldErrors.passwordConfirmation}
        showLabel={auth.showPassword}
        hideLabel={auth.hidePassword}
      />
    </>
  );
}
