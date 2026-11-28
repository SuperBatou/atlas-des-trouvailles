import type { Zone, Taxon, CollectibleType, OccurrenceEstimate, EncounterWeight, Source } from '../../../data/schema/types';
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
export const occurrenceByTaxonAndZone = new Map(
  occurrences.map((o) => [`${o.taxonId}:${o.zoneId}`, o])
);

// P0 n'a qu'une seule zone réelle sourcée ; le prototype P1 s'y limite.
export const pilotZone = zones[0];
export const pilotCollectibles = collectibles;
export const pilotWeights = encounterWeights.filter((w) =>
  pilotCollectibles.some((c) => c.id === w.collectibleTypeId)
);

// Même poids, enrichis de la catégorie (pour les boosts de détection d'équipement).
export const pilotWeightsWithCategory = pilotWeights.map((w) => ({
  collectibleTypeId: w.collectibleTypeId,
  poidsLudique: w.poidsLudique,
  categorie: collectibleById.get(w.collectibleTypeId)?.categorie,
}));
