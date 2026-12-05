'use client';

import Catalogue from '@/components/Catalogue';
import { useI18n } from '@/components/I18nProvider';
import PlantCard from '@/components/plants/PlantCard';
import { matchesPlantSearch, TYPES, typesPresents } from '@/lib/plants';

const TEXTS = {
  title: ['Les plantes', 'Plants', '水草'],
  unit: ['références', 'entries', '件'],
  search: ['Rechercher une plante', 'Search for a plant', '水草を検索'],
  placeholder: ['Anubias, mousse, Araceae, tige…', 'Anubias, moss, Araceae, stem…', 'アヌビアス、コケ、サトイモ科、有茎草…'],
  filter: ['Filtrer par port', 'Filter by growth form', '草姿で絞り込む'],
  all: ['Toutes', 'All', 'すべて'],
  current: ['Port :', 'Growth form:', '草姿：'],
  remove: ['Retirer le filtre de port', 'Remove the growth form filter', '草姿の絞り込みを解除'],
  error: ['Impossible de charger les plantes pour le moment. Réessayez dans un instant.',
    'Could not load the plants right now. Try again in a moment.', '水草を読み込めませんでした。しばらくしてからもう一度お試しください。'],
  empty: ['Aucune plante trouvée', 'No plant found', '該当する水草はありません'],
  emptyHint: ['Essayez un autre terme ou retirez un filtre.', 'Try another term or remove a filter.',
    '別の言葉で検索するか、絞り込みを解除してください。'],
};

const nomType = (key, { t }) => t(TYPES[key]?.filtre, TYPES[key]?.filter, TYPES[key]?.filterJa);
const Card = ({ item, priority }) => <PlantCard plante={item} priority={priority}/>;

const parmi = (champ, valeurs) => (p) => valeurs.includes(p[champ]);
const place = (position) => (p) => (p.positions ?? []).includes(position);

/**
 * Filtres du catalogue des plantes : difficulté, lumière minimale, besoin en CO₂, emplacement dans le bac et port.
 * Le port reste aussi un filtre d'adresse (?type=…).
 */
const FILTRES = [
  { id: 'difficulte', titre: ['Difficulté', 'Difficulty', '難しさ'], options: [
    { id: 'facile', label: ['Facile', 'Easy', 'やさしい'], test: parmi('difficulte', ['très facile', 'facile']) },
    { id: 'intermediaire', label: ['Intermédiaire', 'Intermediate', 'ふつう'], test: parmi('difficulte', ['moyenne']) },
    { id: 'delicate', label: ['Délicate', 'Delicate', '難しい'], test: parmi('difficulte', ['difficile', 'très difficile']) },
  ] },
  { id: 'lumiere', titre: ['Lumière', 'Light', '光量'], options: [
    { id: 'faible', label: ['Faible suffit', 'Low is enough', '弱くてよい'], test: parmi('lumiere_mini', ['faible']) },
    { id: 'moyenne', label: ['Moyenne', 'Medium', '中程度'], test: parmi('lumiere_mini', ['moyenne']) },
    { id: 'forte', label: ['Forte', 'High', '強い'], test: parmi('lumiere_mini', ['forte']) },
  ] },
  { id: 'co2', titre: ['CO₂', 'CO₂', 'CO₂'], options: [
    { id: 'sans', label: ['Sans CO₂', 'No CO₂', 'CO₂ なし'], test: parmi('co2', ['faible']) },
    { id: 'moyen', label: ['CO₂ moyen', 'Some CO₂', 'CO₂ 中程度'], test: parmi('co2', ['moyen']) },
    { id: 'eleve', label: ['CO₂ élevé', 'High CO₂', 'CO₂ 多め'], test: parmi('co2', ['élevé']) },
  ] },
  { id: 'emplacement', titre: ['Emplacement dans le bac', 'Place in the tank', '配置'], options: [
    { id: 'premier', label: ['Premier plan', 'Foreground', '前景'], test: place('premier plan') },
    { id: 'milieu', label: ['Plan intermédiaire', 'Midground', '中景'], test: place('plan intermédiaire') },
    { id: 'arriere', label: ['Arrière-plan', 'Background', '後景'], test: place('arrière-plan') },
    { id: 'surface', label: ['En surface', 'On the surface', '水面'], test: place('en surface') },
    { id: 'decor', label: ['Sur le décor', 'On rocks and wood', '流木・石に活着'], test: place('sur le décor') },
  ] },
  { id: 'port', titre: ['Port', 'Growth form', '草姿'], options: Object.entries(TYPES).map(([cle, ty]) => (
    { id: cle, label: [ty.filtre, ty.filter, ty.filterJa], test: (p) => p.type === cle })) },
];

export default function PlantesCatalogue () {
  const { t } = useI18n();
  return (
    <Catalogue api="/api/plantes" liste="plantes" param="type" filterKey="type" sort filtres={FILTRES}
               options={typesPresents} label={nomType} matches={matchesPlantSearch} Card={Card} texts={TEXTS}>
      <p className="mt-12 text-xs text-muted">
        {t('Paramètres de culture : Flowgrow. Hauteur : Tropica, à défaut Flowgrow ; besoin en CO₂ : Tropica, à défaut '
          + 'déduit de la concentration conseillée par Flowgrow. Noms français : noms vernaculaires de GBIF et Wikidata. '
          + 'Classification et statut UICN : GBIF. Aire d\'origine : liste mondiale des plantes vasculaires de Kew (WCVP) '
          + 'et observations GBIF. Photos : Wikimedia Commons et iNaturalist, sous licence libre, avec leurs auteurs '
          + 'sur chaque fiche.',
        'Growing parameters: Flowgrow. Height: Tropica, else Flowgrow; CO₂ needs: Tropica, else derived from the '
          + 'concentration Flowgrow recommends. French names: GBIF and Wikidata vernacular names. Classification and '
          + 'IUCN status: GBIF. Native range: Kew World Checklist of Vascular Plants (WCVP) and GBIF observations. '
          + 'Photos: Wikimedia Commons and iNaturalist, under free licences, credited on each profile.',
        '育成データ：Flowgrow。草丈：Tropica、なければ Flowgrow。CO₂ の必要量：Tropica、なければ Flowgrow の推奨濃度から算出。'
          + 'フランス語名：GBIF と Wikidata の通称。分類と IUCN のステータス：GBIF。原産地：キュー王立植物園の世界維管束植物チェックリスト（WCVP）'
          + 'と GBIF の観察記録。写真：Wikimedia Commons と iNaturalist の自由ライセンス写真（各ページに撮影者を記載）。')}
      </p>
    </Catalogue>
  );
}
