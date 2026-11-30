import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { pilotCollectibles, zones } from './content';
import { AUTO_SELL_MAX_LEVEL } from './economy';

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

// game.unplaced contient des { uid, collectibleId } (identité stable par exemplaire,
// pour le glisser-déposer libre) : ces aides simplifient les assertions des tests.
function ids(game: InstanceType<typeof GameState>): string[] {
  return game.unplaced.map((f) => f.collectibleId);
}
function uidOf(game: InstanceType<typeof GameState>, collectibleId: string, occurrence = 0): string {
  return game.unplaced.filter((f) => f.collectibleId === collectibleId)[occurrence].uid;
}

describe('découverte et rangement', () => {
  it('une première trouvaille part dans la pile à ranger, pas directement dans la collection', () => {
    const game = new GameState();
    const draw = game.collectManualFind(leaf);
    expect(draw.isNewDiscovery).toBe(true);
    expect(ids(game)).toEqual([leaf]);
    expect(game.placements[leaf]).toBeUndefined();
  });

  it('une seconde trouvaille de la même espèce est un doublon en vrac, pas rangé tout seul', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    const second = game.collectManualFind(leaf);
    expect(second.isNewDiscovery).toBe(false);
    expect(game.duplicates[leaf] ?? 0).toBe(0); // pas encore rangé : rien en réserve
    expect(ids(game)).toEqual([leaf, leaf]); // les deux exemplaires attendent en vrac
    // deux exemplaires distincts, même espèce : identités stables différentes
    expect(game.unplaced[0].uid).not.toBe(game.unplaced[1].uid);
  });

  it('ranger un doublon après le premier exemplaire l’ajoute à la réserve', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    game.collectManualFind(leaf);
    game.placeItem(uidOf(game, leaf, 0)); // range le premier exemplaire
    expect(game.placements[leaf]).toBeDefined();
    expect(ids(game)).toEqual([leaf]);
    game.placeItem(uidOf(game, leaf, 0)); // le doublon rejoint la réserve au lieu d'écraser le rangement
    expect(ids(game)).toEqual([]);
    expect(game.duplicates[leaf]).toBe(1);
  });

  it('placeItem range la trouvaille et débloque son entrée', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    game.placeItem(uidOf(game, leaf));
    expect(ids(game)).toEqual([]);
    expect(game.placements[leaf]).toBeDefined();
  });

  it('placeItem ignore un uid qui n’est pas en attente', () => {
    const game = new GameState();
    game.placeItem('uid-inconnu');
    expect(game.placements[leaf]).toBeUndefined();
  });
});

describe('vente de doublons', () => {
  it('vendre un doublon augmente l’argent et jamais en dessous de zéro doublon', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    game.placeItem(uidOf(game, leaf)); // premier exemplaire rangé
    game.collectManualFind(leaf);
    game.placeItem(uidOf(game, leaf)); // doublon rangé : rejoint la réserve vendable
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
    game.placeItem(uidOf(game, leaf));
    game.sellDuplicate(leaf); // aucun doublon : no-op
    expect(game.placements[leaf]).toBeDefined();
    expect(game.money).toBe(0);
  });
});

describe('auto-vente', () => {
  it('un doublon est vendu immédiatement une fois l’auto-vente débloquée et activée', () => {
    const game = new GameState();
    game.money = 1_000_000;
    // Toutes les raretés couvertes, pour que le test ne dépende pas de la rareté
    // réelle (data/real) de "feather" dans le jeu de données du moment.
    for (let i = 0; i < AUTO_SELL_MAX_LEVEL; i++) game.buyAutoSellUpgrade();
    expect(game.upgrades.autoSellLevel).toBe(AUTO_SELL_MAX_LEVEL);
    expect(game.upgrades.autoSellEnabled).toBe(true);

    const moneyBeforeDuplicate = game.money;
    game.collectManualFind(feather); // première trouvaille, pas concernée
    game.collectManualFind(feather); // doublon -> auto-vendu
    expect(game.duplicates[feather] ?? 0).toBe(0);
    expect(game.money).toBeGreaterThan(moneyBeforeDuplicate);
  });

  it('désactiver l’auto-vente revient à devoir ranger les doublons en vrac', () => {
    const game = new GameState();
    game.money = 1_000_000;
    for (let i = 0; i < AUTO_SELL_MAX_LEVEL; i++) game.buyAutoSellUpgrade();
    game.setAutoSellEnabled(false);
    game.collectManualFind(insect);
    game.collectManualFind(insect);
    expect(ids(game)).toEqual([insect, insect]);
    game.placeItem(uidOf(game, insect, 0));
    game.placeItem(uidOf(game, insect, 0));
    expect(game.duplicates[insect]).toBe(1);
  });

  it('un niveau ne couvre que les raretés les moins rares, pas les suivantes', () => {
    // leaf et feather sont "tres_commun" (rang 0), insect est "commun" (rang 1)
    // dans data/real : le niveau 1 doit vendre les deux premiers mais pas le troisième.
    const game = new GameState();
    game.money = 1_000_000;
    game.buyAutoSellUpgrade(); // niveau 1 : tres_commun seulement
    expect(game.upgrades.autoSellLevel).toBe(1);

    game.collectManualFind(leaf); // première fois : jamais auto-vendue, reste à ranger
    game.collectManualFind(leaf); // doublon tres_commun -> auto-vendu
    expect(ids(game).filter((id) => id === leaf)).toHaveLength(1);

    game.collectManualFind(insect); // première fois : jamais auto-vendue, reste à ranger
    game.collectManualFind(insect); // doublon commun -> pas encore couvert, reste en vrac
    expect(ids(game).filter((id) => id === insect)).toHaveLength(2);

    game.buyAutoSellUpgrade(); // niveau 2 : + commun
    game.collectManualFind(insect); // nouveau doublon commun -> désormais auto-vendu
    expect(ids(game).filter((id) => id === insect)).toHaveLength(2); // les 2 précédents restent, pas rétroactif
  });
});

