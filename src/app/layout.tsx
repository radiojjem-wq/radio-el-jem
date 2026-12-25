import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Radio El Jem — Web Radio Live Audio & Vidéo YouTube",
  description:
    "Site public et outil d'administration débutant pour Radio El Jem : lecteur audio persistant, live vidéo YouTube intégré, programme et replays.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-studio-950 text-slate-100 selection:bg-orange-500/30 selection:text-orange-100">
        {children}
      </body>
    </html>
  );
}
