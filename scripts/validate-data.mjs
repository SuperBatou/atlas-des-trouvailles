#!/usr/bin/env node
// Validateur des données naturalistes (P0). Sans dépendance externe.
// Vérifie : séparation real/fixtures, provenance obligatoire en real,
// intégrité référentielle au sein de chaque ensemble, unicité des ids,
// et cohérence statut/fréquence des OccurrenceEstimate.

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ENTITY_TYPES = [
  "sources",
  "zones",
  "habitats",
  "taxons",
  "occurrences",
  "encounter-weights",
  "collectibles",
];

const REFERENCES = {
  zones: [["sourceId", "sources"]],
  habitats: [["zoneId", "zones"]],
  taxons: [["sourceId", "sources"]],
  occurrences: [
    ["taxonId", "taxons"],
    ["zoneId", "zones"],
    ["sourceId", "sources"],
  ],
  "encounter-weights": [
    ["occurrenceEstimateId", "occurrences"],
    ["collectibleTypeId", "collectibles"],
  ],
  collectibles: [["taxonId", "taxons"]],
};

export function loadSet(dir) {
  const set = {};
  for (const type of ENTITY_TYPES) {
    const path = join(root, "data", dir, `${type}.json`);
    if (!existsSync(path)) {
      set[type] = [];
      continue;
    }
    set[type] = JSON.parse(readFileSync(path, "utf8"));
  }
  return set;
}

export function errorsFor(dir, set) {
  const errors = [];
  const indexByType = {};
  for (const type of ENTITY_TYPES) {
    const index = new Map();
    for (const entity of set[type]) {
      if (index.has(entity.id)) {
        errors.push(`${dir}/${type}.json : id dupliqué "${entity.id}"`);
      }
      index.set(entity.id, entity);
    }
    indexByType[type] = index;
  }

  const isFixtures = dir === "fixtures";
  for (const type of ENTITY_TYPES) {
    for (const entity of set[type]) {
      const label = `${dir}/${type}.json#${entity.id}`;

      if (isFixtures) {
        if (entity.estDemo !== true) {
          errors.push(`${label} : estDemo doit être true dans fixtures/`);
        }
        if (!entity.raisonDemo || typeof entity.raisonDemo !== "string") {
          errors.push(`${label} : raisonDemo manquant ou vide`);
        }
      } else if ("estDemo" in entity) {
        errors.push(`${label} : estDemo interdit dans data/real/ (données non validées)`);
      }

      if (!isFixtures && type === "sources") {
        if (!entity.url) errors.push(`${label} : url manquante`);
        if (!entity.licence) errors.push(`${label} : licence manquante`);
        if (!entity.dateConsultation) errors.push(`${label} : dateConsultation manquante`);
      }

      if (type === "occurrences") {
        if (entity.statut === "estime") {
          if (
            typeof entity.frequenceObservee !== "number" ||
            entity.frequenceObservee < 0 ||
            entity.frequenceObservee > 1
          ) {
            errors.push(
              `${label} : statut "estime" exige frequenceObservee entre 0 et 1`
            );
          }
        } else if (entity.statut === "non_estime") {
          if ("frequenceObservee" in entity) {
            errors.push(
              `${label} : statut "non_estime" ne doit pas porter de frequenceObservee`
            );
          }
        } else {
          errors.push(`${label} : statut invalide "${entity.statut}"`);
        }
      }

      for (const [field, targetType] of REFERENCES[type] ?? []) {
        const value = entity[field];
        if (value === undefined) continue;
        if (!indexByType[targetType].has(value)) {
          errors.push(`${label} : ${field}="${value}" introuvable dans ${dir}/${targetType}.json`);
        }
      }
    }
  }
  return errors;
}

function main() {
  const realSet = loadSet("real");
  const fixturesSet = loadSet("fixtures");
  const errors = [...errorsFor("real", realSet), ...errorsFor("fixtures", fixturesSet)];

  if (errors.length > 0) {
    console.error(`${errors.length} erreur(s) de validation :\n`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }
  console.log("Validation OK : data/real et data/fixtures sont cohérents et correctement isolés.");
}

if (process.argv[1] && process.argv[1].endsWith("validate-data.mjs")) {
  main();
}
