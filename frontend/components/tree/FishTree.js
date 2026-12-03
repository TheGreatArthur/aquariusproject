'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';
import clsx from 'clsx';
import { ChevronRight, Search } from 'lucide-react';

import { useI18n } from '@/components/I18nProvider';
import { fishImages } from '@/lib/fish';
import { affiches, basculer, chercher, construireArbre, disposer, vueDeDepart } from '@/lib/fish-tree';
import { NOMS } from '@/lib/taxa';

// Cladogramme (ordinateur) : hauteur d'une ligne de groupe (deux lignes de texte) et d'une ligne d'espèce
const H_GROUPE = 48;
const H_ESPECE = 30;
const ECART = 32;
const MARGE = 12;

// Taille du nom courant selon le niveau : la hiérarchie se lit à la taille du texte, pas à la couleur
const TAILLE = { racine: 15, clade: 13, ordre: 15, famille: 14, genre: 13 };
const GRAS = { racine: 600, clade: 500, ordre: 600, famille: 500, genre: 400 };

/**
 * Arbre des poissons du catalogue, du plus ancien groupe au plus récent. On part des grands groupes et des ordres
 * repliés ; un clic ouvre une branche (une seule à la fois sous les grands groupes) sans déplacer le nœud cliqué.
 * Ordinateur : cladogramme horizontal. Téléphone : liste en accordéon, une ligne par groupe.
 */
export default function FishTree () {
  const { t, href, api } = useI18n();
  const { data, error } = useSWR(api('/api/poissons'));
  const arbre = useMemo(() => data && construireArbre(data.poissons), [data]);
  const depart = useMemo(() => (arbre ? vueDeDepart(arbre.racine) : new Set()), [arbre]);

  const [ouverts, setOuverts] = useState(null);
  const [texte, setTexte] = useState('');
  const nom = useCallback((n) => (NOMS[n.nom] ? t(...NOMS[n.nom]) : n.nom), [t]);
  const recherche = useMemo(() => arbre && chercher(arbre.racine, texte.trim().length >= 2 ? texte : ''), [arbre, texte]);
  const enRecherche = recherche?.trouvees.size > 0;
  const visibles = useMemo(
    () => (enRecherche ? new Set([...depart, ...recherche.ouverts]) : (ouverts ?? depart)), [enRecherche, depart, recherche, ouverts]);

  // Le nœud cliqué garde sa place à l'écran : on mesure sa position avant, on corrige le défilement après
  const ancre = useRef(null);
  useLayoutEffect(() => {
    if (!ancre.current)
      return;
    const el = elementVisible(ancre.current.key);
    if (el)
      window.scrollBy(0, el.getBoundingClientRect().top - ancre.current.top);
    ancre.current = null;
  }, [visibles]);

  // Les nœuds qui apparaissent arrivent en fondu (sauf si l'utilisateur limite les animations) : comparés aux nœuds
  // affichés avant la dernière ouverture, et gardés jusqu'à la suivante (un survol ne relance ni ne coupe le fondu)
  const [suivi, setSuivi] = useState({ visibles: null, affiches: null, nouveaux: new Set() });
  if (arbre && suivi.visibles !== visibles) {
    const courant = affiches(arbre.racine, visibles);
    setSuivi({ visibles, affiches: courant, nouveaux: suivi.affiches ? new Set([...courant].filter((k) => !suivi.affiches.has(k))) : new Set() });
  }

  if (error)
    return <p className="card p-8 text-center text-danger">{t('L’arbre n’a pas pu être chargé.', 'The tree could not be loaded.', 'ツリーを読み込めませんでした。')}</p>;
  if (!arbre)
    return <div className="card h-[32rem] animate-pulse bg-surface-elevated/60"/>;

  const ouvrir = (key) => {
    const el = elementVisible(key);
    ancre.current = el && { key, top: el.getBoundingClientRect().top };
    setTexte('');
    setOuverts(basculer(arbre.noeuds, visibles, key));
  };
  const nouveau = (key) => suivi.nouveaux.has(key);
  const props = { visibles, ouvrir, nom, href, t, nouveau, trouvees: recherche.trouvees };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block sm:w-80">
          <span className="sr-only">{t('Chercher une espèce', 'Find a species', '種を探す')}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"/>
          <input type="search" className="input !rounded-full !pl-11" value={texte} onChange={(e) => setTexte(e.target.value)}
                 placeholder={t('Néon, Corydoras, Betta…', 'Neon, Corydoras, Betta…', 'ネオン、コリドラス…')}/>
        </label>
        <button type="button" className="chip self-start sm:self-auto" onClick={() => { setTexte(''); setOuverts(null); }}>
          {t('Vue de départ', 'Reset view', '最初の表示')}
        </button>
        <p className="text-sm text-muted sm:ml-auto" aria-live="polite">
          {texte.trim().length >= 2
            ? t(`${recherche.trouvees.size} espèce(s) trouvée(s)`, `${recherche.trouvees.size} species found`, `${recherche.trouvees.size}種が見つかりました`)
            : t(`${arbre.racine.total} espèces · ${arbre.ordres} ordres · ${arbre.familles} familles`,
              `${arbre.racine.total} species · ${arbre.ordres} orders · ${arbre.familles} families`,
              `${arbre.racine.total}種・${arbre.ordres}目・${arbre.familles}科`)}
        </p>
      </div>

      {/* Cladogramme à partir de 1024 px ; en dessous, la liste se lit mieux qu'un arbre réduit */}
      <div className="mt-6 hidden lg:block"><Cladogramme racine={arbre.racine} {...props}/></div>
      <div className="mt-6 lg:hidden"><Liste racine={arbre.racine} {...props}/></div>

      <p className="mt-4 max-w-3xl text-sm text-muted">
        {t('Les grands groupes suivent la classification évolutive des poissons osseux (Betancur-R. et al. 2017) : des polyptères, '
          + 'la lignée la plus ancienne, aux percomorphes. Ordres et familles selon FishBase et le Catalog of Fishes.',
        'The main groups follow the evolutionary classification of bony fishes (Betancur-R. et al. 2017): from bichirs, '
          + 'the oldest lineage, to percomorphs. Orders and families follow FishBase and the Catalog of Fishes.',
        '大きな分類群は硬骨魚類の系統分類（Betancur-R. ほか 2017）に従い、最も古い系統のポリプテルスからスズキ系まで並べています。'
          + '目と科は FishBase と Catalog of Fishes に基づきます。')}
      </p>
    </div>
  );
}

