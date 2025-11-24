import { SupportCard } from '../types';

// サポートカードデータ
export const supportCards: SupportCard[] = [
  // 回復系
  {
    id: 'support_001',
    name: 'ヒールポーション',
    type: 'support',
    description: 'ライフを500回復する。',
    effectType: 'heal',
    value: 500,
  },
  {
    id: 'support_002',
    name: '大回復の術',
    type: 'support',
    description: 'ライフを1000回復する。',
    effectType: 'heal',
    value: 1000,
  },
  {
    id: 'support_003',
    name: '奇跡の泉',
    type: 'support',
    description: 'ライフを1500回復する。',
    effectType: 'heal',
    value: 1500,
  },

  // 直接ダメージ系
  {
    id: 'support_004',
    name: 'ファイアボール',
    type: 'support',
    description: '相手に300ダメージを与える。',
    effectType: 'direct_damage',
    value: 300,
  },
  {
    id: 'support_005',
    name: 'ライトニング',
    type: 'support',
    description: '相手に500ダメージを与える。',
    effectType: 'direct_damage',
    value: 500,
  },
  {
    id: 'support_006',
    name: 'メテオストライク',
    type: 'support',
    description: '相手に800ダメージを与える。',
    effectType: 'direct_damage',
    value: 800,
  },

  // ドロー系
  {
    id: 'support_007',
    name: '知恵の書',
    type: 'support',
    description: 'カードを2枚ドローする。',
    effectType: 'draw',
    value: 2,
  },
  {
    id: 'support_008',
    name: '古代の図書館',
    type: 'support',
    description: 'カードを3枚ドローする。',
    effectType: 'draw',
    value: 3,
  },

  // 破壊系
  {
    id: 'support_009',
    name: '落雷',
    type: 'support',
    description: '相手のフィールドのカードを1枚破壊する。',
    effectType: 'destroy',
    value: 1,
  },
  {
    id: 'support_010',
    name: '大嵐',
    type: 'support',
    description: '相手のフィールドのカードを全て破壊する。',
    effectType: 'destroy',
    value: 99, // 全て
  },

  // 全体強化系
  {
    id: 'support_011',
    name: '勇気の叫び',
    type: 'support',
    description: '自分のフィールドの全キャラの攻撃力を200上げる。',
    effectType: 'buff_all',
    value: 200,
  },
  {
    id: 'support_012',
    name: '守りの祈り',
    type: 'support',
    description: '自分のフィールドの全キャラの防御力を200上げる。',
    effectType: 'buff_all',
    value: 200,
  },

  // 全体弱化系
  {
    id: 'support_013',
    name: '恐怖の霧',
    type: 'support',
    description: '相手のフィールドの全キャラの攻撃力を200下げる。',
    effectType: 'debuff_all',
    value: 200,
  },
  {
    id: 'support_014',
    name: '脆弱の呪い',
    type: 'support',
    description: '相手のフィールドの全キャラの防御力を200下げる。',
    effectType: 'debuff_all',
    value: 200,
  },
];

// IDでサポートカードを取得
export function getSupportById(id: string): SupportCard | undefined {
  return supportCards.find((card) => card.id === id);
}
