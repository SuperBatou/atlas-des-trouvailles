#!/usr/bin/env node
// Client minimal pour l'API Wikimedia Commons (ASSET_PIPELINE.md §3.1).
// Pas de dépendance externe (fetch natif Node 18+). User-Agent identifiable
// requis par l'étiquette de l'API (voir README MediaWiki API:Etiquette).

const USER_AGENT =
  "AtlasDesTrouvailles/0.1 (prototype naturaliste personnel, non commercial ; " +
  "voir depot pour contact)";

async function commonsApi(params) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  const merged = { format: "json", formatversion: "2", maxlag: "5", ...params };
  for (const [key, value] of Object.entries(merged)) {
    url.searchParams.set(key, String(value));
  }
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) {
    throw new Error(`Commons API ${res.status} ${res.statusText} (${url})`);
  }
  const data = await res.json();
  if (data.error) {
    throw new Error(`Commons API erreur : ${data.error.info ?? JSON.stringify(data.error)}`);
  }
  return data;
}

function stripHtml(value) {
  if (value == null) return null;
  const text = String(value).replace(/<[^>]*>/g, "").trim();
  return text.length > 0 ? text : null;
}

function extMeta(meta, key) {
  return meta?.[key]?.value ?? null;
}

function toCandidate(page) {
  const info = page.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata ?? {};
  return {
    title: page.title,
    descriptionUrl: info.descriptionurl ?? null,
    mediaUrl: info.url ?? null,
    mime: info.mime ?? null,
    width: info.width ?? null,
    height: info.height ?? null,
    sha1: info.sha1 ?? null,
    artist: stripHtml(extMeta(meta, "Artist")),
    credit: stripHtml(extMeta(meta, "Credit")),
    licenseShortName: extMeta(meta, "LicenseShortName"),
    licenseUrl: extMeta(meta, "LicenseUrl"),
    usageTerms: extMeta(meta, "UsageTerms"),
    copyrighted: extMeta(meta, "Copyrighted"),
    restrictions: extMeta(meta, "Restrictions"),
    imageDescription: stripHtml(extMeta(meta, "ImageDescription")),
    dateTimeOriginal: extMeta(meta, "DateTimeOriginal"),
  };
}

export async function searchCommons(query, limit = 15) {
  const data = await commonsApi({
    action: "query",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: query,
    gsrlimit: String(limit),
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
  });
  return (data.query?.pages ?? []).map(toCandidate).filter(Boolean);
}

export async function getFileInfo(title) {
  const data = await commonsApi({
    action: "query",
    titles: title,
    prop: "imageinfo",
    iiprop: "url|size|mime|sha1|extmetadata",
  });
  const page = data.query?.pages?.[0];
  if (!page || page.missing) {
    throw new Error(`Fichier introuvable sur Commons : ${title}`);
  }
  const candidate = toCandidate(page);
  if (!candidate) {
    throw new Error(`Pas d'information image pour : ${title}`);
  }
  return candidate;
}

export async function downloadMedia(mediaUrl) {
  const res = await fetch(mediaUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) {
    throw new Error(`Téléchargement échoué (${res.status}) : ${mediaUrl}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  return buffer;
}

// Politique de licence (ASSET_PIPELINE.md §6). Bloque par défaut ; seules les
// licences explicitement reconnues et non restrictives sont autorisées.
export function classifyLicense(candidate) {
  const text = [candidate.licenseShortName, candidate.usageTerms].filter(Boolean).join(" ");
  if (candidate.restrictions) {
    return { allowed: false, reason: `Restrictions signalées par Commons : "${candidate.restrictions}"` };
  }
  if (!text) {
    return { allowed: false, reason: "Aucune licence lisible dans les métadonnées Commons." };
  }
  if (/\bnc\b|non.?commercial/i.test(text)) {
    return { allowed: false, reason: `Licence non commerciale détectée : "${text}"` };
  }
  if (/\bnd\b|no.?derivative/i.test(text)) {
    return { allowed: false, reason: `Licence sans dérivés détectée : "${text}"` };
  }
  if (/public domain|cc0|pd-/i.test(text)) {
    return { allowed: true, licenseId: "domaine-public", reason: null, needsReview: false };
  }
  if (/cc.?by.?sa/i.test(text)) {
    return { allowed: true, licenseId: "cc-by-sa", reason: null, needsReview: true };
  }
  if (/cc.?by(?!.?sa)/i.test(text)) {
    return { allowed: true, licenseId: "cc-by", reason: null, needsReview: false };
  }
  return { allowed: false, reason: `Licence non reconnue par la liste blanche : "${text}"` };
}
