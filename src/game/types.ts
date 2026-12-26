export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export type PlayerControlType = 'human' | 'ai';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export type BoardThemeId = 'classic' | 'premium' | 'dark' | 'neon' | 'wooden';

export type LanguageCode = 'en' | 'hi' | 'es' | 'fr';

export type ScreenId =
  | 'menu'
  | 'setup'
  | 'game'
  | 'winner'
  | 'exited';

export type TurnPhase = 'roll' | 'rolling' | 'move' | 'animating' | 'finished';

export interface TokenState {
  id: number; // 0..3 within player
  color: PlayerColor;
  /**
   * -1 = inside home yard
   * 0..50 = on main 52-square track (relative to player's start index)
   * 51..55 = on player's 5-square colored home column
   * 56 = finished in center triangle
   */
  steps: number;
}

export interface PlayerState {
  id: string;
  name: string;
  color: PlayerColor;
  controlType: PlayerControlType;
  avatarId: string;
  tokens: TokenState[];
  finishedOrder: number | null; // 1..4 when finished
  stats: {
    captures: number;
    timesCaptured: number;
    sixesRolled: number;
    turnsTaken: number;
  };
}

export interface MoveOption {
  tokenId: number;
  fromSteps: number;
  toSteps: number;
  isRelease: boolean;
  isFinish: boolean;
  captures: Array<{ playerId: string; color: PlayerColor; tokenId: number }>;
  landsOnSafe: boolean;
  entersHomeColumn: boolean;
  globalTargetIndex: number | null; // 0..51 if on main track
  path: Array<{ steps: number; globalIndex: number | null }>;
}

export interface GameEvent {
  type: 'roll' | 'move' | 'release' | 'capture' | 'safe' | 'home_entry' | 'finish' | 'skip' | 'extra_turn' | 'win';
  color?: PlayerColor;
  playerName?: string;
  diceValue?: number;
  message: string;
  capturedColor?: PlayerColor;
  capturedTokenId?: number;
  timestamp: number;
}

export interface WinnerModeState {
  enabled: boolean;
  designatedWinnerPlayerId: string | null;
  designatedWinnerName: string | null;
  designatedWinnerColor: PlayerColor | null;
  participantsNotified: boolean;
  matchConcludedByDeclaration: boolean;
}

export interface GameState {
  matchId: string;
  startedAt: number;
  players: PlayerState[];
  currentPlayerIndex: number;
  turnPhase: TurnPhase;
  diceValue: number | null;
  consecutiveSixes: number;
  legalMoves: MoveOption[];
  rankings: string[]; // player IDs in finishing order
  aiDifficulty: AIDifficulty;
  tripleSixForfeit: boolean;
  lastEvent: GameEvent | null;
  winnerMode: WinnerModeState;
  turnCount: number;
  isExhibition: boolean;
}

export interface PlayerSetupSlot {
  slotIndex: number;
  name: string;
  color: PlayerColor;
  controlType: PlayerControlType;
  avatarId: string;
}

export interface MatchHistoryRecord {
  id: string;
  date: number;
  playerCount: number;
  winnerName: string;
  winnerColor: PlayerColor;
  humanWon: boolean;
  isExhibition: boolean;
  rankings: Array<{
    name: string;
    color: PlayerColor;
    controlType: PlayerControlType;
    rank: number;
    finishedTokens: number;
    captures: number;
  }>;
  turns: number;
}

export interface PlayerProfile {
  name: string;
  avatarId: string;
  totalMatches: number;
  totalWins: number;
  totalLosses: number;
  history: MatchHistoryRecord[];
}

export interface AudioSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number; // 0..1
}

export interface AppSettings {
  audio: AudioSettings;
  aiDifficulty: AIDifficulty;
  theme: BoardThemeId;
  language: LanguageCode;
  tripleSixForfeit: boolean;
  fastAnimations: boolean;
}

export interface AdminSettings {
  pin: string;
  winnerModeEnabled: boolean;
  designatedWinnerColor: PlayerColor | null;
  designatedWinnerName: string | null;
}

export interface GridCoord {
  row: number;
  col: number;
}
