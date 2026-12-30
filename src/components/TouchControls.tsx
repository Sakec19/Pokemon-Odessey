import React from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Flame, RefreshCw, Sparkles } from 'lucide-react';
import { InputState } from '../game/engine';

interface TouchControlsProps {
  inputRef: React.MutableRefObject<InputState | null>;
  hasMega: boolean;
  megaReady: boolean;
  isMega: boolean;
  canAttack: boolean;
  megaCharge: number;
  megaColor: string;
  onTriggerMega: () => void;
  onCyclePokemon: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  inputRef,
  hasMega,
  megaReady,
  isMega,
  canAttack,
  megaCharge,
  megaColor,
  onTriggerMega,
  onCyclePokemon,
}) => {
  const bindHold = (key: 'left' | 'right' | 'down' | 'jumpHeld') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      const inp = inputRef.current;
      if (!inp) return;
      inp[key] = true;
      if (key === 'jumpHeld') inp.jumpPressed = true;
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      const inp = inputRef.current;
      if (!inp) return;
      inp[key] = false;
    },
    onPointerCancel: () => {
      const inp = inputRef.current;
      if (!inp) return;
      inp[key] = false;
    },
  });

  const handleAttackDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const inp = inputRef.current;
    if (!inp) return;
    inp.attackPressed = true;
    inp.runHeld = true;
  };

  const handleAttackUp = (e: React.PointerEvent) => {
    e.preventDefault();
    const inp = inputRef.current;
    if (!inp) return;
    inp.runHeld = false;
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-4 pb-5 sm:px-6 sm:pb-6"
      style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
    >
      {/* Left thumb directional pad with Down / Pipe entry */}
      <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          aria-label="Move Left"
          {...bindHold('left')}
          className="flex h-15 w-15 touch-none items-center justify-center rounded-2xl border border-white/25 bg-slate-950/55 text-white backdrop-blur-md active:scale-95 active:bg-white/25 sm:h-16 sm:w-16"
        >
          <ArrowLeft className="h-7 w-7" />
        </button>
        <button
          type="button"
          aria-label="Enter Pipe"
          {...bindHold('down')}
          className="flex h-14 w-14 touch-none items-center justify-center rounded-2xl border border-emerald-400/40 bg-slate-950/55 text-emerald-200 backdrop-blur-md active:scale-95 active:bg-emerald-500/30 sm:h-15 sm:w-15"
        >
          <ArrowDown className="h-6 w-6" />
        </button>
        <button
          type="button"
          aria-label="Move Right"
          {...bindHold('right')}
          className="flex h-15 w-15 touch-none items-center justify-center rounded-2xl border border-white/25 bg-slate-950/55 text-white backdrop-blur-md active:scale-95 active:bg-white/25 sm:h-16 sm:w-16"
        >
          <ArrowRight className="h-7 w-7" />
        </button>
      </div>

      {/* Right thumb action cluster: Swap, Mega, Attack/Run, Jump */}
      <div className="pointer-events-auto flex items-end gap-2.5 sm:gap-3">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            aria-label="Swap Pokémon"
            onPointerDown={(e) => {
              e.preventDefault();
              onCyclePokemon();
            }}
            className="flex h-12 w-12 touch-none items-center justify-center rounded-full border border-white/25 bg-slate-950/65 text-slate-100 backdrop-blur-md active:scale-95"
          >
            <RefreshCw className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="Activate Mega Evolution"
            disabled={!megaReady && !isMega}
            onPointerDown={(e) => {
              e.preventDefault();
              if (!megaReady && !isMega) return;
              onTriggerMega();
            }}
            className={`relative flex h-12 w-12 touch-none items-center justify-center rounded-full border text-xs font-bold backdrop-blur-md transition active:scale-95 ${
              megaReady || isMega
                ? 'border-white bg-slate-900/90 text-white shadow-lg'
                : 'cursor-not-allowed border-white/10 bg-slate-950/35 text-slate-600 opacity-60'
            }`}
            style={
              megaReady || isMega
                ? { boxShadow: `0 0 18px ${megaColor}` }
                : undefined
            }
          >
            <Sparkles
              className="h-5 w-5"
              style={megaReady || isMega ? { color: megaColor } : undefined}
            />
            {!isMega && <span className="sr-only">Mega charge {megaCharge}%</span>}
          </button>
        </div>

        <button
          type="button"
          aria-label="Power Attack or Run"
          onPointerDown={handleAttackDown}
          onPointerUp={handleAttackUp}
          onPointerCancel={handleAttackUp}
          className={`flex h-16 w-16 touch-none flex-col items-center justify-center rounded-full border backdrop-blur-md active:scale-95 ${
            canAttack
              ? 'border-amber-300/80 bg-amber-500/80 text-slate-950 shadow-lg'
              : 'border-white/25 bg-slate-950/55 text-white'
          }`}
        >
          <Flame className="h-6 w-6" />
          <span className="mt-0.5 text-[10px] font-bold leading-none">
            {canAttack ? 'MOVE' : 'RUN'}
          </span>
        </button>

        <button
          type="button"
          aria-label="Jump"
          {...bindHold('jumpHeld')}
          className="flex h-20 w-20 touch-none flex-col items-center justify-center rounded-full border-2 border-white/45 bg-emerald-500/85 font-bold text-slate-950 shadow-xl backdrop-blur-md active:scale-95 active:bg-emerald-400"
        >
          <span className="font-display text-sm font-extrabold tracking-tight">JUMP</span>
        </button>
      </div>
    </div>
  );
};
