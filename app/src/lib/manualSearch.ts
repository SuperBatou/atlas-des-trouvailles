export interface SceneSpot {
  id: string;
  kind: 'collectible' | 'decoy';
  collectibleId?: string;
  message?: string;
  xPct: number;
  yPct: number;
}

// Indices non récompensés : varient l'ambiance de la scène sans donner de trouvaille,
// pour éviter la répétition mécanique (GAME_DESIGN.md §4).
export const DECOY_MESSAGES = [
  'Des empreintes dans la terre meuble, mais rien à ranger ici.',
  "Une feuille grignotée par des chenilles… sans trace de l'insecte.",
  'Un vieux cocon vide accroché à une brindille.',
  'Une touffe de mousse dérangée récemment — un animal est passé par là.',
  'Un caillou retourné, encore humide dessous.',
  "Une écorce décollée, mais rien ne s'y cache plus.",
  'Un fil de toile abandonné, sans araignée au bout.',
  'Une odeur de sous-bois mouillé, sans indice visible.',
];

export interface Weighted {
  collectibleTypeId: string;
  poidsLudique: number;
}

// Tire sans remise un sous-ensemble d'espèces pondéré par rareté : contrairement à
// un simple échantillon aléatoire, une espèce très commune a bien plus de chances
// d'apparaître dans la scène qu'une espèce exceptionnelle. Une scène ne garantit donc
// plus de montrer toutes les espèces de la zone (sinon la fouille manuelle ignorerait
// complètement la rareté, contrairement aux expéditions).
export function pickWeightedSceneIds(
  weights: Weighted[],
  count: number,
  rng: () => number = Math.random
): string[] {
  const pool = weights.filter((w) => w.poidsLudique > 0).map((w) => ({ ...w }));
  const picked: string[] = [];
  while (picked.length < count && pool.length > 0) {
    const total = pool.reduce((sum, w) => sum + w.poidsLudique, 0);
    let r = rng() * total;
    let idx = 0;
    while (idx < pool.length - 1 && r > pool[idx].poidsLudique) {
      r -= pool[idx].poidsLudique;
      idx++;
    }
    picked.push(pool[idx].collectibleTypeId);
    pool.splice(idx, 1);
  }
  return picked;
}

const MIN_DISTANCE_PCT = 12;
// Plafond total de points dans une scène, quel que soit le niveau de Carnet de
// pistes : évite qu'une très longue session finisse avec une scène surchargée
// où placeSpot ne trouve plus d'emplacement valable.
const SCENE_MAX_SPOTS = 16;

function placeSpot(existing: SceneSpot[], rng: () => number): { x: number; y: number } {
  for (let attempt = 0; attempt < 30; attempt++) {
    const x = 8 + rng() * 84;
    const y = 10 + rng() * 75;
    if (existing.every((s) => Math.hypot(s.xPct - x, s.yPct - y) >= MIN_DISTANCE_PCT)) {
      return { x, y };
    }
  }
  return { x: 8 + rng() * 84, y: 10 + rng() * 75 };
}

export function generateScene(
  collectibleIds: string[],
  decoyCount: number,
  rng: () => number = Math.random
): SceneSpot[] {
  const spots: SceneSpot[] = [];

  for (const collectibleId of collectibleIds) {
    const { x, y } = placeSpot(spots, rng);
    spots.push({ id: `c-${collectibleId}`, kind: 'collectible', collectibleId, xPct: x, yPct: y });
  }

  for (let i = 0; i < decoyCount; i++) {
    const { x, y } = placeSpot(spots, rng);
    const message = DECOY_MESSAGES[Math.floor(rng() * DECOY_MESSAGES.length)];
    spots.push({ id: `d-${i}`, kind: 'decoy', message, xPct: x, yPct: y });
  }

  return spots;
}

// Amélioration "Carnet de pistes" (economy.pisteRespawnChance) : après un clic,
// une chance de faire apparaître un point de plus dans la scène en cours, plutôt
// que d'obliger à en relancer une nouvelle. Préfère une espèce pas déjà présente
// dans la scène (tirée par poids ludique) ; si toutes y sont déjà, ajoute un
// leurre à la place. Ne dépasse jamais SCENE_MAX_SPOTS ni ne force un tirage si
// le jet de chance échoue.
export function maybeAddSpot(
  scene: SceneSpot[],
  weights: Weighted[],
  chance: number,
  rng: () => number = Math.random
): SceneSpot[] {
  if (chance <= 0 || scene.length >= SCENE_MAX_SPOTS || rng() >= chance) return scene;

  const presentIds = new Set(scene.map((s) => s.collectibleId).filter((id): id is string => Boolean(id)));
  const available = weights.filter((w) => w.poidsLudique > 0 && !presentIds.has(w.collectibleTypeId));
  const { x, y } = placeSpot(scene, rng);

  if (available.length > 0) {
    const [pickedId] = pickWeightedSceneIds(available, 1, rng);
    if (pickedId) {
      return [...scene, { id: `c-${pickedId}`, kind: 'collectible', collectibleId: pickedId, xPct: x, yPct: y }];
    }
  }

  const message = DECOY_MESSAGES[Math.floor(rng() * DECOY_MESSAGES.length)];
  return [...scene, { id: `d-extra-${scene.length}`, kind: 'decoy', message, xPct: x, yPct: y }];
}
