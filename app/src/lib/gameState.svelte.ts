import { pilotZone, zoneById, weightsWithCategoryForZone, collectibleById, rareteOf } from './content';
import {
  sacocheCapacity,
  sacocheUpgradeCost,
  jumellesUpgradeCost,
  assistantCost,
  guideUpgradeCost,
  expeditionDurationMs,
  maxConcurrentExpeditions,
  AUTO_SELL_UNLOCK_COST,
  duplicateSellPrice,
  weightedDraw,
  applyDetectionBoosts,
  sortByRarityAscending,
} from './economy';
import type { SaveDataV1, Placement, Expedition, Draw, Upgrades, LooseFind } from './types';

const SAVE_KEY = 'atlas-des-trouvailles-save-v1';

function isValidSaveShape(data: unknown): data is SaveDataV1 {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    d.version === 1 &&
    typeof d.money === 'number' &&
    typeof d.placements === 'object' &&
    typeof d.duplicates === 'object' &&
    Array.isArray(d.unplaced) &&
    typeof d.claimed === 'object' &&
    typeof d.upgrades === 'object' &&
    Array.isArray(d.expeditions) &&
    Array.isArray(d.log)
  );
}

function loadSave(): SaveDataV1 | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidSaveShape(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function defaultSaveData(): SaveDataV1 {
  return {
    version: 1,
    money: 0,
    placements: {},
    duplicates: {},
    unplaced: [],
    claimed: {},
    upgrades: {
      sacocheLevel: 1,
      jumellesLevel: 0,
      assistants: 0,
      autoSellUnlocked: false,
      autoSellEnabled: false,
      guideLevel: 0,
    },
    expeditions: [],
    pendingReveal: null,
    log: [],
  };
}

export class GameState {
  money = $state(0);
  placements = $state<Record<string, Placement>>({});
  duplicates = $state<Record<string, number>>({});
  unplaced = $state<LooseFind[]>([]);
  claimed = $state<Record<string, true>>({});
  upgrades = $state<Upgrades>({
    sacocheLevel: 1,
    jumellesLevel: 0,
    assistants: 0,
    autoSellUnlocked: false,
    autoSellEnabled: false,
    guideLevel: 0,
  });
  expeditions = $state<Expedition[]>([]);
  pendingReveal = $state<Draw[] | null>(null);
  log = $state<string[]>([]);
  // Horloge pilotée depuis l'UI (setInterval) pour que les getters temporels
  // se recalculent sans dépendre d'un Date.now() non réactif.
  now = $state(Date.now());

  constructor() {
    const saved = loadSave();
    if (saved) this.applySave(saved);
  }

  tick() {
    this.now = Date.now();
  }

  private applySave(saved: SaveDataV1) {
    this.money = saved.money;
    this.placements = saved.placements;
    this.duplicates = saved.duplicates;
    this.unplaced = saved.unplaced ?? [];
    this.claimed = saved.claimed ?? {};
    this.upgrades = { guideLevel: 0, ...saved.upgrades };
    this.expeditions = saved.expeditions ?? [];
    this.pendingReveal = saved.pendingReveal;
    this.log = saved.log;
  }

  private toSaveData(): SaveDataV1 {
    return {
      version: 1,
      money: this.money,
      placements: this.placements,
      duplicates: this.duplicates,
      unplaced: this.unplaced,
      claimed: this.claimed,
      upgrades: this.upgrades,
      expeditions: this.expeditions,
      pendingReveal: this.pendingReveal,
      log: this.log,
    };
  }

  private save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.toSaveData()));
    } catch {
      // stockage indisponible (navigation privée, quota) : on continue sans persister
    }
  }

  exportSave(): string {
    return JSON.stringify(this.toSaveData(), null, 2);
  }

  importSave(json: string): { ok: true } | { ok: false; error: string } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      return { ok: false, error: "Le fichier n'est pas un JSON valide." };
    }
    if (!isValidSaveShape(parsed)) {
      return { ok: false, error: 'Ce fichier ne correspond pas à une sauvegarde reconnue.' };
    }
    this.applySave(parsed);
    this.save();
    return { ok: true };
  }

  resetGame() {
    this.applySave(defaultSaveData());
    this.save();
  }

  // Mode test (Paramètres) : crédite de l'argent fictif pour tester rapidement
  // la boutique et l'équilibrage, sans passer par le jeu normal.
  grantTestMoney(amount = 10_000) {
    this.money += amount;
    this.log = [`Mode test : +${amount} pièces.`, ...this.log].slice(0, 20);
    this.save();
  }

  get capacity(): number {
    return sacocheCapacity(this.upgrades.sacocheLevel);
  }

  get maxConcurrentExpeditions(): number {
    return maxConcurrentExpeditions(this.upgrades.assistants);
  }

  isExpeditionReady(expedition: Expedition): boolean {
    return this.now >= expedition.startedAt + expedition.durationMs;
  }

  expeditionRemainingMs(expedition: Expedition): number {
    return Math.max(0, expedition.startedAt + expedition.durationMs - this.now);
  }

  startExpedition(zoneId: string = pilotZone.id) {
    if (this.expeditions.length >= this.maxConcurrentExpeditions) return;
    this.expeditions = [
      ...this.expeditions,
      {
        id: crypto.randomUUID(),
        startedAt: Date.now(),
        durationMs: expeditionDurationMs(this.upgrades.guideLevel),
        capacity: this.capacity,
        zoneId,
      },
    ];
    this.log = [`Expédition lancée vers ${zoneById.get(zoneId)?.nom ?? zoneId}.`, ...this.log].slice(0, 20);
    this.save();
  }

  claimExpedition(expeditionId: string) {
    if (this.pendingReveal) return;
    const expedition = this.expeditions.find((e) => e.id === expeditionId);
    if (!expedition || !this.isExpeditionReady(expedition)) return;
    const zoneId = expedition.zoneId ?? pilotZone.id;
    const weights = applyDetectionBoosts(weightsWithCategoryForZone(zoneId), this.upgrades.jumellesLevel);
    const draws = weightedDraw(weights, expedition.capacity);
    const sorted = sortByRarityAscending(draws, (collectibleId) => rareteOf(collectibleId, zoneId));
    // Ordre façon booster : du plus commun au plus rare, la rareté la plus haute
    // arrive donc en dernier à la révélation.
    this.pendingReveal = sorted.map((collectibleId) => ({
      collectibleId,
      isNewDiscovery: !this.claimed[collectibleId],
    }));
    this.expeditions = this.expeditions.filter((e) => e.id !== expeditionId);
    this.save();
  }

  // Toute trouvaille (première comme doublon) atterrit en vrac sur le plan de
  // travail : il faut la glisser vers un rangement ou vers le comptoir de vente,
  // rien ne se range tout seul. Seule l'auto-vente (amélioration payante) saute
  // cette étape pour les doublons. Partagé entre l'ouverture de sacoche (idle) et
  // la recherche manuelle.
  private claimOrDuplicate(collectibleId: string): Draw {
    const isNewDiscovery = !this.claimed[collectibleId];
    const nom = collectibleById.get(collectibleId)?.nomAffiche;
    if (isNewDiscovery) {
      this.claimed = { ...this.claimed, [collectibleId]: true };
      this.unplaced = [...this.unplaced, { uid: crypto.randomUUID(), collectibleId }];
      this.log = [`Nouvelle découverte : ${nom} (en vrac, à ranger).`, ...this.log].slice(0, 20);
    } else if (this.upgrades.autoSellUnlocked && this.upgrades.autoSellEnabled) {
      this.creditSale(collectibleId, 'Doublon vendu automatiquement');
    } else {
      this.unplaced = [...this.unplaced, { uid: crypto.randomUUID(), collectibleId }];
      this.log = [`Doublon trouvé : ${nom} (en vrac, à ranger ou à vendre).`, ...this.log].slice(0, 20);
    }
    this.save();
    return { collectibleId, isNewDiscovery };
  }

  private creditSale(collectibleId: string, logVerb: string) {
    const price = duplicateSellPrice(rareteOf(collectibleId));
    this.money += price;
    this.log = [
      `${logVerb} : ${collectibleById.get(collectibleId)?.nomAffiche} (+${price}).`,
      ...this.log,
    ].slice(0, 20);
  }

  revealNext(): Draw | null {
    if (!this.pendingReveal || this.pendingReveal.length === 0) return null;
    const [next, ...rest] = this.pendingReveal;
    const draw = this.claimOrDuplicate(next.collectibleId);
    this.pendingReveal = rest.length > 0 ? rest : null;
    this.save();
    return draw;
  }

  collectManualFind(collectibleId: string): Draw {
    return this.claimOrDuplicate(collectibleId);
  }

  // Range une trouvaille en vrac depuis le plan de travail, par identité d'exemplaire
  // (uid) plutôt que par espèce : deux exemplaires de la même espèce peuvent traîner
  // en même temps. La toute première range physiquement l'exemplaire et débloque
  // l'entrée encyclopédique ; les suivantes (doublons) rejoignent la réserve vendable.
  placeItem(uid: string) {
    const index = this.unplaced.findIndex((f) => f.uid === uid);
    if (index === -1) return;
    const { collectibleId } = this.unplaced[index];
    this.unplaced = [...this.unplaced.slice(0, index), ...this.unplaced.slice(index + 1)];
    const nom = collectibleById.get(collectibleId)?.nomAffiche;
    if (this.placements[collectibleId]) {
      this.duplicates = {
        ...this.duplicates,
        [collectibleId]: (this.duplicates[collectibleId] ?? 0) + 1,
      };
      this.log = [`Doublon rangé (en réserve) : ${nom}.`, ...this.log].slice(0, 20);
    } else {
      this.placements = {
        ...this.placements,
        [collectibleId]: { storedAt: new Date().toISOString() },
      };
      this.log = [`Rangé : ${nom}.`, ...this.log].slice(0, 20);
    }
    this.save();
  }

  // Vend directement une trouvaille en vrac depuis le plan de travail (comptoir
  // de vente), sans la ranger. Autorisé même si l'espèce n'a jamais été rangée :
  // GAME_DESIGN.md interdit seulement la revente ACCIDENTELLE de l'unique
  // exemplaire, pas le choix délibéré d'un joueur d'en disposer. C'est à l'UI de
  // prévenir avant d'appeler ceci quand ce serait la dernière chance de compléter
  // la fiche de l'espèce (aucune autre copie en vrac ni déjà rangée).
  sellFromTray(uid: string): boolean {
    const index = this.unplaced.findIndex((f) => f.uid === uid);
    if (index === -1) return false;
    const { collectibleId } = this.unplaced[index];
    this.unplaced = [...this.unplaced.slice(0, index), ...this.unplaced.slice(index + 1)];
    this.creditSale(collectibleId, 'Vendu');
    this.save();
    return true;
  }

  sellDuplicate(collectibleId: string) {
    const count = this.duplicates[collectibleId] ?? 0;
    if (count <= 0) return;
    this.duplicates = { ...this.duplicates, [collectibleId]: count - 1 };
    this.creditSale(collectibleId, 'Doublon vendu');
    this.save();
  }

  sellAllDuplicates(collectibleId: string) {
    const count = this.duplicates[collectibleId] ?? 0;
    for (let i = 0; i < count; i++) this.sellDuplicate(collectibleId);
  }

  buySacocheUpgrade() {
    const cost = sacocheUpgradeCost(this.upgrades.sacocheLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, sacocheLevel: this.upgrades.sacocheLevel + 1 };
    this.log = [`Sacoche améliorée (niveau ${this.upgrades.sacocheLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyJumelles() {
    const cost = jumellesUpgradeCost(this.upgrades.jumellesLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, jumellesLevel: this.upgrades.jumellesLevel + 1 };
    this.log = [`Jumelles améliorées (niveau ${this.upgrades.jumellesLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyAssistant() {
    const cost = assistantCost(this.upgrades.assistants);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, assistants: this.upgrades.assistants + 1 };
    this.log = [`Assistant embauché (${this.upgrades.assistants}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyGuideUpgrade() {
    const cost = guideUpgradeCost(this.upgrades.guideLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, guideLevel: this.upgrades.guideLevel + 1 };
    this.log = [`Guide de terrain amélioré (niveau ${this.upgrades.guideLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyAutoSellUnlock() {
    if (this.upgrades.autoSellUnlocked || this.money < AUTO_SELL_UNLOCK_COST) return;
    this.money -= AUTO_SELL_UNLOCK_COST;
    this.upgrades = { ...this.upgrades, autoSellUnlocked: true, autoSellEnabled: true };
    this.log = ['Auto-vente des doublons débloquée.', ...this.log].slice(0, 20);
    this.save();
  }

  setAutoSellEnabled(enabled: boolean) {
    if (!this.upgrades.autoSellUnlocked) return;
    this.upgrades = { ...this.upgrades, autoSellEnabled: enabled };
    this.save();
  }
}

export const game = new GameState();
