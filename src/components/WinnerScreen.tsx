import React from 'react';
import { Home, RotateCcw, Trophy } from 'lucide-react';
import { COLOR_LABELS, FINISH_STEP } from '../game/constants';
import { getOrderedRankings } from '../game/engine';
import type { UIStrings } from '../game/i18n';
import type { BoardTheme } from '../game/themes';
import type { GameState } from '../game/types';
import { AvatarIcon } from './AvatarIcon';
import { ConfettiCanvas } from './ConfettiCanvas';

interface WinnerScreenProps {
  game: GameState;
  theme: BoardTheme;
  strings: UIStrings;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const WinnerScreen: React.FC<WinnerScreenProps> = ({
  game,
  theme,
  strings,
  onPlayAgain,
  onMainMenu,
}) => {
  const rankings = getOrderedRankings(game);
  const champion = rankings[0];
  const pal = theme.colors[champion.color];

  return (
    <div
      className="min-h-screen w-full felt-backdrop flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      <ConfettiCanvas active />

      <div
        className="relative z-50 w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 animate-float-in"
        style={{
          backgroundColor: theme.surfaceBg,
          border: `2px solid ${pal.main}`,
        }}
      >
        <div className="flex flex-col items-center text-center gap-3">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center shadow-xl"
            style={{
              backgroundColor: pal.main,
              color: pal.text,
              boxShadow: `0 0 32px ${pal.main}88`,
            }}
          >
            <Trophy size={40} />
          </div>
          <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: theme.accent }}>
            {game.isExhibition ? 'Fun Match Winner' : strings.winner}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{champion.name}</h1>
          <div className="text-sm tabular-nums" style={{ color: theme.textSecondary }}>
            {COLOR_LABELS[champion.color]} · {game.turnCount} turns · {champion.stats.captures} captures
          </div>
        </div>

        {/* Final Rankings */}
        <div className="space-y-2">
          <h2 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
            {strings.finalRankings}
          </h2>
          <div className="divide-y divide-white/10 rounded-2xl overflow-hidden bg-black/20">
            {rankings.map((player, index) => {
              const pPal = theme.colors[player.color];
              const finished = player.tokens.filter((t) => t.steps >= FINISH_STEP).length;
              return (
                <div
                  key={player.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 tabular-nums"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{
                        backgroundColor: index === 0 ? '#eab308' : 'rgba(255,255,255,0.12)',
                        color: index === 0 ? '#1c1917' : theme.textPrimary,
                      }}
                    >
                      {index + 1}
                    </span>
                    <AvatarIcon avatarId={player.avatarId} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{player.name}</div>
                      <div className="text-xs" style={{ color: theme.textSecondary }}>
                        <span
                          className="inline-block w-2 h-2 rounded-full mr-1.5"
                          style={{ backgroundColor: pPal.main }}
                        />
                        {COLOR_LABELS[player.color]}
                        {player.controlType === 'ai' ? ' · AI' : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-xs shrink-0" style={{ color: theme.textSecondary }}>
                    <div className="font-bold text-sm" style={{ color: theme.textPrimary }}>
                      {finished}/4 home
                    </div>
                    <div>{player.stats.captures} cap</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 rounded-2xl py-3.5 px-5 text-sm sm:text-base font-bold transition hover:brightness-110 active:scale-[0.98] min-h-[52px]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            <RotateCcw size={18} />
            {strings.playAgain}
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="flex items-center justify-center gap-2 rounded-2xl py-3.5 px-5 text-sm sm:text-base font-bold transition hover:bg-white/15 active:scale-[0.98] min-h-[52px]"
            style={{
              backgroundColor: theme.surfaceElevated,
              color: theme.textPrimary,
              border: `1px solid ${theme.surfaceBorder}`,
            }}
          >
            <Home size={18} />
            {strings.mainMenu}
          </button>
        </div>
      </div>
    </div>
  );
};
