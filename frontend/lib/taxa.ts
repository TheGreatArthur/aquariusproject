/**
 * Squelette évolutif et noms courants de l'arbre des poissons.
 *
 * Ordre des branches : classification phylogénétique des poissons osseux, Betancur-R. et al. 2017 (BMC Evolutionary
 * Biology 17: 162, https://pmc.ncbi.nlm.nih.gov/articles/PMC5501477/). Les polyptères (Cladistia) forment la lignée la
 * plus ancienne, hors des téléostéens ; viennent ensuite les ostéoglosses, les ostariophyses (cyprins, characins, puis
 * gymnotes et poissons-chats) et les percomorphes (gobies, anabantiformes, Ovalentaria, Eupercaria). Seuls les grands
 * groupes utiles à la lecture sont gardés (pas de super-ordres) ; à l'intérieur d'un ordre, les familles sont triées par
 * ordre alphabétique, faute de phylogénie détaillée pour toutes.
 * Les Ambassidae n'ont pas d'ordre (« incertae sedis » dans Ovalentaria, FishBase : « Ovalentaria/misc ») : ils
 * sont rattachés directement à Ovalentaria.
 */

export interface Branche {
  nom: string
  rang: 'racine' | 'clade' | 'ordre'
  enfants?: Branche[]
}

const ordre = (nom: string): Branche => ({ nom, rang: 'ordre' });

export const SQUELETTE: Branche = {
  nom: 'Actinopterygii', rang: 'racine', enfants: [
    ordre('Polypteriformes'),
    { nom: 'Teleostei', rang: 'clade', enfants: [
      ordre('Osteoglossiformes'),
      { nom: 'Ostariophysi', rang: 'clade', enfants: [
        ordre('Cypriniformes'), ordre('Characiformes'), ordre('Gymnotiformes'), ordre('Siluriformes'),
      ] },
      { nom: 'Percomorpha', rang: 'clade', enfants: [
        ordre('Gobiiformes'),
        ordre('Anabantiformes'),
        { nom: 'Ovalentaria', rang: 'clade', enfants: [
          ordre('Cichliformes'), ordre('Atheriniformes'), ordre('Beloniformes'), ordre('Cyprinodontiformes'),
        ] },
        { nom: 'Eupercaria', rang: 'clade', enfants: [ordre('Centrarchiformes'), ordre('Tetraodontiformes')] },
      ] },
    ] },
  ],
};

