import type {
  Zone,
  Taxon,
  CollectibleType,
  OccurrenceEstimate,
  EncounterWeight,
  Source,
  RareteNiveau,
} from '../../../data/schema/types';
import zonesJson from '@data/zones.json';
import taxonsJson from '@data/taxons.json';
import collectiblesJson from '@data/collectibles.json';
import occurrencesJson from '@data/occurrences.json';
import encounterWeightsJson from '@data/encounter-weights.json';
import sourcesJson from '@data/sources.json';

export const zones = zonesJson as Zone[];
export const taxons = taxonsJson as Taxon[];
export const collectibles = collectiblesJson as CollectibleType[];
export const occurrences = occurrencesJson as OccurrenceEstimate[];
export const encounterWeights = encounterWeightsJson as EncounterWeight[];
export const sources = sourcesJson as Source[];

export const taxonById = new Map(taxons.map((t) => [t.id, t]));
export const collectibleById = new Map(collectibles.map((c) => [c.id, c]));
export const sourceById = new Map(sources.map((s) => [s.id, s]));
export const zoneById = new Map(zones.map((z) => [z.id, z]));
export const occurrenceByTaxonAndZone = new Map(
  occurrences.map((o) => [`${o.taxonId}:${o.zoneId}`, o])
);

// Historique P0/P1 (une seule zone sourcée) : conservés pour les vues globales
// (Collection, Encyclopédie) qui agrègent volontairement toutes les zones.
export const pilotZone = zones[0];
export const pilotCollectibles = collectibles;
export const pilotWeights = encounterWeights.filter((w) =>
  pilotCollectibles.some((c) => c.id === w.collectibleTypeId)
);

// Même poids, enrichis de la catégorie et de la rareté affichée (pour les
// boosts d'équipement : jumelles = chance par rareté).
export const pilotWeightsWithCategory = pilotWeights.map((w) => ({
  collectibleTypeId: w.collectibleTypeId,
  poidsLudique: w.poidsLudique,
  categorie: collectibleById.get(w.collectibleTypeId)?.categorie,
  rareteAffichee: w.rareteAffichee,
}));

// Zones ayant au moins une espèce réellement sourcée : les seules sélectionnables
// sur la carte (une espèce comme le hêtre peut exister dans plusieurs zones à la fois).
export const activeZoneIds = new Set(occurrences.map((o) => o.zoneId));

export function collectiblesForZone(zoneId: string): CollectibleType[] {
  return collectibles.filter((c) =>
    occurrences.some((o) => o.taxonId === c.taxonId && o.zoneId === zoneId)
  );
}

// Toutes les sources citées pour une zone (sa fiche officielle + celles de ses
// estimations d'occurrence), dédupliquées — pour le panneau "Crédits" de la carte.
export function sourcesForZone(zoneId: string): Source[] {
  const ids = new Set<string>();
  const zone = zoneById.get(zoneId);
  if (zone) ids.add(zone.sourceId);
  for (const o of occurrences) if (o.zoneId === zoneId) ids.add(o.sourceId);
  return [...ids]
    .map((id) => sourceById.get(id))
    .filter((s): s is Source => s !== undefined);
}

export function weightsForZone(zoneId: string): EncounterWeight[] {
  const occIds = new Set(occurrences.filter((o) => o.zoneId === zoneId).map((o) => o.id));
  return encounterWeights.filter((w) => occIds.has(w.occurrenceEstimateId));
}

export function weightsWithCategoryForZone(zoneId: string) {
  return weightsForZone(zoneId).map((w) => ({
    collectibleTypeId: w.collectibleTypeId,
    poidsLudique: w.poidsLudique,
    categorie: collectibleById.get(w.collectibleTypeId)?.categorie,
    rareteAffichee: w.rareteAffichee,
  }));
}

// Une espèce présente dans plusieurs zones (ex. le hêtre) peut avoir plusieurs
// fiches d'occurrence/poids : sans zoneId, on retombe sur la première trouvée
// (limite connue, à lever quand les trouvailles mémoriseront leur zone d'origine).
export function occurrenceOf(taxonId: string, zoneId?: string): OccurrenceEstimate | undefined {
  if (zoneId) return occurrenceByTaxonAndZone.get(`${taxonId}:${zoneId}`);
  return occurrences.find((o) => o.taxonId === taxonId);
}

export function rareteOf(collectibleId: string, zoneId?: string): RareteNiveau {
  const pool = zoneId ? weightsForZone(zoneId) : encounterWeights;
  return (
    pool.find((w) => w.collectibleTypeId === collectibleId)?.rareteAffichee ??
    encounterWeights.find((w) => w.collectibleTypeId === collectibleId)?.rareteAffichee ??
    'commun'
  );
}

export const RARETE_LABEL: Record<RareteNiveau, string> = {
  tres_commun: 'Très commun',
  commun: 'Commun',
  peu_commun: 'Peu commun',
  rare: 'Rare',
  tres_rare: 'Très rare',
  exceptionnel: 'Exceptionnel',
};

// Les valeurs de RareteNiveau sont en snake_case mais les variables CSS (app.css)
// sont en kebab-case : cette table évite de les reconstruire par interpolation.
export const RARETE_CSS_VAR: Record<RareteNiveau, string> = {
  tres_commun: '--rarete-tres-commun',
  commun: '--rarete-commun',
  peu_commun: '--rarete-peu-commun',
  rare: '--rarete-rare',
  tres_rare: '--rarete-tres-rare',
  exceptionnel: '--rarete-exceptionnel',
};
