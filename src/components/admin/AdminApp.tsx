"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Radio,
  Mic2,
  Calendar,
  Tv,
  Settings,
  BookOpen,
  ExternalLink,
  LogOut,
  Shield,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import { AuthSession, RadioDatabase, UserRole } from "@/types/radio";
import { LiveControlPanel } from "@/components/admin/LiveControlPanel";
import { ScheduleManager } from "@/components/admin/ScheduleManager";
import { ReplaysManager } from "@/components/admin/ReplaysManager";
import { SettingsTeamManager } from "@/components/admin/SettingsTeamManager";
import { BeginnerGuide } from "@/components/admin/BeginnerGuide";

type AdminTab = "live" | "schedule" | "replays" | "settings" | "guide";

interface AdminAppProps {
  initialSession: AuthSession | null;
  initialDb: RadioDatabase | null;
  initialListeners: number;
}

export function AdminApp({
  initialSession,
  initialDb,
  initialListeners,
}: AdminAppProps) {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(initialSession);
  const [db, setDb] = useState<RadioDatabase | null>(initialDb);
  const [listenersCount, setListenersCount] = useState(initialListeners);
  const [activeTab, setActiveTab] = useState<AdminTab>("live");

  // Login form state
  const [selectedRole, setSelectedRole] = useState<UserRole>("admin");
  const [accessCode, setAccessCode] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Garde l'état local synchronisé après router.refresh()
  useEffect(() => {
    setSession(initialSession);
  }, [initialSession]);

  useEffect(() => {
    if (initialDb) setDb(initialDb);
  }, [initialDb]);

  useEffect(() => {
    setListenersCount(initialListeners);
  }, [initialListeners]);

  const refreshData = async () => {
    try {
      const res = await fetch("/api/admin/state", { cache: "no-store" });
      if (res.ok) {
        const payload = (await res.json()) as {
          session: AuthSession;
          db: RadioDatabase;
          nowPlaying: { listenersCount: number };
        };
        setSession(payload.session);
        setDb(payload.db);
        setListenersCount(payload.nowPlaying.listenersCount);
      }
    } catch {
      // ignore
    }
    router.refresh();
  };

  const handleLogin = async (role: UserRole, quickCode?: string) => {
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          accessCode: quickCode ?? accessCode,
        }),
      });
      const payload = (await res.json()) as { session?: AuthSession; error?: string };
      if (!res.ok || !payload.session) {
        setLoginError(payload.error || "Connexion impossible.");
      } else {
        setSession(payload.session);
        setAccessCode("");
        await refreshData();
      }
    } catch {
      setLoginError("Erreur réseau lors de la connexion.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setSession(null);
    setDb(null);
    router.refresh();
  };

  // Écran de connexion ultra-simple pour débutants
  if (!session || !db) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/25 mb-4">
              <Radio className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Studio Admin
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Choisissez votre profil pour piloter la web radio en toute simplicité.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            {/* Quick 1-click demo profiles */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Accès rapide (Prototype)
              </p>
              <button
                type="button"
                disabled={loggingIn}
                onClick={() => void handleLogin("admin", "admin")}
                className="w-full flex items-center justify-between rounded-2xl border-2 border-slate-900 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3.5 text-left transition"
              >
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-orange-400 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">Administrateur Studio</p>
                    <p className="text-[11px] text-slate-300">
                      Accès complet : Direct, Planning, Replays, Équipe & AzuraCast
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-orange-300">Entrer →</span>
              </button>

              <button
                type="button"
                disabled={loggingIn}
                onClick={() => void handleLogin("animateur", "animateur")}
                className="w-full flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 px-4 py-3.5 text-left transition"
              >
                <div className="flex items-center gap-3">
                  <UserCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">Animateur Antenne</p>
                    <p className="text-[11px] text-slate-500">
                      Vue simplifiée : Piloter le direct, Planning, Replays & Guide
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-600">Entrer →</span>
              </button>
            </div>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase">
                <span className="bg-white px-3 text-slate-400 font-semibold">
                  Ou avec un code d&apos;accès
                </span>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleLogin(selectedRole);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole("admin")}
                  className={`rounded-xl py-2 text-xs font-bold border transition ${
                    selectedRole === "admin"
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  Administrateur
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole("animateur")}
                  className={`rounded-xl py-2 text-xs font-bold border transition ${
                    selectedRole === "animateur"
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  Animateur
                </button>
              </div>

              <input
                type="password"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Code d'accès (démo : admin ou animateur)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />

              {loginError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-orange-500 hover:bg-orange-600 text-white py-2.5 text-sm font-bold transition"
              >
                Se connecter
              </button>
            </form>
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
            >
              ← Retourner sur le site public
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = session.role === "admin";

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: "live", label: "Piloter le direct", icon: <Mic2 className="h-4 w-4" /> },
    { id: "schedule", label: "Programme", icon: <Calendar className="h-4 w-4" /> },
    { id: "replays", label: "Replays YouTube", icon: <Tv className="h-4 w-4" /> },
    { id: "settings", label: "Équipe & Audio", icon: <Settings className="h-4 w-4" />, adminOnly: true },
    { id: "guide", label: "Guide débutant", icon: <BookOpen className="h-4 w-4" /> },
  ];

  const visibleTabs = tabs.filter((t) => !t.adminOnly || isAdmin);

  const liveBadge =
    db.live.mode === "video"
      ? {
          label: "EN DIRECT VIDÉO YOUTUBE",
          cls: "bg-red-100 text-red-700 border-red-200",
          dot: "bg-red-600",
        }
      : db.live.mode === "audio"
      ? {
          label: "EN DIRECT AUDIO",
          cls: "bg-orange-100 text-orange-700 border-orange-200",
          dot: "bg-orange-500",
        }
      : {
          label: "AUTODJ MUSIQUE 24H/24",
          cls: "bg-emerald-100 text-emerald-700 border-emerald-200",
          dot: "bg-emerald-500",
        };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-slate-900 text-orange-400 flex items-center justify-center">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold text-slate-900">
                  {db.settings.stationName} · Admin
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${liveBadge.cls}`}
                >
                  <span className={`h-2 w-2 rounded-full ${liveBadge.dot} animate-pulse`} />
                  {liveBadge.label}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Connecté en tant que <strong className="text-slate-700">{session.displayName}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition"
            >
              Voir le site public
              <ExternalLink className="h-3.5 w-3.5 text-orange-500" />
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-6xl px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-7">
        {activeTab === "live" && (
          <LiveControlPanel
            live={db.live}
            announcement={db.announcement}
            settings={db.settings}
            listenersCount={listenersCount}
            onUpdated={refreshData}
          />
        )}

        {activeTab === "schedule" && (
          <ScheduleManager schedule={db.schedule} onUpdated={refreshData} />
        )}

        {activeTab === "replays" && (
          <ReplaysManager replays={db.replays} onUpdated={refreshData} />
        )}

        {activeTab === "settings" && isAdmin && (
          <SettingsTeamManager
            settings={db.settings}
            team={db.team}
            onUpdated={refreshData}
          />
        )}

        {activeTab === "guide" && <BeginnerGuide />}
      </main>
    </div>
  );
}
