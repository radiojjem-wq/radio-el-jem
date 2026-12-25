"use client";

import React, { useState } from "react";
import {
  Play,
  Pause,
  Tv,
  Radio,
  MessageSquare,
  ExternalLink,
  Clock,
  Headphones,
  Sparkles,
  Music2,
  AlertCircle,
} from "lucide-react";
import { LiveConfig, NowPlayingInfo, ScheduleItem } from "@/types/radio";
import { getYouTubeChatEmbedUrl, getYouTubeEmbedUrl } from "@/lib/youtube";
import { DAY_LABELS } from "@/lib/schedule";

interface LiveStageProps {
  stationName: string;
  live: LiveConfig;
  nowPlaying: NowPlayingInfo;
  activeShow: ScheduleItem | null;
  nextShow: ScheduleItem | null;
  isPlaying: boolean;
  isBuffering: boolean;
  streamError: string | null;
  onTogglePlay: () => void;
}

export function LiveStage({
  stationName,
  live,
  nowPlaying,
  activeShow,
  nextShow,
  isPlaying,
  isBuffering,
  streamError,
  onTogglePlay,
}: LiveStageProps) {
  const [showChatNow, setShowChatNow] = useState(live.showYoutubeChat);
  const isVideoMode = live.mode === "video" && Boolean(live.youtubeVideoId);
  const isAudioLive = live.mode === "audio" || nowPlaying.isLiveAudio;

  const displayTitle =
    live.mode === "auto" && activeShow ? activeShow.title : live.showTitle || activeShow?.title || stationName;
  const displayHost =
    live.mode === "auto" && activeShow ? activeShow.host : live.hostName || activeShow?.host || "Programmation AutoDJ";
  const displaySubtitle =
    live.mode === "auto" && activeShow
      ? activeShow.description
      : live.subtitle || "Flux musical continu 24h/24, sélectionné par l'équipe.";

  const embedDomain =
    typeof window !== "undefined" ? window.location.hostname : "localhost";

  const progressPct =
    nowPlaying.elapsedSeconds && nowPlaying.durationSeconds && nowPlaying.durationSeconds > 0
      ? Math.min(100, Math.round((nowPlaying.elapsedSeconds / nowPlaying.durationSeconds) * 100))
      : 35;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Stage (8 cols on desktop) */}
      <div className="lg:col-span-8">
        {isVideoMode && live.youtubeVideoId ? (
          <div className="rounded-3xl border border-red-500/25 bg-studio-900/90 overflow-hidden shadow-2xl shadow-black/40">
            {/* Top Video Header */}
            <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-red-500/10 via-studio-900 to-studio-900">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-red-500/20 border border-red-500/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-300">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulseSoft" />
                  En direct vidéo
                </span>
                <span className="text-xs text-slate-400">Via YouTube Live</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowChatNow((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium border transition ${
                    showChatNow
                      ? "bg-white/15 border-white/20 text-white"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {showChatNow ? "Masquer le chat" : "Afficher le chat YouTube"}
                </button>

                <a
                  href={`https://www.youtube.com/watch?v=${live.youtubeVideoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-200 transition"
                >
                  YouTube
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Video + Optional Chat Grid */}
            <div className={`grid grid-cols-1 ${showChatNow ? "md:grid-cols-12" : ""}`}>
              <div className={showChatNow ? "md:col-span-8" : "w-full"}>
                <div className="relative aspect-video w-full bg-black">
                  <iframe
                    key={live.youtubeVideoId}
                    src={getYouTubeEmbedUrl(live.youtubeVideoId)}
                    title={displayTitle}
                    className="absolute inset-0 h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              </div>

              {showChatNow && (
                <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-white/10 bg-studio-950 h-[360px] md:h-auto min-h-[360px]">
                  <iframe
                    src={getYouTubeChatEmbedUrl(live.youtubeVideoId, embedDomain)}
                    title="Chat YouTube en direct"
                    className="h-full w-full border-0"
                  />
                </div>
              )}
            </div>

            {/* Show Details Footer */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-1">
                  Animé par {displayHost}
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {displayTitle}
                </h1>
                {displaySubtitle && (
                  <p className="text-sm text-slate-300 mt-1 max-w-2xl">{displaySubtitle}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs text-slate-300">
                <Headphones className="h-4 w-4 text-red-400" />
                <span>
                  <strong className="font-mono text-white">{nowPlaying.listenersCount}</strong> connectés
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Audio Studio Deck */
          <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-studio-850 via-studio-900 to-studio-950 p-6 sm:p-8 overflow-hidden shadow-2xl shadow-black/40">
            {/* Decorative Ambient Glow */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full blur-3xl transition-opacity duration-700 ${
                isAudioLive ? "bg-orange-500/20" : "bg-emerald-500/15"
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl"
            />

            <div className="relative">
              {/* Top Status Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                {isAudioLive ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/20 border border-orange-400/35 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-orange-200">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-500 animate-pulseSoft" />
                    En direct audio · Antenne ouverte
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                    <Radio className="h-3.5 w-3.5 text-emerald-400" />
                    Musique non-stop · AutoDJ 24h/24
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-slate-300">
                  <Headphones className="h-3.5 w-3.5 text-orange-400" />
                  <span className="font-mono font-semibold text-white">{nowPlaying.listenersCount}</span> auditeurs
                </span>
              </div>

              {/* Center Deck: Vinyl Artwork + Show Details + Play CTA */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                {/* Stylized Radio Disc */}
                <div className="relative h-32 w-32 sm:h-36 sm:w-36 shrink-0 rounded-3xl bg-gradient-to-br from-orange-500/25 via-amber-500/15 to-studio-800 border border-white/10 flex items-center justify-center shadow-inner">
                  <div
                    className={`h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-gradient-to-tr from-studio-950 via-studio-800 to-studio-700 border-4 border-white/10 flex items-center justify-center shadow-xl ${
                      isPlaying ? "animate-spinSlow" : ""
                    }`}
                  >
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-md">
                      <Music2 className="h-5 w-5 text-studio-950" />
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-orange-300 mb-1">
                    {isAudioLive ? `Au micro : ${displayHost}` : `Programmation : ${displayHost}`}
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {displayTitle}
                  </h1>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{displaySubtitle}</p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      className={`inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-bold transition-all shadow-lg ${
                        isPlaying
                          ? "bg-white text-studio-950 hover:bg-slate-200"
                          : "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:brightness-110 shadow-orange-500/25"
                      }`}
                    >
                      {isBuffering ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                      {isPlaying ? "Mettre en pause" : "Écouter le direct"}
                    </button>

                    {isPlaying && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-end gap-1 h-4" aria-hidden="true">
                          {[0, 1, 2, 3].map((i) => (
                            <span
                              key={i}
                              className="w-1 h-full rounded-full bg-orange-400 eq-bar"
                            />
                          ))}
                        </div>
                        <span className="text-xs font-medium text-orange-200">En lecture</span>
                      </div>
                    )}
                  </div>

                  {streamError && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
                      <span>{streamError}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Now Playing Bar */}
              <div className="mt-7 rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    En ce moment sur l&apos;antenne
                  </span>
                  {nowPlaying.nextTrack && (
                    <span className="text-xs text-slate-400 truncate max-w-xs">
                      À suivre : <strong className="text-slate-200">{nowPlaying.nextTrack.title}</strong> — {nowPlaying.nextTrack.artist}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-base font-bold text-white truncate">
                    {nowPlaying.currentTrack.title}
                  </p>
                  <p className="text-sm text-slate-300 truncate shrink-0">
                    {nowPlaying.currentTrack.artist}
                  </p>
                </div>

                <div className="mt-3 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-1000"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar: Up Next & Quick Info (4 cols on desktop) */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-3xl border border-white/10 bg-studio-900/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-400" />
              Sur l&apos;antenne
            </h2>
            {activeShow && (
              <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-0.5 rounded-full">
                Créneau actuel
              </span>
            )}
          </div>

          {activeShow ? (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="font-mono text-orange-300">
                  {activeShow.startTime} – {activeShow.endTime}
                </span>
                <span>{activeShow.category}</span>
              </div>
              <p className="font-bold text-white">{activeShow.title}</p>
              <p className="text-xs text-slate-300 mt-0.5">Avec {activeShow.host}</p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-4">
              <p className="text-xs text-slate-400">Créneau libre · AutoDJ musical</p>
              <p className="font-bold text-white mt-0.5">Sélection continue {stationName}</p>
            </div>
          )}

          {nextShow ? (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Prochain rendez-vous
              </p>
              <div className="rounded-2xl border border-dashed border-white/15 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>
                    {DAY_LABELS[nextShow.day]?.full} ·{" "}
                    <span className="font-mono text-amber-300">{nextShow.startTime}</span>
                  </span>
                  {nextShow.category === "Live Vidéo" && (
                    <span className="inline-flex items-center gap-1 text-red-300 font-semibold">
                      <Tv className="h-3 w-3" /> Vidéo
                    </span>
                  )}
                </div>
                <p className="font-semibold text-white text-sm">{nextShow.title}</p>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{nextShow.description}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Consultez l&apos;onglet Programme pour découvrir toute la semaine.
            </p>
          )}
        </div>

        {/* Beginner-friendly Live Info Box */}
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-5">
          <h3 className="text-sm font-bold text-white mb-1.5">
            Audio ou Vidéo YouTube ?
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Vous pouvez écouter la radio en continu tout en naviguant sur le site grâce au lecteur en bas d&apos;écran. Lorsqu&apos;une émission passe en{" "}
            <strong className="text-white">Live Vidéo YouTube</strong>, le lecteur audio se met en pause automatiquement pour éviter l&apos;écho.
          </p>
        </div>
      </aside>
    </section>
  );
}
