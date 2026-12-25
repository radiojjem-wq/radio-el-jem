import { NowPlayingInfo, RadioDatabase } from "@/types/radio";

const DEMO_ROTATION = [
  { title: "Lumière d'Atelier", artist: "Clair Obscur Trio", album: "Sessions Matinales" },
  { title: "Boulevard des Ondes", artist: "Nora & Les Cuivres", album: "Radio Libre Vol. 2" },
  { title: "Sable Chaud", artist: "Milo Vance", album: "Horizons Doux" },
  { title: "Minuit sur le Toit", artist: "L'Écho Bleu", album: "Fréquence Libre" },
  { title: "Passage à Niveau", artist: "Sacha Delcour", album: "Vinyles d'Hiver" },
];

function buildDemoNowPlaying(streamUrl: string, liveAudioActive: boolean): NowPlayingInfo {
  // Change de morceau toutes les 3 minutes pour simuler une vraie radio vivante
  const slotMs = 3 * 60 * 1000;
  const now = Date.now();
  const index = Math.floor(now / slotMs) % DEMO_ROTATION.length;
  const nextIndex = (index + 1) % DEMO_ROTATION.length;
  const elapsedSeconds = Math.floor((now % slotMs) / 1000);
  const durationSeconds = Math.floor(slotMs / 1000);

  // Nombre d'auditeurs simulé réaliste pour la démonstration
  const baseListeners = liveAudioActive ? 42 : 27;
  const gentleWave = Math.round(Math.sin(now / 60000) * 4);

  return {
    source: "demo",
    // On laisse streamUrl à null en mode démo si l'utilisateur n'a pas renseigné d'URL réelle,
    // afin d'utiliser le moteur audio intégré Web Audio pour un test sonore immédiat.
    streamUrl: streamUrl.trim() ? streamUrl.trim() : null,
    isLiveAudio: liveAudioActive,
    listenersCount: Math.max(8, baseListeners + gentleWave),
    currentTrack: DEMO_ROTATION[index],
    nextTrack: DEMO_ROTATION[nextIndex],
    elapsedSeconds,
    durationSeconds,
  };
}

interface AzuraCastResponse {
  listeners?: { current?: number; total?: number };
  live?: { is_live?: boolean; streamer_name?: string };
  now_playing?: {
    elapsed?: number;
    duration?: number;
    song?: {
      title?: string;
      artist?: string;
      album?: string;
    };
  };
  playing_next?: {
    song?: {
      title?: string;
      artist?: string;
    };
  };
  station?: {
    listen_url?: string;
  };
}

export async function getNowPlaying(db: RadioDatabase): Promise<NowPlayingInfo> {
  const isLiveAudio = db.live.mode === "audio";

  // Si l'utilisateur a renseigné une URL API AzuraCast valide et désactivé le mode démo,
  // on interroge AzuraCast côté serveur (sans problème CORS).
  if (!db.settings.demoMode && db.settings.azuracastApiUrl.trim()) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(db.settings.azuracastApiUrl.trim(), {
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = (await res.json()) as AzuraCastResponse;
        const song = data.now_playing?.song;
        const nextSong = data.playing_next?.song;
        return {
          source: "azuracast",
          streamUrl: db.settings.streamUrl.trim() || data.station?.listen_url || null,
          isLiveAudio: Boolean(data.live?.is_live) || isLiveAudio,
          listenersCount: data.listeners?.current ?? data.listeners?.total ?? 0,
          currentTrack: {
            title: song?.title || db.live.showTitle || "Flux en direct",
            artist: song?.artist || data.live?.streamer_name || db.settings.stationName,
            album: song?.album,
          },
          nextTrack: nextSong?.title
            ? { title: nextSong.title, artist: nextSong.artist || "" }
            : undefined,
          elapsedSeconds: data.now_playing?.elapsed,
          durationSeconds: data.now_playing?.duration,
        };
      }
    } catch {
      // En cas d'indisponibilité temporaire du serveur AzuraCast, on bascule proprement sur le fallback
    }
  }

  return buildDemoNowPlaying(db.settings.streamUrl, isLiveAudio);
}
