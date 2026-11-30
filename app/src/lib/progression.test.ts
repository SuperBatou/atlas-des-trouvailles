import { describe, it, expect } from 'vitest';
import { ACHIEVEMENTS, QUESTS, type ProgressionSnapshot, type QuestDef } from './progression';

function emptySnapshot(overrides: Partial<ProgressionSnapshot> = {}): ProgressionSnapshot {
  return {
    discoveredCount: 0,
    totalCollectibles: 17,
    zoneCompletionCounts: [],
    unlockedZoneCount: 1,
    totalZoneCount: 3,
    stats: {
      expeditionsStarted: 0,
      miniGamesPlayed: 0,
      salesCount: 0,
      moneyEarnedTotal: 0,
      upgradesPurchased: 0,
    },
    upgrades: {
      sacocheLevel: 1,
      jumellesLevel: 0,
      loupeLevel: 0,
      assistants: 0,
      guideLevel: 0,
      autoExpeditionLevel: 0,
      autoOpenLevel: 0,
      autoSellLevel: 0,
      autoSellEnabled: false,
      boosterSkipUnlocked: false,
    },
    ...overrides,
  };
}

describe('identifiants uniques', () => {
  it("chaque succès a un identifiant unique", () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('chaque quête a un identifiant unique', () => {
    const ids = QUESTS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('conditions de progression', () => {
  it('aucun succès ni quête ne se déclenche sur une partie neuve', () => {
    const snapshot = emptySnapshot();
    expect(ACHIEVEMENTS.every((a) => !a.condition(snapshot))).toBe(true);
    expect(QUESTS.every((q) => !q.condition(snapshot))).toBe(true);
  });

  it('"Grand voyageur" et "Toute la carte" se déclenchent une fois toutes les régions débloquées', () => {
    const snapshot = emptySnapshot({ unlockedZoneCount: 3 });
    expect(ACHIEVEMENTS.find((a) => a.id === 'a-all-zones-unlocked')?.condition(snapshot)).toBe(true);
    expect(QUESTS.find((q) => q.id === 'q-unlock-all-zones')?.condition(snapshot)).toBe(true);
  });

  it("\"Terrain maîtrisé\" se déclenche dès qu'une région est entièrement découverte", () => {
    const snapshot = emptySnapshot({
      zoneCompletionCounts: [
        { found: 2, total: 5 },
        { found: 3, total: 3 },
      ],
    });
    expect(ACHIEVEMENTS.find((a) => a.id === 'a-zone-complete')?.condition(snapshot)).toBe(true);
  });

  it("\"Naturaliste accompli\" attend la découverte de toutes les espèces connues", () => {
    const partial = emptySnapshot({ discoveredCount: 16, totalCollectibles: 17 });
    const complete = emptySnapshot({ discoveredCount: 17, totalCollectibles: 17 });
    expect(ACHIEVEMENTS.find((a) => a.id === 'a-collection-all')?.condition(partial)).toBe(false);
    expect(ACHIEVEMENTS.find((a) => a.id === 'a-collection-all')?.condition(complete)).toBe(true);
  });
});

describe('chaînes de quêtes à paliers', () => {
  const chains = new Map<string, QuestDef[]>();
  for (const q of QUESTS) {
    if (!q.chaineId) continue;
    chains.set(q.chaineId, [...(chains.get(q.chaineId) ?? []), q]);
  }

  it('au moins une chaîne de quêtes à paliers existe', () => {
    expect(chains.size).toBeGreaterThan(0);
  });

  it('chaque chaîne a des niveaux consécutifs 1..niveauTotal, sans doublon', () => {
    for (const [, quests] of chains) {
      const total = quests[0].niveauTotal;
      const niveaux = quests.map((q) => q.niveau).sort((a, b) => (a ?? 0) - (b ?? 0));
      expect(quests.every((q) => q.niveauTotal === total)).toBe(true);
      expect(niveaux).toEqual(Array.from({ length: total ?? 0 }, (_, i) => i + 1));
    }
  });
});
