import { describe, expect, it } from 'vitest';

import { affiches, basculer, chercher, construireArbre, disposer, rangs, vueDeDepart } from '../fish-tree';

const poisson = (id, nom_scientifique, classification, nom_commun = nom_scientifique) =>
  ({ id, nom_commun, nom_scientifique, classification, images: [`${id}.jpg`] });

const POISSONS = [
  poisson(1, 'Paracheirodon axelrodi', 'Characiformes › Acestrorhamphidae', 'Cardinalis'),
  poisson(3, 'Paracheirodon innesi', 'Characiformes › Acestrorhamphidae', 'Néon bleu'),
  poisson(4, 'Hyphessobrycon eques', 'Characiformes › Acestrorhamphidae', 'Tétra serpae'),
  poisson(8, 'Carnegiella strigata', 'Characiformes › Gasteropelecidae', 'Poisson-hachette marbré'),
  poisson(2, 'Pterophyllum scalare', 'Cichliformes › Cichlidae', 'Scalaire'),
  poisson(5, 'Parambassis ranga', 'Ovalentaria › Ambassidae', 'Perche de verre'),
  poisson(6, 'Polypterus senegalus', 'Polypteriformes › Polypteridae', 'Polyptère du Sénégal'),
  poisson(7, 'Carinotetraodon travancoricus', 'Tetraodontiformes › Tetraodontidae', 'Tétraodon nain'),
];

const { racine, noeuds, ordres, familles } = construireArbre(POISSONS);
const noms = (n) => n.enfants.map((e) => e.nom);
const CHARACIFORMES = 'racine/Teleostei/Ostariophysi/Characiformes';
const TETRAS = `${CHARACIFORMES}/Acestrorhamphidae`;

