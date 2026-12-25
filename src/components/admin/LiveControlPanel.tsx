"use client";

import React, { useMemo, useState } from "react";
import {
  Radio,
  Mic2,
  Tv,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ExternalLink,
  Square,
  Megaphone,
  Eye,
  MessageSquare,
} from "lucide-react";
import { Announcement, LiveConfig, LiveMode, RadioSettings } from "@/types/radio";
import { extractYouTubeVideoId, getYouTubeThumbnailUrl } from "@/lib/youtube";

interface LiveControlPanelProps {
  live: LiveConfig;
  announcement: Announcement;
  settings: RadioSettings;
  listenersCount: number;
  onUpdated: () => Promise<void>;
}

const SAMPLE_YOUTUBE_URL = "https://www.youtube.com/watch?v=jfKfPfyJRdk";

export function LiveControlPanel({
  live,
  announcement,
  settings,
  listenersCount,
  onUpdated,
}: LiveControlPanelProps) {
  const [mode, setMode] = useState<LiveMode>(live.mode);
  const [showTitle, setShowTitle] = useState(live.showTitle);
  const [hostName, setHostName] = useState(live.hostName);
  const [subtitle, setSubtitle] = useState(live.subtitle);
  const [youtubeUrl, setYoutubeUrl] = useState(live.youtubeUrl || "");
  const [showYoutubeChat, setShowYoutubeChat] = useState(live.showYoutubeChat);

  const [annEnabled, setAnnEnabled] = useState(announcement.enabled);
  const [annText, setAnnText] = useState(announcement.text);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const detectedVideoId = useMemo(() => extractYouTubeVideoId(youtubeUrl), [youtubeUrl]);

  const handleSaveLive = async (overrideMode?: LiveMode, stopLive?: boolean) => {
    const targetMode = overrideMode ?? mode;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/live", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          stopLive
            ? { stopLive: true }
            : {
                mode: targetMode,
                showTitle,
                hostName,
                subtitle,
                youtubeUrl,
                showYoutubeChat,
              }
        ),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Erreur lors de l'enregistrement." });
      } else {
        setMode(stopLive ? "auto" : targetMode);
        if (stopLive) {
          setYoutubeUrl("");
          setShowYoutubeChat(false);
        }
        setFeedback({
          type: "ok",
          text: stopLive
            ? "Direct terminé ! Le site public est revenu sur la musique AutoDJ."
            : targetMode === "video"
            ? "C'est en ligne ! Le site public diffuse maintenant votre Live Vidéo YouTube."
            : targetMode === "audio"
            ? "C'est en ligne ! Le site public affiche votre Live Audio."
            : "Mode Automatique (AutoDJ) activé sur le site public.",
        });
        await onUpdated();
      }
    } catch {
      setFeedback({ type: "error", text: "Erreur réseau. Réessayez." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAnnouncement = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/live", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          announcementEnabled: annEnabled,
          announcementText: annText,
        }),
      });
      if (res.ok) {
        setFeedback({ type: "ok", text: "Bandeau d'annonce mis à jour sur le site public." });
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Controls (8 cols) */}
      <div className="lg:col-span-8 space-y-6">
        {/* Step 1: 3 Giant Mode Cards */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="mb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Étape 1 · Mode de diffusion
            </span>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Que diffusez-vous en ce moment ?
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Choisissez un mode ci-dessous : le site public s&apos;adapte automatiquement pour vos auditeurs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Mode Auto */}
            <button
              type="button"
              onClick={() => setMode("auto")}
              className={`text-left rounded-2xl p-4 border-2 transition-all ${
                mode === "auto"
                  ? "border-emerald-500 bg-emerald-50/70 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                    mode === "auto" ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Radio className="h-5 w-5" />
                </span>
                {live.mode === "auto" && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                    Actif
                  </span>
                )}
              </div>
              <p className="font-bold text-slate-900 text-sm">Automatique (AutoDJ)</p>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                Musique en continu 24h/24 + suit la grille des programmes.
              </p>
            </button>

            {/* Mode Live Audio */}
            <button
              type="button"
              onClick={() => setMode("audio")}
              className={`text-left rounded-2xl p-4 border-2 transition-all ${
                mode === "audio"
                  ? "border-orange-500 bg-orange-50/70 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                    mode === "audio" ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Mic2 className="h-5 w-5" />
                </span>
                {live.mode === "audio" && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                    Actif
                  </span>
                )}
              </div>
              <p className="font-bold text-slate-900 text-sm">Live Audio</p>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                Un animateur parle au micro en direct (sans vidéo).
              </p>
            </button>

            {/* Mode Live Video YouTube */}
            <button
              type="button"
              onClick={() => setMode("video")}
              className={`text-left rounded-2xl p-4 border-2 transition-all ${
                mode === "video"
                  ? "border-red-500 bg-red-50/70 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                    mode === "video" ? "bg-red-500 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Tv className="h-5 w-5" />
                </span>
                {live.mode === "video" && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                    Actif
                  </span>
                )}
              </div>
              <p className="font-bold text-slate-900 text-sm">Live Vidéo YouTube</p>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                Affiche votre direct YouTube directement sur le site public.
              </p>
            </button>
          </div>
        </div>

        {/* Step 2: Mode-specific Form */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Étape 2 · Détails affichés aux auditeurs
            </span>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
              {mode === "video"
                ? "Configurer le direct vidéo YouTube"
                : mode === "audio"
                ? "Annoncer votre direct audio"
                : "Informations de la programmation AutoDJ"}
            </h3>
          </div>

          {mode === "video" && (
            <div className="rounded-2xl bg-red-50/60 border border-red-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="youtube-live-url" className="block text-sm font-bold text-slate-900">
                  Lien de votre direct YouTube *
                </label>
                <button
                  type="button"
                  onClick={() => setYoutubeUrl(SAMPLE_YOUTUBE_URL)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 bg-white border border-red-200 rounded-lg px-2.5 py-1 transition"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Tester avec une vidéo d&apos;exemple
                </button>
              </div>

              <input
                id="youtube-live-url"
                type="text"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="Collez ici votre lien YouTube (ex : https://www.youtube.com/watch?v=...)"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              />

              {/* Live URL Validation Feedback */}
              {youtubeUrl.trim() !== "" && (
                <div
                  className={`flex items-center gap-2 text-xs font-medium rounded-xl px-3 py-2 ${
                    detectedVideoId
                      ? "bg-emerald-100/80 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {detectedVideoId ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Vidéo YouTube reconnue automatiquement (ID :{" "}
                        <code className="font-mono font-bold">{detectedVideoId}</code>).
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                      <span>
                        Lien non reconnu pour l&apos;instant. Vérifiez que vous avez bien copié l&apos;URL complète YouTube.
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Thumbnail preview */}
              {detectedVideoId && (
                <div className="flex items-center gap-3 pt-1">
                  <img
                    src={getYouTubeThumbnailUrl(detectedVideoId)}
                    alt="Aperçu miniature YouTube"
                    className="h-16 w-28 rounded-xl object-cover border border-red-200 bg-slate-900"
                  />
                  <div className="text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">Aperçu de la vidéo prêt</p>
                    <p>Les auditeurs pourront regarder la vidéo et écouter le son directement sur votre site.</p>
                  </div>
                </div>
              )}

              {/* YouTube Chat Toggle */}
              <label className="flex items-center justify-between gap-3 pt-2 border-t border-red-200/70 cursor-pointer">
                <span className="flex items-center gap-2 text-sm font-medium text-slate-800">
                  <MessageSquare className="h-4 w-4 text-red-600" />
                  Afficher le chat YouTube à côté de la vidéo par défaut
                </span>
                <input
                  type="checkbox"
                  checked={showYoutubeChat}
                  onChange={(e) => setShowYoutubeChat(e.target.checked)}
                  className="h-5 w-5 rounded accent-red-600 cursor-pointer"
                />
              </label>
            </div>
          )}

          {mode === "audio" && settings.azuracastPublicUrl && (
            <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-orange-900">
                <p className="font-bold text-sm">Prêt à prendre le micro ?</p>
                <p>Ouvrez votre console WebDJ AzuraCast dans un onglet pour parler en direct.</p>
              </div>
              <a
                href={settings.azuracastPublicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white px-3.5 py-2 text-xs font-semibold transition"
              >
                Ouvrir le micro WebDJ
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="live-show-title" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Titre de l&apos;émission
              </label>
              <input
                id="live-show-title"
                type="text"
                value={showTitle}
                onChange={(e) => setShowTitle(e.target.value)}
                placeholder="Ex : Coulisses du Son"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
            <div>
              <label htmlFor="live-host-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Animé par
              </label>
              <input
                id="live-host-name"
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="Ex : Camille & Léa"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="live-subtitle" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Description courte (affichée sur le lecteur)
            </label>
            <textarea
              id="live-subtitle"
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex : Session acoustique en direct avec vos questions dans le chat !"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          {/* Feedback message */}
          {feedback && (
            <div
              className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium ${
                feedback.type === "ok"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {feedback.type === "ok" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveLive(mode, false)}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white px-6 py-3 text-sm font-bold shadow-md transition"
            >
              {saving ? "Mise à jour..." : "Mettre à jour le site public"}
            </button>

            {live.mode !== "auto" && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveLive("auto", true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-4 py-3 text-sm font-semibold transition"
              >
                <Square className="h-4 w-4 text-red-500" />
                Terminer le direct (retour AutoDJ)
              </button>
            )}
          </div>
        </div>

        {/* Announcement Banner Card */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Megaphone className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Bandeau d&apos;annonce en haut du site
                </h3>
                <p className="text-xs text-slate-500">
                  Idéal pour prévenir vos auditeurs d&apos;une émission spéciale à venir.
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={annEnabled}
                onChange={(e) => setAnnEnabled(e.target.checked)}
                className="h-4 w-4 rounded accent-orange-500"
              />
              Afficher
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={annText}
              onChange={(e) => setAnnText(e.target.value)}
              placeholder="Ex : Ce soir 20h : Émission spéciale en direct vidéo !"
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveAnnouncement()}
              className="shrink-0 rounded-xl bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 text-sm font-bold transition"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Live Public Preview Card (4 cols) */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-3xl bg-slate-900 text-white p-6 shadow-lg border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-400">
              <Eye className="h-3.5 w-3.5" />
              En direct sur le site public
            </span>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white underline underline-offset-4"
            >
              Ouvrir
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="rounded-2xl bg-slate-800/80 border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                  live.mode === "video"
                    ? "bg-red-500/20 text-red-300 border border-red-500/30"
                    : live.mode === "audio"
                    ? "bg-orange-500/20 text-orange-300 border border-orange-500/30"
                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    live.mode === "video"
                      ? "bg-red-500"
                      : live.mode === "audio"
                      ? "bg-orange-500"
                      : "bg-emerald-400"
                  }`}
                />
                {live.mode === "video"
                  ? "Live Vidéo YouTube"
                  : live.mode === "audio"
                  ? "Live Audio"
                  : "AutoDJ Musical"}
              </span>

              <span className="text-xs font-mono text-slate-400">{listenersCount} auditeurs</span>
            </div>

            {live.mode === "video" && live.youtubeVideoId && (
              <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/10">
                <img
                  src={getYouTubeThumbnailUrl(live.youtubeVideoId)}
                  alt="Miniature direct vidéo"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                    Lecteur YouTube intégré
                  </span>
                </div>
              </div>
            )}

            <div>
              <p className="text-base font-bold text-white">{live.showTitle}</p>
              <p className="text-xs text-slate-400 mt-0.5">Animé par {live.hostName}</p>
              {live.subtitle && (
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{live.subtitle}</p>
              )}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-4 leading-relaxed">
            Astuce : toute modification enregistrée ici apparaît automatiquement sur le site public en moins de 4 secondes, sans recharger la page.
          </p>
        </div>
      </aside>
    </div>
  );
}
