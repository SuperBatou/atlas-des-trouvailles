#!/usr/bin/env node
// Recherche de candidats sur Wikimedia Commons (ASSET_PIPELINE.md §5.1, §10).
// Usage : node scripts/assets/discover.mjs "Quercus robur illustration"
import { searchCommons, classifyLicense } from "./commons.mjs";

const query = process.argv.slice(2).join(" ");
if (!query) {
  console.error('Usage : node scripts/assets/discover.mjs "<requête Commons>"');
  process.exit(1);
}

const candidates = await searchCommons(query, 15);
if (candidates.length === 0) {
  console.log("Aucun résultat.");
  process.exit(0);
}

for (const c of candidates) {
  const license = classifyLicense(c);
  const flag = license.allowed ? (license.needsReview ? "REVUE" : "OK") : "BLOQUÉ";
  console.log(
    `[${flag}] ${c.title}\n  taille: ${c.width}x${c.height} (${c.mime})\n` +
      `  artiste: ${c.artist ?? "non identifié"}\n` +
      `  licence: ${c.licenseShortName ?? "?"}${license.allowed ? "" : ` — ${license.reason}`}\n` +
      `  ${c.descriptionUrl}\n`
  );
}
