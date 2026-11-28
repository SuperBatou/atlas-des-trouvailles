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
];

const MIN_DISTANCE_PCT = 12;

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
