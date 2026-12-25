import { NextResponse } from "next/server";
import { createSession, destroySession, getSession } from "@/lib/auth";
import { UserRole } from "@/types/radio";

export async function GET() {
  const session = await getSession();
  return NextResponse.json({ session });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { role?: UserRole; accessCode?: string };
    const role: UserRole = body.role === "animateur" ? "animateur" : "admin";
    const code = (body.accessCode ?? "").trim().toLowerCase();

    // Prototype débutant : accepte soit les boutons de démo rapide, soit les codes simples
    if (body.accessCode !== undefined && code !== "") {
      const valid =
        (role === "admin" && (code === "admin" || code === "studio2026")) ||
        (role === "animateur" && (code === "animateur" || code === "micro2026" || code === "admin"));
      if (!valid) {
        return NextResponse.json(
          { error: "Code d'accès incorrect. Essayez « admin » ou « animateur »." },
          { status: 401 }
        );
      }
    }

    const session = await createSession(role);
    return NextResponse.json({ session });
  } catch {
    return NextResponse.json({ error: "Requête de connexion invalide." }, { status: 400 });
  }
}

export async function DELETE() {
  await destroySession();
  return NextResponse.json({ ok: true });
}
