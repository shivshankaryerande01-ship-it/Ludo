import {
  HOME_COLUMN_START_STEP,
  MAIN_TRACK_LENGTH,
  SAFE_TRACK_INDICES,
  getGlobalTrackIndex,
} from './constants';
import type { AIDifficulty, GameState, MoveOption } from './types';

/**
 * Measure forward clockwise distance on the 52-square track from `from` to `to`.
 * Returns 1..51 if `to` is ahead of `from`, or 0 if same.
 */
function clockwiseDistance(fromIdx: number, toIdx: number): number {
  return (toIdx - fromIdx + MAIN_TRACK_LENGTH) % MAIN_TRACK_LENGTH;
}

/**
 * Count how many opponents are within 1..6 squares behind a target track index (danger check).
 */
function countThreatsBehind(state: GameState, playerId: string, targetGlobalIdx: number): number {
  if (SAFE_TRACK_INDICES.has(targetGlobalIdx)) return 0;
  let threats = 0;
  for (const opp of state.players) {
    if (opp.id === playerId) continue;
    for (const token of opp.tokens) {
      const oppIdx = getGlobalTrackIndex(opp.color, token.steps);
      if (oppIdx === null) continue;
      const dist = clockwiseDistance(oppIdx, targetGlobalIdx);
      if (dist >= 1 && dist <= 6) {
        threats += 1;
      }
    }
  }
  return threats;
}

/**
 * Count how many opponent tokens are within 1..6 squares ahead of our position (attack potential).
 */
function countPreyAhead(state: GameState, playerId: string, ourGlobalIdx: number): number {
  let prey = 0;
  for (const opp of state.players) {
    if (opp.id === playerId) continue;
    for (const token of opp.tokens) {
      const oppIdx = getGlobalTrackIndex(opp.color, token.steps);
      if (oppIdx === null || SAFE_TRACK_INDICES.has(oppIdx)) continue;
      const dist = clockwiseDistance(ourGlobalIdx, oppIdx);
      if (dist >= 1 && dist <= 6) {
        prey += 1;
      }
    }
  }
  return prey;
}

/**
 * Select a legal move for a Computer AI player using the specified difficulty level.
 */
export function selectAIMove(
  state: GameState,
  difficulty: AIDifficulty
): MoveOption | null {
  const moves = state.legalMoves;
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  if (difficulty === 'easy') {
    const idx = Math.floor(Math.random() * moves.length);
    return moves[idx];
  }

  const currentPlayer = state.players[state.currentPlayerIndex];
  const scored = moves.map((move) => {
    let score = 0;
    const fromGlobal = getGlobalTrackIndex(currentPlayer.color, move.fromSteps);

    if (difficulty === 'medium') {
      // Prefer capturing opponents
      if (move.captures.length > 0) score += 80 + move.captures.length * 25;
      // Prefer finishing a token
      if (move.isFinish) score += 100;
      // Prefer releasing a token out of home
      if (move.isRelease) score += 60;
      // Prefer entering home column
      if (move.entersHomeColumn) score += 55;
      // Prefer safe squares
      if (move.landsOnSafe && !move.isRelease) score += 35;
      // Slight preference for advancing furthest token
      score += move.toSteps * 0.4;
      // Small randomness to keep play varied
      score += Math.random() * 12;
      return { move, score };
    }

    // HARD: Strategic evaluation
    // 1. Finishing a token (guaranteed safety + extra roll)
    if (move.isFinish) score += 160;

    // 2. Capturing opponent tokens (value higher when captured token has progressed far!)
    if (move.captures.length > 0) {
      let captureProgressBonus = 0;
      for (const cap of move.captures) {
        const opp = state.players.find((p) => p.id === cap.playerId);
        const oppToken = opp?.tokens.find((t) => t.id === cap.tokenId);
        if (oppToken) captureProgressBonus += oppToken.steps * 1.4;
      }
      score += 120 + move.captures.length * 30 + captureProgressBonus;
    }

    // 3. Entering colored home lane (permanent immunity)
    if (move.entersHomeColumn) score += 95;

    // 4. Escaping immediate threat behind current square
    if (fromGlobal !== null) {
      const currentThreats = countThreatsBehind(state, currentPlayer.id, fromGlobal);
      if (currentThreats > 0) {
        score += 45 + currentThreats * 22 + move.fromSteps * 0.6;
      }
    }

    // 5. Bringing a token out of home yard (especially when fewer than 2 tokens active)
    if (move.isRelease) {
      const activeTokens = currentPlayer.tokens.filter(
        (t) => t.steps >= 0 && t.steps < HOME_COLUMN_START_STEP
      ).length;
      score += activeTokens === 0 ? 110 : activeTokens === 1 ? 82 : 54;
    }

    // 6. Safety vs exposure on target square
    if (move.landsOnSafe && !move.isFinish && !move.isRelease) {
      score += 50;
    } else if (move.globalTargetIndex !== null) {
      const threatsAtTarget = countThreatsBehind(state, currentPlayer.id, move.globalTargetIndex);
      if (threatsAtTarget > 0) {
        // Penalize exposing a far-progressed token
        score -= threatsAtTarget * (28 + move.toSteps * 0.55);
      }
      // Bonus for stalking an opponent token within 1..6 steps ahead
      const prey = countPreyAhead(state, currentPlayer.id, move.globalTargetIndex);
      score += prey * 10;
    }

    // 7. Reward advancing tokens inside the home column toward finish
    if (move.fromSteps >= HOME_COLUMN_START_STEP) {
      score += 20 + (move.toSteps - HOME_COLUMN_START_STEP) * 6;
    }

    // 8. Slight preference for advancing further tokens so we close out matches
    score += move.toSteps * 0.55;

    // 9. Micro tie-breaker noise
    score += Math.random() * 4;

    return { move, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].move;
}
