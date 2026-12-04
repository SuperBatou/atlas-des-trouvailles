import { describe, it, expect } from 'vitest';
import {
  weightedDraw,
  sacocheCapacity,
  sacocheUpgradeCost,
  jumellesUpgradeCost,
  assistantCost,
  guideUpgradeCost,
  expeditionDurationMs,
  EXPEDITION_DURATION_MS,
  maxConcurrentExpeditions,
  applyRarityLuckBoost,
  jumellesRarityMultiplier,
  duplicateSellPrice,
  sortByRarityAscending,
  autoSellUpgradeCost,
  AUTO_SELL_MAX_LEVEL,
  autoExpeditionUpgradeCost,
  autoExpeditionIntervalMs,
  autoOpenUpgradeCost,
  autoOpenIntervalMs,
  zoneUnlockCost,
  loupeUpgradeCost,
  loupeSpotBonus,
  loupeDecoyReduction,
  LOUPE_MAX_LEVEL,
  expeditionClickReductionMs,
  expertiseUpgradeCost,
  expertiseSellMultiplier,
  effectiveSellPrice,
  pisteUpgradeCost,
  pisteSpotBonus,
  pisteRespawnChance,
  PISTE_MAX_LEVEL,
} from './economy';

describe('weightedDraw', () => {
  it('only ever picks from the given ids', () => {
    const weights = [
      { collectibleTypeId: 'a', poidsLudique: 50 },
      { collectibleTypeId: 'b', poidsLudique: 30 },
      { collectibleTypeId: 'c', poidsLudique: 20 },
    ];
    const results = weightedDraw(weights, 200, Math.random);
    expect(results).toHaveLength(200);
    for (const id of results) expect(['a', 'b', 'c']).toContain(id);
  });

  it('respects relative weights with a deterministic rng', () => {
    const weights = [
      { collectibleTypeId: 'a', poidsLudique: 1 },
      { collectibleTypeId: 'b', poidsLudique: 1 },
    ];
    // rng always returns just under 0 -> always lands on the first weight bucket
    expect(weightedDraw(weights, 3, () => 0)).toEqual(['a', 'a', 'a']);
    // rng returns just under 1 -> lands past "a"'s share, into "b"
    expect(weightedDraw(weights, 3, () => 0.9999)).toEqual(['b', 'b', 'b']);
  });

  it('returns nothing when there is nothing to draw from', () => {
    expect(weightedDraw([], 5)).toEqual([]);
  });
});

describe('économie de la sacoche', () => {
  it('la capacité augmente avec le niveau', () => {
    expect(sacocheCapacity(1)).toBe(3);
    expect(sacocheCapacity(2)).toBe(4);
  });

  it("le coût d'amélioration croît avec le niveau, de façon exponentielle (pas linéaire)", () => {
    expect(sacocheUpgradeCost(1)).toBeLessThan(sacocheUpgradeCost(2));
    // croissance exponentielle : l'écart entre deux paliers s'élargit à mesure
    // qu'on monte, contrairement à une simple progression linéaire (+cost fixe).
    const gap1 = sacocheUpgradeCost(2) - sacocheUpgradeCost(1);
    const gap2 = sacocheUpgradeCost(4) - sacocheUpgradeCost(3);
    expect(gap2).toBeGreaterThan(gap1);
  });

  it("une seule vente d'objet exceptionnel ne doit pas financer plusieurs paliers de sacoche d'un coup", () => {
    // Retour de test (2026-11-29) : vendre un objet "exceptionnel" permettait
    // d'enchaîner plusieurs améliorations d'affilée. Simule un achat glouton
    // (on achète tant qu'on peut) à partir du seul argent de cette vente.
    let money = duplicateSellPrice('exceptionnel');
    let level = 1;
    let purchases = 0;
    while (money >= sacocheUpgradeCost(level)) {
      money -= sacocheUpgradeCost(level);
      level += 1;
      purchases += 1;
    }
    expect(purchases).toBeLessThanOrEqual(1);
  });
});

describe('prix de revente des doublons', () => {
  it('croît avec la rareté affichée', () => {
    expect(duplicateSellPrice('tres_commun')).toBeLessThan(duplicateSellPrice('commun'));
    expect(duplicateSellPrice('commun')).toBeLessThan(duplicateSellPrice('rare'));
    expect(duplicateSellPrice('rare')).toBeLessThan(duplicateSellPrice('exceptionnel'));
  });
});

