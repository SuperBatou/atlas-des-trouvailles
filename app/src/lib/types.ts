export interface Placement {
  storedAt: string;
}

export interface Expedition {
  id: string;
  startedAt: number;
  durationMs: number;
  capacity: number;
}

export interface Draw {
  collectibleId: string;
  isNewDiscovery: boolean;
}

export interface Upgrades {
  sacocheLevel: number;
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
  expedition: Expedition | null;
  pendingReveal: Draw[] | null;
  log: string[];
}
