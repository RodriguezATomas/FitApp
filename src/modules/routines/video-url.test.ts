import { describe, expect, it } from "vitest";
import { parseVideoUrl } from "./video-url";

describe("parseVideoUrl", () => {
  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://m.youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
  ])("embebe %s con el dominio sin cookies de YouTube", (url) => {
    expect(parseVideoUrl(url)).toEqual({
      kind: "youtube",
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    });
  });

  it("embebe videos de Vimeo sin seguimiento", () => {
    expect(parseVideoUrl("https://vimeo.com/123456789")).toEqual({
      kind: "vimeo",
      embedUrl: "https://player.vimeo.com/video/123456789?dnt=1",
    });
  });

  it("muestra como enlace externo cualquier otra URL HTTPS", () => {
    expect(parseVideoUrl("https://example.com/video.mp4")).toEqual({
      kind: "external",
      url: "https://example.com/video.mp4",
    });
  });

  it("no embebe IDs de YouTube con formato inválido", () => {
    expect(parseVideoUrl("https://www.youtube.com/watch?v=<script>")?.kind).toBe("external");
  });

  it.each([
    "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "javascript:alert(1)",
    "data:text/html,hola",
    "https://usuario:clave@example.com/video",
    "no es una url",
  ])("rechaza %s", (url) => {
    expect(parseVideoUrl(url)).toBeNull();
  });
});
