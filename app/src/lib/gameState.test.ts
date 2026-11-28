import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { pilotCollectibles } from './content';

function createFakeLocalStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
}

// gameState.svelte.ts touches localStorage/crypto at module scope (its exported `game`
// singleton), so the fake storage must exist before that module is first imported.
let GameState: typeof import('./gameState.svelte').GameState;

beforeAll(async () => {
  (globalThis as unknown as { localStorage: Storage }).localStorage =
    createFakeLocalStorage() as unknown as Storage;
  ({ GameState } = await import('./gameState.svelte'));
});

beforeEach(() => {
  (globalThis.localStorage as unknown as { clear: () => void }).clear();
});

const [leaf, feather, insect] = pilotCollectibles.map((c) => c.id);

describe('découverte et rangement', () => {
  it('une première trouvaille part dans la pile à ranger, pas directement dans la collection', () => {
    const game = new GameState();
    const draw = game.collectManualFind(leaf);
    expect(draw.isNewDiscovery).toBe(true);
    expect(game.unplaced).toEqual([leaf]);
    expect(game.placements[leaf]).toBeUndefined();
  });

  it('une seconde trouvaille de la même espèce est un doublon', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    const second = game.collectManualFind(leaf);
    expect(second.isNewDiscovery).toBe(false);
    expect(game.duplicates[leaf]).toBe(1);
    expect(game.unplaced).toEqual([leaf]); // toujours un seul exemplaire en attente
  });

  it('placeItem range la trouvaille et débloque son entrée', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    game.placeItem(leaf);
    expect(game.unplaced).toEqual([]);
    expect(game.placements[leaf]).toBeDefined();
  });

  it('placeItem ignore un id qui n’est pas en attente', () => {
    const game = new GameState();
    game.placeItem(leaf);
    expect(game.placements[leaf]).toBeUndefined();
  });
});

describe('vente de doublons', () => {
  it('vendre un doublon augmente l’argent et jamais en dessous de zéro doublon', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    game.collectManualFind(leaf);
    const moneyBefore = game.money;
    game.sellDuplicate(leaf);
    const moneyAfterSale = game.money;
    expect(moneyAfterSale).toBeGreaterThan(moneyBefore);
    expect(game.duplicates[leaf]).toBe(0);
    game.sellDuplicate(leaf); // rien à vendre : ne doit pas créditer une seconde fois
    expect(game.duplicates[leaf]).toBe(0);
    expect(game.money).toBe(moneyAfterSale);
  });

  it('ne vend jamais le premier exemplaire rangé', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    game.placeItem(leaf);
    game.sellDuplicate(leaf); // aucun doublon : no-op
    expect(game.placements[leaf]).toBeDefined();
    expect(game.money).toBe(0);
  });
});

describe('auto-vente', () => {
  it('un doublon est vendu immédiatement une fois l’auto-vente débloquée et activée', () => {
    const game = new GameState();
    game.money = 1000;
    game.buyAutoSellUnlock();
    expect(game.upgrades.autoSellUnlocked).toBe(true);
    expect(game.upgrades.autoSellEnabled).toBe(true);

    const moneyBeforeDuplicate = game.money;
    game.collectManualFind(feather); // première trouvaille, pas concernée
    game.collectManualFind(feather); // doublon -> auto-vendu
    expect(game.duplicates[feather] ?? 0).toBe(0);
    expect(game.money).toBeGreaterThan(moneyBeforeDuplicate);
  });

  it('désactiver l’auto-vente revient à stocker les doublons normalement', () => {
    const game = new GameState();
    game.money = 1000;
    game.buyAutoSellUnlock();
    game.setAutoSellEnabled(false);
    game.collectManualFind(insect);
    game.collectManualFind(insect);
    expect(game.duplicates[insect]).toBe(1);
  });
});

describe('expéditions', () => {
  it('ne peut pas dépasser le nombre maximum d’expéditions simultanées', () => {
    const game = new GameState();
    expect(game.maxConcurrentExpeditions).toBe(1);
    game.startExpedition();
    game.startExpedition(); // au-delà de la capacité (1 sans assistant) : ignoré
    expect(game.expeditions).toHaveLength(1);
  });

  it('un assistant supplémentaire autorise une expédition de plus', () => {
    const game = new GameState();
    game.money = 1000;
    game.buyAssistant();
    game.startExpedition();
    game.startExpedition();
    expect(game.expeditions).toHaveLength(2);
  });

  it('réclamer une expédition non terminée ne distribue rien (pas de récompense anticipée)', () => {
    const game = new GameState();
    game.startExpedition();
    const [expedition] = game.expeditions;
    game.claimExpedition(expedition.id);
    expect(game.pendingReveal).toBeNull();
    expect(game.expeditions).toHaveLength(1); // toujours en cours
  });

  it('réclamer une expédition terminée distribue exactement sa capacité, une seule fois', () => {
    const game = new GameState();
    game.startExpedition();
    const [expedition] = game.expeditions;
    expedition.startedAt -= expedition.durationMs; // simule l'écoulement du temps
    game.now = Date.now();
    game.claimExpedition(expedition.id);
    expect(game.pendingReveal).toHaveLength(expedition.capacity);
    expect(game.expeditions).toHaveLength(0);
    // une seconde tentative sur le même id ne fait rien (déjà consommée)
    game.claimExpedition(expedition.id);
    expect(game.pendingReveal).toHaveLength(expedition.capacity);
  });
});

describe('améliorations', () => {
  it('un achat échoue silencieusement si l’argent est insuffisant', () => {
    const game = new GameState();
    const levelBefore = game.upgrades.sacocheLevel;
    game.buySacocheUpgrade();
    expect(game.upgrades.sacocheLevel).toBe(levelBefore);
    expect(game.money).toBeGreaterThanOrEqual(0);
  });

  it('un achat réussit et débite le bon montant quand l’argent suffit', () => {
    const game = new GameState();
    game.money = 1000;
    const moneyBefore = game.money;
    game.buySacocheUpgrade();
    expect(game.upgrades.sacocheLevel).toBe(2);
    expect(game.money).toBeLessThan(moneyBefore);
    expect(game.money).toBeGreaterThanOrEqual(0);
  });
});

describe('sauvegarde (export/import/reset)', () => {
  it('exportSave puis importSave restaure un état identique', () => {
    const game = new GameState();
    game.money = 42;
    game.collectManualFind(leaf);
    const dump = game.exportSave();

    const restored = new GameState();
    const result = restored.importSave(dump);
    expect(result.ok).toBe(true);
    expect(restored.money).toBe(42);
    expect(restored.unplaced).toEqual([leaf]);
  });

  it('un JSON invalide est rejeté sans modifier l’état courant', () => {
    const game = new GameState();
    game.money = 7;
    const result = game.importSave('ceci n’est pas du json');
    expect(result.ok).toBe(false);
    expect(game.money).toBe(7);
  });

  it('un JSON valide mais de forme inconnue est rejeté', () => {
    const game = new GameState();
    game.money = 7;
    const result = game.importSave(JSON.stringify({ hello: 'world' }));
    expect(result.ok).toBe(false);
    expect(game.money).toBe(7);
  });

  it('resetGame remet la partie à zéro', () => {
    const game = new GameState();
    game.money = 500;
    game.collectManualFind(leaf);
    game.resetGame();
    expect(game.money).toBe(0);
    expect(game.unplaced).toEqual([]);
    expect(game.claimed).toEqual({});
  });
});
