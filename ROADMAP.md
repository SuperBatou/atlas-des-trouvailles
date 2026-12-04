# Roadmap — L’Atlas des Trouvailles

Statut : prototype P1 jouable. Voir [README.md](README.md) pour lancer l'app et
[data/AUDIT_SOURCES.md](data/AUDIT_SOURCES.md) pour l'état des données.

## P0 — Socle et données
- [x] Initialiser le dépôt dédié, README, fichiers de conception et commandes de lancement.
- [x] Auditer les sources, licences, méthodes de fréquence et géométries.
- [x] Choisir une zone pilote, quelques espèces réellement attestées dans les trois catégories, types de trouvailles cohérents, illustrations autorisées et fiches sourcées. (11 espèces, Forêt d'Orient + Montagne de Reims ; illustrations encore à faire)
- [x] Définir modèle, provenance, statut non estimé et distinction fréquence/détection/poids ludique.
- [x] Créer import reproductible et validateurs ; séparer fixtures fictives des données réelles. (import encore manuel, pas de scraper automatisé)
- [x] Mettre en place la tranche P0 de `ASSET_PIPELINE.md` : import manuel, Commons, extraction et crédits, validation et manifeste. (30 illustrations réelles importées et affichées en jeu au 2026-12-01, toutes via Wikimedia Commons ; extraction/détourage automatiques et BHL restent en P1)

## P1 — Prototype vertical jouable
- [x] Définir palette et maquettes carte, scène, inventaire et rangement. (palette CSS simple, pas de DA finale)
- [x] Carte de France, zone pilote, microhabitat, premier mini-jeu d'objets cachés. (carte réelle OpenStreetMap, 3 zones jouables : Forêt d'Orient, Montagne de Reims, Vosges du Nord)
- [x] Expédition simple, timer, ouverture de sacoche, tirage pondéré, découverte.
- [x] Choix du mode d'exploration après sélection d'une zone (expédition automatique ou fouille manuelle), fouille manuelle désormais limitée aux espèces réellement attestées de la zone choisie et pondérée par rareté (tirage sans remise, ne garantit plus de montrer toutes les espèces à chaque scène) au lieu d'un mode global toutes zones confondues. (retour utilisateur 2026-11-29)
- [x] Inventaire et rangement (herbier, boîte, classeur), fiche encyclopédique. (plan de travail à glisser-déposer libre/empilable + alternative sélection/clic, retour utilisateur 2026-11-29 : l'ancienne page de rangement "ressemblait trop à une interface web")
- [x] Doublon revendable, plus un comptoir de vente qui accepte aussi un exemplaire jamais rangé si le joueur le choisit délibérément (confirmation en jeu, jamais une popup navigateur), boutique (sac, optique, assistant).
- [x] Sauvegarde/rechargement et progression hors ligne, import/export.

Critères : boucle entière jouable ; aucune espèce non attestée dans les données validées ; aucune revente ACCIDENTELLE de l'unique exemplaire (une vente délibérée reste possible, avec confirmation) ; pas de double récompense après rechargement ; aucune monnaie négative ; interface utilisable souris et tactile.

## P2 — Profondeur idle et finitions
- [ ] Expéditions parallèles/récurrentes, spécialisation, capacité, transport, guides, vente groupée/automatique. (guide de terrain qui réduit la durée, auto-expédition et auto-ouverture de sacoche récurrentes, auto-vente par palier de rareté, clic manuel pour accélérer une expédition en cours (mécanique de clicker) fait ; spécialisation/transport restent à faire — retour utilisateur 2026-11-29 puis 2026-11-30)
- [x] Mini-jeux (mémoire des indices, chasse éclair, expédition à risque en push-your-luck, repérage façon démineur, rythme de terrain, expédition tactique en gestion de ressources/fatigue) qui rapportent des pièces, régions à débloquer avec ces pièces, succès auto-débloqués et quêtes à réclamer, quêtes à paliers (niveaux 1/N à N/N sur plusieurs chaînes : expéditions, découvertes, ventes, mini-jeux). (retour utilisateur 2026-11-30 ; puis 2026-12-01 : un premier lot de mini-jeux supplémentaires jugé trop simple, remplacé par ces 4 mécaniques plus poussées — push-your-luck, déduction façon démineur, rythme, gestion de ressources)
- [x] Loupe de recherche (boutique, catégorie "Recherche") : plus d'indices et moins de leurres à la fouille à la main ; boutique désormais catégorisée (Expédition / Recherche / Automatisation). (retour utilisateur 2026-11-30)
- [x] Booster : animation d'arrivée des cartes corrigée (conflit entre la transition CSS et la transition Svelte), effet de lueur/reflet sur les cartes rare/très rare/exceptionnel, bouton "Passer l'ouverture" (déblocage boutique, catégorie Automatisation) qui envoie le reste direct au plan de travail. Clic d'accélération d'expédition ramené à 1s de base, doublé par niveau de Guide de terrain (au lieu de 4s fixes). (retour utilisateur 2026-12-01)
- [x] Carnet d'expertise (boutique, catégorie "Commerce") : augmente la valeur de vente des doublons par niveau. Carnet de pistes (boutique, catégorie "Recherche") : plus de points cliquables à la fouille manuelle et une chance croissante qu'un nouveau indice apparaisse après chaque clic. (retour utilisateur 2026-12-03)
- [ ] Simuler production, prix, chances et temps de progression ; tester la détection, les distributions et les doublons.
- [ ] Rangement fluide, variantes authentiques, filtres, personnalisation, sons et accessibilité.
- [ ] Tests des sauvegardes, migrations, horloge, transactions, tirages, import scientifique et navigation.
- [ ] Industrialiser la fabrique d'illustrations (BHL, OCR, revue des planches, lots et rapport des manquants) selon `ASSET_PIPELINE.md`.

- [x] Comptes joueurs (pseudo + mot de passe) avec sauvegarde cloud, pour garder sa
  progression sur n'importe quel appareil. (Supabase, optionnel : sans configuration
  le jeu reste jouable sans compte comme avant — voir README.md "Comptes (Supabase)",
  retour utilisateur 2026-11-30)