/** Élément affiché (ordinateur ou téléphone) d'un nœud */
/** Nom scientifique affiché sous le nom courant (« Cichliformes › Cichlidae » pour une famille fondue dans son ordre) */
const scientifique = (n) => (n.famille ? `${n.nom} › ${n.famille}` : n.nom);

function elementVisible (key) {
  return [...document.querySelectorAll(`[data-key="${CSS.escape(key)}"]`)].find((el) => el.getClientRects().length);
}

/** Mesure du texte avec la police de la page (canvas), pour régler la largeur des colonnes */
function useMesures (nom) {
  return useMemo(() => {
    const ctx = document.createElement('canvas').getContext('2d');
    const famille = getComputedStyle(document.body).fontFamily;
    const largeur = (texte, taille, poids = 400, italique = false) => {
      ctx.font = `${italique ? 'italic ' : ''}${poids} ${taille}px ${famille}`;
      return ctx.measureText(texte).width;
    };
    return {
      groupe: (n) => Math.max(largeur(nom(n), TAILLE[n.niveau], GRAS[n.niveau], n.niveau === 'genre'),
        n.niveau === 'genre' || nom(n) === n.nom ? 0 : largeur(scientifique(n), 11)) + 10,
      espece: (n) => 14 + largeur(n.poisson.nom_commun, 13, 500),
      hauteurGroupe: H_GROUPE,
      hauteurEspece: H_ESPECE,
      ecart: ECART,
    };
  }, [nom]);
}