/** Nom courant [fr, en, ja] des groupes ; noms anglais des familles d'après FishBase */
export const NOMS: Record<string, [string, string, string]> = {
  // Grands groupes
  Actinopterygii: ['Poissons', 'Fish', '魚類'],
  Teleostei: ['Téléostéens', 'Teleosts', '真骨類'],
  Ostariophysi: ['Ostariophyses', 'Ostariophysans', '骨鰾類'],
  Percomorpha: ['Percomorphes', 'Percomorphs', 'スズキ系'],
  Ovalentaria: ['Cichlidés, killis et apparentés', 'Cichlids, killifish and kin', 'シクリッドとメダカの仲間'],
  Eupercaria: ['Perches et poissons-globes', 'Perches and puffers', 'スズキとフグの仲間'],
  // Ordres
  Polypteriformes: ['Polyptères', 'Bichirs', 'ポリプテルスの仲間'],
  Osteoglossiformes: ['Ostéoglosses', 'Bonytongues', 'アロワナの仲間'],
  Cypriniformes: ['Carpes, barbus et loches', 'Carps and loaches', 'コイの仲間'],
  Characiformes: ['Characins', 'Characins', 'カラシンの仲間'],
  Gymnotiformes: ['Poissons-couteaux américains', 'American knifefishes', 'デンキウナギの仲間'],
  Siluriformes: ['Poissons-chats', 'Catfishes', 'ナマズの仲間'],
  Gobiiformes: ['Gobies', 'Gobies', 'ハゼの仲間'],
  Anabantiformes: ['Gouramis et apparentés', 'Gouramis and kin', 'キノボリウオの仲間'],
  Cichliformes: ['Cichlidés', 'Cichlids', 'シクリッドの仲間'],
  Atheriniformes: ['Arcs-en-ciel et athérines', 'Rainbowfishes and silversides', 'トウゴロウイワシの仲間'],
  Beloniformes: ['Poissons de riz et demi-becs', 'Ricefishes and halfbeaks', 'ダツの仲間'],
  Cyprinodontiformes: ['Killis et vivipares', 'Killifishes and livebearers', 'カダヤシの仲間'],
  Centrarchiformes: ['Perches-soleil et apparentés', 'Sunfishes and kin', 'サンフィッシュの仲間'],
  Tetraodontiformes: ['Poissons-globes', 'Pufferfishes', 'フグの仲間'],
  // Familles
  Acestrorhamphidae: ['Tétras américains', 'American tetras', 'アメリカン・テトラ'],
  Adrianichthyidae: ['Poissons de riz', 'Ricefishes', 'メダカ科'],
  Alestidae: ['Tétras africains', 'African tetras', 'アフリカン・テトラ'],
  Ambassidae: ['Poissons de verre', 'Asiatic glassfishes', 'タカサゴイシモチ科'],
  Anabantidae: ['Perches grimpeuses', 'Climbing gouramies', 'キノボリウオ科'],
  Anostomidae: ['Anostomes', 'Toothed headstanders', 'アノストムス科'],
  Aplocheilidae: ['Killis d’Asie', 'Asian rivulines', 'アプロケイルス科'],
  Apteronotidae: ['Poissons-couteaux fantômes', 'Ghost knifefishes', 'アプテロノトゥス科'],
  Badidae: ['Badis', 'Chameleonfishes', 'バディス科'],
  Bedotiidae: ['Arcs-en-ciel de Madagascar', 'Madagascar rainbowfishes', 'ベドティア科'],
  Botiidae: ['Loches botia', 'Botiid loaches', 'ボティア科'],
  Callichthyidae: ['Corydoras et apparentés', 'Armoured catfishes', 'カリクティス科'],
  Centrarchidae: ['Perches-soleil', 'Sunfishes', 'サンフィッシュ科'],
  Channidae: ['Têtes-de-serpent', 'Snakeheads', 'タイワンドジョウ科'],
  Characidae: ['Characidés', 'Characins', 'カラシン科'],
  Chilodidae: ['Nageurs tête en bas', 'Headstanders', 'キロドゥス科'],
  Cichlidae: ['Cichlidés', 'Cichlids', 'シクリッド科'],
  Cobitidae: ['Loches épineuses', 'Spiny loaches', 'ドジョウ科'],
  Crenuchidae: ['Crenuchidés', 'South American darters', 'クレヌクス科'],
  Cyprinidae: ['Carpes et barbus', 'Carps and barbs', 'コイ科'],
  Cyprinodontidae: ['Cyprinodons', 'Pupfishes', 'キプリノドン科'],
  Danionidae: ['Danios et rasboras', 'Danionids', 'ダニオ科'],
  Doradidae: ['Poissons-chats épineux', 'Thorny catfishes', 'ドラス科'],
  Elassomatidae: ['Perches-soleil naines', 'Pygmy sunfishes', 'エラソマ科'],
  Eleotridae: ['Gobies dormeurs', 'Sleepers', 'カワアナゴ科'],
  Fundulidae: ['Fondules', 'Topminnows', 'フンドゥルス科'],
  Gasteropelecidae: ['Poissons-hachettes', 'Freshwater hatchetfishes', 'ガステロペレクス科'],
  Gastromyzontidae: ['Loches de torrent', 'Hillstream loaches', 'ガストロミゾン科'],
  Goodeidae: ['Goodéidés', 'Splitfins', 'グーデア科'],
  Gyrinocheilidae: ['Mangeurs d’algues', 'Algae eaters', 'ギリノケイルス科'],
  Helostomatidae: ['Gourami embrasseur', 'Kissing gourami', 'ヘロストマ科'],
  Lebiasinidae: ['Poissons-crayons', 'Pencilfishes', 'レビアシナ科'],
  Lepidarchidae: ['Lépidarchidés', 'Lepidarchids', 'レピダルクス科'],
  Leuciscidae: ['Vandoises et ménés', 'Minnows', 'ウグイ科'],
  Loricariidae: ['Plécos', 'Suckermouth catfishes', 'ロリカリア科'],
  Melanotaeniidae: ['Poissons arc-en-ciel', 'Rainbowfishes', 'メラノタエニア科'],
  Mochokidae: ['Synodontis', 'Squeakers', 'サカサナマズ科'],
  Mormyridae: ['Poissons-éléphants', 'Elephantfishes', 'モルミルス科'],
  Nandidae: ['Poissons-feuilles', 'Asian leaffishes', 'ナンダス科'],
  Nemacheilidae: ['Loches franches', 'Stone loaches', 'フクドジョウ科'],
  Nothobranchiidae: ['Killis africains', 'African rivulines', 'ノソブランキウス科'],
  Osphronemidae: ['Gouramis et combattants', 'Gouramies', 'オスフロネムス科'],
  Pangasiidae: ['Pangasius', 'Shark catfishes', 'パンガシウス科'],
  Pantodontidae: ['Poisson-papillon', 'Butterflyfish', 'パントドン科'],
  Pimelodidae: ['Pimélodes', 'Long-whiskered catfishes', 'ピメロドゥス科'],
  Poeciliidae: ['Vivipares', 'Livebearers', 'カダヤシ科'],
  Polypteridae: ['Polyptères', 'Bichirs', 'ポリプテルス科'],
  Procatopodidae: ['Killis lampe', 'Lampeyes', 'ランプアイ科'],
  Pseudomugilidae: ['Yeux-bleus', 'Blue eyes', 'シュードムギル科'],
  Rivulidae: ['Killis américains', 'New World rivulines', 'リヴルス科'],
  Serrasalmidae: ['Piranhas et pacus', 'Piranhas and pacus', 'セラサルムス科'],
  Siluridae: ['Silures', 'Sheatfishes', 'ナマズ科'],
  Stevardiidae: ['Stévardiidés', 'Stevardiids', 'ステバルディア科'],
  Tanichthyidae: ['Néons du pauvre', 'White cloud minnows', 'アカヒレ科'],
  Telmatherinidae: ['Arcs-en-ciel des Célèbes', 'Sailfin silversides', 'テルマテリナ科'],
  Tetraodontidae: ['Poissons-globes', 'Puffers', 'フグ科'],
  Zenarchopteridae: ['Demi-becs', 'Viviparous halfbeaks', 'ゼナルコプテルス科'],
};
