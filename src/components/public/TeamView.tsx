"use client";

import React from "react";
import { Users, Mail, Mic } from "lucide-react";
import { TeamMember } from "@/types/radio";

interface TeamViewProps {
  stationName: string;
  contactEmail: string;
  team: TeamMember[];
}

export function TeamView({ stationName, contactEmail, team }: TeamViewProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400 mb-1">
            <Users className="h-3.5 w-3.5" />
            L&apos;équipe d&apos;antenne
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Les voix de {stationName}
          </h2>
        </div>
        {contactEmail && (
          <a
            href={`mailto:${contactEmail}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition self-start sm:self-auto"
          >
            <Mail className="h-4 w-4 text-orange-400" />
            {contactEmail}
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {team.map((member) => (
          <article
            key={member.id}
            className="rounded-3xl border border-white/10 bg-studio-900/80 p-6 flex items-start gap-4"
          >
            <div
              className="h-14 w-14 shrink-0 rounded-2xl flex items-center justify-center font-display text-lg font-bold text-white shadow-lg"
              style={{ backgroundColor: member.avatarColor }}
            >
              {member.initials}
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-white">{member.name}</h3>
              <p className="text-xs font-medium text-orange-300">{member.role}</p>
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-400 mt-1.5">
                <Mic className="h-3.5 w-3.5 text-slate-500" />
                Émission : <strong className="text-slate-200">{member.showName}</strong>
              </p>
              {member.bio && (
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">{member.bio}</p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
