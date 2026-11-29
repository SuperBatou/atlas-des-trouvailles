import { describe, it, expect } from 'vitest';
import { generateScene, pickWeightedSceneIds } from './manualSearch';

describe('generateScene', () => {
  it('creates one spot per collectible plus the requested decoys', () => {
    const scene = generateScene(['a', 'b', 'c'], 2, Math.random);
    expect(scene).toHaveLength(5);
    expect(scene.filter((s) => s.kind === 'collectible')).toHaveLength(3);
    expect(scene.filter((s) => s.kind === 'decoy')).toHaveLength(2);
  });

  it('maps every collectible id to exactly one spot', () => {
    const scene = generateScene(['a', 'b', 'c'], 0, Math.random);
    const ids = scene.map((s) => s.collectibleId).sort();
    expect(ids).toEqual(['a', 'b', 'c']);
  });

  it('keeps every spot within the scene bounds', () => {
    const scene = generateScene(['a', 'b', 'c', 'd'], 3, Math.random);
    for (const spot of scene) {
      expect(spot.xPct).toBeGreaterThanOrEqual(0);
      expect(spot.xPct).toBeLessThanOrEqual(100);
      expect(spot.yPct).toBeGreaterThanOrEqual(0);
      expect(spot.yPct).toBeLessThanOrEqual(100);
    }
  });

  it('gives decoys a flavor message and no collectibleId', () => {
    const scene = generateScene(['a'], 1, Math.random);
    const decoy = scene.find((s) => s.kind === 'decoy');
    expect(decoy?.message).toBeTruthy();
    expect(decoy?.collectibleId).toBeUndefined();
  });
});

describe('pickWeightedSceneIds', () => {
  const weights = [
    { collectibleTypeId: 'commun', poidsLudique: 50 },
    { collectibleTypeId: 'rare', poidsLudique: 2 },
  ];

  it('never returns more ids than requested or than the pool size', () => {
    expect(pickWeightedSceneIds(weights, 5, Math.random)).toHaveLength(2);
    expect(pickWeightedSceneIds(weights, 1, Math.random)).toHaveLength(1);
  });

  it('never repeats the same id within one scene (sampling without replacement)', () => {
    const ids = pickWeightedSceneIds(weights, 2, Math.random);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('favors the heavier weight across many draws', () => {
    let commonFirst = 0;
    for (let i = 0; i < 200; i++) {
      const [first] = pickWeightedSceneIds(weights, 1, Math.random);
      if (first === 'commun') commonFirst += 1;
    }
    expect(commonFirst).toBeGreaterThan(150);
  });

  it('ignores zero-weight entries', () => {
    const withZero = [...weights, { collectibleTypeId: 'absent', poidsLudique: 0 }];
    const ids = pickWeightedSceneIds(withZero, 10, Math.random);
    expect(ids).not.toContain('absent');
  });
});
