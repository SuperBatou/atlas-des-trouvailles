# L’Atlas des Trouvailles

Version 0.1 — 28 novembre 2026 — cahier des charges de conception pour Claude Code.
Nom de travail ; jeu navigateur personnel. Ce document consolide les demandes utilisateur et les propositions discutées, sans prétendre que des données naturalistes ont déjà été importées.

## 1. Vision et exigences utilisateur

Un jeu instructif, beau, coloré, à direction artistique originale, mêlant collection, progression incrémentale (idle), exploration et rangement. Le joueur parcourt une carte interactive de France, sélectionne des espaces naturels réels et y envoie des expéditions automatiques ou y fouille lui-même, par exemple en jouant à des scènes d'objets cachés. Les trouvailles représentent des espèces qui sont réellement présentes dans les lieux concernés. Feuilles dans un herbier, insectes dans des boîtes entomologiques, plumes dans des classeurs : la collection grandit et devient une encyclopédie scientifique illustrée. Plusieurs raretés reflètent les fréquences de rencontre réelles, documentées et sourcées. Une fois le premier exemplaire possédé et rangé, les doublons peuvent être revendus ; les gains financent les améliorations du matériel, du nombre, de la capacité et de la qualité des expéditions, y compris la détection des trouvailles rares.

Piliers : explorer, trouver, collectionner, ranger, apprendre, améliorer. Le plaisir vient de la curiosité, pas uniquement des chiffres. Ambiance cozy, sans pression ; solo envisagé, sans monétisation imposée.

## 2. Boucle de jeu

Carte → zone/microhabitat → expédition ou recherche manuelle → sacoche → découverte et identification → rangement du premier exemplaire → fiche encyclopédique → doublons revendables → améliorations → nouvelles explorations.

Au retour d'une expédition, ouverture façon booster avec révélation des trouvailles, indication « Nouvelle découverte ! », nom, rareté et animation adaptée. Récapitulatif des gains et expéditions réalisées pendant l'absence. Vente manuelle individuelle/en lot ; auto-vente optionnelle à débloquer, uniquement pour les doublons éligibles. Possibilité de conserver des doubles pour décorations et compositions. Aucun premier exemplaire rangé ne doit pouvoir être vendu accidentellement. Les bonus de collection complétée sont une piste à tester.

## 3. Carte et milieux réels

Carte stylisée de la France, zoom, repères interactifs ; parcs naturels régionaux et nationaux, forêts, lacs, étangs, marais, montagnes, littoraux, réserves, bocages et vallées. Zones candidates (périmètres et données à vérifier) : Montagne de Reims, Forêt d’Orient, Baie de Somme, Brocéliande, Camargue, Vosges du Nord, Volcans d’Auvergne, Brière, Landes de Gascogne. Une zone pilote locale avant extension. Chaque zone affiche milieu, saison, conditions, familles d'espèces, difficulté, collection et rareté potentielle. Microhabitats possibles : sous-bois, clairière, litière, mare, sentier, rive, prairie, roselière, pinède, vieille souche. Les zones ne sont pas de simples changements de décor : leurs catalogues doivent différer selon les données.

## 4. Deux modes d'exploration

### Manuelle
Scène illustrée originale du lieu, jeu d'objets cachés (hidden object). Repérer feuille, plume, coléoptère sur souche ou champignon dans mousse ; examiner les microhabitats, zoom/loupe, suivre empreintes, feuilles grignotées, cocons ou autres indices. Interactions virtuelles non destructives. Recherche sans chrono obligatoire ; l'observation attentive récompense le joueur. Éviter une répétition mécanique en variant les positions, indices et scènes. Une piste : outils qui révèlent des éléments difficiles à observer, sans garantir une trouvaille rare.

### Idle
Choix destination, équipement, durée et assistant. Chaque expédition produit des tentatives de découverte, éventuellement points de recherche ou indices. Quantité, vitesse, nombre simultané, retour automatique et renouvellement améliorables. Résolution hors ligne selon timestamps, sauvegarde et plafond éventuel explicite ; éviter double attribution après rechargement. Une expédition ne peut produire que des espèces compatibles avec sa zone, son habitat et sa période. Les saisons de jeu (réelles ou accélérées) restent à décider ; prévoir des possibilités de compléter sans attendre une année entière.

## 5. Collections et rangement

