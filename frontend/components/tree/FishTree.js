'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';
import clsx from 'clsx';
import { ChevronRight, Search } from 'lucide-react';

import { useI18n } from '@/components/I18nProvider';
import { fishImages } from '@/lib/fish';
import { affiches, ancetres, basculer, chercher, construireArbre, disposer, vueDeDepart } from '@/lib/fish-tree';
import { useEtatSession } from '@/lib/session-state';
import { NOMS } from '@/lib/taxa';

// Ordinateur : cartes des ordres et familles, tuiles photo des espèces, étiquettes des grands groupes
// Largeur choisie pour que la vue de départ tienne sans réduction dans le cadre de 1280 px
const CARTE = { largeur: 250, hauteur: 72 };
const TUILE = { largeur: 116, hauteur: 128 };
const H_ETIQUETTE = 56;
const ETIQUETTE_MAX = 132;
const ECART_COLONNES = 28;

/**
 * Arbre des poissons du catalogue, du plus ancien groupe au plus récent, en cartes illustrées. On part des grands
 * groupes et des ordres repliés ; un clic ouvre une carte (une seule branche à la fois sous les grands groupes) sans
 * déplacer la carte cliquée, et une famille ouverte montre ses espèces en galerie de photos.
 * Ordinateur : arbre horizontal. Téléphone et tablette : liste en accordéon.
 */
