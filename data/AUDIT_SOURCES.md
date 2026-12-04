# Audit des sources — P0

Dernière mise à jour : 2026-11-30 (ajout des 6 zones candidates restantes). Résume
l'accès, la licence et les limites de chaque source candidate listée dans
[GAME_DESIGN.md](../GAME_DESIGN.md) §7. À revérifier périodiquement (sites et API
évoluent).

## Sources nationales

| Source | Accès | Licence | Limites connues |
|---|---|---|---|
| **TAXREF** (MNHN) | Pas d'API publique actuelle confirmée ; téléchargements et fiches espèce sur inpn.mnhn.fr (`/espece/cd_nom/{id}`). D'anciens web services (2016) existaient, non reconfirmés. | Non vérifiée pour l'API ; fiches INPN généralement en Licence Ouverte Etalab. | Le MNHN a signalé une cyberattaque ayant rendu certains services INPN indisponibles ; vérifier la disponibilité avant d'en dépendre. |
| **INPN/OpenObs** | API documentée sur `openobs.mnhn.fr/developer` (biocache, recherche avancée, listes d'espèces). | Données non sensibles : Licence Ouverte Etalab v2.0. Données sensibles : licence spécifique interdisant la redistribution publique, accès sur demande. | Floutage appliqué aux données sensibles ; droits dépendent du producteur de la donnée. |
| **GBIF** | API de téléchargement avec filtres (`LICENSE`, `PUBLISHING_COUNTRY=FR`, etc.), citation par DOI obligatoire. | Licence précisée par occurrence (CC0, CC BY 4.0, CC BY-NC 4.0 mêlées dans un même jeu si non filtré). | Bien filtrer sur la licence voulue ; ne pas supposer CC BY par défaut. |
| **IGN inventaire forestier** | Pas d'API confirmée pour BD Forêt (absente de l'API Carto) ; données brutes via l'outil DataIFN (placettes géolocalisées) ou téléchargements Géoservices/data.gouv. Mémento annuel en PDF. | Non vérifiée précisément ; a priori Licence Ouverte (à confirmer par jeu de données). | Accès programmatique peu clair ; privilégier les téléchargements versionnés plutôt qu'une API. |
| **Oiseaux de France** | Site non audité directement (hors résultats de recherche). | Non vérifiée. | À auditer spécifiquement avant usage ; des données associées (STOC-EPS, CRBPO) existent via INPN/GBIF. |
| **Vigie-Nature** | Pas de licence/API propre confirmée ; les protocoles (ex. STOC-EPS) alimentent OpenObs/GBIF. | Non vérifiée en direct ; probablement Licence Ouverte via INPN. | Programme participatif (MNHN), protocoles standardisés avec effort documenté — bon candidat pour de vraies fréquences une fois les jeux de données localisés. |

## Zone pilote Grand Est : portails locaux

Les trois zones retenues (Montagne de Reims, Forêt d'Orient, Vosges du Nord) ont chacune
un programme d'inventaire, mais avec une maturité très différente pour un usage en jeu :

- **Forêt d'Orient** — [Observatoire de la Biodiversité du Parc](https://biodiversite.pnr-foret-orient.fr/)
  : atlas en ligne avec fiche par espèce (nom scientifique, classification, nombre
  d'observations, communes, première/dernière observation, description sourcée via
  INPN). **177 608 observations, 2 947 espèces, 58 communes** au 2026-11-28. Données
  qualifiées de documents administratifs réutilisables (CRPA art. L321-1 et s.),
  citation de la source et de la date obligatoire ; les textes éditoriaux et photos
  restent protégés. **Meilleure source pour P1** : structure déjà exploitable.
- **Montagne de Reims** — pas d'atlas public interrogeable par espèce ; inventaires
  disponibles via les rapports communaux de l'Atlas de Biodiversité Communale (ABC,
  PDF par commune sur parc-montagnedereims.fr) et les fiches ZNIEFF de l'INPN. Chiffres
  globaux anciens (2019, article Futura) non réutilisables tels quels comme données
  validées.
- **Vosges du Nord** — même logique : rapports ABC par commune (parc-vosges-nord.fr,
  plus de 51 000 données, ~320-360 espèces faune/flore recensées en 2018-2020 sur les
  communes étudiées) et fiches ZNIEFF INPN. Pas d'atlas interrogeable en ligne trouvé.

