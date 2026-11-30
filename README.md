# L'Atlas des Trouvailles

Jeu navigateur naturaliste de collection, de rangement et de progression incrémentale.
Projet personnel, en français. Statut : prototype en construction (voir [ROADMAP.md](ROADMAP.md)).

Voir [GAME_DESIGN.md](GAME_DESIGN.md) pour la conception, [CLAUDE.md](CLAUDE.md) pour les
règles de travail avec Claude Code, et [CREDITS.md](CREDITS.md) pour l'attribution des
assets tiers (icônes).

## Zones pilotes (MVP)

Montagne de Reims, Forêt d'Orient, Vosges du Nord (Grand Est). Périmètres non encore
vérifiés. Seule la Forêt d'Orient a des espèces réellement sourcées pour l'instant (voir
[data/AUDIT_SOURCES.md](data/AUDIT_SOURCES.md)) ; c'est la seule zone jouable dans le
prototype P1.

## Structure du dépôt

- `app/` — prototype web (TypeScript + Vite + Svelte 5). Page d'accueil illustrée →
  carte réelle (Leaflet/OpenStreetMap, zoom/pan) → zone avec les trouvailles possibles
  affichées en cartes à collectionner (grisées tant que non découvertes, comptage X/N
  connu) → expédition idle → ouverture de sacoche façon booster (révélation séquentielle,
  triée du plus commun au plus rare) → rangement par glisser-déposer (ou sélection + clic,
  alternative accessible) → encyclopédie (recto/verso sur chaque carte) → boutique
  (sacoche, jumelles, assistants, auto-vente des doublons). Recherche manuelle : scène à
  indices (positions aléatoires, leurres sans récompense) pour les 3 espèces de la Forêt
  d'Orient. Identité visuelle : carnet de terrain / cabinet d'histoire naturelle (Fraunces
  + Nunito Sans + Caveat, palette vert forêt/ambre/terre cuite/papier chaud, icônes
  game-icons.net, herbier/classeur/boîte visuellement distincts), responsive mobile→desktop.
- `data/real/` — données naturalistes validées et sourcées (3 espèces, Forêt d'Orient).
- `data/fixtures/` — données de démonstration explicitement marquées `estDemo: true`,
  utilisées uniquement pour prototyper l'UI. Jamais utilisées comme données scientifiques.
- `data/schema/types.ts` — modèle de données partagé (Source, Zone, Habitat, Taxon,
  OccurrenceEstimate, EncounterWeight, CollectibleType).
- `data/AUDIT_SOURCES.md` — audit des sources naturalistes (accès, licences, limites).
- `scripts/validate-data.mjs` — valide la séparation real/fixtures, la provenance des
  données réelles et l'intégrité référentielle.

## Lancement

Double-clique sur [lancer-le-jeu.bat](lancer-le-jeu.bat) à la racine : installe les
dépendances si besoin, lance le serveur de dev et ouvre le jeu dans le navigateur.

Ou en ligne de commande :

```powershell
cd app
npm install
npm run dev
```

## Comptes (Supabase)

Les joueurs se connectent avec un pseudo + mot de passe et retrouvent leur progression
sur n'importe quel appareil. Hébergement statique (GitHub Pages) oblige, l'auth et la
sauvegarde cloud passent par [Supabase](https://supabase.com) (offre gratuite, pas de
serveur à maintenir). Sans configuration, le jeu reste jouable sans compte (sauvegarde
locale au navigateur, comme avant) : c'est optionnel.

Pour l'activer :

1. Crée un projet sur [supabase.com](https://supabase.com) (gratuit).
2. Dans l'éditeur SQL du projet, exécute [supabase/schema.sql](supabase/schema.sql).
3. Dans *Authentication > Providers > Email*, désactive **Confirm email** (le jeu
   utilise un pseudo, pas une vraie adresse : aucun email de confirmation ne peut
   jamais être reçu).
4. Dans *Project Settings > API*, récupère l'URL du projet et la clé `anon public`.
5. En local : copie `app/.env.example` en `app/.env.local` et renseigne ces deux
   valeurs. En déploiement GitHub Pages : ajoute-les comme secrets du dépôt
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) dans Settings > Secrets and
   variables > Actions — le workflow les injecte déjà au build.

La clé `anon` est publique par conception (protégée par les policies RLS de
`schema.sql`, qui limitent chaque joueur à sa propre ligne) : l'exposer côté client
est le fonctionnement normal de Supabase, pas une fuite de secret.

Tests de l'app (logique d'économie : tirage pondéré, prix, coûts) :

```powershell
cd app
npm test
```

Validation des données naturalistes (depuis la racine du dépôt) :

```powershell
npm run data:validate
npm run data:test
```
