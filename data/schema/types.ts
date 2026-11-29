// Modèle conceptuel P0 (sous-ensemble de GAME_DESIGN.md §10).
// Toute entrée dans data/real/ doit être sourcée et vérifiable ; aucune présence,
// fréquence ou fiche scientifique n'est inventée. Les entrées de data/fixtures/
// servent uniquement au prototypage UI et sont marquées estDemo: true.

export interface Source {
  id: string;
  nom: string;
  url: string;
  licence: string;
  dateConsultation: string; // ISO 8601
}

export interface Zone {
  id: string;
  nom: string;
  region: string;
  type: string; // ex. "parc naturel régional"
  sourceId: string; // périmètre officiel référencé, pas de coordonnées précises stockées ici
}

export interface Habitat {
  id: string;
  zoneId: string;
  nom: string; // ex. "sous-bois", "roselière"
  description?: string;
}

export interface Taxon {
  id: string; // slug stable (ex. "quercus-robur"), pas un identifiant inventé
  nomScientifique: string;
  nomFrancais: string;
  classification: string;
  codeTaxref: string | null; // identifiant TAXREF, null tant que non vérifié
  statutProtection?: string;
  sourceId: string;
}

export type StatutEstimation = "estime" | "non_estime";

export interface OccurrenceEstimate {
  id: string;
  taxonId: string;
  zoneId: string;
  habitatId?: string;
  saison?: string;
  statut: StatutEstimation;
  // Uniquement si statut === "estime" : proportion de relevés comparables où
  // l'espèce est présente, avec effort documenté. Jamais un effectif brut.
  frequenceObservee?: number;
  confiance?: "faible" | "moyenne" | "haute";
  sourceId: string;
  dateEstimation: string;
  // Indice de signalement opportuniste (ex. portail naturaliste sans protocole
  // d'effort standardisé) : jamais converti en probabilité de rencontre.
  indiceSignalement?: {
    nombreObservations: number;
    // Absent pour les sources qui ne publient pas de répartition par commune à la
    // même granularité (ex. GBIF géofiltré) : ne jamais l'approximer avec un autre
    // découpage administratif (ça fausserait l'affichage "X communes").
    nombreCommunes?: number;
    premiereAnnee: number;
    derniereAnnee: number;
  };
}

export type RareteNiveau =
  | "tres_commun"
  | "commun"
  | "peu_commun"
  | "rare"
  | "tres_rare"
  | "exceptionnel";

export interface EncounterWeight {
  id: string;
  occurrenceEstimateId: string;
  collectibleTypeId: string;
  poidsLudique: number; // poids de tirage, distinct de la fréquence scientifique
  rareteAffichee: RareteNiveau;
  notes?: string;
}

export type Categorie = "feuille" | "plume" | "insecte";

export interface CollectibleType {
  id: string;
  taxonId: string;
  categorie: Categorie;
  variante?: string;
  nomAffiche: string;
}

export interface DemoMeta {
  estDemo: true;
  raisonDemo: string;
}

// Fabrique d'illustrations (ASSET_PIPELINE.md). Tranche P0 : un seul fichier par
// asset (pas encore de dérivés inventaire/rangement/détail séparés), uniquement des
// assets déjà approuvés (contrôle scientifique + droits + visuel fait manuellement
// avant écriture dans ce manifeste par scripts/assets/import-commons.mjs).
export type SourceKindAsset =
  | "historical_illustration"
  | "scientific_photo"
  | "human_commission"
  | "ai_assisted"
  | "synthetic_placeholder";

export interface IllustrationCredit {
  id: string;
  // null si l'artiste n'est pas identifié sur la notice d'origine : ne jamais inventer.
  artiste: string | null;
  oeuvre: string | null;
  annee: string | null;
  institution: string | null;
  licence: string;
  licenceUrl: string | null;
  sourceUrl: string;
  texteAttribution: string;
}

export interface Illustration {
  id: string;
  taxonId: string;
  categorie: Categorie;
  variante: string; // "unknown" si indéterminé, jamais inventé
  vue: string;
  sourceKind: SourceKindAsset;
  fichier: string; // nom de fichier dans app/src/assets/specimens/
  creditId: string;
  statut: "approved";
}
