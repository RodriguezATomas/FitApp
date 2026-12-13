export const PAPER_ROUTINES_PATH = "/paper-routines";
export const NEW_SEGMENT = "new";
export const EDIT_SEGMENT = "edit";
export const PAPER_ROUTINES_PROTECTED_PATHS: readonly string[] = [PAPER_ROUTINES_PATH];
export const PAGE_PARAM = "page";
export const FIRST_PAGE = 1;
export const PAPER_ROUTINES_PAGE_SIZE = 24;

export const PAPER_ROUTINE_BUCKET = "paper-routines";
export const PAPER_ROUTINE_TITLE_MAX_LENGTH = 100;
export const ROUTINE_DATE_MIN = "2000-01-01";
export const ROUTINE_DATE_MAX = "2100-12-31";
export const ROUTINE_YEAR_MIN = 2000;
export const ROUTINE_YEAR_MAX = 2100;

export const IMAGE_FIELD = "image";
export const IMAGE_MAX_MEGABYTES = 10;
export const BYTES_PER_MEGABYTE = 1024 * 1024;
export const IMAGE_MAX_BYTES = IMAGE_MAX_MEGABYTES * BYTES_PER_MEGABYTE;
// Margen para los demás campos del formulario y el formato multipart.
export const PAPER_ROUTINE_REQUEST_MAX_BYTES = IMAGE_MAX_BYTES + BYTES_PER_MEGABYTE;
export const IMAGE_ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_INPUT_ACCEPT = IMAGE_ALLOWED_MIME_TYPES.join(",");
export const IMAGE_SIGNATURE_BYTES = 12;

// Evita imágenes que ocupan poco comprimidas pero agotan la memoria al decodificarlas.
export const IMAGE_MAX_INPUT_PIXELS = 50_000_000;
export const IMAGE_MAX_DIMENSION = 2560;
export const THUMBNAIL_MAX_DIMENSION = 480;
export const IMAGE_WEBP_QUALITY = 85;
export const THUMBNAIL_WEBP_QUALITY = 75;
export const STORED_IMAGE_MIME_TYPE = "image/webp";
export const IMAGE_FILE_NAME = "image.webp";
export const THUMBNAIL_FILE_NAME = "thumbnail.webp";
export const SIGNED_URL_TTL_SECONDS = 60 * 60;

export const PAPER_ROUTINE_UPLOAD_RATE_LIMIT_SCOPE = "paper_routine_upload";
export const PAPER_ROUTINES_WRITE_RATE_LIMIT_SCOPE = "paper_routines_write";
export const IMAGE_ERROR_REASONS = {
  notConfigured: "image_upload_not_configured",
  invalidContent: "image_invalid_content",
} as const;
