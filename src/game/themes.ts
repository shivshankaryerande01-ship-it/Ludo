import type { BoardThemeId, PlayerColor } from './types';

export interface PlayerColorPalette {
  main: string;
  dark: string;
  light: string;
  tint: string;
  text: string;
  tokenBody: string;
  tokenRim: string;
}

export interface BoardTheme {
  id: BoardThemeId;
  name: string;
  description: string;
  // App / page canvas
  pageBg: string;
  surfaceBg: string;
  surfaceElevated: string;
  surfaceBorder: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  isDark: boolean;
  // Board SVG styling
  boardFrameBg: string;
  boardFrameBorder: string;
  boardBg: string;
  cellBg: string;
  cellBorder: string;
  yardInnerBg: string;
  starFill: string;
  arrowFill: string;
  centerStroke: string;
  centerDiscBg: string;
  centerCrownFill: string;
  colors: Record<PlayerColor, PlayerColorPalette>;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardTheme> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    description: 'Iconic royal blue Ludo King tabletop with vivid classic board',
    pageBg: '#0a2e73',
    surfaceBg: '#0f3c91',
    surfaceElevated: '#174eb3',
    surfaceBorder: 'rgba(255, 214, 70, 0.32)',
    textPrimary: '#ffffff',
    textSecondary: '#cfe0ff',
    accent: '#fbbf24',
    accentText: '#1e1b08',
    isDark: true,
    boardFrameBg: '#1e3a8a',
    boardFrameBorder: '#facc15',
    boardBg: '#ffffff',
    cellBg: '#ffffff',
    cellBorder: '#64748b',
    yardInnerBg: '#ffffff',
    starFill: '#475569',
    arrowFill: '#475569',
    centerStroke: '#ffffff',
    centerDiscBg: '#fffdf5',
    centerCrownFill: '#d97706',
    colors: {
      red: { main: '#e11d24', dark: '#991b1b', light: '#fca5a5', tint: '#fee2e2', text: '#ffffff', tokenBody: '#ef232a', tokenRim: '#7f1d1d' },
      green: { main: '#16a34a', dark: '#14532d', light: '#86efac', tint: '#dcfce7', text: '#ffffff', tokenBody: '#1db954', tokenRim: '#0f4723' },
      yellow: { main: '#f5c400', dark: '#a16207', light: '#fef08a', tint: '#fef9c3', text: '#1c1917', tokenBody: '#ffd000', tokenRim: '#854d0e' },
      blue: { main: '#1d72f2', dark: '#1e3a8a', light: '#93c5fd', tint: '#dbeafe', text: '#ffffff', tokenBody: '#2b82ff', tokenRim: '#16357a' },
    },
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    description: 'Royal velvet navy with brushed gold trim',
    pageBg: '#0b1628',
    surfaceBg: '#12223d',
    surfaceElevated: '#1a2f52',
    surfaceBorder: 'rgba(217, 180, 74, 0.28)',
    textPrimary: '#f8f5ec',
    textSecondary: '#cbd5e1',
    accent: '#d9b44a',
    accentText: '#0b1628',
    isDark: true,
    boardFrameBg: '#1e293b',
    boardFrameBorder: '#d9b44a',
    boardBg: '#f6f1e3',
    cellBg: '#fbf8f0',
    cellBorder: '#d6ccb4',
    yardInnerBg: '#fdfbf5',
    starFill: '#8b6f2a',
    arrowFill: '#8b6f2a',
    centerStroke: '#fbf8f0',
    centerDiscBg: '#0f172a',
    centerCrownFill: '#f2cf66',
    colors: {
      red: { main: '#b91c1c', dark: '#7f1d1d', light: '#f87171', tint: '#f7dfdf', text: '#ffffff', tokenBody: '#dc2626', tokenRim: '#651313' },
      green: { main: '#0f766e', dark: '#115e59', light: '#5eead4', tint: '#d5f0ec', text: '#ffffff', tokenBody: '#0d9488', tokenRim: '#0b443e' },
      yellow: { main: '#c6931f', dark: '#854d0e', light: '#f3d26f', tint: '#f8eed0', text: '#1c1917', tokenBody: '#dfb035', tokenRim: '#6f410b' },
      blue: { main: '#1d4ed8', dark: '#1e3a8a', light: '#93c5fd', tint: '#dae5fb', text: '#ffffff', tokenBody: '#2563eb', tokenRim: '#162d6b' },
    },
  },
  dark: {
    id: 'dark',
    name: 'Dark',
    description: 'Low-glare charcoal slate for comfortable night play',
    pageBg: '#0f172a',
    surfaceBg: '#1e293b',
    surfaceElevated: '#273549',
    surfaceBorder: 'rgba(148, 163, 184, 0.22)',
    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8',
    accent: '#38bdf8',
    accentText: '#0f172a',
    isDark: true,
    boardFrameBg: '#020617',
    boardFrameBorder: '#334155',
    boardBg: '#1e293b',
    cellBg: '#182235',
    cellBorder: '#334155',
    yardInnerBg: '#0f172a',
    starFill: '#cbd5e1',
    arrowFill: '#94a3b8',
    centerStroke: '#0f172a',
    centerDiscBg: '#0f172a',
    centerCrownFill: '#facc15',
    colors: {
      red: { main: '#e11d48', dark: '#9f1239', light: '#fda4af', tint: '#3f1522', text: '#ffffff', tokenBody: '#f43f5e', tokenRim: '#881337' },
      green: { main: '#10b981', dark: '#047857', light: '#6ee7b7', tint: '#0d3328', text: '#052e16', tokenBody: '#34d399', tokenRim: '#065f46' },
      yellow: { main: '#f59e0b', dark: '#b45309', light: '#fcd34d', tint: '#3a290b', text: '#1c1917', tokenBody: '#fbbf24', tokenRim: '#92400e' },
      blue: { main: '#3b82f6', dark: '#1d4ed8', light: '#93c5fd', tint: '#162849', text: '#ffffff', tokenBody: '#60a5fa', tokenRim: '#1e3a8a' },
    },
  },
  neon: {
    id: 'neon',
    name: 'Neon',
    description: 'High-contrast luminous arcade board on obsidian',
    pageBg: '#09090b',
    surfaceBg: '#141418',
    surfaceElevated: '#1f1f26',
    surfaceBorder: 'rgba(255, 255, 255, 0.14)',
    textPrimary: '#fafafa',
    textSecondary: '#a1a1aa',
    accent: '#22d3ee',
    accentText: '#09090b',
    isDark: true,
    boardFrameBg: '#09090b',
    boardFrameBorder: '#22d3ee',
    boardBg: '#0e0e14',
    cellBg: '#16161f',
    cellBorder: '#2e2e3e',
    yardInnerBg: '#0b0b10',
    starFill: '#22d3ee',
    arrowFill: '#e4e4e7',
    centerStroke: '#09090b',
    centerDiscBg: '#09090b',
    centerCrownFill: '#22d3ee',
    colors: {
      red: { main: '#ff2e63', dark: '#b5143f', light: '#ff8da9', tint: '#38101c', text: '#ffffff', tokenBody: '#ff4778', tokenRim: '#9f1239' },
      green: { main: '#00e676', dark: '#00a152', light: '#80f3b8', tint: '#0b3320', text: '#052e16', tokenBody: '#1de9b6', tokenRim: '#00695c' },
      yellow: { main: '#ffd600', dark: '#b29500', light: '#ffee80', tint: '#362e07', text: '#18181b', tokenBody: '#ffea00', tokenRim: '#8a7200' },
      blue: { main: '#00b0ff', dark: '#0077b3', light: '#80d7ff', tint: '#09293b', text: '#082f49', tokenBody: '#40c4ff', tokenRim: '#01579b' },
    },
  },
  wooden: {
    id: 'wooden',
    name: 'Wooden',
    description: 'Handcrafted warm walnut and maple tabletop board',
    pageBg: '#3b2416',
    surfaceBg: '#4d301e',
    surfaceElevated: '#5c3a25',
    surfaceBorder: 'rgba(245, 222, 179, 0.2)',
    textPrimary: '#fdf5e6',
    textSecondary: '#e2cba5',
    accent: '#d97706',
    accentText: '#fffaf0',
    isDark: true,
    boardFrameBg: '#2c180e',
    boardFrameBorder: '#b07d4f',
    boardBg: '#ead3ad',
    cellBg: '#f4e4c7',
    cellBorder: '#bfa074',
    yardInnerBg: '#f7ebd5',
    starFill: '#6b4226',
    arrowFill: '#7c4e2d',
    centerStroke: '#f4e4c7',
    centerDiscBg: '#4d301e',
    centerCrownFill: '#f5c45e',
    colors: {
      red: { main: '#b5382a', dark: '#7c2118', light: '#e59a91', tint: '#edd0c9', text: '#fffaf0', tokenBody: '#c94334', tokenRim: '#6b1a12' },
      green: { main: '#387643', dark: '#23502b', light: '#95c49d', tint: '#d5e4d4', text: '#fffaf0', tokenBody: '#458b52', tokenRim: '#1c4023' },
      yellow: { main: '#c98a18', dark: '#8d5d0a', light: '#efd08a', tint: '#f3e3bf', text: '#261708', tokenBody: '#dc9c25', tokenRim: '#734a06' },
      blue: { main: '#2c5c8a', dark: '#1b3d5e', light: '#8eb1d4', tint: '#d0dce6', text: '#fffaf0', tokenBody: '#386ea3', tokenRim: '#16314c' },
    },
  },
};

export const THEME_LIST: BoardTheme[] = [
  BOARD_THEMES.classic,
  BOARD_THEMES.premium,
  BOARD_THEMES.dark,
  BOARD_THEMES.neon,
  BOARD_THEMES.wooden,
];
