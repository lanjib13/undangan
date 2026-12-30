export const MAX_MEDIA_BYTES = 4 * 1024 * 1024; // 4 MB

export interface DetectedMedia {
  mimeType: string;
  extension: string;
}

export function validateImageBuffer(buffer: Buffer): DetectedMedia | null {
  if (buffer.length < 12 || buffer.length > MAX_MEDIA_BYTES) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  // WebP: "RIFF"...."WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  return null;
}

export function validateMp3Buffer(buffer: Buffer): DetectedMedia | null {
  if (buffer.length < 10 || buffer.length > MAX_MEDIA_BYTES) {
    return null;
  }

  // ID3v2 header: "ID3"
  if (
    buffer[0] === 0x49 &&
    buffer[1] === 0x44 &&
    buffer[2] === 0x33
  ) {
    return { mimeType: "audio/mpeg", extension: "mp3" };
  }

  // Raw MPEG Audio frame sync: 11 set bits (0xFF followed by 0xE0..0xFF)
  // Require valid layer (not 00) and valid bitrate index (not 1111)
  if (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) {
    const versionBits = (buffer[1] >> 3) & 0x03;
    const layerBits = (buffer[1] >> 1) & 0x03;
    const bitrateBits = (buffer[2] >> 4) & 0x0f;
    const sampleRateBits = (buffer[2] >> 2) & 0x03;

    if (
      versionBits !== 0x01 &&
      layerBits !== 0x00 &&
      bitrateBits !== 0x00 &&
      bitrateBits !== 0x0f &&
      sampleRateBits !== 0x03
    ) {
      return { mimeType: "audio/mpeg", extension: "mp3" };
    }
  }

  return null;
}