describe('arbre des poissons', () => {
  it('suit le squelette évolutif et retire les groupes sans espèce', () => {
    expect(racine.total).toBe(8);
    expect(noms(racine)).toEqual(['Polypteriformes', 'Teleostei']);
    expect(noms(noeuds.get('racine/Teleostei'))).toEqual(['Ostariophysi', 'Percomorpha']);
    // Les Ambassidae, sans ordre, passent avant les ordres d'Ovalentaria
    expect(noms(noeuds.get('racine/Teleostei/Percomorpha/Ovalentaria'))).toEqual(['Ambassidae', 'Cichliformes']);
  });

  it('range les espèces directement sous leur famille, par nom scientifique', () => {
    expect(noms(noeuds.get(TETRAS))).toEqual(['Hyphessobrycon eques', 'Paracheirodon axelrodi', 'Paracheirodon innesi']);
  });

  it('fond dans son ordre une famille unique au même nom courant', () => {
    // Tetraodontiformes › Tetraodontidae : « Poissons-globes » deux fois, une seule carte
    const globes = noeuds.get('racine/Teleostei/Percomorpha/Eupercaria/Tetraodontiformes');
    expect(globes.famille).toBe('Tetraodontidae');
    expect(globes.enfants.map((e) => e.niveau)).toEqual(['espece']);
    expect(globes.enfants[0].parent).toBe(globes);
    expect(noeuds.get(CHARACIFORMES).famille).toBeUndefined();
  });

  it('donne une photo à chaque ordre et famille : celle de l’accueil, sinon l’espèce la plus ancienne', () => {
    expect(noeuds.get(TETRAS).photo).toBe('/images/paracheirodon-axelrodi-1.jpg');
    expect(noeuds.get('racine/Teleostei/Percomorpha/Ovalentaria/Cichliformes').photo).toBe('/images/mikrogeophagus-ramirezi-1.jpg');
    expect(noeuds.get(`${CHARACIFORMES}/Gasteropelecidae`).photo).toBe('/images/8.jpg');
    expect(noeuds.get(CHARACIFORMES).photo).toBe('/images/1.jpg');
  });

  it('compte les ordres et les familles, même fondues', () => {
    expect([ordres, familles]).toEqual([4, 6]);
  });

  it('prend l’ordre de la fiche, sinon range l’espèce dans « Autres »', () => {
    expect(rangs(POISSONS[0])).toEqual({ ordre: 'Characiformes', famille: 'Acestrorhamphidae' });
    const { racine: r } = construireArbre([{ id: 9, nom_commun: 'X', nom_scientifique: 'Carassius auratus', nom_famille: 'Cyprinidae' }]);
    expect(noms(r)).toEqual(['Autres']);
  });

  it('démarre sur les grands groupes ouverts, ordres repliés', () => {
    const depart = vueDeDepart(racine);
    expect(depart.has('racine/Teleostei/Percomorpha/Ovalentaria')).toBe(true);
    expect(depart.has(CHARACIFORMES)).toBe(false);
  });

  it('n’ouvre qu’une branche à la fois sous les grands groupes, et ouvre seule une suite à enfant unique', () => {
    let ouverts = basculer(noeuds, vueDeDepart(racine), CHARACIFORMES);
    expect(ouverts.has(TETRAS)).toBe(false); // deux familles : aucune ne s'ouvre seule
    ouverts = basculer(noeuds, ouverts, TETRAS);
    ouverts = basculer(noeuds, ouverts, 'racine/Polypteriformes');
    expect(ouverts.has(CHARACIFORMES) || ouverts.has(TETRAS)).toBe(false);
    // Un seul enfant : l'ordre fondu ouvre directement ses espèces
    expect(ouverts.has('racine/Polypteriformes')).toBe(true);
    ouverts = basculer(noeuds, ouverts, 'racine/Polypteriformes');
    expect(ouverts.has('racine/Polypteriformes')).toBe(false);
  });

  it('ouvre les branches des espèces cherchées, sans tenir compte des accents', () => {
    const { trouvees, ouverts } = chercher(racine, 'neon');
    expect([...trouvees]).toEqual(['espece/3']);
    expect(ouverts.has(TETRAS)).toBe(true);
  });

  it('liste les nœuds affichés : la racine et les enfants des nœuds ouverts', () => {
    expect([...affiches(racine, new Set(['racine']))]).toEqual(['racine', 'racine/Polypteriformes', 'racine/Teleostei']);
  });

  describe('disposition', () => {
    const geometrie = {
      etiquette: (n) => n.nom.length * 7, hauteurEtiquette: 50, carte: { largeur: 200, hauteur: 60 },
      tuile: { largeur: 100, hauteur: 120 }, ecartTuiles: 10, ecartLignes: 10, ecartColonnes: 30, largeurDispo: 1000,
      colonnesGalerie: 8, margeGalerie: 12,
    };

    it('centre la racine sur ses enfants et aligne chaque colonne', () => {
      const { places, hauteur } = disposer(racine, new Set(['racine']), geometrie);
      expect(hauteur).toBe(60 + 10 + 50 + 10); // une carte (polyptères) et une étiquette (téléostéens)
      const [r, polypteres, teleostei] = places;
      expect(r.cy).toBe((polypteres.cy + teleostei.cy) / 2);
      expect(polypteres.x).toBe(teleostei.x);
      // L'étiquette finit au bout de sa colonne, la carte commence au début
      expect(teleostei.entree).toBe(teleostei.x + 200);
      expect(polypteres.entree).toBe(polypteres.x);
    });

    const ouverts = new Set([...vueDeDepart(racine), CHARACIFORMES, TETRAS]);

    it('range les espèces d’une famille ouverte en galerie sous sa carte', () => {
      const large = { ...geometrie, largeurDispo: 1600 };
      const tetras = disposer(racine, ouverts, large).places.find((p) => p.noeud.key === TETRAS);
      const { galerie } = tetras;
      expect(galerie.colonnes).toBe(3); // pas plus de colonnes que d'espèces
      expect(galerie.tuiles.map((t) => t.noeud.poisson.id)).toEqual([4, 1, 3]);
      expect(galerie.tuiles[0].x).toBe(tetras.x + 24);
      expect(galerie.y).toBe(tetras.top + 60 + 14);
    });

    it('aligne sur son premier enfant une branche qui a une galerie ouverte', () => {
      const { places } = disposer(racine, ouverts, geometrie);
      const characiformes = places.find((p) => p.noeud.key === CHARACIFORMES);
      expect(characiformes.cy).toBe(places.find((p) => p.noeud.key === TETRAS).cy);
    });

    it('ne laisse aucune carte ni étiquette dans un panneau de galerie', () => {
      const etroit = { ...geometrie, largeurDispo: 700 };
      const { places } = disposer(racine, ouverts, etroit);
      const panneaux = places.filter((p) => p.galerie).map((p) => p.galerie);
      for (const p of places) {
        for (const g of panneaux)
          expect(p.top + p.hauteur <= g.y || p.top >= g.y + g.hauteur).toBe(true);
      }
    });

    it('décale la galerie vers la gauche quand la carte est trop à droite', () => {
      const etroit = { ...geometrie, largeurDispo: 700 };
      const tetras = disposer(racine, ouverts, etroit).places.find((p) => p.noeud.key === TETRAS);
      const { galerie } = tetras;
      expect(galerie.x + galerie.largeur).toBeLessThanOrEqual(700);
      expect(galerie.tuiles[0].x).toBeLessThan(tetras.x + 24);
    });
  });
});
