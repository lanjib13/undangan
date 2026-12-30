export const DEFAULT_YOUTUBE_MUSIC_URL =
  "https://youtu.be/-T224EbEZpU?si=gDCmyjctzF56PMd8";

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts a strict 11-character YouTube video ID from common YouTube URL formats
 * (`youtu.be`, `youtube.com/watch`, `m.youtube.com/watch`, `/embed/`, `/shorts/`).
 * Returns null for non-YouTube URLs (such as direct MP3 links) or invalid inputs.
 */
export function extractYouTubeVideoId(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let candidate: string | null = null;

  if (host === "youtu.be") {
    candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (parsed.pathname === "/watch") {
      candidate = parsed.searchParams.get("v");
    } else if (
      (segments[0] === "embed" || segments[0] === "shorts" || segments[0] === "live") &&
      segments[1]
    ) {
      candidate = segments[1];
    }
  }

  if (!candidate || !YOUTUBE_ID_REGEX.test(candidate)) {
    return null;
  }

  return candidate;
}

export function buildYouTubeEmbedUrl(videoId: string, origin?: string): string {
  const params = new URLSearchParams({
    enablejsapi: "1",
    autoplay: "1",
    loop: "1",
    playlist: videoId,
    playsinline: "1",
    controls: "0",
    disablekb: "1",
    fs: "0",
    modestbranding: "1",
    rel: "0",
  });

  if (origin) {
    params.set("origin", origin);
  }

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}
