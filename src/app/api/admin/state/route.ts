import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readDatabase } from "@/lib/db";
import { getNowPlaying } from "@/lib/azuracast";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  const db = readDatabase();
  const nowPlaying = await getNowPlaying(db);

  return NextResponse.json(
    {
      session,
      db,
      nowPlaying,
    },
    {
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
