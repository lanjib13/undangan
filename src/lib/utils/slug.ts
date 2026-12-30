import { randomBytes } from "node:crypto";

const CODE_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const MAX_NAME_PART_LENGTH = 60;
const FALLBACK_NAME_PART = "tamu";
export const SLUG_CODE_LENGTH = 8;

export function slugifyName(name: string): string {
  const normalized = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const trimmed = normalized
    .slice(0, MAX_NAME_PART_LENGTH)
    .replace(/-+$/g, "");

  return trimmed || FALLBACK_NAME_PART;
}

export function generateRandomCode(length = SLUG_CODE_LENGTH): string {
  const bytes = randomBytes(length * 2);
  let result = "";
  const maxByte = 256 - (256 % CODE_ALPHABET.length);

  for (let i = 0; i < bytes.length && result.length < length; i++) {
    const byte = bytes[i];
    if (byte < maxByte) {
      result += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    }
  }

  while (result.length < length) {
    const extra = randomBytes(1)[0];
    if (extra < maxByte) {
      result += CODE_ALPHABET[extra % CODE_ALPHABET.length];
    }
  }

  return result;
}

export function generateGuestSlug(name: string): string {
  return `${slugifyName(name)}-${generateRandomCode(SLUG_CODE_LENGTH)}`;
}

export function getPublicSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}
