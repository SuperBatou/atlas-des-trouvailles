import { describe, it, expect } from 'vitest';
import { weightedDraw, sacocheCapacity, sacocheUpgradeCost, duplicateSellPrice } from './economy';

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

  it("le coût d'amélioration croît avec le niveau", () => {
    expect(sacocheUpgradeCost(1)).toBe(50);
    expect(sacocheUpgradeCost(2)).toBe(100);
  });
});

describe('prix de revente des doublons', () => {
  it('croît avec la rareté affichée', () => {
    expect(duplicateSellPrice('tres_commun')).toBeLessThan(duplicateSellPrice('commun'));
    expect(duplicateSellPrice('commun')).toBeLessThan(duplicateSellPrice('rare'));
    expect(duplicateSellPrice('rare')).toBeLessThan(duplicateSellPrice('exceptionnel'));
  });
});
