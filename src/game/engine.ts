import {
  FINISH_STEP,
  HOME_COLUMN_START_STEP,
  SAFE_TRACK_INDICES,
  TOKENS_PER_PLAYER,
  getGlobalTrackIndex,
} from './constants';
import type {
  AIDifficulty,
  GameEvent,
  GameState,
  MoveOption,
  PlayerSetupSlot,
  PlayerState,
  WinnerModeState,
} from './types';

/**
 * Genuine random dice roll from 1 to 6 using Web Crypto when available.
 */
export function rollFairDie(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    const maxUnbiased = Math.floor(0xffffffff / 6) * 6;
    let value = 0;
    do {
      crypto.getRandomValues(arr);
      value = arr[0];
    } while (value >= maxUnbiased);
    return (value % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Rolls a die for the active game state.
 * - Normal Mode (Winner Mode OFF): ALWAYS returns a pure random rollFairDie().
 * - Labeled Fun Match Mode (Winner Mode ON): runs a regular natural-feeling match
 *   where dice rolls gently favor the designated Fun Match winner so they win
 *   through normal turns, moves, captures, and finishing without skipping play.
 */
export function rollDieForState(state: GameState): number {
  if (
    !state.isExhibition ||
    !state.winnerMode.enabled ||
    !state.winnerMode.designatedWinnerPlayerId
  ) {
    return rollFairDie();
  }

  const currentIdx = state.currentPlayerIndex;
  const current = state.players[currentIdx];
  if (!current) return rollFairDie();

  const isDesignated = current.id === state.winnerMode.designatedWinnerPlayerId;
  // Strictly cap at max 2 consecutive sixes per turn in Fun Match mode
  const canRollSix = state.consecutiveSixes < 2;
  const candidates = canRollSix ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];
  const pickRandom = (arr: number[]) => arr[Math.floor(Math.random() * arr.length)] ?? 1;
  const naturalRoll = () => {
    const r = rollFairDie();
    return !canRollSix && r === 6 ? pickRandom([1, 2, 3, 4, 5]) : r;
  };

  if (isDesignated) {
    const base = naturalRoll();

    // Never spam back-to-back sixes unnecessarily — keep double-six occasional
    if (base === 6 && state.consecutiveSixes >= 1 && Math.random() < 0.6) {
      return pickRandom([1, 2, 3, 4, 5]);
    }

    const allInYard = current.tokens.every((t) => t.steps < 0);
    // Gentle help when completely stuck in yard (~28% chance instead of 75%)
    if (allInYard && base !== 6 && canRollSix && Math.random() < 0.28) {
      return 6;
    }

    // Subtle natural edge on exact home finish and occasional captures (keeps 6 frequency low)
    const finishingRolls: number[] = [];
    const capturingRolls: number[] = [];
    for (const d of candidates) {
      const moves = getLegalMoves(state, currentIdx, d);
      if (moves.some((m) => m.isFinish)) finishingRolls.push(d);
      if (moves.some((m) => m.captures.length > 0)) capturingRolls.push(d);
    }

    if (finishingRolls.length > 0 && Math.random() < 0.38) {
      return pickRandom(finishingRolls);
    }
    if (capturingRolls.length > 0 && Math.random() < 0.28) {
      return pickRandom(capturingRolls);
    }

    return base;
  }

  // Non-designated players: natural fair rolls (max 2 consecutive 6s),
  // only preventing an opponent from finishing their 4th (final) token first.
  const finishedCount = current.tokens.filter((t) => t.steps >= FINISH_STEP).length;
  const base = naturalRoll();

  if (finishedCount < TOKENS_PER_PLAYER - 1) {
    return base;
  }

  const baseMoves = getLegalMoves(state, currentIdx, base);
  const wouldWin = baseMoves.length > 0 && baseMoves.every((m) => m.isFinish);
  if (!wouldWin) {
    return base;
  }

  const nonWinning = candidates.filter((d) => {
    const moves = getLegalMoves(state, currentIdx, d);
    return moves.length === 0 || moves.some((m) => !m.isFinish);
  });

  return nonWinning.length > 0 ? pickRandom(nonWinning) : base;
}

export function createInitialGame(params: {
  slots: PlayerSetupSlot[];
  aiDifficulty: AIDifficulty;
  tripleSixForfeit?: boolean;
  winnerMode?: {
    enabled: boolean;
    designatedWinnerSlotIndex?: number | null;
  };
}): GameState {
  const players: PlayerState[] = params.slots.map((slot, idx) => ({
    id: `p_${idx}_${slot.color}`,
    name: slot.name.trim() || `Player ${idx + 1}`,
    color: slot.color,
    controlType: slot.controlType,
    avatarId: slot.avatarId,
    tokens: Array.from({ length: TOKENS_PER_PLAYER }, (_, tIdx) => ({
      id: tIdx,
      color: slot.color,
      steps: -1,
    })),
    finishedOrder: null,
    stats: {
      captures: 0,
      timesCaptured: 0,
      sixesRolled: 0,
      turnsTaken: 0,
    },
  }));

  let winnerModeState: WinnerModeState = {
    enabled: false,
    designatedWinnerPlayerId: null,
    designatedWinnerName: null,
    designatedWinnerColor: null,
    participantsNotified: false,
    matchConcludedByDeclaration: false,
  };

  if (params.winnerMode?.enabled && params.winnerMode.designatedWinnerSlotIndex != null) {
    const designated = players[params.winnerMode.designatedWinnerSlotIndex] ?? players[0];
    winnerModeState = {
      enabled: true,
      designatedWinnerPlayerId: designated.id,
      designatedWinnerName: designated.name,
      designatedWinnerColor: designated.color,
      participantsNotified: true,
      matchConcludedByDeclaration: false,
    };
  }

  return {
    matchId: `match_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    startedAt: Date.now(),
    players,
    currentPlayerIndex: 0,
    turnPhase: 'roll',
    diceValue: null,
    consecutiveSixes: 0,
    legalMoves: [],
    rankings: [],
    aiDifficulty: params.aiDifficulty,
    tripleSixForfeit: params.tripleSixForfeit ?? false,
    lastEvent: {
      type: 'roll',
      color: players[0].color,
      playerName: players[0].name,
      message: `${players[0].name}'s turn to roll`,
      timestamp: Date.now(),
    },
    winnerMode: winnerModeState,
    turnCount: 0,
    isExhibition: winnerModeState.enabled,
  };
}

