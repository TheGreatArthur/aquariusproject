import Link from 'next/link';
import { Clock } from 'lucide-react';

import Texte from '@/components/cours/Texte';
import PageHeader from '@/components/PageHeader';
import Reveal from '@/components/Reveal';
import { listeDesCours } from '@/content/cours';
import { getI18n } from '@/lib/i18n-server';
import { tempsDeLecture } from '@/lib/cours/texte';

export async function generateMetadata () {
  const { t } = await getI18n();
  return {
    title: t('Guide pratique', 'Practical guide', '実践ガイド'),
    description: t('Six cours pour bien démarrer en aquariophilie d\'eau douce : cycle de l\'azote, paramètres de l\'eau, '
      + 'équipement, plantes et décor, entretien, accueil des poissons.', 'Six lessons to get started in freshwater '
      + 'fishkeeping: nitrogen cycle, water parameters, equipment, plants and hardscape, maintenance, adding fish.', '淡水アクアリウムを始めるための6つのレッスン：窒素循環、水質、器具、水草とレイアウト、メンテナンス、'
      + '魚の迎え入れ。'),
  };
}

export default async function GuidePratique () {
  const { t, href, locale } = await getI18n();
  return (
    <>
      <PageHeader eyebrow={t('Guide pratique', 'Practical guide', '実践ガイド')} title={t('Les bases de l\'aquariophilie', 'Fishkeeping basics', 'アクアリウムの基本')}>
        {t('Six cours à lire dans l\'ordre pour démarrer un bac d\'eau douce, avec des schémas, des calculateurs et '
          + 'les sources de chaque chiffre.', 'Six lessons to read in order to start a freshwater tank, with diagrams, '
          + 'calculators and the source of every figure.', '淡水水槽を始めるために順番に読む6つのレッスン。図解、計算ツール、すべての数値の出典つき。')}
      </PageHeader>

      <section className="container" aria-label={t('Cours', 'Lessons', 'レッスン')}>
        {/* Les cours se lisent dans l'ordre : une liste numérotée plutôt qu'une grille de cartes identiques */}
        <ol className="max-w-3xl space-y-2">
          {listeDesCours(locale).map((cours, i) => (
            <Reveal as="li" key={cours.slug} delay={i * 0.04}>
              <Link href={href(`/cours/${cours.slug}`)}
                    className="group grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 py-5 sm:grid-cols-[4rem_minmax(0,1fr)]">
                <span className="font-display text-4xl font-semibold leading-none tabular-nums text-accent sm:text-5xl">{i + 1}</span>
                <div>
                  <h2 className="text-xl font-semibold transition group-hover:text-accent-glow sm:text-2xl">{cours.titre}</h2>
                  <p className="mt-2 text-muted"><Texte>{cours.resume}</Texte></p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                    <Clock className="h-3.5 w-3.5"/> {tempsDeLecture(cours, locale)}&nbsp;{t('min de lecture', 'min read', '分で読めます')}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </ol>

        <p className="mt-10 max-w-2xl text-sm text-muted">
          {t('Le ', 'The ', '')}
          <Link href={href('/simulation')} className="text-accent-glow hover:underline">{t('simulateur', 'simulator', 'シミュレーター')}</Link>
          {t(' vérifie l\'eau, la population et les cohabitations de votre future sélection.',
            ' checks the water, stocking and tankmates of your future selection.',
            'が、選んだ生体の水質、飼育数、混泳相性をチェックします。')}
        </p>
      </section>
    </>
  );
}
