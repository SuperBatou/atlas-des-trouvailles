# Audit des sources — P0

Dernière mise à jour : 2026-11-28. Résume l'accès, la licence et les limites de chaque
source candidate listée dans [GAME_DESIGN.md](../GAME_DESIGN.md) §7. À revérifier
périodiquement (sites et API évoluent).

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

**Conséquence pour P1** : démarrer avec Forêt d'Orient comme zone la mieux outillée
pour sourcer des espèces attestées rapidement ; traiter Montagne de Reims et Vosges du
Nord par dépouillement des PDF ABC/ZNIEFF (plus lent, à prévoir en tâche dédiée).

## Espèces attestées importées (P0, données réelles)

Trois premières entrées dans `data/real/`, une par catégorie (feuille, plume, insecte),
sourcées sur l'Observatoire de la Biodiversité du Parc de la Forêt d'Orient :

| Taxon | Catégorie | Observations | Communes | Période | Fiche |
|---|---|---|---|---|---|
| *Quercus robur* (Chêne pédonculé) | feuille | 212 | 37 | 1996–2026 | [espece/116759](https://biodiversite.pnr-foret-orient.fr/espece/116759) |
| *Turdus merula* (Merle noir) | plume | 3399 | 50 | 1996–2026 | [espece/4117](https://biodiversite.pnr-foret-orient.fr/espece/4117) |
| *Coccinella septempunctata* (Coccinelle à 7 points) | insecte | 20 | 10 | 2019–2025 | [espece/11165](https://biodiversite.pnr-foret-orient.fr/espece/11165) |

Ces comptages sont des **signalements opportunistes** (`indiceSignalement`), pas des
fréquences statistiques : `statut: "non_estime"` dans `data/real/occurrences.json`,
conformément à GAME_DESIGN.md §7 (ne jamais transformer un effectif brut en probabilité
de rencontre). Aucun `codeTaxref` n'est renseigné : les identifiants `/espece/{id}` de
ce portail sont propres à l'Observatoire, pas à TAXREF — à faire vérifier/compléter
lors d'un audit TAXREF direct. Aucun poids ludique (`EncounterWeight`) n'a été calibré :
`data/real/encounter-weights.json` reste vide jusqu'à une calibration par simulation (P2).

## Prochaines étapes d'audit

1. Confirmer l'accès et la licence exacts de TAXREF (API actuelle) et d'Oiseaux de
   France avant de s'y appuyer.
2. Dépouiller les rapports ABC (Montagne de Reims, Vosges du Nord) pour en extraire des
   espèces attestées sourcées, comme fait ici pour Forêt d'Orient.
3. Vérifier les périmètres officiels des 3 zones (géométries) auprès des PNR ou de
   l'INPN avant toute carte interactive précise.
4. Avant d'ajouter des espèces protégées/sensibles, relire les règles de non-diffusion
   de localisation (art. L124-4 du code de l'environnement, citées par le PNR Forêt
   d'Orient).
