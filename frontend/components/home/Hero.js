import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { getI18n } from '@/lib/i18n-server';

/**
 * Haut de l'accueil : photo d'aquascape fondue dans le fond sombre, titre et actions par-dessus.
 * Affiché d'emblée, sans apparition animée : le titre ne dépend plus du chargement du JavaScript.
 */
export default async function Hero () {
  const { t, href } = await getI18n();
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-24">
      {/* Photo d'aquascape, fondue dans le fond sombre */}
      <div className="absolute inset-y-0 right-0 -z-20 w-full md:w-[68%]">
        <Image
          src="/hero-aquascape.jpg"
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

          <p className="mt-6 max-w-xl text-lg text-muted">
            {t('Choisissez vos poissons selon le volume et l\'eau de votre bac. Aquarius signale les cohabitations '
              + 'à risque avant l\'achat.',
            'Choose your fish for the volume and water of your tank. Aquarius flags risky tankmates before you buy.',
            '水槽の容量と水質に合わせて魚を選びましょう。Aquarius は購入前に相性の悪い組み合わせを知らせます。')}
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={href('/simulation')} className="btn-primary !px-6 !py-3 text-base">
              {t('Simuler un bac', 'Plan a tank', '水槽をシミュレート')} <ArrowRight className="h-4 w-4"/>
            </Link>
            <Link href={href('/poissons')} className="btn-ghost !px-6 !py-3 text-base">
              {t('Explorer les espèces', 'Explore the species', '種を探す')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
