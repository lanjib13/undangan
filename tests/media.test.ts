import { describe, expect, it } from "vitest";
import {
  MAX_MEDIA_BYTES,
  validateImageBuffer,
  validateMp3Buffer,
} from "@/lib/validation/media";

describe("Media magic byte validation (SRS-MEDIA-01/02, T-10)", () => {
  it("accepts valid JPEG, PNG, and WebP buffers", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webp = Buffer.concat([
      Buffer.from("RIFF", "ascii"),
      Buffer.from([0, 0, 0, 0]),
      Buffer.from("WEBP", "ascii"),
      Buffer.from([0, 0, 0, 0]),
    ]);

    expect(validateImageBuffer(jpeg)).toEqual({ mimeType: "image/jpeg", extension: "jpg" });
    expect(validateImageBuffer(png)).toEqual({ mimeType: "image/png", extension: "png" });
    expect(validateImageBuffer(webp)).toEqual({ mimeType: "image/webp", extension: "webp" });
  });

  it("T-10: rejects non-image text/script payloads disguised as .jpg", () => {
    const fakeJpg = Buffer.from("<html><script>alert('xss')</script></html>", "utf8");
    expect(validateImageBuffer(fakeJpg)).toBeNull();
  });

  it("rejects images larger than 4 MB", () => {
    const oversized = Buffer.alloc(MAX_MEDIA_BYTES + 1);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;
    expect(validateImageBuffer(oversized)).toBeNull();
  });

  it("accepts valid ID3 MP3 buffer and rejects plain text", () => {
    const validMp3 = Buffer.from("ID3\x03\x00\x00\x00\x00\x00\x00", "binary");
    const fakeMp3 = Buffer.from("not an audio file at all", "utf8");

    expect(validateMp3Buffer(validMp3)).toEqual({
      mimeType: "audio/mpeg",
      extension: "mp3",
    });
    expect(validateMp3Buffer(fakeMp3)).toBeNull();
  });
});
