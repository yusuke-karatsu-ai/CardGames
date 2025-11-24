import { Card } from '../types';
import { characterCards, getCharacterById, getCharactersByAttribute } from './characters';
import { equipmentCards, getEquipmentById } from './equipment';
import { supportCards, getSupportById } from './support';

// 全カードを取得
export function getAllCards(): Card[] {
  return [...characterCards, ...equipmentCards, ...supportCards];
}

// IDでカードを取得
export function getCardById(id: string): Card | undefined {
  return (
    getCharacterById(id) ||
    getEquipmentById(id) ||
    getSupportById(id)
  );
}

// デッキを生成（ランダム）
export function generateRandomDeck(size: number = 30): Card[] {
  const deck: Card[] = [];
  const allCards = getAllCards();

  // キャラクターカードを優先的に追加（約60%）
  const characterCount = Math.floor(size * 0.6);
  for (let i = 0; i < characterCount; i++) {
    const randomIndex = Math.floor(Math.random() * characterCards.length);
    deck.push({ ...characterCards[randomIndex] });
  }

  // 装備カード（約20%）
  const equipmentCount = Math.floor(size * 0.2);
  for (let i = 0; i < equipmentCount; i++) {
    const randomIndex = Math.floor(Math.random() * equipmentCards.length);
    deck.push({ ...equipmentCards[randomIndex] });
  }

  // サポートカード（残り）
  const supportCount = size - characterCount - equipmentCount;
  for (let i = 0; i < supportCount; i++) {
    const randomIndex = Math.floor(Math.random() * supportCards.length);
    deck.push({ ...supportCards[randomIndex] });
  }

  // シャッフル
  return shuffleDeck(deck);
}

// デッキをシャッフル
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export {
  characterCards,
  equipmentCards,
  supportCards,
  getCharacterById,
  getCharactersByAttribute,
  getEquipmentById,
  getSupportById,
};
