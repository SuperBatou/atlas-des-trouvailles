import test from "node:test";
import assert from "node:assert/strict";
import { errorsForAssets } from "./validate-assets.mjs";
import { classifyLicense } from "./commons.mjs";

const baseCredit = {
  id: "c1",
  artiste: "Quelqu'un",
  oeuvre: "Planche X",
  annee: "1900",
  institution: "Wikimedia Commons",
  licence: "CC BY 2.5",
  licenceUrl: "https://creativecommons.org/licenses/by/2.5",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:X.svg",
  texteAttribution: "Quelqu'un, Planche X, 1900. Licence : CC BY 2.5. Source : ...",
};
const baseAsset = {
  id: "quercus-robur--feuille--mature--face",
  taxonId: "quercus-robur",
  categorie: "feuille",
  variante: "mature",
  vue: "face",
  sourceKind: "historical_illustration",
  fichier: "quercus-robur--feuille--mature--face.svg",
  creditId: "c1",
  statut: "approved",
};
const alwaysExists = () => true;
const taxonIds = new Set(["quercus-robur"]);

test("un manifeste valide ne lève aucune erreur", () => {
  const errors = errorsForAssets({
    manifest: [baseAsset],
    credits: [baseCredit],
    taxonIds,
    fileExists: alwaysExists,
  });
  assert.deepEqual(errors, []);
});

test("un taxonId inconnu est rejeté", () => {
  const errors = errorsForAssets({
    manifest: [{ ...baseAsset, taxonId: "inconnu" }],
    credits: [baseCredit],
    taxonIds,
    fileExists: alwaysExists,
  });
  assert.ok(errors.some((e) => e.includes("introuvable dans data/real/taxons.json")));
});

test("un fichier image manquant est rejeté", () => {
  const errors = errorsForAssets({
    manifest: [baseAsset],
    credits: [baseCredit],
    taxonIds,
    fileExists: () => false,
  });
  assert.ok(errors.some((e) => e.includes("fichier manquant")));
});

test("un crédit introuvable est rejeté", () => {
  const errors = errorsForAssets({
    manifest: [baseAsset],
    credits: [],
    taxonIds,
    fileExists: alwaysExists,
  });
  assert.ok(errors.some((e) => e.includes("creditId") && e.includes("introuvable")));
});

test("un statut autre que approved est rejeté", () => {
  const errors = errorsForAssets({
    manifest: [{ ...baseAsset, statut: "needs_review" }],
    credits: [baseCredit],
    taxonIds,
    fileExists: alwaysExists,
  });
  assert.ok(errors.some((e) => e.includes("interdit dans le manifeste public")));
});

test("une licence bloquée glissée dans credits.json est détectée", () => {
  const errors = errorsForAssets({
    manifest: [baseAsset],
    credits: [{ ...baseCredit, licence: "CC BY-NC 4.0" }],
    taxonIds,
    fileExists: alwaysExists,
  });
  assert.ok(errors.some((e) => e.includes("non autorisée")));
});

test("un crédit orphelin (non référencé) est rejeté", () => {
  const errors = errorsForAssets({
    manifest: [],
    credits: [baseCredit],
    taxonIds,
    fileExists: alwaysExists,
  });
  assert.ok(errors.some((e) => e.includes("orphelin")));
});

test("classifyLicense bloque NC/ND et licences absentes ou inconnues", () => {
  assert.equal(classifyLicense({ licenseShortName: "CC BY-NC 4.0" }).allowed, false);
  assert.equal(classifyLicense({ licenseShortName: "CC BY-ND 4.0" }).allowed, false);
  assert.equal(classifyLicense({}).allowed, false);
  assert.equal(classifyLicense({ licenseShortName: "Tous droits réservés" }).allowed, false);
  assert.equal(classifyLicense({ restrictions: "trademarked" }).allowed, false);
});

test("classifyLicense autorise domaine public, CC0, CC BY et CC BY-SA (avec revue)", () => {
  assert.equal(classifyLicense({ licenseShortName: "Public domain" }).allowed, true);
  assert.equal(classifyLicense({ licenseShortName: "CC0" }).allowed, true);
  assert.equal(classifyLicense({ licenseShortName: "CC BY 3.0" }).allowed, true);
  const bySa = classifyLicense({ licenseShortName: "CC BY-SA 4.0" });
  assert.equal(bySa.allowed, true);
  assert.equal(bySa.needsReview, true);
});
