import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';

import PageHeader from '@/components/PageHeader';
import Reveal from '@/components/Reveal';
import { BIOTOPES, photosDu, textesDu } from '@/content/biotopes';
import { getI18n } from '@/lib/i18n-server';

// Nombre de biotopes écrit en chiffres dans les trois langues, pour rester juste quand on en ajoute
const n = BIOTOPES.length;

export async function generateMetadata () {
  const { t } = await getI18n();
  return {
    title: t('Biotopes', 'Biotopes', 'ビオトープ'),
    description: t(`${n} milieux d'eau douce décrits à partir de mesures publiées, avec les espèces qui y vivent `
      + 'ensemble et un bac d\'exemple pour les reproduire.',
    `${n} freshwater habitats described from published measurements, with the species that live there together `
      + 'and an example tank to recreate them.',
    `公表された測定値から描いた${n}の淡水の環境。そこで一緒に暮らす種と、再現するための水槽の例を紹介します。`),
  };
}

export default async function BiotopesPage () {
  const { t, href, locale } = await getI18n();
  return (
    <>
      <PageHeader eyebrow={t('Biotopes', 'Biotopes', 'ビオトープ')}
                  title={t('Des milieux naturels aux bacs', 'From the wild to the tank', '自然から水槽へ')}>
        {t(`${n} milieux d'eau douce décrits à partir de mesures publiées, avec les espèces qui y vivent ensemble et `
          + 'un bac d\'exemple pour les reproduire.',
        `${n} freshwater habitats described from published measurements, with the species that live there `
          + 'together and an example tank to recreate them.',
        `公表された測定値から描いた${n}の淡水の環境。そこで一緒に暮らす種と、再現するための水槽の例を紹介します。`)}
      </PageHeader>

      <section className="container" aria-label={t('Biotopes', 'Biotopes', 'ビオトープ')}>
        {/* Mosaïque de photos sans case vide : le premier biotope en grand ; le dernier s'élargit pour compléter
            la dernière ligne (2 colonnes sur tablette, 3 sur ordinateur). Le résumé reste sur la page du biotope. */}
        <ul className="grid auto-rows-[15rem] gap-3 sm:grid-cols-2 sm:gap-4 lg:auto-rows-[17rem] lg:grid-cols-3">
          {BIOTOPES.map((b, i) => {
            const textes = textesDu(b.slug, locale);
            const photo = photosDu(b.slug).nature[0];
            const dernier = i === n - 1;
            return (
              <Reveal as="li" key={b.slug} delay={(i % 3) * 0.06} className={clsx(
                i === 0 && 'sm:col-span-2 sm:row-span-2',
                dernier && (n - 1) % 2 === 1 && 'sm:col-span-2',
                dernier && (n + 3) % 3 === 0 && 'lg:col-span-1',
                dernier && (n + 3) % 3 === 1 && 'lg:col-span-3',
                dernier && (n + 3) % 3 === 2 && 'lg:col-span-2',
              )}>
                <Link href={href(`/biotopes/${b.slug}`)}
                      className="group relative flex h-full flex-col justify-end overflow-hidden rounded-2xl border border-border">
                  {photo && (
                    <Image src={`/biotopes/${photo.fichier}`} alt="" fill priority={i < 3}
                           sizes={i === 0 ? '(min-width: 640px) 66vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
                           className="object-cover transition duration-700 group-hover:scale-105"/>
                  )}
                  {/* Voile sombre dans les deux thèmes, comme la grille des familles de l'accueil */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent"/>
                  <div className="relative p-5 text-white">
                    <p className="text-xs text-white/80">{textes.type} · {textes.region}</p>
                    <h2 className={clsx('mt-1 font-semibold', i === 0 ? 'text-2xl sm:text-3xl' : 'text-lg')}>{textes.nom}</h2>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </section>
    </>
  );
}
