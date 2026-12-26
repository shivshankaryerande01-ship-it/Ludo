import React from 'react';
import type { BoardTheme } from '../game/themes';

export const LoadingScreen: React.FC<{ theme: BoardTheme }> = ({ theme }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 felt-backdrop"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      <div className="flex flex-col items-center gap-5 animate-float-in">
        <div className="grid grid-cols-2 gap-1.5 w-20 h-20 p-2 rounded-2xl shadow-2xl bg-[#fdfaf3] border-2 border-[#d9b44a]">
          <div className="rounded-md bg-[#dc2626]" />
          <div className="rounded-md bg-[#16a34a]" />
          <div className="rounded-md bg-[#2563eb]" />
          <div className="rounded-md bg-[#eab308]" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-center">
          LUDO MASTER
        </h1>
        <div className="w-40 h-1.5 rounded-full overflow-hidden bg-white/15">
          <div
            className="h-full w-2/3 rounded-full animate-pulse"
            style={{ backgroundColor: theme.accent }}
          />
        </div>
      </div>
    </div>
  );
};
