# L’Atlas des Trouvailles — Fabrique d’illustrations naturalistes

**Spécification fonctionnelle et technique pour Claude Code · v1.0 · 28 novembre 2026**

Document complémentaire à `GAME_DESIGN.md`, `ROADMAP.md` et `CLAUDE.md`. Il définit un système d’acquisition, d’extraction, de nommage, de contrôle et de publication des illustrations. Les choix techniques ci-dessous sont des propositions à adapter au dépôt existant. Aucune collecte effective ni couverture d'espèces n'est garantie par ce document.

## 1. Objectif et principes non négociables

Créer une « fabrique d’assets » semi-automatique qui transforme des collections naturalistes documentées en images prêtes à utiliser dans le jeu navigateur. Elle doit pouvoir traiter une espèce, une liste d’espèces ou un ouvrage entier. La chaîne doit être reproductible, reprendre après interruption et s'étendre à plusieurs milliers d'illustrations sans intervention manuelle sur chaque étape technique.

L'identité visuelle recherchée est celle d'un muséum ancien réinterprété : aquarelle, gouache, gravure colorée, lithographie et dessin scientifique, sur une interface cozy, colorée et contemporaine. Les couleurs du vivant, les proportions, nervures, motifs et détails anatomiques doivent être respectés. Pas de filtre sépia généralisé, de silhouettes inventées, ni d'images décoratives substituées à des illustrations scientifiques.

- Utiliser en priorité des illustrations historiques authentiques et légalement réutilisables.
- Extraire séparément les spécimens d'une planche : feuilles, plumes, insectes, graines, fruits, etc. ; conserver aussi la planche complète pour l'encyclopédie.
- Nommer chaque image automatiquement d'après l'identifiant taxonomique, le type de spécimen, la variante et la vue, et rendre le nom lisible pour un humain.
- Rendre hommage à l'artiste, à l'ouvrage et à l'institution par un crédit traçable, y compris pour les images libres du domaine public.
- Ne jamais déduire la présence géographique ou la rareté d'une espèce du nombre de ses illustrations disponibles. Ces données relèvent du moteur scientifique distinct du jeu.
- Ne jamais présenter une image générée par IA comme une planche ancienne, un spécimen observé ou une preuve scientifique.
- N'intégrer aux ressources jouables que des assets dont l'identité et les droits ont été validés. En cas de manque, afficher un emplacement neutre ; ne pas inventer d'espèce ou de licence.
- Garder le processus de collecte et de contrôle hors du navigateur public ; les joueurs ne déclenchent pas les API externes.

## 2. Inventaire des besoins graphiques

| Famille | Asset de collection (détouré) | Asset encyclopédique | Détails à conserver |
|---|---|---|---|
| Arbres et plantes | feuille isolée, fruit, graine, fleur | planche botanique ou rameau complet | bord, nervures, lobes, pétiole, disposition |
| Oiseaux | plume isolée, si documentée ; observation illustrée | oiseau entier, idéalement de profil | bec, pattes, plumage, sexe et âge si connus |
| Insectes | individu entier ou mue | planche comparative | antennes, pattes, ailes, motifs ; vue dorsale/latérale |
| Champignons (extension) | sporophore entier | coupe et planche | pied, chapeau, lames/tubes, volve/anneau |
| Mollusques (extension) | coquille ou individu | vues multiples | ouverture, spirale, motifs |
| Mammifères (extension) | empreinte, observation ou trace | individu entier | échelle et type de trace si attestés |
| Minéraux (extension) | échantillon | planche ou photo | structure, échelle, couleur naturelle |

MVP : feuilles, plumes et insectes, pour les espèces du catalogue de la zone pilote validée. L'image d'un oiseau entier n'est pas une image de plume : ce sont deux demandes distinctes. Si la plume est indisponible ou non identifiable au niveau de l'espèce, garder la fiche de l'oiseau mais ne pas publier un faux spécimen de plume. Les variantes authentiques (automne, sexe, stade larvaire, etc.) doivent être sourcées et ne sont pas générées par simple recoloration.

Pour les espèces protégées, les objets du jeu représentent des observations et reproductions virtuelles ; aucun incitatif à prélever dans la nature.

## 3. Sources à connecter

### 3.1 Priorité A — Wikimedia Commons

Première source à intégrer : API publique MediaWiki, images isolées et planches, nombreux ouvrages historiques. Exemples de corpus à chercher par titre et auteur, puis à inscrire dans une liste de collections vérifiées :

