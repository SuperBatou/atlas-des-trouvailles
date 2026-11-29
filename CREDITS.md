# Crédits

## Icônes — game-icons.net (CC BY 3.0)

Icônes vectorielles utilisées dans l'interface (`app/src/lib/Icon.svelte`), téléchargées
depuis [game-icons.net](https://game-icons.net) le 2026-11-28. Licence : Creative Commons
Attribution 3.0 — réutilisation libre avec attribution.

> Icons made by Delapouite, Lorc, Caro Asercion. Available on https://game-icons.net

| Icône (nom interne) | Fichier source | Auteur |
|---|---|---|
| leaf | oak-leaf.svg | Delapouite |
| feather | feather.svg | Lorc |
| bug | ladybug.svg | Delapouite |
| search | magnifying-glass.svg | Lorc |
| map | treasure-map.svg | Lorc |
| compass | compass.svg | Lorc |
| binoculars | binoculars.svg | Delapouite |
| backpack | backpack.svg | Delapouite |
| book | open-book.svg | Lorc |
| gear | gears.svg | Lorc |
| lock | padlock.svg | Lorc |
| coin | two-coins.svg | Delapouite |
| basket | basket.svg | Delapouite |
| folder | open-folder.svg | Delapouite |
| box | mason-jar.svg | Caro Asercion |
| herbier | notebook.svg | Delapouite |

Fichiers sources conservés dans `app/src/assets/icons/` pour traçabilité. Les chemins SVG
sont intégrés directement dans `Icon.svelte` (recolorés via `currentColor`).

Auteurs : [Delapouite](https://delapouite.com), [Lorc](https://lorcblog.blogspot.com), Caro Asercion.

## Illustrations naturalistes — Wikimedia Commons (fabrique d'illustrations P0)

Importées via `scripts/assets/import-commons.mjs` (voir `ASSET_PIPELINE.md`). Provenance
complète (artiste, œuvre, année, licence, lien) dans `data/assets/credits.json` ; liste
des espèces illustrées dans `data/assets/manifest.json`. Affichées dans le jeu sur la
carte de collection (médaillon) et la fiche encyclopédique (lien « Source et
illustration »).

| Espèce | Catégorie | Artiste | Œuvre | Licence | Source |
|---|---|---|---|---|---|
| Chêne pédonculé (*Quercus robur*) | feuille | Edward Step | *Wayside and woodland blossoms* (pl. 143), 1895, via Biodiversity Heritage Library | Domaine public | [Commons](https://commons.wikimedia.org/wiki/File:WWB-0293-143-Quercus_robur-crop.png) |
| Coccinelle à 7 points (*Coccinella septempunctata*) | insecte | Georgiy Jacobson | *Beetles Russia and Western Europe*, planche 24 (extrait) | Domaine public | [Commons](https://commons.wikimedia.org/wiki/File:Coccinella_septempunctata_Jacobson.png) |
| Merle noir (*Turdus merula*) | plume | Stephan Schubert | Photographie de plumes (alula) d'un merle mâle, 2007 | Domaine public (auteur) | [Commons](https://commons.wikimedia.org/wiki/File:Alula_Amsel_M.jpg) |

### Manques assumés (P0)

Les 8 autres espèces du jeu (hêtre, mésange bleue, grue cendrée, paon-du-jour, petit
paon de nuit, pic noir, flambé) n'ont pas encore d'illustration validée : la carte
affiche l'icône de catégorie neutre en attendant, conformément à `ASSET_PIPELINE.md`
§9.C (jamais d'image inventée ou mal identifiée). Cas notable testé explicitement : une
recherche de plume isolée pour la grue cendrée n'a trouvé aucun résultat légitime
(seulement des planches de l'oiseau entier) — laissée sans illustration plutôt que de
recadrer un oiseau entier en « plume », comme l'exige la spécification.

Textures UI (parchemin/bois) et illustrations de scène (recherche manuelle) restent
hors périmètre de cette tranche P0.
