import "server-only";
import { cache } from "react";
import { getUserTimeZone } from "@/modules/profile/server";
import { hasServerSecret } from "@/shared/config/server";
import { getTodayInTimeZone } from "@/shared/lib/dates";
import { logServerError } from "@/shared/lib/server";
import { ServiceError } from "@/shared/lib/service-error";
import { assertWithinRateLimit } from "@/shared/security/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  toServiceError,
  type AppSupabaseClient,
} from "@/shared/supabase/server";
import {
  FIRST_PAGE,
  IMAGE_ERROR_REASONS,
  IMAGE_FILE_NAME,
  PAPER_ROUTINE_BUCKET,
  PAPER_ROUTINE_UPLOAD_RATE_LIMIT_SCOPE,
  PAPER_ROUTINES_PAGE_SIZE,
  PAPER_ROUTINES_WRITE_RATE_LIMIT_SCOPE,
  SIGNED_URL_TTL_SECONDS,
  STORED_IMAGE_MIME_TYPE,
  THUMBNAIL_FILE_NAME,
} from "./constants";
import { processRoutineImage } from "./image-processing";
import type {
  NewPaperRoutine,
  PaperRoutine,
  PaperRoutineDetails,
  PaperRoutinePage,
  PaperRoutineWithUrls,
} from "./paper-routines.types";

const PAPER_ROUTINE_COLUMNS = "id, user_id, title, routine_date, width, height, size_bytes";

interface PaperRoutineRow {
  id: string;
  user_id: string;
  title: string;
  routine_date: string;
  width: number;
  height: number;
  size_bytes: number;
}

function toPaperRoutine(row: PaperRoutineRow): PaperRoutine {
  return {
    id: row.id,
    title: row.title,
    routineDate: row.routine_date,
    width: row.width,
    height: row.height,
    sizeBytes: row.size_bytes,
  };
}

// Las rutas se derivan del dueño y del ID: nunca vienen del cliente.
function getStoragePaths(userId: string, paperRoutineId: string) {
  const folder = `${userId}/${paperRoutineId}`;
  return {
    image: `${folder}/${IMAGE_FILE_NAME}`,
    thumbnail: `${folder}/${THUMBNAIL_FILE_NAME}`,
  };
}

