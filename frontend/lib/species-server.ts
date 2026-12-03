import { notFound } from 'next/navigation';

import { getI18n } from '@/lib/i18n-server';
import { BACKEND_URL } from '@/lib/site';
import type { ApiItem } from '@/lib/types';

/**
 * One species read from the API on the server, in the page's language. The page and its metadata make the same
 * request, which Next.js sends once. Unknown species: 404 page; API unreachable: null.
 */
export async function getSpecies (catalogue: 'poissons' | 'invertebres' | 'plantes', id: string): Promise<ApiItem | null> {
  const { api } = await getI18n();
  const res = await fetch(api(`${BACKEND_URL}/${catalogue}/${encodeURIComponent(id)}`), { next: { revalidate: 3600 } })
    .catch(() => null);
  if (res?.status === 404)
    notFound();
  return res?.ok ? res.json() : null;
}

/**
 * Start of a profile's meta description: « Faux-néon (Paracheirodon simulans, Acestrorhamphidae) », or, for a species with no
 * common name, « Aciotis acuminifolia (Melastomataceae) » instead of the scientific name twice.
 */
export function descriptionHead (p: ApiItem, famille: string, ja = false): string {
  const sansNomCommun = p.nom_commun.trim().toLowerCase() === p.nom_scientifique.trim().toLowerCase();
  const inner = sansNomCommun ? famille : `${p.nom_scientifique}${ja ? '、' : ', '}${famille}`;
  return ja ? `${p.nom_commun}（${inner}）` : `${p.nom_commun} (${inner})`;
}

/** A whole catalogue list read on the server, in the page's language; empty if the API cannot be reached */
export async function getCatalogue (catalogue: 'poissons' | 'invertebres' | 'plantes'): Promise<ApiItem[]> {
  const { api } = await getI18n();
  const res = await fetch(api(`${BACKEND_URL}/${catalogue}`), { next: { revalidate: 3600 } }).catch(() => null);
  return res?.ok ? (await res.json())[catalogue] : [];
}