export function getLegalMoves(
  state: GameState,
  playerIndex: number,
  diceValue: number
): MoveOption[] {
  const player = state.players[playerIndex];
  if (!player || player.finishedOrder !== null) return [];

  const moves: MoveOption[] = [];

  for (const token of player.tokens) {
    if (token.steps >= FINISH_STEP) continue;

    // Leaving home yard requires rolling 6
    if (token.steps === -1) {
      if (diceValue !== 6) continue;
      const globalTarget = getGlobalTrackIndex(player.color, 0);
      moves.push({
        tokenId: token.id,
        fromSteps: -1,
        toSteps: 0,
        isRelease: true,
        isFinish: false,
        captures: [], // Own start square is always safe
        landsOnSafe: true,
        entersHomeColumn: false,
        globalTargetIndex: globalTarget,
        path: [{ steps: 0, globalIndex: globalTarget }],
      });
      continue;
    }

    const toSteps = token.steps + diceValue;
    // Exact roll required to enter center finish (56)
    if (toSteps > FINISH_STEP) continue;

    const isFinish = toSteps === FINISH_STEP;
    const globalTarget = getGlobalTrackIndex(player.color, toSteps);
    const landsOnSafe =
      isFinish ||
      toSteps >= HOME_COLUMN_START_STEP ||
      (globalTarget !== null && SAFE_TRACK_INDICES.has(globalTarget));

    const captures: MoveOption['captures'] = [];
    if (!landsOnSafe && globalTarget !== null) {
      for (const opponent of state.players) {
        if (opponent.id === player.id) continue;
        for (const oppToken of opponent.tokens) {
          const oppGlobal = getGlobalTrackIndex(opponent.color, oppToken.steps);
          if (oppGlobal === globalTarget) {
            captures.push({
              playerId: opponent.id,
              color: opponent.color,
              tokenId: oppToken.id,
            });
          }
        }
      }
    }

    const path: MoveOption['path'] = [];
    for (let s = token.steps + 1; s <= toSteps; s++) {
      path.push({
        steps: s,
        globalIndex: getGlobalTrackIndex(player.color, s),
      });
    }

    moves.push({
      tokenId: token.id,
      fromSteps: token.steps,
      toSteps,
      isRelease: false,
      isFinish,
      captures,
      landsOnSafe,
      entersHomeColumn: token.steps < HOME_COLUMN_START_STEP && toSteps >= HOME_COLUMN_START_STEP && !isFinish,
      globalTargetIndex: globalTarget,
      path,
    });
  }

  return moves;
}

