import PageHeader from '@/components/PageHeader';
import FishTree from '@/components/tree/FishTree';
import { getI18n } from '@/lib/i18n-server';

// Page d'essai : hors du menu et du plan du site, et non indexée tant qu'elle n'est pas validée
export async function generateMetadata () {
  const { t } = await getI18n();
  return {
    title: t('Arbre des poissons', 'Fish tree', '魚の分類ツリー'),
    description: t('Les poissons du catalogue rangés par ordre, famille et genre, dans un arbre à explorer.',
      'The catalogue fish arranged by order, family and genus, in a tree to explore.',
      'カタログの魚を目・科・属ごとに並べた、たどれるツリー。'),
    robots: { index: false, follow: false },
  };
}

export default async function ArbrePage () {
  const { t } = await getI18n();
  return (
    <>
      <PageHeader title={t('Arbre des poissons', 'Fish tree', '魚の分類ツリー')}/>
      <section className="container pb-24">
        <FishTree/>
      </section>
    </>
  );
}
