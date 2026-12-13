"use client";

import { useMemo } from "react";
import { getMessages } from "@/i18n";
import { Alert, FormMessage, SubmitButton, TextField, useValidatedAction } from "@/shared/ui";
import { deleteAccountAction } from "../actions/account-deletion.actions";
import { createAccountDeletionSchema } from "../account-deletion.schemas";
import { ACCOUNT_DELETION_ERROR_REASONS, CONFIRMATION_FIELD } from "../constants";
import { ReauthenticateButton } from "./reauthenticate-button";

export function AccountDeletionForm({ email }: { email: string }) {
  const { accountDeletion } = getMessages();
  const schema = useMemo(() => createAccountDeletionSchema(email), [email]);
  const { formRef, state, isPending, fieldErrors, handleInput, handleSubmit } = useValidatedAction({
    action: deleteAccountAction,
    schema,
  });
  const needsReauthentication =
    state.reason === ACCOUNT_DELETION_ERROR_REASONS.reauthenticationRequired;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      onInput={handleInput}
      className="space-y-4"
    >
      <TextField
        id="account-deletion-confirmation"
        name={CONFIRMATION_FIELD}
        label={accountDeletion.confirmationLabel(email)}
        hint={accountDeletion.confirmationHint}
        errors={fieldErrors[CONFIRMATION_FIELD]}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        required
      />
      {needsReauthentication ? (
        <Alert variant="error">
          <p>{state.message}</p>
          <div className="mt-3">
            <ReauthenticateButton />
          </div>
        </Alert>
      ) : (
        <FormMessage state={state} />
      )}
      <SubmitButton
        variant="danger"
        isPending={isPending}
        pendingLabel={accountDeletion.submitPending}
      >
        {accountDeletion.submit}
      </SubmitButton>
    </form>
  );
}
