/**
 * Arbre des poissons du catalogue : ordre › famille › genre › espèce, d'après la ligne « Classification » des fiches
 * (« Characiformes › Acestrorhamphidae »). C'est un classement taxinomique (FishBase, Catalog of Fishes) : il regroupe
 * les espèces apparentées, sans dater ni ordonner l'apparition des lignées.
 */

import { searchKey } from './fish';

export type Niveau = 'racine' | 'ordre' | 'famille' | 'genre' | 'espece';

export interface PoissonArbre {
  id: number
  nom_commun: string
  nom_scientifique: string
  nom_famille?: string | null
  nom_genre?: string | null
  classification?: string | null
  images?: string[] | null
}

export interface Noeud {
  key: string
  nom: string
  niveau: Niveau
  total: number
  enfants: Noeud[]
  poisson?: PoissonArbre
}

const ORDRE_INCONNU = '—';
const parNom = (a: Noeud, b: Noeud) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });

/** Ordre et famille d'une espèce : ceux de sa fiche, sinon la famille du catalogue */
export function rangs (p: PoissonArbre) {
  const [ordre, famille] = (p.classification ?? '').split('›').map((s) => s.trim());
  return {
    ordre: famille ? ordre : ORDRE_INCONNU,
    famille: famille || p.nom_famille || ORDRE_INCONNU,
    genre: p.nom_genre || p.nom_scientifique.split(' ')[0],
  };
}

/** Construit l'arbre complet, trié par ordre alphabétique à chaque niveau */
export function construireArbre (poissons: PoissonArbre[], racine: string): Noeud {
  const root: Noeud = { key: 'racine', nom: racine, niveau: 'racine', total: 0, enfants: [] };
  const index = new Map<string, Noeud>();
  const sous = (parent: Noeud, niveau: Niveau, nom: string) => {
    const key = `${parent.key}/${nom}`;
    let n = index.get(key);
    if (!n) {
      n = { key, nom, niveau, total: 0, enfants: [] };
      index.set(key, n);
      parent.enfants.push(n);
    }
    return n;
  };
  for (const p of poissons) {
    const { ordre, famille, genre } = rangs(p);
    const chemin = [root, sous(root, 'ordre', ordre)];
    chemin.push(sous(chemin[1], 'famille', famille));
    chemin.push(sous(chemin[2], 'genre', genre));
    chemin[3].enfants.push({ key: `espece/${p.id}`, nom: p.nom_scientifique, niveau: 'espece', total: 1, enfants: [], poisson: p });
    for (const n of chemin)
      n.total++;
  }
  const trier = (n: Noeud) => {
    n.enfants.sort(parNom);
    n.enfants.forEach(trier);
  };
  trier(root);
  return root;
}

/** Clés de tous les nœuds qui ont des enfants (pour tout déplier) */
export function clesInternes (n: Noeud, out: string[] = []): string[] {
  if (n.enfants.length) {
    out.push(n.key);
    n.enfants.forEach((e) => clesInternes(e, out));
  }
  return out;
}

/** Espèces dont le nom commun ou scientifique contient le texte cherché (sans accents), et les nœuds à ouvrir pour les voir */
export function chercher (root: Noeud, texte: string) {
  const mots = searchKey(texte).split(/\s+/).filter(Boolean);
  const trouvees = new Set<string>();
  const ouverts = new Set<string>();
  const visiter = (n: Noeud, chemin: string[]) => {
    if (n.poisson) {
      const cle = searchKey(`${n.poisson.nom_commun} ${n.poisson.nom_scientifique}`);
      if (mots.every((m) => cle.includes(m))) {
        trouvees.add(n.key);
        chemin.forEach((k) => ouverts.add(k));
      }
      return;
    }
    n.enfants.forEach((e) => visiter(e, [...chemin, n.key]));
  };
  if (mots.length)
    visiter(root, []);
  return { trouvees, ouverts };
}

export interface Place {
  noeud: Noeud
  x: number
  y: number
  depth: number
  parent: Place | null
  ouvert: boolean
}

/**
 * Position de chaque nœud visible : une ligne par feuille visible (espèce ou groupe replié), chaque groupe ouvert
 * centré sur ses enfants, une colonne par niveau
 */
export function disposer (root: Noeud, ouverts: Set<string>, colonnes: number[], ligne: number) {
  const places: Place[] = [];
  let rangee = 0;
  const placer = (n: Noeud, depth: number, parent: Place | null): Place => {
    const ouvert = n.enfants.length > 0 && ouverts.has(n.key);
    const p: Place = { noeud: n, x: colonnes[depth], y: 0, depth, parent, ouvert };
    places.push(p);
    if (ouvert) {
      const enfants = n.enfants.map((e) => placer(e, depth + 1, p));
      p.y = (enfants[0].y + enfants[enfants.length - 1].y) / 2;
    } else {
      p.y = rangee * ligne + ligne / 2;
      rangee++;
    }
    return p;
  };
  placer(root, 0, null);
  return { places, hauteur: rangee * ligne };
}
