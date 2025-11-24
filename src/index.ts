import * as readline from 'readline';
import { GameEngine } from './game';
import { GAME_CONFIG } from './types';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

function clearScreen(): void {
  console.clear();
}

function printSeparator(): void {
  console.log('═'.repeat(60));
}

function printHeader(text: string): void {
  printSeparator();
  console.log(`  ${text}`);
  printSeparator();
}

async function displayGameState(game: GameEngine): Promise<void> {
  const state = game.getState();
  const currentPlayer = game.getCurrentPlayer();
  const opponent = game.getOpponent();

  clearScreen();
  printHeader(`🎴 ちびキャラカードバトル - ターン ${state.turnCount}/${state.maxTurns}`);
  console.log();

  // 相手の情報
  console.log(`【相手】${opponent.name}`);
  console.log(`  ❤️  ライフ: ${opponent.lifePoints}/${GAME_CONFIG.INITIAL_LIFE_POINTS}`);
  console.log(`  📚 デッキ: ${opponent.deck.length}枚 | 手札: ${opponent.hand.length}枚`);
  console.log(`  🎯 フィールド:`);
  game.getFieldDisplay(opponent).forEach((line) => console.log(`     ${line}`));
  console.log();

  printSeparator();

  // 自分の情報
  console.log(`【あなた】${currentPlayer.name} ${state.phase === 'battle' ? '⚔️ バトルフェーズ' : '📋 メインフェーズ'}`);
  console.log(`  ❤️  ライフ: ${currentPlayer.lifePoints}/${GAME_CONFIG.INITIAL_LIFE_POINTS}`);
  console.log(`  📚 デッキ: ${currentPlayer.deck.length}枚`);
  console.log(`  🎯 フィールド:`);
  game.getFieldDisplay(currentPlayer).forEach((line) => console.log(`     ${line}`));
  console.log();
  console.log(`  ✋ 手札:`);
  game.getHandDisplay(currentPlayer).forEach((line) => console.log(`     ${line}`));
  console.log();
}

async function mainPhaseMenu(game: GameEngine): Promise<boolean> {
  const player = game.getCurrentPlayer();

  console.log('【メインフェーズ】何をしますか？');
  console.log('  1. キャラクターを召喚');
  console.log('  2. 装備カードを装着');
  console.log('  3. サポートカードを使用');
  console.log('  4. バトルフェーズへ');
  console.log('  5. ターン終了');
  console.log();

  const choice = await prompt('選択 (1-5): ');

  switch (choice) {
    case '1': {
      // キャラクター召喚
      const charCards = player.hand
        .map((card, index) => ({ card, index }))
        .filter(({ card }) => card.type === 'character');

      if (charCards.length === 0) {
        console.log('⚠️  手札にキャラクターカードがありません');
        await prompt('Enterで続行...');
        return false;
      }

      if (player.field.length >= GAME_CONFIG.MAX_FIELD_SIZE) {
        console.log('⚠️  フィールドがいっぱいです');
        await prompt('Enterで続行...');
        return false;
      }

      console.log('\n召喚するキャラクターを選んでください (0でキャンセル):');
      charCards.forEach(({ card, index }) => {
        console.log(`  ${index + 1}. ${card.name}`);
      });

      const cardIndex = parseInt(await prompt('選択: ')) - 1;
      if (cardIndex >= 0 && cardIndex < player.hand.length) {
        if (game.summonCharacter(cardIndex)) {
          console.log('✅ 召喚成功！');
        } else {
          console.log('❌ 召喚失敗');
        }
        await prompt('Enterで続行...');
      }
      return false;
    }

    case '2': {
      // 装備
      const equipCards = player.hand
        .map((card, index) => ({ card, index }))
        .filter(({ card }) => card.type === 'equipment');

      if (equipCards.length === 0) {
        console.log('⚠️  手札に装備カードがありません');
        await prompt('Enterで続行...');
        return false;
      }

      if (player.field.length === 0) {
        console.log('⚠️  フィールドにキャラクターがいません');
        await prompt('Enterで続行...');
        return false;
      }

      console.log('\n装備するカードを選んでください (0でキャンセル):');
      equipCards.forEach(({ card, index }) => {
        console.log(`  ${index + 1}. ${card.name}`);
      });

      const equipIndex = parseInt(await prompt('装備カード選択: ')) - 1;
      if (equipIndex < 0) return false;

      console.log('\n装備先のキャラクターを選んでください:');
      game.getFieldDisplay(player).forEach((line, i) => console.log(`  ${i + 1}. ${line}`));

      const targetIndex = parseInt(await prompt('キャラクター選択: ')) - 1;
      if (targetIndex >= 0 && targetIndex < player.field.length) {
        if (game.equipCard(equipIndex, targetIndex)) {
          console.log('✅ 装備成功！');
        } else {
          console.log('❌ 装備失敗（属性が合わない可能性があります）');
        }
        await prompt('Enterで続行...');
      }
      return false;
    }

    case '3': {
      // サポートカード使用
      const supportCards = player.hand
        .map((card, index) => ({ card, index }))
        .filter(({ card }) => card.type === 'support');

      if (supportCards.length === 0) {
        console.log('⚠️  手札にサポートカードがありません');
        await prompt('Enterで続行...');
        return false;
      }

      console.log('\n使用するサポートカードを選んでください (0でキャンセル):');
      supportCards.forEach(({ card, index }) => {
        console.log(`  ${index + 1}. ${card.name} - ${card.description}`);
      });

      const supportIndex = parseInt(await prompt('選択: ')) - 1;
      if (supportIndex >= 0 && supportIndex < player.hand.length) {
        const card = player.hand[supportIndex];
        if (card.type === 'support' && card.effectType === 'destroy' && card.value < 99) {
          // 破壊対象を選ぶ必要がある
          const opponent = game.getOpponent();
          if (opponent.field.length === 0) {
            console.log('⚠️  相手フィールドにカードがありません');
            await prompt('Enterで続行...');
            return false;
          }
          console.log('\n破壊する対象を選んでください:');
          game.getFieldDisplay(opponent).forEach((line, i) => console.log(`  ${i + 1}. ${line}`));
          const destroyTarget = parseInt(await prompt('選択: ')) - 1;
          if (game.useSupportCard(supportIndex, destroyTarget)) {
            console.log('✅ カード発動成功！');
          } else {
            console.log('❌ 発動失敗');
          }
        } else {
          if (game.useSupportCard(supportIndex)) {
            console.log('✅ カード発動成功！');
          } else {
            console.log('❌ 発動失敗');
          }
        }
        await prompt('Enterで続行...');
      }
      return false;
    }

    case '4': {
      // バトルフェーズへ
      game.startBattlePhase();
      return false;
    }

    case '5': {
      // ターン終了
      return true;
    }

    default:
      return false;
  }
}

