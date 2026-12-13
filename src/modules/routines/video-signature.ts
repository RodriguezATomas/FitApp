import { MP4_FTYP_MARKER, MP4_FTYP_OFFSET, QUICKTIME_BRAND, WEBM_EBML_MARKER } from "./constants";
import type { VideoContainer } from "./routines.types";

function matchesAt(bytes: Uint8Array, offset: number, expected: readonly number[]): boolean {
  if (bytes.length < offset + expected.length) return false;
  return expected.every((value, index) => bytes[offset + index] === value);
}

// Valida el contenido real del archivo (firma inicial), no la extensión ni el tipo que declara el navegador.
export function detectVideoContainer(bytes: Uint8Array): VideoContainer | null {
  if (matchesAt(bytes, 0, WEBM_EBML_MARKER)) return "webm";
  if (matchesAt(bytes, MP4_FTYP_OFFSET, MP4_FTYP_MARKER)) {
    const brandOffset = MP4_FTYP_OFFSET + MP4_FTYP_MARKER.length;
    return matchesAt(bytes, brandOffset, QUICKTIME_BRAND) ? "quicktime" : "mp4";
  }
  return null;
}
