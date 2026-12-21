/**
 * Utilitaires d'affichage des poissons
 */

type WithImages = { images?: string[] | null };

/** Champs lus par la recherche */
type Searchable = Partial<Record<'nom_commun' | 'nom_scientifique' | 'nom_famille' | 'nom_genre' | 'nom_comportement',
  string | null>>;

/** Dessin neutre des poissons sans photo réutilisable, plutôt qu'une photo sans licence ou d'une autre espèce */
export const SANS_PHOTO = '/sans-photo.svg';

/** Toutes les images d'un poisson */
export const fishImages = (p: WithImages) => (p.images?.length ? p.images.map((img) => `/images/${img}`) : [SANS_PHOTO]);

/** Image principale d'un poisson */
export const fishImage = (p: WithImages) => fishImages(p)[0];

/** Texte ramené en minuscules sans accents, pour comparer « Pléco » et « pleco » */
export const searchKey = (text = '') => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/**
 * Recherche rapide : chaque mot saisi doit apparaître dans le nom commun, le nom scientifique,
 * la famille, le genre ou le comportement, n'importe où dans le texte et sans tenir compte des accents
 */
export function matchesSearch (p: Searchable, terme: string) {
  const mots = searchKey(terme).split(/\s+/).filter(Boolean);
  if (!mots.length)
    return true;
  const texte = searchKey([p.nom_commun, p.nom_scientifique, p.nom_famille, p.nom_genre, p.nom_comportement]
    .filter(Boolean).join(' '));
  return mots.every((mot) => texte.includes(mot));
}

export type Tone = 'calm' | 'warn' | 'danger';

/** Ton de couleur associé à un comportement (pacifique, agressif, prédateur...) */
export function behaviourTone (comportement = ''): Tone {
  const c = comportement.toLowerCase();
  if (c.includes('prédateur') || c.startsWith('agressif'))
    return 'danger';
  if (c.includes('agressif') || c.includes('territorial'))
    return 'warn';
  return 'calm';
}

export const TONE_CLASSES: Record<Tone, string> = {
  calm: 'border-success/30 bg-success/10 text-success',
  warn: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
};