describe('équipement (jumelles, assistant)', () => {
  it("le coût des jumelles croît avec le niveau", () => {
    expect(jumellesUpgradeCost(0)).toBeLessThan(jumellesUpgradeCost(1));
  });

  it("le coût d'un assistant croît avec le nombre déjà embauché", () => {
    expect(assistantCost(0)).toBeLessThan(assistantCost(1));
  });

  it('chaque assistant ajoute une expédition simultanée', () => {
    expect(maxConcurrentExpeditions(0)).toBe(1);
    expect(maxConcurrentExpeditions(2)).toBe(3);
  });
});

describe('guide de terrain (durée des expéditions)', () => {
  it('sans niveau, la durée vaut la base (5 minutes)', () => {
    expect(expeditionDurationMs(0)).toBe(EXPEDITION_DURATION_MS);
    expect(EXPEDITION_DURATION_MS).toBe(5 * 60_000);
  });

  it('chaque niveau réduit la durée, avec un plancher', () => {
    expect(expeditionDurationMs(1)).toBeLessThan(expeditionDurationMs(0));
    expect(expeditionDurationMs(20)).toBeGreaterThanOrEqual(45_000);
  });

  it("le coût d'amélioration croît avec le niveau", () => {
    expect(guideUpgradeCost(0)).toBeLessThan(guideUpgradeCost(1));
  });
});

describe('auto-expédition et auto-ouverture (intervalles)', () => {
  it('niveau 1 = intervalle de base (5 minutes), réduit ensuite par niveau', () => {
    expect(autoExpeditionIntervalMs(1)).toBe(5 * 60_000);
    expect(autoExpeditionIntervalMs(2)).toBeLessThan(autoExpeditionIntervalMs(1));
    expect(autoOpenIntervalMs(1)).toBe(5 * 60_000);
    expect(autoOpenIntervalMs(2)).toBeLessThan(autoOpenIntervalMs(1));
  });

  it('plancher à 60 secondes même à très haut niveau', () => {
    expect(autoExpeditionIntervalMs(50)).toBeGreaterThanOrEqual(60_000);
    expect(autoOpenIntervalMs(50)).toBeGreaterThanOrEqual(60_000);
  });

  it("le coût d'amélioration croît avec le niveau", () => {
    expect(autoExpeditionUpgradeCost(0)).toBeLessThan(autoExpeditionUpgradeCost(1));
    expect(autoOpenUpgradeCost(0)).toBeLessThan(autoOpenUpgradeCost(1));
  });
});

describe('auto-vente par palier (économie)', () => {
  it('6 raretés = 6 niveaux possibles', () => {
    expect(AUTO_SELL_MAX_LEVEL).toBe(6);
  });

  it("le coût d'amélioration croît avec le niveau", () => {
    expect(autoSellUpgradeCost(0)).toBeLessThan(autoSellUpgradeCost(1));
  });
});

describe('déblocage des régions', () => {
  it('la première zone (zone de départ) est gratuite', () => {
    expect(zoneUnlockCost(0)).toBe(0);
  });

  it('chaque région suivante coûte plus cher que la précédente', () => {
    expect(zoneUnlockCost(1)).toBeGreaterThan(zoneUnlockCost(0));
    expect(zoneUnlockCost(2)).toBeGreaterThan(zoneUnlockCost(1));
  });
});

describe('loupe de recherche (fouille à la main)', () => {
  it("le coût d'amélioration croît avec le niveau", () => {
    expect(loupeUpgradeCost(0)).toBeLessThan(loupeUpgradeCost(1));
  });

  it('le bonus d\'indices et la réduction de leurres sont plafonnés au niveau max', () => {
    expect(loupeSpotBonus(LOUPE_MAX_LEVEL)).toBe(LOUPE_MAX_LEVEL);
    expect(loupeSpotBonus(LOUPE_MAX_LEVEL + 10)).toBe(LOUPE_MAX_LEVEL);
    expect(loupeDecoyReduction(0)).toBe(0);
    expect(loupeDecoyReduction(LOUPE_MAX_LEVEL + 10)).toBeLessThanOrEqual(LOUPE_MAX_LEVEL);
  });
});

