import { CharacterCard } from '../types';

// キャラクターカードデータ
export const characterCards: CharacterCard[] = [
  // 白属性のキャラクター
  {
    id: 'char_white_001',
    name: 'ひかりの妖精',
    type: 'character',
    attribute: 'white',
    attack: 300,
    defense: 400,
    description: '光を操る小さな妖精。癒しの力を持つ。',
    specialAbility: {
      type: 'heal_on_attack',
      name: '癒しの光',
      description: '攻撃時に自分のライフを100回復する',
      value: 100,
    },
  },
  {
    id: 'char_white_002',
    name: '聖なる騎士',
    type: 'character',
    attribute: 'white',
    attack: 500,
    defense: 500,
    description: '正義を守る聖騎士。バランスの取れた能力。',
  },
  {
    id: 'char_white_003',
    name: '天使の使い',
    type: 'character',
    attribute: 'white',
    attack: 400,
    defense: 600,
    description: '天界からの使者。防御に優れる。',
    specialAbility: {
      type: 'shield',
      name: '聖なる盾',
      description: '受けるダメージを100軽減する',
      value: 100,
    },
  },

  // 黒属性のキャラクター
  {
    id: 'char_black_001',
    name: 'ダークシャドウ',
    type: 'character',
    attribute: 'black',
    attack: 600,
    defense: 200,
    description: '闇から生まれた影の戦士。攻撃に特化。',
    specialAbility: {
      type: 'pierce',
      name: '闇の貫通',
      description: '敵の守備力を無視してダメージを与える',
    },
  },
  {
    id: 'char_black_002',
    name: '死神の弟子',
    type: 'character',
    attribute: 'black',
    attack: 550,
    defense: 300,
    description: '死神に仕える若き弟子。',
  },
  {
    id: 'char_black_003',
    name: '闇の魔術師',
    type: 'character',
    attribute: 'black',
    attack: 500,
    defense: 350,
    description: '闘属性の魔法を操る魔術師。',
    specialAbility: {
      type: 'drain',
      name: '生命吸収',
      description: '与えたダメージの30%を回復する',
      value: 30,
    },
  },

  // 赤属性のキャラクター
  {
    id: 'char_red_001',
    name: '炎の剣士',
    type: 'character',
    attribute: 'red',
    attack: 550,
    defense: 300,
    description: '炎を纏う剣士。攻撃的なスタイル。',
    specialAbility: {
      type: 'double_attack',
      name: '炎の連撃',
      description: '2回連続で攻撃する',
    },
  },
  {
    id: 'char_red_002',
    name: '火の精霊',
    type: 'character',
    attribute: 'red',
    attack: 450,
    defense: 350,
    description: '火を司る精霊。',
  },
  {
    id: 'char_red_003',
    name: 'ドラゴンキッド',
    type: 'character',
    attribute: 'red',
    attack: 600,
    defense: 400,
    description: '小さなドラゴンの子供。成長が期待される。',
  },

  // 青属性のキャラクター
  {
    id: 'char_blue_001',
    name: '水の魔女',
    type: 'character',
    attribute: 'blue',
    attack: 400,
    defense: 500,
    description: '水を操る魔女。相手を弱体化させる。',
    specialAbility: {
      type: 'weaken',
      name: '凍結の呪い',
      description: '相手の攻撃力を100下げる',
      value: 100,
    },
  },
  {
    id: 'char_blue_002',
    name: '海の戦士',
    type: 'character',
    attribute: 'blue',
    attack: 500,
    defense: 450,
    description: '海底から現れた戦士。',
  },
  {
    id: 'char_blue_003',
    name: '氷の精霊',
    type: 'character',
    attribute: 'blue',
    attack: 350,
    defense: 600,
    description: '氷を司る精霊。防御が高い。',
    specialAbility: {
      type: 'counter',
      name: '氷の反撃',
      description: '攻撃を受けた時、200ダメージを与える',
      value: 200,
    },
  },

  // 黄属性のキャラクター
  {
    id: 'char_yellow_001',
    name: '雷の獣',
    type: 'character',
    attribute: 'yellow',
    attack: 550,
    defense: 350,
    description: '雷を纏う獣。素早い攻撃が得意。',
  },
  {
    id: 'char_yellow_002',
    name: '稲妻の騎士',
    type: 'character',
    attribute: 'yellow',
    attack: 500,
    defense: 400,
    description: '稲妻の力を持つ騎士。',
    specialAbility: {
      type: 'pierce',
      name: '稲妻の剣',
      description: '敵の守備力を無視してダメージを与える',
    },
  },
  {
    id: 'char_yellow_003',
    name: '光速のランナー',
    type: 'character',
    attribute: 'yellow',
    attack: 450,
    defense: 300,
    description: '光の速さで走る少年。',
    specialAbility: {
      type: 'double_attack',
      name: 'ダブルラッシュ',
      description: '2回連続で攻撃する',
    },
  },

  // 緑属性のキャラクター
  {
    id: 'char_green_001',
    name: '森の守護者',
    type: 'character',
    attribute: 'green',
    attack: 400,
    defense: 550,
    description: '森を守る精霊。味方を強化する。',
    specialAbility: {
      type: 'boost',
      name: '自然の恵み',
      description: '同属性の味方の攻撃力を100上げる',
      value: 100,
    },
  },
  {
    id: 'char_green_002',
    name: '大地の巨人',
    type: 'character',
    attribute: 'green',
    attack: 350,
    defense: 650,
    description: '大地から生まれた巨人。防御が非常に高い。',
  },
  {
    id: 'char_green_003',
    name: '花の妖精',
    type: 'character',
    attribute: 'green',
    attack: 300,
    defense: 400,
    description: '花を愛する小さな妖精。',
    specialAbility: {
      type: 'heal_on_attack',
      name: '花の癒し',
      description: '攻撃時に自分のライフを150回復する',
      value: 150,
    },
  },
];

// IDでキャラクターを取得
export function getCharacterById(id: string): CharacterCard | undefined {
  return characterCards.find((card) => card.id === id);
}

// 属性でキャラクターをフィルタ
export function getCharactersByAttribute(attribute: string): CharacterCard[] {
  return characterCards.filter((card) => card.attribute === attribute);
}
