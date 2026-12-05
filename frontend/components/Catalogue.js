'use client';

import { Suspense, useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import clsx from 'clsx';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';

import { useI18n } from '@/components/I18nProvider';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import { evenement } from '@/lib/analytics';
import { splitLocale } from '@/lib/i18n';
import { useEtatSession } from '@/lib/session-state';

const PER_PAGE = 24;

/**
 * Catalogue d'espèces (poissons, invertébrés, plantes) : recherche, filtre lu dans l'URL, pagination.
 * Les textes sont des triplets [fr, en, ja] ; `config` décrit le catalogue (voir app/<catalogue>/catalogue.js).
 * `select` : filtre en liste déroulante plutôt qu'en pastilles (une rangée de 50 familles ne se parcourt pas sur un téléphone).
 * `filtres` : catégories de cases à cocher dans un panneau « Filtres » ([{ id, titre, options: [{ id, label, test }] }]) ;
 *   cases d'une même catégorie additionnées (ou), catégories combinées (et).
 */
export default function Catalogue (config) {
  return (
    // Le filtre est lu dans l'URL : la page statique affiche l'en-tête et la grille d'attente
    <Suspense fallback={<><CatalogueHeader texts={config.texts} lien={config.lien}/><section className="container"><Skeleton/></section></>}>
      <CatalogueContent {...config}/>
    </Suspense>
  );
}

/** `lien` : bouton vers une autre vue du catalogue, à côté du nombre d'espèces ({ href, texte: [fr, en, ja] }) */
function CatalogueHeader ({ texts, count, lien }) {
  const { t, href } = useI18n();
  return (
    <PageHeader
      title={t(...texts.title)}
      aside={(count != null || lien) && (
        <div className="flex flex-wrap items-center gap-4">
          {count != null && (
            <p className="text-sm text-muted">
              <span className="font-display text-2xl font-semibold text-foreground">{count}</span> {t(...texts.unit)}
            </p>
          )}
          {lien && <Link href={href(lien.href)} className="btn-ghost !py-2">{t(...lien.texte)}</Link>}
        </div>
      )}
    />
  );
}

function Skeleton () {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="card aspect-[3/4] animate-pulse bg-surface-elevated/60"/>
      ))}
    </div>
  );
}

