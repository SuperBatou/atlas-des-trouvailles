import type { GameStats, Upgrades } from './types';

export interface ZoneCompletion {
  found: number;
  total: number;
}

// Vue en lecture seule de l'état de jeu, calculée par GameState.progressionSnapshot :
// permet de tester les conditions de succès/quêtes indépendamment de GameState.
export interface ProgressionSnapshot {
  discoveredCount: number;
  totalCollectibles: number;
  zoneCompletionCounts: ZoneCompletion[];
  unlockedZoneCount: number;
  totalZoneCount: number;
  stats: GameStats;
  upgrades: Upgrades;
}

interface ProgressionGoal {
  id: string;
  titre: string;
  description: string;
  recompense: number;
  condition: (s: ProgressionSnapshot) => boolean;
  // Position dans une chaîne de paliers (ex. "Mini-jeux" : niveau 1/4, 2/4...) —
  // chaineId identifie la chaîne (regroupement), niveau/niveauTotal sont purement
  // informatifs pour l'affichage. Absents pour les objectifs isolés.
  chaineId?: string;
  niveau?: number;
  niveauTotal?: number;
}

export type AchievementDef = ProgressionGoal;
export type QuestDef = ProgressionGoal;

// Succès : débloqués automatiquement dès que la condition est remplie (badges
// de progression, récompense créditée sans action du joueur).
export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'a-collection-10',
    titre: 'Petit cabinet',
    description: 'Découvrir 10 espèces différentes.',
    recompense: 50,
    condition: (s) => s.discoveredCount >= 10,
  },
  {
    id: 'a-collection-all',
    titre: 'Naturaliste accompli',
    description: 'Découvrir toutes les espèces connues.',
    recompense: 300,
    condition: (s) => s.totalCollectibles > 0 && s.discoveredCount >= s.totalCollectibles,
  },
  {
    id: 'a-zone-complete',
    titre: 'Terrain maîtrisé',
    description: "Découvrir toutes les espèces d'une même région.",
    recompense: 150,
    condition: (s) => s.zoneCompletionCounts.some((z) => z.total > 0 && z.found >= z.total),
  },
  {
    id: 'a-all-zones-unlocked',
    titre: 'Grand voyageur',
    description: 'Débloquer toutes les régions.',
    recompense: 200,
    condition: (s) => s.totalZoneCount > 0 && s.unlockedZoneCount >= s.totalZoneCount,
  },
  {
    id: 'a-sales-10',
    titre: 'Petit commerçant',
    description: 'Vendre 10 trouvailles.',
    recompense: 40,
    condition: (s) => s.stats.salesCount >= 10,
  },
  {
    id: 'a-sales-50',
    titre: 'Grand commerçant',
    description: 'Vendre 50 trouvailles.',
    recompense: 150,
    condition: (s) => s.stats.salesCount >= 50,
  },
  {
    id: 'a-money-1000',
    titre: 'Petite fortune',
    description: 'Gagner 1 000 pièces au total.',
    recompense: 60,
    condition: (s) => s.stats.moneyEarnedTotal >= 1000,
  },
  {
    id: 'a-money-10000',
    titre: 'Grande fortune',
    description: 'Gagner 10 000 pièces au total.',
    recompense: 300,
    condition: (s) => s.stats.moneyEarnedTotal >= 10000,
  },
  {
    id: 'a-minigames-10',
    titre: 'Joueur assidu',
    description: 'Jouer 10 parties de mini-jeux.',
    recompense: 40,
    condition: (s) => s.stats.miniGamesPlayed >= 10,
  },
  {
    id: 'a-minigames-50',
    titre: 'Champion des mini-jeux',
    description: 'Jouer 50 parties de mini-jeux.',
    recompense: 150,
    condition: (s) => s.stats.miniGamesPlayed >= 50,
  },
  {
    id: 'a-minigames-100',
    titre: 'Légende des mini-jeux',
    description: 'Jouer 100 parties de mini-jeux.',
    recompense: 320,
    condition: (s) => s.stats.miniGamesPlayed >= 100,
  },
  {
    id: 'a-full-automation',
    titre: 'Automatisation complète',
    description: "Activer l'auto-expédition, l'auto-ouverture et l'auto-vente.",
    recompense: 200,
    condition: (s) =>
      s.upgrades.autoExpeditionLevel >= 1 && s.upgrades.autoOpenLevel >= 1 && s.upgrades.autoSellLevel >= 1,
  },
  {
    id: 'a-equipment-5',
    titre: 'Équipement de terrain chevronné',
    description: 'Atteindre le niveau 5 sur la sacoche, les jumelles et le guide de terrain.',
    recompense: 250,
    condition: (s) =>
      s.upgrades.sacocheLevel >= 5 && s.upgrades.jumellesLevel >= 5 && s.upgrades.guideLevel >= 5,
  },
];