function Cladogramme ({ racine, visibles, ouvrir, nom, href, t, nouveau, trouvees }) {
  const mesures = useMesures(nom);
  const { places, hauteur, largeur } = useMemo(() => disposer(racine, visibles, mesures), [racine, visibles, mesures]);
  const [survol, setSurvol] = useState(null);
  const chemin = new Set();
  for (let p = survol; p; p = p.parent)
    chemin.add(p.noeud.key);
  const W = largeur + MARGE * 2;
  const H = hauteur + MARGE * 2;

  return (
    // Jamais de défilement sur le côté : un arbre ouvert plus large que le cadre est légèrement réduit
    <div className="card p-2">
      <div className="relative mx-auto w-full" style={{ maxWidth: W, aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full"
             aria-label={t('Arbre des poissons du catalogue', 'Tree of the catalogue fish', 'カタログの魚のツリー')}>
          <g transform={`translate(${MARGE}, ${MARGE})`}>
            {/* Branches en équerre */}
            {places.filter((p) => p.parent).map((p) => {
              const actif = chemin.has(p.noeud.key);
              return (
                <path key={`l-${p.noeud.key}`} d={`M${p.parent.x},${p.parent.y}V${p.y}H${p.x}`} fill="none" strokeWidth={actif ? 2 : 1.25}
                      className={clsx(actif ? 'stroke-accent' : 'stroke-border', nouveau(p.noeud.key) && 'motion-safe:animate-apparition')}/>
              );
            })}
            {places.map((p) => (p.noeud.poisson
              ? <Espece key={p.noeud.key} place={p} href={href} actif={chemin.has(p.noeud.key)} trouve={trouvees.has(p.noeud.key)}
                        nouveau={nouveau(p.noeud.key)} onHover={setSurvol}/>
              : <Groupe key={p.noeud.key} place={p} nom={nom(p.noeud)} t={t} actif={chemin.has(p.noeud.key)}
                        nouveau={nouveau(p.noeud.key)} onToggle={ouvrir} onHover={setSurvol}/>))}
          </g>
        </svg>
        {survol?.noeud.poisson && <Apercu place={survol} largeur={W} hauteur={H} t={t}/>}
      </div>
    </div>
  );
}

function Groupe ({ place, nom, t, actif, nouveau, onToggle, onHover }) {
  const { noeud: n, x, y, ouvert } = place;
  const racine = n.niveau === 'racine';
  const avecScientifique = nom !== n.nom && n.niveau !== 'genre';
  const toggle = () => onToggle(n.key);
  const r = { racine: 6, clade: 5, ordre: 6, famille: 5, genre: 4 }[n.niveau];
  return (
    <g data-key={n.key} role="button" tabIndex={0} aria-expanded={ouvert}
       aria-label={t(`${nom}, ${n.total} espèces`, `${nom}, ${n.total} species`, `${nom}、${n.total}種`)}
       className={clsx('cursor-pointer outline-none [&:focus-visible_circle]:stroke-foreground', nouveau && 'motion-safe:animate-apparition')}
       onClick={toggle} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle())}
       onMouseEnter={() => onHover(place)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(place)} onBlur={() => onHover(null)}>
      {/* Nom courant au-dessus de la branche, nom scientifique dessous (à gauche du nœud pour la racine) */}
      <text x={x - 12} y={racine ? y - 3 : y - 8} textAnchor="end" fontSize={TAILLE[n.niveau]} fontWeight={GRAS[n.niveau]}
            className={clsx(n.niveau === 'genre' && 'italic', actif ? 'fill-accent' : n.niveau === 'clade' ? 'fill-muted' : 'fill-foreground')}>
        {nom}
      </text>
      {avecScientifique && <text x={x - 12} y={racine ? y + 13 : y + 16} textAnchor="end" fontSize={11} className="fill-muted">{scientifique(n)}</text>}
      <circle cx={x} cy={y} r={r} strokeWidth={2} className={clsx('stroke-accent', ouvert ? 'fill-background' : 'fill-accent')}/>
      {/* Groupe replié : nombre d'espèces et flèche */}
      {!ouvert && (
        <text x={x + 12} y={y + 4} fontSize={12} className="fill-muted">
          {n.total} <tspan dx={2}>›</tspan>
        </text>
      )}
      <rect x={x - 160} y={y - H_GROUPE / 2} width={ouvert ? 172 : 230} height={H_GROUPE} fill="transparent"/>
    </g>
  );
}

function Espece ({ place, href, actif, trouve, nouveau, onHover }) {
  const p = place.noeud.poisson;
  const { x, y } = place;
  return (
    <Link href={href(`/poissons/${p.id}`)} data-key={place.noeud.key} className={clsx('group outline-none', nouveau && 'motion-safe:animate-apparition')}
          onMouseEnter={() => onHover(place)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(place)} onBlur={() => onHover(null)}>
      <circle cx={x} cy={y} r={3.5} className={clsx(actif || trouve ? 'fill-accent' : 'fill-muted')}/>
      {/* Nom courant seul : le nom scientifique est dans l'aperçu au survol */}
      <text x={x + 12} y={y + 4} fontSize={13} fontWeight={500}
            className={clsx('group-hover:underline group-focus-visible:underline', trouve ? 'fill-accent' : 'fill-foreground')}>
        {p.nom_commun}
      </text>
      <rect x={x - 6} y={y - H_ESPECE / 2} width={260} height={H_ESPECE} fill="transparent"/>
    </Link>
  );
}

