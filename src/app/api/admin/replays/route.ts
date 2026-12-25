import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateDatabase } from "@/lib/db";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { ReplayItem } from "@/types/radio";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Authentification requise." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<ReplayItem>;
    const title = (body.title ?? "").trim();
    const youtubeUrl = (body.youtubeUrl ?? "").trim();
    const videoId = extractYouTubeVideoId(youtubeUrl);

    if (!title) {
      return NextResponse.json({ error: "Le titre du replay est obligatoire." }, { status: 400 });
    }
    if (!videoId) {
      return NextResponse.json(
        { error: "Lien YouTube invalide. Collez une adresse YouTube valide (watch, live ou youtu.be)." },
        { status: 400 }
      );
    }

    const newItem: ReplayItem = {
      id: `rep-${Date.now()}`,
      title,
      host: (body.host ?? "Équipe Radio El Jem").trim() || "Équipe Radio El Jem",
      youtubeUrl,
      youtubeVideoId: videoId,
      duration: (body.duration ?? "45 min").trim() || "45 min",
      date: (body.date ?? "Récent").trim() || "Récent",
      category: (body.category ?? "Live Vidéo").trim() || "Live Vidéo",
      description: (body.description ?? "").trim(),
    };

    const updated = updateDatabase((db) => {
      db.replays.unshift(newItem);
      return db;
    });

    return NextResponse.json({ ok: true, item: newItem, replays: updated.replays });
  } catch {
    return NextResponse.json({ error: "Impossible d'ajouter le replay." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Authentification requise." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });

  const updated = updateDatabase((db) => {
    db.replays = db.replays.filter((r) => r.id !== id);
    return db;
  });

  return NextResponse.json({ ok: true, replays: updated.replays });
}
