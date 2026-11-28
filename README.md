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

- `app/` — prototype web (TypeScript + Vite + Svelte 5). Boucle P1 : expédition idle →
  ouverture de sacoche (tirage pondéré) → rangement automatique du premier exemplaire →
  doublons revendables → encyclopédie sourcée → boutique (une amélioration). Recherche
  manuelle : scène à indices (positions aléatoires, leurres sans récompense) pour les 3
  espèces de la Forêt d'Orient. Rangement par glisser-déposer (ou sélection + clic,
  alternative accessible) : une trouvaille non rangée n'entre dans l'encyclopédie
  qu'une fois déposée dans le bon contenant (herbier/classeur/boîte). Carte stylisée
  (Grand Est) avec la Forêt d'Orient jouable et les 2 autres zones en "bientôt".
  Paramètres : export/import de la sauvegarde (JSON) et réinitialisation. Boutique :
  sacoche, jumelles (boost ludique de détection des plumes, sans toucher à la science),
  assistants (expéditions simultanées) et auto-vente débloquable des doublons.
  Identité visuelle : carnet de terrain / cabinet d'histoire naturelle (Fraunces + Nunito
  Sans + Caveat pour les accents manuscrits, palette vert forêt/ambre/terre cuite/papier
  chaud, herbier/classeur/boîte visuellement distincts), responsive mobile→desktop.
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
