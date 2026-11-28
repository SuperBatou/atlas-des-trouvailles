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

export interface Weighted {
  collectibleTypeId: string;
  poidsLudique: number;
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