describe('carnet de pistes (points de recherche manuelle)', () => {
  it("le coût d'amélioration croît avec le niveau", () => {
    expect(pisteUpgradeCost(0)).toBeLessThan(pisteUpgradeCost(1));
  });

  it('le bonus de points et la chance de réapparition sont plafonnés au niveau max', () => {
    expect(pisteSpotBonus(PISTE_MAX_LEVEL)).toBe(PISTE_MAX_LEVEL);
    expect(pisteSpotBonus(PISTE_MAX_LEVEL + 10)).toBe(PISTE_MAX_LEVEL);
    expect(pisteRespawnChance(0)).toBe(0);
    expect(pisteRespawnChance(PISTE_MAX_LEVEL)).toBeLessThanOrEqual(0.5);
    expect(pisteRespawnChance(100)).toBeLessThanOrEqual(0.5);
  });

  it('la chance de réapparition croît avec le niveau', () => {
    expect(pisteRespawnChance(1)).toBeLessThan(pisteRespawnChance(2));
  });
});

describe('carnet d’expertise (valeur de vente)', () => {
  it("le coût d'amélioration croît avec le niveau", () => {
    expect(expertiseUpgradeCost(0)).toBeLessThan(expertiseUpgradeCost(1));
  });

  it('le multiplicateur vaut 1 sans amélioration et croît avec le niveau', () => {
    expect(expertiseSellMultiplier(0)).toBe(1);
    expect(expertiseSellMultiplier(1)).toBeGreaterThan(expertiseSellMultiplier(0));
  });

  it('le prix effectif suit le multiplicateur', () => {
    expect(effectiveSellPrice('commun', 0)).toBe(duplicateSellPrice('commun'));
    expect(effectiveSellPrice('commun', 1)).toBeGreaterThan(duplicateSellPrice('commun'));
  });
});

describe('clic d’accélération (temps gagné par clic)', () => {
  it('vaut 1 seconde sans amélioration de guide de terrain', () => {
    expect(expeditionClickReductionMs(0)).toBe(1_000);
  });

  it('double à chaque niveau de guide de terrain', () => {
    expect(expeditionClickReductionMs(1)).toBe(2_000);
    expect(expeditionClickReductionMs(2)).toBe(4_000);
  });
});

describe('applyRarityLuckBoost (jumelles)', () => {
  it('ne modifie rien sans jumelles', () => {
    const weights = [{ collectibleTypeId: 'a', poidsLudique: 10, rareteAffichee: 'rare' as const }];
    expect(applyRarityLuckBoost(weights, 0)).toEqual(weights);
  });

  it('ne modifie jamais le très commun', () => {
    const weights = [{ collectibleTypeId: 'a', poidsLudique: 10, rareteAffichee: 'tres_commun' as const }];
    expect(applyRarityLuckBoost(weights, 5)[0].poidsLudique).toBe(10);
  });

  it('booste d\'autant plus que la rareté est élevée', () => {
    const weights = [
      { collectibleTypeId: 'rare', poidsLudique: 10, rareteAffichee: 'rare' as const },
      { collectibleTypeId: 'except', poidsLudique: 10, rareteAffichee: 'exceptionnel' as const },
    ];
    const boosted = applyRarityLuckBoost(weights, 2);
    const rareBoost = boosted.find((w) => w.collectibleTypeId === 'rare')!.poidsLudique;
    const exceptBoost = boosted.find((w) => w.collectibleTypeId === 'except')!.poidsLudique;
    expect(rareBoost).toBeGreaterThan(10);
    expect(exceptBoost).toBeGreaterThan(rareBoost);
  });

  it('le multiplicateur croît avec le niveau', () => {
    expect(jumellesRarityMultiplier(2, 5)).toBeGreaterThan(jumellesRarityMultiplier(1, 5));
  });
});

describe('sortByRarityAscending', () => {
  it('ordonne du plus commun au plus rare (booster : rareté en dernier)', () => {
    const items = ['rare', 'tres_commun', 'exceptionnel', 'commun'] as const;
    const sorted = sortByRarityAscending(items, (r) => r);
    expect(sorted).toEqual(['tres_commun', 'commun', 'rare', 'exceptionnel']);
  });

  it("ne modifie pas le tableau d'origine", () => {
    const items = ['rare', 'tres_commun'] as const;
    const original = [...items];
    sortByRarityAscending(items, (r) => r);
    expect(items).toEqual(original);
  });
});