// Quêtes : demandent de cliquer sur "Réclamer" une fois la condition remplie
// (contrairement aux succès, qui se débloquent tout seuls).
export const QUESTS: QuestDef[] = [
  {
    id: 'q-first-expedition',
    titre: 'Premiers pas',
    description: 'Lancer une expédition.',
    recompense: 20,
    condition: (s) => s.stats.expeditionsStarted >= 1,
    chaineId: 'expeditions',
    niveau: 1,
    niveauTotal: 3,
  },
  {
    id: 'q-expeditions-10',
    titre: 'Habitué du terrain',
    description: 'Lancer 10 expéditions.',
    recompense: 60,
    condition: (s) => s.stats.expeditionsStarted >= 10,
    chaineId: 'expeditions',
    niveau: 2,
    niveauTotal: 3,
  },
  {
    id: 'q-expeditions-50',
    titre: 'Vétéran des expéditions',
    description: 'Lancer 50 expéditions.',
    recompense: 180,
    condition: (s) => s.stats.expeditionsStarted >= 50,
    chaineId: 'expeditions',
    niveau: 3,
    niveauTotal: 3,
  },
  {
    id: 'q-first-discovery',
    titre: 'Première trouvaille',
    description: 'Découvrir une première espèce.',
    recompense: 20,
    condition: (s) => s.discoveredCount >= 1,
    chaineId: 'decouvertes',
    niveau: 1,
    niveauTotal: 4,
  },
  {
    id: 'q-first-sale',
    titre: 'Petit commerce',
    description: 'Vendre une trouvaille ou un doublon.',
    recompense: 20,
    condition: (s) => s.stats.salesCount >= 1,
    chaineId: 'ventes',
    niveau: 1,
    niveauTotal: 3,
  },
  {
    id: 'q-sales-10',
    titre: 'Commerce régulier',
    description: 'Vendre 10 trouvailles ou doublons.',
    recompense: 50,
    condition: (s) => s.stats.salesCount >= 10,
    chaineId: 'ventes',
    niveau: 2,
    niveauTotal: 3,
  },
  {
    id: 'q-sales-50',
    titre: 'Négociant aguerri',
    description: 'Vendre 50 trouvailles ou doublons.',
    recompense: 160,
    condition: (s) => s.stats.salesCount >= 50,
    chaineId: 'ventes',
    niveau: 3,
    niveauTotal: 3,
  },
  {
    id: 'q-discover-5',
    titre: 'Petit explorateur',
    description: '5 espèces découvertes.',
    recompense: 50,
    condition: (s) => s.discoveredCount >= 5,
    chaineId: 'decouvertes',
    niveau: 2,
    niveauTotal: 4,
  },
  {
    id: 'q-discover-15',
    titre: 'Grand explorateur',
    description: '15 espèces découvertes.',
    recompense: 150,
    condition: (s) => s.discoveredCount >= 15,
    chaineId: 'decouvertes',
    niveau: 3,
    niveauTotal: 4,
  },
  {
    id: 'q-discover-30',
    titre: 'Explorateur chevronné',
    description: '30 espèces découvertes.',
    recompense: 220,
    condition: (s) => s.discoveredCount >= 30,
    chaineId: 'decouvertes',
    niveau: 4,
    niveauTotal: 4,
  },
  {
    id: 'q-first-minigame',
    titre: 'Petite pause',
    description: 'Jouer à un mini-jeu.',
    recompense: 20,
    condition: (s) => s.stats.miniGamesPlayed >= 1,
    chaineId: 'minijeux',
    niveau: 1,
    niveauTotal: 4,
  },
  {
    id: 'q-minigames-10',
    titre: 'Joueur régulier',
    description: 'Jouer 10 parties de mini-jeux.',
    recompense: 60,
    condition: (s) => s.stats.miniGamesPlayed >= 10,
    chaineId: 'minijeux',
    niveau: 2,
    niveauTotal: 4,
  },
  {
    id: 'q-minigames-50',
    titre: 'Joueur acharné',
    description: 'Jouer 50 parties de mini-jeux.',
    recompense: 160,
    condition: (s) => s.stats.miniGamesPlayed >= 50,
    chaineId: 'minijeux',
    niveau: 3,
    niveauTotal: 4,
  },
  {
    id: 'q-minigames-100',
    titre: 'Maître des mini-jeux',
    description: 'Jouer 100 parties de mini-jeux.',
    recompense: 320,
    condition: (s) => s.stats.miniGamesPlayed >= 100,
    chaineId: 'minijeux',
    niveau: 4,
    niveauTotal: 4,
  },
  {
    id: 'q-first-upgrade',
    titre: 'Premier équipement',
    description: 'Acheter une amélioration en boutique.',
    recompense: 40,
    condition: (s) => s.stats.upgradesPurchased >= 1,
  },
  {
    id: 'q-automation',
    titre: 'Mode pilote automatique',
    description: "Activer l'auto-expédition ou l'auto-ouverture de sacoche.",
    recompense: 80,
    condition: (s) => s.upgrades.autoExpeditionLevel >= 1 || s.upgrades.autoOpenLevel >= 1,
  },
  {
    id: 'q-unlock-zone-2',
    titre: 'Nouveau territoire',
    description: 'Débloquer une deuxième région.',
    recompense: 100,
    condition: (s) => s.unlockedZoneCount >= 2,
  },
  {
    id: 'q-unlock-all-zones',
    titre: 'Toute la carte',
    description: 'Débloquer toutes les régions.',
    recompense: 250,
    condition: (s) => s.totalZoneCount > 0 && s.unlockedZoneCount >= s.totalZoneCount,
  },
];
