import { describe, expect, it } from "vitest";
import { detectImageType } from "./image-signature";

const bytes = (...values: number[]) => new Uint8Array(values);
const ascii = (text: string) => new TextEncoder().encode(text);

describe("detectImageType", () => {
  it("reconoce JPEG, PNG y WebP por su contenido", () => {
    expect(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("image/jpeg");
    expect(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe(
      "image/png",
    );
    expect(detectImageType(ascii("RIFF\u0000\u0000\u0000\u0000WEBPVP8 "))).toBe("image/webp");
  });

  it("rechaza otros formatos aunque se parezcan", () => {
    expect(detectImageType(ascii("GIF89a"))).toBeNull();
    expect(detectImageType(ascii("<svg xmlns="))).toBeNull();
    expect(detectImageType(ascii("RIFF\u0000\u0000\u0000\u0000WAVEfmt "))).toBeNull();
    expect(detectImageType(bytes())).toBeNull();
  });
});
