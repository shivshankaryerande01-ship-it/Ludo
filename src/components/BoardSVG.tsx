import React, { useMemo } from 'react';
import {
  HOME_COLUMN_COORDS,
  MAIN_TRACK_COORDS,
  START_INDEX,
  STAR_TRACK_INDICES,
  YARD_TOKEN_CENTERS,
  getTokenCenter,
} from '../game/constants';
import type { BoardTheme } from '../game/themes';
import type { GameState, MoveOption, PlayerColor } from '../game/types';

export interface BoardEffect {
  id: string;
  x: number;
  y: number;
  color: string;
  kind: 'capture' | 'safe' | 'finish' | 'release';
}

interface BoardSVGProps {
  game: GameState;
  theme: BoardTheme;
  tokenOverrides: Record<string, { x: number; y: number; scale?: number }>;
  effects: BoardEffect[];
  onTokenClick: (tokenId: number) => void;
  interactive: boolean;
}

const YARD_LAYOUTS: Array<{ color: PlayerColor; x: number; y: number; labelX: number; labelY: number }> = [
  { color: 'red', x: 0, y: 0, labelX: 3, labelY: 0.48 },
  { color: 'green', x: 9, y: 0, labelX: 12, labelY: 0.48 },
  { color: 'blue', x: 0, y: 9, labelX: 3, labelY: 14.55 },
  { color: 'yellow', x: 9, y: 9, labelX: 12, labelY: 14.55 },
];

const ENTRY_ARROWS: Array<{ x: number; y: number; rotate: number; color: PlayerColor }> = [
  { x: 0.5, y: 7.5, rotate: 0, color: 'red' },
  { x: 7.5, y: 0.5, rotate: 90, color: 'green' },
  { x: 14.5, y: 7.5, rotate: 180, color: 'yellow' },
  { x: 7.5, y: 14.5, rotate: 270, color: 'blue' },
];

const START_COLOR_MAP: Record<number, PlayerColor> = {
  [START_INDEX.red]: 'red',
  [START_INDEX.green]: 'green',
  [START_INDEX.yellow]: 'yellow',
  [START_INDEX.blue]: 'blue',
};

function StarGlyph({ cx, cy, r, fill, stroke }: { cx: number; cy: number; r: number; fill: string; stroke?: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.44;
    pts.push(`${(cx + Math.cos(angle) * rad).toFixed(3)},${(cy + Math.sin(angle) * rad).toFixed(3)}`);
  }
  return (
    <polygon
      points={pts.join(' ')}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? 0.045 : 0}
      strokeLinejoin="round"
    />
  );
}

interface RenderTokenItem {
  key: string;
  playerId: string;
  tokenId: number;
  color: PlayerColor;
  steps: number;
  baseX: number;
  baseY: number;
  drawX: number;
  drawY: number;
  scale: number;
  isSelectable: boolean;
  isCurrentPlayer: boolean;
  isAnimating: boolean;
  moveOption?: MoveOption;
}

