# Radio El Jem — Web Radio (Site Public + Studio Admin)

Application web complète pour **Radio El Jem**, pensée pour une **prise en main très facile par des débutants** :
- **Site Public (`/`)** : lecteur audio persistant en bas d'écran, lecteur vidéo YouTube intégré avec bascule anti-écho automatique, affichage *En ce moment* (compatible AzuraCast), grille des programmes, replays YouTube et équipe.
- **Outil Admin (`/admin`)** : console claire en mode clair avec 3 boutons de mode (`Automatique AutoDJ`, `Live Audio`, `Live Vidéo YouTube`), extraction automatique de n'importe quel lien YouTube, gestion du planning, publication de replays en 1 clic, réglages AzuraCast et fiches mémo intégrées pour débutants.

## Démarrer en local

```bash
npm install
npm run dev
```

Ouvrez ensuite :
- Site public : `http://localhost:3000`
- Outil Admin : `http://localhost:3000/admin` (accès rapide en 1 clic ou codes démo `admin` / `animateur`)

## Connecter un vrai serveur AzuraCast (quand vous êtes prêt)

1. Connectez-vous à `/admin` en tant qu'**Administrateur Studio**.
2. Ouvrez l'onglet **Équipe & Audio**.
3. Basculez de **Mode Démo intégré** vers **Serveur AzuraCast / Icecast**.
4. Renseignez :
   - **URL du flux audio** (ex : `https://radio.votre-domaine.tn/listen/radio-el-jem/radio.mp3`)
   - **URL API Now Playing** (ex : `https://radio.votre-domaine.tn/api/nowplaying/radio-el-jem`)
   - **Lien WebDJ** pour vos animateurs (optionnel)
5. Cliquez sur **Enregistrer les réglages**.

## Déployer sur Vercel / VPS

1. Poussez ce dépôt sur GitHub : `https://github.com/radiojjem-wq/radio-el-jem`
2. Connectez le dépôt sur [Vercel](https://vercel.com) (ou un VPS Node.js) : le build se lance automatiquement avec `npm run build`.
3. Pour conserver les modifications de l'admin en production sur Vercel, connectez une base **Supabase** gratuite à l'aide du schéma fourni dans `docs/schema.sql`.
