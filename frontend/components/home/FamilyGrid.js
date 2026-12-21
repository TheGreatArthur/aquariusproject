'use client';

import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';
import clsx from 'clsx';

import { useI18n } from '@/components/I18nProvider';
import { PhotoCredits } from '@/components/PhotoCredit';
import { FEATURED_FAMILIES, familyHref } from '@/lib/families';

export default function FamilyGrid () {
  const { t, href, term, api } = useI18n();
  const { data } = useSWR(api('/api/poissons'));

  // Nombre d'espèces par famille (clé en minuscules)
  const counts = {};
  for (const p of data?.poissons ?? [])
    counts[p.nom_famille?.toLowerCase()] = (counts[p.nom_famille?.toLowerCase()] ?? 0) + 1;

  return (
    <section className="container py-24" aria-labelledby="familles-title">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-xl">
          <h2 id="familles-title" className="text-3xl font-semibold sm:text-4xl">
            {t('Parcourir par famille', 'Browse by family', '科から探す')}
          </h2>
        </div>
        <Link href={href('/poissons')} className="btn-ghost self-start md:self-auto">
          {t('Toutes les espèces', 'All species', 'すべての種')}
        </Link>
      </div>

      {/* Mosaïque sans case vide : la première famille en grand, la dernière sur toute la largeur sous 1024 px */}
      <div className="mt-12 grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[15rem] sm:gap-4 lg:grid-cols-4">
        {FEATURED_FAMILIES.map((f, i) => (
          <div
            key={f.nom}
            className={clsx(
              i === 0 && 'col-span-2 sm:row-span-2',
              i === 1 && 'lg:col-span-2',
              i === FEATURED_FAMILIES.length - 1 && 'col-span-2 lg:col-span-1',
            )}
          >
            <Link
              href={href(familyHref(f.nom))}
              className="group relative flex h-full flex-col justify-end overflow-hidden rounded-2xl border border-border"
            >
              <Image
                src={f.image}
                alt=""
                fill
                sizes={i === 0 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'}
                className="object-cover"
                style={f.position ? { objectPosition: f.position } : undefined}
              />
              {/* Voile sombre dans les deux thèmes : un voile clair (couleur du fond) délavait les photos */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent"/>
              <div className="relative p-4 text-white sm:p-5">
                <h3 className={clsx('font-semibold underline-offset-4 group-hover:underline', i === 0 ? 'text-2xl' : 'text-[0.95rem] sm:text-lg')}>
                  {term(f.nom)}
                </h3>
                <p className="mt-1 hidden text-sm text-white/80 sm:line-clamp-2">{t(f.description, f.en, f.ja)}</p>
                {counts[f.nom.toLowerCase()] && (
                  <p className="mt-2 text-xs font-medium text-teal-200 sm:mt-3">
                    {counts[f.nom.toLowerCase()]} {t('espèces', 'species', '種')}
                  </p>
                )}
              </div>
            </Link>
          </div>
        ))}
      </div>
      <PhotoCredits credits={FEATURED_FAMILIES.map((f) => f.credit)}/>
    </section>
  );
}