async function battlePhaseMenu(game: GameEngine): Promise<boolean> {
  const player = game.getCurrentPlayer();
  const opponent = game.getOpponent();

  const attackableChars = player.field.filter((fc) => fc.canAttack);

  if (attackableChars.length === 0) {
    console.log('⚠️  攻撃可能なキャラクターがいません');
    await prompt('Enterで続行...');
    return true;
  }

  console.log('【バトルフェーズ】何をしますか？');
  console.log('  1. 攻撃する');
  console.log('  2. メインフェーズに戻る');
  console.log('  3. ターン終了');
  console.log();

  const choice = await prompt('選択 (1-3): ');

  switch (choice) {
    case '1': {
      console.log('\n攻撃するキャラクターを選んでください:');
      player.field.forEach((fc, index) => {
        const status = fc.canAttack ? '🟢' : '🔴';
        console.log(`  ${status} ${index + 1}. ${fc.character.name}`);
      });

      const attackerIndex = parseInt(await prompt('攻撃者選択: ')) - 1;
      if (attackerIndex < 0 || attackerIndex >= player.field.length) {
        return false;
      }

      if (!player.field[attackerIndex].canAttack) {
        console.log('⚠️  このキャラクターは攻撃できません');
        await prompt('Enterで続行...');
        return false;
      }

      if (opponent.field.length === 0) {
        // 直接攻撃
        const result = game.attack(attackerIndex, 0);
        console.log(result.message);
        await prompt('Enterで続行...');
      } else {
        console.log('\n攻撃対象を選んでください:');
        game.getFieldDisplay(opponent).forEach((line, i) => console.log(`  ${i + 1}. ${line}`));

        const defenderIndex = parseInt(await prompt('対象選択: ')) - 1;
        if (defenderIndex >= 0 && defenderIndex < opponent.field.length) {
          const result = game.attack(attackerIndex, defenderIndex);
          console.log(result.message);
          await prompt('Enterで続行...');
        }
      }
      return false;
    }

    case '2': {
      game.getState().phase = 'main';
      return false;
    }

    case '3': {
      return true;
    }

    default:
      return false;
  }
}

async function gameLoop(game: GameEngine): Promise<void> {
  while (!game.getState().isGameOver) {
    const state = game.getState();

    // ドローフェーズ
    if (state.phase === 'draw') {
      await displayGameState(game);
      const drawnCard = game.processDrawPhase();
      if (drawnCard) {
        console.log(`📥 ドロー: ${drawnCard.name}`);
      } else {
        console.log('📥 デッキが空です！');
      }
      await prompt('Enterで続行...');
    }

    // メインフェーズ / バトルフェーズ
    let endTurn = false;
    while (!endTurn && !game.getState().isGameOver) {
      await displayGameState(game);

      if (state.phase === 'main') {
        endTurn = await mainPhaseMenu(game);
      } else if (state.phase === 'battle') {
        endTurn = await battlePhaseMenu(game);
      }
    }

    // ターン終了
    if (!game.getState().isGameOver) {
      game.endTurn();
    }
  }

  // ゲーム終了
  await displayGameOver(game);
}

