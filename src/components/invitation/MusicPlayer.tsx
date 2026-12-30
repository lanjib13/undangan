"use client";

import { Disc3, Pause, Play } from "lucide-react";

interface MusicPlayerProps {
  isPlaying: boolean;
  hasMusic: boolean;
  onToggle: () => void;
}

export function MusicPlayer({
  isPlaying,
  hasMusic,
  onToggle,
}: MusicPlayerProps) {
  if (!hasMusic) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? "Jeda musik latar" : "Putar musik latar"}
      title={isPlaying ? "Jeda musik" : "Putar musik"}
      className="fixed bottom-5 left-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-gold/65 bg-ivory/94 text-gold-deep shadow-lg backdrop-blur-md transition-transform hover:scale-105 hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      <Disc3
        className={`h-6 w-6 opacity-90 ${isPlaying ? "animate-spin-slow" : ""}`}
      />
      <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-gold/55 bg-sanctuary text-ivory shadow">
        {isPlaying ? (
          <Pause className="h-2.5 w-2.5" />
        ) : (
          <Play className="ml-0.5 h-2.5 w-2.5" />
        )}
      </span>
    </button>
  );
}
