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

// Du moins rare au plus rare : sert à l'auto-vente par palier (un niveau =
// une rareté de plus couverte, en commençant par la moins rare).
export const RARETE_ORDER_LIST: RareteNiveau[] = [
  'tres_commun',
  'commun',
  'peu_commun',
  'rare',
  'tres_rare',
  'exceptionnel',
];

export const AUTO_SELL_MAX_LEVEL = RARETE_ORDER_LIST.length;

// Auto-vente des doublons : un niveau = une rareté de plus vendue automatiquement,
// en partant de la moins rare. Coût exponentiel (même logique que les autres
// paliers) pour que débloquer l'auto-vente des raretés élevées reste un objectif
// de milieu/fin de partie, pas un achat trivial.
export function autoSellUpgradeCost(level: number): number {
  return Math.round(150 * 2.2 ** level);
}

// Auto-expédition : relance automatiquement une expédition dès qu'un
// emplacement est libre, toutes les N (réduit par niveau, rendement
// décroissant, jamais linéaire — même logique que le guide de terrain).
const AUTO_EXPEDITION_BASE_INTERVAL_MS = 5 * 60_000;
const AUTO_EXPEDITION_REDUCTION_PER_LEVEL = 0.15;
const AUTO_EXPEDITION_MIN_INTERVAL_MS = 60_000;

export function autoExpeditionUpgradeCost(level: number): number {
  return Math.round(220 * 2 ** level);
}

// level 0 = désactivé ; level 1 = intervalle de base ; au-delà, réduit.
export function autoExpeditionIntervalMs(level: number): number {
  const factor = (1 - AUTO_EXPEDITION_REDUCTION_PER_LEVEL) ** Math.max(0, level - 1);
  return Math.max(AUTO_EXPEDITION_MIN_INTERVAL_MS, Math.round(AUTO_EXPEDITION_BASE_INTERVAL_MS * factor));
}

// Auto-ouverture de sacoche : ouvre automatiquement chaque expédition prête
// (directement vers le plan de travail, sans passer par la pile de révélation),
// toutes les N (réduit par niveau, même logique que ci-dessus).
const AUTO_OPEN_BASE_INTERVAL_MS = 5 * 60_000;
const AUTO_OPEN_REDUCTION_PER_LEVEL = 0.15;
const AUTO_OPEN_MIN_INTERVAL_MS = 60_000;

export function autoOpenUpgradeCost(level: number): number {
  return Math.round(260 * 2 ** level);
}

export function autoOpenIntervalMs(level: number): number {
  const factor = (1 - AUTO_OPEN_REDUCTION_PER_LEVEL) ** Math.max(0, level - 1);
  return Math.max(AUTO_OPEN_MIN_INTERVAL_MS, Math.round(AUTO_OPEN_BASE_INTERVAL_MS * factor));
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
