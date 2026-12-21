import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { FEATURED_FAMILIES } from '@/lib/families';
import { SANS_PHOTO, fishImage, fishImages, matchesSearch, searchKey } from '@/lib/fish';

const pleco = {
  nom_commun: 'Pléco zèbre',
  nom_scientifique: 'Hypancistrus zebra',
  nom_famille: 'Loricariidae',
  nom_genre: 'Hypancistrus',
  nom_comportement: 'territorial',
};

describe('fishImages', () => {
  it('lists the photos, the main one first', () => {
    expect(fishImages({ images: ['a-1.jpg', 'a-2.jpg'] })).toEqual(['/images/a-1.jpg', '/images/a-2.jpg']);
    expect(fishImage({ images: ['a-1.jpg', 'a-2.jpg'] })).toBe('/images/a-1.jpg');
  });

  it('falls back on the neutral drawing', () => {
    expect(fishImages({ images: [] })).toEqual([SANS_PHOTO]);
    expect(fishImage({ images: null })).toBe(SANS_PHOTO);
    expect(existsSync(`public${SANS_PHOTO}`)).toBe(true);
  });
});

describe('FEATURED_FAMILIES', () => {
  const credits = Object.values(JSON.parse(readFileSync('../backend/data/fish_photos.json', 'utf8'))).flat();

  it.each(FEATURED_FAMILIES)('credits the photo of $nom like its profile', ({ image, credit }) => {
    expect(existsSync(`public${image}`)).toBe(true);
    expect(credits.find((c) => image === `/images/${c.fichier}`)).toMatchObject(credit);
  });
});

describe('searchKey', () => {
  it('drops accents and case', () => {
    expect(searchKey('Néon Épineux')).toBe('neon epineux');
  });
});

describe('matchesSearch', () => {
  it('ignores accents in both directions', () => {
    expect(matchesSearch(pleco, 'pleco')).toBe(true);
    expect(matchesSearch(pleco, 'ZEBRE')).toBe(true);
    expect(matchesSearch({ nom_commun: 'Pleco' }, 'pléco')).toBe(true);
  });

  it('matches inside a name, not only at the start', () => {
    expect(matchesSearch(pleco, 'zebra')).toBe(true);
    expect(matchesSearch(pleco, 'ricariid')).toBe(true);
  });

  it('requires every word, across fields', () => {
    expect(matchesSearch(pleco, 'pleco territorial')).toBe(true);
    expect(matchesSearch(pleco, 'pleco pacifique')).toBe(false);
  });

  it('keeps every fish for an empty search', () => {
    expect(matchesSearch(pleco, '   ')).toBe(true);
  });

  it('treats SQL wildcards as plain text', () => {
    expect(matchesSearch(pleco, '%')).toBe(false);
  });
});
