"use client";

import React from "react";
import { Mic2, Tv, CheckSquare, Sparkles, ShieldCheck } from "lucide-react";

export function BeginnerGuide() {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-orange-500 to-amber-500 text-white p-6 sm:p-8 shadow-lg">
        <div className="flex items-center gap-2 text-orange-100 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="h-4 w-4" />
          Mémo intégré pour les débutants
        </div>
        <h2 className="font-display text-2xl font-bold">
          Lancer une émission sans stress en 5 minutes
        </h2>
        <p className="text-sm text-orange-50 mt-2 max-w-2xl leading-relaxed">
          Pas besoin d&apos;être technicien pour animer la radio. Suivez simplement l&apos;une des deux fiches ci-dessous selon que votre émission est en <strong>Audio seul</strong> ou en <strong>Vidéo sur YouTube</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fiche 1 : Live Audio */}
        <article className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-11 w-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Mic2 className="h-5 w-5" />
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Fiche 1
              </span>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Lancer un Live Audio
              </h3>
            </div>
          </div>

          <ol className="space-y-3 text-sm text-slate-700">
            <li className="flex gap-3">
              <span className="h-6 w-6 shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                Préparez votre micro (casque recommandé pour éviter tout sifflement) et vérifiez le niveau sonore.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="h-6 w-6 shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Dans l&apos;onglet <strong>Piloter le direct</strong>, choisissez <strong>Live Audio</strong>, inscrivez le titre de l&apos;émission et cliquez sur <em>Mettre à jour le site public</em>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="h-6 w-6 shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                Connectez-vous au micro navigateur (<strong>WebDJ AzuraCast</strong>) ou à votre logiciel (BUTT / Mixxx) et lancez votre playlist. À la fin, cliquez sur <strong>Terminer le direct</strong>.
              </span>
            </li>
          </ol>
        </article>

        {/* Fiche 2 : Live Vidéo YouTube */}
        <article className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-11 w-11 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
              <Tv className="h-5 w-5" />
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-600">
                Fiche 2
              </span>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Lancer un Live Vidéo YouTube
              </h3>
            </div>
          </div>

          <ol className="space-y-3 text-sm text-slate-700">
            <li className="flex gap-3">
              <span className="h-6 w-6 shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <span>
                Ouvrez <strong>YouTube Studio</strong> (bouton <em>Créer → Passer au direct</em>) ou <strong>StreamYard / OBS</strong> avec votre webcam.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="h-6 w-6 shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <span>
                Copiez le lien de votre direct YouTube depuis la barre d&apos;adresse (ou le bouton <em>Partager</em>).
              </span>
            </li>
            <li className="flex gap-3">
              <span className="h-6 w-6 shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <span>
                Dans <strong>Piloter le direct</strong>, choisissez <strong>Live Vidéo YouTube</strong>, collez votre lien et validez : le site bascule automatiquement en vidéo et met l&apos;audio en pause pour éviter l&apos;écho !
              </span>
            </li>
            <li className="flex gap-3">
              <span className="h-6 w-6 shrink-0 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
              <span>
                Une fois le direct fini, YouTube crée automatiquement le replay : collez son lien dans l&apos;onglet <strong>Replays YouTube</strong> pour le garder sur le site.
              </span>
            </li>
          </ol>
        </article>
      </div>

      {/* Checklist */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <CheckSquare className="h-5 w-5 text-emerald-600" />
          <h3 className="font-display text-base font-bold text-slate-900">
            Check-list rapide avant de passer à l&apos;antenne
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-700">
          {[
            "Casque branché et micro testé (pas d'écho)",
            "Connexion stable (câble Ethernet conseillé pour la vidéo)",
            "Titre de l'émission et nom d'animateur à jour dans l'Admin",
            "Musique de secours AutoDJ active pour éviter tout blanc",
          ].map((item, i) => (
            <div
              key={i}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span className="leading-relaxed font-medium">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
