import type {
  AdminSettings,
  AppSettings,
  GameState,
  MatchHistoryRecord,
  PlayerProfile,
} from './types';

const KEYS = {
  settings: 'ludo_master_settings_v1',
  profile: 'ludo_master_profile_v1',
  savedGame: 'ludo_master_saved_game_v1',
  admin: 'ludo_master_admin_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  audio: {
    soundEnabled: true,
    musicEnabled: false,
    volume: 0.75,
  },
  aiDifficulty: 'medium',
  theme: 'classic',
  language: 'en',
  tripleSixForfeit: false,
  fastAnimations: false,
};

export const DEFAULT_PROFILE: PlayerProfile = {
  name: 'Player 1',
  avatarId: 'crown',
  totalMatches: 0,
  totalWins: 0,
  totalLosses: 0,
  history: [],
};

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  pin: '1234',
  winnerModeEnabled: false,
  designatedWinnerColor: null,
  designatedWinnerName: null,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<T>;
    if (typeof parsed !== 'object' || parsed === null) return fallback;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage restriction errors silently
  }
}

export function loadSettings(): AppSettings {
  const loaded = safeRead<AppSettings>(KEYS.settings, DEFAULT_SETTINGS);
  return {
    ...DEFAULT_SETTINGS,
    ...loaded,
    audio: {
      ...DEFAULT_SETTINGS.audio,
      ...(loaded.audio ?? {}),
    },
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadProfile(): PlayerProfile {
  const loaded = safeRead<PlayerProfile>(KEYS.profile, DEFAULT_PROFILE);
  return {
    ...DEFAULT_PROFILE,
    ...loaded,
    history: Array.isArray(loaded.history) ? loaded.history.slice(0, 30) : [],
  };
}

export function saveProfile(profile: PlayerProfile): void {
  safeWrite(KEYS.profile, profile);
}

export function recordMatchInProfile(
  profile: PlayerProfile,
  record: MatchHistoryRecord
): PlayerProfile {
  // Exhibition / predetermined Winner Mode matches are logged separately and do not inflate competitive W/L totals
  const countCompetitive = !record.isExhibition;
  const next: PlayerProfile = {
    ...profile,
    totalMatches: profile.totalMatches + (countCompetitive ? 1 : 0),
    totalWins: profile.totalWins + (countCompetitive && record.humanWon ? 1 : 0),
    totalLosses: profile.totalLosses + (countCompetitive && !record.humanWon ? 1 : 0),
    history: [record, ...profile.history].slice(0, 30),
  };
  saveProfile(next);
  return next;
}

export function loadSavedGame(): GameState | null {
  try {
    const raw = window.localStorage.getItem(KEYS.savedGame);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.players) || parsed.turnPhase === 'finished') {
      return null;
    }
    return {
      ...parsed,
      turnPhase: parsed.turnPhase === 'rolling' || parsed.turnPhase === 'animating'
        ? 'roll'
        : parsed.turnPhase,
    };
  } catch {
    return null;
  }
}

export function saveActiveGame(state: GameState | null): void {
  try {
    if (!state || state.turnPhase === 'finished') {
      window.localStorage.removeItem(KEYS.savedGame);
      return;
    }
    window.localStorage.setItem(KEYS.savedGame, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadAdminSettings(): AdminSettings {
  return safeRead<AdminSettings>(KEYS.admin, DEFAULT_ADMIN_SETTINGS);
}

export function saveAdminSettings(admin: AdminSettings): void {
  safeWrite(KEYS.admin, admin);
}

/**
 * Automatically reset Winner Mode back to OFF after every match.
 */
export function resetWinnerMode(admin: AdminSettings): AdminSettings {
  const next: AdminSettings = {
    ...admin,
    winnerModeEnabled: false,
    designatedWinnerColor: null,
    designatedWinnerName: null,
  };
  saveAdminSettings(next);
  return next;
}
