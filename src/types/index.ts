// カードの属性
export type Attribute = 'white' | 'black' | 'red' | 'blue' | 'yellow' | 'green';

// 属性の日本語名
export const AttributeNames: Record<Attribute, string> = {
  white: '白',
  black: '黒',
  red: '赤',
  blue: '青',
  yellow: '黄',
  green: '緑',
};

// カードの種類
export type CardType = 'character' | 'equipment' | 'support';

// 特殊能力の種類
export type SpecialAbilityType =
  | 'pierce'           // 貫通（守備力を無視）
  | 'double_attack'    // 二回攻撃
  | 'heal_on_attack'   // 攻撃時回復
  | 'counter'          // カウンター（攻撃された時反撃）
  | 'shield'           // シールド（ダメージ軽減）
  | 'drain'            // 吸収（与えたダメージの一部を回復）
  | 'boost'            // ブースト（同属性の味方を強化）
  | 'weaken';          // 弱化（敵の攻撃力を下げる）

// 特殊能力
export interface SpecialAbility {
  type: SpecialAbilityType;
  name: string;
  description: string;
  value?: number; // 効果の数値（ダメージ量、回復量など）
}

// 基本カードインターフェース
export interface BaseCard {
  id: string;
  name: string;
  type: CardType;
  description: string;
}

// キャラクターカード
export interface CharacterCard extends BaseCard {
  type: 'character';
  attribute: Attribute;
  attack: number;
  defense: number;
  specialAbility?: SpecialAbility;
}

// 装備カードの効果タイプ
export type EquipmentEffectType =
  | 'attack_boost'     // 攻撃力アップ
  | 'defense_boost'    // 防御力アップ
  | 'grant_ability';   // 特殊能力を付与

// 装備カード
export interface EquipmentCard extends BaseCard {
  type: 'equipment';
  effectType: EquipmentEffectType;
  attackBonus: number;
  defenseBonus: number;
  grantedAbility?: SpecialAbility;
  compatibleAttributes?: Attribute[]; // 装備可能な属性（未指定なら全属性可）
}

// サポートカードの効果タイプ
export type SupportEffectType =
  | 'heal'             // ライフ回復
  | 'direct_damage'    // 直接ダメージ
  | 'draw'             // カードドロー
  | 'destroy'          // カード破壊
  | 'buff_all'         // 全体強化
  | 'debuff_all';      // 全体弱化

// サポートカード
export interface SupportCard extends BaseCard {
  type: 'support';
  effectType: SupportEffectType;
  value: number; // 効果値（回復量、ダメージ量など）
}

// カード全般
export type Card = CharacterCard | EquipmentCard | SupportCard;

// フィールド上のキャラクター（装備付き）
export interface FieldCharacter {
  character: CharacterCard;
  equipment?: EquipmentCard;
  canAttack: boolean; // このターン攻撃可能か
}

// プレーヤーの状態
export interface Player {
  name: string;
  lifePoints: number;
  deck: Card[];
  hand: Card[];
  field: FieldCharacter[]; // フィールドに出ているキャラクター（最大3体）
  graveyard: Card[]; // 墓地
}

// ゲームの状態
export interface GameState {
  players: [Player, Player];
  currentPlayerIndex: number;
  turnCount: number;
  maxTurns: number;
  phase: GamePhase;
  isGameOver: boolean;
  winner?: number; // 勝者のインデックス
}

// ゲームフェーズ
export type GamePhase =
  | 'draw'        // ドローフェーズ
  | 'main'        // メインフェーズ（カードを出す、装備する）
  | 'battle'      // バトルフェーズ
  | 'end';        // エンドフェーズ

// ゲーム設定
export const GAME_CONFIG = {
  INITIAL_LIFE_POINTS: 5000,
  MAX_TURNS: 50,
  MIN_DECK_SIZE: 30,
  MAX_DECK_SIZE: 40,
  INITIAL_HAND_SIZE: 5,
  MAX_HAND_SIZE: 7,
  MAX_FIELD_SIZE: 3,
  DRAW_PER_TURN: 1,
};

// アクションタイプ
export type ActionType =
  | 'summon'       // キャラクター召喚
  | 'equip'        // 装備を付ける
  | 'use_support'  // サポートカード使用
  | 'attack'       // 攻撃
  | 'direct_attack'// 直接攻撃
  | 'end_phase'    // フェーズ終了
  | 'end_turn';    // ターン終了
