# L’Atlas des Trouvailles — instructions Claude Code

Jeu navigateur naturaliste de collection, de rangement et de progression incrémentale. Projet personnel, en français.

## Démarrage
- Lire `GAME_DESIGN.md` (vision, exigences, données, gameplay), `ROADMAP.md` (ordre de réalisation) et `ASSET_PIPELINE.md` (fabrique d'illustrations) avant de coder.
- Les exigences utilisateur priment sur les propositions de conception. Nom, nombres, équilibrage, choix techniques et zones pilotes restent à valider.
- Construire une boucle verticale jouable avant de multiplier zones et espèces. Ne pas produire toute la roadmap en une fois.
- Économiser les tokens : réponses brèves, essentielles et actionnables ; modifications ciblées ; éviter les réécritures et répétitions. Code simple, modulaire, maintenable, tests utiles.
- Ne jamais inventer de présence, de fréquence, de fiche scientifique ou de source. Les données de démonstration doivent être explicitement signalées et isolées des données validées.
- Séparer données naturalistes et équilibrage ludique. Respecter licences, attribution et données sensibles. Les trouvailles et ventes sont virtuelles.
- Conserver README, instructions de lancement, provenance des données et décisions importantes à jour. Ne pas exposer de secrets dans le client.
- Pour les illustrations, appliquer la chaîne d'acquisition, extraction, nommage, attribution, contrôle et publication décrite dans `ASSET_PIPELINE.md`. Ne pas télécharger massivement ni activer d'IA payante sans décision explicite.
