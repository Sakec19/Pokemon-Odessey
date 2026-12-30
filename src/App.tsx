/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  Map as MapIcon,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  WifiOff,
} from 'lucide-react';
import { HudBar } from './components/HudBar';
import { LevelSelectModal } from './components/LevelSelectModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TouchControls } from './components/TouchControls';
import { InputState, PokeBrosEngine } from './game/engine';
import {
  HudSnapshot,
  MEGA_DURATION,
  POKEMON_LINES,
  POKEMON_ORDER,
  PokemonId,
} from './game/types';
import { useOnlineStatus } from './hooks/usePWAInstall';

const INITIAL_HUD: HudSnapshot = {
  mode: 'TITLE_MENU',
  score: 0,
  highScore: 0,
  coins: 0,
  lives: 3,
  world: 1,
  stage: 1,
  levelId: '1-1',
  levelName: 'Viridian Meadows',
  theme: 'overworld',
  timeLeft: 400,
  pokemonId: 'fire',
  evoStage: 0,
  evoStages: { fire: 0, water: 0, grass: 0, electric: 0, greninja: 0 },
  isMega: false,
  megaVariant: 'X',
  hasMega: true,
  canTriggerMega: false,
  megaTimer: 0,
  megaDuration: MEGA_DURATION,
  megaCharge: 35,
  megaStones: 0,
  starTimer: 0,
  bossName: null,
  bossType: null,
  bossHp: 0,
  bossMaxHp: 0,
  bossPhase: 1,
  bossMoveName: null,
  bossDefeated: false,
  inBossArena: false,
  playerHp: 4,
  playerMaxHp: 4,
  inBonusRoom: false,
  nearPipeHint: false,
  muted: false,
  clearedLevels: [],
  stageBonus: 0,
  megaBannerText: null,
  megaBannerImage: null,
  activePowerName: 'Stomp',
};

