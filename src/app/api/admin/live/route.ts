import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateDatabase } from "@/lib/db";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { LiveMode } from "@/types/radio";

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      mode?: LiveMode;
      showTitle?: string;
      hostName?: string;
      subtitle?: string;
      youtubeUrl?: string;
      showYoutubeChat?: boolean;
      announcementEnabled?: boolean;
      announcementText?: string;
      stopLive?: boolean;
    };

    if (body.mode && !["auto", "audio", "video"].includes(body.mode)) {
      return NextResponse.json({ error: "Mode de diffusion invalide." }, { status: 400 });
    }

    let validationError: string | null = null;

    const updated = updateDatabase((db) => {
      if (body.announcementEnabled !== undefined || body.announcementText !== undefined) {
        db.announcement = {
          enabled: body.announcementEnabled ?? db.announcement.enabled,
          text: body.announcementText ?? db.announcement.text,
        };
      }

      if (body.stopLive) {
        db.live = {
          ...db.live,
          mode: "auto",
          youtubeUrl: "",
          youtubeVideoId: null,
          showYoutubeChat: false,
          startedAt: null,
        };
        return db;
      }

      const nextMode = body.mode ?? db.live.mode;

      if (nextMode === "video") {
        const candidateUrl = (body.youtubeUrl ?? db.live.youtubeUrl ?? "").trim();
        const extractedId = extractYouTubeVideoId(candidateUrl);
        if (!extractedId) {
          validationError =
            "Impossible de reconnaître la vidéo YouTube. Collez un lien complet (ex : https://www.youtube.com/watch?v=... ou https://youtu.be/...).";
          return db;
        }
        db.live = {
          ...db.live,
          mode: "video",
          youtubeUrl: candidateUrl,
          youtubeVideoId: extractedId,
          showYoutubeChat: body.showYoutubeChat ?? db.live.showYoutubeChat,
          showTitle: body.showTitle?.trim() || db.live.showTitle || "Direct Vidéo Studio",
          hostName: body.hostName?.trim() || db.live.hostName || session.displayName,
          subtitle: body.subtitle?.trim() ?? db.live.subtitle,
          startedAt: db.live.mode === "video" && db.live.startedAt ? db.live.startedAt : new Date().toISOString(),
        };
      } else if (nextMode === "audio") {
        db.live = {
          ...db.live,
          mode: "audio",
          showTitle: body.showTitle?.trim() || db.live.showTitle || "Émission en direct",
          hostName: body.hostName?.trim() || db.live.hostName || session.displayName,
          subtitle: body.subtitle?.trim() ?? db.live.subtitle,
          startedAt: db.live.mode === "audio" && db.live.startedAt ? db.live.startedAt : new Date().toISOString(),
        };
      } else {
        db.live = {
          ...db.live,
          mode: "auto",
          showTitle: body.showTitle?.trim() || db.live.showTitle || "La Sélection Radio El Jem",
          hostName: body.hostName?.trim() || db.live.hostName || "Programmation AutoDJ",
          subtitle: body.subtitle?.trim() ?? db.live.subtitle,
          youtubeUrl: body.youtubeUrl !== undefined ? body.youtubeUrl.trim() : db.live.youtubeUrl,
          youtubeVideoId:
            body.youtubeUrl !== undefined
              ? extractYouTubeVideoId(body.youtubeUrl)
              : db.live.youtubeVideoId,
          showYoutubeChat: false,
          startedAt: null,
        };
      }

      return db;
    });

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    return NextResponse.json({ ok: true, live: updated.live, announcement: updated.announcement });
  } catch {
    return NextResponse.json({ error: "Erreur lors de la mise à jour du direct." }, { status: 400 });
  }
}