- Herbier : feuilles, fleurs, graines, fougères, fruits secs, cônes ; ex. feuilles de chêne ou de hêtre (illustrations à vérifier).
- Boîtes entomologiques : représentations d'insectes, mues, ailes et indices, épingles stylisées.
- Classeurs à plumes : représentations de plumes par espèce, taille, couleur, habitat.
- Cabinet, plus tard : coquilles, empreintes, écorces, bois, pierres/minéraux, champignons, traces et observations photographiques.

Glisser-déposer souris/tactile avec alternative accessible (sélection + emplacement), alignement satisfaisant, sons doux facultatifs, petites animations, liberté de disposition. Tri par taxonomie, forme, couleur, saison, habitat ou zone. Agrandissement des contenants, mobilier et personnalisation ; éviter que les limites de stockage détruisent automatiquement les objets. Première découverte rangée valide l'entrée encyclopédique ; la collection permanente et les exemplaires revendables sont distincts.

Variantes naturelles optionnelles : feuille printanière/estivale/automnale, galles, plumage, sexe, stade de développement, formes documentées. Pas de variantes biologiques fantaisistes. Définir l'identité du doublon (espèce + type de trouvaille + variante) pour éviter les pertes.

## 6. Encyclopédie

Fiche courte, illustrée, lecture en couches : nom français, nom scientifique, identifiant taxonomique stable, classification, description, milieu, répartition géographique, saison, indice observé, anecdote sourcée, espèces proches et confusions éventuelles, état de conservation et protection. Carte agrégée sans coordonnées sensibles. Sources et dates accessibles. Statistiques de complétion et filtres par famille, région, milieu et rareté. Apprentissage par le jeu, aucun quiz scolaire obligatoire. Les objets peuvent correspondre à une espèce sans être identifiables avec certitude à partir d'un indice réel ; expliciter les limites dans les fiches.

## 7. Rareté et validité scientifique

Six niveaux proposés (couleur + libellé pour accessibilité) : très commun gris, commun vert, peu commun bleu, rare violet, très rare ambre, exceptionnel rose. Niveau dépendant du taxon, de la zone, de l'habitat et éventuellement de la saison et du type de trouvaille. Distinguer présence réelle, abondance/occupation, fréquence d'observation, détectabilité, probabilité ludique et statut de menace/protection. Une espèce fréquente n'est pas forcément facile à observer ; rencontrer un oiseau n'est pas équivalent à trouver sa plume. La rareté nationale ne remplace pas la rareté locale.

### Sources candidates (à vérifier, pas de données téléchargées à ce stade)
- TAXREF : https://taxref.mnhn.fr/taxref-web/ — taxonomie et identifiants.
- INPN/OpenObs : https://openobs.mnhn.fr/ — occurrences naturalistes.
- GBIF : https://www.gbif.org/ — occurrences complémentaires, provenance et licences par jeu.
- IGN inventaire forestier : https://inventif.ign.fr/ — données forestières et fréquences d'essences à l'échelle pertinente.
- Oiseaux de France : https://oiseauxdefrance.org/ — répartition et phénologie selon données accessibles.
- Vigie-Nature : https://www.vigienature.fr/ — programmes de suivi standardisé.
- Explorer les jeux de données officiels de périmètres d'espaces naturels, inventaires et atlas régionaux pertinents ; vérifier modalités d'accès, licences et attribution.

