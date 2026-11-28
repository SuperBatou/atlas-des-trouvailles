import { pilotZone, pilotWeights, collectibleById } from './content';
import {
  EXPEDITION_DURATION_MS,
  sacocheCapacity,
  sacocheUpgradeCost,
  duplicateSellPrice,
  weightedDraw,
} from './economy';
import type { SaveDataV1, Placement, Expedition, Draw, Upgrades } from './types';

const SAVE_KEY = 'atlas-des-trouvailles-save-v1';

function loadSave(): SaveDataV1 | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.version === 1 ? (parsed as SaveDataV1) : null;
  } catch {
    return null;
  }
}

export class GameState {
  money = $state(0);
  placements = $state<Record<string, Placement>>({});
  duplicates = $state<Record<string, number>>({});
  unplaced = $state<string[]>([]);
  claimed = $state<Record<string, true>>({});
  upgrades = $state<Upgrades>({ sacocheLevel: 1 });
  expedition = $state<Expedition | null>(null);
  pendingReveal = $state<Draw[] | null>(null);
  log = $state<string[]>([]);
  // Horloge pilotée depuis l'UI (setInterval) pour que les getters temporels
  // se recalculent sans dépendre d'un Date.now() non réactif.
  now = $state(Date.now());

  constructor() {
    const saved = loadSave();
    if (saved) {
      this.money = saved.money;
      this.placements = saved.placements;
      this.duplicates = saved.duplicates;
      this.unplaced = saved.unplaced ?? [];
      this.claimed = saved.claimed ?? {};
      this.upgrades = saved.upgrades;
      this.expedition = saved.expedition;
      this.pendingReveal = saved.pendingReveal;
      this.log = saved.log;
    }
  }

  tick() {
    this.now = Date.now();
  }

  private save() {
    const data: SaveDataV1 = {
      version: 1,
      money: this.money,
      placements: this.placements,
      duplicates: this.duplicates,
      unplaced: this.unplaced,
      claimed: this.claimed,
      upgrades: this.upgrades,
      expedition: this.expedition,
      pendingReveal: this.pendingReveal,
      log: this.log,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // stockage indisponible (navigation privée, quota) : on continue sans persister
    }
  }

  get capacity(): number {
    return sacocheCapacity(this.upgrades.sacocheLevel);
  }

  get expeditionReady(): boolean {
    if (!this.expedition) return false;
    return this.now >= this.expedition.startedAt + this.expedition.durationMs;
  }

  get expeditionRemainingMs(): number {
    if (!this.expedition) return 0;
    return Math.max(0, this.expedition.startedAt + this.expedition.durationMs - this.now);
  }

  startExpedition() {
    if (this.expedition || this.pendingReveal) return;
    this.expedition = {
      id: crypto.randomUUID(),
      startedAt: Date.now(),
      durationMs: EXPEDITION_DURATION_MS,
      capacity: this.capacity,
    };
    this.log = [`Expédition lancée vers ${pilotZone.nom}.`, ...this.log].slice(0, 20);
    this.save();
  }

  claimExpedition() {
    if (!this.expedition || !this.expeditionReady) return;
    const draws = weightedDraw(pilotWeights, this.expedition.capacity);
    this.pendingReveal = draws.map((collectibleId) => ({
      collectibleId,
      isNewDiscovery: !this.claimed[collectibleId],
    }));
    this.expedition = null;
    this.save();
  }

  // Première trouvaille : part dans la pile "à ranger" (pas encore dans la collection
  // permanente). Trouvailles suivantes de la même espèce : doublon revendable direct.
  // Partagé entre l'ouverture de sacoche (idle) et la recherche manuelle.
  private claimOrDuplicate(collectibleId: string): Draw {
    const isNewDiscovery = !this.claimed[collectibleId];
    if (isNewDiscovery) {
      this.claimed = { ...this.claimed, [collectibleId]: true };
      this.unplaced = [...this.unplaced, collectibleId];
      this.log = [
        `Nouvelle découverte : ${collectibleById.get(collectibleId)?.nomAffiche} (à ranger).`,
        ...this.log,
      ].slice(0, 20);
    } else {
      this.duplicates = {
        ...this.duplicates,
        [collectibleId]: (this.duplicates[collectibleId] ?? 0) + 1,
      };
    }
    this.save();
    return { collectibleId, isNewDiscovery };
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

  // Range physiquement une trouvaille en attente ; valide son entrée encyclopédique.
  placeItem(collectibleId: string) {
    const index = this.unplaced.indexOf(collectibleId);
    if (index === -1) return;
    this.unplaced = [...this.unplaced.slice(0, index), ...this.unplaced.slice(index + 1)];
    this.placements = {
      ...this.placements,
      [collectibleId]: { storedAt: new Date().toISOString() },
    };
    this.log = [
      `Rangé : ${collectibleById.get(collectibleId)?.nomAffiche}.`,
      ...this.log,
    ].slice(0, 20);
    this.save();
  }

  sellDuplicate(collectibleId: string) {
    const count = this.duplicates[collectibleId] ?? 0;
    if (count <= 0) return;
    const weight = pilotWeights.find((w) => w.collectibleTypeId === collectibleId);
    const price = duplicateSellPrice(weight?.rareteAffichee ?? 'commun');
    this.duplicates = { ...this.duplicates, [collectibleId]: count - 1 };
    this.money += price;
    this.log = [
      `Doublon vendu : ${collectibleById.get(collectibleId)?.nomAffiche} (+${price}).`,
      ...this.log,
    ].slice(0, 20);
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
    this.upgrades = { sacocheLevel: this.upgrades.sacocheLevel + 1 };
    this.log = [`Sacoche améliorée (niveau ${this.upgrades.sacocheLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }
}

export const game = new GameState();
