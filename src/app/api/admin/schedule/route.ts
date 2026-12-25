import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateDatabase } from "@/lib/db";
import { ScheduleItem, ShowCategory } from "@/types/radio";

const VALID_CATEGORIES: ShowCategory[] = ["Musique", "Talk", "Live Vidéo", "Culture", "Découverte"];

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Authentification requise." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<ScheduleItem>;
    const title = (body.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ error: "Le titre de l'émission est obligatoire." }, { status: 400 });
    }

    const newItem: ScheduleItem = {
      id: `sch-${Date.now()}`,
      title,
      host: (body.host ?? "Animateur").trim() || "Animateur",
      day: typeof body.day === "number" ? Math.min(6, Math.max(0, body.day)) : 1,
      startTime: (body.startTime ?? "10:00").trim(),
      endTime: (body.endTime ?? "12:00").trim(),
      category: VALID_CATEGORIES.includes(body.category as ShowCategory)
        ? (body.category as ShowCategory)
        : "Musique",
      description: (body.description ?? "").trim(),
      accentColor: (body.accentColor ?? "#F59E0B").trim(),
    };

    const updated = updateDatabase((db) => {
      db.schedule.push(newItem);
      return db;
    });

    return NextResponse.json({ ok: true, item: newItem, schedule: updated.schedule });
  } catch {
    return NextResponse.json({ error: "Données d'émission invalides." }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Authentification requise." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<ScheduleItem>;
    if (!body.id) {
      return NextResponse.json({ error: "Identifiant d'émission manquant." }, { status: 400 });
    }

    let updatedItem: ScheduleItem | null = null;
    const updated = updateDatabase((db) => {
      db.schedule = db.schedule.map((item) => {
        if (item.id !== body.id) return item;
        updatedItem = {
          ...item,
          title: body.title?.trim() || item.title,
          host: body.host?.trim() || item.host,
          day: typeof body.day === "number" ? Math.min(6, Math.max(0, body.day)) : item.day,
          startTime: body.startTime?.trim() || item.startTime,
          endTime: body.endTime?.trim() || item.endTime,
          category: VALID_CATEGORIES.includes(body.category as ShowCategory)
            ? (body.category as ShowCategory)
            : item.category,
          description: body.description !== undefined ? body.description.trim() : item.description,
          accentColor: body.accentColor?.trim() || item.accentColor,
        };
        return updatedItem;
      });
      return db;
    });

    if (!updatedItem) {
      return NextResponse.json({ error: "Émission introuvable." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, item: updatedItem, schedule: updated.schedule });
  } catch {
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Authentification requise." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });

  const updated = updateDatabase((db) => {
    db.schedule = db.schedule.filter((item) => item.id !== id);
    return db;
  });

  return NextResponse.json({ ok: true, schedule: updated.schedule });
}
