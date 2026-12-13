import { PAPER_ROUTINE_BUCKET } from "@/modules/paper-routines";
import { EXERCISE_VIDEO_BUCKET } from "@/modules/routines";

export const ACCOUNT_DATA_PATH = "/account/data";
export const ACCOUNT_DELETED_PATH = "/account-deleted";

export const CONFIRMATION_FIELD = "confirmation";
export const ACCOUNT_DELETION_RATE_LIMIT_SCOPE = "account_delete";
export const RECENT_AUTHENTICATION_MAX_AGE_MINUTES = 15;
export const RECENT_AUTHENTICATION_MAX_AGE_SECONDS = RECENT_AUTHENTICATION_MAX_AGE_MINUTES * 60;
export const MILLISECONDS_PER_SECOND = 1000;

export const USER_STORAGE_BUCKETS: readonly string[] = [
  EXERCISE_VIDEO_BUCKET,
  PAPER_ROUTINE_BUCKET,
];
export const STORAGE_LIST_PAGE_SIZE = 1000;

export const ACCOUNT_DELETION_ERROR_REASONS = {
  notAvailable: "account_deletion_not_available",
  reauthenticationRequired: "account_deletion_reauthentication_required",
} as const;
