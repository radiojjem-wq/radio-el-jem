import React from "react";
import { readDatabase } from "@/lib/db";
import { getNowPlaying } from "@/lib/azuracast";
import { getActiveAndNextShow } from "@/lib/schedule";
import { PublicRadioState } from "@/types/radio";
import { PublicRadioApp } from "@/components/public/PublicRadioApp";

export const dynamic = "force-dynamic";

export default async function PublicHomePage() {
  const db = readDatabase();
  const now = new Date();
  const nowPlaying = await getNowPlaying(db);
  const { activeShow, nextShow } = getActiveAndNextShow(db.schedule, now);

  const initialState: PublicRadioState = {
    live: db.live,
    announcement: db.announcement,
    settings: {
      stationName: db.settings.stationName,
      tagline: db.settings.tagline,
      contactEmail: db.settings.contactEmail,
      demoMode: db.settings.demoMode,
    },
    nowPlaying,
    activeShow,
    nextShow,
    schedule: db.schedule,
    replays: db.replays,
    team: db.team,
    serverTime: now.toISOString(),
  };

  return <PublicRadioApp initialState={initialState} />;
}
