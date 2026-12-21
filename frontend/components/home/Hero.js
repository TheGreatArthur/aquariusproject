import Image from 'next/image';
import Link from 'next/link';

import PhotoCredit from '@/components/PhotoCredit';
import { getI18n } from '@/lib/i18n-server';

// Photo de la fiche d'Anubias barteri var. nana, un characidé devant les feuilles
const PHOTO = {
  auteur: 'Michael Linnenbach', licence: 'CC BY-SA 4.0', licence_url: 'https://creativecommons.org/licenses/by-sa/4.0',
  source: 'https://commons.wikimedia.org/wiki/File:Zwerg-Speerblatt.jpg',
};

/**
 * Haut de l'accueil : photo d'aquarium fondue dans le fond sombre, titre et actions par-dessus.
 * Affiché d'emblée, sans apparition animée : le titre ne dépend plus du chargement du JavaScript.
 */
export default async function Hero () {
  const { t, href } = await getI18n();
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-24">
      {/* Photo d'aquarium, fondue dans le fond sombre */}
      <div className="absolute inset-y-0 right-0 -z-20 w-full md:w-[68%]">
        <Image
          src="/plants/anubias-barteri-var-nana-1.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 68vw, 100vw"
          className="object-cover object-center opacity-50 md:opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-background/10"/>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/60"/>
      </div>

      <div className="container">
        <div className="max-w-4xl">
          <h1 className="text-hero font-semibold">
            {t('Les bons poissons pour ', 'The right fish for ', '')}
            <span className="text-accent">{t('votre bac', 'your tank', 'あなたの水槽')}</span>
            {t('.', '.', 'にぴったりの魚を。')}
          </h1>

          {/* Pas de sous-titre : le titre et les deux boutons suffisent */}
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={href('/simulation')} className="btn-primary !px-6 !py-3 text-base">
              {t('Simuler un bac', 'Plan a tank', '水槽をシミュレート')}
            </Link>
            <Link href={href('/poissons')} className="btn-ghost !px-6 !py-3 text-base">
              {t('Explorer les espèces', 'Explore the species', '種を探す')}
            </Link>
          </div>
        </div>
      </div>
      <PhotoCredit credit={PHOTO} className="container absolute inset-x-0 bottom-4 text-right text-xs text-muted"/>
    </section>
  );
}
