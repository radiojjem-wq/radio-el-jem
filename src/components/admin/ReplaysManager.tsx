"use client";

import React, { useMemo, useState } from "react";
import { Tv, Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { ReplayItem } from "@/types/radio";
import { extractYouTubeVideoId, getYouTubeThumbnailUrl } from "@/lib/youtube";

interface ReplaysManagerProps {
  replays: ReplayItem[];
  onUpdated: () => Promise<void>;
}

export function ReplaysManager({ replays, onUpdated }: ReplaysManagerProps) {
  const [title, setTitle] = useState("");
  const [host, setHost] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [duration, setDuration] = useState("45 min");
  const [category, setCategory] = useState("Live Vidéo");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const detectedId = useMemo(() => extractYouTubeVideoId(youtubeUrl), [youtubeUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/replays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          host: host || "Équipe Radio El Jem",
          youtubeUrl,
          duration,
          date: "Aujourd'hui",
          category,
          description,
        }),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Impossible d'ajouter ce replay." });
      } else {
        setTitle("");
        setHost("");
        setYoutubeUrl("");
        setDescription("");
        setFeedback({ type: "ok", text: "Replay publié sur le site public !" });
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/replays?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Add Replay Form */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Publication en 1 clic
          </span>
          <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
            Ajouter un replay YouTube
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Collez simplement le lien d&apos;une émission passée : la miniature est générée automatiquement.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Lien YouTube du replay *
          </label>
          <input
            type="text"
            required
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
          {detectedId && (
            <div className="mt-2 flex items-center gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 p-2">
              <img
                src={getYouTubeThumbnailUrl(detectedId)}
                alt="Miniature détectée"
                className="h-12 w-20 rounded-lg object-cover"
              />
              <span className="text-xs font-medium text-emerald-800">
                Miniature YouTube prête !
              </span>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Titre du replay *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex : Session Studio #13 — Invité spécial"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Animateur
            </label>
            <input
              type="text"
              value={host}
              onChange={(e) => setHost(e.target.value)}
              placeholder="Ex : Léa Moreau"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Durée
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Ex : 52 min"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Catégorie
          </label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="De quoi parlait cette émission ?"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
        </div>

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
              feedback.type === "ok"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-red-50 text-red-800 border border-red-200"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white py-3 text-sm font-bold transition"
        >
          <Plus className="h-4 w-4" />
          Publier ce replay
        </button>
      </form>

      {/* Existing Replays List */}
      <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tv className="h-5 w-5 text-orange-500" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Replays publiés ({replays.length})
            </h3>
          </div>
        </div>

        <div className="space-y-3">
          {replays.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 p-3.5 flex items-center gap-4"
            >
              <img
                src={getYouTubeThumbnailUrl(item.youtubeVideoId)}
                alt={item.title}
                className="h-16 w-28 shrink-0 rounded-xl object-cover bg-slate-900 border border-slate-200"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 text-sm truncate">{item.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {item.host} · {item.duration} · {item.date}
                </p>
                <a
                  href={item.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-orange-600 hover:underline truncate block mt-1"
                >
                  {item.youtubeUrl}
                </a>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleDelete(item.id)}
                aria-label={`Supprimer ${item.title}`}
                className="shrink-0 rounded-xl p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
