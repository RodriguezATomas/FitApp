"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { getMessages } from "@/i18n";
import { getBrowserSupabaseClient } from "@/shared/supabase";
import {
  Alert,
  Button,
  ERROR_TEXT_CLASSES,
  HINT_CLASSES,
  INPUT_CLASSES,
  LABEL_CLASSES,
  Spinner,
} from "@/shared/ui";
import { completeVideoUploadAction, requestVideoUploadAction } from "../actions/exercise.actions";
import {
  EXERCISE_VIDEO_BUCKET,
  VIDEO_ALLOWED_MIME_TYPES,
  VIDEO_MAX_BYTES,
  VIDEO_MAX_MEGABYTES,
} from "../constants";

type UploadStatus = "idle" | "uploading" | "success" | "error";

function validateVideoFile(file: File | undefined): string | null {
  const { routines } = getMessages();
  if (!file) return routines.videoFileRequired;
  if (!(VIDEO_ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
    return routines.videoFileInvalidType;
  }
  if (file.size > VIDEO_MAX_BYTES) return routines.videoFileTooLarge(VIDEO_MAX_MEGABYTES);
  return null;
}

export function ExerciseVideoUpload({
  exerciseId,
  hasVideoLink,
}: {
  exerciseId: string;
  hasVideoLink: boolean;
}) {
  const { routines } = getMessages();
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [message, setMessage] = useState<string>();
  const [fileError, setFileError] = useState<string>();

  const previewUrlRef = useRef<string | undefined>(undefined);

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  function replacePreview(nextFile: File | undefined) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = nextFile ? URL.createObjectURL(nextFile) : undefined;
    setPreviewUrl(previewUrlRef.current);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    const validationError = validateVideoFile(selected);
    setStatus("idle");
    setMessage(undefined);
    setFileError(validationError ?? undefined);
    const acceptedFile = validationError ? undefined : selected;
    setFile(acceptedFile);
    replacePreview(acceptedFile);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateVideoFile(file);
    if (validationError || !file) {
      setFileError(validationError ?? routines.videoFileRequired);
      inputRef.current?.focus();
      return;
    }
    setStatus("uploading");
    setMessage(undefined);
    try {
      await uploadVideo(file);
    } catch {
      setStatus("error");
      setMessage(routines.videoUploadFailed);
    }
  }

  async function uploadVideo(videoFile: File) {
    const ticketResult = await requestVideoUploadAction({
      exerciseId,
      mimeType: videoFile.type,
      size: videoFile.size,
    });
    if (!ticketResult.ok) {
      setStatus("error");
      setMessage(ticketResult.message);
      return;
    }
    const { error: uploadError } = await getBrowserSupabaseClient()
      .storage.from(EXERCISE_VIDEO_BUCKET)
      .uploadToSignedUrl(ticketResult.ticket.path, ticketResult.ticket.token, videoFile, {
        contentType: videoFile.type,
      });
    if (uploadError) {
      setStatus("error");
      setMessage(routines.videoUploadFailed);
      return;
    }
    const completion = await completeVideoUploadAction({
      exerciseId,
      path: ticketResult.ticket.path,
    });
    setStatus(completion.status === "success" ? "success" : "error");
    setMessage(completion.message);
    if (completion.status === "success") {
      setFile(undefined);
      replacePreview(undefined);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const isUploading = status === "uploading";
  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {hasVideoLink && <Alert variant="info">{routines.videoUploadReplacesLink}</Alert>}
      {message && <Alert variant={status === "success" ? "success" : "error"}>{message}</Alert>}
      <div className="space-y-1.5">
        <label htmlFor={inputId} className={LABEL_CLASSES}>
          {routines.videoFileLabel}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={VIDEO_ALLOWED_MIME_TYPES.join(",")}
          onChange={handleFileChange}
          disabled={isUploading}
          aria-describedby={[hintId, fileError && errorId].filter(Boolean).join(" ")}
          aria-invalid={Boolean(fileError) || undefined}
          className={INPUT_CLASSES}
        />
        <p id={hintId} className={HINT_CLASSES}>
          {routines.videoUploadDescription(VIDEO_MAX_MEGABYTES)}
        </p>
        {fileError && (
          <p id={errorId} className={ERROR_TEXT_CLASSES}>
            {fileError}
          </p>
        )}
      </div>
      {previewUrl && (
        <video
          controls
          muted
          preload="metadata"
          src={previewUrl}
          aria-label={routines.videoPreviewLabel}
          className="border-border aspect-video w-full rounded-lg border bg-black"
        />
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={isUploading} aria-busy={isUploading || undefined}>
          {isUploading && <Spinner label={routines.videoUploadPending} />}
          {isUploading ? routines.videoUploadPending : routines.videoUploadSubmit}
        </Button>
      </div>
    </form>
  );
}
