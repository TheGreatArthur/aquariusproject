/**
 * Mise en page par défaut
 */

import { Analytics } from '@vercel/analytics/next';
import { Instrument_Sans, Schibsted_Grotesk } from 'next/font/google';

import { I18nProvider } from '@/components/I18nProvider';
import Providers from '@/components/Providers';
import { SITE_URL } from '@/lib/site';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { THEME_SCRIPT } from '@/components/ThemeToggle';
import { localize } from '@/lib/i18n';
import { getI18n } from '@/lib/i18n-server';
import './globals.css';
import './theme.css';

// Titres en Schibsted Grotesk, texte en Instrument Sans (au lieu d'Inter + Space Grotesk, la paire par défaut des sites générés)
const body = Instrument_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const display = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

export async function generateMetadata () {
  const { t, path, locale } = await getI18n();
  return {
    // Les images de partage (opengraph-image.jpg, photo de chaque fiche) deviennent des adresses absolues
    metadataBase: new URL(SITE_URL),
    openGraph: { siteName: 'Aquarius', locale: t('fr_FR', 'en_GB', 'ja_JP'), type: 'website' },
    twitter: { card: 'summary_large_image' },
    title: {
      default: t('Aquarius · Catalogue et simulateur d\'aquarium d\'eau douce',
        'Aquarius · Freshwater aquarium catalogue and simulator', 'Aquarius · 淡水アクアリウムの図鑑とシミュレーター'),
      template: '%s · Aquarius',
    },
    description: t(
      'Catalogue de poissons d\'aquarium d\'eau douce et simulateur de compatibilité : '
        + 'paramètres d\'eau, population et cohabitation.',
      'Freshwater aquarium fish catalogue and compatibility simulator: water parameters, stocking and tankmates.',
      '淡水観賞魚の図鑑と相性シミュレーター：水質、飼育数、混泳をチェック。',
    ),
    // Adresse canonique sans paramètres (un catalogue filtré renvoie au catalogue), dans la langue de la page
    alternates: {
      canonical: localize(path, locale),
      languages: { fr: path, en: localize(path, 'en'), ja: localize(path, 'ja'), 'x-default': path },
    },
  };
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F6FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#050B12' },
  ],
};

export default async function RootLayout ({ children }) {
  const { locale, t } = await getI18n();
  return (
    <html lang={locale} className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* Thème choisi ou celui du système, appliqué avant le premier affichage */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}/>
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#contenu" className="skip-link">{t('Aller au contenu', 'Skip to content', '本文へ移動')}</a>
        <I18nProvider locale={locale}>
          <Providers>
            <SiteHeader/>
            <main id="contenu" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
            <SiteFooter/>
          </Providers>
        </I18nProvider>
        {/* Mesure d'audience Vercel, sans cookie (voir la page /cgu) */}
        <Analytics/>
      </body>
    </html>
  );
}
