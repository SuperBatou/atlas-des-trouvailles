import type { Illustration, IllustrationCredit } from '../../../data/schema/types';
import manifestJson from '@assets-data/manifest.json';
import creditsJson from '@assets-data/credits.json';
import { collectibleById } from './content';

export const illustrations = manifestJson as Illustration[];
export const illustrationCredits = creditsJson as IllustrationCredit[];

const creditById = new Map(illustrationCredits.map((c) => [c.id, c]));

// Fichiers approuvés réellement présents dans le bundle (clé = nom de fichier).
const specimenImages = import.meta.glob('../assets/specimens/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function resolveImageUrl(fichier: string): string | undefined {
  return specimenImages[`../assets/specimens/${fichier}`];
}

// Une collection (feuille/plume/insecte) n'a pour l'instant qu'une seule illustration
// possible par taxon : pas encore plusieurs variantes/vues à choisir en jeu (P0).
const illustrationByTaxonAndCategory = new Map(
  illustrations.map((i) => [`${i.taxonId}:${i.categorie}`, i])
);

export interface ResolvedIllustration {
  imageUrl: string;
  credit: IllustrationCredit;
}

// Absent = emplacement neutre (icône) : jamais un espace vide faisant croire à un bug,
// et jamais une image substituée à la mauvaise espèce ou au mauvais type d'objet.
export function illustrationForCollectible(collectibleId: string): ResolvedIllustration | undefined {
  const collectible = collectibleById.get(collectibleId);
  if (!collectible) return undefined;
  const illustration = illustrationByTaxonAndCategory.get(`${collectible.taxonId}:${collectible.categorie}`);
  if (!illustration) return undefined;
  const imageUrl = resolveImageUrl(illustration.fichier);
  const credit = creditById.get(illustration.creditId);
  if (!imageUrl || !credit) return undefined;
  return { imageUrl, credit };
}
