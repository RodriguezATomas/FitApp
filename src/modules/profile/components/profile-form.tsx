"use client";

import { useRef, useState } from "react";
import { getMessages } from "@/i18n";
import {
  Button,
  FormErrorSummary,
  SelectField,
  SubmitButton,
  TextField,
  useValidatedAction,
} from "@/shared/ui";
import { updateProfileAction } from "../actions/profile.actions";
import { DISPLAY_NAME_MAX_LENGTH } from "../constants";
import { profileSchema } from "../profile.schemas";
import type { Profile, TimeZoneOption } from "../profile.types";

export function ProfileForm({
  profile,
  timeZoneOptions,
}: {
  profile: Profile;
  timeZoneOptions: TimeZoneOption[];
}) {
  const { account, common } = getMessages();
  const timeZoneRef = useRef<HTMLSelectElement>(null);
  const [options, setOptions] = useState(timeZoneOptions);
  const [deviceTimeZoneMessage, setDeviceTimeZoneMessage] = useState("");
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleInput, handleSubmit } =
    useValidatedAction({ action: updateProfileAction, schema: profileSchema });

  function applyDeviceTimeZone() {
    const select = timeZoneRef.current;
    const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!select || !deviceTimeZone) return;
    if (!options.some((option) => option.value === deviceTimeZone)) {
      setOptions((current) => [
        ...current,
        { value: deviceTimeZone, label: deviceTimeZone.replaceAll("_", " ") },
      ]);
    }
    // El valor se aplica después de agregar la opción, si hacía falta.
    requestAnimationFrame(() => {
      select.value = deviceTimeZone;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      setDeviceTimeZoneMessage(account.deviceTimeZoneApplied(deviceTimeZone));
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        setDeviceTimeZoneMessage("");
        handleSubmit(event);
      }}
      onInput={handleInput}
      noValidate
      className="space-y-4"
    >
      <FormErrorSummary
        state={state}
        hasClientErrors={hasClientErrors}
        clientErrorMessage={common.formHasErrors}
      />
      <TextField
        id="profile-display-name"
        name="displayName"
        label={account.displayNameLabel}
        optionalLabel={common.optional}
        hint={account.displayNameHint}
        defaultValue={profile.displayName ?? ""}
        maxLength={DISPLAY_NAME_MAX_LENGTH}
        autoComplete="nickname"
        errors={fieldErrors.displayName}
      />
      <SelectField
        ref={timeZoneRef}
        id="profile-time-zone"
        name="timeZone"
        label={account.timeZoneLabel}
        hint={account.timeZoneHint}
        defaultValue={profile.timeZone}
        required
        errors={fieldErrors.timeZone}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
      <div className="space-y-2">
        <Button variant="secondary" onClick={applyDeviceTimeZone}>
          {account.useDeviceTimeZone}
        </Button>
        <p role="status" className="text-muted text-sm">
          {deviceTimeZoneMessage}
        </p>
      </div>
      <div className="flex justify-end">
        <SubmitButton isPending={isPending} pendingLabel={common.saving}>
          {account.saveProfile}
        </SubmitButton>
      </div>
    </form>
  );
}
