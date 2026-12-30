import React from 'react';
import { Check, Crown, X } from 'lucide-react';
import { getAllLevelMeta } from '../game/levels';

interface LevelSelectModalProps {
  clearedLevels: string[];
  currentLevelId: string;
  onSelect: (world: number, stage: number) => void;
  onClose: () => void;
}

const THEME_LABEL: Record<string, string> = {
  overworld: 'Meadow',
  underground: 'Cavern',
  athletic: 'Sky Bridge',
  water: 'Ocean',
  castle: 'Boss Keep',
};

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  clearedLevels,
  currentLevelId,
  onSelect,
  onClose,
}) => {
  const levels = getAllLevelMeta();
  const worlds = [1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-50 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold">Select Level</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              8 classic worlds · 32 stages · {clearedLevels.length}/32 cleared
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close level selector"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="levels-scroll overflow-y-auto px-6 py-5">
          <div className="space-y-5">
            {worlds.map((w) => {
              const worldStages = levels.filter((l) => l.world === w);
              const bossName = worldStages[3]?.bossName;
              return (
                <div key={w} className="border-b border-slate-800/80 pb-5 last:border-b-0 last:pb-0">
                  <div className="mb-2.5 flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-base font-bold text-slate-100">
                      World {w}
                    </h3>
                    <span className="text-xs text-slate-400">
                      Castle Boss: <span className="font-semibold text-amber-300">{bossName}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {worldStages.map((lvl) => {
                      const cleared = clearedLevels.includes(lvl.id);
                      const active = currentLevelId === lvl.id;
                      const isBoss = lvl.stage === 4;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => onSelect(lvl.world, lvl.stage)}
                          className={`group flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                            active
                              ? 'border-amber-400 bg-amber-400/12'
                              : isBoss
                              ? 'border-rose-500/35 bg-rose-950/30 hover:border-rose-400/70'
                              : 'border-slate-800 bg-slate-800/45 hover:border-slate-600 hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold tabular-nums text-amber-300">
                              {lvl.id}
                            </span>
                            {cleared ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : isBoss ? (
                              <Crown className="h-3.5 w-3.5 text-rose-400" />
                            ) : null}
                          </div>
                          <span className="mt-1 truncate text-xs font-semibold text-slate-100 w-full">
                            {lvl.name}
                          </span>
                          <span className="mt-0.5 text-[11px] text-slate-400">
                            {THEME_LABEL[lvl.theme]}
                            {isBoss && lvl.bossName ? ` · ${lvl.bossName}` : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