export const BoardSVG: React.FC<BoardSVGProps> = ({
  game,
  theme,
  tokenOverrides,
  effects,
  onTokenClick,
  interactive,
}) => {
  const currentPlayer = game.players[game.currentPlayerIndex];

  const legalMoveMap = useMemo(() => {
    const map = new Map<number, MoveOption>();
    if (interactive && game.turnPhase === 'move') {
      for (const mv of game.legalMoves) {
        map.set(mv.tokenId, mv);
      }
    }
    return map;
  }, [interactive, game.turnPhase, game.legalMoves]);

  const playerByColor = useMemo(() => {
    const map = new Map<PlayerColor, string>();
    for (const p of game.players) {
      map.set(p.color, p.name);
    }
    return map;
  }, [game.players]);

  const tokens = useMemo<RenderTokenItem[]>(() => {
    const raw: RenderTokenItem[] = [];

    for (const player of game.players) {
      const isCurrent = player.id === currentPlayer?.id;
      for (const token of player.tokens) {
        const key = `${player.id}:${token.id}`;
        const override = tokenOverrides[key];
        const center = getTokenCenter(player.color, token.id, token.steps);
        const moveOption = isCurrent ? legalMoveMap.get(token.id) : undefined;
        raw.push({
          key,
          playerId: player.id,
          tokenId: token.id,
          color: player.color,
          steps: token.steps,
          baseX: override ? override.x : center.x,
          baseY: override ? override.y : center.y,
          drawX: override ? override.x : center.x,
          drawY: override ? override.y : center.y,
          scale: override?.scale ?? 1,
          isSelectable: Boolean(moveOption),
          isCurrentPlayer: isCurrent,
          isAnimating: Boolean(override),
          moveOption,
        });
      }
    }

    // Offset stacked tokens on shared cells so every pin stays clearly visible and tappable
    const groups = new Map<string, RenderTokenItem[]>();
    for (const item of raw) {
      if (item.isAnimating || item.steps < 0 || item.steps >= 56) continue;
      const cellKey = `${Math.round(item.baseX * 10)},${Math.round(item.baseY * 10)}`;
      const list = groups.get(cellKey);
      if (list) list.push(item);
      else groups.set(cellKey, [item]);
    }

    for (const group of groups.values()) {
      if (group.length <= 1) continue;
      const count = group.length;
      group.forEach((item, idx) => {
        if (count === 2) {
          const offset = idx === 0 ? -0.18 : 0.18;
          item.drawX = item.baseX + offset;
          item.drawY = item.baseY - offset * 0.2;
          item.scale = 0.8;
        } else if (count === 3) {
          const offsets = [
            [-0.19, -0.12],
            [0.19, -0.12],
            [0, 0.18],
          ];
          item.drawX = item.baseX + offsets[idx][0];
          item.drawY = item.baseY + offsets[idx][1];
          item.scale = 0.72;
        } else {
          const angle = (Math.PI * 2 * idx) / count - Math.PI / 4;
          const rad = 0.22;
          item.drawX = item.baseX + Math.cos(angle) * rad;
          item.drawY = item.baseY + Math.sin(angle) * rad;
          item.scale = 0.65;
        }
      });
    }

    raw.sort((a, b) => {
      if (a.isAnimating !== b.isAnimating) return a.isAnimating ? 1 : -1;
      if (a.isSelectable !== b.isSelectable) return a.isSelectable ? 1 : -1;
      if (a.isCurrentPlayer !== b.isCurrentPlayer) return a.isCurrentPlayer ? 1 : -1;
      // Render lower Y tokens slightly behind higher Y tokens for crisp 3D pin layering
      return a.drawY - b.drawY;
    });

    return raw;
  }, [game.players, currentPlayer?.id, tokenOverrides, legalMoveMap]);

  const targetHints = useMemo(() => {
    if (!interactive || game.turnPhase !== 'move') return [];
    const seen = new Set<string>();
    const list: Array<{ x: number; y: number; color: string; isCapture: boolean }> = [];
    for (const mv of game.legalMoves) {
      if (!currentPlayer) continue;
      const dest = getTokenCenter(currentPlayer.color, mv.tokenId, mv.toSteps);
      const key = `${dest.x.toFixed(2)},${dest.y.toFixed(2)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        x: dest.x,
        y: dest.y,
        color: theme.colors[currentPlayer.color].main,
        isCapture: mv.captures.length > 0,
      });
    }
    return list;
  }, [interactive, game.turnPhase, game.legalMoves, currentPlayer, theme]);

  return (
    <div
      className="relative w-full aspect-square rounded-[20px] p-1.5 sm:p-2 shadow-2xl select-none"
      style={{
        background: `linear-gradient(145deg, ${theme.boardFrameBorder} 0%, ${theme.boardFrameBg} 38%, ${theme.boardFrameBg} 70%, ${theme.boardFrameBorder} 100%)`,
        boxShadow: '0 14px 36px rgba(0,0,0,0.48), inset 0 2px 3px rgba(255,255,255,0.45)',
      }}
    >
      <svg
        viewBox="0 0 15 15"
        className="w-full h-full rounded-xl block"
        style={{
          backgroundColor: theme.boardBg,
          boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.2)',
        }}
        role="img"
        aria-label="LUDO MASTER game board"
      >
        <defs>
          <radialGradient id="tokenGloss" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
            <stop offset="52%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.28)" />
          </radialGradient>
          <linearGradient id="yardShine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.02)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.16)" />
          </linearGradient>
        </defs>

        {/* 1. Four Classic Ludo King Home Yards */}
        {YARD_LAYOUTS.map(({ color, x, y, labelX, labelY }) => {
          const pal = theme.colors[color];
          const activeName = playerByColor.get(color);
          const isTurnYard = currentPlayer?.color === color && game.turnPhase !== 'finished';
          return (
            <g key={color} opacity={activeName ? 1 : 0.45}>
              <rect
                x={x}
                y={y}
                width={6}
                height={6}
                fill={pal.main}
                stroke={theme.cellBorder}
                strokeWidth={0.04}
              />
              <rect x={x} y={y} width={6} height={6} fill="url(#yardShine)" />

              {/* Inner white square card */}
              <rect
                x={x + 0.88}
                y={y + 0.88}
                width={4.24}
                height={4.24}
                rx={0.28}
                fill={theme.yardInnerBg}
                stroke={pal.dark}
                strokeWidth={0.07}
              />

              {/* Highlight border when it's this yard's turn */}
              {isTurnYard && (
                <rect
                  x={x + 0.12}
                  y={y + 0.12}
                  width={5.76}
                  height={5.76}
                  rx={0.26}
                  fill="none"
                  stroke="#fef08a"
                  strokeWidth={0.14}
                />
              )}

              {/* 4 Circular token resting pads */}
              {YARD_TOKEN_CENTERS[color].map((pt, idx) => (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={0.58}
                    fill={pal.tint}
                    stroke={pal.main}
                    strokeWidth={0.08}
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={0.44}
                    fill={pal.main}
                    opacity={0.18}
                  />
                </g>
              ))}

              {/* Subtle player tag inside colored bezel */}
              {activeName && (
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={pal.text}
                  fontSize={0.38}
                  fontWeight={800}
                  opacity={0.92}
                  style={{ pointerEvents: 'none' }}
                >
                  {activeName.length > 10 ? `${activeName.slice(0, 9)}…` : activeName}
                </text>
              )}
            </g>
          );
        })}

        {/* 2. 52 Main Track Squares */}
        {MAIN_TRACK_COORDS.map((coord, idx) => {
          const startColor = START_COLOR_MAP[idx];
          const isStar = STAR_TRACK_INDICES.has(idx);
          const fill = startColor ? theme.colors[startColor].main : theme.cellBg;
          const starFill = startColor ? '#ffffff' : 'transparent';
          const starStroke = startColor ? theme.colors[startColor].dark : theme.starFill;
          return (
            <g key={`track-${idx}`}>
              <rect
                x={coord.col}
                y={coord.row}
                width={1}
                height={1}
                fill={fill}
                stroke={theme.cellBorder}
                strokeWidth={0.04}
              />
              {startColor && (
                <rect
                  x={coord.col + 0.04}
                  y={coord.row + 0.04}
                  width={0.92}
                  height={0.92}
                  fill="url(#yardShine)"
                />
              )}
              {(isStar || Boolean(startColor)) && (
                <StarGlyph
                  cx={coord.col + 0.5}
                  cy={coord.row + 0.5}
                  r={0.34}
                  fill={starFill}
                  stroke={starStroke}
                />
              )}
            </g>
          );
        })}

        {/* 3. Four Colored Home Columns (5 squares each) */}
        {(['red', 'green', 'yellow', 'blue'] as PlayerColor[]).map((color) =>
          HOME_COLUMN_COORDS[color].map((coord, idx) => (
            <g key={`home-${color}-${idx}`}>
              <rect
                x={coord.col}
                y={coord.row}
                width={1}
                height={1}
                fill={theme.colors[color].main}
                stroke={theme.cellBorder}
                strokeWidth={0.04}
              />
              <rect
                x={coord.col + 0.04}
                y={coord.row + 0.04}
                width={0.92}
                height={0.92}
                fill="url(#yardShine)"
              />
            </g>
          ))
        )}

        {/* 4. Directional Entry Arrows */}
        {ENTRY_ARROWS.map(({ x, y, rotate, color }) => (
          <g key={`arrow-${color}`} transform={`translate(${x}, ${y}) rotate(${rotate})`}>
            <polygon
              points="-0.22,-0.22 0.3,0 -0.22,0.22"
              fill={theme.colors[color].main}
              stroke="#ffffff"
              strokeWidth={0.03}
            />
          </g>
        ))}

        {/* 5. Center Finishing Area (4 vivid glossy triangles + golden crown emblem) */}
        <g>
          <polygon
            points="6,6 9,6 7.5,7.5"
            fill={theme.colors.green.main}
            stroke={theme.centerStroke}
            strokeWidth={0.05}
          />
          <polygon
            points="9,6 9,9 7.5,7.5"
            fill={theme.colors.yellow.main}
            stroke={theme.centerStroke}
            strokeWidth={0.05}
          />
          <polygon
            points="9,9 6,9 7.5,7.5"
            fill={theme.colors.blue.main}
            stroke={theme.centerStroke}
            strokeWidth={0.05}
          />
          <polygon
            points="6,9 6,6 7.5,7.5"
            fill={theme.colors.red.main}
            stroke={theme.centerStroke}
            strokeWidth={0.05}
          />
          <circle
            cx={7.5}
            cy={7.5}
            r={0.54}
            fill={theme.centerDiscBg}
            stroke={theme.boardFrameBorder}
            strokeWidth={0.09}
          />
          <path
            d="M7.21 7.68 L7.25 7.34 L7.5 7.5 L7.75 7.34 L7.79 7.68 Z"
            fill={theme.centerCrownFill}
          />
          <circle cx={7.25} cy={7.32} r={0.055} fill={theme.centerCrownFill} />
          <circle cx={7.5} cy={7.28} r={0.06} fill={theme.centerCrownFill} />
          <circle cx={7.75} cy={7.32} r={0.055} fill={theme.centerCrownFill} />
        </g>

        {/* 6. Target preview hints for legal moves */}
        {targetHints.map((hint, i) => (
          <g key={`hint-${i}`} style={{ pointerEvents: 'none' }}>
            <circle
              cx={hint.x}
              cy={hint.y}
              r={hint.isCapture ? 0.36 : 0.24}
              fill="none"
              stroke={hint.isCapture ? '#dc2626' : hint.color}
              strokeWidth={hint.isCapture ? 0.085 : 0.065}
              strokeDasharray="0.12 0.08"
              opacity={0.9}
            />
          </g>
        ))}

        {/* 7. Effect ripples */}
        {effects.map((ef) => (
          <g key={ef.id} style={{ pointerEvents: 'none' }}>
            <circle
              cx={ef.x}
              cy={ef.y}
              r={ef.kind === 'capture' ? 0.58 : 0.46}
              fill="none"
              stroke={ef.color}
              strokeWidth={ef.kind === 'capture' ? 0.14 : 0.1}
              className="board-effect-ring"
            />
          </g>
        ))}

        {/* 8. Glossy 3D Ludo King Pawn/Pin Tokens */}
        {tokens.map((item) => {
          const pal = theme.colors[item.color];
          const isFinished = item.steps >= 56;
          const finalScale = item.scale * (item.isSelectable ? 1.1 : 1);

          return (
            <g
              key={item.key}
              className={item.isAnimating ? '' : 'token-group-transition'}
              transform={`translate(${item.drawX}, ${item.drawY}) scale(${finalScale})`}
              onClick={item.isSelectable ? () => onTokenClick(item.tokenId) : undefined}
              role={item.isSelectable ? 'button' : undefined}
              tabIndex={item.isSelectable ? 0 : undefined}
              aria-label={
                item.isSelectable
                  ? `Move ${item.color} token ${item.tokenId + 1}${item.moveOption?.captures.length ? ' (capture)' : ''}`
                  : undefined
              }
              onKeyDown={
                item.isSelectable
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onTokenClick(item.tokenId);
                      }
                    }
                  : undefined
              }
              style={{ cursor: item.isSelectable ? 'pointer' : 'default' }}
            >
              {/* Generous mobile touch hitbox */}
              {item.isSelectable && (
                <circle cx={0} cy={-0.05} r={0.58} fill="transparent" />
              )}

              {/* Pulsing selection halo beneath movable token */}
              {item.isSelectable && (
                <circle
                  cx={0}
                  cy={0.02}
                  r={0.44}
                  fill="none"
                  stroke="#fde047"
                  strokeWidth={0.11}
                  className="token-pulse-ring"
                />
              )}

              {isFinished ? (
                <>
                  <ellipse cx={0} cy={0.1} rx={0.2} ry={0.13} fill="rgba(0,0,0,0.34)" />
                  <circle cx={0} cy={0} r={0.19} fill={pal.tokenBody} stroke="#ffffff" strokeWidth={0.055} />
                  <circle cx={0} cy={-0.02} r={0.14} fill="url(#tokenGloss)" />
                </>
              ) : (
                <>
                  {/* Ground shadow */}
                  <ellipse cx={0} cy={0.2} rx={0.28} ry={0.14} fill="rgba(0,0,0,0.36)" />
                  {/* Glossy 3D teardrop pin silhouette (Ludo King signature pawn) */}
                  <path
                    d="M 0,0.22 C -0.18,-0.02 -0.34,-0.16 -0.34,-0.32 A 0.34,0.34 0 1,1 0.34,-0.32 C 0.34,-0.16 0.18,-0.02 0,0.22 Z"
                    fill={pal.tokenRim}
                    stroke={item.isSelectable ? '#fef08a' : '#ffffff'}
                    strokeWidth={item.isSelectable ? 0.08 : 0.055}
                    strokeLinejoin="round"
                  />
                  {/* Inner colored dome */}
                  <circle cx={0} cy={-0.31} r={0.26} fill={pal.tokenBody} />
                  <circle cx={0} cy={-0.31} r={0.26} fill="url(#tokenGloss)" />
                  {/* Crisp white inner ring dot */}
                  <circle cx={0} cy={-0.31} r={0.12} fill="#ffffff" opacity={0.95} />
                </>
              )}

              {/* Capture indicator badge */}
              {item.isSelectable && item.moveOption && item.moveOption.captures.length > 0 && (
                <circle cx={0.28} cy={-0.52} r={0.14} fill="#dc2626" stroke="#ffffff" strokeWidth={0.045} />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
