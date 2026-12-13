"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { getMessages } from "@/i18n";
import {
  ButtonLink,
  FormErrorSummary,
  SubmitButton,
  TextField,
  useValidatedAction,
} from "@/shared/ui";
import { createPaperRoutineAction } from "../actions/paper-routine.actions";
import {
  IMAGE_ALLOWED_MIME_TYPES,
  IMAGE_FIELD,
  IMAGE_INPUT_ACCEPT,
  IMAGE_MAX_MEGABYTES,
  PAPER_ROUTINE_TITLE_MAX_LENGTH,
  PAPER_ROUTINES_PATH,
  ROUTINE_DATE_MAX,
  ROUTINE_DATE_MIN,
} from "../constants";
import { formatFileSize } from "../paper-routine-format";
import { newPaperRoutineSchema, readNewPaperRoutineValues } from "../paper-routines.schemas";

const FILE_INPUT_CLASSES =
  "file:bg-background file:text-foreground file:border-border file:mr-3 file:rounded-md file:border file:px-3 file:py-1.5 file:text-sm file:font-medium";

interface SelectedImage {
  url: string;
  name: string;
  size: number;
}

export function PaperRoutineUploadForm({ today }: { today: string }) {
  const { common, paperRoutines } = getMessages();
  const { formRef, state, isPending, hasClientErrors, fieldErrors, handleInput, handleSubmit } =
    useValidatedAction({
      action: createPaperRoutineAction,
      schema: newPaperRoutineSchema,
      readValues: readNewPaperRoutineValues,
    });
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);

  // La URL local de la vista previa se libera al elegir otra imagen o al salir.
  useEffect(() => {
    if (!selectedImage) return;
    return () => URL.revokeObjectURL(selectedImage.url);
  }, [selectedImage]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const canPreview = file && (IMAGE_ALLOWED_MIME_TYPES as readonly string[]).includes(file.type);
    setSelectedImage(
      canPreview ? { url: URL.createObjectURL(file), name: file.name, size: file.size } : null,
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInput={handleInput}
      noValidate
      className="@container space-y-4"
    >
      <FormErrorSummary
        state={state}
        hasClientErrors={hasClientErrors}
        clientErrorMessage={common.formHasErrors}
      />
      <div className="grid gap-4 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-4">
          <TextField
            id="paper-routine-image"
            name={IMAGE_FIELD}
            type="file"
            label={paperRoutines.imageLabel}
            hint={paperRoutines.imageHint(IMAGE_MAX_MEGABYTES)}
            accept={IMAGE_INPUT_ACCEPT}
            required
            onChange={handleImageChange}
            errors={fieldErrors.image}
            className={FILE_INPUT_CLASSES}
          />
          <TextField
            id="paper-routine-title"
            name="title"
            label={paperRoutines.titleLabel}
            hint={paperRoutines.titleHint}
            maxLength={PAPER_ROUTINE_TITLE_MAX_LENGTH}
            autoComplete="off"
            required
            errors={fieldErrors.title}
          />
          <TextField
            id="paper-routine-date"
            name="routineDate"
            type="date"
            label={paperRoutines.dateLabel}
            hint={paperRoutines.dateHint}
            defaultValue={today}
            min={ROUTINE_DATE_MIN}
            max={ROUTINE_DATE_MAX}
            required
            errors={fieldErrors.routineDate}
          />
        </div>
        {selectedImage && (
          <figure className="space-y-2">
            <figcaption className="text-sm font-medium">{paperRoutines.previewHeading}</figcaption>
            <div className="border-border bg-background relative aspect-[3/4] overflow-hidden rounded-lg border">
              {/* eslint-disable-next-line @next/next/no-img-element -- next/image agrega estilos en línea que la CSP bloquea. */}
              <img
                src={selectedImage.url}
                alt={paperRoutines.previewAlt}
                className="absolute inset-0 h-full w-full object-contain"
              />
            </div>
            <p className="text-muted text-sm break-all">
              {paperRoutines.selectedFile(selectedImage.name, formatFileSize(selectedImage.size))}
            </p>
          </figure>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <SubmitButton isPending={isPending} pendingLabel={paperRoutines.uploading}>
          {paperRoutines.upload}
        </SubmitButton>
        <ButtonLink href={PAPER_ROUTINES_PATH} variant="secondary">
          {common.cancel}
        </ButtonLink>
      </div>
    </form>
  );
}
