#!/usr/bin/env node
// Import manuel d'un fichier Wikimedia Commons déjà choisi et vérifié visuellement
// par un humain (ASSET_PIPELINE.md §10, commande `import-local`/`fetch` adaptée).
// N'écrit dans le manifeste public que si la licence est autorisée : sinon,
// refuse et explique pourquoi (aucune publication en quarantaine silencieuse).
//
// Usage :
//   node scripts/assets/import-commons.mjs \
//     --title "File:Quercus robur foglia.svg" \
//     --taxonId quercus-robur --categorie feuille \
//     --variante mature --vue face \
//     [--sourceKind historical_illustration] [--dry-run]

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { getFileInfo, downloadMedia, classifyLicense } from "./commons.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const key = a.slice(2);
    if (key === "dry-run") {
      args.dryRun = true;
      continue;
    }
    args[key] = argv[++i];
  }
  return args;
}

function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, "utf8"));
}

function writeJson(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function mimeToExt(mime) {
  const table = {
    "image/svg+xml": ".svg",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/tiff": ".tif",
  };
  return table[mime] ?? extname(mime) ?? ".bin";
}

function buildAttributionText(candidate, license) {
  const artiste = candidate.artist ?? "illustrateur non identifié";
  const parts = [artiste];
  if (candidate.imageDescription) parts.push(candidate.imageDescription);
  if (candidate.dateTimeOriginal) parts.push(candidate.dateTimeOriginal);
  parts.push(`Numérisation/hébergement : Wikimedia Commons.`);
  parts.push(`Licence : ${candidate.licenseShortName ?? license.licenseId}${candidate.licenseUrl ? ` (${candidate.licenseUrl})` : ""}.`);
  parts.push("Adaptation : import tel quel pour usage dans le jeu, aucune modification visuelle.");
  parts.push(`Source originale : ${candidate.descriptionUrl}`);
  return parts.join(" ");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const required = ["title", "taxonId", "categorie", "variante", "vue"];
  for (const key of required) {
    if (!args[key]) {
      console.error(`Argument manquant : --${key}`);
      process.exit(1);
    }
  }
  const sourceKind = args.sourceKind ?? "historical_illustration";

  const taxons = readJson(join(root, "data", "real", "taxons.json"), []);
  const taxon = taxons.find((t) => t.id === args.taxonId);
  if (!taxon) {
    console.error(`taxonId inconnu dans data/real/taxons.json : "${args.taxonId}"`);
    process.exit(1);
  }

  console.log(`Récupération des métadonnées Commons pour "${args.title}"…`);
  const candidate = await getFileInfo(args.title);
  const license = classifyLicense(candidate);

  if (!license.allowed) {
    console.error(`Refusé — ${license.reason}`);
    console.error("Aucun fichier téléchargé, rien écrit dans le manifeste.");
    process.exit(1);
  }
  if (license.needsReview) {
    console.log(`Licence ${candidate.licenseShortName} autorisée après revue manuelle (import = revue effectuée).`);
  }

  const assetId = `${args.taxonId}--${args.categorie}--${args.variante}--${args.vue}`;
  const ext = mimeToExt(candidate.mime);
  const fichier = `${assetId}${ext}`;

  if (args.dryRun) {
    console.log("Dry-run : candidat validé, rien écrit.");
    console.log({ assetId, fichier, candidate, license });
    return;
  }

  console.log(`Téléchargement de ${candidate.mediaUrl}…`);
  const buffer = await downloadMedia(candidate.mediaUrl);
  const sha256 = createHash("sha256").update(buffer).digest("hex");

  // Original intact, jamais écrasé, conservé hors Git pour la traçabilité locale.
  const originalPath = join(root, "data", "assets-work", "originals", `${sha256}${ext}`);
  mkdirSync(dirname(originalPath), { recursive: true });
  writeFileSync(originalPath, buffer);

  // Fiche de provenance brute complète (métadonnées non nettoyées), hors Git.
  writeJson(join(root, "data", "assets-work", "provenance", `${assetId}.json`), {
    assetId,
    fetchedAt: new Date().toISOString(),
    sourceTitle: args.title,
    sha256,
    candidate,
    license,
  });

  // Fichier final approuvé, celui-ci versionné (petit fichier d'illustration).
  const finalPath = join(root, "app", "src", "assets", "specimens", fichier);
  mkdirSync(dirname(finalPath), { recursive: true });
  writeFileSync(finalPath, buffer);

  const creditId = assetId;
  const credits = readJson(join(root, "data", "assets", "credits.json"), []);
  const manifest = readJson(join(root, "data", "assets", "manifest.json"), []);

  if (manifest.some((a) => a.id === assetId)) {
    console.error(`Un asset "${assetId}" existe déjà dans le manifeste (supprimez-le d'abord pour le remplacer).`);
    process.exit(1);
  }

  const credit = {
    id: creditId,
    artiste: candidate.artist,
    oeuvre: candidate.imageDescription,
    annee: candidate.dateTimeOriginal,
    institution: "Wikimedia Commons",
    licence: candidate.licenseShortName ?? license.licenseId,
    licenceUrl: candidate.licenseUrl,
    sourceUrl: candidate.descriptionUrl,
    texteAttribution: buildAttributionText(candidate, license),
  };
  const illustration = {
    id: assetId,
    taxonId: args.taxonId,
    categorie: args.categorie,
    variante: args.variante,
    vue: args.vue,
    sourceKind,
    fichier,
    creditId,
    statut: "approved",
  };

  writeJson(join(root, "data", "assets", "credits.json"), [...credits, credit]);
  writeJson(join(root, "data", "assets", "manifest.json"), [...manifest, illustration]);

  console.log(`Importé : ${assetId} (${fichier}) — licence ${credit.licence}.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
