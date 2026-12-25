"use client";

import React from "react";
import { Volume2, VolumeX, Play, Pause, Radio, Headphones } from "lucide-react";
import { LiveConfig, NowPlayingInfo } from "@/types/radio";

interface PersistentAudioBarProps {
  stationName: string;
  live: LiveConfig;
  nowPlaying: NowPlayingInfo;
  isPlaying: boolean;
  isBuffering: boolean;
  volume: number;
  muted: boolean;
  audioNotice: string | null;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
}

export function PersistentAudioBar({
  stationName,
  live,
  nowPlaying,
  isPlaying,
  isBuffering,
  volume,
  muted,
  audioNotice,
  onTogglePlay,
  onVolumeChange,
  onToggleMute,
}: PersistentAudioBarProps) {
  const effectiveVolume = muted ? 0 : volume;
  const statusLabel =
    live.mode === "video"
      ? "Vidéo Live active"
      : live.mode === "audio" || nowPlaying.isLiveAudio
      ? "En direct Audio"
      : "AutoDJ 24h/24";

  const statusDotColor =
    live.mode === "audio" || nowPlaying.isLiveAudio
      ? "bg-orange-500"
      : live.mode === "video"
      ? "bg-red-500"
      : "bg-emerald-400";

  const showLabel = live.showTitle || stationName;
  const trackLabel = `${nowPlaying.currentTrack.artist} — ${nowPlaying.currentTrack.title}`;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 border-t border-white/10 bg-studio-900/95 backdrop-blur-xl shadow-[0_-10px_40px_rgba(0,0,0,0.45)]">
      {audioNotice && (
        <div className="bg-orange-500/15 border-b border-orange-400/20 px-4 py-1.5 text-center text-xs text-orange-200">
          {audioNotice}
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3 sm:gap-6">
        {/* Play button + Track Info */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Mettre en pause le flux audio" : "Écouter le flux audio"}
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
              isPlaying
                ? "bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30 scale-100"
                : "bg-white text-studio-950 hover:bg-orange-400 hover:text-white shadow-md"
            }`}
          >
            {isBuffering ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : isPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full shrink-0 ${statusDotColor} ${isPlaying ? "animate-pulseSoft" : ""}`} />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 truncate">
                {statusLabel}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-400 border border-white/5">
                <Radio className="h-3 w-3 text-orange-400" />
                {nowPlaying.source === "azuracast"
                  ? "Flux AzuraCast"
                  : nowPlaying.streamUrl
                  ? "Flux externe"
                  : "Audio démo intégré"}
              </span>
            </div>

            <p className="text-sm font-bold text-white truncate mt-0.5">
              {showLabel}
              <span className="hidden md:inline text-slate-400 font-normal"> · {trackLabel}</span>
            </p>
            <p className="md:hidden text-xs text-slate-400 truncate">{trackLabel}</p>
          </div>
        </div>

        {/* Animated Equalizer (visible when playing) */}
        <div className="hidden lg:flex items-center gap-4">
          <div className="flex items-end gap-1 h-6 px-2" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className={`w-1 rounded-full transition-all duration-300 ${
                  isPlaying
                    ? "h-full bg-gradient-to-t from-orange-500 to-amber-300 eq-bar"
                    : "h-1.5 bg-slate-600"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 border-l border-white/10 pl-4">
            <Headphones className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-mono text-slate-300">{nowPlaying.listenersCount}</span>
          </div>
        </div>

        {/* Volume Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Réactiver le son" : "Couper le son"}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            {muted || volume === 0 ? (
              <VolumeX className="h-5 w-5 text-slate-400" />
            ) : (
              <Volume2 className="h-5 w-5 text-orange-400" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={effectiveVolume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            aria-label="Volume du lecteur audio"
            className="studio-slider w-20 sm:w-28"
          />
        </div>
      </div>
    </div>
  );
}
