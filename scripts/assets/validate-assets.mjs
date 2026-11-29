#!/usr/bin/env node
// Validateur du manifeste d'illustrations (ASSET_PIPELINE.md §7, §11).
// Sans dépendance externe. Même esprit que scripts/validate-data.mjs : vérifie
// l'intégrité référentielle et qu'aucune licence bloquée ne s'est glissée dans
// le manifeste public (ex. édition manuelle du JSON en contournant le CLI).

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { classifyLicense } from "./commons.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

// Pure (pas d'accès disque direct), pour être testable sans fichiers réels.
// `fileExists(fichier)` permet d'injecter une vérification simulée dans les tests.
export function errorsForAssets({ manifest, credits, taxonIds, fileExists }) {
  const errors = [];
  const creditById = new Map(credits.map((c) => [c.id, c]));
  const seenIds = new Set();

  for (const asset of manifest) {
    const label = `manifest.json#${asset.id}`;
    if (seenIds.has(asset.id)) errors.push(`${label} : id dupliqué`);
    seenIds.add(asset.id);

    if (asset.statut !== "approved") {
      errors.push(`${label} : statut "${asset.statut}" interdit dans le manifeste public (seul "approved" l'est)`);
    }
    if (!taxonIds.has(asset.taxonId)) {
      errors.push(`${label} : taxonId="${asset.taxonId}" introuvable dans data/real/taxons.json`);
    }
    if (!fileExists(asset.fichier)) {
      errors.push(`${label} : fichier manquant app/src/assets/specimens/${asset.fichier}`);
    }
    const credit = creditById.get(asset.creditId);
    if (!credit) {
      errors.push(`${label} : creditId="${asset.creditId}" introuvable dans credits.json`);
      continue;
    }
    if (!credit.sourceUrl || !credit.licence || !credit.texteAttribution) {
      errors.push(`${label} : crédit "${credit.id}" incomplet (sourceUrl/licence/texteAttribution requis)`);
    }
    // Recontrôle de la politique de licence à partir du nom court seul : une
    // édition manuelle du JSON ne doit pas pouvoir publier une licence bloquée.
    const recheck = classifyLicense({ licenseShortName: credit.licence, usageTerms: credit.licence });
    if (!recheck.allowed) {
      errors.push(`${label} : licence "${credit.licence}" non autorisée (${recheck.reason})`);
    }
  }

  for (const credit of credits) {
    if (!manifest.some((a) => a.creditId === credit.id)) {
      errors.push(`credits.json#${credit.id} : crédit orphelin (aucun asset ne le référence)`);
    }
  }

  return errors;
}

function main() {
  const manifest = readJson(join(root, "data", "assets", "manifest.json"));
  const credits = readJson(join(root, "data", "assets", "credits.json"));
  const taxons = readJson(join(root, "data", "real", "taxons.json"));
  const specimensDir = join(root, "app", "src", "assets", "specimens");

  const errors = errorsForAssets({
    manifest,
    credits,
    taxonIds: new Set(taxons.map((t) => t.id)),
    fileExists: (fichier) => existsSync(join(specimensDir, fichier)),
  });

  if (errors.length > 0) {
    console.error(`${errors.length} erreur(s) de validation du manifeste d'illustrations :\n`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }
  console.log("Validation OK : data/assets/manifest.json et credits.json sont cohérents.");
}

if (process.argv[1] && process.argv[1].endsWith("validate-assets.mjs")) {
  main();
}