describe('plan de travail : vente directe en vrac (comptoir)', () => {
  it('autorise de vendre une trouvaille jamais rangée (choix délibéré du joueur)', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    const sold = game.sellFromTray(uidOf(game, leaf));
    expect(sold).toBe(true);
    expect(ids(game)).toEqual([]);
    expect(game.money).toBeGreaterThan(0);
    expect(game.placements[leaf]).toBeUndefined(); // vendue direct : jamais rangée
  });

  it('vend un doublon directement depuis le vrac sans le ranger', () => {
    const game = new GameState();
    game.collectManualFind(leaf);
    game.placeItem(uidOf(game, leaf)); // premier exemplaire en sécurité
    game.collectManualFind(leaf); // doublon en vrac
    const sold = game.sellFromTray(uidOf(game, leaf));
    expect(sold).toBe(true);
    expect(ids(game)).toEqual([]);
    expect(game.duplicates[leaf] ?? 0).toBe(0); // vendu direct, jamais passé par la réserve
    expect(game.money).toBeGreaterThan(0);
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

describe('clic d’accélération (clicker)', () => {
  it('rapproche la fin de l’expédition en cours', () => {
    const game = new GameState();
    game.startExpedition();
    const [expedition] = game.expeditions;
    const remainingBefore = game.expeditionRemainingMs(expedition);
    const applied = game.boostExpedition(expedition.id);
    expect(applied).toBe(true);
    expect(game.expeditionRemainingMs(game.expeditions[0])).toBeLessThan(remainingBefore);
  });

  it('un second clic immédiat est ignoré (anti-double-clic)', () => {
    const game = new GameState();
    game.startExpedition();
    const [expedition] = game.expeditions;
    expect(game.boostExpedition(expedition.id)).toBe(true);
    expect(game.boostExpedition(expedition.id)).toBe(false);
  });

  it('ne fait rien sur une expédition déjà prête ou inconnue', () => {
    const game = new GameState();
    game.startExpedition();
    const [expedition] = game.expeditions;
    expedition.startedAt -= expedition.durationMs; // prête
    expect(game.boostExpedition(expedition.id)).toBe(false);
    expect(game.boostExpedition('id-inconnu')).toBe(false);
  });
});

describe('auto-expédition', () => {
  it("relance automatiquement une expédition une fois l'intervalle écoulé", () => {
    const game = new GameState();
    game.money = 1_000_000;
    game.buyAutoExpeditionUpgrade();
    expect(game.expeditions).toHaveLength(0);
    game.lastAutoExpeditionAt = Date.now() - 999_999_999; // intervalle largement dépassé
    game.tick();
    expect(game.expeditions).toHaveLength(1);
  });

  it("n'avance pas tant qu'aucun emplacement n'est libre", () => {
    const game = new GameState();
    game.money = 1_000_000;
    game.startExpedition(); // occupe le seul emplacement (sans assistant)
    game.buyAutoExpeditionUpgrade();
    game.lastAutoExpeditionAt = Date.now() - 999_999_999;
    game.tick();
    expect(game.expeditions).toHaveLength(1); // toujours la même, aucune nouvelle lancée
  });
});

describe('auto-ouverture de sacoche', () => {
  it('ouvre automatiquement une expédition prête, direct vers le plan de travail', () => {
    const game = new GameState();
    game.money = 1_000_000;
    game.startExpedition();
    const [expedition] = game.expeditions;
    expedition.startedAt -= expedition.durationMs; // prête
    game.buyAutoOpenUpgrade();
    game.lastAutoOpenAt = Date.now() - 999_999_999;
    game.tick();
    expect(game.expeditions).toHaveLength(0);
    expect(game.pendingReveal).toBeNull(); // jamais passé par la pile de révélation
    expect(game.unplaced.length).toBeGreaterThan(0);
  });
});

describe('régions à débloquer', () => {
  it('une partie neuve ne démarre qu’avec la zone de départ', () => {
    const game = new GameState();
    expect(game.unlockedZoneIds).toEqual([zones[0].id]);
    expect(game.isZoneUnlocked(zones[1].id)).toBe(false);
  });

  it('un déblocage échoue silencieusement si l’argent est insuffisant', () => {
    const game = new GameState();
    game.unlockZone(zones[1].id);
    expect(game.isZoneUnlocked(zones[1].id)).toBe(false);
  });

  it('un déblocage réussit et débite le bon montant quand l’argent suffit', () => {
    const game = new GameState();
    game.money = 1_000_000;
    const moneyBefore = game.money;
    game.unlockZone(zones[1].id);
    expect(game.isZoneUnlocked(zones[1].id)).toBe(true);
    expect(game.money).toBeLessThan(moneyBefore);
  });

  it('une partie restaurée sans unlockedZoneIds (sauvegarde antérieure) garde toutes les zones', () => {
    const game = new GameState();
    const legacy = JSON.parse(game.exportSave());
    delete legacy.unlockedZoneIds;
    const restored = new GameState();
    restored.importSave(JSON.stringify(legacy));
    expect(restored.unlockedZoneIds).toEqual(zones.map((z) => z.id));
  });
});

describe('mini-jeux', () => {
  it('crédite les pièces et compte la partie jouée', () => {
    const game = new GameState();
    const moneyBefore = game.money;
    game.rewardMiniGame(30, 'Test');
    expect(game.money).toBe(moneyBefore + 30);
    expect(game.stats.miniGamesPlayed).toBe(1);
    expect(game.stats.moneyEarnedTotal).toBe(30);
  });
});

describe('quêtes', () => {
  it('ne peut pas être réclamée tant que la condition n’est pas remplie', () => {
    const game = new GameState();
    game.claimQuest('q-first-expedition');
    expect(game.questsClaimed['q-first-expedition']).toBeUndefined();
  });

  it('crédite la récompense une fois la condition remplie, une seule fois', () => {
    const game = new GameState();
    game.money = 1_000_000;
    game.startExpedition();
    const moneyBefore = game.money;
    game.claimQuest('q-first-expedition');
    expect(game.questsClaimed['q-first-expedition']).toBe(true);
    expect(game.money).toBe(moneyBefore + 20);
    game.claimQuest('q-first-expedition'); // déjà réclamée : pas de double récompense
    expect(game.money).toBe(moneyBefore + 20);
  });
});

describe('succès', () => {
  it('se débloque tout seul (sans action du joueur) une fois la condition remplie', () => {
    const game = new GameState();
    game.money = 1_000_000;
    for (const zone of zones.slice(1)) game.unlockZone(zone.id);
    const moneyBefore = game.money;
    game.tick(); // les succès ne sont vérifiés qu'au tick
    expect(game.achievementsUnlocked['a-all-zones-unlocked']).toBe(true);
    expect(game.money).toBe(moneyBefore + 200);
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

describe('loupe de recherche', () => {
  it('un achat réussit et débite le bon montant quand l’argent suffit', () => {
    const game = new GameState();
    game.money = 1000;
    game.buyLoupeUpgrade();
    expect(game.upgrades.loupeLevel).toBe(1);
    expect(game.money).toBeLessThan(1000);
  });
});

describe('"Passer l’ouverture" (déblocage boutique + revealAll)', () => {
  it('le déblocage ne peut être acheté qu’une fois', () => {
    const game = new GameState();
    game.money = 1000;
    game.buyBoosterSkip();
    expect(game.upgrades.boosterSkipUnlocked).toBe(true);
    const moneyAfterFirstBuy = game.money;
    game.buyBoosterSkip();
    expect(game.money).toBe(moneyAfterFirstBuy); // pas débité deux fois
  });

  it('revealAll distribue tout le reste en une fois et vide pendingReveal', () => {
    const game = new GameState();
    game.startExpedition();
    const [expedition] = game.expeditions;
    expedition.startedAt -= expedition.durationMs;
    game.now = Date.now();
    game.claimExpedition(expedition.id);
    const pending = game.pendingReveal?.length ?? 0;
    expect(pending).toBeGreaterThan(0);
    const draws = game.revealAll();
    expect(draws).toHaveLength(pending);
    expect(game.pendingReveal).toBeNull();
  });

  it('revealAll ne fait rien sans révélation en attente', () => {
    const game = new GameState();
    expect(game.revealAll()).toEqual([]);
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
    expect(ids(restored)).toEqual([leaf]);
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
    expect(ids(game)).toEqual([]);
    expect(game.claimed).toEqual({});
  });
});
