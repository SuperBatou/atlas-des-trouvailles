import type { RareteNiveau } from '../../../data/schema/types';

// Toutes les valeurs ci-dessous sont provisoires (non calibrées par simulation) ;
// voir GAME_DESIGN.md §7-8 et data/AUDIT_SOURCES.md.
export const EXPEDITION_DURATION_MS = 5 * 60_000;

// Amélioration "Guide de terrain" : réduit la durée de base, par paliers
// multiplicatifs avec rendement décroissant (jamais linéaire), plafonnée à une
// durée plancher pour qu'une expédition reste toujours un minimum d'attente.
const GUIDE_REDUCTION_PER_LEVEL = 0.12;
const GUIDE_MIN_DURATION_MS = 45_000;

export function guideUpgradeCost(level: number): number {
  return Math.round(90 * 1.75 ** level);
}

export function expeditionDurationMs(guideLevel: number): number {
  const factor = (1 - GUIDE_REDUCTION_PER_LEVEL) ** guideLevel;
  return Math.max(GUIDE_MIN_DURATION_MS, Math.round(EXPEDITION_DURATION_MS * factor));
}

export function sacocheCapacity(level: number): number {
  return 2 + level;
}

// Courbe d'évolution (2026-11-29) : les coûts d'amélioration croissent de façon
// exponentielle (pas linéaire) pour qu'une seule vente d'objet rare ne permette
// jamais d'enchaîner plusieurs paliers d'un coup — un palier reste abordable avec
// un peu de jeu, le suivant demande déjà nettement plus. Revu après un retour de
// test où vendre un objet "exceptionnel" finançait presque tout d'un coup.
export function sacocheUpgradeCost(level: number): number {
  return Math.round(40 * 1.8 ** (level - 1));
}

const JUMELLES_BOOST_PER_LEVEL = 0.5;

export function jumellesUpgradeCost(level: number): number {
  return Math.round(70 * 1.7 ** level);
}

export function assistantCost(ownedAssistants: number): number {
  return Math.round(140 * 1.9 ** ownedAssistants);
}

export function maxConcurrentExpeditions(assistants: number): number {
  return 1 + assistants;
}

export const AUTO_SELL_UNLOCK_COST = 300;

// Prix de vente par rareté : plafond resserré (le plus rare ne vaut plus qu'une
// cinquantaine de fois le plus commun au lieu d'être livré en plus financer trois
// paliers d'amélioration d'un coup) ; voir la courbe des coûts ci-dessus.
const SELL_PRICE_BY_RARETE: Record<RareteNiveau, number> = {
  tres_commun: 2,
  commun: 4,
  peu_commun: 9,
  rare: 20,
  tres_rare: 45,
  exceptionnel: 100,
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
