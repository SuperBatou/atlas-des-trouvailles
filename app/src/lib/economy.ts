import type { RareteNiveau } from '../../../data/schema/types';

// Toutes les valeurs ci-dessous sont provisoires (non calibrées par simulation) ;
// voir GAME_DESIGN.md §7-8 et data/AUDIT_SOURCES.md.
export const EXPEDITION_DURATION_MS = 60_000;

export function sacocheCapacity(level: number): number {
  return 2 + level;
}

export function sacocheUpgradeCost(level: number): number {
  return 50 * level;
}

const JUMELLES_BOOST_PER_LEVEL = 0.5;

export function jumellesUpgradeCost(level: number): number {
  return 80 * (level + 1);
}

export function assistantCost(ownedAssistants: number): number {
  return 150 * (ownedAssistants + 1);
}

export function maxConcurrentExpeditions(assistants: number): number {
  return 1 + assistants;
}

export const AUTO_SELL_UNLOCK_COST = 200;

const SELL_PRICE_BY_RARETE: Record<RareteNiveau, number> = {
  tres_commun: 3,
  commun: 5,
  peu_commun: 10,
  rare: 25,
  tres_rare: 60,
  exceptionnel: 150,
};

export function duplicateSellPrice(rarete: RareteNiveau): number {
  return SELL_PRICE_BY_RARETE[rarete];
}

const RARETE_ORDER: Record<RareteNiveau, number> = {
  tres_commun: 0,
  commun: 1,
  peu_commun: 2,
  rare: 3,
  tres_rare: 4,
  exceptionnel: 5,
};

export function rareteRank(rarete: RareteNiveau): number {
  return RARETE_ORDER[rarete];
}

// Ordre d'ouverture façon booster : du plus commun au plus rare, la rareté la plus
// élevée est donc révélée en dernier.
export function sortByRarityAscending<T>(items: readonly T[], rareteOf: (item: T) => RareteNiveau): T[] {
  return [...items].sort((a, b) => rareteRank(rareteOf(a)) - rareteRank(rareteOf(b)));
}

export interface Weighted {
  collectibleTypeId: string;
  poidsLudique: number;
  categorie?: string;
}

// Les jumelles améliorent la détectabilité des oiseaux (catégorie "plume") à l'idle ;
// elles ne modifient ni la présence ni la fréquence scientifique des espèces.
export function applyDetectionBoosts(weights: Weighted[], jumellesLevel: number): Weighted[] {
  if (jumellesLevel <= 0) return weights;
  const multiplier = 1 + jumellesLevel * JUMELLES_BOOST_PER_LEVEL;
  return weights.map((w) =>
    w.categorie === 'plume' ? { ...w, poidsLudique: w.poidsLudique * multiplier } : w
  );
}

export function weightedDraw(
  weights: Weighted[],
  count: number,
  rng: () => number = Math.random
): string[] {
  const total = weights.reduce((sum, w) => sum + w.poidsLudique, 0);
  if (total <= 0) return [];
  const results: string[] = [];
  for (let i = 0; i < count; i++) {
    let r = rng() * total;
    for (const w of weights) {
      r -= w.poidsLudique;
      if (r <= 0) {
        results.push(w.collectibleTypeId);
        break;
      }
    }
  }
  return results;
}
