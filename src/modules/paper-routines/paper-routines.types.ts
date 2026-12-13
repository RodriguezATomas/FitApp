import type { IMAGE_ALLOWED_MIME_TYPES } from "./constants";

export type ImageMimeType = (typeof IMAGE_ALLOWED_MIME_TYPES)[number];

export interface PaperRoutine {
  id: string;
  title: string;
  routineDate: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface PaperRoutineWithUrls extends PaperRoutine {
  imageUrl: string | null;
  thumbnailUrl: string | null;
}

export interface PaperRoutineDetails {
  title: string;
  routineDate: string;
}

export interface NewPaperRoutine extends PaperRoutineDetails {
  image: File;
}

export interface PaperRoutinePage {
  items: PaperRoutineWithUrls[];
  page: number;
  totalPages: number;
}

export interface ProcessedRoutineImage {
  image: Uint8Array;
  thumbnail: Uint8Array;
  width: number;
  height: number;
}
