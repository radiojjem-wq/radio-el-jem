"use client";

import React, { useState } from "react";
import { Calendar, Plus, Trash2, Clock, CheckCircle2 } from "lucide-react";
import { ScheduleItem, ShowCategory } from "@/types/radio";
import { DAY_LABELS, ORDERED_DAYS } from "@/lib/schedule";

interface ScheduleManagerProps {
  schedule: ScheduleItem[];
  onUpdated: () => Promise<void>;
}

const CATEGORIES: { value: ShowCategory; color: string }[] = [
  { value: "Musique", color: "#F59E0B" },
  { value: "Talk", color: "#3B82F6" },
  { value: "Live Vidéo", color: "#EF4444" },
  { value: "Culture", color: "#8B5CF6" },
  { value: "Découverte", color: "#10B981" },
];

export function ScheduleManager({ schedule, onUpdated }: ScheduleManagerProps) {
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [title, setTitle] = useState("");
  const [host, setHost] = useState("");
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("20:00");
  const [category, setCategory] = useState<ShowCategory>("Musique");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const dayShows = schedule
    .filter((item) => item.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleAddShow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setMessage(null);

    try {
      const accentColor =
        CATEGORIES.find((c) => c.value === category)?.color ?? "#F59E0B";
      const res = await fetch("/api/admin/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          host: host || "Équipe Radio El Jem",
          day: selectedDay,
          startTime,
          endTime,
          category,
          description,
          accentColor,
        }),
      });

      if (res.ok) {
        setTitle("");
        setHost("");
        setDescription("");
        setMessage("Émission ajoutée à la grille publique !");
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/schedule?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessage("Émission supprimée.");
        await onUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Add Show Form */}
      <form
        onSubmit={(e) => void handleAddShow(e)}
        className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Nouvelle émission
          </span>
          <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
            Ajouter au planning ({DAY_LABELS[selectedDay].full})
          </h2>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Titre de l&apos;émission *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex : L'Heure du Jazz"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jour
            </label>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 bg-white focus:border-orange-500 focus:outline-none"
            >
              {ORDERED_DAYS.map((d) => (
                <option key={d} value={d}>
                  {DAY_LABELS[d].full}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Type d&apos;émission
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ShowCategory)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 bg-white focus:border-orange-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.value}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Début
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fin
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Animateur
          </label>
          <input
            type="text"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            placeholder="Ex : Camille Laurent"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Description courte
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Résumé du thème de l'émission..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          />
        </div>

        {message && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white py-3 text-sm font-bold transition"
        >
          <Plus className="h-4 w-4" />
          Ajouter cette émission
        </button>
      </form>

      {/* Day Schedule List */}
      <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-orange-500" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Grille par jour
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            {schedule.length} émissions au total
          </span>
        </div>

        {/* Day Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {ORDERED_DAYS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDay(d)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                selectedDay === d
                  ? "bg-orange-500 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {DAY_LABELS[d].short}
            </button>
          ))}
        </div>

        {/* Shows for selected day */}
        {dayShows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
            Aucune émission programmée le {DAY_LABELS[selectedDay].full.toLowerCase()}.
            <br />
            Utilisez le formulaire à gauche pour en ajouter une.
          </div>
        ) : (
          <div className="space-y-3">
            {dayShows.map((show) => (
              <div
                key={show.id}
                className="rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-4 hover:border-slate-300 transition"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                      <Clock className="h-3 w-3 text-orange-500" />
                      {show.startTime} – {show.endTime}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: show.accentColor }}
                    >
                      {show.category}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900">{show.title}</p>
                  <p className="text-xs text-slate-500">Avec {show.host}</p>
                  {show.description && (
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {show.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleDelete(show.id)}
                  aria-label={`Supprimer ${show.title}`}
                  className="shrink-0 rounded-xl p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
