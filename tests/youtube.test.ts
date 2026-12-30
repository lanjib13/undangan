import { describe, expect, it } from "vitest";
import {
  buildYouTubeEmbedUrl,
  DEFAULT_YOUTUBE_MUSIC_URL,
  extractYouTubeVideoId,
} from "@/lib/utils/youtube";

describe("extractYouTubeVideoId", () => {
  it("parses youtu.be short links with query parameters", () => {
    expect(extractYouTubeVideoId(DEFAULT_YOUTUBE_MUSIC_URL)).toBe("-T224EbEZpU");
    expect(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
  });

  it("parses youtube.com/watch, m.youtube.com, embed, and shorts URLs", () => {
    expect(
      extractYouTubeVideoId("https://www.youtube.com/watch?v=-T224EbEZpU&t=12")
    ).toBe("-T224EbEZpU");
    expect(
      extractYouTubeVideoId("https://m.youtube.com/watch?v=abcDEF_1234")
    ).toBe("abcDEF_1234");
    expect(
      extractYouTubeVideoId("https://www.youtube.com/embed/-T224EbEZpU")
    ).toBe("-T224EbEZpU");
    expect(
      extractYouTubeVideoId("https://youtube.com/shorts/-T224EbEZpU?feature=share")
    ).toBe("-T224EbEZpU");
  });

  it("returns null for MP3 URLs, empty values, and invalid domains", () => {
    expect(extractYouTubeVideoId("/audio/music.mp3")).toBeNull();
    expect(
      extractYouTubeVideoId("https://example.supabase.co/storage/song.mp3")
    ).toBeNull();
    expect(extractYouTubeVideoId("")).toBeNull();
    expect(extractYouTubeVideoId(null)).toBeNull();
    expect(extractYouTubeVideoId("https://youtu.be/short")).toBeNull();
    expect(extractYouTubeVideoId("javascript:alert(1)")).toBeNull();
  });

  it("builds a looping autoplay embed URL with optional origin", () => {
    const url = buildYouTubeEmbedUrl("-T224EbEZpU", "http://localhost:3000");
    expect(url).toContain("https://www.youtube.com/embed/-T224EbEZpU?");
    expect(url).toContain("enablejsapi=1");
    expect(url).toContain("autoplay=1");
    expect(url).toContain("loop=1");
    expect(url).toContain("playlist=-T224EbEZpU");
    expect(url).toContain("origin=http%3A%2F%2Flocalhost%3A3000");
  });
});
