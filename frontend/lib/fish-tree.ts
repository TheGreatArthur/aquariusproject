/**
 * Arbre des poissons du catalogue : grands groupes évolutifs › ordre › famille › espèces.
 * L'ordre et la famille viennent de la ligne « Classification » des fiches (« Characiformes › Acestrorhamphidae ») ;
 * le squelette évolutif et les noms courants, de lib/taxa.ts.
 *
 * Règles pour afficher moins :
 * - les espèces d'une famille ouverte forment une galerie de photos, triées par nom scientifique (les genres restent
 *   côte à côte, sans nœud à eux) ;
 * - sous les grands groupes, une seule branche est ouverte à la fois (un ordre, une famille) ;
 * - ouvrir une branche qui n'a qu'un enfant ouvre aussi cet enfant, jusqu'aux espèces ;
 * - un ordre d'une seule famille au même nom courant (Cichliformes › Cichlidae, « Cichlidés ») ne fait qu'une carte.
 */

import { FEATURED_FAMILIES } from './families';
import { fishImages, searchKey } from './fish';
import { NOMS, SQUELETTE, type Branche } from './taxa';

export type Niveau = 'racine' | 'clade' | 'ordre' | 'famille' | 'espece';

export interface PoissonArbre {
  id: number
  nom_commun: string
  nom_scientifique: string
  nom_famille?: string | null
  classification?: string | null
  images?: string[]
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
  /** Photo de la carte d'un ordre ou d'une famille */
  photo?: string
}

export const AUTRES = 'Autres';
const parNom = (a: Noeud, b: Noeud) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' });
// Niveaux où une seule branche reste ouverte à la fois
const ACCORDEON = new Set<Niveau>(['ordre', 'famille']);

// Photos choisies pour les familles de l'accueil ; les cichlidés reprennent celle des cichlidés américains (ramirezi)
const PHOTOS_FAMILLES: Record<string, string> = {
  ...Object.fromEntries(FEATURED_FAMILIES.map((f) => [f.nom, f.image])),
  Cichlidae: '/images/mikrogeophagus-ramirezi-1.jpg',
};

