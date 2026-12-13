import { describe, expect, it } from "vitest";
import { detectVideoContainer } from "./video-signature";

const bytes = (...values: number[]) => Uint8Array.from(values);
const ascii = (text: string) => [...text].map((character) => character.charCodeAt(0));

describe("detectVideoContainer", () => {
  it("reconoce MP4 por la caja ftyp", () => {
    expect(detectVideoContainer(bytes(0, 0, 0, 0x20, ...ascii("ftypisom")))).toBe("mp4");
  });

  it("reconoce QuickTime por su marca", () => {
    expect(detectVideoContainer(bytes(0, 0, 0, 0x14, ...ascii("ftypqt  ")))).toBe("quicktime");
  });

  it("reconoce WebM por la cabecera EBML", () => {
    expect(detectVideoContainer(bytes(0x1a, 0x45, 0xdf, 0xa3, 0x01))).toBe("webm");
  });

  it.each([
    ["una imagen PNG", bytes(0x89, ...ascii("PNG\r\n"), 0x1a, 0x0a)],
    ["un documento HTML", bytes(...ascii("<!DOCTYPE html>"))],
    ["un archivo vacío", bytes()],
  ])("rechaza %s", (_description, content) => {
    expect(detectVideoContainer(content)).toBeNull();
  });
});
