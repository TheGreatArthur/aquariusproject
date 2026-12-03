import { describe, expect, it } from 'vitest';

import { affiches, basculer, chercher, construireArbre, disposer, rangs, vueDeDepart } from '../fish-tree';

const poisson = (id, nom_scientifique, classification, nom_commun = nom_scientifique) =>
  ({ id, nom_commun, nom_scientifique, nom_genre: nom_scientifique.split(' ')[0], classification });

const POISSONS = [
  poisson(1, 'Paracheirodon axelrodi', 'Characiformes › Acestrorhamphidae', 'Cardinalis'),
  poisson(3, 'Paracheirodon innesi', 'Characiformes › Acestrorhamphidae', 'Néon bleu'),
  poisson(4, 'Hyphessobrycon eques', 'Characiformes › Acestrorhamphidae', 'Tétra serpae'),
  poisson(2, 'Pterophyllum scalare', 'Cichliformes › Cichlidae', 'Scalaire'),
  poisson(5, 'Parambassis ranga', 'Ovalentaria › Ambassidae', 'Perche de verre'),
  poisson(6, 'Polypterus senegalus', 'Polypteriformes › Polypteridae', 'Polyptère du Sénégal'),
  poisson(7, 'Carinotetraodon travancoricus', 'Tetraodontiformes › Tetraodontidae', 'Tétraodon nain'),
];

const { racine, noeuds } = construireArbre(POISSONS);
const noms = (n) => n.enfants.map((e) => e.nom);

describe('arbre des poissons', () => {
  it('suit le squelette évolutif et retire les groupes sans espèce', () => {
    expect(racine.total).toBe(7);
    expect(noms(racine)).toEqual(['Polypteriformes', 'Teleostei']);
    expect(noms(noeuds.get('racine/Teleostei'))).toEqual(['Ostariophysi', 'Percomorpha']);
    // Les Ambassidae, sans ordre, passent avant les ordres d'Ovalentaria
    expect(noms(noeuds.get('racine/Teleostei/Percomorpha/Ovalentaria'))).toEqual(['Ambassidae', 'Cichliformes']);
  });

  it('ne crée un nœud de genre que pour un genre de plusieurs espèces dans une famille de plusieurs genres', () => {
    const tetras = noeuds.get('racine/Teleostei/Ostariophysi/Characiformes/Acestrorhamphidae');
    expect(noms(tetras)).toEqual(['Hyphessobrycon eques', 'Paracheirodon']);
    expect(tetras.enfants[1].niveau).toBe('genre');
    // Famille d'un seul genre : les espèces directement sous la famille
    expect(noeuds.get('racine/Teleostei/Ostariophysi/Characiformes/Acestrorhamphidae/Paracheirodon').enfants[0].niveau).toBe('espece');
  });

  it('fond dans son ordre une famille unique au même nom courant', () => {
    // Tetraodontiformes › Tetraodontidae : « Poissons-globes » deux fois, une seule ligne
    const globes = noeuds.get('racine/Teleostei/Percomorpha/Eupercaria/Tetraodontiformes');
    expect(globes.famille).toBe('Tetraodontidae');
    expect(globes.enfants.map((e) => e.niveau)).toEqual(['espece']);
    expect(globes.enfants[0].parent).toBe(globes);
    // Characiformes › Acestrorhamphidae : noms différents, deux lignes
    expect(noeuds.get('racine/Teleostei/Ostariophysi/Characiformes').famille).toBeUndefined();
  });

  it('compte les ordres et les familles, même fondues', () => {
    const arbre = construireArbre(POISSONS);
    expect([arbre.ordres, arbre.familles]).toEqual([4, 5]);
  });

  it('prend l’ordre de la fiche, sinon range l’espèce dans « Autres »', () => {
    expect(rangs(POISSONS[0])).toEqual({ ordre: 'Characiformes', famille: 'Acestrorhamphidae', genre: 'Paracheirodon' });
    const { racine: r } = construireArbre([{ id: 9, nom_commun: 'X', nom_scientifique: 'Carassius auratus', nom_famille: 'Cyprinidae' }]);
    expect(noms(r)).toEqual(['Autres']);
  });

  it('démarre sur les grands groupes ouverts, ordres repliés', () => {
    const depart = vueDeDepart(racine);
    expect(depart.has('racine/Teleostei/Percomorpha/Ovalentaria')).toBe(true);
    expect(depart.has('racine/Teleostei/Ostariophysi/Characiformes')).toBe(false);
  });

  it('n’ouvre qu’une branche à la fois sous les grands groupes, et ouvre seule une suite à enfant unique', () => {
    const characiformes = 'racine/Teleostei/Ostariophysi/Characiformes';
    let ouverts = basculer(noeuds, vueDeDepart(racine), characiformes);
    // Un seul enfant (Acestrorhamphidae) : il s'ouvre aussi
    expect(ouverts.has(`${characiformes}/Acestrorhamphidae`)).toBe(true);
    ouverts = basculer(noeuds, ouverts, 'racine/Teleostei/Percomorpha/Eupercaria/Tetraodontiformes');
    expect(ouverts.has(characiformes)).toBe(false);
    expect(ouverts.has(`${characiformes}/Acestrorhamphidae`)).toBe(false);
    // Refermer un nœud referme aussi sa descendance
    ouverts = basculer(noeuds, ouverts, characiformes);
    ouverts = basculer(noeuds, ouverts, characiformes);
    expect([...ouverts].some((k) => k.startsWith(characiformes))).toBe(false);
  });

  it('ouvre les branches des espèces cherchées, sans tenir compte des accents', () => {
    const { trouvees, ouverts } = chercher(racine, 'neon');
    expect([...trouvees]).toEqual(['espece/3']);
    expect(ouverts.has('racine/Teleostei/Ostariophysi/Characiformes/Acestrorhamphidae/Paracheirodon')).toBe(true);
  });

  it('donne une ligne par feuille visible et une colonne par profondeur, à la largeur du plus long nom', () => {
    const mesures = { groupe: (n) => n.nom.length * 7, espece: () => 200, hauteurGroupe: 40, hauteurEspece: 20, ecart: 30 };
    const { places, hauteur } = disposer(racine, new Set(['racine']), mesures);
    expect(hauteur).toBe(80); // deux groupes repliés
    expect(places[0].y).toBe(40); // racine centrée
    const teleostei = places.find((p) => p.noeud.nom === 'Teleostei');
    expect(teleostei.x).toBe(places[0].x + 'Polypteriformes'.length * 7 + 30);
  });

  it('liste les nœuds affichés : la racine et les enfants des nœuds ouverts', () => {
    expect([...affiches(racine, new Set(['racine']))]).toEqual(['racine', 'racine/Polypteriformes', 'racine/Teleostei']);
  });
});
