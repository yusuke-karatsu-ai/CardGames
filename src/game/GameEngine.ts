import {
  GameState,
  Player,
  Card,
  CharacterCard,
  EquipmentCard,
  SupportCard,
  FieldCharacter,
  GamePhase,
  GAME_CONFIG,
  AttributeNames,
} from '../types';
import { generateRandomDeck, shuffleDeck } from '../cards';

export class GameEngine {
  private state: GameState;

  constructor(player1Name: string, player2Name: string) {
    this.state = this.initializeGame(player1Name, player2Name);
  }

  // ゲームの初期化
  private initializeGame(player1Name: string, player2Name: string): GameState {
    const player1 = this.createPlayer(player1Name);
    const player2 = this.createPlayer(player2Name);

    return {
      players: [player1, player2],
      currentPlayerIndex: 0,
      turnCount: 1,
      maxTurns: GAME_CONFIG.MAX_TURNS,
      phase: 'draw',
      isGameOver: false,
    };
  }

  // プレーヤーの作成
  private createPlayer(name: string): Player {
    const deck = generateRandomDeck(GAME_CONFIG.MIN_DECK_SIZE);
    const hand: Card[] = [];

    // 初期手札を引く
    for (let i = 0; i < GAME_CONFIG.INITIAL_HAND_SIZE; i++) {
      const card = deck.pop();
      if (card) hand.push(card);
    }

    return {
      name,
      lifePoints: GAME_CONFIG.INITIAL_LIFE_POINTS,
      deck,
      hand,
      field: [],
      graveyard: [],
    };
  }

  // 現在のプレーヤーを取得
  getCurrentPlayer(): Player {
    return this.state.players[this.state.currentPlayerIndex];
  }

  // 相手プレーヤーを取得
  getOpponent(): Player {
    return this.state.players[1 - this.state.currentPlayerIndex];
  }

  // ゲーム状態を取得
  getState(): GameState {
    return this.state;
  }

  // カードをドロー
  drawCard(player: Player): Card | null {
    if (player.deck.length === 0) {
      return null;
    }

    const card = player.deck.pop()!;
    if (player.hand.length < GAME_CONFIG.MAX_HAND_SIZE) {
      player.hand.push(card);
      return card;
    }
    // 手札が満杯の場合、墓地に送る
    player.graveyard.push(card);
    return card;
  }

  // ドローフェーズの処理
  processDrawPhase(): Card | null {
    const player = this.getCurrentPlayer();
    const drawnCard = this.drawCard(player);
    this.state.phase = 'main';
    return drawnCard;
  }

  // キャラクターを召喚
  summonCharacter(handIndex: number): boolean {
    const player = this.getCurrentPlayer();
    const card = player.hand[handIndex];

    if (!card || card.type !== 'character') {
      return false;
    }

    if (player.field.length >= GAME_CONFIG.MAX_FIELD_SIZE) {
      return false;
    }

    // 手札から削除してフィールドに追加
    player.hand.splice(handIndex, 1);
    player.field.push({
      character: card as CharacterCard,
      canAttack: false, // 召喚したターンは攻撃不可
    });

    return true;
  }

  // 装備を付ける
  equipCard(handIndex: number, fieldIndex: number): boolean {
    const player = this.getCurrentPlayer();
    const card = player.hand[handIndex];
    const fieldCharacter = player.field[fieldIndex];

    if (!card || card.type !== 'equipment' || !fieldCharacter) {
      return false;
    }

    const equipment = card as EquipmentCard;

    // 属性制限のチェック
    if (
      equipment.compatibleAttributes &&
      !equipment.compatibleAttributes.includes(fieldCharacter.character.attribute)
    ) {
      return false;
    }

    // 既存の装備があれば墓地に
    if (fieldCharacter.equipment) {
      player.graveyard.push(fieldCharacter.equipment);
    }

    // 装備を付ける
    player.hand.splice(handIndex, 1);
    fieldCharacter.equipment = equipment;

    return true;
  }

