"use client";

import React from "react";
import { PlayCircle, Tv, ExternalLink, X, Clock } from "lucide-react";
import { ReplayItem } from "@/types/radio";
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";

interface ReplaysViewProps {
  replays: ReplayItem[];
  activeReplay: ReplayItem | null;
  onSelectReplay: (replay: ReplayItem | null) => void;
}

export function ReplaysView({ replays, activeReplay, onSelectReplay }: ReplaysViewProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-1">
            <Tv className="h-3.5 w-3.5" />
            Vidéos & Podcasts
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Derniers replays YouTube
          </h2>
        </div>
        <p className="text-sm text-slate-400">
          Ajoutés en 1 clic depuis l&apos;outil Admin grâce au lien YouTube.
        </p>
      </div>

      {replays.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-studio-900/50 p-10 text-center">
          <PlayCircle className="h-9 w-9 text-slate-500 mx-auto mb-3" />
          <p className="text-base font-semibold text-white">Aucun replay pour le moment</p>
          <p className="text-sm text-slate-400 mt-1">
            Ajoutez votre premier lien YouTube dans la rubrique « Replays » de l&apos;outil Admin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {replays.map((item) => (
            <article
              key={item.id}
              onClick={() => onSelectReplay(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectReplay(item);
                }
              }}
              className="group cursor-pointer rounded-3xl border border-white/10 bg-studio-900/80 overflow-hidden hover:border-orange-400/40 hover:-translate-y-0.5 transition-all flex flex-col"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video bg-gradient-to-br from-studio-800 to-studio-950 overflow-hidden">
                <img
                  src={getYouTubeThumbnailUrl(item.youtubeVideoId)}
                  alt={item.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-studio-950/80 via-transparent to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/90 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <PlayCircle className="h-6 w-6" />
                  </span>
                </div>
                <div className="absolute top-3 left-3 rounded-full bg-studio-950/80 backdrop-blur px-2.5 py-0.5 text-[11px] font-semibold text-slate-200 border border-white/10">
                  {item.category}
                </div>
                <div className="absolute bottom-3 right-3 rounded-lg bg-studio-950/85 px-2 py-0.5 font-mono text-[11px] text-white">
                  {item.duration}
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                  <span>{item.host}</span>
                  <span>{item.date}</span>
                </div>
                <h3 className="font-display text-base font-bold text-white group-hover:text-orange-300 transition-colors line-clamp-2">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Replay Modal Player */}
      {activeReplay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => onSelectReplay(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl border border-white/15 bg-studio-900 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-orange-300 font-semibold">
                  Replay YouTube · {activeReplay.host}
                </p>
                <h3 className="font-display text-lg font-bold text-white truncate">
                  {activeReplay.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectReplay(null)}
                aria-label="Fermer le replay"
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-video bg-black">
              <iframe
                src={getYouTubeEmbedUrl(activeReplay.youtubeVideoId, { autoplay: true })}
                title={activeReplay.title}
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 text-xs text-slate-400 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {activeReplay.duration}
                  </span>
                  <span>·</span>
                  <span>{activeReplay.date}</span>
                </div>
                {activeReplay.description && (
                  <p className="text-sm text-slate-300">{activeReplay.description}</p>
                )}
              </div>
              <a
                href={activeReplay.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2 text-xs font-semibold text-white transition"
              >
                Ouvrir sur YouTube
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
