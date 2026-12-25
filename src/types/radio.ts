export type LiveMode = "auto" | "audio" | "video";

export type UserRole = "admin" | "animateur";

export interface AuthSession {
  role: UserRole;
  displayName: string;
}

export interface LiveConfig {
  mode: LiveMode;
  showTitle: string;
  hostName: string;
  subtitle: string;
  youtubeUrl: string;
  youtubeVideoId: string | null;
  showYoutubeChat: boolean;
  startedAt: string | null;
}

export interface Announcement {
  enabled: boolean;
  text: string;
}

export type ShowCategory = "Musique" | "Talk" | "Live Vidéo" | "Culture" | "Découverte";

export interface ScheduleItem {
  id: string;
  title: string;
  host: string;
  /** 0 = Dimanche, 1 = Lundi, ..., 6 = Samedi */
  day: number;
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
  category: ShowCategory;
  description: string;
  accentColor: string;
}

export interface ReplayItem {
  id: string;
  title: string;
  host: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  duration: string;
  date: string;
  description: string;
  category: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  showName: string;
  bio: string;
  avatarColor: string;
  initials: string;
}

export interface RadioSettings {
  stationName: string;
  tagline: string;
  contactEmail: string;
  demoMode: boolean;
  streamUrl: string;
  azuracastApiUrl: string;
  azuracastPublicUrl: string;
}

export interface NowPlayingInfo {
  source: "azuracast" | "demo";
  streamUrl: string | null;
  isLiveAudio: boolean;
  listenersCount: number;
  currentTrack: {
    title: string;
    artist: string;
    album?: string;
  };
  nextTrack?: {
    title: string;
    artist: string;
  };
  elapsedSeconds?: number;
  durationSeconds?: number;
}

export interface RadioDatabase {
  live: LiveConfig;
  announcement: Announcement;
  settings: RadioSettings;
  schedule: ScheduleItem[];
  replays: ReplayItem[];
  team: TeamMember[];
}

export interface PublicRadioState {
  live: LiveConfig;
  announcement: Announcement;
  settings: Pick<RadioSettings, "stationName" | "tagline" | "contactEmail" | "demoMode">;
  nowPlaying: NowPlayingInfo;
  activeShow: ScheduleItem | null;
  nextShow: ScheduleItem | null;
  schedule: ScheduleItem[];
  replays: ReplayItem[];
  team: TeamMember[];
  serverTime: string;
}
