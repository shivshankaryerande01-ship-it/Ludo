import React from 'react';
import {
  BookOpen,
  Cpu,
  LogOut,
  Play,
  RotateCcw,
  Settings,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { UIStrings } from '../game/i18n';
import type { BoardTheme } from '../game/themes';
import type { PlayerProfile } from '../game/types';
import { AvatarIcon } from './AvatarIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface MainMenuProps {
  theme: BoardTheme;
  strings: UIStrings;
  profile: PlayerProfile;
  soundEnabled: boolean;
  hasSavedMatch: boolean;
  onResumeMatch: () => void;
  onPlayOffline: () => void;
  onPlayVsComputer: () => void;
  onQuickPlayers: (count: 2 | 3 | 4) => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onOpenRules: () => void;
  onOpenSound: () => void;
  onExitGame: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  theme,
  strings,
  profile,
  soundEnabled,
  hasSavedMatch,
  onResumeMatch,
  onPlayOffline,
  onPlayVsComputer,
  onQuickPlayers,
  onOpenSettings,
  onOpenProfile,
  onOpenRules,
  onOpenSound,
  onExitGame,
}) => {
  const winPct =
    profile.totalMatches > 0 ? Math.round((profile.totalWins / profile.totalMatches) * 100) : 0;

  return (
    <div
      className="min-h-screen w-full felt-backdrop flex flex-col"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      {/* Compact top bar */}
      <header
        className="w-full px-4 sm:px-8 py-3 flex items-center justify-between gap-4 border-b"
        style={{ borderColor: theme.surfaceBorder }}
      >
        <div className="font-display text-lg sm:text-xl font-bold whitespace-nowrap shrink-0">
          {strings.appName}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 min-h-[44px] transition hover:bg-white/10"
            aria-label={strings.playerProfile}
          >
            <AvatarIcon avatarId={profile.avatarId} size="sm" />
            <span className="hidden sm:inline text-sm font-semibold truncate max-w-[120px]">
              {profile.name}
            </span>
          </button>
        </div>
      </header>

      {/* Main balanced layout (wide desktop split, clean mobile stack) */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left hero & board emblem */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left gap-5 animate-float-in">
            <div
              className="w-32 h-32 sm:w-44 sm:h-44 rounded-3xl p-2.5 shadow-2xl grid grid-cols-2 gap-2"
              style={{
                backgroundColor: theme.boardBg,
                border: `4px solid ${theme.boardFrameBorder}`,
              }}
              aria-hidden="true"
            >
              <div className="rounded-xl p-2 grid grid-cols-2 gap-1.5 place-items-center" style={{ backgroundColor: theme.colors.red.main }}>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="w-3.5 h-3.5 rounded-full bg-white/95 shadow-sm" />
                ))}
              </div>
              <div className="rounded-xl p-2 grid grid-cols-2 gap-1.5 place-items-center" style={{ backgroundColor: theme.colors.green.main }}>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="w-3.5 h-3.5 rounded-full bg-white/95 shadow-sm" />
                ))}
              </div>
              <div className="rounded-xl p-2 grid grid-cols-2 gap-1.5 place-items-center" style={{ backgroundColor: theme.colors.blue.main }}>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="w-3.5 h-3.5 rounded-full bg-white/95 shadow-sm" />
                ))}
              </div>
              <div className="rounded-xl p-2 grid grid-cols-2 gap-1.5 place-items-center" style={{ backgroundColor: theme.colors.yellow.main }}>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="w-3.5 h-3.5 rounded-full bg-white/95 shadow-sm" />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-balance">
                {strings.appName}
              </h1>
              <p className="text-sm sm:text-base max-w-md" style={{ color: theme.textSecondary }}>
                Classic 4-player offline Ludo board with smart computer opponents, customizable themes, and saved local stats.
              </p>
              <div
                className="flex items-center justify-center lg:justify-start gap-2 text-xs pt-1 tabular-nums"
                style={{ color: theme.textSecondary }}
              >
                <span>{profile.totalMatches} {strings.totalMatches}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.totalWins} {strings.wins}</span>
                <span aria-hidden="true">·</span>
                <span>{winPct}% {strings.winRate}</span>
                <span aria-hidden="true">·</span>
                <span>{strings.offlineReady}</span>
              </div>
            </div>

          </div>

          {/* Right menu actions grid (all 10 required menu items!) */}
          <div
            className="lg:col-span-7 rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5"
            style={{
              backgroundColor: theme.surfaceBg,
              border: `1px solid ${theme.surfaceBorder}`,
            }}
          >
            {hasSavedMatch && (
              <button
                type="button"
                onClick={onResumeMatch}
                className="w-full flex items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm sm:text-base font-bold transition active:scale-[0.98] min-h-[52px]"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.accentText,
                }}
              >
                <RotateCcw size={18} />
                {strings.resumeMatch}
              </button>
            )}

            {/* Primary play modes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onPlayOffline}
                className="flex items-center justify-center gap-2.5 rounded-2xl px-5 py-4 text-base font-bold shadow-lg transition hover:brightness-110 active:scale-[0.98] min-h-[56px]"
                style={{
                  backgroundColor: hasSavedMatch ? theme.surfaceElevated : theme.accent,
                  color: hasSavedMatch ? theme.textPrimary : theme.accentText,
                  border: hasSavedMatch ? `1px solid ${theme.surfaceBorder}` : 'none',
                }}
              >
                <Play size={20} fill="currentColor" />
                {strings.playOffline}
              </button>

              <button
                type="button"
                onClick={onPlayVsComputer}
                className="flex items-center justify-center gap-2.5 rounded-2xl px-5 py-4 text-base font-bold transition hover:brightness-110 active:scale-[0.98] min-h-[56px]"
                style={{
                  backgroundColor: theme.surfaceElevated,
                  color: theme.textPrimary,
                  border: `1px solid ${theme.surfaceBorder}`,
                }}
              >
                <Cpu size={20} />
                {strings.playVsComputer}
              </button>
            </div>

            {/* Player count shortcuts */}
            <div className="space-y-2">
              <div className="text-xs font-medium" style={{ color: theme.textSecondary }}>
                Quick Match Setup
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {([2, 3, 4] as const).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onQuickPlayers(count)}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl py-3 px-2 font-semibold transition hover:bg-white/10 active:scale-[0.97] min-h-[68px]"
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.16)',
                      border: `1px solid ${theme.surfaceBorder}`,
                    }}
                  >
                    <Users size={18} style={{ color: theme.accent }} />
                    <span className="text-sm whitespace-nowrap">
                      {count === 2
                        ? strings.twoPlayers
                        : count === 3
                        ? strings.threePlayers
                        : strings.fourPlayers}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="h-px w-full" style={{ backgroundColor: theme.surfaceBorder }} />

            {/* Utility menu options */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onOpenSettings}
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium transition hover:bg-white/10 active:scale-[0.98] min-h-[48px]"
                style={{ backgroundColor: 'rgba(0,0,0,0.14)' }}
              >
                <Settings size={17} style={{ color: theme.textSecondary }} />
                <span className="truncate">{strings.gameSettings}</span>
              </button>

              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium transition hover:bg-white/10 active:scale-[0.98] min-h-[48px]"
                style={{ backgroundColor: 'rgba(0,0,0,0.14)' }}
              >
                <User size={17} style={{ color: theme.textSecondary }} />
                <span className="truncate">{strings.playerProfile}</span>
              </button>

              <button
                type="button"
                onClick={onOpenRules}
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium transition hover:bg-white/10 active:scale-[0.98] min-h-[48px]"
                style={{ backgroundColor: 'rgba(0,0,0,0.14)' }}
              >
                <BookOpen size={17} style={{ color: theme.textSecondary }} />
                <span className="truncate">{strings.gameRules}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSound}
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium transition hover:bg-white/10 active:scale-[0.98] min-h-[48px]"
                style={{ backgroundColor: 'rgba(0,0,0,0.14)' }}
              >
                {soundEnabled ? (
                  <Volume2 size={17} style={{ color: theme.textSecondary }} />
                ) : (
                  <VolumeX size={17} style={{ color: theme.textSecondary }} />
                )}
                <span className="truncate">{strings.soundSettings}</span>
              </button>

              <button
                type="button"
                onClick={onExitGame}
                className="col-span-2 sm:col-span-2 flex items-center justify-center gap-2 rounded-xl px-3.5 py-3 text-sm font-medium transition hover:bg-red-500/20 active:scale-[0.98] min-h-[48px]"
                style={{
                  backgroundColor: 'rgba(0,0,0,0.14)',
                  color: '#fca5a5',
                }}
              >
                <LogOut size={17} />
                <span>{strings.exitGame}</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