export function getNextActivePlayerIndex(state: GameState, fromIndex: number): number {
  const count = state.players.length;
  for (let offset = 1; offset <= count; offset++) {
    const idx = (fromIndex + offset) % count;
    if (state.players[idx].finishedOrder === null) {
      return idx;
    }
  }
  return fromIndex;
}

export function hasPlayerFinished(player: PlayerState): boolean {
  return player.tokens.every((t) => t.steps >= FINISH_STEP);
}

/**
 * Apply a dice roll to the current game state (pure function).
 * Returns the updated GameState and whether the turn was automatically skipped.
 */
export function applyDiceRoll(
  state: GameState,
  diceValue: number
): { nextState: GameState; autoSkipped: boolean; tripleSixForfeited: boolean } {
  if (state.turnPhase !== 'roll' && state.turnPhase !== 'rolling') {
    return { nextState: state, autoSkipped: false, tripleSixForfeited: false };
  }

  const players = state.players.map((p) => ({
    ...p,
    stats: { ...p.stats },
    tokens: p.tokens.map((t) => ({ ...t })),
  }));

  const currentPlayer = players[state.currentPlayerIndex];
  currentPlayer.stats.turnsTaken += 1;
  const isSix = diceValue === 6;
  if (isSix) {
    currentPlayer.stats.sixesRolled += 1;
  }
  const consecutiveSixes = isSix ? state.consecutiveSixes + 1 : 0;

  // Optional triple-six forfeit rule
  if (state.tripleSixForfeit && consecutiveSixes >= 3) {
    const nextIdx = getNextActivePlayerIndex({ ...state, players }, state.currentPlayerIndex);
    const nextPlayer = players[nextIdx];
    const event: GameEvent = {
      type: 'skip',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      diceValue,
      message: `${currentPlayer.name} rolled three 6s — turn passed to ${nextPlayer.name}`,
      timestamp: Date.now(),
    };
    return {
      autoSkipped: true,
      tripleSixForfeited: true,
      nextState: {
        ...state,
        players,
        diceValue,
        consecutiveSixes: 0,
        legalMoves: [],
        currentPlayerIndex: nextIdx,
        turnPhase: 'roll',
        lastEvent: event,
        turnCount: state.turnCount + 1,
      },
    };
  }

  const intermediateState: GameState = {
    ...state,
    players,
    diceValue,
    consecutiveSixes,
  };

  const legalMoves = getLegalMoves(intermediateState, state.currentPlayerIndex, diceValue);

  if (legalMoves.length === 0) {
    const nextIdx = getNextActivePlayerIndex(intermediateState, state.currentPlayerIndex);
    const nextPlayer = players[nextIdx];
    const event: GameEvent = {
      type: 'skip',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      diceValue,
      message: `${currentPlayer.name} rolled ${diceValue} — no legal move. ${nextPlayer.name}'s turn`,
      timestamp: Date.now(),
    };
    return {
      autoSkipped: true,
      tripleSixForfeited: false,
      nextState: {
        ...intermediateState,
        legalMoves: [],
        currentPlayerIndex: nextIdx,
        consecutiveSixes: 0,
        turnPhase: 'roll',
        lastEvent: event,
        turnCount: state.turnCount + 1,
      },
    };
  }

  const event: GameEvent = {
    type: 'roll',
    color: currentPlayer.color,
    playerName: currentPlayer.name,
    diceValue,
    message: isSix
      ? `${currentPlayer.name} rolled 6! Move a token (+ extra turn)`
      : `${currentPlayer.name} rolled ${diceValue} — choose a token`,
    timestamp: Date.now(),
  };

  return {
    autoSkipped: false,
    tripleSixForfeited: false,
    nextState: {
      ...intermediateState,
      legalMoves,
      turnPhase: 'move',
      lastEvent: event,
    },
  };
}

