import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { isServiceError } from "@/shared/lib/service-error";
import { IMAGE_ERROR_REASONS, IMAGE_MAX_DIMENSION, THUMBNAIL_MAX_DIMENSION } from "./constants";
import { processRoutineImage } from "./image-processing";

const EXIF_ORIENTATION_ROTATED_90 = 6;

async function createPhoto(width: number, height: number): Promise<Uint8Array> {
  const photo = await sharp({
    create: { width, height, channels: 3, background: { r: 240, g: 240, b: 230 } },
  })
    .jpeg()
    .withMetadata({ orientation: EXIF_ORIENTATION_ROTATED_90 })
    .withExif({
      IFD0: { Make: "Teléfono" },
      IFD3: { GPSLatitudeRef: "S", GPSLatitude: "34/1 36/1 0/1" },
    })
    .toBuffer();
  return new Uint8Array(photo);
}

describe("processRoutineImage", () => {
  it("achica la imagen, aplica la rotación y quita los metadatos", async () => {
    const photo = await createPhoto(4000, 3000);
    const original = await sharp(photo).metadata();
    expect(original.exif).toBeDefined();
    expect(original.orientation).toBe(EXIF_ORIENTATION_ROTATED_90);

    const result = await processRoutineImage(photo);
    const image = await sharp(result.image).metadata();
    const thumbnail = await sharp(result.thumbnail).metadata();

    expect(image.format).toBe("webp");
    expect([result.width, result.height]).toEqual([1920, IMAGE_MAX_DIMENSION]);
    expect([image.width, image.height]).toEqual([1920, IMAGE_MAX_DIMENSION]);
    expect(image.exif).toBeUndefined();
    expect(image.orientation).toBeUndefined();
    expect(Math.max(thumbnail.width ?? 0, thumbnail.height ?? 0)).toBe(THUMBNAIL_MAX_DIMENSION);
  });

  it("no agranda imágenes chicas", async () => {
    const result = await processRoutineImage(
      new Uint8Array(
        await sharp({ create: { width: 300, height: 200, channels: 3, background: "#fff" } })
          .png()
          .toBuffer(),
      ),
    );
    expect([result.width, result.height]).toEqual([300, 200]);
  });

  it("rechaza archivos que no son imágenes o están dañados", async () => {
    const corruptJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
    for (const bytes of [new TextEncoder().encode("<svg></svg>"), corruptJpeg]) {
      const error = await processRoutineImage(bytes).catch((caught: unknown) => caught);
      expect(isServiceError(error) && error.reason).toBe(IMAGE_ERROR_REASONS.invalidContent);
    }
  });
});
