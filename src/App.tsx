import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_AVATARS,
  DEFAULT_BOT_NAMES,
  DEFAULT_COLORS_BY_COUNT,
  DEFAULT_PLAYER_NAMES,
  FINISH_STEP,
  PLAYER_COLORS_ORDER,
  getTokenCenter,
} from './game/constants';
import {
  applyDiceRoll,
  applyTokenMove,
  concludeExhibitionMatch,
  createInitialGame,
  getOrderedRankings,
  rollDieForState,
} from './game/engine';
import { selectAIMove } from './game/ai';
import { audioEngine } from './game/audio';
import { STRINGS } from './game/i18n';
import {
  loadAdminSettings,
  loadProfile,
  loadSavedGame,
  loadSettings,
  recordMatchInProfile,
  resetWinnerMode,
  saveActiveGame,
  saveAdminSettings,
  saveProfile,
  saveSettings,
} from './game/storage';
import { BOARD_THEMES } from './game/themes';
import type {
  AIDifficulty,
  AdminSettings,
  AppSettings,
  BoardThemeId,
  GameState,
  PlayerColor,
  PlayerProfile,
  PlayerSetupSlot,
  ScreenId,
} from './game/types';
import { type BoardEffect } from './components/BoardSVG';
import { GameView } from './components/GameView';
import { LoadingScreen } from './components/LoadingScreen';
import { MainMenu } from './components/MainMenu';
import {
  AdminWinnerModeModal,
  ProfileModal,
  RulesModal,
  SettingsModal,
  SoundModal,
} from './components/Modals';
import { OfflineIndicator } from './components/PWAInstallButton';
import { PlayerSetup } from './components/PlayerSetup';
import { WinnerScreen } from './components/WinnerScreen';

type ModalId = 'none' | 'settings' | 'sound' | 'rules' | 'profile' | 'admin';