async function createSignedUrls(
  supabase: AppSupabaseClient,
  paths: string[],
): Promise<Map<string, string>> {
  if (paths.length === 0) return new Map();
  const { data, error } = await supabase.storage
    .from(PAPER_ROUTINE_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
  if (error) {
    logServerError("createPaperRoutineSignedUrls", error);
    return new Map();
  }
  const urls = new Map<string, string>();
  for (const entry of data) {
    if (entry.path && entry.signedUrl && !entry.error) urls.set(entry.path, entry.signedUrl);
  }
  return urls;
}

export function isPaperRoutineUploadConfigured(): boolean {
  return hasServerSecret("SUPABASE_SECRET_KEY");
}

export async function getNewPaperRoutineDefaults() {
  return {
    today: getTodayInTimeZone(await getUserTimeZone()),
    isUploadConfigured: isPaperRoutineUploadConfigured(),
  };
}

export async function listPaperRoutines(requestedPage: number): Promise<PaperRoutinePage> {
  const supabase = await createServerSupabaseClient();
  const { count, error: countError } = await supabase
    .from("paper_routines")
    .select("id", { count: "exact", head: true });
  if (countError) throw toServiceError(countError);
  const totalPages = Math.max(FIRST_PAGE, Math.ceil((count ?? 0) / PAPER_ROUTINES_PAGE_SIZE));
  const page = Math.min(Math.max(requestedPage, FIRST_PAGE), totalPages);
  const firstRow = (page - 1) * PAPER_ROUTINES_PAGE_SIZE;

  const { data, error } = await supabase
    .from("paper_routines")
    .select(PAPER_ROUTINE_COLUMNS)
    .order("routine_date", { ascending: false })
    .order("created_at", { ascending: false })
    .range(firstRow, firstRow + PAPER_ROUTINES_PAGE_SIZE - 1);
  if (error) throw toServiceError(error);

  const thumbnailPaths = data.map((row) => getStoragePaths(row.user_id, row.id).thumbnail);
  const thumbnailUrls = await createSignedUrls(supabase, thumbnailPaths);
  const items = data.map((row, index): PaperRoutineWithUrls => ({
    ...toPaperRoutine(row),
    imageUrl: null,
    thumbnailUrl: thumbnailUrls.get(thumbnailPaths[index]) ?? null,
  }));
  return { items, page, totalPages };
}

export const getPaperRoutine = cache(
  async (paperRoutineId: string): Promise<PaperRoutineWithUrls | null> => {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("paper_routines")
      .select(PAPER_ROUTINE_COLUMNS)
      .eq("id", paperRoutineId)
      .maybeSingle();
    if (error) throw toServiceError(error);
    if (!data) return null;
    const paths = getStoragePaths(data.user_id, data.id);
    const urls = await createSignedUrls(supabase, [paths.image, paths.thumbnail]);
    return {
      ...toPaperRoutine(data),
      imageUrl: urls.get(paths.image) ?? null,
      thumbnailUrl: urls.get(paths.thumbnail) ?? null,
    };
  },
);

// El servidor sube los archivos ya procesados; el usuario no tiene permiso para escribir en el bucket.
export async function createPaperRoutine(userId: string, input: NewPaperRoutine): Promise<string> {
  if (!isPaperRoutineUploadConfigured()) {
    throw new ServiceError("unavailable", { reason: IMAGE_ERROR_REASONS.notConfigured });
  }
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, PAPER_ROUTINE_UPLOAD_RATE_LIMIT_SCOPE);
  const processed = await processRoutineImage(new Uint8Array(await input.image.arrayBuffer()));

  const paperRoutineId = crypto.randomUUID();
  const paths = getStoragePaths(userId, paperRoutineId);
  const bucket = createAdminSupabaseClient().storage.from(PAPER_ROUTINE_BUCKET);
  const uploadOptions = { contentType: STORED_IMAGE_MIME_TYPE, upsert: false };
  try {
    const uploads = await Promise.all([
      bucket.upload(paths.image, processed.image, uploadOptions),
      bucket.upload(paths.thumbnail, processed.thumbnail, uploadOptions),
    ]);
    if (uploads.some((upload) => upload.error)) {
      throw new ServiceError("unexpected", { detail: "paper routine upload failed" });
    }
    const { error } = await supabase.from("paper_routines").insert({
      id: paperRoutineId,
      title: input.title,
      routine_date: input.routineDate,
      width: processed.width,
      height: processed.height,
      size_bytes: processed.image.byteLength,
    });
    if (error) throw toServiceError(error);
  } catch (error) {
    // Sin fila en la tabla no debe quedar ningún archivo guardado.
    await bucket.remove([paths.image, paths.thumbnail]);
    throw error;
  }
  return paperRoutineId;
}

export async function updatePaperRoutineDetails(
  paperRoutineId: string,
  details: PaperRoutineDetails,
): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, PAPER_ROUTINES_WRITE_RATE_LIMIT_SCOPE);
  const { data, error } = await supabase
    .from("paper_routines")
    .update({ title: details.title, routine_date: details.routineDate })
    .eq("id", paperRoutineId)
    .select("id");
  if (error) throw toServiceError(error);
  if (data.length === 0) throw new ServiceError("not_found");
}

export async function deletePaperRoutine(paperRoutineId: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await assertWithinRateLimit(supabase, PAPER_ROUTINES_WRITE_RATE_LIMIT_SCOPE);
  const { data: row, error } = await supabase
    .from("paper_routines")
    .select("id, user_id")
    .eq("id", paperRoutineId)
    .maybeSingle();
  if (error) throw toServiceError(error);
  if (!row) throw new ServiceError("not_found");

  // Primero los archivos: si falla, la imagen sigue listada y se puede reintentar sin dejar archivos huérfanos.
  const paths = getStoragePaths(row.user_id, row.id);
  const { error: removeError } = await supabase.storage
    .from(PAPER_ROUTINE_BUCKET)
    .remove([paths.image, paths.thumbnail]);
  if (removeError) throw new ServiceError("unexpected", { detail: "paper routine removal failed" });

  const { error: deleteError } = await supabase
    .from("paper_routines")
    .delete()
    .eq("id", paperRoutineId);
  if (deleteError) throw toServiceError(deleteError);
}
