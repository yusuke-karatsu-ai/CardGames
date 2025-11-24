import { EquipmentCard } from '../types';

// 装備カードデータ
export const equipmentCards: EquipmentCard[] = [
  // 攻撃力アップ装備
  {
    id: 'equip_001',
    name: '鋼の剣',
    type: 'equipment',
    description: '攻撃力を200上げる基本的な剣。',
    effectType: 'attack_boost',
    attackBonus: 200,
    defenseBonus: 0,
  },
  {
    id: 'equip_002',
    name: '炎の剣',
    type: 'equipment',
    description: '炎を纏う剣。攻撃力を300上げる。',
    effectType: 'attack_boost',
    attackBonus: 300,
    defenseBonus: 0,
    compatibleAttributes: ['red'],
  },
  {
    id: 'equip_003',
    name: '雷神の槍',
    type: 'equipment',
    description: '雷の力を宿す槍。攻撃力を350上げる。',
    effectType: 'attack_boost',
    attackBonus: 350,
    defenseBonus: 0,
    compatibleAttributes: ['yellow'],
  },

  // 防御力アップ装備
  {
    id: 'equip_004',
    name: '鉄の盾',
    type: 'equipment',
    description: '防御力を200上げる基本的な盾。',
    effectType: 'defense_boost',
    attackBonus: 0,
    defenseBonus: 200,
  },
  {
    id: 'equip_005',
    name: '聖なる鎧',
    type: 'equipment',
    description: '聖なる力で守る鎧。防御力を300上げる。',
    effectType: 'defense_boost',
    attackBonus: 0,
    defenseBonus: 300,
    compatibleAttributes: ['white'],
  },
  {
    id: 'equip_006',
    name: '大地の盾',
    type: 'equipment',
    description: '大地の力を持つ盾。防御力を350上げる。',
    effectType: 'defense_boost',
    attackBonus: 0,
    defenseBonus: 350,
    compatibleAttributes: ['green'],
  },

  // バランス型装備
  {
    id: 'equip_007',
    name: '戦士のマント',
    type: 'equipment',
    description: '攻撃と防御を少しずつ上げるマント。',
    effectType: 'attack_boost',
    attackBonus: 150,
    defenseBonus: 150,
  },
  {
    id: 'equip_008',
    name: '闇のローブ',
    type: 'equipment',
    description: '闘属性専用。攻撃力250、防御力100上げる。',
    effectType: 'attack_boost',
    attackBonus: 250,
    defenseBonus: 100,
    compatibleAttributes: ['black'],
  },
  {
    id: 'equip_009',
    name: '水晶の杖',
    type: 'equipment',
    description: '水属性専用。攻撃力200、防御力200上げる。',
    effectType: 'attack_boost',
    attackBonus: 200,
    defenseBonus: 200,
    compatibleAttributes: ['blue'],
  },

  // 特殊能力付与装備
  {
    id: 'equip_010',
    name: '吸血の刃',
    type: 'equipment',
    description: 'ダメージの一部を回復する能力を付与する。',
    effectType: 'grant_ability',
    attackBonus: 100,
    defenseBonus: 0,
    grantedAbility: {
      type: 'drain',
      name: '生命吸収',
      description: '与えたダメージの20%を回復する',
      value: 20,
    },
  },
  {
    id: 'equip_011',
    name: '貫通の矢',
    type: 'equipment',
    description: '防御を無視して攻撃できる能力を付与する。',
    effectType: 'grant_ability',
    attackBonus: 150,
    defenseBonus: 0,
    grantedAbility: {
      type: 'pierce',
      name: '貫通攻撃',
      description: '敵の守備力を無視してダメージを与える',
    },
  },
  {
    id: 'equip_012',
    name: '反撃の鎧',
    type: 'equipment',
    description: '攻撃を受けた時に反撃する能力を付与する。',
    effectType: 'grant_ability',
    attackBonus: 0,
    defenseBonus: 150,
    grantedAbility: {
      type: 'counter',
      name: 'カウンター',
      description: '攻撃を受けた時、150ダメージを与える',
      value: 150,
    },
  },
];

// IDで装備を取得
export function getEquipmentById(id: string): EquipmentCard | undefined {
  return equipmentCards.find((card) => card.id === id);
}
