/**
 * Arbre des poissons du catalogue : grands groupes évolutifs › ordre › famille › (genre) › espèce.
 * L'ordre et la famille viennent de la ligne « Classification » des fiches (« Characiformes › Acestrorhamphidae ») ;
 * le squelette évolutif et les noms courants, de lib/taxa.ts.
 *
 * Règles pour afficher moins :
 * - un genre n'a son propre nœud que s'il regroupe au moins deux espèces dans une famille qui a plusieurs genres ;
 *   sinon ses espèces se rangent directement sous la famille (le nom scientifique dit déjà le genre) ;
 * - sous les grands groupes, une seule branche est ouverte à la fois (ordre, famille, genre) ;
 * - ouvrir une branche qui n'a qu'un enfant ouvre aussi cet enfant, jusqu'aux espèces ;
 * - un ordre d'une seule famille au même nom courant (Cichliformes › Cichlidae, « Cichlidés ») ne fait qu'une ligne.
 */

import { searchKey } from './fish';
import { NOMS, SQUELETTE, type Branche } from './taxa';

export type Niveau = 'racine' | 'clade' | 'ordre' | 'famille' | 'genre' | 'espece';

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
  parent: Noeud | null
  poisson?: PoissonArbre
  /** Famille unique fondue dans son ordre (même nom courant) */
  famille?: string
}

export const AUTRES = 'Autres';
const parNom = (a: Noeud, b: Noeud) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });
// Niveaux où une seule branche reste ouverte à la fois
const ACCORDEON = new Set<Niveau>(['ordre', 'famille', 'genre']);

/** Ordre (ou grand groupe) et famille d'une espèce : ceux de sa fiche, sinon la famille du catalogue */
export function rangs (p: PoissonArbre) {
  const [ordre, famille] = (p.classification ?? '').split('›').map((s) => s.trim());
  return {
    ordre: famille ? ordre : AUTRES,
    famille: famille || p.nom_famille || AUTRES,
    genre: p.nom_genre || p.nom_scientifique.split(' ')[0],
  };
}

const noeud = (nom: string, niveau: Niveau, parent: Noeud | null, key = `${parent?.key ?? ''}/${nom}`): Noeud =>
  ({ key, nom, niveau, total: 0, enfants: [], parent });

/** Construit l'arbre : squelette évolutif, puis familles et espèces, sans les groupes vides */
export function construireArbre (poissons: PoissonArbre[]) {
  const index = new Map<string, Noeud>();
  const squelette = (b: Branche, parent: Noeud | null): Noeud => {
    const n = noeud(b.nom, b.rang, parent, parent ? undefined : 'racine');
    index.set(b.nom, n);
    n.enfants = (b.enfants ?? []).map((e) => squelette(e, n));
    return n;
  };
  const racine = squelette(SQUELETTE, null);

  // Espèces groupées par famille, puis par genre
  const familles = new Map<Noeud, Map<string, PoissonArbre[]>>();
  const familleDe = new Map<string, Noeud>();
  for (const p of poissons) {
    const { ordre, famille, genre } = rangs(p);
    let groupe = index.get(ordre);
    if (!groupe || groupe.niveau === 'racine') {
      groupe = index.get(AUTRES) ?? noeud(AUTRES, 'ordre', racine);
      if (!index.has(AUTRES)) {
        index.set(AUTRES, groupe);
        racine.enfants.push(groupe);
      }
    }
    const cle = `${groupe.key}/${famille}`;
    let f = familleDe.get(cle);
    if (!f) {
      f = noeud(famille, 'famille', groupe);
      familleDe.set(cle, f);
      familles.set(f, new Map());
      // Familles sans ordre (Ambassidae) avant les ordres du groupe, comme dans la classification
      if (groupe.niveau === 'clade')
        groupe.enfants.unshift(f);
      else
        groupe.enfants.push(f);
    }
    const genres = familles.get(f)!;
    genres.set(genre, [...(genres.get(genre) ?? []), p]);
  }

  for (const [f, genres] of familles) {
    for (const [genre, especes] of genres) {
      const parent = genres.size > 1 && especes.length > 1 ? noeud(genre, 'genre', f) : f;
      if (parent !== f)
        f.enfants.push(parent);
      for (const p of especes)
        parent.enfants.push({ ...noeud(p.nom_scientifique, 'espece', parent, `espece/${p.id}`), poisson: p });
    }
  }

  // Totaux, tri alphabétique sous les ordres, groupes vides retirés
  const finir = (n: Noeud): number => {
    if (n.niveau === 'espece')
      return (n.total = 1);
    n.enfants = n.enfants.filter((e) => finir(e) > 0);
    if (n.niveau === 'ordre' || n.niveau === 'famille' || n.niveau === 'genre')
      n.enfants.sort(parNom);
    return (n.total = n.enfants.reduce((s, e) => s + e.total, 0));
  };
  finir(racine);

  // Ordre d'une seule famille au même nom courant : une seule ligne, les espèces directement sous l'ordre
  const nbFamilles = new Set([...familleDe.values()].map((f) => f.nom)).size;
  const fondre = (n: Noeud) => {
    const [f] = n.enfants;
    if (n.niveau === 'ordre' && n.enfants.length === 1 && NOMS[n.nom]?.[0] === NOMS[f.nom]?.[0]) {
      n.famille = f.nom;
      n.enfants = f.enfants.map((e) => ({ ...e, parent: n }));
      n.enfants.forEach((e) => e.enfants.forEach((s) => { s.parent = e; }));
    }
    n.enfants.forEach(fondre);
  };
  fondre(racine);

  const tous = new Map<string, Noeud>();
  const indexer = (n: Noeud) => { tous.set(n.key, n); n.enfants.forEach(indexer); };
  indexer(racine);
  const ordres = [...tous.values()].filter((n) => n.niveau === 'ordre').length;
  return { racine, noeuds: tous, ordres, familles: nbFamilles };
}

