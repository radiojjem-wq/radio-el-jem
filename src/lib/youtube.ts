/**
 * Utilitaire ultra-tolérant pour les débutants :
 * accepte n'importe quel lien YouTube (watch, live, youtu.be, shorts, embed, iframe)
 * ou directement un identifiant vidéo de 11 caractères.
 */
export function extractYouTubeVideoId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Déjà un ID pur de 11 caractères
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Extraction via regex sur les formats courants YouTube et iframes
  const patterns = [
    /(?:youtube\.com\/live\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/watch\?[^#\s]*v=)([a-zA-Z0-9_-]{11})/i,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  // Tentative via URL standard pour les paramètres de requête imbriqués
  try {
    const withProto = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    const vParam = url.searchParams.get("v");
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return vParam;
    }
  } catch {
    // Pas une URL valide
  }

  return null;
}

export function getYouTubeEmbedUrl(
  videoId: string,
  options?: { autoplay?: boolean; origin?: string }
): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
  });
  if (options?.autoplay) {
    params.set("autoplay", "1");
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function getYouTubeChatEmbedUrl(videoId: string, domain: string): string {
  const safeDomain = domain || "localhost";
  const params = new URLSearchParams({
    v: videoId,
    embed_domain: safeDomain,
    dark_theme: "1",
  });
  return `https://www.youtube.com/live_chat?${params.toString()}`;
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