export default function FishTree () {
  const { t, href, api } = useI18n();
  const { data, error } = useSWR(api('/api/poissons'));
  const arbre = useMemo(() => data && construireArbre(data.poissons), [data]);
  const depart = useMemo(() => (arbre ? vueDeDepart(arbre.racine) : new Set()), [arbre]);

  // Branches ouvertes et recherche gardées pour la session : revenir d'une fiche retrouve l'arbre tel qu'on l'a laissé
  const [ouvertsListe, setOuvertsListe] = useEtatSession('arbre:ouverts', null);
  const ouverts = useMemo(() => ouvertsListe && new Set(ouvertsListe), [ouvertsListe]);
  const setOuverts = (s) => setOuvertsListe(s && [...s]);
  const [texte, setTexte] = useEtatSession('arbre:recherche', '');
  const nom = useCallback((n) => (NOMS[n.nom] ? t(...NOMS[n.nom]) : n.nom), [t]);
  const recherche = useMemo(() => arbre && chercher(arbre.racine, texte.trim().length >= 2 ? texte : ''), [arbre, texte]);
  const enRecherche = recherche?.trouvees.size > 0;
  const visibles = useMemo(
    () => (enRecherche ? new Set([...depart, ...recherche.ouverts]) : (ouverts ?? depart)), [enRecherche, depart, recherche, ouverts]);

  // La carte cliquée garde sa place à l'écran : on mesure sa position avant, on corrige le défilement après
  const ancre = useRef(null);
  useLayoutEffect(() => {
    if (!ancre.current)
      return;
    const el = elementVisible(ancre.current.key);
    if (el)
      // Instantané : le défilement doux de la page ferait glisser l'arbre au lieu de le laisser en place
      window.scrollBy({ top: el.getBoundingClientRect().top - ancre.current.top, behavior: 'instant' });
    ancre.current = null;
  }, [visibles]);

  // Les éléments qui apparaissent arrivent en fondu (sauf si l'utilisateur limite les animations) : comparés à ceux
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
  const props = { visibles, ouvrir, nom, href, t, nouveau: (key) => suivi.nouveaux.has(key), trouvees: recherche.trouvees };

  return (
    // Pas d'ancrage du défilement par le navigateur : il s'ajouterait à notre correction quand une galerie se ferme
    <div style={{ overflowAnchor: 'none' }}>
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

      {/* Arbre horizontal à partir de 1024 px ; en dessous, la liste se lit mieux qu'un arbre réduit */}
      <div className="mt-6 hidden lg:block"><ArbreCartes racine={arbre.racine} {...props}/></div>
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

/** Classe de fondu d'un élément qui vient d'apparaître (la galerie apparaît avec sa première espèce) */
const suiviNouveau = (key, nouveau) => nouveau(key) && 'motion-safe:animate-apparition';

/** Nom scientifique affiché sous le nom courant (« Cichliformes › Cichlidae » pour une famille fondue dans son ordre) */
const scientifique = (n) => (n.famille ? `${n.nom} › ${n.famille}` : n.nom);

/** Élément affiché (ordinateur ou téléphone) d'un nœud */
function elementVisible (key) {
  return [...document.querySelectorAll(`[data-key="${CSS.escape(key)}"]`)].find((el) => el.getClientRects().length);
}

/** Largeur du cadre, suivie quand la fenêtre change de taille */
function useLargeur () {
  const ref = useRef(null);
  const [largeur, setLargeur] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    const observer = new ResizeObserver(() => setLargeur(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, largeur];
}

function ArbreCartes ({ racine, visibles, ouvrir, nom, href, t, nouveau, trouvees }) {
  const [cadre, largeurDispo] = useLargeur();
  // Les largeurs de texte sont mesurées avec la police du site : on remesure une fois qu'elle est chargée
  const [polices, setPolices] = useState(0);
  useLayoutEffect(() => { document.fonts?.ready.then(() => setPolices((n) => n + 1)); }, []);
  const mesure = useMemo(() => {
    if (typeof document === 'undefined')
      return null;
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `600 13px ${getComputedStyle(document.body).fontFamily}`;
    return (texte) => ctx.measureText(texte).width;
  }, [polices]); // eslint-disable-line react-hooks/exhaustive-deps -- remesurer quand les polices arrivent
  const disposition = useMemo(() => {
    if (!largeurDispo || !mesure)
      return null;
    return disposer(racine, visibles, {
      // Étiquette des grands groupes : son texte, sur deux lignes au plus
      etiquette: (n) => Math.min(ETIQUETTE_MAX, mesure(nom(n))) + 22,
      hauteurEtiquette: H_ETIQUETTE, carte: CARTE, tuile: TUILE, ecartTuiles: 12, ecartLignes: 12, ecartColonnes: ECART_COLONNES,
      largeurDispo, colonnesGalerie: 8, margeGalerie: 16,
    });
  }, [racine, visibles, nom, largeurDispo, mesure]);
  const [survol, setSurvol] = useState(null);

  // Branches en couleur : la branche ouverte (ordre, famille) et celle de la carte survolée
  const chemin = new Set();
  for (const p of disposition?.places ?? []) {
    if (p.ouvert && (p.noeud.niveau === 'ordre' || p.noeud.niveau === 'famille'))
      [p.noeud.key, ...ancetres(p.noeud)].forEach((k) => chemin.add(k));
  }
  for (let n = survol; n; n = n.parent)
    chemin.add(n.key);

  const { places = [], hauteur = 0, largeur = 0 } = disposition ?? {};
  // Un arbre ouvert plus large que le cadre est réduit plutôt que de défiler sur le côté
  const echelle = largeur > largeurDispo ? largeurDispo / largeur : 1;

  return (
    <div className="card p-5">
      <div ref={cadre} style={{ height: hauteur * echelle }}>
        <div className="relative origin-top-left" style={{ width: largeur, height: hauteur, transform: `scale(${echelle})` }}>
          <svg width={largeur} height={hauteur} className="pointer-events-none absolute inset-0" aria-hidden>
            {places.filter((p) => p.parent).map((p) => {
              const actif = chemin.has(p.noeud.key);
              return (
                <path key={`l-${p.noeud.key}`} d={`M${p.parent.sortie},${p.parent.cy}H${p.x - ECART_COLONNES / 2}V${p.cy}H${p.entree}`}
                      fill="none" strokeWidth={actif ? 2 : 1.25} className={clsx(actif ? 'stroke-accent' : 'stroke-border')}/>
              );
            })}
            {/* Galerie : une tige de la carte de la famille jusqu'à son panneau */}
            {places.filter((p) => p.galerie).map(({ noeud: n, x, top, hauteur: h, galerie: g }) => (
              <path key={`g-${n.key}`} d={`M${x + 18},${top + h}V${g.y}`} fill="none" strokeWidth={2} className="stroke-accent"/>
            ))}
          </svg>

          {places.map((p) => (p.forme === 'etiquette'
            ? <Etiquette key={p.noeud.key} place={p} nom={nom(p.noeud)} t={t} actif={chemin.has(p.noeud.key)}
                         nouveau={nouveau(p.noeud.key)} onToggle={ouvrir} onHover={setSurvol}/>
            : <Carte key={p.noeud.key} place={p} nom={nom(p.noeud)} t={t} nouveau={nouveau(p.noeud.key)} onToggle={ouvrir} onHover={setSurvol}/>))}
          {/* Panneau de chaque galerie, sous les tuiles (il passe devant les branches qu'il croise) */}
          {places.filter((p) => p.galerie).map(({ noeud: n, galerie: g }) => (
            <div key={`p-${n.key}`} className={clsx('absolute rounded-2xl border border-accent/40 bg-surface-elevated', suiviNouveau(n.key, nouveau))}
                 style={{ left: g.x, top: g.y, width: g.largeur, height: g.hauteur }}/>
          ))}
          {places.filter((p) => p.galerie).flatMap((p) => p.galerie.tuiles.map((tu) => (
            <Tuile key={tu.noeud.key} noeud={tu.noeud} style={{ left: tu.x, top: tu.y, width: TUILE.largeur }} href={href}
                   trouve={trouvees.has(tu.noeud.key)} nouveau={nouveau(tu.noeud.key)} sizes={`${TUILE.largeur}px`}/>
          )))}
        </div>
      </div>
    </div>
  );
}

/** Grand groupe : nom écrit sur la branche qui y mène, point au bout */
function Etiquette ({ place, nom, t, actif, nouveau, onToggle, onHover }) {
  const { noeud: n, x, top, largeur, hauteur, ouvert } = place;
  return (
    <button type="button" data-key={n.key} aria-expanded={ouvert} onClick={() => onToggle(n.key)}
            aria-label={t(`${nom}, ${n.total} espèces`, `${nom}, ${n.total} species`, `${nom}、${n.total}種`)}
            onMouseEnter={() => onHover(n)} onMouseLeave={() => onHover(null)}
            className={clsx('group absolute text-right', nouveau && 'motion-safe:animate-apparition')} style={{ left: x, top, width: largeur, height: hauteur }}>
      <span className={clsx('absolute bottom-[calc(50%+4px)] right-4 leading-tight', n.niveau === 'racine' ? 'text-[15px] font-semibold' : 'text-[13px] font-medium',
        actif ? 'text-accent' : n.niveau === 'racine' ? 'text-foreground' : 'text-muted group-hover:text-foreground')}
            style={{ maxWidth: Math.min(ETIQUETTE_MAX, largeur - 20) }}>{nom}</span>
      <span className="absolute right-4 top-[calc(50%+5px)] truncate text-[11px] leading-none text-muted/80" style={{ maxWidth: largeur - 20 }}>{n.nom}</span>
      <span className={clsx('absolute -right-[6px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-accent',
        ouvert ? 'bg-background' : 'bg-accent')}/>
    </button>
  );
}

/** Ordre ou famille : carte avec photo, noms et nombre d'espèces */
function Carte ({ place, nom, t, nouveau, onToggle, onHover }) {
  const { noeud: n, x, top, ouvert } = place;
  return (
    <button type="button" data-key={n.key} aria-expanded={ouvert} onClick={() => onToggle(n.key)}
            aria-label={t(`${nom}, ${n.total} espèces`, `${nom}, ${n.total} species`, `${nom}、${n.total}種`)}
            onMouseEnter={() => onHover(n)} onMouseLeave={() => onHover(null)}
            className={clsx('absolute flex items-center overflow-hidden rounded-xl border text-left transition-colors',
              ouvert ? 'border-accent bg-surface-elevated' : 'border-border bg-surface hover:border-accent/60',
              nouveau && 'motion-safe:animate-apparition')}
            style={{ left: x, top, width: CARTE.largeur, height: CARTE.hauteur }}>
      <Vignette src={n.photo} className="h-full w-[72px]" sizes="72px"/>
      <span className="min-w-0 flex-1 px-3">
        <span className="line-clamp-2 text-[13px] font-semibold leading-snug">{nom}</span>
        {nom !== n.nom && <span className="mt-0.5 block truncate text-[11px] text-muted">{scientifique(n)}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-0.5 pr-2 text-xs tabular-nums text-muted">
        {n.total}<ChevronRight className={clsx('h-4 w-4 transition-transform', ouvert && 'rotate-90')}/>
      </span>
    </button>
  );
}

function Vignette ({ src, className, sizes }) {
  return (
    <span className={clsx('relative block shrink-0 overflow-hidden bg-surface-elevated', className)}>
      {src && <Image src={src} alt="" fill sizes={sizes} className="object-cover"/>}
    </span>
  );
}

/** Espèce : photo et nom commun, vers sa fiche */
function Tuile ({ noeud: n, style, href, trouve, nouveau, sizes, className }) {
  const p = n.poisson;
  return (
    <Link href={href(`/poissons/${p.id}`)} data-key={n.key} style={style} title={p.nom_scientifique}
          className={clsx('group block', style && 'absolute', nouveau && 'motion-safe:animate-apparition', className)}>
      <span className={clsx('relative block aspect-[4/3] overflow-hidden rounded-lg bg-surface-elevated',
        trouve ? 'ring-2 ring-accent' : 'ring-1 ring-border group-hover:ring-accent/70')}>
        <Image src={fishImages(p)[0]} alt="" fill sizes={sizes}
               className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"/>
      </span>
      <span className={clsx('mt-1.5 line-clamp-2 text-xs font-medium leading-snug group-hover:underline', trouve && 'text-accent')}>
        {p.nom_commun}
      </span>
    </Link>
  );
}

/** Téléphone et tablette : liste en accordéon de cartes, chaque niveau en retrait, galerie de photos sous la famille */
function Liste ({ racine, ...props }) {
  return (
    <div className="card p-3 sm:p-4">
      <Ligne noeud={racine} {...props}/>
      {props.visibles.has(racine.key) && <Branches noeud={racine} {...props}/>}
    </div>
  );
}

function Branches ({ noeud, ...props }) {
  if (noeud.enfants.every((e) => e.poisson)) {
    return (
      <ul className="ml-[8px] grid grid-cols-2 gap-x-3 gap-y-4 border-l-2 border-accent py-3 pl-3 sm:grid-cols-3 md:grid-cols-4">
        {noeud.enfants.map((e) => (
          <li key={e.key}>
            <Tuile noeud={e} href={props.href} trouve={props.trouvees.has(e.key)} nouveau={props.nouveau(e.key)}
                   sizes="(min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"/>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="ml-[8px] border-l border-border pl-3">
      {noeud.enfants.map((e) => (
        <li key={e.key} className={clsx('relative py-1 before:absolute before:-left-3 before:top-[32px] before:h-px before:w-2.5 before:bg-border',
          props.nouveau(e.key) && 'motion-safe:animate-apparition')}>
          <Ligne noeud={e} {...props}/>
          {props.visibles.has(e.key) && <Branches noeud={e} {...props}/>}
        </li>
      ))}
    </ul>
  );
}

function Ligne ({ noeud: n, visibles, ouvrir, nom, t }) {
  const ouvert = visibles.has(n.key);
  const affiche = nom(n);
  const carte = n.niveau === 'ordre' || n.niveau === 'famille';
  return (
    <button type="button" data-key={n.key} aria-expanded={ouvert} onClick={() => ouvrir(n.key)}
            className={clsx('flex min-h-14 w-full items-center gap-3 text-left', carte
              ? clsx('overflow-hidden rounded-xl border pr-3', ouvert ? 'border-accent bg-surface-elevated' : 'border-border bg-surface')
              : 'py-1.5')}>
      {carte
        ? <Vignette src={n.photo} className="min-h-14 w-16 self-stretch" sizes="64px"/>
        : <span className={clsx('ml-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-accent', ouvert ? 'bg-background' : 'bg-accent')}/>}
      <span className="min-w-0 flex-1">
        <span className={clsx('block leading-snug', {
          racine: 'text-base font-semibold', clade: 'text-sm text-muted', ordre: 'text-[15px] font-semibold', famille: 'text-sm font-semibold',
        }[n.niveau])}>{affiche}</span>
        {affiche !== n.nom && <span className="block truncate text-xs text-muted">{scientifique(n)}</span>}
      </span>
      <span className="shrink-0 text-xs tabular-nums text-muted">{t(`${n.total} esp.`, `${n.total} sp.`, `${n.total}種`)}</span>
      <ChevronRight className={clsx('h-4 w-4 shrink-0 text-muted transition-transform', ouvert && 'rotate-90')}/>
    </button>
  );
}
