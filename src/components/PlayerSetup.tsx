import React from 'react';
import { ArrowLeft, Cpu, Play, User } from 'lucide-react';
import { COLOR_LABELS, DEFAULT_AVATARS, PLAYER_COLORS_ORDER } from '../game/constants';
import type { UIStrings } from '../game/i18n';
import { THEME_LIST, type BoardTheme } from '../game/themes';
import type {
  AIDifficulty,
  BoardThemeId,
  PlayerColor,
  PlayerSetupSlot,
} from '../game/types';
import { AvatarIcon } from './AvatarIcon';

interface PlayerSetupProps {
  theme: BoardTheme;
  strings: UIStrings;
  playerCount: 2 | 3 | 4;
  slots: PlayerSetupSlot[];
  aiDifficulty: AIDifficulty;
  selectedTheme: BoardThemeId;
  isFunMatch?: boolean;
  onChangePlayerCount: (count: 2 | 3 | 4) => void;
  onUpdateSlot: (index: number, patch: Partial<PlayerSetupSlot>) => void;
  onSelectColor: (slotIndex: number, color: PlayerColor) => void;
  onChangeDifficulty: (difficulty: AIDifficulty) => void;
  onChangeTheme: (themeId: BoardThemeId) => void;
  onBack: () => void;
  onStart: () => void;
}