function CatalogueContent ({ api: endpoint, liste, param, filterKey, options, label, matches, sort, select, filtres, Card, texts, lien, children }) {
  const params = useSearchParams();
  const router = useRouter();
  const i18n = useI18n();
  const { t, href, locale, api } = i18n;
  // Le chemin sans /en : href() remet la langue de la page
  const { path } = splitLocale(usePathname());

  // Recherche et page gardées pour la session : revenir d'une fiche ramène sur la même page
  const [terme, setTerme] = useEtatSession(`catalogue:${liste}:recherche`, '');
  // Le filtre vient de l'URL, ce qui suit aussi les liens /poissons?famille=... (accueil, fiches)
  const filtre = params.get(param) ?? '';

  // La liste complète est chargée une fois (même cache que le simulateur) et filtrée dans le navigateur
  const { data, error, isLoading } = useSWR(api(endpoint));
  const items = useMemo(() => data?.[liste] ?? [], [data, liste]);
  const choix = useMemo(() => options(items, i18n), [items, options, i18n]);

  // Cases cochées du panneau « Filtres », gardées pour la session comme la page
  const [coches, setCoches] = useEtatSession(`catalogue:${liste}:filtres`, []);
  const [panneau, setPanneau] = useState(false);
  const cocher = (id) => setCoches(coches.includes(id) ? coches.filter((c) => c !== id) : [...coches, id]);
  const toutes = useMemo(() => (filtres ?? []).flatMap((cat) => cat.options), [filtres]);
  const passe = useCallback((p) => (filtres ?? []).every((cat) => {
    const choisies = cat.options.filter((o) => coches.includes(o.id));
    return !choisies.length || choisies.some((o) => o.test(p));
  }), [filtres, coches]);

  // La page courante ne vaut que pour la recherche en cours : toute nouvelle recherche repart de la page 1
  const recherche = `${filtre}|${terme}|${coches.join(',')}`;
  const [pagination, setPagination] = useEtatSession(`catalogue:${liste}:page`, { recherche, page: 1 });
  const currentPage = pagination.recherche === recherche ? pagination.page : 1;

  const setFiltreUrl = (value) =>
    router.replace(href(value ? `${path}?${param}=${encodeURIComponent(value)}` : path), { scroll: false });

  const choose = (value) => {
    setTerme('');
    if (value)
      evenement('catalogue_filtre', { catalogue: liste, filtre: value });
    setFiltreUrl(value);
  };

  // Taper une recherche retire le filtre, sans effacer le texte saisi
  const onSearch = (value) => {
    setTerme(value);
    if (filtre)
      setFiltreUrl('');
  };

  const changePage = (page) => {
    setPagination({ recherche, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resultats = useMemo(() => {
    const found = items.filter((p) => (filtre
      ? p[filterKey]?.toLowerCase() === filtre.toLowerCase()
      : matches(p, terme)) && passe(p));
    // Ordre alphabétique (« Écrevisse » avec les E, pas après les Z comme dans l'ordre de la base)
    return sort ? found.sort((a, b) => a.nom_commun.localeCompare(b.nom_commun, locale, { sensitivity: 'base' })) : found;
  }, [items, filtre, filterKey, matches, terme, sort, locale, passe]);

  const totalPages = Math.ceil(resultats.length / PER_PAGE);
  const page = resultats.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  // Valeur du filtre telle que la liste l'écrit (l'URL peut différer par la casse)
  const actif = choix.find((v) => v.toLowerCase() === filtre.toLowerCase()) ?? filtre;

  return (
    <>
      <CatalogueHeader texts={texts} count={data ? resultats.length : null} lien={lien}/>

      <section className="container">
        {/* Filtres */}
        <div className="sticky top-16 z-30 -mx-4 border-b border-border/60 bg-background px-4 py-4 sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
          <div className={clsx('grid gap-3', select && 'sm:grid-cols-[minmax(0,1fr)_16rem]', filtres && 'grid-cols-[minmax(0,1fr)_auto]')}>
            <label className="relative block">
              <span className="sr-only">{t(...texts.search)}</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"/>
              <input
                type="search"
                className="input !rounded-full !pl-11"
                placeholder={t(...texts.placeholder)}
                value={terme}
                onChange={(e) => onSearch(e.target.value)}
                onBlur={() => terme.trim() && evenement('catalogue_recherche', { catalogue: liste })}
              />
            </label>

            {filtres && (
              <button type="button" onClick={() => setPanneau(!panneau)} aria-expanded={panneau} aria-controls="panneau-filtres"
                      className={clsx('chip gap-1.5 !px-4', (panneau || coches.length > 0) && 'chip-active')}>
                <SlidersHorizontal className="h-4 w-4"/>
                <span>{t('Filtres', 'Filters', '絞り込み')}</span>
                {coches.length > 0 && <span className="tabular-nums">· {coches.length}</span>}
                <ChevronDown className={clsx('h-4 w-4 transition-transform', panneau && 'rotate-180')}/>
              </button>
            )}

            {select && (
              <label className="block">
                <span className="sr-only">{t(...texts.filter)}</span>
                <select className="input !rounded-full" value={actif} onChange={(e) => choose(e.target.value)}>
                  <option value="">{t(...texts.all)}</option>
                  {choix.map((v) => <option key={v} value={v}>{label(v, i18n)}</option>)}
                </select>
              </label>
            )}
          </div>

          {filtres && panneau && (
            <div id="panneau-filtres" className="mt-4 grid gap-4 border-t border-border/60 pt-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtres.map((cat) => (
                <div key={cat.id} role="group" aria-labelledby={`filtre-${cat.id}`}>
                  <p id={`filtre-${cat.id}`} className="text-sm text-muted">{t(...cat.titre)}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {cat.options.map((o) => (
                      <button key={o.id} type="button" aria-pressed={coches.includes(o.id)} onClick={() => cocher(o.id)}
                              className={clsx('chip', coches.includes(o.id) && 'chip-active')}>
                        {t(...o.label)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Panneau fermé : les cases cochées restent visibles et se retirent d'un clic */}
          {filtres && !panneau && coches.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {toutes.filter((o) => coches.includes(o.id)).map((o) => (
                <button key={o.id} type="button" onClick={() => cocher(o.id)} className="chip chip-active gap-1.5"
                        aria-label={t(`Retirer le filtre ${o.label[0]}`, `Remove the ${o.label[1]} filter`, `${o.label[2]}を解除`)}>
                  {t(...o.label)} <X className="h-3.5 w-3.5"/>
                </button>
              ))}
              <button type="button" onClick={() => setCoches([])} className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline">
                {t('Tout effacer', 'Clear all', 'すべて解除')}
              </button>
            </div>
          )}

          {!select && !filtres && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]" role="group" aria-label={t(...texts.filter)}>
              <button type="button" className={clsx('chip shrink-0', !filtre && 'chip-active')} onClick={() => choose('')}>
                {t(...texts.all)}
              </button>
              {choix.map((v) => (
                <button key={v} type="button" className={clsx('chip shrink-0', actif === v && 'chip-active')}
                        onClick={() => choose(v)}>
                  {label(v, i18n)}
                </button>
              ))}
            </div>
          )}
        </div>

        {filtre && (
          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            {t(...texts.current)} <span className="text-foreground">{label(actif, i18n) ?? actif}</span>
            <button type="button" onClick={() => choose('')} className="rounded-full p-1 hover:text-foreground"
                    aria-label={t(...texts.remove)}>
              <X className="h-4 w-4"/>
            </button>
          </p>
        )}

        {/* Résultats ; titre lu seulement par les lecteurs d'écran, pour que les fiches (h3) ne suivent pas directement le h1 */}
        <h2 className="sr-only">{t('Résultats', 'Results', '検索結果')}</h2>
        {error ? (
          <p className="card mt-10 p-8 text-center text-danger">{t(...texts.error)}</p>
        ) : isLoading ? (
          <Skeleton/>
        ) : resultats.length === 0 ? (
          <div className="card mt-10 p-10 text-center">
            <p className="font-display text-xl">{t(...texts.empty)}</p>
            <p className="mt-2 text-sm text-muted">{t(...texts.emptyHint)}</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {page.map((p, i) => <Card key={p.id} item={p} priority={i < 4}/>)}
          </div>
        )}

        <div className="mt-12">
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={changePage}/>
        </div>

        {children}
      </section>
    </>
  );
}