function buildDefaultSlots(
  count: 2 | 3 | 4,
  vsComputer: boolean,
  profileName: string,
  profileAvatar: string
): PlayerSetupSlot[] {
  const palette = DEFAULT_COLORS_BY_COUNT[count];
  return [0, 1, 2, 3].map((idx) => {
    const color = palette[idx] ?? PLAYER_COLORS_ORDER.find((c) => !palette.includes(c)) ?? 'blue';
    const isBot = vsComputer && idx > 0;
    return {
      slotIndex: idx,
      name:
        idx === 0
          ? profileName || DEFAULT_PLAYER_NAMES[color]
          : isBot
          ? DEFAULT_BOT_NAMES[(idx - 1) % DEFAULT_BOT_NAMES.length]
          : DEFAULT_PLAYER_NAMES[color],
      color,
      controlType: isBot ? 'ai' : 'human',
      avatarId: idx === 0 ? profileAvatar : DEFAULT_AVATARS[idx % DEFAULT_AVATARS.length].id,
    };
  });
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [screen, setScreen] = useState<ScreenId>('menu');
  const [activeModal, setActiveModal] = useState<ModalId>('none');

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => loadAdminSettings());
  const [savedGame, setSavedGame] = useState<GameState | null>(() => loadSavedGame());

  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(4);
  const [slots, setSlots] = useState<PlayerSetupSlot[]>(() => {
    const p = loadProfile();
    return buildDefaultSlots(4, false, p.name, p.avatarId);
  });

  const [game, setGame] = useState<GameState | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [playerLastDice, setPlayerLastDice] = useState<Record<string, number>>({});
  const [tokenOverrides, setTokenOverrides] = useState<
    Record<string, { x: number; y: number; scale?: number }>
  >({});
  const [effects, setEffects] = useState<BoardEffect[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const timersRef = useRef<number[]>([]);
  const recordedMatchIdsRef = useRef<Set<string>>(new Set());
  const theme = BOARD_THEMES[settings.theme] ?? BOARD_THEMES.classic;
  const strings = STRINGS[settings.language] ?? STRINGS.en;

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Boot splash
  useEffect(() => {
    const id = window.setTimeout(() => setBooting(false), 380);
    return () => window.clearTimeout(id);
  }, []);

  // Keep audio engine synced with settings
  useEffect(() => {
    audioEngine.updateSettings(settings.audio);
  }, [settings.audio]);

  // Persist active game whenever it changes cleanly
  useEffect(() => {
    if (game && game.turnPhase !== 'finished' && game.turnPhase !== 'animating' && game.turnPhase !== 'rolling') {
      saveActiveGame(game);
      setSavedGame(game);
    } else if (game?.turnPhase === 'finished') {
      saveActiveGame(null);
      setSavedGame(null);
    }
  }, [game]);

  // Track fullscreen changes
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      audioEngine.stopMusic();
    };
  }, [clearAllTimers]);

  // Update theme-color meta dynamically
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme.pageBg);
  }, [theme.pageBg]);

  const spawnEffect = useCallback(
    (x: number, y: number, color: string, kind: BoardEffect['kind']) => {
      const id = `ef_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setEffects((prev) => [...prev, { id, x, y, color, kind }]);
      schedule(() => {
        setEffects((prev) => prev.filter((item) => item.id !== id));
      }, 650);
    },
    [schedule]
  );

  const finalizeCompletedMatch = useCallback((finishedState: GameState) => {
    if (recordedMatchIdsRef.current.has(finishedState.matchId)) return;
    recordedMatchIdsRef.current.add(finishedState.matchId);

    const rankings = getOrderedRankings(finishedState);
    const champion = rankings[0];
    const humanWon = champion.controlType === 'human';

    setProfile((prev) =>
      recordMatchInProfile(prev, {
        id: finishedState.matchId,
        date: Date.now(),
        playerCount: finishedState.players.length,
        winnerName: champion.name,
        winnerColor: champion.color,
        humanWon,
        isExhibition: finishedState.isExhibition,
        turns: finishedState.turnCount,
        rankings: rankings.map((p, idx) => ({
          name: p.name,
          color: p.color,
          controlType: p.controlType,
          rank: idx + 1,
          finishedTokens: p.tokens.filter((t) => t.steps >= FINISH_STEP).length,
          captures: p.stats.captures,
        })),
      })
    );

    // Automatically reset Winner Mode back to OFF after every match
    setAdminSettings((prev) => {
      if (!prev.winnerModeEnabled) return prev;
      return resetWinnerMode(prev);
    });

    audioEngine.playWin();
    setScreen('winner');
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleUpdateAudio = useCallback((patch: Partial<AppSettings['audio']>) => {
    audioEngine.unlock();
    setSettings((prev) => {
      const next = { ...prev, audio: { ...prev.audio, ...patch } };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleUpdateProfile = useCallback((patch: Partial<PlayerProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleSaveAdmin = useCallback((next: AdminSettings) => {
    saveAdminSettings(next);
    setAdminSettings(next);
  }, []);

  const openSetup = useCallback(
    (count: 2 | 3 | 4, vsComputer: boolean) => {
      audioEngine.unlock();
      audioEngine.playClick();
      setPlayerCount(count);
      setSlots(buildDefaultSlots(count, vsComputer, profile.name, profile.avatarId));
      setScreen('setup');
    },
    [profile.name, profile.avatarId]
  );

  const handleChangePlayerCount = useCallback((count: 2 | 3 | 4) => {
    audioEngine.playClick();
    setPlayerCount(count);
    const defaultPalette = DEFAULT_COLORS_BY_COUNT[count];
    setSlots((prev) => {
      const next = prev.map((s) => ({ ...s }));
      const used = new Set<PlayerColor>();
      for (let i = 0; i < count; i++) {
        if (!used.has(defaultPalette[i])) {
          next[i].color = defaultPalette[i];
          used.add(defaultPalette[i]);
        }
      }
      return next;
    });
  }, []);

  const handleSelectColor = useCallback((slotIndex: number, targetColor: PlayerColor) => {
    audioEngine.playClick();
    setSlots((prev) => {
      const next = prev.map((s) => ({ ...s }));
      const otherIdx = next.findIndex((s, i) => i !== slotIndex && s.color === targetColor);
      const oldColor = next[slotIndex].color;
      next[slotIndex].color = targetColor;
      if (otherIdx !== -1) {
        next[otherIdx].color = oldColor;
      }
      return next;
    });
  }, []);

  const startMatch = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playClick();
    clearAllTimers();
    setTokenOverrides({});
    setEffects([]);
    setIsRolling(false);
    setPlayerLastDice({});

    const activeSlots = slots.slice(0, playerCount);
    const designatedIdx = adminSettings.winnerModeEnabled
      ? Math.max(
          0,
          activeSlots.findIndex((s) => s.color === adminSettings.designatedWinnerColor)
        )
      : null;

    const initial = createInitialGame({
      slots: activeSlots,
      aiDifficulty: settings.aiDifficulty,
      tripleSixForfeit: settings.tripleSixForfeit,
      winnerMode: {
        enabled: adminSettings.winnerModeEnabled,
        designatedWinnerSlotIndex: designatedIdx,
      },
    });
    setGame(initial);
    setScreen('game');
  }, [slots, playerCount, adminSettings, settings.aiDifficulty, settings.tripleSixForfeit, clearAllTimers]);

  const handleResumeMatch = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playClick();
    if (!savedGame) return;
    clearAllTimers();
    setTokenOverrides({});
    setEffects([]);
    setIsRolling(false);
    setPlayerLastDice({});
    setGame(savedGame);
    setScreen('game');
  }, [savedGame, clearAllTimers]);

  const handleRestartMatch = useCallback(() => {
    audioEngine.playClick();
    clearAllTimers();
    setActiveModal('none');
    setTokenOverrides({});
    setEffects([]);
    setIsRolling(false);
    setPlayerLastDice({});

    if (game) {
      const restartSlots: PlayerSetupSlot[] = game.players.map((p, idx) => ({
        slotIndex: idx,
        name: p.name,
        color: p.color,
        controlType: p.controlType,
        avatarId: p.avatarId,
      }));
      const fresh = createInitialGame({
        slots: restartSlots,
        aiDifficulty: settings.aiDifficulty,
        tripleSixForfeit: settings.tripleSixForfeit,
      });
      setGame(fresh);
      setScreen('game');
    } else {
      startMatch();
    }
  }, [game, settings.aiDifficulty, settings.tripleSixForfeit, clearAllTimers, startMatch]);

  const handleMoveToken = useCallback(
    (tokenId: number) => {
      if (!game || game.turnPhase !== 'move') return;
      const move = game.legalMoves.find((m) => m.tokenId === tokenId);
      if (!move) return;

      const currentPlayer = game.players[game.currentPlayerIndex];
      const pal = theme.colors[currentPlayer.color];
      const overrideKey = `${currentPlayer.id}:${tokenId}`;

      // Mark animating so inputs are locked during hop animation
      setGame((prev) => (prev ? { ...prev, turnPhase: 'animating' } : prev));

      const stepDelay = settings.fastAnimations ? 65 : 120;
      const steps = move.path;

      const commitFinalMove = () => {
        setTokenOverrides({});
        const { nextState, gameWon } = applyTokenMove(game, tokenId);

        const destCoord = getTokenCenter(currentPlayer.color, tokenId, move.toSteps);
        if (move.captures.length > 0) {
          audioEngine.playCapture();
          spawnEffect(destCoord.x, destCoord.y, '#ef4444', 'capture');
        } else if (move.isFinish) {
          audioEngine.playHomeFinish();
          spawnEffect(destCoord.x, destCoord.y, '#eab308', 'finish');
        } else if (move.isRelease) {
          audioEngine.playRelease();
          spawnEffect(destCoord.x, destCoord.y, pal.main, 'release');
        } else if (move.landsOnSafe) {
          audioEngine.playSafe();
          spawnEffect(destCoord.x, destCoord.y, pal.light, 'safe');
        }

        setGame(nextState);
        if (gameWon) {
          schedule(() => finalizeCompletedMatch(nextState), 520);
        }
      };

      if (steps.length === 0) {
        commitFinalMove();
        return;
      }

      steps.forEach((stepNode, idx) => {
        schedule(() => {
          const pt = getTokenCenter(currentPlayer.color, tokenId, stepNode.steps);
          setTokenOverrides({
            [overrideKey]: { x: pt.x, y: pt.y, scale: 1.18 },
          });
          if (!move.isRelease) {
            audioEngine.playStep();
          }
          if (idx === steps.length - 1) {
            schedule(commitFinalMove, stepDelay);
          }
        }, idx * stepDelay);
      });
    },
    [game, theme, settings.fastAnimations, schedule, spawnEffect, finalizeCompletedMatch]
  );

  const handleRollDice = useCallback(() => {
    if (!game || game.turnPhase !== 'roll' || isRolling) return;
    audioEngine.unlock();
    audioEngine.playDiceRoll();
    setIsRolling(true);

    const snapshot = game;
    setGame((prev) => (prev ? { ...prev, turnPhase: 'rolling' } : prev));

    schedule(() => {
      const value = rollDieForState(snapshot);
      const rollerId = snapshot.players[snapshot.currentPlayerIndex]?.id;
      if (rollerId) {
        setPlayerLastDice((prev) => ({ ...prev, [rollerId]: value }));
      }
      setIsRolling(false);
      const { nextState, autoSkipped } = applyDiceRoll(snapshot, value);
      setGame(nextState);

      if (autoSkipped) {
        // Brief pause already shown via status message
        void nextState;
      }
    }, settings.fastAnimations ? 360 : 540);
  }, [game, isRolling, settings.fastAnimations, schedule]);

  // Computer AI turn automation
  useEffect(() => {
    if (screen !== 'game' || !game || activeModal !== 'none') return;
    const current = game.players[game.currentPlayerIndex];
    if (!current || current.controlType !== 'ai' || game.turnPhase === 'finished') return;

    if (game.turnPhase === 'roll' && !isRolling) {
      const t = schedule(() => {
        handleRollDice();
      }, settings.fastAnimations ? 340 : 620);
      return () => window.clearTimeout(t);
    }

    if (game.turnPhase === 'move') {
      const t = schedule(() => {
        const chosen = selectAIMove(game, settings.aiDifficulty);
        if (chosen) {
          handleMoveToken(chosen.tokenId);
        }
      }, settings.fastAnimations ? 260 : 520);
      return () => window.clearTimeout(t);
    }
  }, [screen, game, activeModal, isRolling, settings.aiDifficulty, settings.fastAnimations, schedule, handleRollDice, handleMoveToken]);

  // Keyboard shortcut: Space rolls dice during human turn
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'game' || activeModal !== 'none' || !game) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        const current = game.players[game.currentPlayerIndex];
        if (current?.controlType === 'human' && game.turnPhase === 'roll' && !isRolling) {
          e.preventDefault();
          handleRollDice();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, activeModal, game, isRolling, handleRollDice]);

  const handleToggleFullscreen = useCallback(() => {
    audioEngine.playClick();
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleConcludeExhibition = useCallback(() => {
    if (!game) return;
    audioEngine.playClick();
    clearAllTimers();
    const concluded = concludeExhibitionMatch(game);
    setGame(concluded);
    finalizeCompletedMatch(concluded);
  }, [game, clearAllTimers, finalizeCompletedMatch]);

  const handleExitToScreen = useCallback(() => {
    audioEngine.playClick();
    clearAllTimers();
    setActiveModal('none');
    setScreen('exited');
  }, [clearAllTimers]);

  if (booting) {
    return <LoadingScreen theme={theme} />;
  }

  return (
    <>
      {screen === 'menu' && (
        <MainMenu
          theme={theme}
          strings={strings}
          profile={profile}
          soundEnabled={settings.audio.soundEnabled}
          hasSavedMatch={Boolean(savedGame)}
          onResumeMatch={handleResumeMatch}
          onPlayOffline={() => openSetup(4, false)}
          onPlayVsComputer={() => openSetup(2, true)}
          onQuickPlayers={(count) => openSetup(count, false)}
          onOpenSettings={() => {
            audioEngine.playClick();
            setActiveModal('settings');
          }}
          onOpenProfile={() => {
            audioEngine.playClick();
            setActiveModal('profile');
          }}
          onOpenRules={() => {
            audioEngine.playClick();
            setActiveModal('rules');
          }}
          onOpenSound={() => {
            audioEngine.playClick();
            setActiveModal('sound');
          }}
          onExitGame={handleExitToScreen}
        />
      )}

      {screen === 'setup' && (
        <PlayerSetup
          theme={theme}
          strings={strings}
          playerCount={playerCount}
          slots={slots}
          aiDifficulty={settings.aiDifficulty}
          selectedTheme={settings.theme}
          isFunMatch={adminSettings.winnerModeEnabled}
          onChangePlayerCount={handleChangePlayerCount}
          onUpdateSlot={(idx, patch) =>
            setSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)))
          }
          onSelectColor={handleSelectColor}
          onChangeDifficulty={(diff: AIDifficulty) => handleUpdateSettings({ aiDifficulty: diff })}
          onChangeTheme={(id: BoardThemeId) => handleUpdateSettings({ theme: id })}
          onBack={() => {
            audioEngine.playClick();
            setScreen('menu');
          }}
          onStart={startMatch}
        />
      )}

      {screen === 'game' && game && (
        <GameView
          game={game}
          theme={theme}
          strings={strings}
          soundEnabled={settings.audio.soundEnabled}
          isRolling={isRolling}
          isFullscreen={isFullscreen}
          playerLastDice={playerLastDice}
          tokenOverrides={tokenOverrides}
          effects={effects}
          onRollDice={handleRollDice}
          onTokenClick={handleMoveToken}
          onToggleSound={() =>
            handleUpdateAudio({ soundEnabled: !settings.audio.soundEnabled })
          }
          onToggleFullscreen={handleToggleFullscreen}
          onOpenSettings={() => {
            audioEngine.playClick();
            setActiveModal('settings');
          }}
          onRestart={handleRestartMatch}
          onMainMenu={() => {
            audioEngine.playClick();
            clearAllTimers();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'winner' && game && (
        <WinnerScreen
          game={game}
          theme={theme}
          strings={strings}
          onPlayAgain={handleRestartMatch}
          onMainMenu={() => {
            audioEngine.playClick();
            setGame(null);
            setScreen('menu');
          }}
        />
      )}

      {screen === 'exited' && (
        <div
          className="min-h-screen w-full felt-backdrop flex flex-col items-center justify-center p-6 text-center gap-5"
          style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
        >
          <h1 className="font-display text-3xl font-bold">{strings.appName}</h1>
          <p className="text-sm max-w-sm" style={{ color: theme.textSecondary }}>
            Thanks for playing! Your profile, settings, and active match are safely saved on this device.
          </p>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setScreen('menu');
            }}
            className="rounded-2xl px-8 py-3.5 text-base font-bold transition hover:brightness-110 active:scale-95 min-h-[50px]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Return to Game
          </button>
        </div>
      )}

      {/* Modals */}
      {activeModal === 'settings' && (
        <SettingsModal
          theme={theme}
          strings={strings}
          settings={settings}
          inGame={screen === 'game'}
          onUpdateSettings={handleUpdateSettings}
          onUpdateAudio={handleUpdateAudio}
          onOpenRules={() => setActiveModal('rules')}
          onOpenAdmin={() => setActiveModal('admin')}
          onRestart={screen === 'game' ? handleRestartMatch : undefined}
          onExit={handleExitToScreen}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'sound' && (
        <SoundModal
          theme={theme}
          strings={strings}
          audio={settings.audio}
          onUpdateAudio={handleUpdateAudio}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'rules' && (
        <RulesModal
          theme={theme}
          strings={strings}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'profile' && (
        <ProfileModal
          theme={theme}
          strings={strings}
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'admin' && (
        <AdminWinnerModeModal
          theme={theme}
          adminSettings={adminSettings}
          canConcludeCurrentMatch={
            screen === 'game' &&
            Boolean(game?.winnerMode.enabled) &&
            game?.turnPhase !== 'finished'
          }
          onConcludeCurrentMatch={() => {
            setActiveModal('none');
            handleConcludeExhibition();
          }}
          onSaveAdmin={handleSaveAdmin}
          onClose={() => setActiveModal('none')}
        />
      )}

      <OfflineIndicator />
    </>
  );
}
