"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Radio,
  Calendar,
  Tv,
  Users,
  SlidersHorizontal,
  Megaphone,
  X,
  Volume2,
} from "lucide-react";
import { PublicRadioState, ReplayItem } from "@/types/radio";
import { DemoRadioAudioEngine } from "@/components/public/AudioSynthEngine";
import { LiveStage } from "@/components/public/LiveStage";
import { PersistentAudioBar } from "@/components/public/PersistentAudioBar";
import { ScheduleView } from "@/components/public/ScheduleView";
import { ReplaysView } from "@/components/public/ReplaysView";
import { TeamView } from "@/components/public/TeamView";

type PublicTab = "live" | "schedule" | "replays" | "team";

interface PublicRadioAppProps {
  initialState: PublicRadioState;
}

export function PublicRadioApp({ initialState }: PublicRadioAppProps) {
  const [state, setState] = useState<PublicRadioState>(initialState);
  const [activeTab, setActiveTab] = useState<PublicTab>(
    initialState.live.mode === "video" && initialState.live.youtubeVideoId ? "live" : "live"
  );
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [activeReplay, setActiveReplay] = useState<ReplayItem | null>(null);

  // Audio player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<DemoRadioAudioEngine | null>(null);
  const wasPlayingBeforeVideoRef = useRef(false);

  const hasLiveVideo = state.live.mode === "video" && Boolean(state.live.youtubeVideoId);
  const activeStreamUrl = state.nowPlaying.streamUrl;

  const stopAllAudio = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    if (synthRef.current) {
      synthRef.current.stop();
    }
    setIsPlaying(false);
    setIsBuffering(false);
  }, []);

  const startAudio = useCallback(async () => {
    setStreamError(null);
    // Anti-echo : si un replay vidéo est ouvert, on le ferme avant d'écouter l'audio
    if (activeReplay) {
      setActiveReplay(null);
    }

    if (activeStreamUrl) {
      // Lecture d'un vrai flux Icecast / AzuraCast via HTML5 <audio>
      if (synthRef.current) {
        synthRef.current.stop();
      }
      if (!audioElRef.current) {
        const el = new Audio();
        el.preload = "none";
        el.crossOrigin = "anonymous";
        audioElRef.current = el;
      }
      const audioEl = audioElRef.current;
      audioEl.volume = muted ? 0 : volume;
      if (audioEl.src !== activeStreamUrl) {
        audioEl.src = activeStreamUrl;
      }

      setIsBuffering(true);
      try {
        await audioEl.play();
        setIsPlaying(true);
        setIsBuffering(false);
      } catch {
        setIsBuffering(false);
        setIsPlaying(false);
        setStreamError(
          "Impossible de lire le flux audio externe configuré. Vérifiez l'URL du flux dans l'Admin ou réactivez le mode Démo intégré."
        );
      }
    } else {
      // Mode Démo intégré : synthétiseur radio doux Web Audio API
      if (!synthRef.current) {
        synthRef.current = new DemoRadioAudioEngine();
      }
      const ok = synthRef.current.start(muted ? 0 : volume);
      if (ok) {
        setIsPlaying(true);
      } else {
        setStreamError("Votre navigateur bloque la lecture audio automatique. Cliquez à nouveau sur Écouter.");
      }
    }
  }, [activeStreamUrl, activeReplay, muted, volume]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      wasPlayingBeforeVideoRef.current = false;
      setAudioNotice(null);
      stopAllAudio();
    } else {
      setAudioNotice(null);
      void startAudio();
    }
  }, [isPlaying, stopAllAudio, startAudio]);

  const handleVolumeChange = useCallback((val: number) => {
    setVolume(val);
    if (val > 0 && muted) setMuted(false);
    if (audioElRef.current) {
      audioElRef.current.volume = val;
    }
    if (synthRef.current) {
      synthRef.current.setVolume(val);
    }
  }, [muted]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const nextMuted = !prev;
      const targetVol = nextMuted ? 0 : volume;
      if (audioElRef.current) audioElRef.current.volume = targetVol;
      if (synthRef.current) synthRef.current.setVolume(targetVol);
      return nextMuted;
    });
  }, [volume]);

  // Anti-echo automatique lorsque le mode Vidéo YouTube est actif
  useEffect(() => {
    if (hasLiveVideo && isPlaying) {
      wasPlayingBeforeVideoRef.current = true;
      stopAllAudio();
      setAudioNotice(
        "Audio mis en pause automatiquement pour éviter l'écho avec le direct vidéo YouTube."
      );
    } else if (!hasLiveVideo && wasPlayingBeforeVideoRef.current && !isPlaying) {
      wasPlayingBeforeVideoRef.current = false;
      setAudioNotice("Retour au direct audio : vous pouvez relancer la lecture quand vous voulez.");
    }
  }, [hasLiveVideo, isPlaying, stopAllAudio]);

  // Anti-echo lors de l'ouverture d'un replay YouTube
  const handleSelectReplay = useCallback(
    (replay: ReplayItem | null) => {
      if (replay && isPlaying) {
        stopAllAudio();
        setAudioNotice("Direct audio mis en pause pendant la lecture du replay YouTube.");
      } else if (!replay && audioNotice?.includes("replay")) {
        setAudioNotice(null);
      }
      setActiveReplay(replay);
    },
    [isPlaying, stopAllAudio, audioNotice]
  );

  // Synchronisation temps réel légère avec l'outil Admin (toutes les 4 secondes)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/public/state", { cache: "no-store" });
        if (res.ok) {
          const fresh = (await res.json()) as PublicRadioState;
          setState(fresh);
        }
      } catch {
        // Silencieux si coupure réseau momentanée
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Nettoyage audio au démontage
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  // Mettre à jour le volume si l'utilisateur bascule mute
  useEffect(() => {
    const targetVol = muted ? 0 : volume;
    if (audioElRef.current) audioElRef.current.volume = targetVol;
    if (synthRef.current) synthRef.current.setVolume(targetVol);
  }, [muted, volume]);

  const navItems: { id: PublicTab; label: string; icon: React.ReactNode }[] = [
    { id: "live", label: "En direct", icon: <Radio className="h-4 w-4" /> },
    { id: "schedule", label: "Programme", icon: <Calendar className="h-4 w-4" /> },
    { id: "replays", label: "Replays", icon: <Tv className="h-4 w-4" /> },
    { id: "team", label: "L'équipe", icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-studio-950 text-slate-100 pb-32">
      {/* Announcement Banner */}
      {state.announcement.enabled && state.announcement.text && !bannerDismissed && (
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 text-white">
          <div className="mx-auto max-w-6xl px-4 py-2 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-2 min-w-0">
              <Megaphone className="h-4 w-4 shrink-0" />
              <p className="truncate">{state.announcement.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Masquer l'annonce"
              className="rounded-lg p-1 hover:bg-white/20 transition shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-studio-950/90 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 py-3.5 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab("live")}
            className="flex items-center gap-3 text-left group"
          >
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
              <Radio className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display text-lg font-bold text-white tracking-tight block leading-none">
                {state.settings.stationName}
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:block mt-0.5">
                {state.settings.tagline}
              </span>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 rounded-2xl bg-white/5 border border-white/10 p-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  activeTab === item.id
                    ? "bg-white text-studio-950 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right CTA: Live Pill + Admin Link */}
          <div className="flex items-center gap-2.5">
            {isPlaying && (
              <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-400/30 px-3 py-1 text-xs font-semibold text-orange-300">
                <Volume2 className="h-3.5 w-3.5" />
                À l&apos;écoute
              </span>
            )}
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white transition"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-orange-400" />
              <span>Outil Admin</span>
            </Link>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden border-t border-white/5 px-3 py-2 flex items-center justify-around gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex-1 inline-flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                activeTab === item.id
                  ? "bg-white/10 text-orange-300"
                  : "text-slate-400"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-7 pb-12">
        {activeTab === "live" && (
          <LiveStage
            stationName={state.settings.stationName}
            live={state.live}
            nowPlaying={state.nowPlaying}
            activeShow={state.activeShow}
            nextShow={state.nextShow}
            isPlaying={isPlaying}
            isBuffering={isBuffering}
            streamError={streamError}
            onTogglePlay={handleTogglePlay}
          />
        )}

        {activeTab === "schedule" && (
          <ScheduleView
            schedule={state.schedule}
            activeShowId={state.activeShow?.id ?? null}
          />
        )}

        {activeTab === "replays" && (
          <ReplaysView
            replays={state.replays}
            activeReplay={activeReplay}
            onSelectReplay={handleSelectReplay}
          />
        )}

        {activeTab === "team" && (
          <TeamView
            stationName={state.settings.stationName}
            contactEmail={state.settings.contactEmail}
            team={state.team}
          />
        )}
      </main>

      {/* Persistent Bottom Audio Player */}
      <PersistentAudioBar
        stationName={state.settings.stationName}
        live={state.live}
        nowPlaying={state.nowPlaying}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        volume={volume}
        muted={muted}
        audioNotice={audioNotice}
        onTogglePlay={handleTogglePlay}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
      />
    </div>
  );
}
