import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Home,
  Maximize2,
  Minimize2,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FINISH_STEP } from '../game/constants';
import type { UIStrings } from '../game/i18n';
import type { BoardTheme } from '../game/themes';
import type { GameState, PlayerColor, PlayerState } from '../game/types';
import { AvatarIcon } from './AvatarIcon';
import { BoardSVG, type BoardEffect } from './BoardSVG';
import { Dice3D } from './Dice3D';

interface GameViewProps {
  game: GameState;
  theme: BoardTheme;
  strings: UIStrings;
  soundEnabled: boolean;
  isRolling: boolean;
  isFullscreen: boolean;
  playerLastDice: Record<string, number>;
  tokenOverrides: Record<string, { x: number; y: number; scale?: number }>;
  effects: BoardEffect[];
  onRollDice: () => void;
  onTokenClick: (tokenId: number) => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

interface CornerPodProps {
  player: PlayerState | undefined;
  side: 'left' | 'right';
  theme: BoardTheme;
  strings: UIStrings;
  isActive: boolean;
  isRolling: boolean;
  canRoll: boolean;
  diceValue: number | null;
  consecutiveSixes: number;
  onRollDice: () => void;
}

const CornerPlayerPod: React.FC<CornerPodProps> = ({
  player,
  side,
  theme,
  strings,
  isActive,
  isRolling,
  canRoll,
  diceValue,
  consecutiveSixes,
  onRollDice,
}) => {
  if (!player) {
    return <div className="h-[68px] sm:h-[78px]" aria-hidden="true" />;
  }

  const pal = theme.colors[player.color];
  const finishedCount = player.tokens.filter((t) => t.steps >= FINISH_STEP).length;

  const profileSection = (
    <div
      className={`flex items-center gap-2 min-w-0 flex-1 ${
        side === 'right' ? 'flex-row-reverse text-right' : 'flex-row text-left'
      }`}
    >
      <div
        className="relative shrink-0 rounded-xl p-0.5"
        style={{ backgroundColor: pal.main }}
      >
        <AvatarIcon avatarId={player.avatarId} size="sm" />
        {player.controlType === 'ai' && (
          <span
            className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-amber-300 border border-white/60"
            title="Computer AI"
          >
            <Cpu size={9} />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-xs sm:text-sm font-extrabold truncate leading-tight">
          {player.name}
        </div>
        {/* 4 compact token status dots (filled gold = finished, colored = on board, dim = in yard) */}
        <div
          className={`flex items-center gap-1 mt-1 ${
            side === 'right' ? 'justify-end' : 'justify-start'
          }`}
        >
          {player.tokens.map((t) => {
            const dotColor =
              t.steps >= FINISH_STEP
                ? '#facc15'
                : t.steps >= 0
                ? '#ffffff'
                : 'rgba(255,255,255,0.28)';
            return (
              <span
                key={t.id}
                className="w-2.5 h-2.5 rounded-full border border-black/30"
                style={{ backgroundColor: dotColor }}
              />
            );
          })}
          {isActive && consecutiveSixes > 0 && (
            <span className="text-[10px] font-bold text-amber-200 ml-0.5 tabular-nums">
              {consecutiveSixes}×6
            </span>
          )}
        </div>
        <div
          className="text-[10px] font-semibold mt-0.5 leading-none truncate opacity-90"
          style={{ color: isActive ? '#fef08a' : theme.textSecondary }}
        >
          {isActive
            ? canRoll
              ? strings.rollDice
              : isRolling
              ? strings.rolling
              : player.controlType === 'ai'
              ? strings.computerThinking
              : strings.chooseToken
            : `${finishedCount}/4`}
        </div>
      </div>
    </div>
  );

  const diceSection = (
    <div className="relative flex items-center shrink-0">
      {canRoll && !isRolling && side === 'left' && (
        <span className="hidden sm:flex text-amber-300 animate-turn-arrow-right -mr-1">
          <ChevronRight size={18} strokeWidth={3} />
        </span>
      )}
      <div
        className="rounded-xl p-0.5"
        style={{
          backgroundColor: 'rgba(0,0,0,0.28)',
          border: `1.5px solid ${isActive ? '#fde047' : 'rgba(255,255,255,0.18)'}`,
        }}
      >
        <Dice3D
          value={diceValue}
          rolling={isActive && isRolling}
          canRoll={canRoll}
          isActiveTurn={isActive}
          colorPalette={pal}
          label={canRoll ? `${player.name}: ${strings.rollDice}` : `${player.name} dice`}
          onRoll={onRollDice}
          size="sm"
        />
      </div>
      {canRoll && !isRolling && side === 'right' && (
        <span className="hidden sm:flex text-amber-300 animate-turn-arrow-left -ml-1">
          <ChevronLeft size={18} strokeWidth={3} />
        </span>
      )}
    </div>
  );

  return (
    <div
      className={`flex items-center gap-2 rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 transition-all min-h-[68px] sm:min-h-[78px] ${
        isActive ? 'animate-active-pod' : ''
      }`}
      style={{
        background: isActive
          ? `linear-gradient(135deg, ${pal.main}ee 0%, ${pal.dark}f2 100%)`
          : `linear-gradient(135deg, ${theme.surfaceElevated}dd 0%, ${theme.surfaceBg}ee 100%)`,
        border: isActive
          ? '2px solid #fde047'
          : `1.5px solid ${pal.main}99`,
        color: isActive ? pal.text : theme.textPrimary,
      }}
    >
      {side === 'left' ? (
        <>
          {profileSection}
          {diceSection}
        </>
      ) : (
        <>
          {diceSection}
          {profileSection}
        </>
      )}
    </div>
  );
};

export const GameView: React.FC<GameViewProps> = ({
  game,
  theme,
  strings,
  soundEnabled,
  isRolling,
  isFullscreen,
  playerLastDice,
  tokenOverrides,
  effects,
  onRollDice,
  onTokenClick,
  onToggleSound,
  onToggleFullscreen,
  onOpenSettings,
  onRestart,
  onMainMenu,
}) => {
  const currentPlayer = game.players[game.currentPlayerIndex];
  const isHumanTurn = currentPlayer.controlType === 'human';

  // Map players strictly to their matching board corner color so EVERY player's dice sits next to their yard!
  const playerByColor = new Map<PlayerColor, { player: PlayerState; index: number }>();
  game.players.forEach((p, idx) => {
    playerByColor.set(p.color, { player: p, index: idx });
  });

  const renderCorner = (color: PlayerColor, side: 'left' | 'right') => {
    const entry = playerByColor.get(color);
    const isActive =
      Boolean(entry) &&
      entry!.index === game.currentPlayerIndex &&
      game.turnPhase !== 'finished';
    const canRoll =
      isActive &&
      entry!.player.controlType === 'human' &&
      game.turnPhase === 'roll' &&
      !isRolling;
    const shownValue = entry
      ? isActive && game.diceValue !== null
        ? game.diceValue
        : playerLastDice[entry.player.id] ?? 6
      : null;

    return (
      <CornerPlayerPod
        player={entry?.player}
        side={side}
        theme={theme}
        strings={strings}
        isActive={isActive}
        isRolling={isActive && isRolling}
        canRoll={canRoll}
        diceValue={shownValue}
        consecutiveSixes={isActive ? game.consecutiveSixes : 0}
        onRollDice={onRollDice}
      />
    );
  };

  return (
    <div
      className="min-h-screen w-full felt-backdrop flex flex-col overflow-x-hidden"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      {/* Compact Ludo King Top Header Bar */}
      <header
        className="w-full px-3 sm:px-6 py-1.5 pt-safe flex items-center justify-between gap-2 border-b shrink-0"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.24)',
          borderColor: theme.surfaceBorder,
        }}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onMainMenu}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition"
            aria-label={strings.mainMenu}
            title={strings.mainMenu}
          >
            <Home size={18} />
          </button>
          <span className="hidden sm:inline font-display font-bold text-base whitespace-nowrap ml-1 text-amber-300">
            {strings.appName}
          </span>
        </div>

