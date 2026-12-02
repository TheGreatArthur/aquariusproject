import Fiche from './fiche';
import SpeciesUnavailable from '@/components/SpeciesUnavailable';
import { getI18n } from '@/lib/i18n-server';
import { descriptionHead, getSpecies } from '@/lib/species-server';

export async function generateMetadata ({ params }) {
  const { t } = await getI18n();
  const p = await getSpecies('invertebres', (await params).id);
  if (!p)
    return { title: t('Fiche invertébré', 'Invertebrate profile', '無脊椎動物の図鑑') };
  const image = p.images?.[0] && `/invertebrates/${p.images[0]}`;
  const title = p.nom_commun;
  const head = descriptionHead(p, p.famille);
  const description = t(`${head} : taille, volume minimum, paramètres d'eau, comportement, habitat naturel et `
    + 'maintenance en aquarium.', `${head}: size, minimum volume, water parameters, behaviour, natural habitat and `
    + 'aquarium care.', `${descriptionHead(p, p.famille, true)}：サイズ、最小水量、水質、行動、自然の生息地、水槽での飼育。`);
  // L'objet openGraph d'une fiche remplace celui du site : il reprend le titre et la description
  return { title, description, openGraph: { title, description, images: image ? [image] : undefined } };
}

export default async function InvertebrePage ({ params }) {
  const data = await getSpecies('invertebres', (await params).id);
  return data ? <Fiche data={data}/> : <SpeciesUnavailable catalogue="/invertebres"/>;
}