**Conséquence pour P1** : Forêt d'Orient restait la zone la mieux outillée pour sourcer
rapidement des espèces attestées. Montagne de Reims, puis Vosges du Nord, ont
finalement été ouvertes via GBIF (voir sections suivantes) plutôt que par dépouillement
des PDF ABC/ZNIEFF, plus rapide mais avec la limite méthodologique documentée ci-dessous
(pas de périmètre officiel, pas de répartition par commune).

## Espèces attestées importées (P0/P1, données réelles)

### Forêt d'Orient — Observatoire de la Biodiversité du Parc

Huit espèces, sourcées sur l'Observatoire de la Biodiversité du Parc de la Forêt d'Orient :

| Taxon | Catégorie | Observations | Communes | Période | Fiche |
|---|---|---|---|---|---|
| *Quercus robur* (Chêne pédonculé) | feuille | 212 | 37 | 1996–2026 | [espece/116759](https://biodiversite.pnr-foret-orient.fr/espece/116759) |
| *Fagus sylvatica* (Hêtre des forêts) | feuille | 119 | 17 | 2006–2026 | [espece/97947](https://biodiversite.pnr-foret-orient.fr/espece/97947) |
| *Turdus merula* (Merle noir) | plume | 3399 | 50 | 1996–2026 | [espece/4117](https://biodiversite.pnr-foret-orient.fr/espece/4117) |
| *Cyanistes caeruleus* (Mésange bleue) | plume | 1833 | 46 | 2000–2026 | [espece/534742](https://biodiversite.pnr-foret-orient.fr/espece/534742) |
| *Grus grus* (Grue cendrée) | plume | 877 | 31 | 1991–2026 | [espece/3076](https://biodiversite.pnr-foret-orient.fr/espece/3076) |
| *Coccinella septempunctata* (Coccinelle à 7 points) | insecte | 20 | 10 | 2019–2025 | [espece/11165](https://biodiversite.pnr-foret-orient.fr/espece/11165) |
| *Aglais io* (Paon-du-jour) | insecte | 124 | 25 | 2010–2026 | [espece/608364](https://biodiversite.pnr-foret-orient.fr/espece/608364) |
| *Saturnia pavonia* (Petit Paon de Nuit) | insecte | 2 | 2 | 2021–2022 | [espece/248375](https://biodiversite.pnr-foret-orient.fr/espece/248375) |

### Montagne de Reims — GBIF (geoDistance, à défaut d'atlas interrogeable)

Aucun atlas espèce public interrogeable n'a été trouvé pour cette zone (voir ligne
"Zone pilote Grand Est" ci-dessus). À défaut, trois espèces ont été sourcées via
l'API publique de recherche d'occurrences de GBIF, filtrée par rayon géographique
(`geoDistance=49.072,3.970,15km`, centré sur Pourcy, cœur approximatif du massif ;
**ce rayon n'est pas le périmètre officiel du parc**, à affiner comme indiqué en
"Prochaines étapes"). Comptage obtenu via le champ `count` de la réponse, sans
re-publier de fiche d'occurrence individuelle (licences mixtes par enregistrement) :

| Taxon | Catégorie | Occurrences GBIF | Période | Requête |
|---|---|---|---|---|
| *Fagus sylvatica* (Hêtre des forêts) | feuille | 984 | 1961–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Fagus%20sylvatica&geoDistance=49.072,3.970,15km) |
| *Dryocopus martius* (Pic noir) | plume | 204 | 1978–2024 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Dryocopus%20martius&geoDistance=49.072,3.970,15km) |
| *Iphiclides podalirius* (Flambé) | insecte | 82 | 2010–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Iphiclides%20podalirius&geoDistance=49.072,3.970,15km) |

Le hêtre (*Fagus sylvatica*) est donc un taxon partagé entre les deux zones : une
seule fiche encyclopédique (`CollectibleType`), mais une `OccurrenceEstimate` et un
`EncounterWeight` distincts par zone (rareté différente selon le contexte local).

**Limite méthodologique assumée** : contrairement au portail Forêt d'Orient, GBIF
n'expose pas de répartition par commune à une granularité comparable (son découpage
administratif français le plus fin accessible par facette, `gadm.level3`, correspond
à des arrondissements, pas des communes). Plutôt que d'afficher un chiffre sous le
mauvais nom, `nombreCommunes` est simplement omis pour ces trois entrées
(`indiceSignalement.nombreCommunes` est optionnel dans le schéma depuis cet ajout) ;
seuls `nombreObservations`, `premiereAnnee` et `derniereAnnee` sont renseignés.

Ces comptages sont des **signalements opportunistes** (`indiceSignalement`), pas des
fréquences statistiques : `statut: "non_estime"` dans `data/real/occurrences.json`,
conformément à GAME_DESIGN.md §7 (ne jamais transformer un effectif brut en probabilité
de rencontre). Aucun `codeTaxref` n'est renseigné pour aucune des onze espèces : les
identifiants `/espece/{id}` du portail Forêt d'Orient et les clés GBIF ne sont pas des
codes TAXREF — à faire vérifier/compléter lors d'un audit TAXREF direct.

### Rareté ludique (`EncounterWeight`)

Les 18 espèces (11 + 7 pour Vosges du Nord) ont désormais chacune un `EncounterWeight`
(poids de tirage + `rareteAffichee`), couvrant les six paliers de rareté. Ces poids
restent **provisoires, non calibrés par simulation** (voir notes par entrée dans
`data/real/encounter-weights.json`) ; ils combinent le nombre de signalements réel et
des connaissances écologiques générales documentées (ex. la grue cendrée, très
signalée mais seulement en halte migratoire saisonnière, est classée "rare" plutôt que
par simple rang de comptage). Le merle noir, initialement classé "commun" en P0 malgré
son plus grand nombre de signalements de toute la base, a été corrigé en "très commun"
à cette occasion.

**Limite d'affichage connue (multi-zone)** : une espèce présente dans plusieurs zones
(le hêtre) a plusieurs fiches d'occurrence/poids. Les vues globales (Collection,
Encyclopédie) ne mémorisent pas encore dans quelle zone chaque exemplaire a été trouvé
(`Expedition.zoneId` existe, mais pas sur les objets rangés) : elles affichent donc la
première fiche trouvée dans l'ordre des fichiers JSON (Forêt d'Orient avant Montagne
de Reims), pas nécessairement celle de la zone réellement visitée. Les vues en
contexte de zone (carte → expédition → ouverture de sacoche) affichent, elles,
toujours la bonne fiche. À lever si une espèce partagée devient gênante en jeu.

### Vosges du Nord — GBIF (même méthode que Montagne de Reims)

Comme pour Montagne de Reims, aucun atlas espèce public interrogeable n'a été trouvé
pour cette zone (les rapports ABC par commune, mentionnés plus haut, restent en PDF et
n'ont pas été dépouillés). Sept espèces ont donc été sourcées via l'API publique GBIF,
filtrée par rayon géographique (`geoDistance=48.8606,7.32,15km`, centré sur
La Petite-Pierre, siège administratif du parc ; **ce rayon n'est pas le périmètre
officiel du parc**, même limite méthodologique que pour Montagne de Reims). Comptage
obtenu via le champ `count`, période via la facette `year` (`facet=year&facetLimit=300`
puis `limit=0` pour obtenir une réponse complète sans la liste des enregistrements
individuels, dont la troncature avait faussé une première lecture — requêtes refaites
et relues intégralement le 2026-11-29 avant d'écrire les fichiers de données) :

| Taxon | Catégorie | Occurrences GBIF | Période | Requête |
|---|---|---|---|---|
| *Pinus sylvestris* (Pin sylvestre) | feuille (aiguilles) | 662 | 1950–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Pinus%20sylvestris&geoDistance=48.8606,7.32,15km) |
| *Quercus petraea* (Chêne sessile) | feuille | 1015 | 1975–2025 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Quercus%20petraea&geoDistance=48.8606,7.32,15km) |
| *Dendrocopos major* (Pic épeiche) | plume | 727 | 1978–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Dendrocopos%20major&geoDistance=48.8606,7.32,15km) |
| *Troglodytes troglodytes* (Troglodyte mignon) | plume | 386 | 1978–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Troglodytes%20troglodytes&geoDistance=48.8606,7.32,15km) |
| *Ciconia nigra* (Cigogne noire) | plume | 6 | 2022–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Ciconia%20nigra&geoDistance=48.8606,7.32,15km) |
| *Lucanus cervus* (Lucane cerf-volant) | insecte | 82 | 2005–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Lucanus%20cervus&geoDistance=48.8606,7.32,15km) |
| *Gonepteryx rhamni* (Citron) | insecte | 104 | 1996–2026 | [occurrence/search](https://api.gbif.org/v1/occurrence/search?scientificName=Gonepteryx%20rhamni&geoDistance=48.8606,7.32,15km) |

Même statut `"non_estime"` (signalement opportuniste, jamais une fréquence). Aucune
`nombreCommunes` (même limite GBIF que Montagne de Reims). Espèces exclusives à cette
zone (aucun partage de taxon avec les deux autres zones), ce qui évite la limite
d'affichage multi-zone décrite ci-dessus.

Deux espèces sont légalement protégées, traitées pédagogiquement conformément à
GAME_DESIGN.md §8 (aucune localisation précise diffusée) : la cigogne noire (nicheuse
forestière discrète, art. L411-1 du code de l'environnement et annexe I directive
Oiseaux 2009/147/CE) et le lucane cerf-volant (annexe II directive Habitats
92/43/CEE, lié aux vieux bois morts de feuillus).

**Limites assumées, propres au filtre `scientificName` de GBIF** : il inclut aussi les
synonymes et sous-taxons (ex. *Nannus troglodytes* pour le troglodyte, *Quercus
petraea subsp. petraea* pour le chêne sessile) et tous les statuts d'enregistrement,
pas seulement les observations confirmées (`occurrenceStatus=PRESENT`) — un filtrage
plus strict donnerait des comptages légèrement différents, non testé ici.

## Prochaines étapes d'audit

1. Confirmer l'accès et la licence exacts de TAXREF (API actuelle) et d'Oiseaux de
   France avant de s'y appuyer.
2. Dépouiller les rapports ABC (Vosges du Nord, et en complément de Montagne de Reims)
   pour en extraire des espèces attestées sourcées, comme fait ici pour Forêt d'Orient.
3. Vérifier les périmètres officiels des 3 zones (géométries) auprès des PNR ou de
   l'INPN avant toute carte interactive précise — en particulier remplacer le rayon
   `geoDistance` approximatif de Montagne de Reims par le vrai périmètre du parc.
4. Avant d'ajouter des espèces protégées/sensibles, relire les règles de non-diffusion
   de localisation (art. L124-4 du code de l'environnement, citées par le PNR Forêt
   d'Orient).
5. Calibrer les poids ludiques (`EncounterWeight`) par simulation (P2) plutôt que par
   estimation manuelle documentée dans les `notes`.

## Import 2026-11-30 — les 6 zones candidates restantes de GAME_DESIGN.md §3

À partir de [data/RECHERCHE_ZONES_ESPECES.md](RECHERCHE_ZONES_ESPECES.md) (document de
recherche préparatoire, lui-même non validé), import dans `data/real/` des 6 zones
candidates de GAME_DESIGN.md §3 qui n'avaient encore aucune espèce sourcée : Camargue,
Baie de Somme - Picardie maritime, Brière, Volcans d'Auvergne, Landes de Gascogne et la
forêt de Paimpont (« Brocéliande », qui n'est **pas** un parc officiel — voir note dans
`zones.json`). Les 9 zones réelles du jeu couvrent désormais l'ensemble des candidates
listées dans GAME_DESIGN.md §3.

**Espèces exclues** (ne jamais importer tel quel une présence non reconfirmée) : toute
espèce que le document de recherche signale explicitement « à vérifier avant import » ou
« attribution non confirmée » a été laissée de côté, par exemple l'aulne et le saule de
Brière (genre confirmé seulement, pas l'espèce), les 3 oiseaux de Landes de Gascogne
sourcés uniquement par un site touristique régional (spatule blanche, cigogne blanche,
gorgebleue — déjà couvertes ailleurs par des sources plus solides), et les 3 oiseaux de
Brocéliande dont l'attribution précise au massif restait à reconfirmer sur la fiche INPN
complète (bondrée apivore, pic mar, roitelet à triple bandeau). Les 3 parcs nationaux
d'outre-mer et les 11 parcs nationaux métropolitains couverts par la même recherche n'ont
pas été importés : ils ne font pas partie des zones candidates de GAME_DESIGN.md §3,
leur ajout serait une extension de périmètre à décider séparément.

**Sources** : un `Source` par document cité (pas par espèce) quand plusieurs espèces
partagent la même fiche/URL — par exemple une seule entrée pour le document
d'aménagement ONF de la forêt de Gaël-Paimpont, citée par ses 7 essences. `Zone.sourceId`
pointe vers « Liste des parcs naturels régionaux de France » (Wikipédia FR, consultée
2026-11-30) pour les 5 PNR — aucune URL de site institutionnel propre à chacun de ces 5
parcs n'étant citée dans le document de recherche, inventer cette URL aurait été contraire
à la consigne de CLAUDE.md ; pour Brocéliande (pas un PNR), c'est le document
d'aménagement ONF qui sert de référence de zone.

**Aucun `indiceSignalement`** sur les 53 nouvelles `OccurrenceEstimate` : contrairement
à Forêt d'Orient/Montagne de Reims/Vosges du Nord, ces 6 zones n'ont aucun comptage
d'observations opportunistes exploitable dans le document de recherche (juste des
citations qualitatives, des pourcentages de composition forestière ou, pour 2 espèces de
la réserve de Chaudefour, un effectif de population documenté par l'INPN à l'échelle de
la réserve, pas du parc). Ces éléments qualitatifs sont repris dans les `notes` de
`EncounterWeight` plutôt que forcés dans un champ `indiceSignalement` qui ne correspond
pas à ce type de donnée. Poids ludiques et niveaux de rareté affichée sont donc, plus que
pour les zones précédentes, une interprétation manuelle du texte sourcé — non calibrés
par simulation, à revoir en P2.

**Effets de bord nécessaires** (sans eux, les nouvelles zones restaient invisibles ou
l'équilibrage cassait) :
- `app/src/lib/CarteFrance.svelte` : pins des 6 nouvelles zones (coordonnées du document
  de recherche, source Wikidata P625), titre généralisé en « Carte de France », et
  correction d'un bug de zoom initial (`fitBounds` recalculé après `invalidateSize`,
  invisible avec seulement 3 zones groupées dans le Grand Est, flagrant avec 9 zones
  dispersées dans toute la France) ; `minZoom` abaissé de 6 à 5 pour que les zones les
  plus au nord/sud restent visibles sans défilement.
- `app/src/lib/RechercheManuelle.svelte` : une entrée `ZONE_MICROHABITAT` par nouvelle
  zone (ambiance seulement, pas une donnée scientifique).
- `app/src/lib/economy.ts` : base de `zoneUnlockCost` réduite de 2.5 à 1.7 (voir
  commentaire dans le fichier) — avec 9 zones, l'ancienne base rendait la 9ᵉ zone à
  ~244 000 pièces, hors de portée des gains d'expédition/vente du jeu.
- Aucune illustration pour les 42 nouvelles espèces (la fabrique d'assets n'a traité que
  quelques espèces du lot initial) : elles s'affichent sans image, comme la majorité des
  espèces déjà en jeu avant l'illustration P2 de `ASSET_PIPELINE.md`.

## Import 2026-12-03 — portée des 9 zones à ~10 espèces, correction du déficit d'arbres

Retour utilisateur : trop peu d'espèces dans plusieurs zones (3 zones du Grand Est
très pauvres : 3/7/8) et trop peu d'arbres au point que certaines zones (Brière) n'en
avaient aucun, et que les raretés ludiques y étaient uniformément « rare »/« très rare »
faute d'alternative. Objectif fixé par l'utilisateur : au moins 10 espèces par zone,
avec un arbre de rareté affichée « commun » ou « très commun » disponible dans chacune.

**Méthode** : recherches en arrière-plan (sous-agents), priorité systématique aux
arbres. Deux approches selon les zones :
- Grand Est (Forêt d'Orient, Montagne de Reims, Vosges du Nord) : GBIF
  `occurrence/search?geoDistance=<centre zone>,15km&country=FR`, même méthode que
  l'import P0/P1 initial de ces 3 zones — comptage d'occurrences agrégées publiques
  comme proxy d'abondance locale réelle, jamais une fréquence inventée.
- Les 6 zones candidates (Camargue → Brocéliande) : GBIF en complément, plus une
  vérification croisée de 2 points bloquants avant import (voir ci-dessous).

**16 nouvelles espèces importées, plus 4 espèces déjà en jeu réutilisées dans une
nouvelle zone** (*Quercus robur*, *Fagus sylvatica*, *Numenius arquata*, *Ciconia
ciconia*) — 59 → 75 `Taxon`, 71 → 96 `OccurrenceEstimate` :
- Montagne de Reims (3→10) : *Fraxinus excelsior* (frêne commun, très commun/dominant),
  *Carpinus betulus* (charme), *Quercus robur* (chêne pédonculé), *Betula pendula*
  (bouleau verruqueux) — 4 arbres ; *Sitta europaea* (sittelle torchepot), *Garrulus
  glandarius* (geai des chênes) ; *Vanessa atalanta* (vulcain).
- Vosges du Nord (7→10) : *Fagus sylvatica* (hêtre, très commun/dominant — dépasse le
  chêne sessile déjà importé), *Picea abies* (épicéa commun) ; *Milvus milvus* (milan
  royal, peu commun).
- Forêt d'Orient (8→10) : *Carpinus betulus* (charme) ; *Ardea cinerea* (héron cendré,
  cohérent avec les grands étangs du parc).
- Baie de Somme (10→11) : *Fagus sylvatica* (hêtre, 64 % de la forêt domaniale de
  Crécy-en-Ponthieu selon une fiche de synthèse ONF) — seul arbre de la zone,
  auparavant représentée uniquement par un arbuste dunaire (argousier, « peu commun »).
- Brière (5→10, déficit critique résolu) : *Quercus robur* (chêne pédonculé, commun)
  et *Alnus glutinosa* (aulne glutineux, peu commun — confirme à l'espèce exacte le
  genre déjà repéré via la fiche ZNIEFF 520008763 mais écarté en 2026-11-30 faute
  d'espèce précise) — 2 arbres, zone qui n'en avait aucun ; *Anax imperator* (anax
  empereur) et *Libellula depressa* (libellule déprimée) — 2 insectes, zone qui n'en
  avait aucun non plus ; *Circus aeruginosus* (busard des roseaux, très commun — 405
  occurrences GBIF, le meilleur comptage de toute la zone).
- Landes de Gascogne (4→10) : *Ciconia ciconia* (cigogne blanche, confirmée
  indépendamment par GBIF après avoir été écartée en 2026-11-30 pour source
  touristique seule) ; *Numenius arquata* (courlis cendré, rare — retour documenté
  après les incendies de 2022, 3 individus) ; *Curruca undata* (fauvette pitchou,
  peu commune, même contexte post-incendie) ; *Pernis apivorus* (bondrée apivore) ;
  *Quercus robur* (chêne pédonculé, très commun, 2e arbre aux côtés du pin maritime) ;
  *Anax imperator* (anax empereur, très commun, 2e insecte).
- Brocéliande (9→10) : *Strix aluco* (chouette hulotte).

**Point bloquant vérifié avant import** : la fiche ONF de Crécy-en-Ponthieu (Baie de
Somme) ne suffisait pas seule — son appartenance au Parc naturel régional Baie de
Somme - Picardie maritime n'était affirmée que par une source secondaire (annuaire de
mairies). Vérifié le 2026-12-03 dans le texte consolidé du décret n° 2020-913 du
28/07/2020 (article 1er, modifié par le décret n° 2024-415 du 03/05/2024) via le
miroir AIDA/INERIS : la commune « Crecy-en-Ponthieu » y figure nommément. Sans cette
vérification, l'espèce aurait été laissée de côté (comme pour les cas similaires
ci-dessous).