async function displayGameOver(game: GameEngine): Promise<void> {
  const state = game.getState();
  clearScreen();
  printHeader('🎮 ゲーム終了！');
  console.log();

  const winner = state.players[state.winner!];
  const loser = state.players[1 - state.winner!];

  console.log(`🏆 勝者: ${winner.name}`);
  console.log();
  console.log(`  ${winner.name}: ❤️  ${winner.lifePoints}`);
  console.log(`  ${loser.name}: ❤️  ${loser.lifePoints}`);
  console.log();

  if (state.turnCount > state.maxTurns) {
    console.log(`⏱️  ${state.maxTurns}ターン経過による判定勝利`);
  } else {
    console.log('💀 ライフポイントが0になりました');
  }

  console.log();
  await prompt('Enterで終了...');
  rl.close();
}

// AI対戦用の簡易AI
async function aiTurn(game: GameEngine): Promise<void> {
  const player = game.getCurrentPlayer();
  const opponent = game.getOpponent();

  // ドロー
  game.processDrawPhase();

  // メインフェーズ: キャラクター召喚
  for (let i = 0; i < player.hand.length; i++) {
    if (player.hand[i]?.type === 'character' && player.field.length < GAME_CONFIG.MAX_FIELD_SIZE) {
      game.summonCharacter(i);
      i--; // インデックス調整
    }
  }

  // 装備カードを使用
  for (let i = 0; i < player.hand.length; i++) {
    if (player.hand[i]?.type === 'equipment' && player.field.length > 0) {
      const targetIndex = Math.floor(Math.random() * player.field.length);
      if (game.equipCard(i, targetIndex)) {
        i--;
      }
    }
  }

  // サポートカード使用（回復や直接ダメージ）
  for (let i = 0; i < player.hand.length; i++) {
    const card = player.hand[i];
    if (card?.type === 'support') {
      if (card.effectType === 'heal' || card.effectType === 'direct_damage' || card.effectType === 'buff_all') {
        game.useSupportCard(i);
        i--;
      } else if (card.effectType === 'destroy' && opponent.field.length > 0) {
        const targetIndex = Math.floor(Math.random() * opponent.field.length);
        game.useSupportCard(i, targetIndex);
        i--;
      }
    }
  }

  // バトルフェーズ
  game.startBattlePhase();
  for (let i = 0; i < player.field.length; i++) {
    if (player.field[i]?.canAttack) {
      if (opponent.field.length > 0) {
        const targetIndex = Math.floor(Math.random() * opponent.field.length);
        game.attack(i, targetIndex);
      } else {
        game.attack(i, 0);
      }
    }
  }

  game.endTurn();
}

async function gameLoopWithAI(game: GameEngine): Promise<void> {
  while (!game.getState().isGameOver) {
    const state = game.getState();

    if (state.currentPlayerIndex === 0) {
      // プレーヤーのターン
      if (state.phase === 'draw') {
        await displayGameState(game);
        const drawnCard = game.processDrawPhase();
        if (drawnCard) {
          console.log(`📥 ドロー: ${drawnCard.name}`);
        } else {
          console.log('📥 デッキが空です！');
        }
        await prompt('Enterで続行...');
      }

      let endTurn = false;
      while (!endTurn && !game.getState().isGameOver && state.currentPlayerIndex === 0) {
        await displayGameState(game);

        if (state.phase === 'main') {
          endTurn = await mainPhaseMenu(game);
        } else if (state.phase === 'battle') {
          endTurn = await battlePhaseMenu(game);
        }
      }

      if (!game.getState().isGameOver && state.currentPlayerIndex === 0) {
        game.endTurn();
      }
    } else {
      // AIのターン
      console.log('\n🤖 AIのターン...');
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await aiTurn(game);
    }
  }

  await displayGameOver(game);
}

async function main(): Promise<void> {
  clearScreen();
  printHeader('🎴 ちびキャラカードバトル へようこそ！');
  console.log();
  console.log('【ゲームルール】');
  console.log(`  • 初期ライフポイント: ${GAME_CONFIG.INITIAL_LIFE_POINTS}`);
  console.log(`  • 最大ターン数: ${GAME_CONFIG.MAX_TURNS}`);
  console.log(`  • 勝利条件: 相手のライフを0にするか、ターン終了時にライフが多い方が勝利`);
  console.log(`  • フィールド最大: ${GAME_CONFIG.MAX_FIELD_SIZE}体`);
  console.log();

  console.log('【ゲームモード】');
  console.log('  1. 対AI戦');
  console.log('  2. 2人対戦');
  console.log();

  const mode = await prompt('モード選択 (1-2): ');

  const player1Name = await prompt('プレーヤー1の名前: ') || 'プレーヤー1';
  let player2Name: string;

  if (mode === '1') {
    player2Name = 'CPU';
  } else {
    player2Name = await prompt('プレーヤー2の名前: ') || 'プレーヤー2';
  }

  const game = new GameEngine(player1Name, player2Name);

  if (mode === '1') {
    await gameLoopWithAI(game);
  } else {
    await gameLoop(game);
  }
}

main().catch(console.error);