### Pipeline proposé
1. Définir géométries de zones, identifiants TAXREF, types d'habitats et périodes.
2. Importer des jeux autorisés, versionnés et sourcés ; conserver date, licence, identifiant, couverture et protocole.
3. Nettoyer doublons, coordonnées imprécises, taxons incertains, observations hors zone et données incompatibles ; ne pas transformer absence d'observation en preuve d'absence.
4. Préférer des fréquences issues de relevés avec effort documenté (ex. proportion de relevés comparables où l'espèce est présente). Pour les données opportunistes, utiliser seulement des indices de signalement documentés avec prudence, jamais les effectifs bruts comme probabilités de rencontre. Documenter confiance, échelle et période. Statut « non estimé » si insuffisant ; exclure des raretés scientifiques non validées.
5. Définir des seuils justifiés par groupe/protocole, vérifier avec sources ou expertise, conserver version de l'estimation. Pas de taux de drop présentés comme statistiques officielles.
6. Calibrer un poids ludique distinct pour chaque candidat documenté ; tenir compte de l'habitat, saison et type de trouvaille. Matériel = amélioration de détectabilité ou nombre de tentatives ; ne modifie ni présence ni rareté scientifique. Respecter les espèces sensibles, sans diffusion de localisations précises.

Exemple conceptuel, non scientifique : une sacoche de 3 trouvailles en 30 min, améliorée à 5/8/12 ; chances de rareté et coûts à déterminer par simulations, pas à figer maintenant. Ne pas utiliser ces chiffres pour prétendre représenter la biodiversité réelle.

## 8. Économie et amélioration incrémentale

Monnaie virtuelle issue surtout de la vente des doublons. Barème croissant selon rareté et éventuellement variante, à équilibrer. Pas de vente réelle d'espèces ; les représentations, observations et répliques virtuelles sont au cœur du jeu. Les espèces protégées sont traitées pédagogiquement ; ne pas encourager leur collecte dans la nature.

Catalogue envisagé (5–10 niveaux par équipement si pertinent, prix et effets à tester) :

| Équipement | Effet |
|---|---|
| Sacoche / sac de terrain / sac professionnel | Nombre de trouvailles par retour |
| Jumelles / optiques | Détection d'oiseaux difficiles à observer |
| Loupe / microscope | Détection et identification de petits organismes |
| Guides naturalistes | Identification et recherche ciblée |
| Transport | Réduction de durée et accès à de nouvelles zones |
| Assistants | Expéditions simultanées, renouvellement automatique |
| Pièges photo | Observations passives, notamment nocturnes |
| Mobilier | Capacité et personnalisation du rangement |
| Outils spécialisés | Meilleure détection par catégorie et microhabitat |

Proposer coûts croissants et rendements maîtrisés ; ne pas laisser le matériel créer des espèces absentes ni rendre les raretés insignifiantes. Contrôler production par heure, gains, délai d'achat, progression et diversité. Sources de points de recherche et prestige muséal facultatives ; limiter les monnaies en MVP. Départ avec quelques zones et équipements simples ; progression vers nouvelles régions, spécialisations, outils, automatisation, collections thématiques et muséum personnel.

Spécialisations : botaniste, ornithologue, entomologiste ; puis mycologue, géologue, mammalogiste, malacologue. Événements saisonniers possibles : migrations, floraisons, émergences d'insectes, couleurs automnales (basés sur données, pas fictifs présentés comme réels).

## 9. Direction artistique et UX

Originale, belle, colorée : cozy naturaliste/solarpunk, carnet de terrain et cabinet d'histoire naturelle. Palette indicative vert forêt, vert tendre, terre cuite/orange, ambre, bleu et papier chaud. Illustrations botaniques stylisées fidèles aux caractéristiques diagnostiques, décors vivants, matières papier/bois/verre, petits détails de laboratoire. Palette définitive à valider. Inspirations de mécaniques (pas de copie visuelle) : A Little to the Left (rangement), Alba (exploration), Animal Crossing (collection), idle/clicker et boosters TCG. Les illustrations d'espèces doivent être contrôlées ou provenir de sources autorisées.

Écrans : accueil/carte, zone/microhabitats, scène de recherche, expéditions en cours/terminées, ouverture sacoche, inventaire, herbier/boîtes/classeurs, encyclopédie, boutique, statistiques et paramètres. Français, ordinateur et mobile, texte lisible, commandes souris/tactile/clavier, contraste, couleurs non exclusives, mode sons et animations réduits. Pas de punition pour absence.

## 10. Architecture et MVP proposés

Architecture libre, à choisir selon besoin ; privilégier app web locale-first, modules clairs, données et logique séparées, sauvegarde versionnée (IndexedDB ou autre solution adaptée), export/import, tests reproductibles, pas de backend payant inutile. Pas de clés privées dans le navigateur. Modèle conceptuel : Taxon, Source, Zone, Habitat, Occurrence/Estimate, EncounterWeight, CollectibleType/Variant, InventoryEntry, CollectionPlacement, Expedition, Upgrade, Transaction, Save. IDs stables, moteur de tirage testable (seed en tests), journal de transactions et résolution idempotente.

MVP : une zone pilote et trois catégories (feuilles, plumes, insectes), petit catalogue validé, carte interactive, un mode de recherche manuelle, expéditions automatiques et hors ligne, ouverture, rangement, encyclopédie, doublons et vente, boutique et progression. Étendre ensuite vers 6–10 zones candidates. Ne pas lancer des milliers d'espèces avant preuve de faisabilité scientifique et ludique.

## 11. Décisions ouvertes

Nom définitif, DA exacte, stack et hébergement, choix des zones, sources autorisées et effort disponible, seuils des raretés, saison réelle/accélérée, barèmes/prix, nombre d'expéditions et durée, récompenses de collection, variantes, limite offline, objectifs finaux et éventuelle synchronisation multi-appareils. Tout chiffre de gameplay est provisoire tant que non testé.
