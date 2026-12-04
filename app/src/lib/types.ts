export interface Placement {
  storedAt: string;
}

export interface Expedition {
  id: string;
  startedAt: number;
  durationMs: number;
  capacity: number;
  // Optionnel pour rester compatible avec les sauvegardes antérieures au multi-zone
  // (relues comme la zone pilote d'origine) ; toujours renseigné pour les nouvelles.
  zoneId?: string;
}

export interface Draw {
  collectibleId: string;
  isNewDiscovery: boolean;
}

// Un exemplaire en vrac sur le plan de travail : identité stable (uid) distincte
// de l'espèce, pour pouvoir glisser/empiler chaque exemplaire individuellement
// même quand deux trouvailles de la même espèce traînent en même temps.
export interface LooseFind {
  uid: string;
  collectibleId: string;
}

// Compteurs cumulatifs (jamais décrémentés) utilisés par les succès et les
// quêtes : distincts des valeurs "en cours" (argent, niveaux...) déjà suivies
// ailleurs, pour pouvoir récompenser le volume total joué, pas le solde actuel.
export interface GameStats {
  expeditionsStarted: number;
  miniGamesPlayed: number;
  salesCount: number;
  moneyEarnedTotal: number;
  upgradesPurchased: number;
}

export interface Upgrades {
  sacocheLevel: number;
  // Niveau de jumelles : booste la détection des oiseaux (catégorie "plume") à l'idle.
  jumellesLevel: number;
  // Niveau de loupe de recherche : à la fouille manuelle, plus d'indices par scène
  // et moins de leurres (voir economy.loupeSpotBonus / loupeDecoyReduction).
  loupeLevel: number;
  // Nombre d'assistants embauchés : chacun autorise une expédition simultanée de plus.
  assistants: number;
  // Niveau de "Guide de terrain" : réduit la durée des expéditions.
  guideLevel: number;
  // Niveau d'auto-expédition : 0 = désactivé. Au-delà, relance automatiquement une
  // expédition dès qu'un emplacement est libre, à intervalle réduit par niveau.
  autoExpeditionLevel: number;
  // Niveau d'auto-ouverture de sacoche : 0 = désactivé. Au-delà, ouvre automatiquement
  // chaque expédition prête (direct vers le plan de travail), intervalle réduit par niveau.
  autoOpenLevel: number;
  // Niveau d'auto-vente des doublons : 0 = désactivé. Chaque niveau ajoute une rareté
  // vendable automatiquement, de la moins rare vers la plus rare.
  autoSellLevel: number;
  autoSellEnabled: boolean;
  // Déblocage unique : affiche le bouton "Passer l'ouverture" dans le booster
  // (envoie directement le reste des trouvailles vers le plan de travail).
  boosterSkipUnlocked: boolean;
  // Niveau de "Carnet d'expertise" : augmente la valeur de vente des doublons
  // (voir economy.expertiseSellMultiplier / effectiveSellPrice).
  expertiseLevel: number;
  // Niveau de "Carnet de pistes" : à la fouille manuelle, ajoute des points
  // cliquables et donne une chance qu'un nouveau apparaisse après chaque clic
  // (voir economy.pisteSpotBonus / pisteRespawnChance).
  pisteLevel: number;
}

export interface SaveDataV1 {
  version: 1;
  money: number;
  placements: Record<string, Placement>;
  duplicates: Record<string, number>;
  // Trouvailles déjà obtenues (une fois) mais pas encore rangées physiquement.
  unplaced: LooseFind[];
  claimed: Record<string, true>;
  upgrades: Upgrades;
  expeditions: Expedition[];
  pendingReveal: Draw[] | null;
  log: string[];
  // Horodatages du dernier déclenchement auto (0 = jamais) : comparés à Date.now()
  // à chaque tick, donc fonctionnent aussi après une longue absence (hors ligne).
  lastAutoExpeditionAt: number;
  lastAutoOpenAt: number;
  // Dernière zone utilisée pour lancer une expédition (manuelle ou auto) : sert de
  // cible par défaut à l'auto-expédition, qui ne choisit pas de zone elle-même.
  lastExpeditionZoneId: string | null;
  // Régions accessibles (voir economy.zoneUnlockCost) : les parties déjà en cours
  // avant l'ajout de ce système gardent toutes leurs zones (voir migration dans
  // gameState.applySave), seules les nouvelles parties démarrent avec une région.
  unlockedZoneIds: string[];
  stats: GameStats;
  questsClaimed: Record<string, true>;
  achievementsUnlocked: Record<string, true>;
}