/**
 * Execute a legal move for the current player (pure function).
 */
export function applyTokenMove(
  state: GameState,
  tokenId: number
): { nextState: GameState; move: MoveOption | null; extraTurn: boolean; gameWon: boolean } {
  const move = state.legalMoves.find((m) => m.tokenId === tokenId);
  if (!move) {
    return { nextState: state, move: null, extraTurn: false, gameWon: false };
  }

  const players = state.players.map((p) => ({
    ...p,
    stats: { ...p.stats },
    tokens: p.tokens.map((t) => ({ ...t })),
  }));
  const rankings = [...state.rankings];

  const currentPlayer = players[state.currentPlayerIndex];
  const token = currentPlayer.tokens.find((t) => t.id === tokenId);
  if (!token) {
    return { nextState: state, move: null, extraTurn: false, gameWon: false };
  }

  token.steps = move.toSteps;

  // Handle captures
  if (move.captures.length > 0) {
    for (const cap of move.captures) {
      const opp = players.find((p) => p.id === cap.playerId);
      const oppToken = opp?.tokens.find((t) => t.id === cap.tokenId);
      if (opp && oppToken) {
        oppToken.steps = -1;
        opp.stats.timesCaptured += 1;
        currentPlayer.stats.captures += 1;
      }
    }
  }

  // Check if current player finished all 4 tokens
  let playerJustFinished = false;
  if (hasPlayerFinished(currentPlayer) && currentPlayer.finishedOrder === null) {
    rankings.push(currentPlayer.id);
    currentPlayer.finishedOrder = rankings.length;
    playerJustFinished = true;
  }

  // Check if game is won (first player to finish all 4 tokens wins immediately)
  const gameWon = playerJustFinished;
  if (gameWon) {
    // Rank remaining players by progress (finished tokens first, then total steps)
    const remaining = players
      .filter((p) => p.finishedOrder === null)
      .sort((a, b) => {
        const finA = a.tokens.filter((t) => t.steps >= FINISH_STEP).length;
        const finB = b.tokens.filter((t) => t.steps >= FINISH_STEP).length;
        if (finB !== finA) return finB - finA;
        const sumA = a.tokens.reduce((acc, t) => acc + Math.max(0, t.steps), 0);
        const sumB = b.tokens.reduce((acc, t) => acc + Math.max(0, t.steps), 0);
        return sumB - sumA;
      });

    for (const r of remaining) {
      rankings.push(r.id);
      r.finishedOrder = rankings.length;
    }

    const event: GameEvent = {
      type: 'win',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      message: `${currentPlayer.name} wins LUDO MASTER!`,
      timestamp: Date.now(),
    };

    return {
      move,
      extraTurn: false,
      gameWon: true,
      nextState: {
        ...state,
        players,
        rankings,
        legalMoves: [],
        diceValue: null,
        consecutiveSixes: 0,
        turnPhase: 'finished',
        lastEvent: event,
        turnCount: state.turnCount + 1,
      },
    };
  }

  // Extra turn granted for rolling 6, capturing an opponent, or finishing a token
  const rolledSix = state.diceValue === 6;
  const captured = move.captures.length > 0;
  const extraTurn = rolledSix || captured || move.isFinish;

  const nextIdx = extraTurn
    ? state.currentPlayerIndex
    : getNextActivePlayerIndex({ ...state, players }, state.currentPlayerIndex);
  const nextPlayer = players[nextIdx];

  let event: GameEvent;
  if (captured) {
    const firstCap = move.captures[0];
    event = {
      type: 'capture',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      capturedColor: firstCap.color,
      capturedTokenId: firstCap.tokenId,
      message: `${currentPlayer.name} captured ${firstCap.color.toUpperCase()}! Roll again`,
      timestamp: Date.now(),
    };
  } else if (move.isFinish) {
    event = {
      type: 'finish',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      message: `${currentPlayer.name} brought a token home! Roll again`,
      timestamp: Date.now(),
    };
  } else if (move.entersHomeColumn) {
    event = {
      type: 'home_entry',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      message: extraTurn
        ? `${currentPlayer.name} entered home lane! Roll again`
        : `${currentPlayer.name} entered home lane`,
      timestamp: Date.now(),
    };
  } else if (move.isRelease) {
    event = {
      type: 'release',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      message: `${currentPlayer.name} brought a token out! Roll again`,
      timestamp: Date.now(),
    };
  } else if (move.landsOnSafe) {
    event = {
      type: 'safe',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      message: extraTurn
        ? `${currentPlayer.name} landed on a safe star! Roll again`
        : `${currentPlayer.name} landed safely on a star`,
      timestamp: Date.now(),
    };
  } else if (extraTurn) {
    event = {
      type: 'extra_turn',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      message: `${currentPlayer.name} gets another roll!`,
      timestamp: Date.now(),
    };
  } else {
    event = {
      type: 'move',
      color: currentPlayer.color,
      playerName: currentPlayer.name,
      message: `${nextPlayer.name}'s turn to roll`,
      timestamp: Date.now(),
    };
  }

  return {
    move,
    extraTurn,
    gameWon: false,
    nextState: {
      ...state,
      players,
      rankings,
      currentPlayerIndex: nextIdx,
      turnPhase: 'roll',
      diceValue: null,
      consecutiveSixes: rolledSix ? state.consecutiveSixes : 0,
      legalMoves: [],
      lastEvent: event,
      turnCount: state.turnCount + 1,
    },
  };
}

