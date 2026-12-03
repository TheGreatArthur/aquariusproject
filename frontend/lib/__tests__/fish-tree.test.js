import { describe, expect, it } from 'vitest';

import { chercher, clesInternes, construireArbre, disposer, rangs } from '../fish-tree';

const POISSONS = [
  { id: 1, nom_commun: 'Cardinalis', nom_scientifique: 'Paracheirodon axelrodi', nom_genre: 'Paracheirodon',
    nom_famille: 'Acestrorhamphidae', classification: 'Characiformes › Acestrorhamphidae' },
  { id: 3, nom_commun: 'Néon bleu', nom_scientifique: 'Paracheirodon innesi', nom_genre: 'Paracheirodon',
    nom_famille: 'Acestrorhamphidae', classification: 'Characiformes › Acestrorhamphidae' },
  { id: 2, nom_commun: 'Scalaire', nom_scientifique: 'Pterophyllum scalare', nom_genre: 'Pterophyllum',
    nom_famille: 'Cichlidae américain', classification: 'Cichliformes › Cichlidae' },
  { id: 9, nom_commun: 'Poisson rouge', nom_scientifique: 'Carassius auratus', nom_genre: 'Carassius',
    nom_famille: 'Cyprinidae', classification: null },
];

describe('arbre des poissons', () => {
  const arbre = construireArbre(POISSONS, 'Poissons');

  it('range chaque espèce sous son ordre, sa famille et son genre', () => {
    expect(arbre.total).toBe(4);
    expect(arbre.enfants.map((o) => o.nom)).toEqual(['—', 'Characiformes', 'Cichliformes']);
    const characiformes = arbre.enfants[1];
    expect(characiformes.enfants[0].nom).toBe('Acestrorhamphidae');
    expect(characiformes.enfants[0].enfants[0].enfants.map((e) => e.poisson.id)).toEqual([1, 3]);
  });

  it('prend la famille de la fiche, et celle du catalogue sans fiche', () => {
    // Les deux groupes « Cichlidae américain / africain » du catalogue forment une seule famille Cichlidae
    expect(rangs(POISSONS[2])).toEqual({ ordre: 'Cichliformes', famille: 'Cichlidae', genre: 'Pterophyllum' });
    expect(rangs(POISSONS[3])).toEqual({ ordre: '—', famille: 'Cyprinidae', genre: 'Carassius' });
  });

  it('ouvre les branches des espèces cherchées, sans tenir compte des accents', () => {
    const { trouvees, ouverts } = chercher(arbre, 'neon');
    expect([...trouvees]).toEqual(['espece/3']);
    expect([...ouverts]).toEqual(['racine', 'racine/Characiformes', 'racine/Characiformes/Acestrorhamphidae',
      'racine/Characiformes/Acestrorhamphidae/Paracheirodon']);
  });

  it('donne une ligne par feuille visible et centre chaque groupe ouvert sur ses enfants', () => {
    const { places, hauteur } = disposer(arbre, new Set(['racine']), [0, 10, 20, 30, 40], 20);
    expect(hauteur).toBe(60); // trois ordres repliés
    expect(places[0].y).toBe(30); // racine au milieu
    const tout = disposer(arbre, new Set(clesInternes(arbre)), [0, 10, 20, 30, 40], 20);
    expect(tout.hauteur).toBe(80); // quatre espèces
    expect(tout.places.filter((p) => p.noeud.poisson).map((p) => p.x)).toEqual([40, 40, 40, 40]);
  });
});