const HERO_BANNER = '/src/assets/images/poke_world_hero_1797814617741.jpg';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PokeBrosEngine | null>(null);
  const inputRef = useRef<InputState | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [showTouch, setShowTouch] = useState(false);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 860);
    setShowTouch(isTouchDevice);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new PokeBrosEngine(canvas, (snap) => {
      setHud(snap);
    });
    engineRef.current = engine;
    inputRef.current = engine.input;
    engine.start();

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      const inp = engine.input;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inp.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inp.right = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') inp.down = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inp.up = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (!inp.jumpHeld) inp.jumpPressed = true;
        inp.jumpHeld = true;
      }
      if (e.key === 'Shift' || e.key === 'j' || e.key === 'J' || e.key === 'z' || e.key === 'Z' || e.key === 'f' || e.key === 'F') {
        if (!e.repeat) inp.attackPressed = true;
        inp.runHeld = true;
      }
      if (e.key === '1') engine.selectPokemon('fire');
      if (e.key === '2') engine.selectPokemon('water');
      if (e.key === '3') engine.selectPokemon('grass');
      if (e.key === '4') engine.selectPokemon('electric');
      if (e.key === '5') engine.selectPokemon('greninja');
      if (e.key === 'Tab' || e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        engine.cyclePokemon();
      }
      if (e.key === 'm' || e.key === 'M' || e.key === 'e' || e.key === 'E') {
        engine.triggerMegaEvolution();
      }
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        engine.togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const inp = engine.input;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inp.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inp.right = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') inp.down = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') inp.up = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        inp.jumpHeld = false;
      }
      if (e.key === 'Shift' || e.key === 'j' || e.key === 'J' || e.key === 'z' || e.key === 'Z' || e.key === 'f' || e.key === 'F') {
        inp.runHeld = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      engine.destroy();
    };
  }, []);

  const handleStart = (w = 1, s = 1) => {
    setShowLevelSelect(false);
    engineRef.current?.startNewGame(w, s);
  };

  const handleJumpLevel = (w: number, s: number) => {
    setShowLevelSelect(false);
    engineRef.current?.jumpToLevel(w, s);
  };

  const handleSwap = (id: PokemonId) => {
    engineRef.current?.selectPokemon(id);
  };

  const activeLine = POKEMON_LINES[hud.pokemonId];
  const activeMegaColor =
    (hud.pokemonId === 'fire' || hud.pokemonId === 'electric') &&
    hud.megaVariant === 'Y' &&
    activeLine.megaYColor
      ? activeLine.megaYColor
      : activeLine.megaColor;
  const isPlayingOrIntro = hud.mode === 'PLAYING' || hud.mode === 'LEVEL_INTRO';

  return (
    <main className="relative h-full w-full overflow-hidden bg-slate-950 text-slate-50">
      {/* Full-viewport 60fps Game Canvas */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="PokéBros Odyssey game canvas"
      />

      {/* Active Gameplay HUD & Touch Controls */}
      {(isPlayingOrIntro || hud.mode === 'PAUSED') && (
        <HudBar
          hud={hud}
          showTouch={showTouch}
          onToggleTouch={() => setShowTouch((v) => !v)}
          onSwapPokemon={handleSwap}
          onSetMegaVariant={(v) => engineRef.current?.setMegaVariant(v)}
          onTriggerMega={() => engineRef.current?.triggerMegaEvolution()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onTogglePause={() => engineRef.current?.togglePause()}
        />
      )}

      {hud.mode === 'PLAYING' && showTouch && (
        <TouchControls
          inputRef={inputRef}
          hasMega={hud.hasMega}
          megaReady={hud.canTriggerMega}
          isMega={hud.isMega}
          canAttack={true}
          megaCharge={hud.megaCharge}
          megaColor={activeMegaColor}
          onTriggerMega={() => engineRef.current?.triggerMegaEvolution()}
          onCyclePokemon={() => engineRef.current?.cyclePokemon()}
        />
      )}

      {/* Dramatic Timed Mega Evolution Banner with photorealistic CGI portrait cut-in */}
      {hud.megaBannerText && hud.mode === 'PLAYING' && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center px-4">
          <div
            className="flex items-center gap-3.5 rounded-2xl border border-white/50 bg-slate-950/88 py-2 pl-2 pr-6 shadow-2xl backdrop-blur-md"
            style={{ boxShadow: `0 0 36px ${activeMegaColor}99` }}
          >
            {hud.megaBannerImage && (
              <img
                src={hud.megaBannerImage}
                alt={hud.megaBannerText}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-xl border border-white/40 bg-slate-900/90 object-contain p-1 shadow-lg sm:h-16 sm:w-16"
              />
            )}
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" style={{ color: activeMegaColor }} />
              <span className="font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl">
                {hud.megaBannerText}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Title Screen — Full-bleed illustrated key art with 4 Swappable Pokémon Roster */}
      {hud.mode === 'TITLE_MENU' && (
        <div className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-slate-950">
          {/* Generated panorama background with measured contrast scrim */}
          <div className="pointer-events-none fixed inset-0">
            <img
              src={HERO_BANNER}
              alt="Sunlit vibrant platformer hills, question blocks, and emerald pipes"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950/95" />
          </div>

          {/* Minimal Top Bar */}
          <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-10 sm:py-5">
            <span className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
              PokéBros Odyssey
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden font-mono text-xs tabular-nums text-amber-200 sm:inline">
                Best {String(hud.highScore).padStart(6, '0')} · {hud.clearedLevels.length}/32 Cleared
              </span>
              <PWAInstallButton />
            </div>
          </header>

          {/* Hero Center Content */}
          <section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-8 pt-2 sm:px-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-amber-300">
                8 Classic Worlds · 32 Levels · 8 Pokémon Bosses
              </p>
              <h1
                className="mt-2 font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl"
                style={{ textWrap: 'balance' }}
              >
                Classic platforming, evolved with Pokémon.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                Swap freely between four official 3D Pokémon starters mid-level. All four lines feature 4-level evolution with user-triggered Mega Evolution at Final Form—including Mega Charizard X/Y and Mega Raichu X/Y.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleStart(1, 1)}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-300 active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 fill-slate-950" />
                  Play World 1-1
                </button>
                <button
                  type="button"
                  onClick={() => setShowLevelSelect(true)}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-white/25 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-slate-800/90"
                >
                  <MapIcon className="h-4 w-4 text-sky-300" />
                  All 32 Levels
                </button>
              </div>
            </div>

            {/* 5 Swappable Photorealistic CGI Pokémon Starter Roster */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-3">
              {POKEMON_ORDER.map((pid, idx) => {
                const spec = POKEMON_LINES[pid];
                const selected = hud.pokemonId === pid;
                const hasXY = pid === 'fire' || pid === 'electric';
                const cardPortrait = hasXY
                  ? hud.megaVariant === 'Y' && spec.megaYPortraitSrc
                    ? spec.megaYPortraitSrc
                    : spec.megaPortraitSrc
                  : spec.megaPortraitSrc;
                const megaDisplay = hasXY
                  ? 'Mega X / Y'
                  : `Mega: ${spec.megaName}`;
                return (
                  <div
                    key={pid}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSwap(pid)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSwap(pid);
                      }
                    }}
                    className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition active:scale-[0.98] ${
                      selected
                        ? 'border-white bg-slate-900/90 shadow-xl'
                        : 'border-white/15 bg-slate-950/65 hover:border-white/40 hover:bg-slate-900/80'
                    }`}
                    style={selected ? { boxShadow: `0 0 24px ${spec.accentColor}44` } : undefined}
                  >
                    <div
                      className="relative aspect-square w-full overflow-hidden bg-slate-900"
                      style={{
                        backgroundImage: `radial-gradient(circle at 50% 42%, ${
                          hasXY && hud.megaVariant === 'Y' && spec.megaYColor
                            ? spec.megaYColor
                            : spec.megaColor
                        }38 0%, #0f172a 68%, #020617 100%)`,
                      }}
                    >
                      <img
                        src={cardPortrait}
                        alt={hasXY ? (hud.megaVariant === 'Y' && spec.megaYName ? spec.megaYName : spec.megaName) : spec.megaName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain p-3 drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                      <span className="absolute bottom-2 left-3 font-mono text-[11px] font-bold text-white/95">
                        Key {idx + 1} · {spec.evolutionLevels}-Level Evo
                      </span>
                      {hasXY && (
                        <div
                          className="absolute right-2 top-2 flex overflow-hidden rounded-md border border-white/25 bg-slate-950/80 backdrop-blur-sm"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => engineRef.current?.setMegaVariant('X')}
                            className={`px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                              hud.megaVariant === 'X'
                                ? pid === 'fire'
                                  ? 'bg-sky-500 text-slate-950'
                                  : 'bg-yellow-300 text-slate-950'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            X
                          </button>
                          <button
                            type="button"
                            onClick={() => engineRef.current?.setMegaVariant('Y')}
                            className={`px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                              hud.megaVariant === 'Y'
                                ? 'bg-orange-400 text-slate-950'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            Y
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                      <span className="font-display text-sm font-bold text-white sm:text-base">
                        {spec.forms[0].name} → {spec.forms[1].name} → {spec.forms[2].name} → {hasXY ? 'Mega X/Y' : spec.megaName}
                      </span>
                      <span className="mt-1 text-xs font-medium" style={{ color: spec.accentColor }}>
                        {spec.moveName} · {megaDisplay}
                      </span>
                      <span className="mt-1 text-[11px] leading-snug text-slate-300">
                        {spec.moveDescription}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quiet Footer Controls Hint */}
          <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3 text-xs text-slate-300 sm:px-10">
            <span>Move: Arrows / WASD · Jump: Space · Move/Run: Z / J / Shift · Swap: 1–4 · Mega: M / E</span>
            <span>Touch controls enabled automatically on Android</span>
          </footer>
        </div>
      )}

      {/* World Stage Intro Card */}
      {hud.mode === 'LEVEL_INTRO' && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/92 text-center">
          <p className="font-mono text-sm font-bold text-amber-300">
            World {hud.world}-{hud.stage}
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-5xl">
            {hud.levelName}
          </h2>
          <p className="mt-3 text-sm text-slate-300">
            {activeLine.forms[hud.evoStage].name} · Lives {hud.lives}
            {hud.bossName ? ` · Boss: ${hud.bossName}` : ''}
          </p>
        </div>
      )}

      {/* Pause Overlay */}
      {hud.mode === 'PAUSED' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-extrabold text-white">Paused</h2>
            <p className="mt-1 text-xs text-slate-400">
              {hud.levelId} · {hud.levelName}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.togglePause()}
                className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.retryLevel()}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Restart Stage
              </button>
              <button
                type="button"
                onClick={() => setShowLevelSelect(true)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                All 32 Levels
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-400 hover:text-white"
              >
                Title Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage Clear Overlay */}
      {hud.mode === 'STAGE_CLEAR' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 text-center shadow-2xl">
            <p className="font-mono text-xs font-bold text-emerald-300">
              World {hud.world}-{hud.stage} Cleared
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
              {hud.levelName}
            </h2>
            <p className="mt-3 font-mono text-sm tabular-nums text-amber-300">
              Time Bonus +{hud.stageBonus} · Total {String(hud.score).padStart(6, '0')}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.nextLevel()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-300"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                Next Stage
              </button>
              <button
                type="button"
                onClick={() => setShowLevelSelect(true)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Choose Level
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {hud.mode === 'GAME_OVER' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-rose-500/40 bg-slate-900 p-6 text-center shadow-2xl">
            <h2 className="font-display text-3xl font-extrabold text-rose-300">Game Over</h2>
            <p className="mt-2 font-mono text-sm tabular-nums text-slate-200">
              Score {String(hud.score).padStart(6, '0')} · Best {String(hud.highScore).padStart(6, '0')}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.retryLevel()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
              >
                <RotateCcw className="h-4 w-4" />
                Retry {hud.levelId}
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Title Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grand Victory after defeating Mewtwo in World 8-4 */}
      {hud.mode === 'VICTORY' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-amber-400/60 bg-slate-900 p-8 text-center shadow-2xl">
            <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-3 font-display text-3xl font-extrabold text-white">
              Champion of all 8 Worlds!
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              You defeated Mewtwo inside the Throne Keep and cleared the entire PokéBros Odyssey campaign.
            </p>
            <p className="mt-4 font-mono text-lg font-bold tabular-nums text-amber-300">
              Final Score {String(hud.score).padStart(6, '0')}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleStart(1, 1)}
                className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => setShowLevelSelect(true)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Replay Any Level
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 32-Level Picker Modal */}
      {showLevelSelect && (
        <LevelSelectModal
          clearedLevels={hud.clearedLevels}
          currentLevelId={hud.levelId}
          onSelect={handleJumpLevel}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {/* Non-intrusive offline connectivity banner */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-lg">
          <WifiOff className="h-3.5 w-3.5" />
          Offline Mode — Playing from cached assets
        </div>
      )}
    </main>
  );
}
