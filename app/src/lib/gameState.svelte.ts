import {
  pilotZone,
  zones,
  zoneById,
  weightsWithCategoryForZone,
  collectibleById,
  collectibles,
  collectiblesForZone,
  rareteOf,
} from './content';
import {
  sacocheCapacity,
  sacocheUpgradeCost,
  jumellesUpgradeCost,
  assistantCost,
  guideUpgradeCost,
  expeditionDurationMs,
  maxConcurrentExpeditions,
  autoSellUpgradeCost,
  AUTO_SELL_MAX_LEVEL,
  autoExpeditionUpgradeCost,
  autoExpeditionIntervalMs,
  autoOpenUpgradeCost,
  autoOpenIntervalMs,
  rareteRank,
  weightedDraw,
  applyRarityLuckBoost,
  sortByRarityAscending,
  zoneUnlockCost,
  loupeUpgradeCost,
  LOUPE_MAX_LEVEL,
  BOOSTER_SKIP_COST,
  expeditionClickReductionMs,
  EXPEDITION_CLICK_COOLDOWN_MS,
  expertiseUpgradeCost,
  effectiveSellPrice,
  pisteUpgradeCost,
  PISTE_MAX_LEVEL,
} from './economy';
import { ACHIEVEMENTS, QUESTS, type ProgressionSnapshot } from './progression';
import type { SaveDataV1, Placement, Expedition, Draw, Upgrades, LooseFind, GameStats } from './types';
import { supabase, supabaseConfigured } from './supabase';

// Clé historique (avant les comptes) : utilisée telle quelle quand Supabase
// n'est pas configuré (jeu local sans connexion), et comme source de migration
// ponctuelle vers le premier compte créé dans ce navigateur sinon.
const LEGACY_SAVE_KEY = 'atlas-des-trouvailles-save-v1';

function userSaveKey(userId: string): string {
  return `${LEGACY_SAVE_KEY}:${userId}`;
}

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

function loadFromLocalStorage(key: string): SaveDataV1 | null {
  try {
    const raw = localStorage.getItem(key);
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
      loupeLevel: 0,
      assistants: 0,
      guideLevel: 0,
      autoExpeditionLevel: 0,
      autoOpenLevel: 0,
      autoSellLevel: 0,
      autoSellEnabled: false,
      boosterSkipUnlocked: false,
      expertiseLevel: 0,
      pisteLevel: 0,
    },
    expeditions: [],
    pendingReveal: null,
    log: [],
    lastAutoExpeditionAt: 0,
    lastAutoOpenAt: 0,
    lastExpeditionZoneId: null,
    unlockedZoneIds: [pilotZone.id],
    stats: defaultStats(),
    questsClaimed: {},
    achievementsUnlocked: {},
  };
}