/** Clés des ancêtres d'un nœud, du parent à la racine */
export const ancetres = (n: Noeud) => {
  const out: string[] = [];
  for (let p = n.parent; p; p = p.parent)
    out.push(p.key);
  return out;
};

/** Vue de départ : la racine et les grands groupes ouverts, c'est-à-dire les ordres visibles et repliés */
export function vueDeDepart (racine: Noeud) {
  const out = new Set<string>();
  const visiter = (n: Noeud) => {
    if (n.niveau === 'racine' || n.niveau === 'clade') {
      out.add(n.key);
      n.enfants.forEach(visiter);
    }
  };
  visiter(racine);
  return out;
}

/**
 * Ouvre ou referme un nœud. Ouvrir une branche sous les grands groupes referme les autres branches de même niveau
 * ou plus profondes (une seule ouverte à la fois), et ouvre d'elle-même la suite tant qu'il n'y a qu'un enfant.
 */
export function basculer (noeuds: Map<string, Noeud>, ouverts: Set<string>, key: string) {
  const n = noeuds.get(key);
  if (!n || !n.enfants.length)
    return ouverts;
  const suivant = new Set(ouverts);
  if (ouverts.has(key)) {
    const fermer = (m: Noeud) => { suivant.delete(m.key); m.enfants.forEach(fermer); };
    fermer(n);
    return suivant;
  }
  if (ACCORDEON.has(n.niveau)) {
    const chemin = new Set(ancetres(n));
    for (const k of ouverts) {
      const m = noeuds.get(k);
      if (m && ACCORDEON.has(m.niveau) && !chemin.has(k))
        suivant.delete(k);
    }
  }
  for (let m: Noeud | undefined = n; m && m.enfants.length; m = m.enfants.length === 1 ? m.enfants[0] : undefined)
    suivant.add(m.key);
  return suivant;
}

/** Clés des nœuds affichés : ceux dont tous les ancêtres sont ouverts */
export function affiches (racine: Noeud, ouverts: Set<string>) {
  const out = new Set<string>();
  const visiter = (n: Noeud) => {
    out.add(n.key);
    if (ouverts.has(n.key))
      n.enfants.forEach(visiter);
  };
  visiter(racine);
  return out;
}

/** Espèces dont le nom commun ou scientifique contient le texte cherché (sans accents), et les nœuds à ouvrir pour les voir */
export function chercher (racine: Noeud, texte: string) {
  const mots = searchKey(texte).split(/\s+/).filter(Boolean);
  const trouvees = new Set<string>();
  const ouverts = new Set<string>();
  const visiter = (n: Noeud) => {
    if (n.poisson) {
      const cle = searchKey(`${n.poisson.nom_commun} ${n.poisson.nom_scientifique}`);
      if (mots.every((m) => cle.includes(m))) {
        trouvees.add(n.key);
        ancetres(n).forEach((k) => ouverts.add(k));
      }
      return;
    }
    n.enfants.forEach(visiter);
  };
  if (mots.length)
    visiter(racine);
  return { trouvees, ouverts };
}

export interface Place {
  noeud: Noeud
  x: number
  y: number
  depth: number
  ouvert: boolean
  parent: Place | null
}

export interface Mesures {
  /** Largeur du nom d'un groupe (nom courant et nom scientifique, sur deux lignes) */
  groupe: (n: Noeud) => number
  /** Largeur de la ligne d'une espèce (nom courant et nom scientifique) */
  espece: (n: Noeud) => number
  hauteurGroupe: number
  hauteurEspece: number
  ecart: number
}

/**
 * Cladogramme horizontal : une ligne par feuille visible (espèce ou groupe replié), chaque groupe ouvert centré sur ses
 * enfants ; une colonne par profondeur, aussi large que le plus long nom visible à cette profondeur.
 */
export function disposer (racine: Noeud, ouverts: Set<string>, m: Mesures) {
  const places: Place[] = [];
  let y = 0;
  const placer = (n: Noeud, depth: number, parent: Place | null): Place => {
    const ouvert = n.enfants.length > 0 && ouverts.has(n.key);
    const p: Place = { noeud: n, x: 0, y: 0, depth, ouvert, parent };
    places.push(p);
    if (ouvert) {
      const enfants = n.enfants.map((e) => placer(e, depth + 1, p));
      p.y = (enfants[0].y + enfants[enfants.length - 1].y) / 2;
    } else {
      const h = n.niveau === 'espece' ? m.hauteurEspece : m.hauteurGroupe;
      p.y = y + h / 2;
      y += h;
    }
    return p;
  };
  placer(racine, 0, null);

  // Largeur de chaque colonne : le nom de groupe le plus long qui s'y écrit (sur la branche, à gauche du nœud)
  const largeurs: number[] = [];
  for (const p of places) {
    const w = p.noeud.niveau === 'espece' ? 0 : m.groupe(p.noeud);
    largeurs[p.depth] = Math.max(largeurs[p.depth] ?? 0, w);
  }
  const xs: number[] = [];
  largeurs.forEach((w, d) => { xs[d] = (d ? xs[d - 1] : 0) + Math.max(w, 24) + m.ecart; });
  let largeur = 0;
  for (const p of places) {
    p.x = xs[p.depth];
    const droite = p.noeud.niveau === 'espece' ? m.espece(p.noeud) : 64; // nombre d'espèces d'un groupe replié
    largeur = Math.max(largeur, p.x + droite);
  }
  return { places, hauteur: y, largeur };
}