- Otto Wilhelm Thomé, *Flora von Deutschland, Österreich und der Schweiz* : botanique européenne.
- Jacob Sturm, *Deutschlands Flora in Abbildungen* : flore.
- Johann Friedrich Naumann / éditions de *Naturgeschichte der Vögel Mitteleuropas* : oiseaux d'Europe centrale.
- John Gould, *The Birds of Europe* : ornithologie.
- Edmund Reitter, *Fauna Germanica. Die Käfer des Deutschen Reiches* : coléoptères.
- *British and European Butterflies and Moths* : planches de lépidoptères, après vérification de l'ouvrage exact et des droits.

Entrée : https://commons.wikimedia.org/ ; API : https://commons.wikimedia.org/w/api.php

Recherche indicative (paramètres encodés par le client HTTP) :

```text
GET https://commons.wikimedia.org/w/api.php
  action=query
  generator=search
  gsrnamespace=6
  gsrsearch="Quercus robur" illustration
  gsrlimit=20
  prop=imageinfo
  iiprop=url|size|mime|sha1|extmetadata
  format=json
  formatversion=2
  maxlag=5
```

Tester les requêtes réelles avant implémentation définitive. Gérer la pagination `continue`, les catégories, les noms synonymes, les langues FR/EN/DE et les résultats portant sur des planches multispécifiques. Pour un fichier connu, utiliser `titles=File:...` et `prop=imageinfo`. Extraire `Artist`, `Credit`, `Attribution`, `LicenseShortName`, `LicenseUrl`, `Copyrighted`, `UsageTerms`, `Restrictions`, `ImageDescription`, ainsi que l'URL de description et l'URL du média quand disponibles. Ces champs peuvent être incomplets et contenir du HTML ; conserver leur forme brute en archive et afficher seulement une version échappée/nettoyée. Les données structurées Commons (dont P180 « représente ») fournissent un indice supplémentaire, pas une preuve suffisante. Un titre seul ne valide jamais le taxon.

Références : https://www.mediawiki.org/wiki/API:Imageinfo ; https://commons.wikimedia.org/wiki/Commons:Machine-readable_data ; https://www.mediawiki.org/wiki/API:Etiquette

### 3.2 Priorité A — Biodiversity Heritage Library (BHL)

Deuxième source majeure : livres naturalistes numérisés, recherche de noms scientifiques dans les pages et planches, corpus d'images présélectionnées sur Flickr.

- Catalogue : https://www.biodiversitylibrary.org/
- Albums : https://www.flickr.com/photos/biodivlibrary/albums/
- API v3 : https://www.biodiversitylibrary.org/docs/api3.html
- Clé : https://www.biodiversitylibrary.org/getapikey.aspx
- Outils et exports : https://about.biodiversitylibrary.org/tools-and-services/developer-and-data-tools/
- Droits : https://about.biodiversitylibrary.org/help/copyright-and-reuse/

