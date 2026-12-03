# Recherche — zones naturelles de France et espèces candidates

Document de **recherche préparatoire**, pas une donnée validée. Statut distinct de
`data/real/` (pipeline validé, voir `data/schema/types.ts` et `data/AUDIT_SOURCES.md`)
et de `data/fixtures/` (données de démonstration, `estDemo: true`). Rien ici ne doit
être importé tel quel dans `data/real/` sans revérification individuelle (licence,
péril d'espèce sensible, confirmation de présence) : voir GAME_DESIGN.md §7 et
CLAUDE.md ("ne jamais inventer de présence, de fréquence, de fiche scientifique ou
de source").

Dernière mise à jour : 2026-11-30.

**Statut d'import (2026-11-30)** : les 6 zones candidates prioritaires de la section
« Zones candidates prioritaires hors parcs nationaux » (Camargue, Baie de Somme, Brière,
Volcans d'Auvergne, Landes de Gascogne, Brocéliande) ont été revérifiées et importées
dans `data/real/` — voir `data/AUDIT_SOURCES.md` section « Import 2026-11-30 » pour le
détail des espèces exclues (attribution non confirmée) et des choix de modélisation. Ce
document reste la trace de la recherche brute, y compris pour les espèces non retenues ;
les 11 parcs nationaux métropolitains et les 3 parcs nationaux d'outre-mer qu'il couvre
aussi restent non importés (hors du périmètre actuel des zones candidates du jeu).

**Statut d'import (2026-12-03)** : les compléments de recherche ajoutés en bas de ce
document (sections « Complément 2026-12-03 ») ont été importés dans `data/real/` pour
porter les 9 zones à 10+ espèces chacune, avec priorité aux arbres — voir
`data/AUDIT_SOURCES.md` section « Import 2026-12-03 » pour le détail. Les parcs
nationaux restent toujours hors périmètre.

## Objectif

Préparer, pour un usage futur (carte interactive du jeu), une liste des espaces
naturels officiels de France avec leur localisation approximative, et pour un
premier lot prioritaire, une sélection de 10 à 15 espèces (oiseaux, insectes,
arbres) réellement documentées comme présentes dans chaque zone, avec leur statut
de rareté/conservation **réel et sourcé** — jamais un effectif de population local
inventé.

## Méthodologie et limites assumées

- **Périmètre couvert** : les deux catégories officielles les plus complètes et
  vérifiables de zones naturelles françaises : les **11 parcs nationaux** et les
  **60 parcs naturels régionaux** (PNR), listés et comptés sur Wikipédia FR au
  30/11/2026 (`Parc national (France)` et `Parc naturel régional de France` /
  `Liste des parcs naturels régionaux de France`). S'ajoute la forêt de
  Brocéliande, citée comme zone candidate dans GAME_DESIGN.md §3 mais qui n'est
  **pas** un parc officiel (voir plus bas). Ne couvre pas encore les réserves
  naturelles nationales/régionales indépendantes d'un parc, les parcs naturels
  marins, ni les ZNIEFF — à envisager dans une passe ultérieure si le jeu veut
  aller au-delà des grands parcs.
- **Coordonnées** : récupérées en masse via une requête Wikidata (propriété P625)
  plutôt que des coordonnées précises de terrain — suffisant pour un placement sur
  une carte stylisée (GAME_DESIGN.md §3 : « carte stylisée de la France »), pas pour
  un usage GPS. À ne pas confondre avec un périmètre officiel du parc (un point,
  pas une géométrie).
- **Rareté/population** : des effectifs de population chiffrés par zone n'existent
  presque jamais publiquement à cette granularité (confirmé par l'audit P0/P1,
  voir `data/AUDIT_SOURCES.md`, où même pour les 3 zones pilotes il a fallu se
  contenter de comptages d'observations opportunistes, jamais une fréquence). Ce
  document utilise donc, quand disponible et sourcé :
  - le statut de la **liste rouge UICN France** (catégories LC, NT, VU, EN, CR, DD,
    NE) — reflète une rareté/menace réelle à l'échelle nationale, pas locale ;
  - le **statut de protection légale** (code de l'environnement, directives
    Habitats/Oiseaux) ;
  - à défaut, un qualificatif documenté par le gestionnaire du parc lui-même (ex.
    page officielle « espèces emblématiques »), toujours avec sa source.
  Aucun chiffre de population locale n'est inventé ; quand une source ne donne
  qu'un comptage d'observations opportuniste, il est présenté comme tel (voir
  convention `indiceSignalement` / `statut: "non_estime"` de `data/schema/types.ts`).
- **Présence réelle** : chaque espèce listée pour une zone doit être documentée
  comme présente dans CETTE zone précise (site officiel du parc, INPN, LPO, GBIF
  géofiltré en dernier recours), pas déduite d'un type de milieu général.
- **Priorisation** (décision utilisateur du 2026-11-30) : recherche d'espèces
  approfondie pour un premier lot de 17 zones prioritaires (les 11 parcs nationaux
  + les 6 zones candidates de GAME_DESIGN.md §3 qui n'ont pas encore de données
  validées : Camargue, Baie de Somme, Brière, Volcans d'Auvergne, Landes de
  Gascogne, Brocéliande). Les 3 autres zones candidates de GAME_DESIGN.md
  (Montagne de Reims, Forêt d'Orient, Vosges du Nord) ont déjà des espèces
  **validées** dans `data/real/` — voir section dédiée, non refaites ici. Les
  52 autres PNR reçoivent seulement une localisation sourcée ; leurs espèces sont
  « à compléter » dans une passe ultérieure signalée comme telle.

## Zones déjà validées dans `data/real/` (pour mémoire, pas répétées ici)

Ces 3 zones ont déjà des espèces réellement sourcées et importées (voir
`data/real/taxons.json`, `data/real/occurrences.json`, `data/AUDIT_SOURCES.md`) :

- **Forêt d'Orient** (PNR, Grand Est) — 8 espèces sourcées via l'Observatoire de la
  Biodiversité du Parc.
- **Montagne de Reims** (PNR, Grand Est) — 3 espèces sourcées via GBIF.
- **Vosges du Nord** (PNR, Grand Est) — 7 espèces sourcées via GBIF.

## Parcs nationaux (11)

### Parc national des Cévennes — Parc national
- Localisation : Occitanie et Auvergne-Rhône-Alpes, coordonnées approx. 44.2, 3.4 (source : Wikidata)
- Espèces documentées (8 trouvées, liste partielle) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Gyps fulvus* | Vautour fauve | oiseau | Réintroduit dans le parc depuis 1970 ; population suivie annuellement | [Bilan faune-flore 2022](https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/2023-09/Bilan%20synth%C3%A9tique%20Faune-Flore%202022.pdf) (consulté 2026-11-30) |
| *Aquila chrysaetos* | Aigle royal | oiseau | 3-4 couples seulement à la création du parc (quasi disparu), état depuis amélioré | [Guide rapaces](https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/2026-07/20260504-Guide%20rapaces.pdf) (consulté 2026-11-30) |
| *Aegypius monachus* | Vautour moine | oiseau | Réintroduit ; « responsabilité particulière » du parc pour cette espèce | cevennes-parcnational.fr, guide rapaces / séminaire LIFE Gypconnect (consulté 2026-11-30) |
| *Gypaetus barbatus* | Gypaète barbu | oiseau | Catégorisé « menacé d'extinction », réintroduit dans le massif | [DP LIFE Gypconnect (LPO)](https://www-old.lpo.fr/images/actualites/2017/retour_seminaire_life_gypconnect/dp_seminaire_life_florac.pdf) (consulté 2026-11-30) |
| *Turdus torquatus* | Merle à plastron | oiseau | Espèce « phare » documentée par l'atlas officiel du parc | [Biodiv'Cévennes](https://biodiversite.cevennes-parcnational.fr/) (consulté 2026-11-30) |
| *Aegolius funereus* | Nyctale de Tengmalm | oiseau | Présence citée dans un rapport ABC du parc | [Rapport ABC St-Privat-de-Vallongue](https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/2024-11/2023_RapportABC_St-Privat-de-Vallongue.pdf) (consulté 2026-11-30) |
| *Circaetus gallicus* | Circaète Jean-le-Blanc | oiseau | Idem, même rapport ABC | idem (consulté 2026-11-30) |
| *Castanea sativa* | Châtaignier | arbre | Châtaigneraie cévenole sur 35 000 ha du parc, élément patrimonial majeur suivi | [Plan d'action châtaigneraie](https://www.cevennes-parcnational.fr/sites/cevennes-parcnational.fr/files/2025-11/2022_12_plan%20d%27action%20ch%C3%A2taigneraie.pdf) (consulté 2026-11-30) |

Limites : aucun insecte sourcé spécifiquement (section invertébrés de Biodiv'Cévennes
non dépouillée ici) ; hêtre/chêne mentionnés sans fiche espèce précise exploitable.

### Parc national des Calanques — Parc national
- Localisation : Provence-Alpes-Côte d'Azur, coordonnées approx. 43.209444, 5.449167 (source : Wikidata)
- Espèces documentées (6 trouvées, liste partielle) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Pinus halepensis* | Pin d'Alep | arbre | Arbre le plus abondant du massif, seul grand arbre naturel sur le calcaire pauvre et sec | [calanques-parcnational.fr/pin-dalep](https://calanques-parcnational.fr/explorer-comprendre/flore/flore-vasculaire/pin-dalep) (consulté 2026-11-30) |
| *Quercus ilex* | Chêne vert | arbre | Forme la chênaie verte, habitat caractéristique décrit par le parc | [calanques-parcnational.fr/forets-pinede-chenaie-verte](https://calanques-parcnational.fr/fr/forets-pinede-chenaie-verte) (consulté 2026-11-30) |
| *Juniperus oxycedrus* | Genévrier cade | arbre/arbuste | Composant documenté de la garrigue/maquis du parc | [calanques-parcnational.fr/garrigue-et-maquis](https://calanques-parcnational.fr/fr/garrigue-et-maquis) (consulté 2026-11-30) |
| *Hieraaetus fasciatus* | Aigle de Bonelli | oiseau | Cité nommément parmi les espèces à enjeu du parc | [calanques-parcnational.fr/faune-terrestre](https://calanques-parcnational.fr/fr/faune-terrestre) (consulté 2026-11-30) |
| *Garrulus glandarius* | Geai des chênes | oiseau | Mentionné dans le livret du sentier de Saint-Marcel (présence discrète mais fréquente) | Livret sentier Saint-Marcel, calanques-parcnational.fr (consulté 2026-11-30) |
| *Saga pedo* | Magicienne dentelée | insecte | Grande sauterelle protégée, citée dans la plaquette patrimoine officielle du parc | [Plaquette patrimoine 2016](https://www.calanques-parcnational.fr/sites/calanques-parcnational.fr/files/available_docs/plaquette_patrimoine-2016-web.pdf) (consulté 2026-11-30) |

Limites : le parc cite « 80 espèces d'oiseaux nicheuses (67 protégées) » et « 16 espèces
de chauves-souris » sans liste nominative accessible ici — non reportées pour éviter
d'inventer. Faune marine hors des 3 catégories du jeu, non incluse.

### Parc national de Port-Cros — Parc national
- Localisation : Provence-Alpes-Côte d'Azur, coordonnées approx. 43.004167, 6.395278 (source : Wikidata)
- Espèces documentées (7 trouvées, liste partielle) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Puffinus yelkouan* | Puffin yelkouan | oiseau | Les îles du parc abritent environ 90 % de la population française de l'espèce | Dossier de presse officiel du parc (consulté 2026-11-30) |
| *Calonectris diomedea* | Puffin cendré | oiseau | Environ 25 % de la population française nicheuse sur les îles du parc | idem (consulté 2026-11-30) |
| *Falco peregrinus* | Faucon pèlerin | oiseau | Îles citées comme refuge documenté de l'espèce | idem (consulté 2026-11-30) |
| *Pinus halepensis* | Pin d'Alep | arbre | Composant dominant de la végétation insulaire (cartographie officielle 1967-1969) | Fiches espèces/habitats terrestres, portcros-parcnational.fr (consulté 2026-11-30) |
| *Olea europaea* var. *sylvestris* | Olivier (oléastre) | arbre | Cortège végétal typique de l'île | idem (consulté 2026-11-30) |
| *Phillyrea angustifolia* | Filaire à feuilles étroites | arbre/arbuste | idem | idem (consulté 2026-11-30) |
| *Erica arborea* | Bruyère arborescente | arbre/arbuste | idem | idem (consulté 2026-11-30) |

Limites : aucun insecte nommé retenu (inventaire de 181 lépidoptères nocturnes et
d'abeilles sauvages existant mais sans noms d'espèces accessibles ici). Tortue
d'Hermann, discoglosse sarde, dauphin, mérou documentés mais hors des 3 catégories
du jeu.

### Parc national de forêts — Parc national
- Localisation : Bourgogne-Franche-Comté et Grand Est (Haute-Marne/Côte-d'Or), coordonnées approx. 47.9, 4.83 (source : Wikidata)
- Espèces documentées (1 trouvée — **très partiel, à compléter en priorité**) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Ciconia nigra* | Cigogne noire | oiseau | Espèce emblématique suivie dans la réserve intégrale d'Arc-Châteauvillain ; vulnérable (liste rouge UICN) ; le parc accueillerait près de 10 % de la population nicheuse française | [Échos des forêts n°2](https://www3.forets-parcnational.fr/sites/forets-parcnational.fr/files/2025-05/E%CC%81CHOS%20DES%20FORE%CC%82TS%20N2%20WEB.pdf) ; [délibération suivi 2026](https://www.forets-parcnational.fr/sites/forets-parcnational.fr/files/2026-05/DN_2026-048_PgmeCigogne-ACETAM-ONF-PNF-RI-sign%C3%A9e.pdf) (consultés 2026-11-30) |

Limites : le plan de gestion de la réserve intégrale (PNFOR09, approuvé 2022)
contient probablement une liste détaillée, non extraite ici. Pic noir et chauves-souris
forestières sont plausibles pour ce type d'habitat (hêtraie-chênaie) mais **non
inclus** faute de source confirmant leur présence dans ce parc précisément. Cerf
élaphe, chevreuil, écrevisse à pieds blancs, grande cyclade documentés mais hors des
3 catégories du jeu. À reprendre via le PDF du plan de gestion RI et la fiche INPN
FR3500004.

### Parc national de la Vanoise — Parc national
- Localisation : Auvergne-Rhône-Alpes (Savoie), coordonnées approx. 45.3333, 6.83333 (source : Wikidata)
- Espèces documentées (7 trouvées, liste partielle) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Gypaetus barbatus* | Gypaète barbu | oiseau | En danger (UICN France/Méditerranée) ; réintroduit, suivi prioritaire du parc | [PNA Gypaète barbu 2025-2034](https://www.consultations-publiques.developpement-durable.gouv.fr/IMG/pdf/pna_gypaete_barbu_2025-2034_web.pdf) (consulté 2026-11-30) |
| *Lyrurus tetrix* | Tétras-lyre | oiseau | Quasi menacé (NT), déclin — liste rouge France oiseaux nicheurs 2016 | [Évolution liste rouge oiseaux 2008-2016 (INPN)](https://inpn.mnhn.fr/docs/LR_FCE/TableauListe_rouge_Oiseauxnicheurs_de_metropole_evolutions_2008-2016-15sept2016.pdf) (consulté 2026-11-30) |
| *Lagopus muta* | Lagopède alpin | oiseau | Quasi menacé (NT, reclassé depuis LC en 2016) ; protection renforcée (non chassable) depuis arrêté 2026 | idem + [Paris Match Belgique, 2026-09-08](https://www.parismatch.be/actualites/environnement/2026/09/08/ces-deux-oiseaux-menaces-desormais-classes-sous-le-statut-despeces-protegees-en-france-IJBXCLQACZE27AXMOZ7PAA5FBA/) (consulté 2026-11-30) |
| *Carabus splendens* | Carabe splendide | insecte | Espèce représentative officielle du parc (poster réseau « La Galerie du vivant », OFB/Parcs nationaux de France) ; statut de rareté non trouvé, à vérifier | [Poster La Galerie du vivant — insectes](https://preprod4-pnf.parcsnationaux.fr/sites/parcsnationaux.fr/files/documents/downloads/poster_la-galerie-du-vivant_1-les-insectes_bat.pdf) (consulté 2026-11-30) |
| *Larix decidua* | Mélèze d'Europe | arbre | Essence subalpine dominante (reconstitution paléoécologique, 9000 ans) ; vulnérabilité climatique signalée | [Travaux scientifiques du parc, tome XXIV (2009)](https://vanoise-parcnational.fr/sites/vanoise-parcnational.fr/files/atoms/files/2009_travaux_scientifiques_tome_xxiv.pdf) (consulté 2026-11-30) |
| *Pinus cembra* | Pin cembro | arbre | Essence subalpine documentée (étude incendies, intervalle moyen 236 ans) | idem |
| *Picea abies* | Épicéa commun | arbre | Essence résineuse dominante du massif ; vulnérabilité signalée (scolytes en progression) | [Forêt ancienne — Parc de la Vanoise](https://preprod4-pnf.parcsnationaux.fr/sites/parcsnationaux.fr/files/documents/downloads/foret_ancienne_pnv_web2.pdf) ; [Forêts alpines et changement climatique (parc, 2024)](https://www.vanoise-parcnational.fr/sites/vanoise-parcnational.fr/files/2024-03/Les%20for%C3%AAts%20alpines%20et%20le%20changement%20climatique.pdf) (consulté 2026-11-30) |

Limites : aucun statut sourcé trouvé pour le Carabe splendide dans ce parc précis ;
aigle royal et chocard à bec jaune présents (>125 espèces nicheuses annoncées) mais
sans fiche nominative sourcée ici.

### Parc national des Écrins — Parc national
- Localisation : Auvergne-Rhône-Alpes / Provence-Alpes-Côte d'Azur (Hautes-Alpes, Isère), coordonnées approx. 44.855833, 6.263611 (source : Wikidata)
- Espèces documentées (1 trouvée — **très partiel, à compléter en priorité**) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Rosalia alpina* | Rosalie des Alpes | insecte | Espèce représentative officielle du parc (poster réseau) ; protégée (annexe II directive Habitats 92/43/CEE) ; liée aux vieux hêtres sénescents | [Poster La Galerie du vivant](https://preprod4-pnf.parcsnationaux.fr/sites/parcsnationaux.fr/files/documents/downloads/poster_la-galerie-du-vivant_1-les-insectes_bat.pdf) ; [Fiche DREAL Grand Est](https://www.grand-est.developpement-durable.gouv.fr/IMG/pdf/rosalie_des_alpes_cle21375c.pdf) (consulté 2026-11-30) |

Limites : le parc annonce 235 espèces d'oiseaux et ~1000 de papillons, mais aucune
autre espèce nominative n'a pu être confirmée spécifiquement pour ce parc dans cette
recherche. À compléter en priorité via l'atlas Biodiv'Écrins
(biodiversite.ecrins-parcnational.fr, >500 000 observations, 4077 espèces), non
consulté directement ici (recherche web seulement, pas d'accès à l'atlas interrogeable).

### Parc national du Mercantour — Parc national
- Localisation : Provence-Alpes-Côte d'Azur (Alpes-Maritimes, Alpes-de-Haute-Provence), coordonnées approx. 44.166667, 7.083333 (source : Wikidata)
- Espèces documentées (6 trouvées, liste partielle) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Gypaetus barbatus* | Gypaète barbu | oiseau | En danger (UICN France/Méditerranée) ; réintroduit en 1993, ~20 individus installés | [Dossier de presse PNM, 2024](https://mercantour-parcnational.fr/sites/mercantour-parcnational.fr/files/2024-08/Dossier_presse_PNM__mai_2024_light.pdf) ; PNA Gypaète barbu 2025-2034 (consulté 2026-11-30) |
| *Parnassius phoebus* | Semi-Apollon des Alpes | insecte | Présence documentée (sud-ouest des Alpes) ; statut national non trouvé, à vérifier | [Butterflies-Europe (Naturalis)](https://butterflies-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=114552) (consulté 2026-11-30) |
| *Cicindela gallica* | Cicindèle des Alpes | insecte | Espèce représentative officielle du parc (poster réseau) ; statut de rareté non trouvé, à vérifier | [Poster La Galerie du vivant](https://preprod4-pnf.parcsnationaux.fr/sites/parcsnationaux.fr/files/documents/downloads/poster_la-galerie-du-vivant_1-les-insectes_bat.pdf) (consulté 2026-11-30) |
| *Pinus cembra* | Pin cembro | arbre | Essence du parc, 1400-2500 m (fiche officielle « arbres ») | [Dépliant Arbres PNM](https://mercantour-parcnational.fr/sites/mercantour-parcnational.fr/files/2026-09/D%C3%A9pliant_arbres_PNM_PDF.pdf) (consulté 2026-11-30) |
| *Larix decidua* | Mélèze d'Europe | arbre | Essence dominante du parc, 1200-2400 m (fiche officielle « arbres ») | idem |
| *Abies alba* | Sapin blanc | arbre | Essence du parc, jusqu'à 45 m de hauteur (fiche officielle « arbres ») | idem |

Limites : 178 espèces d'oiseaux et >5300 « petites bêtes » annoncées par le parc,
mais seule l'avifaune du gypaète a pu être nominativement sourcée ici.

### Parc national des Pyrénées — Parc national
- Localisation : Occitanie, Nouvelle-Aquitaine (Hautes-Pyrénées, Pyrénées-Atlantiques), coordonnées approx. 42.8275, -0.175833 (source : Wikidata)
- Espèces documentées (5 trouvées, liste partielle) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Tetrao urogallus* | Grand Tétras | oiseau | Vulnérable (VU), liste rouge France 2022 (avis CNPN 2026) ; endémique du massif pyrénéen en France ; protégé (non chassable) depuis arrêté 2026 | [Avis CNPN Grand Tétras, 2026-07-08](https://www.consultations-publiques.developpement-durable.gouv.fr/IMG/pdf/2026_20_avis_cnpn_grand_tetras_08_07_2026.pdf) (consulté 2026-11-30) |
| *Parnassius apollo* | Apollon | insecte | Présence en sous-bois documentée par le parc ; LC au niveau national mais statuts régionaux montagnards nettement plus défavorables (VU à EN selon massifs) | [Liste rouge papillons de jour de France métropolitaine (2012)](https://cdnfiles1.biolovision.net/www.faune-france.org/userfiles/FauneFrance/FFEnSavoirPlus/ListerougeFrancePapillonsdejourdemetropole2012.pdf) (consulté 2026-11-30) |
| *Pinus uncinata* | Pin à crochets | arbre | Essence caractéristique de l'étage subalpin (1600-2200 m) ; vallée d'Aure = plus hautes pinèdes à crochets d'Europe | [Fiche pédagogique « Milieux forestiers » du parc](https://www.pyrenees-parcnational.fr/sites/pyrenees-parcnational.fr/files/available_docs/pp2_eleves_-_03-milieux_forestiers-bd.pdf) (consulté 2026-11-30) |
| *Fagus sylvatica* | Hêtre | arbre | Hêtraie-sapinière documentée, 900-1700 m versant nord | idem |
| *Abies alba* | Sapin pectiné | arbre | Hêtraie-sapinière, idem | idem |

Limites : le pic noir est évoqué en passant dans une source centrée mammifères, non
inclus par prudence ; desman des Pyrénées et isard emblématiques mais hors des 3
catégories du jeu.

**Note pour les 4 parcs ci-dessus** : pas d'accès direct aux atlas interrogeables du
réseau (Biodiv'Écrins, etc.) dans cette recherche — une passe ultérieure avec accès
direct améliorerait sensiblement Écrins et Mercantour en particulier.

### Parcs nationaux d'outre-mer

Ces 3 parcs sont une catégorie à part des zones métropolitaines déjà couvertes par
le jeu : faune/flore totalement différentes (climat tropical, fort endémisme). À ne
pas mélanger dans un même catalogue sans décision explicite d'étendre le jeu hors
métropole (voir « Prochaines étapes »). Recherche volontairement limitée à des
espèces individuellement vérifiées plutôt que remplie à 10-15 par du remplissage non
sourcé — les brochures officielles citent des ordres de grandeur globaux (centaines
d'espèces) mais rarement des listes nominatives accessibles en recherche web simple.

#### Parc national de la Guadeloupe — Parc national (outre-mer)
- Localisation : Guadeloupe, coordonnées approx. 16.0833, -61.6833 (source : Wikidata)
- Espèces documentées (liste partielle : 5 espèces solidement sourcées) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Melanerpes herminieri* | Pic de la Guadeloupe | oiseau | Endémique strict de la Guadeloupe ; LC (préoccupation mineure) | [BirdLife factsheet](https://datazone.birdlife.org/species/factsheet/guadeloupe-woodpecker-melanerpes-herminieri) (consulté 2026-11-30) |
| *Cinclocerthia ruficauda* | Trembleur brun (moqueur trembleur) | oiseau | Protégé (Annexe II convention de Carthagène) | Fiche O11 trembleur, [site du parc](https://www.guadeloupe-parcnational.fr/sites/guadeloupe-parcnational.fr/files/available_docs/panneau_orchidees.pdf) (consulté 2026-11-30) |
| *Cichlherminia lherminieri* | Grive à pieds jaunes | oiseau | Suivi ONCFS/DEAL dédié depuis plusieurs années ; statut de rareté précis non confirmé — à vérifier | [Suivi ONCFS 2016-2019](https://www.guadeloupe.developpement-durable.gouv.fr/IMG/pdf/2015-2019_rapportsuivi_gpj_vf.pdf) (consulté 2026-11-30) |
| *Eriphioides toddi* | (papillon, nom vernaculaire non trouvé) | insecte | Endémique de Guadeloupe | [Liste rouge faune de Guadeloupe 2022 (OFB)](https://www.ofb.gouv.fr/sites/default/files/Fichiers/Presse/CPListerougefaunedeGuadeloupe20012022.pdf) (consulté 2026-11-30) |
| *Bonfilsia tricolor* | (coléoptère, nom vernaculaire non trouvé) | insecte | Endémique de Guadeloupe | [Liste rouge faune de Guadeloupe 2022 (OFB)](https://www.ofb.gouv.fr/sites/default/files/Fichiers/Presse/CPListerougefaunedeGuadeloupe20012022.pdf) (consulté 2026-11-30) |

Limites : >300 espèces d'arbres citées par le parc, mais aucune liste nominative
sourcée trouvée dans le temps alloué. Le perroquet de Guadeloupe (*Amazona
violacea*), autrefois endémique, est aujourd'hui **éteint** — non inclus (le jeu ne
documente que des espèces réellement présentes).

#### Parc amazonien de Guyane — Parc national (outre-mer)
- Localisation : Guyane, coordonnées approx. 2.8383, -53.7722 (source : Wikidata)
- Espèces documentées (liste partielle : 3 espèces ; aucun insecte nommé trouvé
  malgré des centaines de milliers d'espèces citées génériquement) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Agamia agami* | Héron agami | oiseau | NT (quasi menacé) — liste rouge régionale faune vertébrée de Guyane (UICN France/MNHN/GEPOG, 2017) | [Rapport liste rouge oiseaux de Guyane](https://uicn.fr/wp-content/uploads/2019/02/rapport-evaluation-liste-rouge-faune-vertebree-de-guyane-chapitre-oiseaux.pdf) (consulté 2026-11-30) |
| *Steatornis caripensis* | Guacharo des cavernes | oiseau | LC mondial (BirdLife) ; présence confirmée aux Nouragues et chutes Voltaire dans le parc ; statut régional guyanais non trouvé | [BirdLife factsheet](https://datazone.birdlife.org/species/factsheet/oilbird-steatornis-caripensis/text) (consulté 2026-11-30) |
| *Astrocaryum minus* | (palmier, nom vernaculaire courant non trouvé) | arbre | Suivi spécifique du parc (espèce rare) ; statut de rareté précis non trouvé | [Plaquette officielle du parc](https://www.parc-amazonien-guyane.fr/sites/parc-amazonien-guyane.fr/files/documents/news/plaquette_francaispagweb.pdf) (consulté 2026-11-30) |

Hors catégories actuelles du jeu, mais documentés et à considérer si une catégorie
mammifère/reptile ouvre un jour : *Panthera onca* (jaguar), *Tapirus terrestris*
(tapir), *Pteronura brasiliensis* (loutre géante, « en danger » liste rouge
régionale), *Ateles paniscus* (atèle noir), *Alouatta seniculus* (hurleur roux).

Limites : plus grand parc national de France (~20 300 km²) ; brochure officielle
très générale (ordres de grandeur, pas de listes nominatives exploitables trouvées).

#### Parc national de La Réunion — Parc national (outre-mer)
- Localisation : La Réunion, coordonnées approx. -21.15, 55.5 (source : Wikidata)
- Espèces documentées (liste partielle : 4 espèces ; aucun insecte nommé trouvé
  malgré un taux d'endémisme chiffré pour les coléoptères) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Lalage newtoni* (= *Coracina newtoni*) | Tuit-tuit (échenilleur de la Réunion) | oiseau | CR — environ 66 individus matures, population en déclin (prédation rats/chats harets), suivi notamment à la Roche Écrite dans le parc | [BirdLife factsheet](https://datazone.birdlife.org/species/factsheet/reunion-cuckooshrike-lalage-newtoni) (consulté 2026-11-30) |
| *Circus maillardi* | Busard de Maillard (papangue) | oiseau | EN — aire et population très réduites, habitat en déclin, braconnage documenté | [BirdLife factsheet](https://datazone.birdlife.org/species/factsheet/reunion-marsh-harrier-circus-maillardi) (consulté 2026-11-30) |
| *Pterodroma baraui* | Pétrel de Barau | oiseau | Classé en danger critique selon une fiche de zone importante BirdLife ; à reconfirmer sur la liste rouge UICN actuelle | [BirdLife EBA factsheet #114](https://datazone.birdlife.org/eba/factsheet/114) (consulté 2026-11-30) |
| *Latania lontaroides* | Latanier rouge | arbre | CR (évaluation 2013) ; endémique strict de La Réunion ; protégé par arrêté ministériel du 27/10/2017 ; population sauvage de l'ordre de quelques centaines d'individus selon une source secondaire (à vérifier auprès d'une source primaire) | [Wikipedia *Latania lontaroides*](https://en.wikipedia.org/wiki/Latania_lontaroides) + fiche PNA espèces xérophiles DEAL Réunion (consulté 2026-11-30) |

Limites : sur 18 espèces d'oiseaux nicheurs, 10 seraient endémiques selon une source
institutionnelle non dépouillée espèce par espèce ici. 335 espèces de coléoptères
endémiques sur 844 (39 %), chiffre réel mais sans nom d'espèce individuelle trouvé.

## Zones candidates prioritaires hors parcs nationaux (GAME_DESIGN.md §3)

**Constat général (6 zones ci-dessous)** : aucune ne publie une liste d'espèces
avec effectifs/fréquences exploitables comme probabilité de rencontre (contrairement
à l'Observatoire de la Forêt d'Orient, déjà validé). Les chiffres trouvés sont des
décomptes globaux (nombre total d'espèces du site) ou des tendances qualitatives
documentées (déclin, statut Annexe I, espèce menacée) — jamais un effectif de
population locale inventé.

### Camargue — Parc naturel régional
- Localisation : Provence-Alpes-Côte d'Azur (Bouches-du-Rhône), coordonnées approx. 43.571474, 4.563798 (source : Wikidata)
- Espèces documentées (12 trouvées) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Phoenicopterus roseus* | Flamant rose | oiseau | Emblème du parc ; seule colonie nicheuse de France ; jusqu'à 30 000 individus en été, record ~22 200 couples nicheurs en 2000 | [Tour du Valat — suivi oiseaux nicheurs](https://tourduvalat.org/actualites-projets/suivi-des-oiseaux-nicheurs-a-la-tour-du-valat-des-resultats-en-constante-evolution) (consulté 2026-11-30) |
| *Ardea purpurea* | Héron pourpré | oiseau | Déclin marqué documenté : 13 nids en 2008 contre 540 en 1996 (île de Camargue) | idem |
| *Bubulcus ibis* | Héron garde-bœufs | oiseau | Devenu le héron nicheur le plus abondant de Camargue | idem |
| *Ciconia ciconia* | Cigogne blanche | oiseau | Implantation récente bien documentée (quasi absente il y a 20 ans) | idem |
| *Emberiza calandra* | Bruant proyer | oiseau | Idem, implantation récente notée | idem |
| *Glareola pratincola* | Glaréole à collier | oiseau | Suivi par régression sur 57 colonies camarguaises recensées 2000-2009 | idem |
| *Larus genei* | Goéland railleur | oiseau | Cité par la fiche descriptive Ramsar du site Camargue (FR346) | [Fiche Ramsar FR346](https://rsis.ramsar.org/RISapp/files/871/documents/FR346_lit201130__summary_sheet_FR.pdf) (consulté 2026-11-30) |
| *Sternula albifrons* | Sterne naine | oiseau | Idem, fiche Ramsar FR346 | idem |
| *Tamarix gallica* | Tamaris | arbre | Essence dominante des marges salées et fourrés des zones humides camarguaises | [Fiches habitats Natura 2000 Petite Camargue](https://www.occitanie.developpement-durable.gouv.fr/IMG/pdf/FichesHabitatsInteretCommunautaire_PetiteCamargue2011_cle0224d3.pdf) (consulté 2026-11-30) |
| *Fraxinus angustifolia* | Frêne à feuilles étroites | arbre | Composant documenté de la ripisylve du Rhône, seule véritable forêt camarguaise | [Cirkwi — forêt riveraine](https://www.cirkwi.com/en/point-interet/1386620-the-riparian-forest) (consulté 2026-11-30) |
| *Pinus halepensis* | Pin d'Alep | arbre | Pinèdes documentées en Petite Camargue | [ZNIEFF 930012432 (INPN)](https://inpn.mnhn.fr/docs/ZNIEFF/znieffpdf/930012432.pdf) (consulté 2026-11-30) |
| *Lestes macrostigma* | Leste à grands stigmas | insecte | En danger en France, vulnérable en PACA ; bastions documentés à la Tour du Valat et au Marais du Vigueirat | [Tour du Valat — dynamique *L. macrostigma*](https://tourduvalat.org/wp-content/uploads/2024/12/Roger-S.-2025-Dynamique-Lmacrostigma-Camargue.pdf) (consulté 2026-11-30) |

Limites : un seul insecte solidement documenté (odonate protégé bien étudié par la
Tour du Valat) ; comptages globaux (300-400 oiseaux) non utilisables comme fréquence.
Peuplier blanc/chêne/saule en ripisylve cités par une source généraliste, à
reconfirmer avant import.

### Baie de Somme - Picardie maritime — Parc naturel régional
- Localisation : Hauts-de-France (Somme), coordonnées approx. 50.1, 1.833333 (source : Wikidata) ; créé en 2020
- Espèces documentées (9 trouvées, **liste partielle** — arbres quasi absents des sources) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Platalea leucorodia* | Spatule blanche | oiseau | Réserve naturelle de la baie de Somme citée parmi les principaux sites français pour l'espèce | [Fiche Ramsar FR925](https://rsisd10.unepgrid.ch/RISapp/files/3523727/documents/FR925_lit201130__summary_sheet_FR.pdf) (consulté 2026-11-30) |
| *Recurvirostra avosetta* | Avocette élégante | oiseau | Essentiellement localisée en France à quelques estuaires dont la baie de Somme | idem |
| *Tadorna tadorna* | Tadorne de Belon | oiseau | Site Ramsar d'importance pour cette espèce | idem |
| *Spatula clypeata* | Canard souchet | oiseau | Idem, liste Ramsar des anatidés d'importance du site | idem |
| *Anas acuta* | Canard pilet | oiseau | Idem | idem |
| *Charadrius alexandrinus* | Gravelot à collier interrompu | oiseau | Conditions favorables à la reproduction documentées sur le site | [Fiche Ramsar FR925 (variante)](https://rsis.ramsar.org/RISapp/files/RISrep/FR925RISformer_150317.pdf) (consulté 2026-11-30) |
| *Haematopus ostralegus* | Huîtrier pie | oiseau | Site refuge documenté par grand froid | [Routard — Baie de Somme](https://www.routard.com/idees-week-end/cid136777-baie-de-somme-la-picardie-des-grands-espaces.html) (consulté 2026-11-30) |
| *Numenius arquata* | Courlis cendré | oiseau | Idem, refuge hivernal documenté | idem |
| *Botaurus stellaris* | Butor étoilé | oiseau | Annexe I directive Oiseaux ; déclin net documenté dans les marais arrière-littoraux | [Fiche Ramsar FR925RISformer](https://rsis.ramsar.org/RISapp/files/RISrep/FR925RISformer_150317.pdf) (consulté 2026-11-30) |
| *Hippophae rhamnoides* | Argousier (arbuste) | arbre* | Habitat dunaire documenté (dunes à argousier), site Marquenterre Natura 2000 | [EUNIS — site FR2200346](https://eunis.eea.europa.eu/sites/FR2200346) (consulté 2026-11-30) |

Limites : aucune essence forestière au sens strict ni aucun insecte documenté avec
nom précis dans les sources consultées — à rechercher (Opie, atlas régional
Hauts-de-France) avant import. Phoque veau-marin (plus grande colonie de France
hexagonale) hors des 3 catégories du jeu.

### Brière — Parc naturel régional
- Localisation : Pays de la Loire (Loire-Atlantique), coordonnées approx. 47.371944, -2.214167 (source : Wikidata)
- Espèces documentées (7 trouvées, **liste partielle**) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Luscinia svecica* | Gorgebleue à miroir blanc | oiseau | Espèce emblématique de reproduction, site d'intérêt Ramsar pour les oiseaux d'eau | [PNR Brière — document de présentation](https://www.parcs-naturels-regionaux.fr/sites/federationpnr/files/document/centre_de_ressources/briere_appli.pdf) (consulté 2026-11-30) |
| *Chlidonias niger* | Guifette noire | oiseau | Idem, espèce emblématique citée par le parc | idem |
| *Locustella luscinioides* | Locustelle luscinioïde | oiseau | Idem | idem |
| *Platalea leucorodia* | Spatule blanche | oiseau | Idem (contexte local propre à Brière) | idem |
| *Botaurus stellaris* | Butor étoilé | oiseau | Idem, espèce emblématique citée par le parc | idem |
| *Alnus glutinosa* (genre confirmé, espèce probable) | Aulne (glutineux probable) | arbre | Bois marécageux d'Aulne identifié comme habitat | [ZNIEFF 520008763 (INPN)](https://inpn.mnhn.fr/zone/znieff/520008763/tab/habitats) (consulté 2026-11-30) |
| *Salix* sp. (espèce exacte non précisée) | Saule (espèce non précisée) | arbre | Idem, bois marécageux de Saule | idem |

Limites : « 142 espèces d'oiseaux nicheuses recensées » (chiffre global, pas une
fréquence) et « 900 plantes recensées » cités par des sources touristiques
généralistes, non détaillés par espèce exploitable ici sauf les 7 ci-dessus. Aulne/
Saule non identifiés à l'espèce exacte : à vérifier avant import. Aucun insecte
documenté spécifiquement pour Brière trouvé (Cuivré des marais envisagé mais écarté,
absent de son aire principale selon les sources consultées — ne pas l'ajouter sans
confirmation locale).

### Volcans d'Auvergne — Parc naturel régional
- Localisation : Auvergne-Rhône-Alpes (Puy-de-Dôme, Cantal), coordonnées approx. 45.65, 2.966667 (source : Wikidata). Plus grand PNR de France métropolitaine (~400 000 ha), créé en 1977.
- Espèces documentées (12 trouvées) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Fagus sylvatica* | Hêtre | arbre | Essence dominante de l'étage montagnard (800-1450 m), hêtraie-sapinière | [Guide nature PNR Volcans d'Auvergne](https://www.sancy.com/uploads/2021/11/guide_nature_partie1_2021.pdf) (consulté 2026-11-30) |
| *Abies alba* | Sapin pectiné | arbre | Associé au hêtre dans l'étage montagnard | idem |
| *Quercus robur* | Chêne pédonculé | arbre | Étage collinéen (<800 m), secteur ouest plus humide | idem |
| *Quercus petraea* | Chêne sessile | arbre | Étage collinéen, pentes granitiques sèches à l'est | idem |
| *Pinus sylvestris* | Pin sylvestre | arbre | Associé aux tourbières (ex. Narse d'Espinasse, Godivelle) | [Dépliant PNR tourbières](https://www.parcs-naturels-regionaux.fr/sites/federationpnr/files/document/centre_de_ressources/archive_avant_2016/guidenature%20PNRVA.pdf) (consulté 2026-11-30) |
| *Parnassius apollo* | Apollon | insecte | Protégé en France ; EN (en danger) sur liste rouge régionale Auvergne des papillons ; présent dans une des 4 réserves naturelles nationales du parc | [INPN cd_nom 608258](https://inpn.mnhn.fr/espece/cd_nom/608258) ; [Liste rouge papillons Auvergne 2014](https://www.auvergne-rhone-alpes.developpement-durable.gouv.fr/IMG/pdf/2014-06_liste_rouge_papillons_cle011347.pdf) (consultés 2026-11-30) |
| *Lycaena helle* | Cuivré de la Bistorte | insecte | Cité en fiches ZNIEFF parmi les papillons de liste rouge régionale ; Plan national d'actions papillons | [PNA papillons](https://www.auvergne-rhone-alpes.developpement-durable.gouv.fr/IMG/pdf/pna_panox_papillon-vf.pdf) (consulté 2026-11-30) |
| *Falco peregrinus* | Faucon pèlerin | oiseau | Suivi de nidification dans la réserve naturelle de la Vallée de Chaudefour (incluse dans le parc) ; a frisé l'extinction en France | [Fiche réserve Chaudefour](https://www.auvergne-rhone-alpes.developpement-durable.gouv.fr/IMG/pdf/vallee_de_chaudefour_fiche_de_presentation.pdf) (consulté 2026-11-30) |
| *Corvus corax* | Grand Corbeau | oiseau | Effectif INPN documenté : 1 à 2 individus (2007-2017), réserve de Chaudefour | [INPN espace protégé FR3800466](https://inpn.mnhn.fr/espace/protege/FR3800466/tab/especes) (consulté 2026-11-30) |
| *Tichodroma muraria* | Tichodrome échelette | oiseau | Effectif INPN documenté : 2 individus (2008-2018), réserve de Chaudefour | idem |
| *Ptyonoprogne rupestris* | Hirondelle des rochers | oiseau | Citée parmi les oiseaux rares d'Auvergne présents à Chaudefour | [Présentation réserve Chaudefour](https://www.sancy.com/patrimoine-naturel/reserve-naturelle-de-chaudefour/) (consulté 2026-11-30) |
| *Turdus torquatus* | Merle à plastron | oiseau | Idem, oiseau rare présent à Chaudefour | idem |
| *Bubo bubo* | Hibou grand-duc | oiseau | Absent à la création de la réserve de Chaudefour, recolonise désormais les falaises | idem |

Limites : les oiseaux cités (sauf faucon pèlerin) sont attestés dans la réserve
naturelle de la Vallée de Chaudefour (incluse dans le parc), pas caractérisés à
l'échelle du parc entier (~400 000 ha, très hétérogène) ; aucun atlas complet du
parc entier trouvé. Les deux effectifs INPN (Grand Corbeau, Tichodrome) sont de
vraies données chiffrées, mais à l'échelle de la réserve, pas du parc.

### Landes de Gascogne — Parc naturel régional
- Localisation : Nouvelle-Aquitaine (Gironde, Landes), coordonnées approx. 44.489722, -0.790556 (source : Wikidata)
- Espèces documentées (7 trouvées, **liste partielle**) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Pinus pinaster* | Pin maritime | arbre | Domine le paysage, ~75 % de la surface du parc (pinède cultivée/semi-naturelle) | [« 100 km de petite Amazonie »](https://www.journee-mondiale.com/100-km-de-petite-amazonie-naviguez-sur-la-leyre-au-c-ur-des-landes-de-gascogne-3693.htm) (consulté 2026-11-30) |
| *Alcedo atthis* | Martin-pêcheur d'Europe | oiseau | Espèce phare citée pour les vallées de la Leyre (cœur du parc) | [Dépliant PNR « Vallées de la Leyre »](https://www.parcs-naturels-regionaux.fr/sites/federationpnr/files/document/parcs/depliant_leyre.pdf) (consulté 2026-11-30) |
| *Grus grus* | Grue cendrée | oiseau | Camp du Poteau cité comme « sanctuaire des grues cendrées » dans le parc | [Dossier de presse tourisme PNR](https://www.parcs-naturels-regionaux.fr/sites/federationpnr/files/document/parcs/dp-tourisme2019.pdf) (consulté 2026-11-30) |
| *Platalea leucorodia* | Spatule blanche | oiseau | Citée parmi >300 espèces observables (source tourisme régionale, à confirmer par un inventaire officiel du parc) | [Office de tourisme des Landes](https://www.tourismelandes.com/de/?p=108) (consulté 2026-11-30) |
| *Ciconia ciconia* | Cigogne blanche | oiseau | Idem, même réserve de confirmation | idem |
| *Luscinia svecica* | Gorgebleue à miroir | oiseau | Idem, même réserve de confirmation | idem |
| *Onychogomphus uncatus* | Gomphe à crochets | insecte | Espèce phare des vallées de la Leyre | [Dépliant PNR « Vallées de la Leyre »](https://www.parcs-naturels-regionaux.fr/sites/federationpnr/files/document/parcs/depliant_leyre.pdf) (consulté 2026-11-30) |

Limites : pas d'atlas officiel du parc listant explicitement ses espèces avec statut
de rareté trouvé ; 3 oiseaux viennent d'une source promotionnelle régionale, pas du
parc lui-même — à vérifier auprès de l'INPN ou de faune-aquitaine.org avant
validation. Cistude d'Europe, Vison d'Europe, Loutre (hors catégories du jeu) exclus.

### Forêt de Paimpont (« Brocéliande ») — forêt domaniale (ONF), **pas un parc officiel**

Confirmation : contrairement aux deux zones ci-dessus, « Brocéliande » est absente
de la liste officielle des 60 PNR vérifiée séparément — ce n'est pas un parc naturel
régional. C'est le nom légendaire du massif forestier de Paimpont/Gaël
(Ille-et-Vilaine, Bretagne), ~9000 ha au total dont 90 % privé ; seule la forêt
domaniale de Gaël-Paimpont (556,6 ha), gérée par l'ONF, est documentée avec
précision ci-dessous.
- Localisation : Bretagne, commune de Paimpont (Ille-et-Vilaine), coordonnées 48.019, -2.169 (Wikipédia/Geneawiki, consulté 2026-11-30 — pas de coordonnées officielles du massif entier trouvées).
- Espèces documentées (12 trouvées) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Quercus petraea* | Chêne sessile | arbre | 34 % de la surface (document d'aménagement ONF, forêt domaniale de Gaël-Paimpont, 2018-2035) | [Document ONF aménagement](https://onf.fr/++amgt++A025291S/++zfiles++4b30c7e5) (consulté 2026-11-30) |
| *Pinus sylvestris* | Pin sylvestre | arbre | 34 % de la surface (même document) | idem |
| *Pinus pinaster* | Pin maritime | arbre | 10 % de la surface (même document) | idem |
| *Pinus nigra* subsp. *laricio* | Pin laricio | arbre | 9 % de la surface (même document) | idem |
| *Castanea sativa* | Châtaignier | arbre | 5 % de la surface (même document) | idem |
| *Pseudotsuga menziesii* | Douglas | arbre | 3 % de la surface ; essence de plantation introduite, pas spontanée | idem |
| *Fagus sylvatica* | Hêtre | arbre | 1 % de la surface, marginal localement | idem |
| *Caprimulgus europaeus* | Engoulevent d'Europe | oiseau | Étude dédiée (2014) : lande de l'Étang de l'Abbaye (ZNIEFF/Natura 2000 du massif) comme habitat de choix | [Étude 2014 Guilbon/Morel](https://broceliande.brecilien.org/IMG/pdf/2014_oiseaux_engoulevent_etang_de_l_abbaye_paimpont_35_sguilbon_rmorel.pdf) (consulté 2026-11-30) |
| *Pernis apivorus* | Bondrée apivore | oiseau | Citée parmi 34 espèces nicheuses d'une fiche ZNIEFF régionale ; **attribution précise au massif non confirmée** | [ZNIEFF 530005979](https://inpn.mnhn.fr/docs/ZNIEFF/znieffpdf/530005979.pdf) (consulté 2026-11-30) |
| *Dendrocoptes medius* | Pic mar | oiseau | Même fiche ZNIEFF, même réserve d'attribution | idem |
| *Regulus ignicapilla* | Roitelet à triple bandeau | oiseau | Même fiche ZNIEFF, même réserve d'attribution | idem |
| *Euphydryas aurinia* | Damier de la Succise | insecte | Espèce désignée pour le site Natura 2000 FR5300005, qui couvre la forêt de Paimpont | [Annexe désignation FR5300005](https://www.consultations-publiques.developpement-durable.gouv.fr/IMG/doc/FR5300005_Annexe.doc) (consulté 2026-11-30) |

Limites : la composition par essence (7 arbres) ne vaut que pour la forêt domaniale
de Gaël-Paimpont (556,6 ha), une fraction du massif Paimpont-Brocéliande (~9000 ha,
90 % privé) — à ne pas présenter comme représentative de tout le massif. Les 3
oiseaux de la fiche ZNIEFF 530005979 ont une attribution géographique à reconfirmer
en lisant la fiche INPN complète avant tout import dans `data/real/`. Triton crêté et
Coléanthe délicat documentés mais hors des 3 catégories du jeu.

## Parcs naturels régionaux — liste complète (60), localisation sourcée

Source du nom/région/année : Wikipédia FR, « Liste des parcs naturels régionaux de
France » (consultée 2026-11-30). Coordonnées : Wikidata, propriété P625 (requête du
2026-11-30), point de référence approximatif — pas un périmètre officiel. Colonne
« Espèces » : état de la recherche pour ce document (pas encore un import dans
`data/real/`).

| Nom officiel | Région(s) | Créé | Coordonnées approx. | Espèces |
|---|---|---|---|---|
| Parc naturel régional Scarpe-Escaut | Hauts-de-France | 1968 | 50.426, 3.457 | à compléter |
| Parc naturel régional d'Armorique | Bretagne | 1969 | 48.256, -4.465 | à compléter |
| Parc naturel régional de Camargue | Provence-Alpes-Côte d'Azur | 1970 | 43.571, 4.564 | voir section prioritaires ci-dessus |
| Parc naturel régional de Brière | Pays de la Loire | 1970 | 47.372, -2.214 | voir section prioritaires ci-dessus |
| Parc naturel régional de la Forêt d'Orient | Grand Est | 1970 | 48.289, 4.391 | **validé dans data/real/** |
| Parc naturel régional des Landes de Gascogne | Nouvelle-Aquitaine | 1970 | 44.490, -0.791 | voir section prioritaires ci-dessus |
| Parc naturel régional du Morvan | Bourgogne-Franche-Comté | 1970 | 47.276, 4.099 | à compléter |
| Parc naturel régional du Vercors | Auvergne-Rhône-Alpes | 1970 | 44.924, 5.434 | à compléter |
| Parc naturel régional de Corse | Corse | 1972 | 42.135, 9.073 | à compléter |
| Parc naturel régional du Haut-Languedoc | Occitanie | 1973 | 43.491, 2.761 | à compléter |
| Parc naturel régional des Boucles de la Seine normande | Normandie | 1974 | 49.495, 0.764 | à compléter |
| Parc naturel régional de Lorraine | Grand Est | 1974 | 48.908, 6.056 | à compléter |
| Parc naturel régional du Pilat | Auvergne-Rhône-Alpes | 1974 | 45.394, 4.586 | à compléter |
| Parc naturel régional Normandie-Maine | Normandie, Pays de la Loire | 1975 | 48.490, -0.221 | à compléter |
| Parc naturel régional des Vosges du Nord | Grand Est | 1976 | 49.031, 7.534 | **validé dans data/real/** |
| Parc naturel régional de la Martinique | Martinique | 1976 | 14.611, -61.084 | à compléter |
| Parc naturel régional de la Montagne de Reims | Grand Est | 1976 | 49.128, 3.973 | **validé dans data/real/** |
| Parc naturel régional du Luberon | Provence-Alpes-Côte d'Azur | 1977 | 43.876, 5.398 | à compléter |
| Parc naturel régional du Queyras | Provence-Alpes-Côte d'Azur | 1977 | 44.726, 6.843 | à compléter |
| Parc naturel régional des Volcans d'Auvergne | Auvergne-Rhône-Alpes | 1977 | 45.650, 2.967 | voir section prioritaires ci-dessus |
| Parc naturel régional Haute Vallée de Chevreuse | Île-de-France | 1985 | 48.661, 1.964 | à compléter |
| Parc naturel régional Livradois-Forez | Auvergne-Rhône-Alpes | 1986 | 45.690, 3.608 | à compléter |
| Parc naturel régional des Caps et Marais d'Opale | Hauts-de-France | 1986 | 50.745, 1.912 | à compléter |
| Parc naturel régional du Haut-Jura | Bourgogne-Franche-Comté, Auvergne-Rhône-Alpes | 1986 | 46.400, 5.950 | à compléter |
| Parc naturel régional des Ballons des Vosges | Grand Est, Bourgogne-Franche-Comté | 1989 | 48.078, 6.943 | à compléter |
| Parc naturel régional de la Brenne | Centre-Val de Loire | 1989 | 46.786, 1.194 | à compléter |
| Parc naturel régional des Marais du Cotentin et du Bessin | Normandie | 1991 | 49.308, -1.165 | à compléter |
| Parc naturel régional de Chartreuse | Auvergne-Rhône-Alpes | 1995 | 45.389, 5.797 | à compléter |
| Parc naturel régional des Grands Causses | Occitanie | 1995 | 44.030, 2.985 | à compléter |
| Parc naturel régional du Vexin français | Île-de-France | 1995 | 49.086, 1.896 | à compléter |
| Parc naturel régional du Massif des Bauges | Auvergne-Rhône-Alpes | 1995 | 45.687, 6.134 | à compléter |
| Parc naturel régional Loire-Anjou-Touraine | Centre-Val de Loire, Pays de la Loire | 1996 | 47.217, 0.055 | à compléter |
| Parc naturel régional du Verdon | Provence-Alpes-Côte d'Azur | 1997 | 43.826, 6.226 | à compléter |
| Parc naturel régional du Perche | Centre-Val de Loire, Normandie | 1998 | 48.397, 0.671 | à compléter |
| Parc naturel régional de l'Avesnois | Hauts-de-France | 1998 | 50.162, 3.867 | à compléter |
| Parc naturel régional Périgord-Limousin | Nouvelle-Aquitaine | 1998 | 45.557, 1.004 | à compléter |
| Parc naturel régional du Gâtinais français | Île-de-France | 1999 | 48.400, 2.467 | à compléter |
| Parc naturel régional des Causses du Quercy | Occitanie | 1999 | 44.649, 1.567 | à compléter |
| Parc naturel régional de Guyane | Guyane | 2001 | 4.933, -52.333 | à compléter |
| Parc naturel régional des Monts d'Ardèche | Auvergne-Rhône-Alpes | 2001 | 44.634, 4.259 | à compléter |
| Parc naturel régional de la Narbonnaise en Méditerranée | Occitanie | 2003 | 43.017, 2.967 | à compléter |
| Parc naturel régional Oise-Pays de France | Hauts-de-France, Île-de-France | 2004 | 49.184, 2.563 | à compléter |
| Parc naturel régional des Pyrénées catalanes | Occitanie | 2004 | 42.509, 2.122 | à compléter |
| Parc naturel régional de Millevaches en Limousin | Nouvelle-Aquitaine | 2004 | 45.785, 1.995 | à compléter |
| Parc naturel régional des Alpilles | Provence-Alpes-Côte d'Azur | 2007 | 43.783, 4.817 | à compléter |
| Parc naturel régional des Pyrénées Ariégeoises | Occitanie | 2009 | 43.000, 1.433 | à compléter |
| Parc naturel régional des Ardennes | Grand Est | 2011 | 49.900, 4.650 | à compléter |
| Parc naturel régional des Préalpes d'Azur | Provence-Alpes-Côte d'Azur | 2012 | 43.805, 6.939 | à compléter |
| Parc naturel régional du Marais poitevin | Pays de la Loire, Nouvelle-Aquitaine | 2014 | 46.322, -0.586 | à compléter |
| Parc naturel régional du Golfe du Morbihan | Bretagne | 2014 | 47.650, -2.750 | à compléter |
| Parc naturel régional des Baronnies provençales | Auvergne-Rhône-Alpes, Provence-Alpes-Côte d'Azur | 2015 | 44.416, 5.268 | à compléter |
| Parc naturel régional de la Sainte-Baume | Provence-Alpes-Côte d'Azur | 2017 | 43.317, 5.717 | à compléter |
| Parc naturel régional de l'Aubrac | Auvergne-Rhône-Alpes, Occitanie | 2018 | 44.617, 2.983 | à compléter |
| Parc naturel régional Médoc | Nouvelle-Aquitaine | 2019 | 45.150, -0.822 | à compléter |
| Parc naturel régional Baie de Somme - Picardie maritime | Hauts-de-France | 2020 | 50.100, 1.833 | voir section prioritaires ci-dessus |
| Parc naturel régional du Mont-Ventoux | Provence-Alpes-Côte d'Azur | 2020 | 44.100, 5.170 | à compléter |
| Parc naturel régional Corbières-Fenouillèdes | Occitanie | 2021 | 42.910, 2.523 | à compléter |
| Parc naturel régional du Doubs Horloger | Bourgogne-Franche-Comté | 2021 | 47.200, 6.750 | à compléter |
| Parc naturel régional Vallée de la Rance - Côte d'Émeraude | Bretagne | 2024 | 48.442, -2.039 | à compléter |
| Parc naturel régional Comminges Barousse Pyrénées | Occitanie | 2026 | 43.015, 0.804 | à compléter |

Note : les départements ne sont pas listés ici (non repris systématiquement par la
source Wikipédia consultée) ; à ajouter lors d'un audit ultérieur si nécessaire pour
la carte du jeu.

## Autre zone candidate hors parcs officiels

La forêt de Brocéliande (forêt de Paimpont, Ille-et-Vilaine), citée comme zone
candidate dans GAME_DESIGN.md §3, n'est **pas** un parc officiel (absente des 60
PNR et des 11 parcs nationaux) : voir sa fiche complète dans la section « Zones
candidates prioritaires hors parcs nationaux » ci-dessus, avec cette précision.

## Prochaines étapes

1. Compléter les espèces des 52 PNR restants (non prioritaires ici), zone par zone,
   en réutilisant la méthode des sections prioritaires (site officiel du
   gestionnaire + INPN/LPO/UICN, jamais une fréquence inventée).
2. Vérifier les départements précis de chaque PNR si la carte du jeu en a besoin.
3. Avant tout import dans `data/real/` : revérifier individuellement chaque espèce
   (licence de la source, caractère sensible/protégé, confirmation de présence),
   comme fait pour les 3 zones déjà validées (`data/AUDIT_SOURCES.md`).
4. Décider si les 3 parcs nationaux d'outre-mer (Guadeloupe, Guyane, Réunion)
   entrent dans la portée du jeu (actuellement centré sur la France métropolitaine)
   avant d'aller plus loin sur leurs espèces endémiques.
5. Envisager, dans une passe ultérieure, les réserves naturelles indépendantes des
   parcs, les parcs naturels marins et les ZNIEFF si le jeu veut dépasser le
   périmètre des grands parcs nationaux/régionaux.

## Complément 2026-12-03 — zones Grand Est (Montagne de Reims, Vosges du Nord, Forêt d'Orient)

Objectif : porter ces 3 zones (déjà validées en P0/P1 mais trop pauvres, notamment
en arbres) à ~10 espèces chacune, priorité absolue aux arbres. Méthode identique à
celle déjà utilisée pour Montagne de Reims/Vosges du Nord dans `AUDIT_SOURCES.md` :
GBIF `occurrence/search` avec `geoDistance=<lat>,<lng>,15km`, `country=FR`,
`hasCoordinate=true`, requête par règne (`kingdomKey=6` Plantae) ou par classe
(`classKey=212` Aves, `classKey=216` Insecta), facette `speciesKey`/`year` pour
obtenir un total d'occurrences et une plage d'années — jamais une fréquence ou un
effectif local inventé. Toutes les requêtes datent du 2026-12-03.

### Montagne de Reims (49.072, 3.97) — déjà 3 espèces, +7 proposées

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Fraxinus excelsior* L. | Frêne commun | arbre | 1674 occurrences GBIF (1953-2024) dans un rayon de 15 km — essence la plus signalée des ligneux de la zone | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |
| *Carpinus betulus* L. | Charme | arbre | 1084 occurrences GBIF (1961-2025), rayon 15 km | idem |
| *Quercus robur* L. | Chêne pédonculé | arbre | 1018 occurrences GBIF (1961-2026), rayon 15 km (espèce déjà utilisée pour Forêt d'Orient, présence distincte confirmée ici aussi) | idem |
| *Betula pendula* Roth | Bouleau verruqueux | arbre | 1089 occurrences GBIF (1961-2023), rayon 15 km | idem |
| *Sitta europaea* Linnaeus, 1758 | Sittelle torchepot | oiseau | 864 occurrences GBIF (1978-2026), rayon 15 km | idem |
| *Garrulus glandarius* (Linnaeus, 1758) | Geai des chênes | oiseau | 656 occurrences GBIF (1978-2026), rayon 15 km | idem |
| *Vanessa atalanta* (Linnaeus, 1758) | Vulcain | insecte | 296 occurrences GBIF (2006-2026), rayon 15 km | idem |

Limites : les comptages GBIF reflètent l'effort d'observation opportuniste (citoyen),
pas une densité réelle — cohérent avec le `statut: "non_estime"` déjà utilisé pour
cette zone. Aucune espèce incertaine écartée cette fois (contrairement à la Brière/
Landes de Gascogne) : toutes les espèces ci-dessus ont un comptage GBIF direct et
individualisé dans le rayon de 15 km.

### Vosges du Nord (48.8606, 7.32) — déjà 7 espèces, +3 proposées

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Fagus sylvatica* L. | Hêtre | arbre | 2032 occurrences GBIF (1831-2024), rayon 15 km — largement la 1ère essence par nombre de signalements, devant le chêne sessile déjà importé (1015) | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |
| *Picea abies* (L.) H.Karst. | Épicéa commun | arbre | 965 occurrences GBIF (1950-2026), rayon 15 km | idem |
| *Milvus milvus* (Linnaeus, 1758) | Milan royal | oiseau | 365 occurrences GBIF (1979-2026), rayon 15 km — nettement moins signalé que les passereaux communs de la zone, cohérent avec un rapace à densité plus faible | idem |

Limites : aucune réserve supplémentaire.

### Forêt d'Orient (48.2739, 4.3703) — déjà 8 espèces, +2 proposées

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Carpinus betulus* L. | Charme | arbre | 883 occurrences GBIF (1987-2026), rayon 15 km | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |
| *Ardea cinerea* Linnaeus, 1758 | Héron cendré | oiseau | 1009 occurrences GBIF (1978-2026), rayon 15 km — cohérent avec les grands étangs du parc (habitat caractéristique) | idem |

Limites : aucune réserve supplémentaire.

### Résumé pour intégration (`data/real/`)

Abondance locale indicative pour `rareteAffichee` (déduite du rang/volume GBIF dans
chaque zone, jamais un chiffre de population) :

**Arbres (priorité) :**
- Montagne de Reims : Frêne commun → très commun/dominant (1er) ; Charme → commun ;
  Chêne pédonculé → commun ; Bouleau verruqueux → commun.
- Vosges du Nord : Hêtre → très commun/dominant (1er, devant le chêne sessile déjà
  tres_commun) ; Épicéa commun → commun.
- Forêt d'Orient : Charme → commun.

**Oiseaux :**
- Montagne de Reims : Sittelle torchepot → commun ; Geai des chênes → commun.
- Vosges du Nord : Milan royal → peu commun/localisé (rapace, densité plus faible).
- Forêt d'Orient : Héron cendré → commun (grands étangs).

**Insectes :**
- Montagne de Reims : Vulcain → commun.

Total après intégration : Montagne de Reims 3→10, Vosges du Nord 7→10,
Forêt d'Orient 8→10.

## Complément 2026-12-03 — Brière, Landes de Gascogne, Baie de Somme, Brocéliande

Recherche ciblée pour corriger un déficit d'arbres (notamment Brière : zéro arbre
sourcé à ce jour) et compléter vers l'objectif de ~10 espèces/zone. Résultat
**partiel** : la Brière reste sans arbre confirmé à l'espèce malgré plusieurs
pistes explorées ; les autres zones gagnent quelques espèces solidement sourcées.

### Brière — toujours aucun arbre confirmé à l'espèce (déficit non résolu)

Pistes explorées sans aboutir à une confirmation exploitable :
- Fiche ZNIEFF 520008763 « Les Faillies Brières » : l'habitat 44.9 (bois
  marécageux d'Aulne, de Saule et de Myrte des marais) ne couvre qu'environ 10 %
  du site ; l'onglet « espèces » (liste nominative par taxon) n'a pas pu être
  récupéré par recherche web (page dynamique, non indexée).
- Document du Conservatoire botanique national de Brest (typologie des
  végétations Bretagne/Pays de la Loire, Delassus et al. 2017) : traite de la
  méthode de cartographie par séries de végétation, pas d'une liste d'espèces
  Brière nommément confirmées dans les extraits accessibles.
- Atlas de la Biodiversité Communale (ABC) du PNR Brière, rapport technique
  La Baule-Escoublac/Mesquer-Quimiac (2023, [abc.naturefrance.fr](https://abc.naturefrance.fr/sites/default/files/2023-10/RAPPORT%20TECHNIQUE_ABC_LA%20BAULE%20ESCOUBLAC_BD.pdf), consulté 2026-12-03) : couvre la flore parmi 8 groupes
  taxonomiques pour ces 2 communes du parc, mais le PDF complet n'a pas pu être
  lu en détail (recherche web par extraits seulement) — **piste la plus
  prometteuse pour une prochaine passe**, nécessite une lecture directe du PDF.

**Conclusion** : ne rien importer pour l'instant plutôt que de forcer une
attribution douteuse (cohérent avec l'exclusion déjà actée de l'Aulne/Saule non
identifiés à l'espèce exacte). Le déficit d'arbre de la Brière reste ouvert.

### Landes de Gascogne — 2 oiseaux supplémentaires solidement sourcés

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Numenius arquata* | Courlis cendré | oiseau | Espèce patrimoniale réapparue dans le massif forestier après les incendies de 2022 (destruction de la monoculture de pin maritime, habitat rouvert) ; un des 3 individus recensés observé près de Belin-Béliet (Gironde, dans le massif des Landes de Gascogne) ; un précédent retour similaire documenté après les incendies de 1949 | [Reporterre, « Après les incendies en Gironde, le retour inespéré d'un oiseau disparu »](https://reporterre.net/Apres-les-incendies-en-Gironde-le-retour-inespere-d-un-oiseau-disparu), 2026-06-19 (consulté 2026-12-03) |
| *Curruca undata* (= *Sylvia undata*) | Fauvette pitchou | oiseau | Citée dans le même reportage parmi les espèces de landes humides revenues après les incendies de 2022, avec la cisticole des joncs et le pipit rousseline (non retenus ici, cités seulement en passant sans détail propre) | idem |

Les 3 oiseaux précédemment exclus (Spatule blanche, Cigogne blanche, Gorgebleue
à miroir — source touristique seulement) n'ont pas pu être revalidés par une
source parc/INPN dans cette passe ; ils restent exclus. Aucun 2e arbre
supplémentaire trouvé avec une source solide (lande à bruyère/ajonc = arbustes
bas, pas de nom d'espèce d'arbre vérifié au-delà du pin maritime déjà importé).

Limite : l'attribution géographique au périmètre exact du parc (plutôt qu'au
massif forestier des Landes de Gascogne au sens large, qui déborde le parc) n'a
pas été vérifiée commune par commune pour Belin-Béliet — à confirmer avant
import définitif, même si la commune est notoirement associée au cœur du massif.

### Baie de Somme - Picardie maritime — 2e essence candidate (à vérifier avant import)

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Fagus sylvatica* | Hêtre | arbre | 64 % de la surface boisée de la forêt domaniale de Crécy-en-Ponthieu (aménagement ONF 2009-2028, confirmé par la fiche de synthèse 2024) ; essence très largement dominante de cette forêt | [Fiche de synthèse ONF Crécy-en-Ponthieu](https://onf.fr/++amgt++A000185C/++zfiles++64e78ffd) (consulté 2026-12-03) |
| *Quercus* sp. (« chêne indigène », espèce exacte non précisée par la fiche) | Chêne (indigène) | arbre | 21 % de la surface boisée, même document | idem |

Limite **importante** : la commune de Crécy-en-Ponthieu est mentionnée comme
membre du parc par une source secondaire (annuaire des mairies de
l'arrondissement d'Abbeville), pas encore confirmée par le décret de classement
2020-913 lui-même ou le site officiel du parc — **à vérifier avant import**. Le
chêne n'est pas identifié à l'espèce exacte (chêne pédonculé vs sessile), donc
seul le Hêtre serait éventuellement importable en l'état, et seulement après
confirmation du périmètre.

### Brocéliande (forêt de Paimpont) — correction importante, pas de nouvelle espèce

**Correction à la recherche précédente** : la fiche ZNIEFF 530005979, utilisée
dans la recherche initiale pour évaluer Pernis apivorus/Dendrocoptes
medius/Regulus ignicapilla, correspond en réalité à la **Forêt de Duault**
(autre massif breton), **pas** à la forêt de Paimpont. La bonne fiche pour
Paimpont est la ZNIEFF **530030182** (« Forêt de Paimpont », 10 135 ha). Ces 3
oiseaux restent donc à juste titre exclus (l'attribution était déjà incertaine,
elle s'avère en fait erronée). La liste d'espèces de la fiche 530030182 n'a pas
pu être récupérée par recherche web (page dynamique) dans cette passe — à
reprendre avec une lecture directe de la fiche INPN ou de son PDF. Aucune
espèce supplémentaire ajoutée pour cette zone.

Limites générales de ce complément : recherche par extraits web uniquement (pas
de lecture directe de PDF volumineux ni des pages INPN dynamiques), donc
plusieurs pistes documentées ici restent à approfondir avant une prochaine
passe d'import.

### Recherche approfondie arbre Brière (2026-12-03, suivi)

Les pistes ABC/INPN de la passe précédente se sont révélées inaccessibles dans
cette passe aussi : `naturefrance.fr` (qui héberge `abc.naturefrance.fr`)
répond « Services temporairement interrompus » (site hors ligne), et
`inpn.mnhn.fr/zone/znieff/520008763` (tous onglets) renvoie une erreur serveur
500 — ce ne sont pas des refus d'accès mais des indisponibilités du site
source lui-même au moment de la recherche, à retenter plus tard.

Méthode de repli : GBIF `occurrence/search`, `geoDistance=47.371944,-2.214167,15km`,
`country=FR`, requête par nom scientifique exact (même méthode que le
complément Grand Est ci-dessus). Toutes les requêtes datent du 2026-12-03.

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Quercus robur* L. | Chêne pédonculé | arbre | 147 occurrences GBIF (1992-2026), rayon 15 km autour du centre du parc — cohérent avec le bocage qui entoure la Grande Brière (le parc n'est pas que la tourbière, aussi des communes bocagères en périphérie) | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |
| *Alnus glutinosa* (L.) Gaertn. | Aulne glutineux | arbre | 53 occurrences GBIF (2001-2024), rayon 15 km — confirme à l'espèce exacte le genre *Alnus* déjà repéré (mais non confirmé) via la fiche ZNIEFF 520008763 (habitat « bois marécageux d'Aulne, de Saule et de Myrte des marais ») ; espèce écologiquement caractéristique des boisements humides de Brière (aulnaie marécageuse) | idem |

**Recommandation** : *Quercus robur* (147 occurrences, déjà utilisé avec succès
comme arbre « commun » à Forêt d'Orient et Volcans d'Auvergne) est le candidat
le plus solide pour résoudre le déficit critique — rareté ludique indicative
« commun ». *Alnus glutinosa* est thématiquement plus caractéristique de la
zone humide elle-même (aulnaie-saulaie du marais) mais avec un comptage GBIF
plus faible — rareté ludique indicative « peu commun » si les deux sont
importés, ou « commun » si importé seul. Les deux sont de vraies espèces
individuellement sourcées, pas une invention ni un genre non résolu : le
déficit de la Brière peut désormais être levé avec l'un ou l'autre (idéalement
les deux, pour varier).

### Landes de Gascogne — suivi (2026-12-03)

Vérification croisée GBIF (même méthode, `geoDistance=44.489722,-0.790556,15km`,
`country=FR`) des 3 oiseaux précédemment exclus (source touristique seule) :

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Ciconia ciconia* (Linnaeus, 1758) | Cigogne blanche | oiseau | 56 occurrences GBIF (2007-2021), rayon 15 km — confirme indépendamment la présence locale au-delà de la source touristique initiale | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |
| *Quercus robur* L. | Chêne pédonculé | arbre | 510 occurrences GBIF (2000-2024), rayon 15 km — 2e essence très solidement documentée aux côtés du pin maritime déjà importé (bocage/vallées humides du massif, à distinguer de la pinède pure) | idem |

*Platalea leucorodia* (2 occurrences GBIF seulement) et *Luscinia svecica* (3
occurrences) restent insuffisamment confirmés dans ce rayon — toujours exclus.

**Recommandation** : *Ciconia ciconia* → rareté ludique « peu commun » (56 obs,
nettement moins que les espèces déjà « communes » de la zone) ; *Quercus robur*
→ « très commun » (510 obs, dépasse largement le pin maritime en comptage
GBIF brut, même si celui-ci reste l'essence paysagère dominante selon la
source officielle du parc — les deux peuvent coexister en « très commun »).
Avec ces 2 espèces + les 2 du complément précédent (Courlis cendré, Fauvette
pitchou), la zone passe de 4 à 8 espèces — encore 2 sous l'objectif de 10,
à compléter dans une prochaine passe (faune-aquitaine.org non consulté ici,
piste restante).

## Complément 2026-12-03 — clôture Brière/Landes de Gascogne/Brocéliande

Dernière passe pour atteindre ~10 espèces sur les 3 zones encore sous
l'objectif. Méthode : GBIF `occurrence/search`, `geoDistance=<lat>,<lng>,15km`,
`country=FR`, facette `year` — même méthode que les compléments précédents.
Piste complémentaire explorée pour la Brière : Tillier P. (1994), « Les
Odonates du Parc Naturel Régional de Brière et des régions limitrophes »,
*Martinia* ([PDF](https://martinia.insectes.org/wp-content/uploads/2024/12/2947.pdf))
— article de référence recensant 37 espèces d'odonates sur 34 stations du parc
en 1994, confirmant que le marais de Brière est riche en odonates (cohérent
avec le candidat retenu ci-dessous), mais le PDF n'a pas pu être lu en détail
ici (téléchargement forcé par le serveur plutôt qu'affichage, pas de lecture
directe possible dans cette passe) — les espèces nommées ci-dessous viennent
donc uniquement de la vérification GBIF individuelle, pas de cet article.

### Brière (47.371944, -2.214167) — +3 espèces, priorité insectes (zone à 0 avant cette passe)

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Anax imperator* Leach, 1815 | Anax empereur | insecte | 48 occurrences GBIF (1986-2026), rayon 15 km | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |
| *Libellula depressa* Linnaeus, 1758 | Libellule déprimée | insecte | 37 occurrences GBIF (1989-2026), rayon 15 km | idem |
| *Circus aeruginosus* (Linnaeus, 1758) | Busard des roseaux | oiseau | 405 occurrences GBIF (1981-2026), rayon 15 km — très largement le meilleur comptage de toute la zone, cohérent avec le rapace emblématique des grandes roselières | idem |

Limite : le comptage GBIF reflète l'effort d'observation opportuniste, pas une
densité réelle (cohérent avec le `statut: "non_estime"` déjà utilisé). Zone
portée de 7 à 10 espèces (2 insectes ajoutés : déficit de 0 insecte résolu).

### Landes de Gascogne (44.489722, -0.790556) — +2 espèces

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Pernis apivorus* (Linnaeus, 1758) | Bondrée apivore | oiseau | 228 occurrences GBIF (2008-2021), rayon 15 km | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |
| *Anax imperator* Leach, 1815 | Anax empereur | insecte | 743 occurrences GBIF (1989-2023), rayon 15 km — comptage très élevé, 2e insecte de la zone aux côtés du gomphe à crochets déjà importé | idem |

Zone portée de 8 à 10 espèces — objectif atteint.

### Brocéliande / forêt de Paimpont (48.019, -2.169) — +1 espèce

| Nom scientifique | Nom français | Catégorie | Statut/rareté (sourcé) | Source |
|---|---|---|---|---|
| *Strix aluco* Linnaeus, 1758 | Chouette hulotte | oiseau | 127 occurrences GBIF (1968-2026), rayon 15 km | GBIF occurrence/search, geoDistance 15km (consulté 2026-12-03) |

Zone portée de 9 à 10 espèces — objectif atteint. (*Columba palumbus*, 1567
occurrences, aussi vérifié et solide, mais écarté au profit de la chouette
hulotte, plus caractéristique d'une forêt légendaire que le pigeon ramier —
choix éditorial, pas une question de source.)