  // サポートカードを使用
  useSupportCard(handIndex: number, targetIndex?: number): boolean {
    const player = this.getCurrentPlayer();
    const opponent = this.getOpponent();
    const card = player.hand[handIndex];

    if (!card || card.type !== 'support') {
      return false;
    }

    const support = card as SupportCard;
    let success = false;

    switch (support.effectType) {
      case 'heal':
        player.lifePoints = Math.min(
          GAME_CONFIG.INITIAL_LIFE_POINTS,
          player.lifePoints + support.value
        );
        success = true;
        break;

      case 'direct_damage':
        opponent.lifePoints -= support.value;
        success = true;
        break;

      case 'draw':
        for (let i = 0; i < support.value; i++) {
          this.drawCard(player);
        }
        success = true;
        break;

      case 'destroy':
        if (support.value >= 99) {
          // 全破壊
          opponent.field.forEach((fc) => {
            opponent.graveyard.push(fc.character);
            if (fc.equipment) opponent.graveyard.push(fc.equipment);
          });
          opponent.field = [];
          success = true;
        } else if (targetIndex !== undefined && opponent.field[targetIndex]) {
          // 指定破壊
          const destroyed = opponent.field.splice(targetIndex, 1)[0];
          opponent.graveyard.push(destroyed.character);
          if (destroyed.equipment) opponent.graveyard.push(destroyed.equipment);
          success = true;
        }
        break;

      case 'buff_all':
        player.field.forEach((fc) => {
          // 一時的なバフとして攻撃力を上げる（簡易実装）
          fc.character = {
            ...fc.character,
            attack: fc.character.attack + support.value,
          };
        });
        success = true;
        break;

      case 'debuff_all':
        opponent.field.forEach((fc) => {
          fc.character = {
            ...fc.character,
            attack: Math.max(0, fc.character.attack - support.value),
          };
        });
        success = true;
        break;
    }

    if (success) {
      player.hand.splice(handIndex, 1);
      player.graveyard.push(support);
      this.checkGameOver();
    }

    return success;
  }

  // バトルフェーズに移行
  startBattlePhase(): void {
    this.state.phase = 'battle';
  }

  // 攻撃の実行
  attack(attackerIndex: number, defenderIndex: number): {
    success: boolean;
    damage: number;
    message: string;
  } {
    const player = this.getCurrentPlayer();
    const opponent = this.getOpponent();
    const attacker = player.field[attackerIndex];

    if (!attacker || !attacker.canAttack) {
      return { success: false, damage: 0, message: '攻撃できません' };
    }

    // 攻撃力を計算（装備含む）
    let attackPower = this.calculateAttackPower(attacker);
    const ability = this.getActiveAbility(attacker);

    // 直接攻撃（相手フィールドが空）
    if (opponent.field.length === 0) {
      opponent.lifePoints -= attackPower;
      attacker.canAttack = false;

      // 攻撃時回復
      if (ability?.type === 'heal_on_attack' && ability.value) {
        player.lifePoints = Math.min(
          GAME_CONFIG.INITIAL_LIFE_POINTS,
          player.lifePoints + ability.value
        );
      }

      // ドレイン
      if (ability?.type === 'drain' && ability.value) {
        const healAmount = Math.floor((attackPower * ability.value) / 100);
        player.lifePoints = Math.min(
          GAME_CONFIG.INITIAL_LIFE_POINTS,
          player.lifePoints + healAmount
        );
      }

      this.checkGameOver();
      return {
        success: true,
        damage: attackPower,
        message: `${attacker.character.name}が直接攻撃！${attackPower}ダメージ！`,
      };
    }

    // 対象が指定されている場合
    const defender = opponent.field[defenderIndex];
    if (!defender) {
      return { success: false, damage: 0, message: '対象が存在しません' };
    }

    // 守備力を計算
    let defensePower = this.calculateDefensePower(defender);

    // 貫通能力
    if (ability?.type === 'pierce') {
      defensePower = 0;
    }

    // 弱化能力
    if (ability?.type === 'weaken' && ability.value) {
      attackPower = Math.max(0, attackPower - ability.value);
    }

    // ダメージ計算
    let damage = Math.max(0, attackPower - defensePower);

    // 二回攻撃
    if (ability?.type === 'double_attack') {
      damage *= 2;
    }

    // キャラクター破壊判定
    let message = '';
    if (attackPower >= defensePower) {
      // 守備側キャラクター破壊
      opponent.graveyard.push(defender.character);
      if (defender.equipment) opponent.graveyard.push(defender.equipment);
      opponent.field.splice(defenderIndex, 1);
      message = `${defender.character.name}が破壊された！`;

      // 超過ダメージはライフへ
      const excessDamage = attackPower - defensePower;
      if (excessDamage > 0) {
        opponent.lifePoints -= excessDamage;
        message += ` ${excessDamage}の超過ダメージ！`;
      }
    } else {
      // 攻撃側も破壊される可能性（守備が上回った場合）
      const reflectDamage = defensePower - attackPower;
      player.lifePoints -= reflectDamage;
      message = `攻撃が弾かれた！${reflectDamage}の反射ダメージ！`;
    }

    // カウンター能力
    const defenderAbility = this.getActiveAbility(defender);
    if (defenderAbility?.type === 'counter' && defenderAbility.value) {
      player.lifePoints -= defenderAbility.value;
      message += ` カウンター発動！${defenderAbility.value}ダメージ！`;
    }

    // 攻撃時回復
    if (ability?.type === 'heal_on_attack' && ability.value && damage > 0) {
      player.lifePoints = Math.min(
        GAME_CONFIG.INITIAL_LIFE_POINTS,
        player.lifePoints + ability.value
      );
    }

    // ドレイン
    if (ability?.type === 'drain' && ability.value && damage > 0) {
      const healAmount = Math.floor((damage * ability.value) / 100);
      player.lifePoints = Math.min(
        GAME_CONFIG.INITIAL_LIFE_POINTS,
        player.lifePoints + healAmount
      );
    }

    attacker.canAttack = false;
    this.checkGameOver();

    return { success: true, damage, message };
  }

