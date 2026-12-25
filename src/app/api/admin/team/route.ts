import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateDatabase } from "@/lib/db";
import { TeamMember } from "@/types/radio";

const PALETTE = ["#F59E0B", "#3B82F6", "#8B5CF6", "#10B981", "#EC4899", "#F97316"];

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Réservé aux administrateurs." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as Partial<TeamMember>;
    const name = (body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Le nom est obligatoire." }, { status: 400 });

    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      name,
      role: (body.role ?? "Animateur").trim() || "Animateur",
      showName: (body.showName ?? "Émission Libre").trim() || "Émission Libre",
      bio: (body.bio ?? "").trim(),
      avatarColor: body.avatarColor || PALETTE[Math.floor(Math.random() * PALETTE.length)],
      initials: makeInitials(name),
    };

    const updated = updateDatabase((db) => {
      db.team.push(member);
      return db;
    });

    return NextResponse.json({ ok: true, member, team: updated.team });
  } catch {
    return NextResponse.json({ error: "Erreur lors de l'ajout du membre." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Réservé aux administrateurs." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });

  const updated = updateDatabase((db) => {
    db.team = db.team.filter((m) => m.id !== id);
    return db;
  });

  return NextResponse.json({ ok: true, team: updated.team });
}