/**
 * Conclude a transparent predetermined-result private fun match (Winner Mode ON).
 * Places the designated winner 1st and orders the remaining participants fairly by current progress.
 * Does NOT manipulate dice or game rules during play.
 */
export function concludeExhibitionMatch(state: GameState): GameState {
  if (!state.winnerMode.enabled || !state.winnerMode.designatedWinnerPlayerId) {
    return state;
  }

  const players = state.players.map((p) => ({
    ...p,
    stats: { ...p.stats },
    tokens: p.tokens.map((t) => ({ ...t })),
  }));

  const winnerId = state.winnerMode.designatedWinnerPlayerId;
  const winner = players.find((p) => p.id === winnerId) ?? players[0];

  const others = players
    .filter((p) => p.id !== winner.id)
    .sort((a, b) => {
      const sumA = a.tokens.reduce((acc, t) => acc + Math.max(0, t.steps), 0);
      const sumB = b.tokens.reduce((acc, t) => acc + Math.max(0, t.steps), 0);
      return sumB - sumA;
    });

  const rankings = [winner.id, ...others.map((o) => o.id)];
  rankings.forEach((id, i) => {
    const p = players.find((pl) => pl.id === id);
    if (p) p.finishedOrder = i + 1;
  });

  return {
    ...state,
    players,
    rankings,
    legalMoves: [],
    diceValue: null,
    turnPhase: 'finished',
    winnerMode: {
      ...state.winnerMode,
      matchConcludedByDeclaration: true,
    },
    lastEvent: {
      type: 'win',
      color: winner.color,
      playerName: winner.name,
      message: `${winner.name} wins LUDO MASTER!`,
      timestamp: Date.now(),
    },
  };
}

/**
 * Return final ordered rankings for WinnerScreen & MatchHistory.
 */
export function getOrderedRankings(state: GameState): PlayerState[] {
  if (state.rankings.length === state.players.length) {
    return state.rankings
      .map((id) => state.players.find((p) => p.id === id))
      .filter((p): p is PlayerState => Boolean(p));
  }
  return [...state.players].sort((a, b) => {
    const sumA = a.tokens.reduce((acc, t) => acc + Math.max(0, t.steps), 0);
    const sumB = b.tokens.reduce((acc, t) => acc + Math.max(0, t.steps), 0);
    return sumB - sumA;
  });
}

/**
 * Compute progress percentage (0..100) for a player based on all 4 tokens.
 */
export function getPlayerProgressPercent(player: PlayerState): number {
  const maxTotal = TOKENS_PER_PLAYER * FINISH_STEP;
  const total = player.tokens.reduce((sum, t) => sum + Math.max(0, t.steps), 0);
  return Math.round((total / maxTotal) * 100);
}