## P3 — Extension
- [x] Étendre progressivement aux 6–10 zones candidates et nouveaux microhabitats. (6 zones ajoutées 2026-11-30 à partir de data/RECHERCHE_ZONES_ESPECES.md : Camargue, Baie de Somme, Brière, Volcans d'Auvergne, Landes de Gascogne, Brocéliande — les 9 zones candidates de GAME_DESIGN.md §3 ont désormais des espèces réelles ; voir data/AUDIT_SOURCES.md pour les exclusions et les poids non calibrés)
- [x] Porter les 9 zones à 10+ espèces chacune et corriger le déficit d'arbres communs (retour utilisateur 2026-12-03 : trop peu d'espèces dans 3 zones du Grand Est, et plusieurs zones sans arbre de rareté "commun" — la Brière n'en avait même aucun). 16 nouvelles espèces réellement sourcées (GBIF géofiltré + 1 fiche ONF, méthode déjà utilisée pour la zone pilote), voir data/AUDIT_SOURCES.md « Import 2026-12-03 ».
- [x] Ajouter les 8 parcs nationaux métropolitains comme nouvelles zones (Cévennes, Calanques, Port-Cros, Parc national de forêts, Vanoise, Écrins, Mercantour, Pyrénées), 10-12 espèces réellement sourcées chacune (retour utilisateur 2026-12-03 : « ajouter une dizaine de zones et une centaine d'espèces »). 84 espèces au total, voir data/AUDIT_SOURCES.md « Import 2026-12-03 — 8 nouvelles zones ». Parcs ultramarins exclus (portée séparée).
- [ ] Nouvelles familles, cabinet et observations photographiques.
- [ ] Collections thématiques, événements saisonniers documentés, muséum personnel.
- [x] Évaluer hébergement et synchronisation seulement si nécessaire. (comptes + sauvegarde
  cloud ajoutés en P2, voir ci-dessus ; hébergement du jeu lui-même toujours statique)

## Consigne de première session
Lire CLAUDE.md et GAME_DESIGN.md ; faire un plan bref, identifier les décisions indispensables et réaliser P0 puis une tranche verticale de P1. Ne pas inventer de données pour accélérer la mise en ligne.
