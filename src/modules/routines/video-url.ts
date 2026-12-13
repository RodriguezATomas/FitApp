import {
  VIMEO_EMBED_ORIGIN,
  VIMEO_HOSTS,
  VIMEO_VIDEO_ID_PATTERN,
  YOUTUBE_EMBED_ORIGIN,
  YOUTUBE_HOSTS,
  YOUTUBE_SHORT_HOST,
  YOUTUBE_VIDEO_ID_PATTERN,
} from "./constants";
import type { EmbeddedVideo } from "./routines.types";

const HTTPS_PROTOCOL = "https:";
const YOUTUBE_WATCH_PATH = "/watch";
const YOUTUBE_VIDEO_QUERY_PARAM = "v";
const YOUTUBE_PATH_PREFIXES = ["/shorts/", "/embed/", "/live/"];

function getYouTubeVideoId(url: URL): string | null {
  if (url.hostname === YOUTUBE_SHORT_HOST) return url.pathname.slice(1);
  if (!(YOUTUBE_HOSTS as readonly string[]).includes(url.hostname)) return null;
  if (url.pathname === YOUTUBE_WATCH_PATH) return url.searchParams.get(YOUTUBE_VIDEO_QUERY_PARAM);
  const prefix = YOUTUBE_PATH_PREFIXES.find((candidate) => url.pathname.startsWith(candidate));
  return prefix ? url.pathname.slice(prefix.length).split("/")[0] : null;
}

function getVimeoVideoId(url: URL): string | null {
  if (!(VIMEO_HOSTS as readonly string[]).includes(url.hostname)) return null;
  const segments = url.pathname.split("/").filter(Boolean);
  return segments.at(-1) ?? null;
}

// Solo se embeben proveedores conocidos con un ID válido; cualquier otra URL HTTPS se muestra como enlace.
export function parseVideoUrl(rawUrl: string): EmbeddedVideo | null {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (url.protocol !== HTTPS_PROTOCOL || url.username || url.password) return null;

  const youTubeId = getYouTubeVideoId(url);
  if (youTubeId && YOUTUBE_VIDEO_ID_PATTERN.test(youTubeId)) {
    return { kind: "youtube", embedUrl: `${YOUTUBE_EMBED_ORIGIN}/embed/${youTubeId}` };
  }
  const vimeoId = getVimeoVideoId(url);
  if (vimeoId && VIMEO_VIDEO_ID_PATTERN.test(vimeoId)) {
    return { kind: "vimeo", embedUrl: `${VIMEO_EMBED_ORIGIN}/video/${vimeoId}?dnt=1` };
  }
  return { kind: "external", url: url.toString() };
}
