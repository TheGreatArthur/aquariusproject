'use client';

import Catalogue from '@/components/Catalogue';
import FishCard from '@/components/fish/FishCard';
import { matchesSearch } from '@/lib/fish';

const TEXTS = {
  title: ['Les poissons', 'Fish', '魚'],
  unit: ['espèces', 'species', '種'],
  search: ['Rechercher un poisson', 'Search for a fish', '魚を検索'],
  placeholder: ['Néon, Corydoras, Cichlidae, pacifique…', 'Neon, Corydoras, Cichlidae, Betta…',
    'ネオンテトラ、コリドラス、カラシン科、ベタ…'],
  filter: ['Filtrer par famille', 'Filter by family', '科で絞り込む'],
  all: ['Toutes les familles', 'All families', 'すべての科'],
  current: ['Famille :', 'Family:', '科：'],
  remove: ['Retirer le filtre de famille', 'Remove the family filter', '科の絞り込みを解除'],
  error: ['Impossible de charger les poissons pour le moment. Réessayez dans un instant.',
    'Could not load the fish right now. Try again in a moment.', '魚を読み込めませんでした。しばらくしてからもう一度お試しください。'],
  empty: ['Aucun poisson trouvé', 'No fish found', '該当する魚はいません'],
  emptyHint: ['Essayez un autre terme ou retirez un filtre.', 'Try another term or remove a filter.',
    '別の言葉で検索するか、絞り込みを解除してください。'],
};

// Familles présentes dans la liste, dans l'ordre alphabétique de leur nom affiché
const familles = (poissons, { term, locale }) => [...new Set(poissons.map((p) => p.nom_famille).filter(Boolean))]
  .sort((a, b) => term(a).localeCompare(term(b), locale));
const nomFamille = (nom, { term }) => term(nom);
const Card = ({ item, priority }) => <FishCard poisson={item} priority={priority}/>;

const parmi = (champ, valeurs) => (p) => valeurs.includes(p[champ]);

/**
 * Filtres du catalogue des poissons, sans nom scientifique : comportement, difficulté d'entretien (robustesse de la
 * fiche) et taille du bac (volume minimum). La famille reste un filtre d'adresse (cartes de l'accueil, arbre).
 */
const FILTRES = [
  { id: 'comportement', titre: ['Comportement', 'Temperament', '性格'], options: [
    { id: 'paisible', label: ['Paisible', 'Peaceful', 'おとなしい'], test: parmi('nom_comportement', ['pacifique']) },
    { id: 'peu-agressif', label: ['Peu agressif', 'Slightly aggressive', 'やや攻撃的'], test: parmi('nom_comportement', ['peu agressif']) },
    { id: 'territorial', label: ['Territorial', 'Territorial', '縄張り意識が強い'], test: parmi('nom_comportement', ['territorial']) },
    { id: 'agressif', label: ['Agressif ou prédateur', 'Aggressive or predator', '攻撃的・肉食'],
      test: parmi('nom_comportement', ['moyennement agressif', 'agressif', 'prédateur']) },
  ] },
  { id: 'difficulte', titre: ['Difficulté d’entretien', 'Care level', '飼育の難しさ'], options: [
    { id: 'facile', label: ['Facile', 'Easy', 'やさしい'], test: parmi('nom_robustesse', ['très robuste', 'robuste']) },
    { id: 'intermediaire', label: ['Intermédiaire', 'Intermediate', 'ふつう'], test: parmi('nom_robustesse', ['tolérant']) },
    { id: 'delicat', label: ['Délicat', 'Delicate', '難しい'], test: parmi('nom_robustesse', ['sensible', 'fragile']) },
  ] },
  { id: 'bac', titre: ['Taille du bac', 'Tank size', '水槽の大きさ'], options: [
    { id: 'petit', label: ['Petit bac · moins de 60 L', 'Small tank · under 60 L', '小型水槽・60 L 未満'], test: (p) => p.litrage_mini < 60 },
    { id: 'moyen', label: ['Bac moyen · 60 à 150 L', 'Medium tank · 60 to 150 L', '中型水槽・60〜150 L'],
      test: (p) => p.litrage_mini >= 60 && p.litrage_mini <= 150 },
    { id: 'grand', label: ['Grand bac · plus de 150 L', 'Large tank · over 150 L', '大型水槽・150 L 超'], test: (p) => p.litrage_mini > 150 },
  ] },
];

export default function PoissonsCatalogue () {
  return (
    <Catalogue api="/api/poissons" liste="poissons" param="famille" filterKey="nom_famille" filtres={FILTRES}
               options={familles} label={nomFamille} matches={matchesSearch} Card={Card} texts={TEXTS}
               lien={{ href: '/arbre', texte: ['Voir l’arbre des poissons', 'See the fish tree', '魚の分類ツリーを見る'] }}/>
  );
}
