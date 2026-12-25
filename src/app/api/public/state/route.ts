import { NextResponse } from "next/server";
import { readDatabase } from "@/lib/db";
import { getNowPlaying } from "@/lib/azuracast";
import { getActiveAndNextShow } from "@/lib/schedule";
import { PublicRadioState } from "@/types/radio";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDatabase();
  const now = new Date();
  const nowPlaying = await getNowPlaying(db);
  const { activeShow, nextShow } = getActiveAndNextShow(db.schedule, now);

  const payload: PublicRadioState = {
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

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