        {/* Center live game event banner */}
        <div className="flex-1 min-w-0 text-center px-1">
          <div className="inline-flex items-center gap-1.5 max-w-full truncate rounded-full bg-black/35 px-3 py-1 text-xs sm:text-sm font-bold text-white border border-white/15">
            {game.isExhibition && (
              <span className="shrink-0 text-[10px] font-extrabold text-amber-300">
                Fun Match ·
              </span>
            )}
            <span className="truncate">
              {game.lastEvent?.message ?? `${currentPlayer.name}'s turn`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition"
            aria-label="Toggle Sound"
          >
            {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition"
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition"
            aria-label={strings.restartGame}
            title={strings.restartGame}
          >
            <RotateCcw size={17} />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition"
            aria-label={strings.gameSettings}
          >
            <Settings size={17} />
          </button>
        </div>
      </header>

      {/* Authentic Ludo King Center Tabletop: Top 2 Dice Pods + Glossy Board + Bottom 2 Dice Pods */}
      <main className="flex-1 w-full px-2 sm:px-4 py-2 sm:py-3 pb-safe flex items-center justify-center">
        <div className="w-full max-w-[min(96vw,600px,70vh)] sm:max-w-[min(94vw,640px,74vh)] flex flex-col gap-2 sm:gap-2.5">
          {/* Top Row: RED (top-left) & GREEN (top-right) */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {renderCorner('red', 'left')}
            {renderCorner('green', 'right')}
          </div>

          {/* Center Classic Board */}
          <BoardSVG
            game={game}
            theme={theme}
            tokenOverrides={tokenOverrides}
            effects={effects}
            onTokenClick={onTokenClick}
            interactive={isHumanTurn && game.turnPhase === 'move'}
          />

          {/* Bottom Row: BLUE (bottom-left) & YELLOW (bottom-right) */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {renderCorner('blue', 'left')}
            {renderCorner('yellow', 'right')}
          </div>
        </div>
      </main>
    </div>
  );
};
