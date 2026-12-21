/**
 * Familles mises en avant sur la page d'accueil.
 * Photos du catalogue, avec leur crédit (celui de backend/data/fish_photos.json), affiché sous la mosaïque.
 * `nom` doit correspondre au nom de la famille en base (comparaison insensible à la casse).
 * `position` : point de la photo à garder visible quand la carte la recadre (object-position), là où est le poisson,
 * plutôt que le centre de la photo ; le bas des cartes est couvert par le texte.
 */

export const FEATURED_FAMILIES = [
  {
    // Néons et tétras américains, détachés des Characidae en 2024 (Melo et al.)
    nom: 'Acestrorhamphidae',
    image: '/images/paracheirodon-axelrodi-1.jpg',
    credit: {
      auteur: 'Henrique Pinto', licence: 'CC BY 2.0', licence_url: 'https://creativecommons.org/licenses/by/2.0',
      source: 'https://commons.wikimedia.org/wiki/File:Waking_up.jpg',
    },
    position: '45% 60%',
    description: 'Tétras et néons : petits poissons de banc, vifs et colorés.',
    en: 'Tetras and neons: small, lively and colourful shoaling fish.',
    ja: 'テトラとネオン：群れで泳ぐ、活発で色鮮やかな小型魚。',
  },
  {
    nom: 'Cichlidae américain',
    image: '/images/mikrogeophagus-ramirezi-1.jpg',
    credit: {
      auteur: 'Sven Kullander', licence: 'CC BY-SA 4.0', licence_url: 'https://creativecommons.org/licenses/by-sa/4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Mikrogeophagus_ramirezi_male.jpg',
    },
    position: '50% 60%',
    description: 'Scalaires, apistogrammas et discus, au comportement riche.',
    en: 'Angelfish, apistos and discus, with rich behaviour.',
    ja: 'エンゼルフィッシュ、アピストグラマ、ディスカス。行動が豊かな魚たち。',
  },
  {
    nom: 'Poeciliidae',
    image: '/images/xiphophorus-maculatus-1.jpg',
    credit: {
      auteur: 'Carlosar', licence: 'CC BY-SA 3.0', licence_url: 'https://creativecommons.org/licenses/by-sa/3.0',
      source: 'https://commons.wikimedia.org/wiki/File:Two_Xiphophorus_maculatus_in_aquarium.jpg',
    },
    position: '50% 30%',
    description: 'Guppys, platys et mollys : des vivipares faciles à maintenir.',
    en: 'Guppies, platies and mollies: easy livebearers.',
    ja: 'グッピー、プラティ、モーリー：飼いやすい卵胎生魚。',
  },
  {
    nom: 'Callichthyidae',
    image: '/images/corydoras-panda-1.jpg',
    credit: {
      auteur: 'PRODornenwolf', licence: 'CC BY 2.0', licence_url: 'https://creativecommons.org/licenses/by/2.0',
      source: 'https://commons.wikimedia.org/wiki/File:Corydoras_panda_Dornenwolf.jpg',
    },
    position: '25% 50%',
    description: 'Les corydoras, poissons-chats de fond grégaires et paisibles.',
    en: 'Corydoras, peaceful bottom-dwelling catfish that live in groups.',
    ja: 'コリドラス：群れで暮らす、おとなしい底生のナマズ。',
  },
  {
    nom: 'Osphronemidae',
    image: '/images/trichogaster-lalius-1.jpg',
    credit: {
      auteur: 'JanRehschuh', licence: 'CC BY-SA 3.0', licence_url: 'https://creativecommons.org/licenses/by-sa/3.0',
      source: 'https://commons.wikimedia.org/wiki/File:Zwergfadenfisch-M%C3%A4nnchen_Colisa_Lalia_male_P101001.JPG',
    },
    position: '45% 40%',
    description: 'Gouramis et combattants, capables de respirer l\'air.',
    en: 'Gouramis and bettas, able to breathe air.',
    ja: 'グラミーとベタ：空気呼吸ができる魚。',
  },
  {
    nom: 'Loricariidae',
    image: '/images/pterygoplichthys-joselimaianus-1.jpg',
    credit: {
      auteur: '5snake5', licence: 'CC BY-SA 4.0', licence_url: 'https://creativecommons.org/licenses/by-sa/4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Glyptoperichthys_joselimaianus_L-001.jpg',
    },
    position: '8% 50%',
    description: 'Ancistrus et plécos, brouteurs à bouche en ventouse.',
    en: 'Bristlenoses and plecos, grazers with sucker mouths.',
    ja: 'アンシストルスとプレコ：吸盤状の口でコケを食べる魚。',
  },
  {
    nom: 'Danionidae',
    image: '/images/trigonostigma-espei-1.jpg',
    credit: {
      auteur: 'AverageWalrus', licence: 'CC BY-SA 4.0', licence_url: 'https://creativecommons.org/licenses/by-sa/4.0',
      source: 'https://commons.wikimedia.org/wiki/File:Trigonostigma_espei_2023.jpg',
    },
    position: '40% 60%',
    description: 'Danios et rasboras, nageurs infatigables venus d\'Asie.',
    en: 'Danios and rasboras, tireless swimmers from Asia.',
    ja: 'ダニオとラスボラ：アジア生まれの疲れ知らずの泳ぎ手。',
  },
  {
    nom: 'Cichlidae africain',
    image: '/images/labidochromis-caeruleus-1.jpg',
    credit: {
      auteur: 'Chmee2', licence: 'CC BY 3.0', licence_url: 'https://creativecommons.org/licenses/by/3.0',
      source: 'https://commons.wikimedia.org/wiki/File:Labidochromis_caeruleus_in_Botanic_garden_in_Teplice.JPG',
    },
    position: '50% 50%',
    description: 'Cichlidés des grands lacs, éclatants et territoriaux.',
    en: 'Rift lake cichlids, brilliant and territorial.',
    ja: 'アフリカ大地溝帯の湖のシクリッド：鮮やかで縄張り意識が強い。',
  },
];

/** Lien vers la liste des poissons filtrée sur une famille */
export const familyHref = (nom: string) => `/poissons?famille=${encodeURIComponent(nom)}`;
