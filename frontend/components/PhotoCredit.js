'use client';

import { useI18n } from '@/components/I18nProvider';

// Liens hauts d'au moins 24 px (py-1) : faciles à toucher sur téléphone malgré le petit texte
const LIEN = 'inline-block py-1 underline-offset-4 hover:text-accent-glow hover:underline';

/** Auteur et licence d'une photo, avec les liens vers sa page source et sa licence : { auteur, licence, licence_url, source } */
export function CreditLinks ({ credit }) {
  return (
    <>
      <a href={credit.source} target="_blank" rel="noopener noreferrer" className={LIEN}>{credit.auteur}</a>
      {', '}
      {credit.licence_url ? (
        <a href={credit.licence_url} target="_blank" rel="noopener noreferrer license" className={LIEN}>{credit.licence}</a>
      ) : credit.licence}
      {credit.source?.startsWith('https://commons.wikimedia.org/') && ', via Wikimedia Commons'}
      {credit.source?.startsWith('https://www.inaturalist.org/') && ', via iNaturalist'}
      {credit.source?.startsWith('https://www.flickr.com/') && ', via Flickr'}
    </>
  );
}

/** Crédit d'une seule photo, sur une ligne « Photo : auteur, licence » */
export default function PhotoCredit ({ credit, className = 'mt-2 text-xs text-muted' }) {
  const { t } = useI18n();
  return (
    <p className={className}>
      {t('Photo :', 'Photo:', '写真：')} <CreditLinks credit={credit}/>
    </p>
  );
}

/**
 * Crédits de toutes les photos d'une fiche, en bas de page avec les sources plutôt que sous la photo : numérotés dans
 * l'ordre des vignettes quand il y en a plusieurs
 */
export function PhotoCredits ({ credits }) {
  const { t } = useI18n();
  const liste = (credits ?? []).filter((c) => c?.auteur);
  if (!liste.length)
    return null;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-4 text-xs text-muted">
      <span>{liste.length > 1 ? t('Photos :', 'Photos:', '写真：') : t('Photo :', 'Photo:', '写真：')}</span>
      {liste.map((c, i) => (
        <span key={`${c.source}-${i}`}>
          {liste.length > 1 && `${i + 1}. `}<CreditLinks credit={c}/>
        </span>
      ))}
    </p>
  );
}
