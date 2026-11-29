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

export interface Upgrades {
  sacocheLevel: number;
  // Niveau de jumelles : booste la détection des oiseaux (catégorie "plume") à l'idle.
  jumellesLevel: number;
  // Nombre d'assistants embauchés : chacun autorise une expédition simultanée de plus.
  assistants: number;
  // Auto-vente des doublons : débloquée une fois (achat), puis activable/désactivable.
  autoSellUnlocked: boolean;
  autoSellEnabled: boolean;
}

export interface SaveDataV1 {
  version: 1;
  money: number;
  placements: Record<string, Placement>;
  duplicates: Record<string, number>;
  // Trouvailles déjà obtenues (une fois) mais pas encore rangées physiquement.
  unplaced: string[];
  claimed: Record<string, true>;
  upgrades: Upgrades;
  expeditions: Expedition[];
  pendingReveal: Draw[] | null;
  log: string[];
}