Chaîne proposée :
1. Rechercher le nom scientifique accepté et ses synonymes via `GetNameMetadata` (les noms indexés constituent des candidats, pas une identification d'illustration).
2. Récupérer les informations de volume via `GetItemMetadata`, les pages, le titre via `GetTitleMetadata` et la page précise via `GetPageMetadata` (OCR et noms indexés, si disponibles).
3. Prioriser les pages identifiées comme illustrations, planches, ou celles liées à une légende pertinente. Vérifier aussi les pages adjacentes : une planche et ses légendes ne sont pas toujours sur la même page.
4. Récupérer la haute définition via une route documentée, par exemple `https://www.biodiversitylibrary.org/pageimage/{PageID}` (vérifier réponse, disponibilité, résolution et droits). L'OCR n'est pas l'image. Pour le traitement d'un volume, envisager un export JP2 officiel si justifié ; ne pas télécharger tous les livres.
5. Conserver titre, volume, page imprimée et identifiant numérique, année, artiste si connu, auteurs de l'ouvrage, institution de numérisation, statut de droits de l'item et éventuelles restrictions propres à l'image. Un auteur de livre n'est pas nécessairement l'illustrateur.
6. Relier chaque extrait à sa page d'origine et à la zone de recadrage ; ne pas publier toute une planche sous le nom d'une seule espèce sans contrôle.

Utiliser une clé côté outil de traitement seulement. Les métadonnées CC0 de BHL n'impliquent pas que les images soient CC0. Les images BHL Flickr sont une bonne porte d'entrée, mais leur licence et l'item correspondant doivent être contrôlés.

### 3.3 Priorité B — Smithsonian Open Access

https://www.si.edu/openaccess ; https://www.si.edu/openaccess/devtools ; https://www.si.edu/openaccess/faq

API avec clé api.data.gov et données ouvertes en lot. Rechercher par nom scientifique, synonymes et type de média. Préférer illustrations et spécimens bien documentés. Filtrer sur les médias explicitement CC0, et non sur le seul statut des métadonnées. Conserver identifiant du musée, URL, auteur et notice. Complément particulièrement utile pour les herbiers et les collections zoologiques.

### 3.4 Sources secondaires et références

| Source | Utilité | Politique d'import |
|---|---|---|
| [PlantIllustrations.org](https://plantillustrations.org/) | Index d'illustrations botaniques par taxon | Recherche manuelle assistée au départ ; retrouver l'original autorisé. Pas de scraping massif sans autorisation vérifiée. |
| [Gallica](https://gallica.bnf.fr/) | Ouvrages naturalistes français | Vérifier les conditions de réutilisation commerciale, la source et les autorisations ; ne pas activer l'import commercial par défaut. |
| [MNHN](https://www.mnhn.fr/fr/bases-de-donnees-scientifiques-naturalistes) | Herbiers et spécimens scientifiques | Référence morphologique ; importer seulement les médias explicitement autorisés. |
| [Featherbase](https://www.featherbase.info/) | Plumes et vues de référence | Référence, pas de redistribution ou transformation systématique sans licence ou autorisation vérifiée. |
| [iNaturalist](https://www.inaturalist.org/) | Photos de terrain et variantes | Lire la licence de chaque photo, distincte de l'observation. Exclure NC, ND et droits indéterminés du pipeline commercial. |
| [PhyloPic](https://www.phylopic.org/) | Silhouettes, pictogrammes | Asset d'interface, pas une planche scientifique ; vérifier licence par image. |
| [Bird Album](https://birdalbum.com/illustrations/) | Illustrations d'oiseaux potentiellement utiles | Vérifier les conditions, l'origine IA et la fidélité de chaque image avant import. |
| Artvee et autres agrégateurs | Découverte d'ouvrages et d'artistes | Remonter à la collection originale et à sa notice de droits. |

Documentation : [conditions Gallica](https://gallica.bnf.fr/accueil/fr/html/conditions-dutilisation-de-gallica), [licences médias iNaturalist](https://help.inaturalist.org/en/support/solutions/articles/151000169918), [licences Creative Commons](https://creativecommons.org/cc-licenses/).

Ne pas intégrer d'API imaginaire : quand une API officielle ou l'autorisation d'automatiser manque, fournir un import manuel de fichier accompagné de sa fiche de provenance. Tous les connecteurs secondaires sont différés après le MVP. Aucun recours à un moteur de recherche d'images généraliste comme source de droits.

## 4. Taxonomie et nommage automatique

Le point de départ est le catalogue scientifique du jeu, et non les noms des fichiers téléchargés. Utiliser TAXREF (https://taxref.mnhn.fr/taxref-web/) comme référentiel français, versionné. `CD_REF` représente le taxon accepté dans la version utilisée ; conserver aussi le `CD_NOM` de la correspondance d'origine, les synonymes, les noms vernaculaires et l'autorité. GBIF peut aider au rapprochement externe (https://techdocs.gbif.org/en/openapi/v1/species), sans remplacer l'identifiant de référence du catalogue. Refuser les correspondances ambiguës ou seulement au genre pour une demande d'espèce. Les changements taxonomiques doivent être migrés explicitement, jamais silencieusement.

Exemple de convention (les identifiants entre accolades sont des variables, pas de véritables CD_REF) :

```text
{cd_ref}__{genre-espece}__{type}__{variante}__{vue}__{asset_id}.webp
{cd_ref}__quercus-robur__leaf__mature__front__{asset_id}.webp
{cd_ref}__garrulus-glandarius__feather__wing__front__{asset_id}.webp
{cd_ref}__cetonia-aurata__insect__adult__dorsal__{asset_id}.webp
```

- Minuscules ASCII, tirets dans les slugs, double underscore entre champs. `unknown` si un caractère non essentiel est indéterminé, sans inventer de variante. Le type de spécimen doit être confirmé.
- `asset_id` stable, UUID ou identifiant interne attribué à un extrait unique. Plusieurs extraits d'une même source peuvent partager le taxon mais pas l'ID. Les dérivés ont leur propre version et leur taille dans le chemin, pas dans l'identité taxonomique.
- Nom français et nom scientifique complet dans les métadonnées, pas uniquement dans le nom du fichier. Les fichiers bruts utilisent l'identifiant de source et le hash SHA-256 ; ne jamais écraser l'original.
- Ne pas inclure la rareté dans le nom : elle dépend de la zone et de la saison.
- L'association avec une espèce ne prouve pas qu'une plume isolée est identifiable à l'espèce dans la réalité ; la fiche l'explique le cas échéant.

## 5. Pipeline de traitement

```mermaid
flowchart TD
 A[Catalogue TAXREF et besoins du jeu] --> B[Recherche multi-sources]
 B --> C[Filtre droits et rapprochement taxonomique]
 C --> D[Original haute définition et métadonnées]
 D --> E[Détection de planches et légendes]
 E --> F[Extraction de spécimens et masque alpha]
 F --> G[Nommage et dérivés WebP]
 G --> H[Contrôle scientifique, droits, qualité]
 H --> I[Publication atomique du manifeste]
 H --> J[Correction manuelle ou liste des manques]
 J --> F
```

### 5.1 Recherche et classement

Créer des demandes par taxon + type + variante + vue. Rechercher le binôme accepté, synonymes historiques, noms vernaculaires si nécessaire, puis mots-clés `illustration`, `plate`, `botanical`, `leaf`, `feather`, `lithograph`, `Tafel`, etc. Filtrer les formats admissibles et les droits avant tout traitement coûteux. Stocker les candidats rejetés avec motif pour éviter de les rechercher sans cesse.

Score de tri indicatif sur 100 (proposition à ajuster) : 40 identité taxonomique documentée, 25 correspondance du spécimen, 20 style et qualité visuelle, 15 résolution et facilité d'extraction. La licence admissible est un filtre bloquant et non un bonus. Le score n'est ni une probabilité scientifique ni une autorisation de publication. Les candidats faibles ou contradictoires restent en attente.

### 5.2 Extraction de planches

Trois cas :
- Image isolée sur fond transparent : vérifier l'alpha, recadrer et conserver les contours.
- Spécimen isolé sur papier : segmentation de premier plan, masque, inspection des contours.
- Planche multi-spécimens : identifier les panneaux et extraire plusieurs régions indépendantes. L'association de chaque région à sa légende est obligatoire.

Approche locale privilégiée : Pillow, OpenCV, OCR local (Tesseract si utile) et segmentation optionnelle (rembg ou autre modèle local avec licence vérifiée). Utiliser la vision artificielle comme outil de proposition, pas de validation. Procéder par ordre de coût :
1. Corriger l'orientation ; détecter marges, cadres, zones de texte et colonnes. Ne pas modifier les couleurs diagnostiques.
2. Lire les légendes latines, noms historiques, lettres et numéros de figure. Conserver texte brut, boîte englobante et page associée ; rapprocher des synonymes TAXREF.
3. Détecter régions de figures (composantes connexes, contours, analyse de mise en page) et proposer des rectangles avec marge. Éviter de fragmenter antennes, pattes, pétioles ou barbes de plumes ; les figures qui se chevauchent passent en révision.
4. Associer légende ↔ figure d'après la disposition et le texte ; lorsque les numéros de figure sont renvoyés à une autre page, conserver le lien explicite. Ne pas attribuer le premier nom trouvé à toutes les figures.
5. Créer un masque de papier par segmentation prudente (fond clair, couleur et connectivité), puis affiner. Un simple seuil blanc risque de supprimer les parties blanches du plumage ou des fleurs : contrôler les trous et zones fines. Si le détourage est destructeur, garder une planche rectangulaire en encyclopédie et demander une correction manuelle.
6. Conserver le masque, le rectangle dans les coordonnées de l'original, la version du pipeline et le fichier source intact. Une signature ou un crédit dans la planche ne doit pas disparaître de la provenance ; ne pas supprimer un filigrane de droits pour contourner une restriction.
7. Produire une planche de contact avec extraits numérotés pour vérification rapide.

Pour les illustrations d'oiseaux sur branches, le fond peut être conservé dans la fiche. Un détourage du corps n'est acceptable que s'il ne supprime pas des éléments morphologiques. Un oiseau entier ne doit pas être recadré en « plume » sauf si une plume séparée est réellement représentée et documentée.

### 5.3 Formats et optimisation

Conserver le maître extrait en PNG RGBA sans perte. Produire WebP transparent pour les usages du jeu ; format carré ou ratio naturel selon l'usage, sans étirement, avec marge homogène de 5–10 %. Tailles initiales : 128 px (inventaire), 256 px (rangement), 512 px (objet détaillé/objets cachés), 1024 px (encyclopédie). Adapter à la résolution utile, ne pas prétendre qu'un agrandissement crée du détail. Planche complète en WebP/JPEG avec zoom à la demande. Garder des profils sRGB cohérents, pas de recoloration automatique. Utiliser le mode lossless si les détails fins sont affectés par la compression. Poids cibles à mesurer sur les vrais assets, non des seuils rigides.

Dédupliquer par SHA-256 exact, puis hash perceptuel (pHash) et revue des quasi-doublons. Ne pas fusionner des vues, sexes ou variantes authentiques simplement parce qu'elles se ressemblent. Les doublons graphiques sont distincts des doublons d'objets du joueur.

## 6. Droits, attribution et hommage aux artistes

Prévoir un profil par défaut `commercial_safe` pour rendre possible une diffusion commerciale future. Le fait que l'œuvre historique soit ancienne ne suffit pas à certifier les droits du fichier numérique ni les conditions du fournisseur.

| Statut établi | Règle de publication |
|---|---|
| Domaine public vérifié, CC0 | Autorisé après contrôle des restrictions particulières ; crédit de courtoisie conservé. |
| CC BY | Autorisé si obligations de crédit, lien de licence et modifications respectées. |
| CC BY-SA | Autorisé seulement après revue ; publier les adaptations sous la licence requise et permettre le respect des conditions. Ne pas relier automatiquement cette obligation à tout le code du jeu. |
| NC ou ND | Bloqué par défaut pour éviter usage commercial non autorisé ou diffusion d'adaptations interdites. |
| Permission contractuelle | Autorisé uniquement si le périmètre couvre stockage, transformation, diffusion Web et usage commercial envisagé. |
| Licence absente, contradictoire, droits réservés | En quarantaine ; aucune publication. |

Conserver le texte de licence/version, lien, source de l'affirmation, date de vérification, preuve (JSON de notice ou document d'autorisation), titulaire et crédit requis. Traiter les exceptions manuellement. Si plusieurs licences existent, enregistrer celle choisie et sa justification. Les droits des photographies, images de référence et sorties IA sont vérifiés séparément. En cas de changement ou de contestation, pouvoir retirer un asset du manifeste et le remplacer sans casser la sauvegarde.

Dans le jeu : sous chaque grande illustration un bouton « Source et illustration » ouvre l'auteur, le titre, l'année, l'institution, la page originale, la licence et les modifications effectuées. Ajouter une page « Galerie des illustrateurs » avec ouvrages, biographies sourcées facultatives et liens ; une page exhaustive « Crédits et licences » générée depuis le manifeste. Un clic depuis un objet de collection mène à son crédit. L'hommage doit être visible même lorsqu'il n'est pas légalement obligatoire. Ne pas suggérer un partenariat ou une approbation du musée.

Format de crédit à construire d'après les données réellement disponibles :

```text
[Artiste ou « illustrateur non identifié »], [Titre de l'ouvrage], [année],
[volume / planche / page]. Numérisation : [institution], via [source].
[Licence et lien]. Adaptation : recadrage, détourage, optimisation Web.
Source originale : [URL].
```

Ne pas inventer un auteur manquant ; si l'attribution exigée est insuffisante, bloquer la publication jusqu'à résolution. Pour une création IA, remplacer l'attribution historique par « illustration assistée par IA », citer les références et le nom du validateur si pertinent.

## 7. Modèle de données et manifeste

Adapter à la base existante (SQLite convient à un prototype local). Ne pas créer un second référentiel d'espèces. Entités recommandées :

| Entité | Champs essentiels |
|---|---|
| `asset_request` | id, taxon_id, type, variante, vue, priorité, état, date |
| `asset_source` | id, provider, external_id, page_url, media_url, title, creator, institution, year, volume, page, metadata_raw, rights_status, license_id, license_url, credit_required, evidence_path, checked_at, downloaded_at, sha256, original_path |
| `asset_candidate` | id, request_id, source_id, matched_name, matching_evidence, score, status, reject_reason |
| `asset` | id, request_id, source_id, taxon_id, type, variante, vue, crop_bbox, mask_path, master_path, source_kind, parent_asset_ids, pipeline_version, version, status |
| `asset_derivative` | id, asset_id, format, width, height, size_bytes, sha256, path |
| `asset_review` | id, asset_id, reviewer, scientific_status, rights_status, visual_status, notes, reviewed_at |
| `asset_job` | id, kind, input_fingerprint, state, attempts, cursor, next_retry_at, error, timestamps |

`source_kind` : `historical_illustration`, `scientific_photo`, `human_commission`, `ai_assisted`, `synthetic_placeholder` (non publiable comme illustration réelle). `status` : `requested`, `discovered`, `rights_blocked`, `downloaded`, `extracted`, `needs_review`, `approved`, `published`, `rejected`, `withdrawn`. Le passage à `published` exige trois contrôles positifs (scientifique, juridique, visuel) ; un nouveau maître ou des modifications substantielles invalident le contrôle précédent.

Exemple de manifeste de jeu (schématique, données non réelles ; ne pas livrer comme fixture scientifique) :

```json
{
  "schemaVersion": 1,
  "assets": [
    {
      "id": "<uuid>",
      "taxonId": "<CD_REF>",
      "scientificName": "Quercus robur",
      "specimenType": "leaf",
      "variant": "mature",
      "view": "front",
      "origin": "historical_illustration",
      "images": {
        "inventory": "assets/specimens/<id>/128.webp",
        "collection": "assets/specimens/<id>/256.webp",
        "detail": "assets/specimens/<id>/512.webp"
      },
      "creditId": "<credit-id>",
      "version": 1
    }
  ]
}
```

Exporter aussi `credits.json` et un rapport des manques par zone/type. Le manifeste public ne contient ni clés API, ni fichiers originaux privés, ni chemins locaux, ni images bloquées. Publier dans un dossier temporaire puis basculer atomiquement le manifeste après validation de l'ensemble des chemins. Conserver les versions de publication et les IDs stables pour les sauvegardes.

## 8. Interface d'administration : la Fabrique d'illustrations

Créer une interface intégrée à l'administration existante ou un outil local séparé si plus simple. Ne pas dégrader le jeu ni ouvrir d'accès anonyme à cette interface.

- Tableau de bord : demandes, trouvés, téléchargés, extraits, en attente de validation, publiés, manquants, licences bloquées ; couverture par type et par zone ; erreurs et tâches reprises.
- Sélecteur de catalogue : choisir une zone, une catégorie, une espèce ou importer CSV/JSON de demandes. Actions « Rechercher les manquants », « Extraire », « Relancer les échecs », « Exporter le rapport » ; limite d'éléments par lot et mode simulation avant gros traitement.
- Écran de comparaison : original et extrait côte à côte, transparence sur damier, loupe, légende OCR, correspondance taxonomique, licence et source cliquables, raison du score.
- Outils de correction : rectangle, masque (ajouter/retirer), rotation légère, fusion/séparation de figures, association manuelle taxon/type/variante/vue, correction du crédit. Garder les coordonnées et la transformation pour reproduire la correction.
- Validation en trois étapes, boutons « approuver », « corriger », « rejeter », « manque de droits », « autre espèce ». Les actions groupées ne dispensent pas de contrôler les extraits individuellement ; une collection validée peut simplifier la revue des droits, mais pas la taxonomie.
- Galerie des manques : distinguer absence d'image, image de mauvaise qualité, licence bloquante, espèce ambiguë, plume indisponible, et créer des demandes d'illustration externes.

Accessibilité : navigation au clavier, raccourcis de validation explicites, alt text descriptif, contrastes, état autre que la couleur. Ne pas charger les originaux pleine définition de tout un lot simultanément.

## 9. Illustrations manquantes : trois stratégies

### A. Création assistée à partir d'une référence autorisée (priorité)

Utiliser photo ou dessin dont la licence permet la transformation et l'usage prévu. Si le média n'est autorisé que comme consultation, ne pas le fournir comme entrée à un service IA ni le transformer sans autorisation. Définir une fiche de traits diagnostiques sourcée. Pour de gros lots, envisager ComfyUI, image-to-image et un contrôle de contour ou de pose, avec modèles et licences vérifiés. Le système doit rester utilisable sans GPU et sans API payante ; IA désactivée par défaut, file de demandes exportable.

Prompt modèle (à remplir, jamais générer sans références pertinentes) :

```text
Create one educational natural history illustration of [accepted scientific name],
showing [specimen type, life stage, sex, view] as documented in the supplied
licensed reference(s). Preserve [diagnostic features]. European historical
natural history watercolor and gouache, fine pencil details, natural rich colors,
precise proportions. Single specimen centered, clean transparent or plain background,
no text, no decorative frame, no cast shadow. Do not add undocumented anatomy,
patterns, appendages or color variations. If a feature is unclear, flag it for review.
```

Le prompt ne garantit aucunement la fidélité. Produire une variante contrôlée à la fois ; garder références, droits, modèle/version, paramètres/seed si disponibles, prompt et date. Contrôler contre des sources naturalistes indépendantes et avec un relecteur compétent pour les cas difficiles. Afficher l'origine IA dans le jeu. Refuser les hallucinations morphologiques même si l'image est belle. Ne pas envoyer de données sensibles d'espèces ni de clés à un service tiers.

### B. Illustration humaine

Prévoir export CSV + planche de référence autorisée pour chaque commande : taxon, type, vue, traits à respecter, style, taille, format, URL des sources, délai/budget fixé par l'utilisateur, crédits. Rechercher des illustrateurs scientifiques (Guild of Natural Science Illustrators : https://www.gnsi.org/ ; illustrateurs botaniques/ornithologiques sur plateformes ou en direct). Commander d'abord quelques exemples représentatifs pour constituer une charte. Contrat : droit de diffusion numérique et commerciale, recadrage, dérivés, crédits, livraison des fichiers maîtres et éventuelles restrictions d'usage IA. Demander confirmation avant toute dépense, commande ou transmission à un prestataire.

### C. Solution transitoire

Si une photo scientifique correctement licenciée existe, l'utiliser dans la fiche encyclopédique avec indication « photographie ». Pour l'objet de collection manquant, pictogramme générique « illustration à venir », non présenté comme spécimen exact. En l'absence d'identité scientifique validée, ne pas inclure l'objet dans les tirages de découverte du MVP. Ne pas bloquer la consultation des fiches documentées pour ce seul motif.

## 10. Architecture, commandes et robustesse

Choix proposé : script/CLI Python modulaire pour traitement image, SQLite pour la file locale si le projet ne possède pas déjà une base appropriée. Utiliser les technologies existantes pour l'interface et la publication. Aucun service cloud n'est requis au départ. Dépendances minimales et versions épinglées ; OCR et segmentation avancée optionnels. Les exemples de commandes suivants sont un contrat à implémenter, pas des commandes déjà disponibles.

```text
python -m asset_pipeline discover --zone <zone-id> --limit 30 --dry-run
python -m asset_pipeline discover --taxon <cd-ref> --type leaf
python -m asset_pipeline fetch --limit 30
python -m asset_pipeline extract --limit 30
python -m asset_pipeline import-local --file <image> --metadata <json>
python -m asset_pipeline report --format csv
python -m asset_pipeline publish --dry-run
python -m asset_pipeline publish
```

Organisation indicative :

```text
 tools/asset_pipeline/
   providers/          # commons.py, bhl.py, smithsonian.py, manual.py
   taxonomy/           # adaptateur référentiel existant
   processing/         # crop, masks, OCR, derivatives, hashes
   rights/             # règles et preuves
   review/             # décisions de validation
   export/             # manifestes, crédits, rapports
   tests/
 data/assets-work/     # ignoré par Git : originaux, cache, masques, preuves
 public/assets/        # uniquement fichiers approuvés et optimisés
 docs/ASSET_PIPELINE.md
```

- Séparer la bibliothèque graphique du code et des sauvegardes. Ne pas versionner des gigaoctets d'originaux dans Git ; conserver une stratégie de backup et, plus tard si besoin, un stockage objet/CDN. Les crédits et recettes doivent rester sauvegardés.
- Clés `BHL_API_KEY`, `SMITHSONIAN_API_KEY` et éventuelles autres uniquement en variables d'environnement ; `.env.example` sans valeur secrète. Aucun log de clés.
- Utiliser des API officielles, un User-Agent identifiable avec contact et version pour Wikimedia, pagination, cache persistant, requêtes regroupées lorsque possible, faible concurrence configurable et respect de `Retry-After`, `maxlag`, 429 et 503. Pas de contournement de quotas. Exports officiels pour volumes importants.
- Reprise sur interruption, jobs idempotents, hash des entrées, logs structurés et résumé des erreurs. Éviter les appels IA répétés pour un même fichier ; cache des résultats par hash/version. Budget et quota par lot, pas d'achat ou d'appel payant automatique.
- Valider URL, domaine autorisé, MIME, taille et décodage avant ouverture ; limiter pixels et mémoire, protéger contre archives path traversal, SSRF (y compris redirections et IP privées), fichiers SVG actifs et HTML injecté via métadonnées. Nettoyer les noms de fichiers. Protéger l'administration et échapper les contenus affichés.
- Le jeu charge les dérivés localement via le manifeste, avec chargement paresseux et cache ; pas de hotlink ni de scraping au moment d'une expédition. Pour le mini-jeu objets cachés, utiliser le masque alpha pour un hitbox cohérent, sans déformer les spécimens.

## 11. Plan de développement et critères d'acceptation

### P0 — Une preuve de faisabilité

1. Inspecter le dépôt, le modèle d'espèces et le système de fichiers ; éviter les refontes. Préparer l'adaptateur taxonomique et un import manuel avec droits obligatoires.
2. Sélectionner dans le catalogue validé environ 10 à 15 demandes (feuilles, plumes, insectes). Inclure quelques cas difficiles : une planche botanique, une planche multi-insectes, un fond clair sur spécimen clair, une demande de plume sans résultat. Ces quantités sont des objectifs de test, pas un inventaire validé.
3. Implémenter Commons en premier, puis BHL si clé disponible. Prouver un flux complet sur plusieurs vrais assets autorisés ; ne pas inventer de résultats si une source échoue.
4. Extraction simple + édition manuelle des rectangles et masques ; revue et attribution ; manifeste et intégration d'au moins un asset approuvé dans chaque catégorie dont une image valide est disponible.

### P1 — Industrialisation

Ajouter BHL complet et traitement des ouvrages, OCR/association de légendes, file durable, rapport des manquants, planches de contact, admin de revue, recherche par lots, tests de licences et de reprise. Activer un connecteur à la fois. Augmenter progressivement à 30, puis 100 demandes, mesurer la couverture et le temps de revue avant de viser 300 espèces. Ne pas supposer que 300 espèces correspondent à seulement 300 images : une espèce peut exiger plusieurs types et variantes.

### P2 — Enrichissement

Smithsonian, import manuel amélioré, recherche de synonymes, contrôle de similarité, gestion des variantes, workflow illustrateur/IA facultatif, galerie des artistes, versionnement de publications. La collecte de milliers d'assets ne démarre qu'après validation du flux.

### Tests et définition de terminé

- Chaque image publiée correspond au bon `CD_REF`, au bon type de spécimen, au bon état/variante s'ils sont renseignés. Une association ambiguë reste en revue.
- Les originaux sont conservés sans modification ; recadrage reproductible, transparence correcte et détails fins intacts. Les exports sont lisibles et non déformés.
- Toute image publiée a source, preuve de droits, crédit affichable, historique de modification et validation. NC/ND/droits inconnus sont bloqués. Métadonnées malicieuses neutralisées.
- Traitement d'une planche multi-espèces : plusieurs extraits, association individuelle aux légendes, pas de confusion de taxons. Un oiseau entier n'est pas utilisé comme plume.
- Relancer le même lot ne crée ni doublon d'asset ni requête inutile quand le cache suffit. Après interruption, reprise au bon curseur. Un fichier corrompu est isolé sans bloquer le lot.
- Manifeste sans références cassées, uniquement assets approuvés, crédits accessibles et sauvegarde intacte après retrait/remplacement. Aucun secret dans les sorties publiques.
- Tests unitaires du filtre de licences, nommage, correspondance de taxons, masques/derivés et publication ; tests d'intégration sur réponses API enregistrées, clairement distinguées des essais réels. Tests de performance sur un petit lot. Rapport de couverture réel : demandes, résultats, approuvés, motifs de refus, coût/temps si mesuré.

## 12. Instructions de lancement pour Claude Code

Lis `CLAUDE.md`, `GAME_DESIGN.md`, `ROADMAP.md` et ce document. Inspecte le code existant. Propose un plan bref, puis implémente une tranche verticale P0 sans refaire l'application. Commence par l'import manuel et Wikimedia Commons, taxonomie, provenance, droits, extraction simple et publication d'un petit jeu d'assets validables. Ajoute un test et une commande de lancement reproductible. N'active aucun achat, génération IA payante ni téléchargement massif. Si une clé manque, le connecteur correspondant doit signaler son état et les autres doivent fonctionner. Mets à jour les fichiers projet et donne un compte rendu court : réalisé, testé, bloqué, prochaine étape. Privilégie les modifications ciblées et économise les tokens.

**Sources documentaires vérifiées pour la conception :** les liens API et licences listés aux sections 3, 4 et 6 ont été consultés ou identifiés dans la documentation officielle pour Commons, BHL, Smithsonian, TAXREF/GBIF, iNaturalist, Gallica et Creative Commons. Les corpus historiques et sources secondaires restent des pistes à auditer au niveau de chaque fichier. Ce document ne constitue ni une certification juridique ni un inventaire d'illustrations réellement importées ; aucun appel de téléchargement, test d'API ou contrôle morphologique exhaustif n'a été exécuté.
