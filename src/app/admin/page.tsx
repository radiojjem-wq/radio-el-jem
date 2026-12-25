import React from "react";
import { getSession } from "@/lib/auth";
import { readDatabase } from "@/lib/db";
import { getNowPlaying } from "@/lib/azuracast";
import { AdminApp } from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  const db = session ? readDatabase() : null;
  const nowPlaying = db ? await getNowPlaying(db) : null;

  return (
    <AdminApp
      initialSession={session}
      initialDb={db}
      initialListeners={nowPlaying?.listenersCount ?? 0}
    />
  );
}
