import React from 'react';
import type { PlayerColorPalette } from '../game/themes';

interface Dice3DProps {
  value: number | null;
  rolling: boolean;
  canRoll: boolean;
  isActiveTurn?: boolean;
  colorPalette: PlayerColorPalette;
  label: string;
  onRoll: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [25, 25],
    [75, 75],
  ],
  3: [
    [25, 25],
    [50, 50],
    [75, 75],
  ],
  4: [
    [25, 25],
    [75, 25],
    [25, 75],
    [75, 75],
  ],
  5: [
    [25, 25],
    [75, 25],
    [50, 50],
    [25, 75],
    [75, 75],
  ],
  6: [
    [25, 22],
    [75, 22],
    [25, 50],
    [75, 50],
    [25, 78],
    [75, 78],
  ],
};

export const Dice3D: React.FC<Dice3DProps> = ({
  value,
  rolling,
  canRoll,
  isActiveTurn = false,
  colorPalette,
  label,
  onRoll,
  size = 'md',
}) => {
  const displayValue = value ?? 6;
  const pips = PIP_POSITIONS[displayValue] ?? PIP_POSITIONS[6];

  const outerClass =
    size === 'sm'
      ? 'w-11 h-11 sm:w-13 sm:h-13 rounded-xl'
      : size === 'lg'
      ? 'w-16 h-16 sm:w-18 sm:h-18 rounded-2xl'
      : 'w-12 h-12 sm:w-14 sm:h-14 rounded-xl';

  const hitMin = size === 'sm' ? 48 : size === 'lg' ? 68 : 54;

  return (
    <button
      type="button"
      onClick={onRoll}
      disabled={!canRoll || rolling}
      aria-label={label}
      className={`group relative flex items-center justify-center rounded-xl p-1 transition-transform active:scale-95 disabled:cursor-default ${
        canRoll && !rolling ? 'hover:scale-105 cursor-pointer' : ''
      } ${!isActiveTurn && !rolling ? 'opacity-60 saturate-75' : 'opacity-100'}`}
      style={{
        minWidth: hitMin,
        minHeight: hitMin,
        perspective: '480px',
      }}
    >
      {/* Active golden glow ring when it's this player's turn to roll */}
      {canRoll && !rolling && (
        <span
          className="absolute inset-0 rounded-xl opacity-85 animate-pulse pointer-events-none"
          style={{
            boxShadow: `0 0 0 2.5px #fde047, 0 0 18px ${colorPalette.light}`,
          }}
        />
      )}

      <div
        className={`${outerClass} relative flex items-center justify-center transition-shadow ${
          rolling ? 'animate-dice-roll' : value !== null ? 'animate-dice-settle' : ''
        }`}
        style={{
          background:
            'linear-gradient(145deg, #ffffff 0%, #f5f3ee 58%, #d6d0c4 100%)',
          boxShadow: isActiveTurn
            ? `0 5px 14px rgba(0,0,0,0.38), inset 0 -3px 0 rgba(0,0,0,0.18), inset 0 2px 0 rgba(255,255,255,0.95), 0 0 0 2px ${colorPalette.main}`
            : '0 3px 8px rgba(0,0,0,0.28), inset 0 -2.5px 0 rgba(0,0,0,0.15), inset 0 2px 0 rgba(255,255,255,0.85)',
        }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full p-1.5" aria-hidden="true">
          {pips.map(([cx, cy], idx) => (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r={displayValue === 1 ? 14 : 10.5}
                fill={displayValue === 1 ? colorPalette.main : '#111827'}
              />
              <circle
                cx={cx - 2.6}
                cy={cy - 2.6}
                r={displayValue === 1 ? 3.2 : 2.2}
                fill="rgba(255,255,255,0.45)"
              />
            </g>
          ))}
        </svg>
      </div>
    </button>
  );
};
