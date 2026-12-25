import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateDatabase } from "@/lib/db";
import { RadioSettings } from "@/types/radio";

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Réservé aux administrateurs." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as Partial<RadioSettings>;
    const updated = updateDatabase((db) => {
      db.settings = {
        stationName: body.stationName?.trim() || db.settings.stationName,
        tagline: body.tagline?.trim() ?? db.settings.tagline,
        contactEmail: body.contactEmail?.trim() ?? db.settings.contactEmail,
        demoMode: body.demoMode ?? db.settings.demoMode,
        streamUrl: body.streamUrl?.trim() ?? db.settings.streamUrl,
        azuracastApiUrl: body.azuracastApiUrl?.trim() ?? db.settings.azuracastApiUrl,
        azuracastPublicUrl: body.azuracastPublicUrl?.trim() ?? db.settings.azuracastPublicUrl,
      };
      return db;
    });

    return NextResponse.json({ ok: true, settings: updated.settings });
  } catch {
    return NextResponse.json({ error: "Impossible d'enregistrer les réglages." }, { status: 400 });
  }
}
