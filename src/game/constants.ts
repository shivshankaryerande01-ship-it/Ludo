import type { GridCoord, PlayerColor } from './types';

export const BOARD_GRID_SIZE = 15;
export const MAIN_TRACK_LENGTH = 52;
export const HOME_COLUMN_START_STEP = 51;
export const HOME_COLUMN_END_STEP = 55;
export const FINISH_STEP = 56;
export const TOKENS_PER_PLAYER = 4;

export const PLAYER_COLORS_ORDER: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

/**
 * Starting index on the 52-square clockwise main track for each color.
 */
export const START_INDEX: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

/**
 * Safe squares on the 52-square main track:
 * 4 colored starting squares (0, 13, 26, 39) + 4 star squares (8, 21, 34, 47).
 */
export const SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);

export const STAR_TRACK_INDICES = new Set<number>([8, 21, 34, 47]);

/**
 * Exact clockwise coordinates (row, col) on the 15x15 Ludo grid for indices 0..51.
 * Index 0 is Red's start square (row 6, col 1).
 */
export const MAIN_TRACK_COORDS: GridCoord[] = [
  // 0..4: Red start arm moving right
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },
  // 5..10: Top arm left side moving up
  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 }, // 8 - STAR
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  // 11..12: Top edge moving right (Green enters home column from 11)
  { row: 0, col: 7 },
  { row: 0, col: 8 },
  // 13..17: Top arm right side moving down
  { row: 1, col: 8 }, // 13 - GREEN START
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },
  // 18..23: Right arm top side moving right
  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 }, // 21 - STAR
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  // 24..25: Right edge moving down (Yellow enters home column from 24)
  { row: 7, col: 14 },
  { row: 8, col: 14 },
  // 26..30: Right arm bottom side moving left
  { row: 8, col: 13 }, // 26 - YELLOW START
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },
  // 31..36: Bottom arm right side moving down
  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 }, // 34 - STAR
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  // 37..38: Bottom edge moving left (Blue enters home column from 37)
  { row: 14, col: 7 },
  { row: 14, col: 6 },
  // 39..43: Bottom arm left side moving up
  { row: 13, col: 6 }, // 39 - BLUE START
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },
  // 44..49: Left arm bottom side moving left
  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 }, // 47 - STAR
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  // 50..51: Left edge moving up (Red enters home column from 50)
  { row: 7, col: 0 },
  { row: 6, col: 0 },
];

/**
 * 5 colored home column coordinates for each color (steps 51..55).
 */
export const HOME_COLUMN_COORDS: Record<PlayerColor, GridCoord[]> = {
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
  ],
  yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
  ],
  blue: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
  ],
};

/**
 * Token center coordinates inside each 6x6 home yard (0-based continuous cell units, center = col + 0.5).
 */
export const YARD_TOKEN_CENTERS: Record<PlayerColor, Array<{ x: number; y: number }>> = {
  red: [
    { x: 2, y: 2 },
    { x: 4, y: 2 },
    { x: 2, y: 4 },
    { x: 4, y: 4 },
  ],
  green: [
    { x: 11, y: 2 },
    { x: 13, y: 2 },
    { x: 11, y: 4 },
    { x: 13, y: 4 },
  ],
  yellow: [
    { x: 11, y: 11 },
    { x: 13, y: 11 },
    { x: 11, y: 13 },
    { x: 13, y: 13 },
  ],
  blue: [
    { x: 2, y: 11 },
    { x: 4, y: 11 },
    { x: 2, y: 13 },
    { x: 4, y: 13 },
  ],
};

/**
 * Finished token parking coordinates inside each color's center triangle (step 56).
 */
export const FINISH_TOKEN_CENTERS: Record<PlayerColor, Array<{ x: number; y: number }>> = {
  red: [
    { x: 6.45, y: 7.05 },
    { x: 6.45, y: 7.95 },
    { x: 6.82, y: 7.3 },
    { x: 6.82, y: 7.7 },
  ],
  green: [
    { x: 7.05, y: 6.45 },
    { x: 7.95, y: 6.45 },
    { x: 7.3, y: 6.82 },
    { x: 7.7, y: 6.82 },
  ],
  yellow: [
    { x: 8.55, y: 7.05 },
    { x: 8.55, y: 7.95 },
    { x: 8.18, y: 7.3 },
    { x: 8.18, y: 7.7 },
  ],
  blue: [
    { x: 7.05, y: 8.55 },
    { x: 7.95, y: 8.55 },
    { x: 7.3, y: 8.18 },
    { x: 7.7, y: 8.18 },
  ],
};

export const COLOR_LABELS: Record<PlayerColor, string> = {
  red: 'Red',
  green: 'Green',
  yellow: 'Yellow',
  blue: 'Blue',
};

export const DEFAULT_AVATARS = [
  { id: 'crown', label: 'Crown', bg: '#b45309', accent: '#fde68a' },
  { id: 'star', label: 'Star', bg: '#1d4ed8', accent: '#bfdbfe' },
  { id: 'shield', label: 'Shield', bg: '#047857', accent: '#a7f3d0' },
  { id: 'diamond', label: 'Diamond', bg: '#b91c1c', accent: '#fecaca' },
  { id: 'dice', label: 'Roller', bg: '#6d28d9', accent: '#ddd6fe' },
  { id: 'bolt', label: 'Spark', bg: '#c2410c', accent: '#fed7aa' },
] as const;

export const DEFAULT_PLAYER_NAMES: Record<PlayerColor, string> = {
  red: 'Player 1',
  green: 'Player 2',
  yellow: 'Player 3',
  blue: 'Player 4',
};

export const DEFAULT_BOT_NAMES: string[] = [
  'Atlas',
  'Nova',
  'Rook',
  'Vega',
];

export const DEFAULT_COLORS_BY_COUNT: Record<2 | 3 | 4, PlayerColor[]> = {
  2: ['red', 'yellow'],
  3: ['red', 'green', 'yellow'],
  4: ['red', 'green', 'yellow', 'blue'],
};

/**
 * Convert a token's relative step count into continuous board coordinates (0..15).
 */
export function getTokenCenter(
  color: PlayerColor,
  tokenId: number,
  steps: number
): { x: number; y: number } {
  if (steps < 0) {
    return YARD_TOKEN_CENTERS[color][tokenId] ?? YARD_TOKEN_CENTERS[color][0];
  }
  if (steps >= FINISH_STEP) {
    return FINISH_TOKEN_CENTERS[color][tokenId] ?? FINISH_TOKEN_CENTERS[color][0];
  }
  if (steps >= HOME_COLUMN_START_STEP) {
    const idx = steps - HOME_COLUMN_START_STEP;
    const coord = HOME_COLUMN_COORDS[color][idx];
    return { x: coord.col + 0.5, y: coord.row + 0.5 };
  }
  const globalIdx = (START_INDEX[color] + steps) % MAIN_TRACK_LENGTH;
  const coord = MAIN_TRACK_COORDS[globalIdx];
  return { x: coord.col + 0.5, y: coord.row + 0.5 };
}

/**
 * Map a relative step (0..50) to global main track index (0..51), or null otherwise.
 */
export function getGlobalTrackIndex(color: PlayerColor, steps: number): number | null {
  if (steps < 0 || steps >= HOME_COLUMN_START_STEP) return null;
  return (START_INDEX[color] + steps) % MAIN_TRACK_LENGTH;
}
