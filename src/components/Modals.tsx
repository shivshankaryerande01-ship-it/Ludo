import React, { useState } from 'react';
import {
  Check,
  Lock,
  Music,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { COLOR_LABELS, DEFAULT_AVATARS, PLAYER_COLORS_ORDER } from '../game/constants';
import { LANGUAGE_LABELS, type UIStrings } from '../game/i18n';
import { THEME_LIST, type BoardTheme } from '../game/themes';
import type {
  AIDifficulty,
  AdminSettings,
  AppSettings,
  BoardThemeId,
  LanguageCode,
  PlayerColor,
  PlayerProfile,
} from '../game/types';
import { AvatarIcon } from './AvatarIcon';

interface ModalShellProps {
  title: string;
  theme: BoardTheme;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, theme, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-sm"
    onClick={onClose}
  >
    <div
      className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl p-5 sm:p-6 shadow-2xl animate-float-in"
      style={{
        backgroundColor: theme.surfaceBg,
        color: theme.textPrimary,
        border: `1px solid ${theme.surfaceBorder}`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
        <h2 className="font-display text-xl sm:text-2xl font-bold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-white/10 transition shrink-0"
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </div>
      <div className="pt-5 space-y-5">{children}</div>
    </div>
  </div>
);

interface SettingsModalProps {
  theme: BoardTheme;
  strings: UIStrings;
  settings: AppSettings;
  inGame: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateAudio: (patch: Partial<AppSettings['audio']>) => void;
  onOpenRules: () => void;
  onOpenAdmin: () => void;
  onRestart?: () => void;
  onExit: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  theme,
  strings,
  settings,
  inGame,
  onUpdateSettings,
  onUpdateAudio,
  onOpenRules,
  onOpenAdmin,
  onRestart,
  onExit,
  onClose,
}) => (
  <ModalShell title={strings.gameSettings} theme={theme} onClose={onClose}>
    {/* Audio toggles */}
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Volume2 size={17} /> {strings.soundEffects}
        </span>
        <button
          type="button"
          onClick={() => onUpdateAudio({ soundEnabled: !settings.audio.soundEnabled })}
          className="rounded-xl px-4 py-2 text-xs font-bold min-h-[40px] min-w-[72px]"
          style={{
            backgroundColor: settings.audio.soundEnabled ? theme.accent : 'rgba(0,0,0,0.28)',
            color: settings.audio.soundEnabled ? theme.accentText : theme.textSecondary,
          }}
        >
          {settings.audio.soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Music size={17} /> {strings.backgroundMusic}
        </span>
        <button
          type="button"
          onClick={() => onUpdateAudio({ musicEnabled: !settings.audio.musicEnabled })}
          className="rounded-xl px-4 py-2 text-xs font-bold min-h-[40px] min-w-[72px]"
          style={{
            backgroundColor: settings.audio.musicEnabled ? theme.accent : 'rgba(0,0,0,0.28)',
            color: settings.audio.musicEnabled ? theme.accentText : theme.textSecondary,
          }}
        >
          {settings.audio.musicEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs tabular-nums" style={{ color: theme.textSecondary }}>
          <span>{strings.volume}</span>
          <span>{Math.round(settings.audio.volume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.audio.volume}
          onChange={(e) => onUpdateAudio({ volume: parseFloat(e.target.value) })}
          className="w-full accent-amber-400"
        />
      </div>
    </div>

    <div className="h-px bg-white/10" />

    {/* AI difficulty */}
    <div className="space-y-2">
      <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
        {strings.aiDifficulty}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => onUpdateSettings({ aiDifficulty: lvl })}
            className="rounded-xl py-2.5 text-xs font-bold capitalize min-h-[44px]"
            style={{
              backgroundColor: settings.aiDifficulty === lvl ? theme.accent : 'rgba(0,0,0,0.24)',
              color: settings.aiDifficulty === lvl ? theme.accentText : theme.textPrimary,
            }}
          >
            {lvl === 'easy' ? strings.easy : lvl === 'medium' ? strings.medium : strings.hard}
          </button>
        ))}
      </div>
    </div>

    {/* Board Themes */}
    <div className="space-y-2">
      <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
        {strings.boardTheme}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {THEME_LIST.map((t) => {
          const active = settings.theme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onUpdateSettings({ theme: t.id as BoardThemeId })}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold min-h-[44px]"
              style={{
                backgroundColor: active ? theme.accent : 'rgba(0,0,0,0.24)',
                color: active ? theme.accentText : theme.textPrimary,
              }}
            >
              <span>{t.name}</span>
              {active && <Check size={14} />}
            </button>
          );
        })}
      </div>
    </div>

    {/* Language */}
    <div className="space-y-2">
      <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
        {strings.language}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => onUpdateSettings({ language: code })}
            className="rounded-xl py-2 text-xs font-semibold min-h-[42px]"
            style={{
              backgroundColor: settings.language === code ? theme.accent : 'rgba(0,0,0,0.24)',
              color: settings.language === code ? theme.accentText : theme.textPrimary,
            }}
          >
            {LANGUAGE_LABELS[code]}
          </button>
        ))}
      </div>
    </div>

    {/* Extra gameplay options */}
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm">Triple-Six Forfeit Rule</span>
        <button
          type="button"
          onClick={() => onUpdateSettings({ tripleSixForfeit: !settings.tripleSixForfeit })}
          className="rounded-xl px-3.5 py-2 text-xs font-bold min-h-[38px]"
          style={{
            backgroundColor: settings.tripleSixForfeit ? theme.accent : 'rgba(0,0,0,0.28)',
            color: settings.tripleSixForfeit ? theme.accentText : theme.textSecondary,
          }}
        >
          {settings.tripleSixForfeit ? 'ON' : 'OFF'}
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm">Fast Token Movement</span>
        <button
          type="button"
          onClick={() => onUpdateSettings({ fastAnimations: !settings.fastAnimations })}
          className="rounded-xl px-3.5 py-2 text-xs font-bold min-h-[38px]"
          style={{
            backgroundColor: settings.fastAnimations ? theme.accent : 'rgba(0,0,0,0.28)',
            color: settings.fastAnimations ? theme.accentText : theme.textSecondary,
          }}
        >
          {settings.fastAnimations ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-2.5 pt-2">
      <button
        type="button"
        onClick={onOpenRules}
        className="rounded-xl py-2.5 text-sm font-semibold bg-black/25 hover:bg-white/10 min-h-[44px]"
      >
        {strings.gameRules}
      </button>
      {inGame && onRestart ? (
        <button
          type="button"
          onClick={onRestart}
          className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold bg-black/25 hover:bg-white/10 min-h-[44px]"
        >
          <RotateCcw size={15} /> {strings.restartGame}
        </button>
      ) : (
        <button
          type="button"
          onClick={onExit}
          className="rounded-xl py-2.5 text-sm font-semibold bg-red-500/20 text-red-200 hover:bg-red-500/30 min-h-[44px]"
        >
          {strings.exitGame}
        </button>
      )}
    </div>

    {/* Subtle private admin access link (kept off the main gameplay screen) */}
    <div className="pt-2 flex justify-center">
      <button
        type="button"
        onClick={onOpenAdmin}
        className="inline-flex items-center gap-1.5 text-[11px] opacity-50 hover:opacity-90 transition py-1 px-2"
        style={{ color: theme.textSecondary }}
      >
        <Lock size={11} />
        <span>Private Host Settings</span>
      </button>
    </div>
  </ModalShell>
);

