'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';
import clsx from 'clsx';
import { Search } from 'lucide-react';

import { useI18n } from '@/components/I18nProvider';
import { fishImages } from '@/lib/fish';
import { chercher, clesInternes, construireArbre, disposer } from '@/lib/fish-tree';

// Une colonne par niveau (racine, ordre, famille, genre, espèce) ; le nom d'un groupe s'écrit sur la branche qui y mène
const COLONNES = [96, 262, 428, 580, 712];
const LARGEUR = 1140;
const LIGNE = 26;
const HAUT = 28;

const NIVEAUX = [
  ['Ordre', 'Order', '目'],
  ['Famille', 'Family', '科'],
  ['Genre', 'Genus', '属'],
  ['Espèce', 'Species', '種'],
];

/**
 * Arbre interactif des poissons du catalogue : cliquer un groupe l'ouvre ou le replie, survoler une espèce montre sa
 * photo, la cliquer ouvre sa fiche. La recherche ouvre les branches des espèces trouvées.
 */
export default function FishTree () {
  const { t, href, api } = useI18n();
  const { data, error } = useSWR(api('/api/poissons'));
  const racine = t('Poissons', 'Fish', '魚');
  const arbre = useMemo(() => data && construireArbre(data.poissons, racine), [data, racine]);

  // Au départ : les ordres et leurs familles
  const [ouverts, setOuverts] = useState(null);
  const ouvertsParDefaut = useMemo(
    () => new Set(arbre ? [arbre.key, ...arbre.enfants.map((o) => o.key)] : []), [arbre]);
  const [texte, setTexte] = useState('');
  const recherche = useMemo(() => arbre && chercher(arbre, texte.trim().length >= 2 ? texte : ''), [arbre, texte]);
  // Pendant une recherche, seules les branches des espèces trouvées sont ouvertes
  const visibles = useMemo(
    () => (recherche?.trouvees.size ? recherche.ouverts : (ouverts ?? ouvertsParDefaut)), [recherche, ouverts, ouvertsParDefaut]);

  const [survol, setSurvol] = useState(null);
  const disposition = useMemo(() => arbre && disposer(arbre, visibles, COLONNES, LIGNE), [arbre, visibles]);

  if (error)
    return <p className="card p-8 text-center text-danger">{t('L’arbre n’a pas pu être chargé.', 'The tree could not be loaded.', 'ツリーを読み込めませんでした。')}</p>;
  if (!arbre)
    return <div className="card h-[28rem] animate-pulse bg-surface-elevated/60"/>;

  const { places, hauteur } = disposition;
  // Chemin de la racine au nœud survolé, mis en couleur
  const chemin = new Set();
  for (let p = survol; p; p = p.parent)
    chemin.add(p.noeud.key);

  const basculer = (key) => {
    setTexte('');
    const suivant = new Set(visibles);
    suivant.has(key) ? suivant.delete(key) : suivant.add(key);
    setOuverts(suivant);
  };
  const toutOuvrir = () => { setTexte(''); setOuverts(new Set(clesInternes(arbre))); };
  const replier = () => { setTexte(''); setOuverts(null); };

  return (
    <div>
      {/* Outils : recherche, tout ouvrir, revenir à la vue de départ */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block sm:w-80">
          <span className="sr-only">{t('Chercher une espèce', 'Find a species', '種を探す')}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"/>
          <input type="search" className="input !rounded-full !pl-11" value={texte} onChange={(e) => setTexte(e.target.value)}
                 placeholder={t('Néon, Corydoras, Betta…', 'Neon, Corydoras, Betta…', 'ネオン、コリドラス…')}/>
        </label>
        <div className="flex gap-2">
          <button type="button" className="chip" onClick={toutOuvrir}>{t('Tout ouvrir', 'Expand all', 'すべて開く')}</button>
          <button type="button" className="chip" onClick={replier}>{t('Vue de départ', 'Reset view', '最初の表示')}</button>
        </div>
        <p className="text-sm text-muted sm:ml-auto" aria-live="polite">
          {texte.trim().length >= 2
            ? t(`${recherche.trouvees.size} espèce(s) trouvée(s)`, `${recherche.trouvees.size} species found`, `${recherche.trouvees.size}種が見つかりました`)
            : t(`${arbre.total} espèces, ${arbre.enfants.length} ordres`, `${arbre.total} species, ${arbre.enfants.length} orders`,
              `${arbre.total}種・${arbre.enfants.length}目`)}
        </p>
      </div>

      {/* L'arbre défile sur le côté dans son cadre sur un téléphone, sans élargir la page */}
      <div className="card mt-6 overflow-x-auto">
        <div className="relative" style={{ width: LARGEUR, height: hauteur + HAUT + 16 }}>
          <svg width={LARGEUR} height={hauteur + HAUT + 16} className="block"
               aria-label={t('Arbre des poissons du catalogue', 'Tree of the catalogue fish', 'カタログの魚のツリー')}>
            {/* Noms des niveaux au-dessus des colonnes */}
            {NIVEAUX.map((n, i) => (
              <text key={n[0]} x={COLONNES[i + 1] - (i === 3 ? -10 : 8)} y={18} textAnchor={i === 3 ? 'start' : 'end'}
                    className="fill-muted text-[11px]">{t(...n)}</text>
            ))}
            <g transform={`translate(0, ${HAUT})`}>
              {/* Branches en équerre, comme un arbre du vivant */}
              {places.filter((p) => p.parent).map((p) => (
                <path key={`l-${p.noeud.key}`} d={`M${p.parent.x},${p.parent.y}V${p.y}H${p.x}`} fill="none"
                      className={clsx(chemin.has(p.noeud.key) ? 'stroke-accent' : 'stroke-border')}
                      strokeWidth={chemin.has(p.noeud.key) ? 2 : 1.25}/>
              ))}
              {places.map((p) => <Noeud key={p.noeud.key} place={p} t={t} href={href} actif={chemin.has(p.noeud.key)}
                                       trouve={recherche.trouvees.has(p.noeud.key)} onToggle={basculer} onHover={setSurvol}/>)}
            </g>
          </svg>
          {survol?.noeud.poisson && <Apercu place={survol} t={t}/>}
        </div>
      </div>

      <p className="mt-4 max-w-3xl text-sm text-muted">
        {t('Classement par ordre, famille et genre selon FishBase et le Catalog of Fishes : il regroupe les espèces apparentées, '
          + 'sans indiquer quand les lignées sont apparues.',
        'Grouped by order, family and genus following FishBase and the Catalog of Fishes: it brings related species together, '
          + 'without showing when the lineages appeared.',
        'FishBase と Catalog of Fishes に基づく目・科・属の分類です。近縁の種をまとめたもので、系統が現れた時期は示していません。')}
      </p>
    </div>
  );
}

function Noeud ({ place, t, href, actif, trouve, onToggle, onHover }) {
  const { noeud, x, y, ouvert } = place;
  const hover = { onMouseEnter: () => onHover(place), onMouseLeave: () => onHover(null), onFocus: () => onHover(place), onBlur: () => onHover(null) };

  if (noeud.poisson) {
    const p = noeud.poisson;
    return (
      <Link href={href(`/poissons/${p.id}`)} {...hover} className="group outline-none">
        <circle cx={x} cy={y} r={3.5} className={clsx(actif || trouve ? 'fill-accent' : 'fill-muted')}/>
        <text x={x + 10} y={y + 4} className="text-[13px]">
          <tspan className={clsx('group-hover:underline group-focus-visible:underline', trouve ? 'fill-accent font-semibold' : 'fill-foreground')}>
            {p.nom_commun}
          </tspan>
          {p.nom_commun !== p.nom_scientifique && <tspan dx={8} className="fill-muted text-[12px] italic">{p.nom_scientifique}</tspan>}
        </text>
        {/* Zone de clic plus grande que le texte */}
        <rect x={x - 6} y={y - LIGNE / 2} width={LARGEUR - x} height={LIGNE} fill="transparent"/>
      </Link>
    );
  }

  const racine = noeud.niveau === 'racine';
  const italique = noeud.niveau === 'genre';
  const toggle = () => onToggle(noeud.key);
  return (
    <g role="button" aria-expanded={ouvert} aria-label={t(`${noeud.nom}, ${noeud.total} espèces`, `${noeud.nom}, ${noeud.total} species`, `${noeud.nom}、${noeud.total}種`)}
       tabIndex={0} className="cursor-pointer outline-none [&:focus-visible_circle]:stroke-foreground"
       onClick={toggle} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle())} {...hover}>
      <title>{ouvert ? t('Replier', 'Collapse', '閉じる') : t('Ouvrir', 'Expand', '開く')}</title>
      {/* Nom sur la branche qui mène au groupe (à gauche du nœud pour la racine) */}
      <text x={x - 8} y={racine ? y + 4 : y - 6} textAnchor="end"
            className={clsx('text-[13px]', italique && 'italic', actif ? 'fill-accent' : 'fill-foreground', racine && 'font-semibold')}>
        {noeud.nom}
      </text>
      <circle cx={x} cy={y} r={ouvert ? 4 : 5} strokeWidth={2}
              className={clsx(ouvert ? 'fill-background stroke-accent' : 'fill-accent stroke-accent')}/>
      {/* Groupe replié : nombre d'espèces cachées */}
      {!ouvert && <text x={x + 10} y={y + 4} className="fill-muted text-[12px]">{t(`${noeud.total} esp.`, `${noeud.total} sp.`, `${noeud.total}種`)}</text>}
      <rect x={x - 130} y={y - LIGNE / 2} width={ouvert ? 140 : 200} height={LIGNE} fill="transparent"/>
    </g>
  );
}

/** Photo et noms de l'espèce survolée, sous son nom */
function Apercu ({ place, t }) {
  const p = place.noeud.poisson;
  const image = fishImages(p)[0];
  return (
    <div className="pointer-events-none absolute z-10 flex w-64 items-center gap-3 rounded-xl border border-border bg-surface p-2 shadow-lg"
         style={{ left: place.x + 10, top: place.y + HAUT + 16 }}>
      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-elevated">
        <Image src={image} alt="" fill sizes="80px" className="object-cover"/>
      </div>
      <div className="min-w-0 text-sm">
        <p className="truncate font-medium">{p.nom_commun}</p>
        <p className="truncate text-xs italic text-muted">{p.nom_scientifique}</p>
        <p className="text-xs text-accent">{t('Voir la fiche', 'Open profile', '詳細を見る')}</p>
      </div>
    </div>
  );
}
