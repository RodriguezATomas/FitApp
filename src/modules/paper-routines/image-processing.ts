import "server-only";
import sharp, { type Sharp } from "sharp";
import { ServiceError } from "@/shared/lib/service-error";
import {
  IMAGE_ERROR_REASONS,
  IMAGE_MAX_DIMENSION,
  IMAGE_MAX_INPUT_PIXELS,
  IMAGE_WEBP_QUALITY,
  THUMBNAIL_MAX_DIMENSION,
  THUMBNAIL_WEBP_QUALITY,
} from "./constants";
import { detectImageType } from "./image-signature";
import type { ProcessedRoutineImage } from "./paper-routines.types";

function resizeToWebp(source: Sharp, maxDimension: number, quality: number) {
  return source
    .clone()
    .resize({
      width: maxDimension,
      height: maxDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });
}

// Se decodifica y se vuelve a codificar: solo se guardan imágenes reales y sin metadatos (EXIF, ubicación GPS).
export async function processRoutineImage(bytes: Uint8Array): Promise<ProcessedRoutineImage> {
  if (!detectImageType(bytes)) {
    throw new ServiceError("invalid_input", { reason: IMAGE_ERROR_REASONS.invalidContent });
  }
  try {
    const source = sharp(bytes, {
      limitInputPixels: IMAGE_MAX_INPUT_PIXELS,
      failOn: "error",
      animated: false,
    }).autoOrient();
    const [image, thumbnail] = await Promise.all([
      resizeToWebp(source, IMAGE_MAX_DIMENSION, IMAGE_WEBP_QUALITY),
      resizeToWebp(source, THUMBNAIL_MAX_DIMENSION, THUMBNAIL_WEBP_QUALITY),
    ]);
    return {
      image: new Uint8Array(image.data),
      thumbnail: new Uint8Array(thumbnail.data),
      width: image.info.width,
      height: image.info.height,
    };
  } catch {
    throw new ServiceError("invalid_input", { reason: IMAGE_ERROR_REASONS.invalidContent });
  }
}