  // 攻撃力を計算
  private calculateAttackPower(fc: FieldCharacter): number {
    let power = fc.character.attack;
    if (fc.equipment) {
      power += fc.equipment.attackBonus;
    }
    return power;
  }

  // 守備力を計算
  private calculateDefensePower(fc: FieldCharacter): number {
    let power = fc.character.defense;
    if (fc.equipment) {
      power += fc.equipment.defenseBonus;
    }
    return power;
  }

  // アクティブな特殊能力を取得
  private getActiveAbility(fc: FieldCharacter) {
    // 装備の能力を優先
    if (fc.equipment?.grantedAbility) {
      return fc.equipment.grantedAbility;
    }
    return fc.character.specialAbility;
  }

  // ターン終了
  endTurn(): void {
    // 次のプレーヤーのキャラクターを攻撃可能に
    const nextPlayer = this.state.players[1 - this.state.currentPlayerIndex];
    nextPlayer.field.forEach((fc) => {
      fc.canAttack = true;
    });

    // ターン交代
    this.state.currentPlayerIndex = 1 - this.state.currentPlayerIndex;

    // 両プレーヤーがターンを終えたらターン数増加
    if (this.state.currentPlayerIndex === 0) {
      this.state.turnCount++;
      this.checkTurnLimit();
    }

    this.state.phase = 'draw';
  }

  // ゲーム終了判定
  private checkGameOver(): void {
    const player1 = this.state.players[0];
    const player2 = this.state.players[1];

    if (player1.lifePoints <= 0) {
      this.state.isGameOver = true;
      this.state.winner = 1;
    } else if (player2.lifePoints <= 0) {
      this.state.isGameOver = true;
      this.state.winner = 0;
    }
  }

  // ターン数制限チェック
  private checkTurnLimit(): void {
    if (this.state.turnCount > this.state.maxTurns) {
      this.state.isGameOver = true;
      const player1 = this.state.players[0];
      const player2 = this.state.players[1];

      if (player1.lifePoints > player2.lifePoints) {
        this.state.winner = 0;
      } else if (player2.lifePoints > player1.lifePoints) {
        this.state.winner = 1;
      } else {
        // 引き分けの場合、先行が勝利
        this.state.winner = 0;
      }
    }
  }

  // 手札の表示用文字列を生成
  getHandDisplay(player: Player): string[] {
    return player.hand.map((card, index) => {
      let display = `[${index + 1}] ${card.name}`;
      if (card.type === 'character') {
        const char = card as CharacterCard;
        display += ` (${AttributeNames[char.attribute]}) ATK:${char.attack} DEF:${char.defense}`;
        if (char.specialAbility) {
          display += ` [${char.specialAbility.name}]`;
        }
      } else if (card.type === 'equipment') {
        const equip = card as EquipmentCard;
        display += ` ATK+${equip.attackBonus} DEF+${equip.defenseBonus}`;
      } else if (card.type === 'support') {
        const support = card as SupportCard;
        display += ` (${support.effectType})`;
      }
      return display;
    });
  }

  // フィールドの表示用文字列を生成
  getFieldDisplay(player: Player): string[] {
    if (player.field.length === 0) {
      return ['(空)'];
    }
    return player.field.map((fc, index) => {
      const atk = this.calculateAttackPower(fc);
      const def = this.calculateDefensePower(fc);
      let display = `[${index + 1}] ${fc.character.name} (${AttributeNames[fc.character.attribute]}) ATK:${atk} DEF:${def}`;
      if (fc.equipment) {
        display += ` [装備:${fc.equipment.name}]`;
      }
      const ability = this.getActiveAbility(fc);
      if (ability) {
        display += ` <${ability.name}>`;
      }
      if (!fc.canAttack) {
        display += ' (待機中)';
      }
      return display;
    });
  }
}