/** Photo et noms de l'espèce survolée : sous la ligne, ou au-dessus en bas du cadre */
function Apercu ({ place, largeur, hauteur, t }) {
  const p = place.noeud.poisson;
  const CARTE = { w: 256, h: 76 };
  const y = place.y + MARGE;
  const top = y + 18 + CARTE.h > hauteur ? y - 18 - CARTE.h : y + 18;
  const left = Math.min(place.x + MARGE + 12, largeur - CARTE.w - 8);
  // Position en % : elle suit l'arbre quand il est réduit pour tenir dans le cadre
  return (
    <div className="pointer-events-none absolute z-10 flex items-center gap-3 rounded-xl border border-border bg-surface p-2 shadow-lg"
         style={{ left: `${(left / largeur) * 100}%`, top: `${(top / hauteur) * 100}%`, width: CARTE.w, height: CARTE.h }}>
      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-elevated">
        <Image src={fishImages(p)[0]} alt="" fill sizes="80px" className="object-cover"/>
      </div>
      <div className="min-w-0 text-sm">
        <p className="truncate font-medium">{p.nom_commun}</p>
        <p className="truncate text-xs italic text-muted">{p.nom_scientifique}</p>
        <p className="text-xs text-accent">{t('Voir la fiche', 'Open profile', '詳細を見る')}</p>
      </div>
    </div>
  );
}

/** Téléphone : liste en accordéon, chaque niveau en retrait sous son parent, avec des lignes de rattachement */
function Liste ({ racine, ...props }) {
  return (
    <div className="card p-4">
      <Ligne noeud={racine} {...props}/>
      {props.visibles.has(racine.key) && <Branches noeud={racine} {...props}/>}
    </div>
  );
}

function Branches ({ noeud, ...props }) {
  return (
    <ul className="ml-[8px] border-l border-border pl-3">
      {noeud.enfants.map((e) => (
        <li key={e.key} className={clsx('relative before:absolute before:-left-3 before:top-[22px] before:h-px before:w-2.5 before:bg-border',
          props.nouveau(e.key) && 'motion-safe:animate-apparition')}>
          <Ligne noeud={e} {...props}/>
          {!e.poisson && props.visibles.has(e.key) && <Branches noeud={e} {...props}/>}
        </li>
      ))}
    </ul>
  );
}

function Ligne ({ noeud: n, visibles, ouvrir, nom, href, t, trouvees }) {
  if (n.poisson) {
    const p = n.poisson;
    return (
      <Link href={href(`/poissons/${p.id}`)} data-key={n.key} className="flex min-h-11 items-center gap-3 py-1.5">
        <span className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md bg-surface-elevated">
          <Image src={fishImages(p)[0]} alt="" fill sizes="48px" className="object-cover"/>
        </span>
        <span className="min-w-0">
          <span className={clsx('block text-sm font-medium', trouvees.has(n.key) && 'text-accent')}>{p.nom_commun}</span>
          {p.nom_commun !== p.nom_scientifique && <span className="block text-xs italic text-muted">{p.nom_scientifique}</span>}
        </span>
      </Link>
    );
  }
  const ouvert = visibles.has(n.key);
  const affiche = nom(n);
  return (
    <button type="button" data-key={n.key} aria-expanded={ouvert} onClick={() => ouvrir(n.key)}
            className="flex min-h-11 w-full items-center gap-3 py-1.5 text-left">
      <span className={clsx('h-[18px] w-[18px] shrink-0 rounded-full border-2 border-accent', ouvert ? 'bg-background' : 'bg-accent')}/>
      <span className="min-w-0 flex-1">
        <span className={clsx('block', {
          racine: 'text-base font-semibold', clade: 'text-sm text-muted', ordre: 'text-[15px] font-semibold',
          famille: 'text-sm font-medium', genre: 'text-sm italic',
        }[n.niveau])}>{affiche}</span>
        {affiche !== n.nom && n.niveau !== 'genre' && <span className="block text-xs text-muted">{scientifique(n)}</span>}
      </span>
      <span className="shrink-0 text-xs tabular-nums text-muted">{t(`${n.total} esp.`, `${n.total} sp.`, `${n.total}種`)}</span>
      <ChevronRight className={clsx('h-4 w-4 shrink-0 text-muted transition-transform', ouvert && 'rotate-90')}/>
    </button>
  );
}
