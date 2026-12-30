"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  buildYouTubeEmbedUrl,
  extractYouTubeVideoId,
} from "@/lib/utils/youtube";

export interface BackgroundMusicHandle {
  play: () => void;
  pause: () => void;
  toggle: () => void;
}

interface BackgroundMusicControllerProps {
  musicUrl: string | null;
  onPlayingChange: (playing: boolean) => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | HTMLIFrameElement,
    config: {
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: {
          data: number;
          target: YTPlayerInstance;
        }) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
    __ytApiReadyCallbacks?: Array<() => void>;
  }
}

function loadYouTubeIframeApi(onReady: () => void) {
  if (typeof window === "undefined") return;
  if (window.YT?.Player) {
    onReady();
    return;
  }

  window.__ytApiReadyCallbacks = window.__ytApiReadyCallbacks ?? [];
  window.__ytApiReadyCallbacks.push(onReady);

  if (!document.getElementById("youtube-iframe-api-script")) {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      const callbacks = window.__ytApiReadyCallbacks ?? [];
      window.__ytApiReadyCallbacks = [];
      callbacks.forEach((cb) => cb());
    };

    const script = document.createElement("script");
    script.id = "youtube-iframe-api-script";
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  }
}

/**
 * Plays background wedding music seamlessly from either a YouTube URL (official
 * IFrame Player API) or a direct audio file (HTMLAudioElement).
 * Attempts immediate unmuted autoplay on page load, with automatic first-gesture
 * unlock so browser autoplay restrictions never permanently mute the music.
 */
export const BackgroundMusicController = forwardRef<
  BackgroundMusicHandle,
  BackgroundMusicControllerProps
>(function BackgroundMusicController({ musicUrl, onPlayingChange }, ref) {
  const youtubeId = useMemo(() => extractYouTubeVideoId(musicUrl), [musicUrl]);
  const [origin, setOrigin] = useState<string | undefined>(undefined);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isPlayingRef = useRef(false);
  const userPausedRef = useRef(false);
  const onPlayingChangeRef = useRef(onPlayingChange);

  useEffect(() => {
    onPlayingChangeRef.current = onPlayingChange;
  }, [onPlayingChange]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const setPlaying = useCallback((playing: boolean) => {
    isPlayingRef.current = playing;
    onPlayingChangeRef.current(playing);
  }, []);

  const attemptPlay = useCallback(
    (forceUserAction = false) => {
      if (forceUserAction) {
        userPausedRef.current = false;
      }
      if (userPausedRef.current) return;

      if (youtubeId) {
        const player = ytPlayerRef.current;
        if (!player) return;
        try {
          player.unMute();
          player.setVolume(100);
          player.playVideo();
        } catch {
          // Player may not be ready yet; next gesture or onReady will retry
        }
        return;
      }

      const audio = audioRef.current;
      if (!audio) return;
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          // Browser blocked autoplay; first interaction will unlock it
        });
    },
    [youtubeId, setPlaying]
  );

  const pause = useCallback(() => {
    userPausedRef.current = true;
    if (youtubeId) {
      try {
        ytPlayerRef.current?.pauseVideo();
      } catch {
        // Ignore teardown races
      }
      setPlaying(false);
      return;
    }

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    setPlaying(false);
  }, [youtubeId, setPlaying]);

  const toggle = useCallback(() => {
    if (isPlayingRef.current) {
      pause();
    } else {
      attemptPlay(true);
    }
  }, [attemptPlay, pause]);

  useImperativeHandle(
    ref,
    () => ({
      play: () => attemptPlay(true),
      pause,
      toggle,
    }),
    [attemptPlay, pause, toggle]
  );

  // YouTube IFrame API initialization
  useEffect(() => {
    if (!youtubeId || !origin || !iframeRef.current) return;
    let disposed = false;

    loadYouTubeIframeApi(() => {
      if (disposed || !iframeRef.current || !window.YT?.Player) return;

      const player = new window.YT.Player(iframeRef.current, {
        events: {
          onReady: (event) => {
            if (disposed) return;
            ytPlayerRef.current = event.target;
            if (!userPausedRef.current) {
              try {
                event.target.unMute();
                event.target.setVolume(100);
                event.target.playVideo();
              } catch {
                // First user interaction will unlock playback
              }
            }
          },
          onStateChange: (event) => {
            if (disposed) return;
            if (event.data === 1) {
              setPlaying(true);
            } else if (event.data === 2) {
              setPlaying(false);
            } else if (event.data === 0) {
              try {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } catch {
                // Ignore if torn down
              }
            }
          },
        },
      });

      ytPlayerRef.current = player;
    });

    return () => {
      disposed = true;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Ignore teardown errors
      }
      ytPlayerRef.current = null;
      setPlaying(false);
    };
  }, [youtubeId, origin, setPlaying]);

  // Direct HTML5 audio initialization & autoplay attempt
  useEffect(() => {
    if (youtubeId || !musicUrl) return;
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setPlaying(true);
    const handlePause = () => setPlaying(false);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    if (!userPausedRef.current) {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, [youtubeId, musicUrl, setPlaying]);

  // First-interaction unlock listeners (guarantees music plays on browsers that block unmuted autoplay)
  useEffect(() => {
    if (!musicUrl) return;

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "touchstart",
      "click",
      "keydown",
    ];

    const unlock = () => {
      if (isPlayingRef.current || userPausedRef.current) return;
      attemptPlay(false);
    };

    events.forEach((evt) => {
      window.addEventListener(evt, unlock, { capture: true, passive: true });
    });

    return () => {
      events.forEach((evt) => {
        window.removeEventListener(evt, unlock, { capture: true });
      });
    };
  }, [musicUrl, attemptPlay]);

  if (!musicUrl) return null;

  if (youtubeId) {
    if (!origin) return null;
    const embedSrc = buildYouTubeEmbedUrl(youtubeId, origin);
    return (
      <iframe
        ref={iframeRef}
        src={embedSrc}
        title="Musik latar undangan"
        aria-hidden="true"
        tabIndex={-1}
        allow="autoplay; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        className="pointer-events-none fixed -bottom-10 -left-10 h-1 w-1 opacity-0"
      />
    );
  }

  return (
    <audio
      ref={audioRef}
      src={musicUrl}
      loop
      preload="auto"
      aria-hidden="true"
    />
  );
});