/** Ordre (ou grand groupe) et famille d'une espèce : ceux de sa fiche, sinon la famille du catalogue */
export function rangs (p: PoissonArbre) {
  const [ordre, famille] = (p.classification ?? '').split('›').map((s) => s.trim());
  return { ordre: famille ? ordre : AUTRES, famille: famille || p.nom_famille || AUTRES };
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

  const familles = new Map<string, Noeud>();
  for (const p of poissons) {
    const { ordre, famille } = rangs(p);
    let groupe = index.get(ordre);
    if (!groupe || groupe.niveau === 'racine') {
      groupe = index.get(AUTRES) ?? noeud(AUTRES, 'ordre', racine);
      if (!index.has(AUTRES)) {
        index.set(AUTRES, groupe);
        racine.enfants.push(groupe);
      }
    }
    const cle = `${groupe.key}/${famille}`;
    let f = familles.get(cle);
    if (!f) {
      f = noeud(famille, 'famille', groupe);
      familles.set(cle, f);
      // Familles sans ordre (Ambassidae) avant les ordres du groupe, comme dans la classification
      if (groupe.niveau === 'clade')
        groupe.enfants.unshift(f);
      else
        groupe.enfants.push(f);
    }
    f.enfants.push({ ...noeud(p.nom_scientifique, 'espece', f, `espece/${p.id}`), poisson: p });
  }

  // Totaux, tri alphabétique sous les ordres, groupes vides retirés ; photo : celle choisie pour la famille, sinon
  // celle de l'espèce la plus ancienne du catalogue (les premières sont les plus courantes en aquarium)
  const premiere = new Map<Noeud, PoissonArbre>();
  const finir = (n: Noeud): number => {
    if (n.niveau === 'espece')
      return (n.total = 1);
    n.enfants = n.enfants.filter((e) => finir(e) > 0);
    if (n.niveau === 'ordre' || n.niveau === 'famille')
      n.enfants.sort(parNom);
    const candidats = n.enfants.map((e) => e.poisson ?? premiere.get(e)).filter((p): p is PoissonArbre => !!p);
    if (candidats.length)
      premiere.set(n, candidats.reduce((a, b) => (b.id < a.id ? b : a)));
    return (n.total = n.enfants.reduce((s, e) => s + e.total, 0));
  };
  finir(racine);

  // Ordre d'une seule famille au même nom courant : une seule carte, les espèces directement sous l'ordre
  const fondre = (n: Noeud) => {
    const [f] = n.enfants;
    if (n.niveau === 'ordre' && n.enfants.length === 1 && NOMS[n.nom]?.[0] === NOMS[f.nom]?.[0]) {
      n.famille = f.nom;
      n.enfants = f.enfants.map((e) => ({ ...e, parent: n }));
    }
    n.enfants.forEach(fondre);
  };
  fondre(racine);

  const tous = new Map<string, Noeud>();
  const indexer = (n: Noeud) => {
    tous.set(n.key, n);
    if (n.niveau === 'ordre' || n.niveau === 'famille') {
      const p = premiere.get(n);
      n.photo = PHOTOS_FAMILLES[n.famille ?? n.nom] ?? (p && fishImages(p)[0]);
    }
    n.enfants.forEach(indexer);
  };
  indexer(racine);
  const ordres = [...tous.values()].filter((n) => n.niveau === 'ordre').length;
  return { racine, noeuds: tous, ordres, familles: new Set([...familles.values()].map((f) => f.nom)).size };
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

/** Une galerie : les espèces d'une famille ouverte, en tuiles photo dans un panneau sous sa carte */
export interface Galerie {
  x: number
  y: number
  largeur: number
  hauteur: number
  colonnes: number
  tuiles: { noeud: Noeud, x: number, y: number }[]
}

export interface Place {
  noeud: Noeud
  depth: number
  /** Étiquette (racine, grand groupe) ou carte (ordre, famille) */
  forme: 'etiquette' | 'carte'
  x: number
  top: number
  largeur: number
  hauteur: number
  /** Milieu vertical, où arrivent et partent les branches */
  cy: number
  /** Point où arrive la branche du parent, et d'où partent celles des enfants */
  entree: number
  sortie: number
  ouvert: boolean
  parent: Place | null
  galerie?: Galerie
}

export interface Geometrie {
  /** Largeur du texte d'une étiquette (bornée par le composant) */
  etiquette: (n: Noeud) => number
  hauteurEtiquette: number
  carte: { largeur: number, hauteur: number }
  tuile: { largeur: number, hauteur: number }
  ecartTuiles: number
  ecartLignes: number
  ecartColonnes: number
  /** Largeur du cadre : les galeries la remplissent */
  largeurDispo: number
  /** Nombre de colonnes visé pour une galerie (moins si la famille a moins d'espèces) */
  colonnesGalerie: number
  /** Marge intérieure du panneau d'une galerie */
  margeGalerie: number
}

/**
 * Arbre horizontal : une colonne par profondeur ; une ligne par groupe replié ; chaque groupe ouvert centré sur ses
 * enfants ; une famille ouverte occupe sa carte puis la galerie de ses espèces dessous, sur toute la largeur restante.
 */
export function disposer (racine: Noeud, ouverts: Set<string>, g: Geometrie) {
  const estOuvert = (n: Noeud) => n.enfants.length > 0 && ouverts.has(n.key);
  const forme = (n: Noeud) => (n.niveau === 'racine' || n.niveau === 'clade' ? 'etiquette' : 'carte');
  const largeurDe = (n: Noeud) => (forme(n) === 'etiquette' ? g.etiquette(n) : g.carte.largeur);

  // 1. Largeur de chaque colonne : le nœud visible le plus large à cette profondeur
  const colonnes: number[] = [];
  const mesurer = (n: Noeud, d: number) => {
    if (n.niveau === 'espece')
      return;
    colonnes[d] = Math.max(colonnes[d] ?? 0, largeurDe(n));
    if (estOuvert(n))
      n.enfants.forEach((e) => mesurer(e, d + 1));
  };
  mesurer(racine, 0);
  const xs = colonnes.map((_, d) => colonnes.slice(0, d).reduce((s, w) => s + w + g.ecartColonnes, 0));

  // 2. Placement de haut en bas. Lignes (cartes et étiquettes) et panneaux de galerie sont notés dans l'ordre :
  // ceux d'un sous-arbre forment une suite continue
  const places: Place[] = [];
  const lignes: number[] = [];
  const panneaux: [number, number][] = [];
  let y = 0;
  let largeur = 0;
  const placer = (n: Noeud, depth: number, parent: Place | null): Place => {
    const f = forme(n);
    const ouvert = estOuvert(n);
    const hauteur = f === 'etiquette' ? g.hauteurEtiquette : g.carte.hauteur;
    // Étiquette alignée à droite de sa colonne (son point au bout) ; carte au début de la colonne
    const w = f === 'etiquette' ? colonnes[depth] : g.carte.largeur;
    const sortie = xs[depth] + w;
    const p: Place = { noeud: n, depth, forme: f, x: xs[depth], top: 0, largeur: w, hauteur, cy: 0,
      entree: f === 'etiquette' ? sortie : xs[depth], sortie, ouvert, parent };
    places.push(p);
    largeur = Math.max(largeur, sortie);

    const especes = ouvert && n.enfants.every((e) => e.niveau === 'espece');
    if (ouvert && !especes) {
      const [debutLignes, debutPanneaux] = [lignes.length, panneaux.length];
      const enfants = n.enfants.map((e) => placer(e, depth + 1, p));
      // Centré sur ses enfants ; si une galerie est ouverte dessous (son panneau peut s'étendre vers la gauche), aligné
      // sur la ligne de son premier enfant, pour ne jamais passer sous le panneau
      p.cy = panneaux.length > debutPanneaux ? lignes[debutLignes] : (enfants[0].cy + enfants[enfants.length - 1].cy) / 2;
      p.top = p.cy - hauteur / 2;
      return p;
    }
    p.top = y;
    p.cy = y + hauteur / 2;
    lignes.push(p.cy);
    y += hauteur + g.ecartLignes;
    if (especes) {
      // Panneau sous la carte ; décalé vers la gauche quand la carte est trop à droite pour le nombre de colonnes visé
      const pas = g.tuile.largeur + g.ecartTuiles;
      const m = g.margeGalerie;
      const colonnes = Math.max(1, Math.min(n.enfants.length, g.colonnesGalerie, Math.floor((g.largeurDispo - 2 * m + g.ecartTuiles) / pas)));
      const largeurTuiles = colonnes * pas - g.ecartTuiles;
      const gx = Math.max(m, Math.min(xs[depth] + 24, g.largeurDispo - m - largeurTuiles));
      const gy = p.top + hauteur + 14 + m;
      const rangees = Math.ceil(n.enfants.length / colonnes);
      const hauteurTuiles = rangees * (g.tuile.hauteur + g.ecartTuiles) - g.ecartTuiles;
      p.galerie = {
        x: gx - m, y: gy - m, largeur: largeurTuiles + 2 * m, hauteur: hauteurTuiles + 2 * m, colonnes,
        tuiles: n.enfants.map((e, i) => ({
          noeud: e, x: gx + (i % colonnes) * pas, y: gy + Math.floor(i / colonnes) * (g.tuile.hauteur + g.ecartTuiles),
        })),
      };
      panneaux.push([gy - m, gy + hauteurTuiles + m]);
      y = gy + hauteurTuiles + m + g.ecartLignes;
      largeur = Math.max(largeur, gx + largeurTuiles + m);
    }
    return p;
  };
  placer(racine, 0, null);
  return { places, hauteur: y, largeur };
}
