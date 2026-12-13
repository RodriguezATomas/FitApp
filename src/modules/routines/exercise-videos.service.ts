import "server-only";
import { hasServerSecret } from "@/shared/config/server";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  toServiceError,
} from "@/shared/supabase/server";
import {
  EXERCISE_VIDEO_BUCKET,
  ROUTINES_WRITE_RATE_LIMIT_SCOPE,
  VIDEO_FILE_EXTENSION_BY_MIME_TYPE,
  VIDEO_FILE_NAME_PATTERN,
  VIDEO_PLAYBACK_URL_TTL_SECONDS,
  VIDEO_SIGNATURE_BYTES_TO_READ,
  VIDEO_ERROR_REASONS,
  VIDEO_UPLOAD_RATE_LIMIT_SCOPE,
  VIDEO_VERIFICATION_TIMEOUT_MS,
  VIDEO_VERIFICATION_URL_TTL_SECONDS,
} from "./constants";
import { getExercise } from "./exercises.service";
import type { VideoUploadCompletion, VideoUploadRequest } from "./routines.schemas";
import type { VideoUploadTicket } from "./routines.types";
import { detectVideoContainer } from "./video-signature";

export function isVideoUploadConfigured(): boolean {
  return hasServerSecret("SUPABASE_SECRET_KEY");
}

async function requireExercise(exerciseId: string) {
  const exercise = await getExercise(exerciseId);
  if (!exercise) throw new ServiceError("not_found");
  return exercise;
}

function isOwnVideoPath(path: string, userId: string, exerciseId: string): boolean {
  const folder = `${userId}/${exerciseId}/`;
  return path.startsWith(folder) && VIDEO_FILE_NAME_PATTERN.test(path.slice(folder.length));
}

async function readLeadingBytes(url: string, byteCount: number): Promise<Uint8Array> {
  const response = await fetch(url, {
    headers: { Range: `bytes=0-${byteCount - 1}` },
    cache: "no-store",
    signal: AbortSignal.timeout(VIDEO_VERIFICATION_TIMEOUT_MS),
  });
  if (!response.ok || !response.body) {
    throw new ServiceError("unexpected", { detail: `video check failed: ${response.status}` });
  }
  const reader = response.body.getReader();
  const leadingBytes = new Uint8Array(byteCount);
  let bytesRead = 0;
  while (bytesRead < byteCount) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = value.subarray(0, byteCount - bytesRead);
    leadingBytes.set(chunk, bytesRead);
    bytesRead += chunk.length;
  }
  // Sin await: Next duplica el cuerpo de fetch y la cancelación solo se resuelve al cancelar ambas copias.
  void reader.cancel().catch(() => undefined);
  return leadingBytes.subarray(0, bytesRead);
}

// El servidor elige la ruta y firma la subida: el usuario no puede escribir en el bucket por su cuenta.
export async function createVideoUploadTicket(
  userId: string,
  request: VideoUploadRequest,
): Promise<VideoUploadTicket> {
  if (!isVideoUploadConfigured()) {
    throw new ServiceError("unavailable", { reason: VIDEO_ERROR_REASONS.notConfigured });
  }
  const supabase = await createServerSupabaseClient();
  await requireExercise(request.exerciseId);
  await assertWithinRateLimit(supabase, VIDEO_UPLOAD_RATE_LIMIT_SCOPE);
  const extension = VIDEO_FILE_EXTENSION_BY_MIME_TYPE[request.mimeType];
  const path = `${userId}/${request.exerciseId}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await createAdminSupabaseClient()
    .storage.from(EXERCISE_VIDEO_BUCKET)
    .createSignedUploadUrl(path);
  if (error) throw new ServiceError("unexpected", { detail: "signed upload url failed" });
  return { path: data.path, token: data.token };
}

export async function completeVideoUpload(
  userId: string,
  { exerciseId, path }: VideoUploadCompletion,
): Promise<void> {
  if (!isOwnVideoPath(path, userId, exerciseId)) throw new ServiceError("invalid_input");
  const supabase = await createServerSupabaseClient();
  const exercise = await requireExercise(exerciseId);
  const bucket = supabase.storage.from(EXERCISE_VIDEO_BUCKET);

  const { data: signed, error: signError } = await bucket.createSignedUrl(
    path,
    VIDEO_VERIFICATION_URL_TTL_SECONDS,
  );
  if (signError) throw new ServiceError("not_found", { detail: "uploaded video not found" });
  const leadingBytes = await readLeadingBytes(signed.signedUrl, VIDEO_SIGNATURE_BYTES_TO_READ);
  if (!detectVideoContainer(leadingBytes)) {
    await bucket.remove([path]);
    throw new ServiceError("invalid_input", { reason: VIDEO_ERROR_REASONS.invalidContent });
  }

  const { error } = await supabase
    .from("exercises")
    .update({ video_path: path, video_url: null })
    .eq("id", exerciseId);
  if (error) throw toServiceError(error);
  if (exercise.videoPath && exercise.videoPath !== path) await bucket.remove([exercise.videoPath]);
}

export async function removeExerciseVideo(exerciseId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, ROUTINES_WRITE_RATE_LIMIT_SCOPE);
  const exercise = await requireExercise(exerciseId);
  if (!exercise.videoPath) return;
  const { error } = await supabase
    .from("exercises")
    .update({ video_path: null })
    .eq("id", exerciseId);
  if (error) throw toServiceError(error);
  const { error: removeError } = await supabase.storage
    .from(EXERCISE_VIDEO_BUCKET)
    .remove([exercise.videoPath]);
  if (removeError) throw new ServiceError("unexpected", { detail: "video removal failed" });
}

export async function getVideoPlaybackUrl(path: string): Promise<string | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.storage
    .from(EXERCISE_VIDEO_BUCKET)
    .createSignedUrl(path, VIDEO_PLAYBACK_URL_TTL_SECONDS);
  return error ? null : data.signedUrl;
}
