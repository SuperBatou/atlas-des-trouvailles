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

// Amélioration "Carnet d'expertise" : augmente la valeur de vente des doublons
// par un bonus linéaire par niveau (même logique que les Jumelles), sans palier
// maximal — la courbe de coût exponentielle suffit à ralentir la progression.
const EXPERTISE_BOOST_PER_LEVEL = 0.15;

export function expertiseUpgradeCost(level: number): number {
  return Math.round(60 * 1.75 ** level);
}

export function expertiseSellMultiplier(level: number): number {
  return 1 + level * EXPERTISE_BOOST_PER_LEVEL;
}

// Prix de vente effectif, boosté par le Carnet d'expertise : centralisé ici pour
// que l'affichage (fiche, comptoir) et le crédit réel (gameState.creditSale)
// utilisent toujours le même arrondi.
export function effectiveSellPrice(rarete: RareteNiveau, expertiseLevel: number): number {
  return Math.round(duplicateSellPrice(rarete) * expertiseSellMultiplier(expertiseLevel));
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

// Amélioration "Jumelles" : augmente les chances de tirer une espèce rare à
// l'ouverture d'une sacoche d'expédition, par un effet proportionnel au rang
// de rareté — nul sur le très commun (rang 0), maximal sur l'exceptionnel
// (rang 5). Remplace l'ancien boost fixe sur la seule catégorie "plume"
// (retour utilisateur 2026-12-01 : la détection d'oiseaux n'intéressait pas,
// seule la rareté compte). N'affecte ni la présence ni la fréquence
// scientifique des espèces, seulement l'équilibrage du tirage.
const JUMELLES_BOOST_PER_LEVEL = 0.5;
const JUMELLES_MAX_RANK = RARETE_ORDER_LIST.length - 1;

export function jumellesRarityMultiplier(level: number, rank: number): number {
  return 1 + level * JUMELLES_BOOST_PER_LEVEL * (rank / JUMELLES_MAX_RANK);
}

// Multiplicateur maximal (espèces exceptionnelles) : sert d'indicateur simple
// en boutique.
export function jumellesMaxMultiplier(level: number): number {
  return jumellesRarityMultiplier(level, JUMELLES_MAX_RANK);
}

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

// Amélioration "Loupe de recherche" : à la fouille manuelle, montre plus
// d'indices-trouvailles par scène et réduit le nombre de leurres, par paliers
// plafonnés (jamais au point de remplir toute la scène ou de supprimer les leurres).
export const LOUPE_MAX_LEVEL = 4;

export function loupeUpgradeCost(level: number): number {
  return Math.round(80 * 1.8 ** level);
}

export function loupeSpotBonus(level: number): number {
  return Math.min(level, LOUPE_MAX_LEVEL);
}

export function loupeDecoyReduction(level: number): number {
  return Math.min(Math.floor(level / 2), LOUPE_MAX_LEVEL);
}

// Amélioration "Carnet de pistes" : à la fouille manuelle, ajoute des points
// cliquables en plus de ceux de la Loupe de recherche, et donne une chance
// qu'un nouveau point apparaisse dans la scène après chaque clic (trouvaille ou
// leurre) — prolonge une scène au lieu d'obliger à en relancer une nouvelle.
export const PISTE_MAX_LEVEL = 6;
const PISTE_RESPAWN_CHANCE_PER_LEVEL = 0.08;
const PISTE_RESPAWN_CHANCE_MAX = 0.5;

export function pisteUpgradeCost(level: number): number {
  return Math.round(90 * 1.85 ** level);
}

export function pisteSpotBonus(level: number): number {
  return Math.min(level, PISTE_MAX_LEVEL);
}

export function pisteRespawnChance(level: number): number {
  return Math.min(PISTE_RESPAWN_CHANCE_MAX, level * PISTE_RESPAWN_CHANCE_PER_LEVEL);
}

// Clic manuel pendant une expédition : fait avancer la jauge sans attendre,
// mécanique de clicker en plus de l'attente passive. Le délai est anti-double-clic
// seulement (pas anti-triche : partie solo, sauvegarde locale). Le gain de base
// double à chaque niveau de Guide de terrain (retour utilisateur 2026-11-30 :
// 4s fixes ramenés à 1s de base, doublés par amélioration plutôt que fixes).
const EXPEDITION_CLICK_BASE_REDUCTION_MS = 1_000;

export function expeditionClickReductionMs(guideLevel: number): number {
  return EXPEDITION_CLICK_BASE_REDUCTION_MS * 2 ** guideLevel;
}

export const EXPEDITION_CLICK_COOLDOWN_MS = 120;

// Déblocage des régions (ordre de data/real/zones.json) : la première zone est
// la zone de départ (gratuite), chaque région suivante coûte plus cher — les
// pièces gagnées en expédition, en vente ou aux mini-jeux financent l'accès.
// Base réduite de 2.5 à 1.7 le 2026-11-30 (passage de 3 à 9 zones réelles) :
// avec 2.5, la 9ᵉ zone coûtait ~244 000 pièces, hors de portée face aux gains
// d'expédition/vente ci-dessus ; 1.7 la ramène à ~16 000, du même ordre de
// grandeur que les paliers d'amélioration les plus chers. Non calibré par
// simulation, à revoir en P2.
export function zoneUnlockCost(zoneIndex: number): number {
  if (zoneIndex <= 0) return 0;
  return Math.round(400 * 1.7 ** (zoneIndex - 1));
}

// Déblocage (unique, pas de palier) du bouton "Passer l'ouverture" du booster :
// envoie directement le reste des trouvailles vers le plan de travail sans les
// révéler une à une. Coût fixe, pas de courbe (un seul achat possible).
export const BOOSTER_SKIP_COST = 150;

// Ordre d'ouverture façon booster : du plus commun au plus rare, la rareté la plus
// élevée est donc révélée en dernier.
export function sortByRarityAscending<T>(items: readonly T[], rareteOf: (item: T) => RareteNiveau): T[] {
  return [...items].sort((a, b) => rareteRank(rareteOf(a)) - rareteRank(rareteOf(b)));
}

export interface Weighted {
  collectibleTypeId: string;
  poidsLudique: number;
  categorie?: string;
  rareteAffichee?: RareteNiveau;
}

export function applyRarityLuckBoost(weights: Weighted[], jumellesLevel: number): Weighted[] {
  if (jumellesLevel <= 0) return weights;
  return weights.map((w) => {
    if (!w.rareteAffichee) return w;
    const multiplier = jumellesRarityMultiplier(jumellesLevel, rareteRank(w.rareteAffichee));
    return { ...w, poidsLudique: w.poidsLudique * multiplier };
  });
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