function defaultStats(): GameStats {
  return {
    expeditionsStarted: 0,
    miniGamesPlayed: 0,
    salesCount: 0,
    moneyEarnedTotal: 0,
    upgradesPurchased: 0,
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
    loupeLevel: 0,
    assistants: 0,
    guideLevel: 0,
    autoExpeditionLevel: 0,
    autoOpenLevel: 0,
    autoSellLevel: 0,
    autoSellEnabled: false,
    boosterSkipUnlocked: false,
    expertiseLevel: 0,
    pisteLevel: 0,
  });
  expeditions = $state<Expedition[]>([]);
  // Horodatage du dernier clic d'accélération par expédition (anti-double-clic
  // seulement) : pas besoin d'être réactif, lu uniquement dans boostExpedition.
  private lastExpeditionClickAt: Record<string, number> = {};
  pendingReveal = $state<Draw[] | null>(null);
  log = $state<string[]>([]);
  lastAutoExpeditionAt = $state(0);
  lastAutoOpenAt = $state(0);
  lastExpeditionZoneId = $state<string | null>(null);
  unlockedZoneIds = $state<string[]>([pilotZone.id]);
  stats = $state<GameStats>(defaultStats());
  questsClaimed = $state<Record<string, true>>({});
  achievementsUnlocked = $state<Record<string, true>>({});
  // Horloge pilotée depuis l'UI (setInterval) pour que les getters temporels
  // se recalculent sans dépendre d'un Date.now() non réactif.
  now = $state(Date.now());

  // null = pas encore de sauvegarde possible (en attente de connexion) ;
  // 'local' = mode sans compte (Supabase non configuré, comportement d'avant
  // les comptes) ; sinon l'id utilisateur Supabase, propriétaire de la sauvegarde.
  private currentUserId: string | null = null;
  private currentPseudo: string | null = null;
  private cloudSyncEnabled = false;
  private cloudSyncTimer: ReturnType<typeof setTimeout> | null = null;
  // Horodatage (updated_at) de la dernière donnée cloud connue de cet appareil,
  // qu'on vient de recevoir ou qu'on vient d'y pousser : sert à ne rapatrier
  // une sauvegarde d'un autre appareil que si elle est réellement plus récente.
  private lastSyncedAt: string | null = null;
  private lastCloudPullAt = 0;

  constructor() {
    if (!supabaseConfigured) {
      this.currentUserId = 'local';
      const saved = loadFromLocalStorage(LEGACY_SAVE_KEY);
      if (saved) this.applySave(saved);
    }
    // Pas besoin de se déconnecter/reconnecter pour voir la progression faite
    // sur un autre appareil : on rapatrie la sauvegarde cloud dès qu'on revient
    // sur cet onglet (changement d'appareil), en plus du sondage périodique ci-dessous.
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void this.refreshFromCloud();
      });
    }
  }

  // Appelé par auth.svelte.ts une fois la session Supabase connue : recharge
  // la sauvegarde cloud de ce compte (ou la migre/crée si c'est la première
  // connexion), puis active la synchronisation cloud pour les sauvegardes suivantes.
  async loadForUser(userId: string, pseudo: string) {
    this.currentUserId = userId;
    this.currentPseudo = pseudo;
    this.cloudSyncEnabled = true;

    let saveData: SaveDataV1 | null = null;
    let updatedAt: string | null = null;
    if (supabase) {
      const { data, error } = await supabase
        .from('game_saves')
        .select('data, updated_at')
        .eq('user_id', userId)
        .maybeSingle();
      if (!error && data && isValidSaveShape(data.data)) {
        saveData = data.data;
        updatedAt = data.updated_at;
      }
    }
    if (!saveData) {
      saveData = loadFromLocalStorage(userSaveKey(userId));
    }
    if (!saveData) {
      // Migration ponctuelle : une partie jouée avant la création de comptes,
      // récupérée une seule fois par le premier compte connecté sur ce navigateur.
      const legacy = loadFromLocalStorage(LEGACY_SAVE_KEY);
      if (legacy) {
        saveData = legacy;
        try {
          localStorage.removeItem(LEGACY_SAVE_KEY);
        } catch {
          // tant pis, la migration retentera à la prochaine connexion
        }
      }
    }
    this.applySave(saveData ?? defaultSaveData());
    this.lastSyncedAt = updatedAt;
    this.save();
  }

  // Appelé à la déconnexion : repart d'une partie vierge en mémoire (celle du
  // compte précédent ne doit pas rester affichée) et coupe la sauvegarde tant
  // qu'aucun compte n'est connecté.
  resetToSignedOut() {
    this.currentUserId = null;
    this.currentPseudo = null;
    this.cloudSyncEnabled = false;
    this.lastSyncedAt = null;
    if (this.cloudSyncTimer) {
      clearTimeout(this.cloudSyncTimer);
      this.cloudSyncTimer = null;
    }
    this.applySave(defaultSaveData());
  }

  tick() {
    this.now = Date.now();
    this.runAutoExpedition();
    this.runAutoOpenSacoche();
    this.checkAchievements();
    this.maybeRefreshFromCloud();
  }

  // Sondage léger (toutes les 20 s au plus, tant que l'onglet est ouvert) pour
  // rapatrier une progression faite entre-temps sur un autre appareil, en plus
  // du rapatriement immédiat au retour sur l'onglet (voir le constructeur).
  private maybeRefreshFromCloud() {
    if (!this.cloudSyncEnabled) return;
    if (this.now - this.lastCloudPullAt < 20_000) return;
    this.lastCloudPullAt = this.now;
    void this.refreshFromCloud();
  }

  // Ne rapatrie que si le cloud a une version strictement plus récente que la
  // dernière connue ici, et seulement s'il n'y a pas de sauvegarde locale en
  // attente d'envoi (sinon on risquerait d'effacer une progression pas encore
  // poussée au prochain sondage, une fois l'envoi passé).
  private async refreshFromCloud() {
    if (!this.cloudSyncEnabled || !this.currentUserId || this.currentUserId === 'local') return;
    if (this.cloudSyncTimer) return;
    const client = supabase;
    if (!client) return;
    const userId = this.currentUserId;
    const { data, error } = await client
      .from('game_saves')
      .select('data, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (this.currentUserId !== userId) return; // compte changé pendant la requête
    if (error || !data || !isValidSaveShape(data.data)) return;
    if (this.lastSyncedAt && data.updated_at <= this.lastSyncedAt) return;
    this.applySave(data.data);
    this.lastSyncedAt = data.updated_at;
    try {
      localStorage.setItem(userSaveKey(userId), JSON.stringify(data.data));
    } catch {
      // tant pis, le cache local n'est qu'une commodité hors-ligne
    }
  }

  private applySave(saved: SaveDataV1) {
    this.money = saved.money;
    this.placements = saved.placements;
    this.duplicates = saved.duplicates;
    this.unplaced = saved.unplaced ?? [];
    this.claimed = saved.claimed ?? {};
    // Migration : l'ancienne auto-vente était un simple déblocage (tout vendre),
    // devenu un niveau par rareté. Un déblocage antérieur équivaut au niveau max
    // (toutes les raretés), pour ne pas revenir en arrière sur une partie en cours.
    const legacy = saved.upgrades as unknown as { autoSellUnlocked?: boolean };
    const autoSellLevel =
      typeof saved.upgrades.autoSellLevel === 'number'
        ? saved.upgrades.autoSellLevel
        : legacy.autoSellUnlocked
          ? AUTO_SELL_MAX_LEVEL
          : 0;
    this.upgrades = {
      guideLevel: 0,
      autoExpeditionLevel: 0,
      autoOpenLevel: 0,
      loupeLevel: 0,
      boosterSkipUnlocked: false,
      expertiseLevel: 0,
      pisteLevel: 0,
      ...saved.upgrades,
      autoSellLevel,
    };
    this.expeditions = saved.expeditions ?? [];
    this.pendingReveal = saved.pendingReveal;
    this.log = saved.log;
    this.lastAutoExpeditionAt = saved.lastAutoExpeditionAt ?? 0;
    this.lastAutoOpenAt = saved.lastAutoOpenAt ?? 0;
    this.lastExpeditionZoneId = saved.lastExpeditionZoneId ?? null;
    // Migration : les parties déjà en cours avant l'ajout des régions à débloquer
    // gardent l'accès à toutes les zones (pas de verrouillage rétroactif) ; seules
    // les parties neuves démarrent avec uniquement la zone de départ.
    this.unlockedZoneIds = saved.unlockedZoneIds ?? zones.map((z) => z.id);
    this.stats = { ...defaultStats(), ...saved.stats };
    this.questsClaimed = saved.questsClaimed ?? {};
    this.achievementsUnlocked = saved.achievementsUnlocked ?? {};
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
      lastAutoExpeditionAt: this.lastAutoExpeditionAt,
      lastAutoOpenAt: this.lastAutoOpenAt,
      lastExpeditionZoneId: this.lastExpeditionZoneId,
      unlockedZoneIds: this.unlockedZoneIds,
      stats: this.stats,
      questsClaimed: this.questsClaimed,
      achievementsUnlocked: this.achievementsUnlocked,
    };
  }

  // Relance automatiquement une expédition dès qu'un emplacement est libre,
  // vers la dernière zone utilisée. N'avance l'horodatage que lorsqu'un
  // emplacement est réellement libre : sinon l'auto-expédition se contente
  // d'attendre (elle ne "rate" jamais son prochain lancement faute de place).
  private runAutoExpedition() {
    if (this.upgrades.autoExpeditionLevel <= 0) return;
    const interval = autoExpeditionIntervalMs(this.upgrades.autoExpeditionLevel);
    if (this.now - this.lastAutoExpeditionAt < interval) return;
    if (this.expeditions.length >= this.maxConcurrentExpeditions) return;
    this.lastAutoExpeditionAt = this.now;
    this.startExpedition(this.lastExpeditionZoneId ?? pilotZone.id);
  }

  // Ouvre automatiquement chaque expédition prête, directement vers le plan de
  // travail (sans passer par la pile de révélation / le booster). En pause
  // tant qu'une révélation manuelle est en cours, pour ne pas faire apparaître
  // des cartes sur le plan de travail pendant que le joueur regarde le booster.
  private runAutoOpenSacoche() {
    if (this.upgrades.autoOpenLevel <= 0) return;
    if (this.pendingReveal) return;
    const interval = autoOpenIntervalMs(this.upgrades.autoOpenLevel);
    if (this.now - this.lastAutoOpenAt < interval) return;
    this.lastAutoOpenAt = this.now;
    const readyIds = this.expeditions.filter((e) => this.isExpeditionReady(e)).map((e) => e.id);
    for (const id of readyIds) this.autoClaimExpedition(id);
    if (readyIds.length > 0) this.save();
  }

  private autoClaimExpedition(expeditionId: string) {
    const expedition = this.expeditions.find((e) => e.id === expeditionId);
    if (!expedition) return;
    const zoneId = expedition.zoneId ?? pilotZone.id;
    const weights = applyRarityLuckBoost(weightsWithCategoryForZone(zoneId), this.upgrades.jumellesLevel);
    const draws = weightedDraw(weights, expedition.capacity);
    this.expeditions = this.expeditions.filter((e) => e.id !== expeditionId);
    for (const collectibleId of draws) this.claimOrDuplicate(collectibleId);
    this.log = [
      `Sacoche ouverte automatiquement (${zoneById.get(zoneId)?.nom ?? zoneId}).`,
      ...this.log,
    ].slice(0, 20);
  }

  private save() {
    if (!this.currentUserId) return;
    const data = this.toSaveData();
    const key = this.currentUserId === 'local' ? LEGACY_SAVE_KEY : userSaveKey(this.currentUserId);
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // stockage indisponible (navigation privée, quota) : on continue sans persister
    }
    if (this.cloudSyncEnabled) this.scheduleCloudSync(data);
  }

  // Débattu (1.5 s) pour éviter de synchroniser à chaque action pendant une
  // rafale (ouvertures de sacoche en série, etc.) : le cache local ci-dessus
  // est lui instantané, donc rien n'est perdu en cas de fermeture de l'onglet.
  private scheduleCloudSync(data: SaveDataV1) {
    const client = supabase;
    if (!client || !this.currentUserId || this.currentUserId === 'local') return;
    const userId = this.currentUserId;
    const pseudo = this.currentPseudo;
    if (this.cloudSyncTimer) clearTimeout(this.cloudSyncTimer);
    this.cloudSyncTimer = setTimeout(() => {
      this.cloudSyncTimer = null;
      const updatedAt = new Date().toISOString();
      client
        .from('game_saves')
        .upsert({ user_id: userId, pseudo, data, updated_at: updatedAt })
        .then(({ error }) => {
          if (error) console.error('Échec de la synchronisation cloud :', error.message);
          else this.lastSyncedAt = updatedAt;
        });
    }, 1500);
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
    this.lastExpeditionZoneId = zoneId;
    this.stats = { ...this.stats, expeditionsStarted: this.stats.expeditionsStarted + 1 };
    this.log = [`Expédition lancée vers ${zoneById.get(zoneId)?.nom ?? zoneId}.`, ...this.log].slice(0, 20);
    this.save();
  }

  // Mécanique de clicker : un clic du joueur fait avancer la jauge d'une expédition
  // en cours sans attendre, en plus de la progression passive. Retourne false si le
  // clic n'a pas pu s'appliquer (expédition inconnue/déjà prête, ou trop rapproché
  // du précédent clic sur cette même expédition) pour que l'UI évite un effet visuel.
  boostExpedition(expeditionId: string): boolean {
    const index = this.expeditions.findIndex((e) => e.id === expeditionId);
    if (index === -1) return false;
    const expedition = this.expeditions[index];
    if (this.isExpeditionReady(expedition)) return false;
    const now = Date.now();
    if (now - (this.lastExpeditionClickAt[expeditionId] ?? 0) < EXPEDITION_CLICK_COOLDOWN_MS) return false;
    this.lastExpeditionClickAt[expeditionId] = now;
    const reduction = expeditionClickReductionMs(this.upgrades.guideLevel);
    const boosted = { ...expedition, startedAt: expedition.startedAt - reduction };
    this.expeditions = [...this.expeditions.slice(0, index), boosted, ...this.expeditions.slice(index + 1)];
    this.save();
    return true;
  }

  claimExpedition(expeditionId: string) {
    if (this.pendingReveal) return;
    const expedition = this.expeditions.find((e) => e.id === expeditionId);
    if (!expedition || !this.isExpeditionReady(expedition)) return;
    const zoneId = expedition.zoneId ?? pilotZone.id;
    const weights = applyRarityLuckBoost(weightsWithCategoryForZone(zoneId), this.upgrades.jumellesLevel);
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
    } else if (
      this.upgrades.autoSellEnabled &&
      rareteRank(rareteOf(collectibleId)) < this.upgrades.autoSellLevel
    ) {
      this.creditSale(collectibleId, 'Doublon vendu automatiquement');
    } else {
      this.unplaced = [...this.unplaced, { uid: crypto.randomUUID(), collectibleId }];
      this.log = [`Doublon trouvé : ${nom} (en vrac, à ranger ou à vendre).`, ...this.log].slice(0, 20);
    }
    this.save();
    return { collectibleId, isNewDiscovery };
  }

  private creditSale(collectibleId: string, logVerb: string) {
    const price = effectiveSellPrice(rareteOf(collectibleId), this.upgrades.expertiseLevel);
    this.money += price;
    this.stats = {
      ...this.stats,
      salesCount: this.stats.salesCount + 1,
      moneyEarnedTotal: this.stats.moneyEarnedTotal + price,
    };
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

  // "Passer l'ouverture" (amélioration boutique) : envoie d'un coup le reste des
  // trouvailles en attente vers le plan de travail, sans révélation une à une.
  revealAll(): Draw[] {
    if (!this.pendingReveal) return [];
    const draws = this.pendingReveal.map((d) => this.claimOrDuplicate(d.collectibleId));
    this.pendingReveal = null;
    this.save();
    return draws;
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

  private countUpgradePurchase() {
    this.stats = { ...this.stats, upgradesPurchased: this.stats.upgradesPurchased + 1 };
  }

  buySacocheUpgrade() {
    const cost = sacocheUpgradeCost(this.upgrades.sacocheLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, sacocheLevel: this.upgrades.sacocheLevel + 1 };
    this.countUpgradePurchase();
    this.log = [`Sacoche améliorée (niveau ${this.upgrades.sacocheLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyJumelles() {
    const cost = jumellesUpgradeCost(this.upgrades.jumellesLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, jumellesLevel: this.upgrades.jumellesLevel + 1 };
    this.countUpgradePurchase();
    this.log = [`Jumelles améliorées (niveau ${this.upgrades.jumellesLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyLoupeUpgrade() {
    if (this.upgrades.loupeLevel >= LOUPE_MAX_LEVEL) return;
    const cost = loupeUpgradeCost(this.upgrades.loupeLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, loupeLevel: this.upgrades.loupeLevel + 1 };
    this.countUpgradePurchase();
    this.log = [`Loupe de recherche améliorée (niveau ${this.upgrades.loupeLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyPisteUpgrade() {
    if (this.upgrades.pisteLevel >= PISTE_MAX_LEVEL) return;
    const cost = pisteUpgradeCost(this.upgrades.pisteLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, pisteLevel: this.upgrades.pisteLevel + 1 };
    this.countUpgradePurchase();
    this.log = [`Carnet de pistes amélioré (niveau ${this.upgrades.pisteLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyExpertiseUpgrade() {
    const cost = expertiseUpgradeCost(this.upgrades.expertiseLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, expertiseLevel: this.upgrades.expertiseLevel + 1 };
    this.countUpgradePurchase();
    this.log = [`Carnet d'expertise amélioré (niveau ${this.upgrades.expertiseLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyBoosterSkip() {
    if (this.upgrades.boosterSkipUnlocked) return;
    if (this.money < BOOSTER_SKIP_COST) return;
    this.money -= BOOSTER_SKIP_COST;
    this.upgrades = { ...this.upgrades, boosterSkipUnlocked: true };
    this.countUpgradePurchase();
    this.log = [`Bouton "Passer l'ouverture" débloqué.`, ...this.log].slice(0, 20);
    this.save();
  }

  buyAssistant() {
    const cost = assistantCost(this.upgrades.assistants);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, assistants: this.upgrades.assistants + 1 };
    this.countUpgradePurchase();
    this.log = [`Assistant embauché (${this.upgrades.assistants}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyGuideUpgrade() {
    const cost = guideUpgradeCost(this.upgrades.guideLevel);
    if (this.money < cost) return;
    this.money -= cost;
    this.upgrades = { ...this.upgrades, guideLevel: this.upgrades.guideLevel + 1 };
    this.countUpgradePurchase();
    this.log = [`Guide de terrain amélioré (niveau ${this.upgrades.guideLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyAutoExpeditionUpgrade() {
    const cost = autoExpeditionUpgradeCost(this.upgrades.autoExpeditionLevel);
    if (this.money < cost) return;
    this.money -= cost;
    const wasInactive = this.upgrades.autoExpeditionLevel === 0;
    this.upgrades = { ...this.upgrades, autoExpeditionLevel: this.upgrades.autoExpeditionLevel + 1 };
    // Premier achat : l'horloge part de maintenant (sinon le premier lancement
    // automatique arriverait instantanément, l'intervalle étant mesuré depuis 0).
    if (wasInactive) this.lastAutoExpeditionAt = this.now;
    this.countUpgradePurchase();
    this.log = [`Auto-expédition améliorée (niveau ${this.upgrades.autoExpeditionLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyAutoOpenUpgrade() {
    const cost = autoOpenUpgradeCost(this.upgrades.autoOpenLevel);
    if (this.money < cost) return;
    this.money -= cost;
    const wasInactive = this.upgrades.autoOpenLevel === 0;
    this.upgrades = { ...this.upgrades, autoOpenLevel: this.upgrades.autoOpenLevel + 1 };
    if (wasInactive) this.lastAutoOpenAt = this.now;
    this.countUpgradePurchase();
    this.log = [`Auto-ouverture de sacoche améliorée (niveau ${this.upgrades.autoOpenLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  buyAutoSellUpgrade() {
    if (this.upgrades.autoSellLevel >= AUTO_SELL_MAX_LEVEL) return;
    const cost = autoSellUpgradeCost(this.upgrades.autoSellLevel);
    if (this.money < cost) return;
    this.money -= cost;
    const wasInactive = this.upgrades.autoSellLevel === 0;
    this.upgrades = {
      ...this.upgrades,
      autoSellLevel: this.upgrades.autoSellLevel + 1,
      autoSellEnabled: wasInactive ? true : this.upgrades.autoSellEnabled,
    };
    this.countUpgradePurchase();
    this.log = [`Auto-vente des doublons améliorée (niveau ${this.upgrades.autoSellLevel}).`, ...this.log].slice(0, 20);
    this.save();
  }

  setAutoSellEnabled(enabled: boolean) {
    if (this.upgrades.autoSellLevel <= 0) return;
    this.upgrades = { ...this.upgrades, autoSellEnabled: enabled };
    this.save();
  }

  // --- Régions, mini-jeux, succès et quêtes --------------------------------

  isZoneUnlocked(zoneId: string): boolean {
    return this.unlockedZoneIds.includes(zoneId);
  }

  unlockZone(zoneId: string) {
    if (this.isZoneUnlocked(zoneId)) return;
    const index = zones.findIndex((z) => z.id === zoneId);
    if (index < 0) return;
    const cost = zoneUnlockCost(index);
    if (this.money < cost) return;
    this.money -= cost;
    this.unlockedZoneIds = [...this.unlockedZoneIds, zoneId];
    this.log = [`Région débloquée : ${zoneById.get(zoneId)?.nom ?? zoneId}.`, ...this.log].slice(0, 20);
    this.save();
  }

  // Mini-jeux (onglet dédié) : récompense en pièces, utilisable comme les autres
  // gains pour débloquer des régions ou acheter des améliorations.
  rewardMiniGame(amount: number, label: string) {
    this.money += amount;
    this.stats = {
      ...this.stats,
      miniGamesPlayed: this.stats.miniGamesPlayed + 1,
      moneyEarnedTotal: this.stats.moneyEarnedTotal + amount,
    };
    this.log = [`${label} : +${amount} pièces.`, ...this.log].slice(0, 20);
    this.save();
  }

  get progressionSnapshot(): ProgressionSnapshot {
    return {
      discoveredCount: Object.keys(this.claimed).length,
      totalCollectibles: collectibles.length,
      zoneCompletionCounts: zones.map((z) => {
        const list = collectiblesForZone(z.id);
        return { found: list.filter((c) => this.claimed[c.id]).length, total: list.length };
      }),
      unlockedZoneCount: this.unlockedZoneIds.length,
      totalZoneCount: zones.length,
      stats: this.stats,
      upgrades: this.upgrades,
    };
  }

  claimQuest(questId: string) {
    if (this.questsClaimed[questId]) return;
    const quest = QUESTS.find((q) => q.id === questId);
    if (!quest || !quest.condition(this.progressionSnapshot)) return;
    this.questsClaimed = { ...this.questsClaimed, [questId]: true };
    this.money += quest.recompense;
    this.log = [`Quête accomplie : ${quest.titre} (+${quest.recompense}).`, ...this.log].slice(0, 20);
    this.save();
  }

  // Succès : débloqués tout seuls (pas de bouton à cliquer), vérifiés à chaque
  // tick — un léger délai d'une seconde au plus avant l'affichage ne pose pas
  // de problème pour un badge de progression.
  private checkAchievements() {
    const snapshot = this.progressionSnapshot;
    const newlyUnlocked = ACHIEVEMENTS.filter(
      (a) => !this.achievementsUnlocked[a.id] && a.condition(snapshot)
    );
    if (newlyUnlocked.length === 0) return;
    const unlocked = { ...this.achievementsUnlocked };
    let bonus = 0;
    for (const a of newlyUnlocked) {
      unlocked[a.id] = true;
      bonus += a.recompense;
    }
    this.achievementsUnlocked = unlocked;
    this.money += bonus;
    this.log = [
      ...newlyUnlocked.map((a) => `Succès débloqué : ${a.titre} (+${a.recompense}).`),
      ...this.log,
    ].slice(0, 20);
    this.save();
  }
}

export const game = new GameState();