export const PlayerSetup: React.FC<PlayerSetupProps> = ({
  theme,
  strings,
  playerCount,
  slots,
  aiDifficulty,
  selectedTheme,
  isFunMatch = false,
  onChangePlayerCount,
  onUpdateSlot,
  onSelectColor,
  onChangeDifficulty,
  onChangeTheme,
  onBack,
  onStart,
}) => {
  const hasAI = slots.slice(0, playerCount).some((s) => s.controlType === 'ai');

  return (
    <div
      className="min-h-screen w-full felt-backdrop flex flex-col"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      <header
        className="w-full px-4 sm:px-6 py-3 flex items-center justify-between gap-4 border-b"
        style={{ borderColor: theme.surfaceBorder }}
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-white/10 transition min-h-[44px]"
        >
          <ArrowLeft size={18} />
          <span>{strings.back}</span>
        </button>
        <h1 className="font-display text-lg sm:text-xl font-bold">
          {isFunMatch ? 'Fun Match Setup' : 'Match Setup'}
        </h1>
        <div className="w-16" aria-hidden="true" />
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-28 sm:pb-10">
        {/* Player count selector */}
        <section
          className="rounded-2xl p-5 space-y-3"
          style={{
            backgroundColor: theme.surfaceBg,
            border: `1px solid ${theme.surfaceBorder}`,
          }}
        >
          <h2 className="text-sm font-semibold" style={{ color: theme.textSecondary }}>
            Number of Players
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {([2, 3, 4] as const).map((cnt) => {
              const active = playerCount === cnt;
              return (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => onChangePlayerCount(cnt)}
                  className="rounded-xl py-3 text-sm font-bold transition min-h-[48px]"
                  style={{
                    backgroundColor: active ? theme.accent : 'rgba(0,0,0,0.2)',
                    color: active ? theme.accentText : theme.textPrimary,
                    border: active ? 'none' : `1px solid ${theme.surfaceBorder}`,
                  }}
                >
                  {cnt} Players
                </button>
              );
            })}
          </div>
        </section>

        {/* Player configuration cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {slots.slice(0, playerCount).map((slot, idx) => {
            const pal = theme.colors[slot.color];
            return (
              <div
                key={idx}
                className="rounded-2xl p-4 space-y-4"
                style={{
                  backgroundColor: theme.surfaceBg,
                  border: `1px solid ${theme.surfaceBorder}`,
                }}
              >
                <div className="flex items-center gap-3">
                  <AvatarIcon avatarId={slot.avatarId} size="md" />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={`player-name-${idx}`}
                      className="block text-xs font-medium mb-1"
                      style={{ color: theme.textSecondary }}
                    >
                      Slot {idx + 1} · {COLOR_LABELS[slot.color]}
                    </label>
                    <input
                      id={`player-name-${idx}`}
                      type="text"
                      maxLength={14}
                      value={slot.name}
                      onChange={(e) => onUpdateSlot(idx, { name: e.target.value })}
                      className="w-full rounded-lg px-3 py-2 text-sm font-semibold bg-black/25 border border-white/15 focus:border-amber-400 outline-none"
                      style={{ color: theme.textPrimary }}
                    />
                  </div>
                </div>

                {/* Human / Computer toggle */}
                <div className="flex items-center gap-2 p-1 rounded-xl bg-black/20">
                  <button
                    type="button"
                    onClick={() => onUpdateSlot(idx, { controlType: 'human' })}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition min-h-[40px]"
                    style={{
                      backgroundColor:
                        slot.controlType === 'human' ? theme.surfaceElevated : 'transparent',
                      color: slot.controlType === 'human' ? theme.textPrimary : theme.textSecondary,
                    }}
                  >
                    <User size={14} />
                    {strings.human}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSlot(idx, { controlType: 'ai' })}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition min-h-[40px]"
                    style={{
                      backgroundColor:
                        slot.controlType === 'ai' ? theme.surfaceElevated : 'transparent',
                      color: slot.controlType === 'ai' ? theme.textPrimary : theme.textSecondary,
                    }}
                  >
                    <Cpu size={14} />
                    {strings.computer}
                  </button>
                </div>

                {/* Color & Avatar selector */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {PLAYER_COLORS_ORDER.map((c) => {
                      const isSelected = slot.color === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => onSelectColor(idx, c)}
                          aria-label={`Select ${COLOR_LABELS[c]} for slot ${idx + 1}`}
                          className="w-8 h-8 rounded-full transition-transform active:scale-90 flex items-center justify-center"
                          style={{
                            backgroundColor: theme.colors[c].main,
                            boxShadow: isSelected
                              ? '0 0 0 2px #fff, 0 0 0 4px rgba(0,0,0,0.4)'
                              : 'none',
                            transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                          }}
                        >
                          {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const curIdx = DEFAULT_AVATARS.findIndex((a) => a.id === slot.avatarId);
                      const nextAvatar = DEFAULT_AVATARS[(curIdx + 1) % DEFAULT_AVATARS.length];
                      onUpdateSlot(idx, { avatarId: nextAvatar.id });
                    }}
                    className="text-xs font-medium px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition min-h-[36px]"
                    style={{
                      border: `1px solid ${pal.light}44`,
                      color: theme.textSecondary,
                    }}
                  >
                    Change Avatar
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* AI Difficulty & Theme Picker */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="rounded-2xl p-5 space-y-3"
            style={{
              backgroundColor: theme.surfaceBg,
              border: `1px solid ${theme.surfaceBorder}`,
              opacity: hasAI ? 1 : 0.72,
            }}
          >
            <h2 className="text-sm font-semibold" style={{ color: theme.textSecondary }}>
              {strings.aiDifficulty}
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((lvl) => {
                const active = aiDifficulty === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChangeDifficulty(lvl)}
                    className="rounded-xl py-2.5 text-xs sm:text-sm font-semibold capitalize transition min-h-[44px]"
                    style={{
                      backgroundColor: active ? theme.accent : 'rgba(0,0,0,0.2)',
                      color: active ? theme.accentText : theme.textPrimary,
                    }}
                  >
                    {lvl === 'easy' ? strings.easy : lvl === 'medium' ? strings.medium : strings.hard}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="rounded-2xl p-5 space-y-3"
            style={{
              backgroundColor: theme.surfaceBg,
              border: `1px solid ${theme.surfaceBorder}`,
            }}
          >
            <h2 className="text-sm font-semibold" style={{ color: theme.textSecondary }}>
              {strings.boardTheme}
            </h2>
            <div className="flex flex-wrap gap-2">
              {THEME_LIST.map((t) => {
                const active = selectedTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeTheme(t.id)}
                    className="rounded-xl px-3 py-2 text-xs font-semibold transition min-h-[40px]"
                    style={{
                      backgroundColor: active ? theme.accent : 'rgba(0,0,0,0.2)',
                      color: active ? theme.accentText : theme.textPrimary,
                      border: active ? 'none' : `1px solid ${theme.surfaceBorder}`,
                    }}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Desktop Start Button */}
        <div className="hidden sm:flex justify-end pt-2">
          <button
            type="button"
            onClick={onStart}
            className="flex items-center gap-2.5 rounded-2xl px-8 py-4 text-base font-bold shadow-xl transition hover:brightness-110 active:scale-[0.98] min-h-[54px]"
            style={{
              backgroundColor: theme.accent,
              color: theme.accentText,
            }}
          >
            <Play size={20} fill="currentColor" />
            {strings.startGame}
          </button>
        </div>
      </main>

      {/* Mobile thumb-zone Start CTA */}
      <div
        className="sm:hidden fixed bottom-0 left-0 right-0 p-4 pb-safe border-t backdrop-blur-md"
        style={{
          backgroundColor: `${theme.pageBg}ee`,
          borderColor: theme.surfaceBorder,
        }}
      >
        <button
          type="button"
          onClick={onStart}
          className="w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-bold shadow-xl active:scale-[0.98] min-h-[52px]"
          style={{
            backgroundColor: theme.accent,
            color: theme.accentText,
          }}
        >
          <Play size={20} fill="currentColor" />
          {strings.startGame}
        </button>
      </div>
    </div>
  );
};
