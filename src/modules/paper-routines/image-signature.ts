import type { ImageMimeType } from "./paper-routines.types";

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46];
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50];
const WEBP_SIGNATURE_OFFSET = 8;

function startsWithAt(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((byte, index) => bytes[offset + index] === byte);
}

// El tipo se decide por el contenido, no por la extensión ni por el tipo que declara el navegador.
export function detectImageType(bytes: Uint8Array): ImageMimeType | null {
  if (startsWithAt(bytes, JPEG_SIGNATURE)) return "image/jpeg";
  if (startsWithAt(bytes, PNG_SIGNATURE)) return "image/png";
  if (
    startsWithAt(bytes, RIFF_SIGNATURE) &&
    startsWithAt(bytes, WEBP_SIGNATURE, WEBP_SIGNATURE_OFFSET)
  ) {
    return "image/webp";
  }
  return null;
}
