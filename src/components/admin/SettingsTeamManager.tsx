"use client";

import React, { useState } from "react";
import { Settings, Radio, Users, Plus, Trash2, CheckCircle2, Server } from "lucide-react";
import { RadioSettings, TeamMember } from "@/types/radio";

interface SettingsTeamManagerProps {
  settings: RadioSettings;
  team: TeamMember[];
  onUpdated: () => Promise<void>;
}

export function SettingsTeamManager({ settings, team, onUpdated }: SettingsTeamManagerProps) {
  const [stationName, setStationName] = useState(settings.stationName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [demoMode, setDemoMode] = useState(settings.demoMode);
  const [streamUrl, setStreamUrl] = useState(settings.streamUrl);
  const [azuracastApiUrl, setAzuracastApiUrl] = useState(settings.azuracastApiUrl);
  const [azuracastPublicUrl, setAzuracastPublicUrl] = useState(settings.azuracastPublicUrl);

  // Team form
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("");
  const [memberShow, setMemberShow] = useState("");
  const [memberBio, setMemberBio] = useState("");

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stationName,
          tagline,
          contactEmail,
          demoMode,
          streamUrl,
          azuracastApiUrl,
          azuracastPublicUrl,
        }),
      });
      if (res.ok) {
        setSavedMsg("Réglages enregistrés et appliqués au site public !");
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: memberName,
          role: memberRole || "Animateur",
          showName: memberShow || "Émission Libre",
          bio: memberBio,
        }),
      });
      if (res.ok) {
        setMemberName("");
        setMemberRole("");
        setMemberShow("");
        setMemberBio("");
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMember = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/team?id=${encodeURIComponent(id)}`, {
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
      {/* Radio Identity & AzuraCast Connection */}
      <form
        onSubmit={(e) => void handleSaveSettings(e)}
        className="lg:col-span-7 space-y-6"
      >
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Settings className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Identité de votre web radio
              </h2>
              <p className="text-xs text-slate-500">
                Personnalisez le nom et le slogan affichés sur le site public.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nom de la radio
              </label>
              <input
                type="text"
                value={stationName}
                onChange={(e) => setStationName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email de contact
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Slogan
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        {/* AzuraCast / Icecast Audio Connection */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Server className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Connexion Audio (Mode Démo ou AzuraCast)
              </h2>
              <p className="text-xs text-slate-500">
                Commencez en mode démo sans serveur, puis connectez votre serveur AzuraCast quand vous êtes prêt.
              </p>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDemoMode(true)}
              className={`text-left rounded-2xl p-4 border-2 transition ${
                demoMode
                  ? "border-emerald-500 bg-emerald-50/70"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Radio className="h-4 w-4 text-emerald-600" />
                <span className="font-bold text-sm text-slate-900">Mode Démo intégré</span>
              </div>
              <p className="text-xs text-slate-600">
                Aucun serveur requis : lecteur audio de test + playlist simulée prêts immédiatement.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDemoMode(false)}
              className={`text-left rounded-2xl p-4 border-2 transition ${
                !demoMode
                  ? "border-blue-500 bg-blue-50/70"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Server className="h-4 w-4 text-blue-600" />
                <span className="font-bold text-sm text-slate-900">Serveur AzuraCast / Icecast</span>
              </div>
              <p className="text-xs text-slate-600">
                Diffuse votre vrai flux audio 24h/24 et récupère les titres en temps réel.
              </p>
            </button>
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                URL du flux audio (MP3 / AAC)
              </label>
              <input
                type="url"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                placeholder="https://radio.votre-domaine.tn/listen/radio-el-jem/radio.mp3"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                URL API « Now Playing » AzuraCast (optionnel)
              </label>
              <input
                type="url"
                value={azuracastApiUrl}
                onChange={(e) => setAzuracastApiUrl(e.target.value)}
                placeholder="https://radio.votre-domaine.tn/api/nowplaying/radio-el-jem"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Permet d&apos;afficher automatiquement l&apos;artiste, le titre en cours et le nombre d&apos;auditeurs réels.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lien WebDJ AzuraCast pour vos animateurs (optionnel)
              </label>
              <input
                type="url"
                value={azuracastPublicUrl}
                onChange={(e) => setAzuracastPublicUrl(e.target.value)}
                placeholder="https://radio.votre-domaine.tn/public/radio-el-jem/webdj"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {savedMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              {savedMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white px-6 py-3 text-sm font-bold transition"
          >
            Enregistrer les réglages
          </button>
        </div>
      </form>

      {/* Team Manager */}
      <div className="lg:col-span-5 space-y-6">
        <form
          onSubmit={(e) => void handleAddMember(e)}
          className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-orange-500" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Ajouter un animateur
            </h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nom *</label>
            <input
              type="text"
              required
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Ex : Sophie Martin"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rôle</label>
              <input
                type="text"
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value)}
                placeholder="Animatrice"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Émission</label>
              <input
                type="text"
                value={memberShow}
                onChange={(e) => setMemberShow(e.target.value)}
                placeholder="Pop & Découvertes"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mini bio</label>
            <textarea
              rows={2}
              value={memberBio}
              onChange={(e) => setMemberBio(e.target.value)}
              placeholder="Quelques mots pour présenter l'animateur..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white py-2.5 text-sm font-bold transition"
          >
            <Plus className="h-4 w-4" />
            Ajouter à l&apos;équipe
          </button>
        </form>

        {/* Existing team list */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
            Équipe actuelle ({team.length})
          </h3>
          {team.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="h-10 w-10 shrink-0 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: m.avatarColor }}
                >
                  {m.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{m.name}</p>
                  <p className="text-xs text-slate-500 truncate">{m.role}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleDeleteMember(m.id)}
                aria-label={`Retirer ${m.name}`}
                className="rounded-xl p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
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
