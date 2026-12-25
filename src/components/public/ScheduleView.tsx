"use client";

import React, { useState } from "react";
import { Calendar, Clock, Tv, Mic2, Music } from "lucide-react";
import { ScheduleItem } from "@/types/radio";
import { DAY_LABELS, ORDERED_DAYS } from "@/lib/schedule";

interface ScheduleViewProps {
  schedule: ScheduleItem[];
  activeShowId: string | null;
}

export function ScheduleView({ schedule, activeShowId }: ScheduleViewProps) {
  const today = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState<number>(today);

  const dayShows = schedule
    .filter((item) => item.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-1">
            <Calendar className="h-3.5 w-3.5" />
            Grille hebdomadaire
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Programme de la semaine
          </h2>
        </div>
        <p className="text-sm text-slate-400">
          En dehors des émissions en direct, l&apos;AutoDJ diffuse la sélection musicale 24h/24.
        </p>
      </div>

      {/* Day Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {ORDERED_DAYS.map((day) => {
          const isSelected = day === selectedDay;
          const isToday = day === today;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all border ${
                isSelected
                  ? "bg-orange-500 text-white border-orange-400 shadow-lg shadow-orange-500/20"
                  : "bg-studio-900 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              {DAY_LABELS[day].full}
              {isToday && (
                <span
                  className={`ml-2 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                    isSelected ? "bg-white/20 text-white" : "bg-orange-500/20 text-orange-300"
                  }`}
                >
                  Aujourd&apos;hui
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Shows List */}
      {dayShows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-studio-900/50 p-10 text-center">
          <Music className="h-8 w-8 text-slate-500 mx-auto mb-3" />
          <p className="text-base font-semibold text-white">
            Journée 100 % Sélection Musicale AutoDJ
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Aucune émission programmée ce {DAY_LABELS[selectedDay].full.toLowerCase()}. Vous pouvez en ajouter une depuis l&apos;outil Admin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dayShows.map((show) => {
            const isActive = show.id === activeShowId;
            return (
              <article
                key={show.id}
                className={`rounded-3xl border p-5 transition-all ${
                  isActive
                    ? "border-orange-400/50 bg-gradient-to-br from-orange-500/15 to-studio-900 shadow-lg shadow-orange-500/10"
                    : "border-white/10 bg-studio-900/80 hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1 font-mono text-xs text-amber-300">
                    <Clock className="h-3.5 w-3.5" />
                    {show.startTime} – {show.endTime}
                  </span>

                  <div className="flex items-center gap-2">
                    {isActive && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulseSoft" />
                        En cours
                      </span>
                    )}
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border"
                      style={{
                        backgroundColor: `${show.accentColor}20`,
                        borderColor: `${show.accentColor}45`,
                        color: "#F8FAFC",
                      }}
                    >
                      {show.category === "Live Vidéo" ? (
                        <Tv className="h-3 w-3" />
                      ) : (
                        <Mic2 className="h-3 w-3" />
                      )}
                      {show.category}
                    </span>
                  </div>
                </div>

                <h3 className="font-display text-lg font-bold text-white">{show.title}</h3>
                <p className="text-xs font-medium text-slate-300 mt-0.5">Animé par {show.host}</p>
                {show.description && (
                  <p className="text-sm text-slate-400 mt-3 leading-relaxed">{show.description}</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
