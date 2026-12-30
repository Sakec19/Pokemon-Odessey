import React from 'react';
import { Gamepad2, Pause, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  HudSnapshot,
  MegaVariant,
  POKEMON_LINES,
  POKEMON_ORDER,
  PokemonId,
} from '../game/types';

interface HudBarProps {
  hud: HudSnapshot;
  showTouch: boolean;
  onToggleTouch: () => void;
  onSwapPokemon: (id: PokemonId) => void;
  onSetMegaVariant: (variant: MegaVariant) => void;
  onTriggerMega: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
}

export const HudBar: React.FC<HudBarProps> = ({
  hud,
  showTouch,
  onToggleTouch,
  onSwapPokemon,
  onSetMegaVariant,
  onTriggerMega,
  onToggleMute,
  onTogglePause,
}) => {
  const line = POKEMON_LINES[hud.pokemonId];
  const hasXYMega = hud.pokemonId === 'fire' || hud.pokemonId === 'electric';
  const isVariantY = hasXYMega && hud.megaVariant === 'Y';
  const formLabel = hud.isMega
    ? isVariantY && line.megaYName
      ? line.megaYName
      : line.megaName
    : line.forms[hud.evoStage].name;
  const hasCharge = hud.megaStones > 0 || hud.megaCharge >= 100;

  // Compact evolution level indicator (4-level evolution for all 4 lines)
  const currentLvlNum = hud.isMega ? 4 : hud.evoStage + 1;

  const megaLockedByForm = hud.evoStage < 2 && !hud.isMega;

  let megaBtnLabel = `${hud.megaCharge}%`;
  if (hud.isMega) {
    megaBtnLabel = `${Math.ceil(hud.megaTimer)}s`;
  } else if (megaLockedByForm) {
    megaBtnLabel = hasCharge ? 'Final Only' : `Final Only · ${hud.megaCharge}%`;
  } else if (hud.canTriggerMega) {
    megaBtnLabel = hasXYMega ? `MEGA ${hud.megaVariant}` : 'MEGA [M]';
  } else if (hud.megaStones > 0) {
    megaBtnLabel = `Stone ×${hud.megaStones}`;
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 px-3 pt-2.5 sm:px-5 sm:pt-3">
      {/* Main minimal unboxed HUD strip */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-slate-950/72 px-3 py-2 text-slate-50 shadow-lg backdrop-blur-md sm:px-4">
        {/* Left: Core unboxed stats with tabular numerals & · separators */}
        <div className="flex items-center gap-2.5 text-xs sm:text-sm">
          <span className="font-mono font-bold tabular-nums text-white">
            {String(hud.score).padStart(6, '0')}
          </span>
          <span className="text-slate-500" aria-hidden="true">·</span>
          <span className="font-mono font-semibold tabular-nums text-amber-300">
            Coins {hud.coins}
          </span>
          <span className="hidden text-slate-500 sm:inline" aria-hidden="true">·</span>
          <span className="hidden font-semibold text-slate-200 sm:inline">
            {hud.levelId}
          </span>
          <span className="text-slate-500" aria-hidden="true">·</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              hud.timeLeft < 60 ? 'text-rose-400' : 'text-slate-200'
            }`}
          >
            {hud.timeLeft}s
          </span>
          <span className="text-slate-500" aria-hidden="true">·</span>
          <span className="font-mono font-semibold tabular-nums text-emerald-300">
            Lives {hud.lives}
          </span>
        </div>

        {/* Center: Instant Swappable 3D Pokémon Roster */}
        <div className="flex items-center gap-1.5">
          {POKEMON_ORDER.map((pid, index) => {
            const pSpec = POKEMON_LINES[pid];
            const active = hud.pokemonId === pid;
            const pidStage = hud.evoStages[pid];
            const isLineXY = pid === 'fire' || pid === 'electric';
            const isLineY = isLineXY && hud.megaVariant === 'Y';
            const imgSrc =
              active && hud.isMega
                ? isLineY && pSpec.megaYPortraitSrc
                  ? pSpec.megaYPortraitSrc
                  : pSpec.megaPortraitSrc
                : pidStage === 2 && pSpec.finalPortraitSrc
                ? pSpec.finalPortraitSrc
                : pSpec.portraitSrc;
            const activeBorderColor = hud.isMega
              ? isLineY && pSpec.megaYColor
                ? pSpec.megaYColor
                : pSpec.megaColor
              : pSpec.accentColor;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => onSwapPokemon(pid)}
                title={`Swap to ${pSpec.forms[pidStage].name} Lv.${active && hud.isMega ? 4 : pidStage + 1} (Key ${index + 1})`}
                className={`relative h-9 w-9 overflow-hidden rounded-lg border transition active:scale-95 ${
                  active
                    ? 'scale-105 border-white shadow-md'
                    : 'border-white/15 opacity-65 hover:opacity-100'
                }`}
                style={active ? { borderColor: activeBorderColor } : undefined}
              >
                <img
                  src={imgSrc}
                  alt={pSpec.forms[pidStage].name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full bg-slate-900/90 object-contain p-0.5"
                />
                <span className="absolute bottom-0 left-0 bg-slate-950/85 px-0.5 font-mono text-[8px] font-bold text-amber-300">
                  {active && hud.isMega ? 'M' : pidStage + 1}
                </span>
                <span className="absolute bottom-0 right-0 bg-slate-950/85 px-1 font-mono text-[9px] font-bold text-white">
                  {index + 1}
                </span>
              </button>
            );
          })}

          <div className="ml-1 hidden flex-col leading-tight lg:flex">
            <span className="font-display text-xs font-bold text-white">
              {formLabel}{' '}
              <span className="font-mono text-[10px] font-medium text-slate-400">
                Lv.{currentLvlNum}/{line.evolutionLevels}
              </span>
            </span>
            <span className="text-[11px] text-slate-300">{hud.activePowerName}</span>
          </div>
        </div>

        {/* Right: Charizard / Raichu X/Y Selector + User-selected Final-Form Mega Trigger + Utility actions */}
        <div className="flex items-center gap-1.5">
          {hasXYMega && (
            <div
              className="flex items-center overflow-hidden rounded-lg border border-white/15 bg-slate-900/75"
              role="group"
              aria-label={`Choose Mega ${hud.pokemonId === 'fire' ? 'Charizard' : 'Raichu'} form`}
            >
              <button
                type="button"
                onClick={() => onSetMegaVariant('X')}
                title={hud.pokemonId === 'fire' ? 'Mega Charizard X (Blue Dragon Flame)' : 'Mega Raichu X (Twin Bolt Barrage)'}
                className={`px-2 py-1.5 font-mono text-[11px] font-bold transition ${
                  hud.megaVariant === 'X'
                    ? hud.pokemonId === 'fire'
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-yellow-300 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                X
              </button>
              <button
                type="button"
                onClick={() => onSetMegaVariant('Y')}
                title={hud.pokemonId === 'fire' ? 'Mega Charizard Y (Drought Heat Wave & High Glide)' : 'Mega Raichu Y (Hyper Volt Storm)'}
                className={`px-2 py-1.5 font-mono text-[11px] font-bold transition ${
                  hud.megaVariant === 'Y'
                    ? 'bg-orange-400 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                Y
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onTriggerMega}
            disabled={megaLockedByForm}
            title={
              megaLockedByForm
                ? `Only ${line.forms[2].name} (Final Form) can Mega Evolve`
                : hasXYMega
                ? `Trigger 15-second ${hud.megaVariant === 'Y' && line.megaYName ? line.megaYName : line.megaName}`
                : `Trigger 15-second ${line.megaName}`
            }
            className={`relative flex items-center gap-1.5 overflow-hidden whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
              hud.isMega
                ? isVariantY
                  ? 'border-orange-300 bg-orange-500/25 text-orange-100'
                  : 'border-sky-300 bg-sky-500/25 text-sky-100'
                : megaLockedByForm
                ? 'cursor-not-allowed border-white/10 bg-slate-900/50 text-slate-500 opacity-70'
                : hud.canTriggerMega
                ? 'border-amber-300 bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'border-white/15 bg-slate-900/70 text-slate-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">{megaBtnLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTouch}
            aria-label="Toggle touch controls"
            title="Toggle on-screen touch controls"
            className={`rounded-lg border p-2 transition ${
              showTouch
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                : 'border-white/15 bg-slate-900/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            className="rounded-lg border border-white/15 bg-slate-900/60 p-2 text-slate-200 transition hover:bg-slate-800"
          >
            {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Pause game"
            className="rounded-lg border border-white/15 bg-slate-900/60 p-2 text-slate-200 transition hover:bg-slate-800"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Live Dual VS Pokémon Boss Battle Arena HUD */}
      {hud.inBossArena && hud.bossName && hud.bossMaxHp > 0 && (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-1.5 rounded-xl border border-rose-500/45 bg-slate-950/82 px-3.5 py-2.5 shadow-xl backdrop-blur-md sm:px-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            {/* Player Pokémon HP */}
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="truncate font-display font-bold text-emerald-200">
                  {formLabel}
                </span>
                <span className="font-mono font-bold tabular-nums text-emerald-300">
                  {hud.playerHp}/{hud.playerMaxHp}
                </span>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-lime-300 transition-all duration-150"
                  style={{
                    width: `${Math.max(0, (hud.playerHp / Math.max(1, hud.playerMaxHp)) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <span className="font-display text-sm font-black tracking-tight text-amber-300">
              VS
            </span>

            {/* Boss Pokémon HP */}
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-mono font-bold tabular-nums text-rose-300">
                  {hud.bossHp}/{hud.bossMaxHp}
                </span>
                <span className="truncate font-display font-bold text-rose-200">
                  {hud.bossName}
                  {hud.bossPhase === 2 ? ' · Phase 2' : ''}
                </span>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="ml-auto h-full bg-gradient-to-l from-rose-600 to-amber-400 transition-all duration-150"
                  style={{
                    width: `${Math.max(0, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {hud.bossMoveName && (
            <p className="text-center font-mono text-[11px] font-bold tracking-wide text-amber-300">
              {hud.bossName} uses {hud.bossMoveName}!
            </p>
          )}
        </div>
      )}

    </header>
  );
};
