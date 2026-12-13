export const ROUTINES_PATH = "/routines";
export const EXERCISES_PATH = "/exercises";
export const NEW_SEGMENT = "new";
export const EDIT_SEGMENT = "edit";
export const ROUTINE_ID_QUERY_PARAM = "routineId";
export const PRESELECTED_EXERCISE_QUERY_PARAM = "addExercise";

export const NAME_MAX_LENGTH = 80;
export const EXERCISE_NOTES_MAX_LENGTH = 2000;
export const ROUTINE_DESCRIPTION_MAX_LENGTH = 1000;
export const ROUTINE_ITEM_NOTES_MAX_LENGTH = 500;
export const SETS_MIN = 1;
export const SETS_MAX = 50;
export const REPETITIONS_MIN = 1;
export const REPETITIONS_MAX = 1000;
export const REST_SECONDS_MIN = 0;
export const REST_SECONDS_MAX = 3600;
export const SECONDS_PER_MINUTE = 60;

// Debe coincidir con la restricción de public.exercises.muscle_groups.
export const MUSCLE_GROUPS = [
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "core",
  "glutes",
  "quadriceps",
  "hamstrings",
  "calves",
  "full_body",
  "cardio",
] as const;

export const EXERCISE_DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

export const MOVE_DIRECTIONS = ["up", "down"] as const;

export const ROUTINES_WRITE_RATE_LIMIT_SCOPE = "routines_write";
export const VIDEO_UPLOAD_RATE_LIMIT_SCOPE = "exercise_video_upload";

export const VIDEO_URL_MAX_LENGTH = 500;
export const EXERCISE_VIDEO_BUCKET = "exercise-videos";
// Debe coincidir con file_size_limit del bucket exercise-videos.
export const VIDEO_MAX_BYTES = 50 * 1024 * 1024;
export const VIDEO_MAX_MEGABYTES = 50;
export const VIDEO_FILE_EXTENSION_BY_MIME_TYPE = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
} as const;
export const VIDEO_ALLOWED_MIME_TYPES = Object.keys(VIDEO_FILE_EXTENSION_BY_MIME_TYPE) as Array<
  keyof typeof VIDEO_FILE_EXTENSION_BY_MIME_TYPE
>;
export const VIDEO_PLAYBACK_URL_TTL_SECONDS = 60 * 60;
export const VIDEO_VERIFICATION_URL_TTL_SECONDS = 60;
export const VIDEO_VERIFICATION_TIMEOUT_MS = 10_000;
export const VIDEO_SIGNATURE_BYTES_TO_READ = 16;

export const MP4_FTYP_OFFSET = 4;
export const MP4_FTYP_MARKER = [0x66, 0x74, 0x79, 0x70];
export const QUICKTIME_BRAND = [0x71, 0x74, 0x20, 0x20];
export const WEBM_EBML_MARKER = [0x1a, 0x45, 0xdf, 0xa3];

export const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com"] as const;
export const YOUTUBE_SHORT_HOST = "youtu.be";
export const YOUTUBE_EMBED_ORIGIN = "https://www.youtube-nocookie.com";
export const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
export const VIMEO_HOSTS = ["vimeo.com", "www.vimeo.com", "player.vimeo.com"] as const;
export const VIMEO_EMBED_ORIGIN = "https://player.vimeo.com";
export const VIMEO_VIDEO_ID_PATTERN = /^\d{6,12}$/;
export const VIDEO_FILE_NAME_PATTERN = /^[0-9a-f-]{36}\.(mp4|webm|mov)$/;
export const VIDEO_EMBED_ORIGINS: readonly string[] = [YOUTUBE_EMBED_ORIGIN, VIMEO_EMBED_ORIGIN];
export const ROUTINES_PROTECTED_PATHS: readonly string[] = [ROUTINES_PATH, EXERCISES_PATH];

export const VIDEO_ERROR_REASONS = {
  notConfigured: "video_upload_not_configured",
  invalidContent: "invalid_video_content",
} as const;
export const EXERCISE_ERROR_REASONS = {
  videoUrlBlockedByUpload: "video_url_blocked_by_upload",
} as const;