**Espèces toujours exclues** (recherche menée, aucune source solide trouvée) : un
2e arbre pour la Baie de Somme (*Quercus* sp. à 21 % de la forêt de Crécy, mais
espèce exacte — pédonculé ou sessile — non précisée par la fiche ONF) ; *Platalea
leucorodia* et *Luscinia svecica* pour les Landes de Gascogne (toujours sourcées
seulement par l'office de tourisme régional, confirmation GBIF insuffisante : 2 et 3
occurrences). La Brière reste la seule zone sans arbre confirmé à l'espèce exacte
jusqu'au 2026-12-03 : les pistes ABC (`abc.naturefrance.fr`, site hors ligne au
moment de la recherche) et la fiche ZNIEFF 520008763 complète (erreur serveur) restent
à reprendre dans une passe ultérieure si une meilleure source est souhaitée.

**Rareté ludique** : `rareteAffichee` déduite du rang/volume d'occurrences GBIF dans
chaque zone (ou d'un pourcentage de composition forestière sourcé pour Baie de Somme),
jamais un chiffre de population inventé — même logique que le complément 2026-11-29
(Forêt d'Orient/Montagne de Reims/Vosges du Nord). Chaque zone a désormais au moins un
arbre en rareté « commun » ou « très commun », ce qui n'était pas le cas pour
Montagne de Reims (1 seul arbre avant, déjà très commun en fait — gain en diversité),
Brière (aucun arbre) et Baie de Somme (1 seul arbre, « peu commun » seulement).

**Effet de bord** : aucun changement de code nécessaire cette fois (`content.ts`,
`CarteFrance.svelte`, `illustrations.ts` dérivent déjà tout dynamiquement des données ;
`economy.ts` ne dépend pas du nombre d'espèces par zone). Aucune illustration pour les
19 nouvelles espèces — s'affichent sans image comme la majorité des espèces déjà en jeu.

## Import 2026-12-03 — 8 nouvelles zones : les parcs nationaux métropolitains

Demande utilisateur : « ajouter une dizaine de zones et une centaine d'espèces de
toutes sortes ». Portée choisie et explicitée à l'utilisateur : les 8 parcs nationaux
métropolitains (Cévennes, Calanques, Port-Cros, Parc national de forêts, Vanoise,
Écrins, Mercantour, Pyrénées) — une catégorie complète et naturelle plutôt qu'un
nombre arbitraire — à l'exclusion des 3 parcs nationaux ultramarins (Guadeloupe,
Guyane, La Réunion), laissés pour une décision de portée séparée.

**Méthode** : 5 recherches en arrière-plan indépendantes (une par zone ou groupe de
zones), même méthodologie que les imports précédents — GBIF `occurrence/search`
(`geoDistance=<centre zone>,20km&country=FR`) comme proxy réel et non inventé
d'abondance locale, croisé avec les sites officiels des parcs, l'INPN, la LPO, les
listes UICN et des fiches KBA. Chaque recherche documente aussi les espèces
candidates écartées (voir `data/RECHERCHE_ZONES_ESPECES.md`, sections datées
2026-12-03). 15 taxons déjà en jeu sont réutilisés dans une nouvelle zone (ex. *Fagus
sylvatica*, *Aquila chrysaetos*, *Larix decidua*, *Pinus cembra*...) ; 41 taxons sont
réellement nouveaux. 75 → 116 `Taxon`, 96 → 180 `OccurrenceEstimate`/`EncounterWeight`.

**84 espèces importées, 8 zones portées à 10-12 espèces chacune :**

- **Cévennes** (10) : *Gyps fulvus* (peu commun), *Aquila chrysaetos* (rare),
  *Aegypius monachus* (très rare), *Gypaetus barbatus* (exceptionnel — réintroduction
  suivie), *Turdus torquatus* (commun), *Aegolius funereus* (rare), *Circaetus
  gallicus* (peu commun), *Castanea sativa* (très commun — châtaigneraie
  cévenole), *Arcyptera microptera carpentieri* (rare, endémique locale), *Fagus
  sylvatica* (très commun).
- **Calanques** (10) : *Pinus halepensis* (très commun), *Quercus ilex* (commun),
  *Juniperus oxycedrus* (peu commun), *Hieraaetus fasciatus* (rare — aigle de
  Bonelli), *Garrulus glandarius* (commun), *Saga pedo* (rare, protégée), *Pistacia
  lentiscus* (très commun), *Arbutus unedo* (très commun), *Charaxes jasius*
  (commun), *Monticola solitarius* (rare).
- **Port-Cros** (10) : *Puffinus yelkouan* (commun), *Calonectris diomedea* (peu
  commun), *Falco peregrinus* (peu commun), *Pinus halepensis* (très commun), *Olea
  europaea var. sylvestris* (commun), *Phillyrea angustifolia* (commun), *Erica
  arborea* (commun), *Romulea florentii* (très rare, endémique), *Staphisagria
  requienii* (rare, endémique), *Gryllotalpa septemdecimchromosomica* (très rare,
  endémique — courtilière de Porquerolles).
- **Parc national de forêts** (11) : *Ciconia nigra* (très rare), *Picus canus* (peu
  commun), *Accipiter gentilis* (rare), *Glaucidium passerinum* (rare), *Dryocopus
  martius* (peu commun), *Dendrocoptes medius* (peu commun), *Aegolius funereus*
  (rare), *Euphydryas maturna* (très rare), *Quercus robur* (commun), *Quercus
  petraea* (commun), *Fagus sylvatica* (très commun).
- **Vanoise** (11) : *Gypaetus barbatus* (exceptionnel), *Lyrurus tetrix* (rare),
  *Lagopus muta* (rare), *Carabus splendens* (peu commun), *Larix decidua* (très
  commun), *Pinus cembra* (commun), *Picea abies* (très commun), *Parnassius apollo*
  (peu commun), *Pinus sylvestris* (commun), *Pyrrhocorax graculus* (commun),
  *Aquila chrysaetos* (peu commun).
- **Écrins** (12) : *Rosalia alpina* (rare, protégée), *Larix decidua* (commun),
  *Pinus uncinata* (commun), *Pinus cembra* (peu commun), *Fagus sylvatica* (commun),
  *Lagopus muta* (très rare), *Aquila chrysaetos* (rare), *Alectoris graeca* (rare),
  *Lyrurus tetrix* (rare), *Gyps fulvus* (rare), *Gypaetus barbatus* (rare),
  *Circaetus gallicus* (peu commun).
- **Mercantour** (10) : *Gypaetus barbatus* (exceptionnel), *Parnassius phoebus* (peu
  commun), *Cicindela gallica* (peu commun), *Pinus cembra* (peu commun), *Larix
  decidua* (très commun), *Abies alba* (commun), *Aquila chrysaetos* (très commun),
  *Lyrurus tetrix* (très commun), *Lagopus muta* (commun), *Parnassius apollo* (très
  commun).
- **Pyrénées** (10) : *Tetrao urogallus* (rare), *Parnassius apollo* (peu commun),
  *Pinus uncinata* (commun), *Fagus sylvatica* (commun), *Abies alba* (commun),
  *Aquila chrysaetos* (commun), *Gyps fulvus* (très commun), *Neophron percnopterus*
  (peu commun), *Milvus milvus* (très commun), *Rosalia alpina* (rare).

**Espèces candidates écartées** : documentées individuellement dans les sections
« Limites » de chaque recherche de `RECHERCHE_ZONES_ESPECES.md` (2026-12-03) — surtout
des espèces à mention touristique ou associative seule, sans confirmation GBIF/INPN
indépendante suffisante.

**Rareté ludique** : `rareteAffichee` déduite du rang/volume d'occurrences GBIF dans
chaque zone, jamais un chiffre de population inventé — même convention que les imports
précédents. `OccurrenceEstimate.indiceSignalement` est omis (champ optionnel du schéma)
pour les espèces sourcées seulement de façon qualitative, plutôt que rempli d'une
valeur inventée.

**Effet de bord (code)** : [`CarteFrance.svelte`](../app/src/lib/CarteFrance.svelte)
(tableau `ZONE_PINS`, coordonnées des sièges de parc) et
[`RechercheManuelle.svelte`](../app/src/lib/RechercheManuelle.svelte) (texte
d'ambiance `ZONE_MICROHABITAT`) mis à jour avec les 8 nouvelles zones. Aucune
illustration pour les 41 nouveaux taxons. Point de vigilance signalé à l'utilisateur,
non corrigé ici : `zoneUnlockCost` (coût exponentiel, déjà marqué « non calibré » dans
son propre commentaire) pousse le coût de déblocage de la zone la plus chère au-delà
du million de pièces avec 17 zones au total — à revoir en passe d'équilibrage dédiée.