export const SoundModal: React.FC<{
  theme: BoardTheme;
  strings: UIStrings;
  audio: AppSettings['audio'];
  onUpdateAudio: (patch: Partial<AppSettings['audio']>) => void;
  onClose: () => void;
}> = ({ theme, strings, audio, onUpdateAudio, onClose }) => (
  <ModalShell title={strings.soundSettings} theme={theme} onClose={onClose}>
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">{strings.soundEffects}</span>
        <button
          type="button"
          onClick={() => onUpdateAudio({ soundEnabled: !audio.soundEnabled })}
          className="rounded-xl px-5 py-2.5 text-xs font-bold min-h-[44px] min-w-[82px]"
          style={{
            backgroundColor: audio.soundEnabled ? theme.accent : 'rgba(0,0,0,0.3)',
            color: audio.soundEnabled ? theme.accentText : theme.textSecondary,
          }}
        >
          {audio.soundEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">{strings.backgroundMusic}</span>
        <button
          type="button"
          onClick={() => onUpdateAudio({ musicEnabled: !audio.musicEnabled })}
          className="rounded-xl px-5 py-2.5 text-xs font-bold min-h-[44px] min-w-[82px]"
          style={{
            backgroundColor: audio.musicEnabled ? theme.accent : 'rgba(0,0,0,0.3)',
            color: audio.musicEnabled ? theme.accentText : theme.textSecondary,
          }}
        >
          {audio.musicEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-xs tabular-nums" style={{ color: theme.textSecondary }}>
          <span>{strings.volume}</span>
          <span>{Math.round(audio.volume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={audio.volume}
          onChange={(e) => onUpdateAudio({ volume: parseFloat(e.target.value) })}
          className="w-full accent-amber-400"
        />
      </div>
      <p className="text-xs" style={{ color: theme.textSecondary }}>
        All sound effects and background music are generated locally for instant offline playback.
      </p>
    </div>
  </ModalShell>
);

export const RulesModal: React.FC<{
  theme: BoardTheme;
  strings: UIStrings;
  onClose: () => void;
}> = ({ theme, strings, onClose }) => (
  <ModalShell title={strings.gameRules} theme={theme} onClose={onClose}>
    <ul className="space-y-3 text-sm leading-relaxed" style={{ color: theme.textSecondary }}>
      <li>
        <strong style={{ color: theme.textPrimary }}>Leaving Home:</strong> Roll a <strong>6</strong> to move a token out of your yard onto your colored start square.
      </li>
      <li>
        <strong style={{ color: theme.textPrimary }}>Extra Turns:</strong> Rolling a <strong>6</strong>, capturing an opponent’s token, or bringing a token home grants another roll.
      </li>
      <li>
        <strong style={{ color: theme.textPrimary }}>Capturing:</strong> Land on an opponent token on any non-safe square to send it back to their yard.
      </li>
      <li>
        <strong style={{ color: theme.textPrimary }}>Safe Zones:</strong> The 4 colored start squares and 4 star squares protect all tokens on them from capture. Multiple tokens may stack safely.
      </li>
      <li>
        <strong style={{ color: theme.textPrimary }}>Home Path & Winning:</strong> After completing the outer loop, enter your colored lane. You need the <strong>exact dice number</strong> to enter the center triangle. First player to finish all 4 tokens wins!
      </li>
      <li>
        <strong style={{ color: theme.textPrimary }}>No Legal Move:</strong> If no token can legally move with the rolled value, your turn skips automatically.
      </li>
    </ul>
  </ModalShell>
);

export const ProfileModal: React.FC<{
  theme: BoardTheme;
  strings: UIStrings;
  profile: PlayerProfile;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onClose: () => void;
}> = ({ theme, strings, profile, onUpdateProfile, onClose }) => {
  const winRate =
    profile.totalMatches > 0 ? Math.round((profile.totalWins / profile.totalMatches) * 100) : 0;

  return (
    <ModalShell title={strings.playerProfile} theme={theme} onClose={onClose}>
      <div className="flex items-center gap-4">
        <AvatarIcon avatarId={profile.avatarId} size="lg" />
        <div className="flex-1 min-w-0">
          <label className="block text-xs mb-1" style={{ color: theme.textSecondary }}>
            Display Name
          </label>
          <input
            type="text"
            maxLength={14}
            value={profile.name}
            onChange={(e) => onUpdateProfile({ name: e.target.value })}
            className="w-full rounded-xl px-3 py-2 text-sm font-bold bg-black/25 border border-white/15 focus:border-amber-400 outline-none"
            style={{ color: theme.textPrimary }}
          />
        </div>
      </div>

      {/* Avatar picker */}
      <div className="flex items-center gap-2 flex-wrap">
        {DEFAULT_AVATARS.map((av) => {
          const active = profile.avatarId === av.id;
          return (
            <button
              key={av.id}
              type="button"
              onClick={() => onUpdateProfile({ avatarId: av.id })}
              className="rounded-xl p-1 transition"
              style={{
                boxShadow: active ? `0 0 0 2px ${theme.accent}` : 'none',
              }}
              aria-label={`Choose ${av.label} avatar`}
            >
              <AvatarIcon avatarId={av.id} size="sm" />
            </button>
          );
        })}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
        {[
          { label: strings.totalMatches, val: profile.totalMatches },
          { label: strings.wins, val: profile.totalWins },
          { label: strings.losses, val: profile.totalLosses },
          { label: strings.winRate, val: `${winRate}%` },
        ].map((st) => (
          <div key={st.label} className="rounded-2xl bg-black/20 p-3">
            <div className="text-lg sm:text-xl font-bold">{st.val}</div>
            <div className="text-[11px]" style={{ color: theme.textSecondary }}>
              {st.label}
            </div>
          </div>
        ))}
      </div>

      {/* Match History */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
          {strings.matchHistory}
        </h3>
        {profile.history.length === 0 ? (
          <p className="text-sm py-4 text-center rounded-2xl bg-black/15" style={{ color: theme.textSecondary }}>
            {strings.noMatchesYet}
          </p>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {profile.history.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-black/20 px-3.5 py-2.5 text-xs tabular-nums"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Trophy
                    size={15}
                    style={{ color: rec.humanWon ? '#eab308' : theme.textSecondary }}
                  />
                  <div className="min-w-0">
                    <div className="font-bold truncate">
                      {rec.winnerName} · {COLOR_LABELS[rec.winnerColor]}
                      {rec.isExhibition ? ' · Fun Match' : ''}
                    </div>
                    <div style={{ color: theme.textSecondary }}>
                      {rec.playerCount} Players · {rec.turns} turns ·{' '}
                      {new Date(rec.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <span className="font-semibold shrink-0" style={{ color: rec.humanWon ? '#86efac' : theme.textSecondary }}>
                  {rec.isExhibition ? 'Fun Match' : rec.humanWon ? 'Win' : 'Played'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
};

export const AdminWinnerModeModal: React.FC<{
  theme: BoardTheme;
  adminSettings: AdminSettings;
  canConcludeCurrentMatch: boolean;
  onConcludeCurrentMatch: () => void;
  onSaveAdmin: (next: AdminSettings) => void;
  onClose: () => void;
}> = ({
  theme,
  adminSettings,
  canConcludeCurrentMatch,
  onConcludeCurrentMatch,
  onSaveAdmin,
  onClose,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === adminSettings.pin) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Default PIN is 1234.');
    }
  };

  const handleToggleWinnerMode = () => {
    const nextEnabled = !adminSettings.winnerModeEnabled;
    onSaveAdmin({
      ...adminSettings,
      winnerModeEnabled: nextEnabled,
      designatedWinnerColor: nextEnabled ? adminSettings.designatedWinnerColor ?? 'red' : null,
      designatedWinnerName: nextEnabled ? adminSettings.designatedWinnerName ?? 'Player 1' : null,
    });
  };

  const handleSelectColor = (color: PlayerColor) => {
    onSaveAdmin({
      ...adminSettings,
      winnerModeEnabled: true,
      designatedWinnerColor: color,
      designatedWinnerName: `${COLOR_LABELS[color]} Player`,
    });
  };

  const handleUpdatePin = () => {
    const cleaned = newPin.trim();
    if (cleaned.length < 4) {
      setPinSavedMsg('PIN must be at least 4 characters.');
      return;
    }
    onSaveAdmin({ ...adminSettings, pin: cleaned });
    setNewPin('');
    setPinSavedMsg('Admin PIN updated.');
  };

  return (
    <ModalShell title="Private Host Settings" theme={theme} onClose={onClose}>
      {!unlocked ? (
        <form onSubmit={handleUnlock} className="space-y-4">
          <p className="text-sm" style={{ color: theme.textSecondary }}>
            Enter your Admin PIN to access Winner Mode settings for private fun matches.
          </p>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter Admin PIN"
            className="w-full rounded-xl px-4 py-3 text-base font-bold tracking-widest bg-black/30 border border-white/20 outline-none focus:border-amber-400"
            style={{ color: theme.textPrimary }}
          />
          {pinError && <p className="text-xs text-red-300">{pinError}</p>}
          <button
            type="submit"
            className="w-full rounded-xl py-3 text-sm font-bold min-h-[46px]"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Unlock Settings
          </button>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-black/20 p-4">
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck size={17} style={{ color: theme.accent }} />
                Winner Mode
              </div>
              <div className="text-xs mt-1" style={{ color: theme.textSecondary }}>
                {adminSettings.winnerModeEnabled
                  ? 'ON — Labeled Fun Match (chosen player favored)'
                  : 'OFF — Standard fair random dice'}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleWinnerMode}
              className="rounded-xl px-4 py-2 text-xs font-bold min-h-[42px] min-w-[74px]"
              style={{
                backgroundColor: adminSettings.winnerModeEnabled ? theme.accent : 'rgba(255,255,255,0.12)',
                color: adminSettings.winnerModeEnabled ? theme.accentText : theme.textPrimary,
              }}
            >
              {adminSettings.winnerModeEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {adminSettings.winnerModeEnabled && (
            <div className="space-y-3">
              <div className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
                Select Designated Winning Color
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {PLAYER_COLORS_ORDER.map((c) => {
                  const active = adminSettings.designatedWinnerColor === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleSelectColor(c)}
                      className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold min-h-[44px]"
                      style={{
                        backgroundColor: active ? theme.colors[c].main : 'rgba(0,0,0,0.25)',
                        color: active ? theme.colors[c].text : theme.textPrimary,
                        border: active ? '2px solid #ffffff' : `1px solid ${theme.surfaceBorder}`,
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: theme.colors[c].main }}
                      />
                      {COLOR_LABELS[c]}
                    </button>
                  );
                })}
              </div>
              {canConcludeCurrentMatch && (
                <button
                  type="button"
                  onClick={onConcludeCurrentMatch}
                  className="w-full rounded-xl py-2.5 text-sm font-bold transition min-h-[44px]"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Conclude Match
                </button>
              )}
            </div>
          )}

          <div className="h-px bg-white/10" />

          <div className="space-y-2.5">
            <label className="block text-xs font-semibold" style={{ color: theme.textSecondary }}>
              Update Admin PIN
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                inputMode="numeric"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="New PIN (4+ digits)"
                className="flex-1 rounded-xl px-3 py-2 text-sm bg-black/25 border border-white/15 outline-none"
                style={{ color: theme.textPrimary }}
              />
              <button
                type="button"
                onClick={handleUpdatePin}
                className="rounded-xl px-4 py-2 text-xs font-bold bg-white/15 hover:bg-white/25 min-h-[42px]"
              >
                Save PIN
              </button>
            </div>
            {pinSavedMsg && <p className="text-xs" style={{ color: theme.accent }}>{pinSavedMsg}</p>}
          </div>
        </div>
      )}
    </ModalShell>
  );
};
