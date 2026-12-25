import { cookies } from "next/headers";
import { AuthSession, UserRole } from "@/types/radio";

const COOKIE_NAME = "radio_el_jem_session";

export async function getSession(): Promise<AuthSession | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  if (raw === "admin") {
    return { role: "admin", displayName: "Administrateur Studio" };
  }
  if (raw === "animateur") {
    return { role: "animateur", displayName: "Animateur Antenne" };
  }
  return null;
}

export async function createSession(role: UserRole): Promise<AuthSession> {
  const store = await cookies();
  store.set(COOKIE_NAME, role, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return {
    role,
    displayName: role === "admin" ? "Administrateur Studio" : "Animateur Antenne",
  };
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
