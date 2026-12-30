import { sound } from './audio';
import { buildBonusRoomLevel, getLevel } from './levels';
import {
  AttackSheetKey,
  getAttackSheet,
  getCharmanderEmberSheet,
  getCharmanderImpactSheet,
  getCharmeleonFlamethrowerSheet,
  getCharizardFireSpinSheet,
  getMegaXDragonClawSheet,
  getMegaYDragonSpiritSheet,
  preloadAllSprites,
} from './spriteImages';
import {
  drawAxeSwitch,
  drawBackdrop,
  drawBossPokemon,
  drawEnemyPokemon,
  drawFlagPole,
  drawPlayerPokemon,
  drawPowerItem,
  drawTile,
} from './sprites';
import {
  BossId,
  BossSpec,
  EnemyKind,
  EvolutionStage,
  GameMode,
  HudSnapshot,
  LEVEL_ROWS,
  LevelDef,
  MEGA_DURATION,
  MegaVariant,
  POKEMON_LINES,
  POKEMON_ORDER,
  PokemonId,
  STAR_DURATION,
  TILE_SIZE,
  WORLD_HEIGHT,
} from './types';

interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  grounded: boolean;
  coyoteTimer: number;
  jumpBuffer: number;
  invulnTimer: number;
  fireCooldown: number;
  onPlatformIdx: number;
}

interface ActiveEnemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  alive: boolean;
  shelled: boolean;
  shellMoving: boolean;
  pipeBaseY: number;
  pipePhase: number;
  actionTimer: number;
  stunTimer: number;
  squishTimer: number;
  spawnCol: number;
}

interface ActiveItem {
  id: number;
  kind: 'power' | 'mega' | 'star' | 'oneup';
  pokemonId: PokemonId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  emergeY: number;
  emerging: boolean;
}

interface ActiveCoin {
  x: number;
  y: number;
  collected: boolean;
}

interface Projectile {
  fromPlayer: boolean;
  pokemonId: PokemonId;
  mega: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  age: number;
  bounces: number;
  pierce: number;
  color: string;
  charmanderEmber?: boolean;
  customSheet?: AttackSheetKey;
  spin?: boolean;
  bossFx?:
    | 'crunch'
    | 'hurricane'
    | 'zap_cannon'
    | 'thunder_fang'
    | 'gust'
    | 'brave_bird'
    | 'brick_break'
    | 'draco_meteor'
    | 'energy_ball'
    | 'stone_edge'
    | 'shadow_ball'
    | 'flare_blitz'
    | 'swift'
    | 'extreme_speed'
    | 'tri_attack_red'
    | 'tri_attack_yellow'
    | 'tri_attack_blue'
    | 'acid_spray'
    | 'rock_tomb';
}

interface CharmanderImpact {
  x: number;
  y: number;
  age: number;
  duration: number;
  size: number;
}

interface CharizardFireSpin {
  x: number;
  y: number;
  age: number;
  duration: number;
  bossHit: boolean;
}

interface CustomAttackFx {
  key: AttackSheetKey;
  mode: 'anchor' | 'target' | 'aura';
  x: number;
  y: number;
  w: number;
  h: number;
  fw: number;
  fh: number;
  frames: number;
  dir: 1 | -1;
  age: number;
  duration: number;
  bossHit: boolean;
  bossDmg: number;
  burstColor: string;
  grabCoins?: boolean;
  bottomAlign?: boolean;
  bottomPad?: number;
  stunEnemies?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface ActivePlatform {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  w: number;
  h: number;
  axis: 'x' | 'y';
  rangePx: number;
  speed: number;
  phase: number;
}

interface ActiveBoss {
  spec: BossSpec;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  alive: boolean;
  phase: number;
  attackTimer: number;
  telegraphTimer: number;
  jumpTimer: number;
  flashTimer: number;
  dropping: boolean;
  activeMoveName: string | null;
  attackCount: number;
  dashTimer: number;
  dashVx: number;
  dashVy: number;
}

function getTypeMultiplier(playerId: PokemonId, bossId: BossId): number {
  if (bossId === 'onix' || bossId === 'golem') {
    if (playerId === 'water' || playerId === 'grass' || playerId === 'greninja') return 2.0;
    if (playerId === 'fire' || playerId === 'electric') return 0.8;
  } else if (bossId === 'gyarados') {
    if (playerId === 'electric') return 2.0;
    if (playerId === 'grass') return 1.5;
  } else if (bossId === 'raikou') {
    if (playerId === 'grass') return 1.4;
    if (playerId === 'electric') return 0.7;
  } else if (bossId === 'articuno') {
    if (playerId === 'fire' || playerId === 'electric') return 2.0;
    if (playerId === 'grass') return 0.7;
  } else if (bossId === 'hooh') {
    if (playerId === 'water' || playerId === 'electric' || playerId === 'greninja') return 1.8;
    if (playerId === 'grass') return 0.65;
  } else if (bossId === 'zygarde') {
    if (playerId === 'water' || playerId === 'greninja') return 1.5;
    if (playerId === 'electric') return 0.65;
  } else if (bossId === 'arceus') {
    return 1.0;
  } else if (bossId === 'nidoking') {
    if (playerId === 'water' || playerId === 'greninja') return 1.8;
  } else if (bossId === 'metagross') {
    if (playerId === 'fire') return 2.0;
    if (playerId === 'greninja') return 1.5;
  } else if (bossId === 'tyranitar') {
    if (playerId === 'water' || playerId === 'grass' || playerId === 'greninja') return 1.6;
  } else if (bossId === 'dragonite') {
    if (playerId === 'electric' || playerId === 'greninja') return 1.4;
  } else if (bossId === 'mewtwo') {
    if (playerId === 'greninja') return 2.0;
  }
  return 1.0;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
  attackPressed: boolean;
  runHeld: boolean;
}

const SAVE_KEY = 'pokebros_save_v1';

export class PokeBrosEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snap: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTime = 0;
  private hudEmitTimer = 0;
  private globalTime = 0;

  private mode: GameMode = 'TITLE_MENU';
  private score = 0;
  private highScore = 0;
  private coinsCount = 0;
  private lives = 3;
  private clearedLevels = new Set<string>();

  private world = 1;
  private stage = 1;
  private level: LevelDef = getLevel(1, 1);

  private pokemonId: PokemonId = 'fire';
  private evoStages: Record<PokemonId, EvolutionStage> = {
    fire: 0,
    water: 0,
    grass: 0,
    electric: 0,
    greninja: 0,
  };
  private megaTimers: Record<PokemonId, number> = {
    fire: 0,
    water: 0,
    grass: 0,
    electric: 0,
    greninja: 0,
  };
  private get evoStage(): EvolutionStage {
    return this.evoStages[this.pokemonId];
  }
  private set evoStage(val: EvolutionStage) {
    this.evoStages[this.pokemonId] = val;
  }
  private get isMega(): boolean {
    return this.megaTimers[this.pokemonId] > 0 && this.evoStages[this.pokemonId] === 2;
  }
  private set isMega(val: boolean) {
    if (!val) {
      this.megaTimers[this.pokemonId] = 0;
    } else if (this.megaTimers[this.pokemonId] <= 0) {
      this.megaTimers[this.pokemonId] = MEGA_DURATION;
    }
  }
  private get megaTimer(): number {
    return this.megaTimers[this.pokemonId];
  }
  private set megaTimer(val: number) {
    this.megaTimers[this.pokemonId] = Math.max(0, val);
  }
  private megaVariant: MegaVariant = 'X';
  private megaCharge = 35; // Start partially charged so players feel it fast!
  private megaStones = 0; // Stored Mega Stones ready for user selection at Final Form
  private starTimer = 0;
  private megaBannerTimer = 0;
  private megaBannerText: string | null = null;
  private megaBannerImage: string | null = null;
  private stageBonus = 0;
  private timeLeft = 400;
  private introTimer = 0;
  private hitstopTimer = 0;
  private shakeTimer = 0;
  private shakePower = 0;
  private flashAlpha = 0;

  private flagSliding = false;
  private flagDropY = 0;
  private walkToGoalTimer = 0;
  private bridgeCollapseTimer = 0;
  private bridgeCollapseIdx = 0;
  private axeTriggered = false;

  private cameraX = 0;
  private viewW = 1280;
  private viewH = 660;
  private dpr = 1;

  // Interactive Pipe Routes & Underground Bonus Vault state
  private inBonusRoom = false;
  private savedMainLevel: LevelDef | null = null;
  private savedMainCoins: ActiveCoin[] = [];
  private savedMainEnemies: ActiveEnemy[] = [];
  private savedMainPlatforms: ActivePlatform[] = [];
  private savedMainItems: ActiveItem[] = [];
  private savedPipeExit: { col: number; topRow: number } | null = null;
  private pipeWarpAnchor: { x: number; topY: number; col: number } | null = null;
  private pipeWarpTimer = 0;
  private pipeWarpDuration = 0.5;
  private pipeWarpStage: 'none' | 'entering' | 'exiting' = 'none';
  private pipeFadeAlpha = 0;
  private pendingWorldWarp: { world: number; stage: number } | null = null;

  // Real-time Boss Battle Arena state
  private inBossArena = false;
  private bossDefeated = false;
  private playerMaxHp = 5;
  private playerHp = 5;

  private nextId = 1;
  private bumpMap = new Map<string, number>();

  private player: PlayerState = this.createInitialPlayer(3, 12);
  private enemies: ActiveEnemy[] = [];
  private items: ActiveItem[] = [];
  private coins: ActiveCoin[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private charmanderImpacts: CharmanderImpact[] = [];
  private charmanderAttackTimer = 0;
  private charmeleonBeamTimer = 0;
  private charmeleonBeamAge = 0;
  private charmeleonBeamBossHit = false;
  private charmeleonBeamFacing: 1 | -1 = 1;
  private charizardVortices: CharizardFireSpin[] = [];
  private megaXClawTimer = 0;
  private megaXClawAge = 0;
  private megaXClawBossHit = false;
  private megaXClawFacing: 1 | -1 = 1;
  private megaYSpiritTimer = 0;
  private megaYSpiritAge = 0;
  private megaYSpiritBossHit = false;
  private megaYSpiritFacing: 1 | -1 = 1;
  private customAttacks: CustomAttackFx[] = [];
  private lastAttackCryAt = 0;
  private floatTexts: FloatingText[] = [];
  private platforms: ActivePlatform[] = [];
  private boss: ActiveBoss | null = null;

  public input: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpHeld: false,
    jumpPressed: false,
    attackPressed: false,
    runHeld: false,
  };

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context unavailable');
    }
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;
    preloadAllSprites();
    this.loadSave();
    this.resize();
    this.loadLevel(1, 1, false);
    this.emitHud(true);
  }

  private loadSave(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        highScore?: number;
        clearedLevels?: string[];
        pokemonId?: PokemonId;
        megaVariant?: MegaVariant;
      };
      if (typeof parsed.highScore === 'number') this.highScore = parsed.highScore;
      if (Array.isArray(parsed.clearedLevels)) {
        this.clearedLevels = new Set(parsed.clearedLevels);
      }
      if (parsed.pokemonId) {
        const mapped = (parsed.pokemonId as string) === 'ghost' ? 'electric' : parsed.pokemonId;
        if (POKEMON_LINES[mapped]) this.pokemonId = mapped;
      }
      if (parsed.megaVariant === 'X' || parsed.megaVariant === 'Y') {
        this.megaVariant = parsed.megaVariant;
      }
    } catch {
      // ignore storage errors
    }
  }

  private persistSave(): void {
    try {
      if (this.score > this.highScore) this.highScore = this.score;
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          highScore: this.highScore,
          clearedLevels: Array.from(this.clearedLevels),
          pokemonId: this.pokemonId,
          megaVariant: this.megaVariant,
        })
      );
    } catch {
      // ignore
    }
  }

  private createInitialPlayer(col: number, row: number): PlayerState {
    const spec = POKEMON_LINES[this.pokemonId].forms[this.evoStage];
    const w = Math.round(32 * spec.widthScale);
    const h = Math.round(36 * spec.heightScale);
    return {
      x: col * TILE_SIZE,
      y: row * TILE_SIZE - h,
      vx: 0,
      vy: 0,
      w,
      h,
      facing: 1,
      grounded: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      invulnTimer: 0,
      fireCooldown: 0,
      onPlatformIdx: -1,
    };
  }

  private syncPlayerHitbox(): void {
    const spec = POKEMON_LINES[this.pokemonId].forms[this.evoStage];
    const megaScale = this.isMega ? 1.14 : 1;
    const newW = Math.round(32 * spec.widthScale * megaScale);
    const newH = Math.round(36 * spec.heightScale * megaScale);
    const bottom = this.player.y + this.player.h;
    const centerX = this.player.x + this.player.w / 2;
    this.player.w = newW;
    this.player.h = newH;
    this.player.x = centerX - newW / 2;
    this.player.y = bottom - newH;
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      try {
        const rawDt = (now - this.lastTime) / 1000;
        this.lastTime = Number.isFinite(now) ? now : this.lastTime + 16;
        const dt = Number.isFinite(rawDt) ? Math.min(0.04, Math.max(0.001, rawDt)) : 0.016;
        this.update(dt);
        this.render();
      } catch (err) {
        console.error('Game loop error recovered:', err);
      } finally {
        if (this.rafId !== null) {
          this.rafId = window.requestAnimationFrame(tick);
        }
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    sound.stopMusic();
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    const cssW = parent ? parent.clientWidth : window.innerWidth;
    const cssH = parent ? parent.clientHeight : window.innerHeight;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.floor(cssW * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(cssH * this.dpr));
    // Virtual world height stays fixed at WORLD_HEIGHT (660px) so jump physics feel identical on mobile & desktop!
    this.viewH = WORLD_HEIGHT;
    this.viewW = Math.max(420, (cssW / Math.max(1, cssH)) * WORLD_HEIGHT);
  }

  public startNewGame(startWorld = 1, startStage = 1): void {
    sound.unlock();
    this.score = 0;
    this.coinsCount = 0;
    this.lives = 3;
    this.evoStages = { fire: 0, water: 0, grass: 0, electric: 0, greninja: 0 };
    this.megaTimers = { fire: 0, water: 0, grass: 0, electric: 0, greninja: 0 };
    this.megaCharge = 40;
    this.megaStones = 0;
    this.starTimer = 0;
    this.loadLevel(startWorld, startStage, true);
  }

  public jumpToLevel(world: number, stage: number): void {
    sound.unlock();
    this.lives = Math.max(3, this.lives);
    this.megaTimers = { fire: 0, water: 0, grass: 0, electric: 0, greninja: 0 };
    this.loadLevel(world, stage, true);
  }

  public togglePause(): void {
    if (this.mode === 'PLAYING') {
      this.mode = 'PAUSED';
      sound.stopMusic();
      this.emitHud(true);
    } else if (this.mode === 'PAUSED') {
      this.mode = 'PLAYING';
      sound.startMusic(this.level.theme);
      this.emitHud(true);
    }
  }

  public toggleMute(): void {
    sound.setMuted(!sound.getMuted());
    this.emitHud(true);
  }

  public returnToTitle(): void {
    this.mode = 'TITLE_MENU';
    sound.stopMusic();
    this.emitHud(true);
  }

  public nextLevel(): void {
    if (this.stage < 4) {
      this.loadLevel(this.world, this.stage + 1, true);
    } else if (this.world < 8) {
      this.loadLevel(this.world + 1, 1, true);
    } else {
      this.mode = 'VICTORY';
      this.persistSave();
      sound.playStageClear();
      this.emitHud(true);
    }
  }

  public retryLevel(): void {
    if (this.lives <= 0) {
      this.startNewGame(this.world, this.stage);
      return;
    }
    this.loadLevel(this.world, this.stage, true);
  }

  public setMegaVariant(variant: MegaVariant): void {
    if (this.megaVariant === variant) return;
    this.megaVariant = variant;
    this.persistSave();
    const supportsXY = this.pokemonId === 'fire' || this.pokemonId === 'electric';
    if (this.mode === 'PLAYING' && supportsXY && this.isMega) {
      sound.playPokemonCry(this.pokemonId, this.evoStage, true, variant);
    }
    this.emitHud(true);
  }

  public selectPokemon(id: PokemonId): void {
    if (this.pokemonId === id && this.mode === 'PLAYING') return;
    this.pokemonId = id;
    const line = POKEMON_LINES[id];

    this.playerMaxHp = this.evoStage === 2 ? 6 : this.evoStage === 1 ? 5 : 4;
    this.playerHp = Math.min(this.playerHp, this.playerMaxHp);
    this.syncPlayerHitbox();
    this.persistSave();

    if (this.mode === 'PLAYING') {
      sound.playPokemonCry(id, this.evoStage, this.isMega, this.megaVariant);
      this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.25);
      const isVariantY =
        (id === 'fire' || id === 'electric') && this.isMega && this.megaVariant === 'Y';
      const color = this.isMega
        ? isVariantY && line.megaYColor
          ? line.megaYColor
          : line.megaColor
        : line.accentColor;
      const label = this.isMega
        ? isVariantY && line.megaYName
          ? line.megaYName
          : line.megaName
        : line.forms[this.evoStage].name;
      this.floatTexts.push({
        x: this.player.x + this.player.w / 2,
        y: this.player.y - 12,
        text: `Go, ${label}!`,
        color: color,
        life: 0.9,
      });
    }
    this.emitHud(true);
  }

  public cyclePokemon(): void {
    const idx = POKEMON_ORDER.indexOf(this.pokemonId);
    const next = POKEMON_ORDER[(idx + 1) % POKEMON_ORDER.length];
    this.selectPokemon(next);
  }

  public triggerMegaEvolution(): void {
    if (this.mode !== 'PLAYING') return;
    const line = POKEMON_LINES[this.pokemonId];
    const px = this.player.x + this.player.w / 2;
    const py = this.player.y - 12;

    if (!line.hasMega || !line.megaName) {
      sound.playBump();
      this.floatTexts.push({
        x: px,
        y: py,
        text: `${line.forms[this.evoStage].name} has no Mega`,
        color: '#fde047',
        life: 1.1,
      });
      return;
    }

    // Enforce: Mega Evolution ONLY works in Final Form (evoStage === 2) and is strictly user-selected!
    if (this.evoStage < 2) {
      sound.playBump();
      this.floatTexts.push({
        x: px,
        y: py,
        text: `Evolve to ${line.forms[2].name} first!`,
        color: '#fbbf24',
        life: 1.25,
      });
      return;
    }

    if (this.isMega) return;
    if (this.megaStones <= 0 && this.megaCharge < 100) return;

    if (this.megaStones > 0) {
      this.megaStones--;
      this.megaCharge = 0;
    } else {
      this.megaCharge = 0;
    }

    const isVariantY =
      (this.pokemonId === 'fire' || this.pokemonId === 'electric') && this.megaVariant === 'Y';
    const megaName = isVariantY && line.megaYName ? line.megaYName : line.megaName;
    const megaColor = isVariantY && line.megaYColor ? line.megaYColor : line.megaColor;

    this.isMega = true;
    this.megaTimer = MEGA_DURATION;
    this.player.invulnTimer = Math.max(this.player.invulnTimer, 1.2);
    this.syncPlayerHitbox();

    sound.playPokemonCry(this.pokemonId, this.evoStage, true, this.megaVariant);
    this.floatTexts.push({
      x: this.player.x + this.player.w / 2,
      y: this.player.y - 16,
      text: `${megaName}!`,
      color: megaColor,
      life: 1.4,
    });
    this.emitHud(true);
  }

  private loadLevel(world: number, stage: number, startIntro: boolean): void {
    this.world = world;
    this.stage = stage;
    this.level = getLevel(world, stage);
    this.timeLeft = this.level.timeLimit;
    this.player = this.createInitialPlayer(this.level.spawnCol, this.level.spawnRow);
    this.cameraX = 0;
    this.bumpMap.clear();
    this.items = [];
    this.projectiles = [];
    this.particles = [];
    this.charmanderImpacts = [];
    this.charmanderAttackTimer = 0;
    this.charmeleonBeamTimer = 0;
    this.charmeleonBeamAge = 0;
    this.charmeleonBeamBossHit = false;
    this.charizardVortices = [];
    this.megaXClawTimer = 0;
    this.megaXClawAge = 0;
    this.megaXClawBossHit = false;
    this.megaYSpiritTimer = 0;
    this.megaYSpiritAge = 0;
    this.megaYSpiritBossHit = false;
    this.customAttacks = [];
    this.floatTexts = [];
    this.flagSliding = false;
    this.flagDropY = 0;
    this.walkToGoalTimer = 0;
    this.bridgeCollapseTimer = 0;
    this.bridgeCollapseIdx = 0;
    this.axeTriggered = false;
    this.stageBonus = 0;
    this.megaBannerTimer = 0;
    this.megaBannerText = null;
    this.megaBannerImage = null;
    this.inBonusRoom = false;
    this.savedMainLevel = null;
    this.savedPipeExit = null;
    this.pipeWarpAnchor = null;
    this.pipeWarpTimer = 0;
    this.pipeWarpStage = 'none';
    this.pipeFadeAlpha = 0;
    this.pendingWorldWarp = null;
    this.inBossArena = false;
    this.bossDefeated = false;
    this.playerMaxHp = this.evoStage === 2 ? 6 : this.evoStage === 1 ? 5 : 4;
    this.playerHp = this.playerMaxHp;

    this.coins = this.level.coins.map((c) => ({
      x: c.col * TILE_SIZE + 7,
      y: c.row * TILE_SIZE + 7,
      collected: false,
    }));

    this.platforms = this.level.platforms.map((p, idx) => ({
      baseX: p.col * TILE_SIZE,
      baseY: p.row * TILE_SIZE,
      x: p.col * TILE_SIZE,
      y: p.row * TILE_SIZE,
      dx: 0,
      dy: 0,
      w: p.widthTiles * TILE_SIZE,
      h: 18,
      axis: p.axis,
      rangePx: p.rangePx,
      speed: p.speed,
      phase: idx * 1.1,
    }));

    this.enemies = this.level.enemies.map((e) => {
      const baseH =
        e.kind === 'bellsprout' ? 40 : e.kind === 'cubone' ? 42 : e.kind === 'rattata' ? 30 : 34;
      const baseW = e.kind === 'magikarp' ? 38 : 34;
      const x = e.col * TILE_SIZE + (TILE_SIZE - baseW) / 2;
      const y = e.kind === 'bellsprout'
        ? (e.pipeTopRow ?? e.row) * TILE_SIZE + 10
        : e.row * TILE_SIZE + (TILE_SIZE - baseH);
      return {
        id: this.nextId++,
        kind: e.kind,
        x,
        y,
        w: baseW,
        h: baseH,
        vx: e.kind === 'bellsprout' || e.kind === 'slugma' || (e.kind === 'magikarp' && this.level.theme === 'castle') ? 0 : e.kind === 'voltorb' ? -190 : -58 - this.world * 3,
        vy: 0,
        alive: true,
        shelled: false,
        shellMoving: false,
        pipeBaseY: (e.pipeTopRow ?? e.row) * TILE_SIZE,
        pipePhase: Math.random() * Math.PI * 2,
        actionTimer: 1.5 + Math.random() * 1.5,
        stunTimer: 0,
        squishTimer: 0,
        spawnCol: e.col,
      };
    });

    if (this.level.boss && this.level.bossCol !== undefined) {
      const spec = this.level.boss;
      this.boss = {
        spec,
        x: this.level.bossCol * TILE_SIZE,
        y: (this.level.bridgeRow ?? 10) * TILE_SIZE - spec.height,
        vx: -spec.speed,
        vy: 0,
        facing: -1,
        hp: spec.maxHp,
        alive: true,
        phase: 1,
        attackTimer: 1.4,
        telegraphTimer: 0,
        jumpTimer: 2.1,
        flashTimer: 0,
        dropping: false,
        activeMoveName: null,
        attackCount: 0,
        dashTimer: 0,
        dashVx: 0,
        dashVy: 0,
      };
    } else {
      this.boss = null;
    }

    if (startIntro) {
      this.mode = 'LEVEL_INTRO';
      this.introTimer = 1.2;
      sound.startMusic(this.level.theme);
    } else {
      this.mode = 'TITLE_MENU';
    }
    this.emitHud(true);
  }

  private solidAt(col: number, row: number): boolean {
    if (col < 0) return true;
    if (col >= this.level.cols) return true;
    if (row < 0) return false;
    if (row >= LEVEL_ROWS) return false;
    const t = this.level.grid[row][col].type;
    return (
      t === 'ground' ||
      t === 'brick' ||
      t === 'question' ||
      t === 'question_used' ||
      t === 'hard' ||
      t === 'pipe_tl' ||
      t === 'pipe_tr' ||
      t === 'pipe_bl' ||
      t === 'pipe_br' ||
      t === 'bridge' ||
      t === 'cannon'
    );
  }

  private getBeamWallClip(x: number, y: number, dir: 1 | -1, maxW: number): number {
    const r = Math.floor(y / TILE_SIZE);
    for (let dist = 8; dist <= maxW; dist += 8) {
      const c = Math.floor((x + dir * dist) / TILE_SIZE);
      if (this.solidAt(c, r)) {
        return Math.max(8, dist);
      }
    }
    return maxW;
  }

  private getGroundSurfaceY(x: number, refY: number): number {
    const c = Math.floor(x / TILE_SIZE);
    const startRow = Math.max(0, Math.floor((refY - 8) / TILE_SIZE));
    for (let r = startRow; r < LEVEL_ROWS; r++) {
      if (this.solidAt(c, r)) {
        return r * TILE_SIZE;
      }
    }
    return LEVEL_ROWS * TILE_SIZE;
  }

  /** Clips canvas drawing strictly above solid ground, floor, ledge, stair, or pipe surfaces across [x1, x2]. */
  private clipAboveGround(ctx: CanvasRenderingContext2D, x1: number, x2: number, refY: number): void {
    const left = Math.min(x1, x2);
    const right = Math.max(x1, x2);
    if (right <= left) return;
    const cStart = Math.max(0, Math.floor(left / TILE_SIZE));
    const cEnd = Math.min(this.level.cols - 1, Math.floor(right / TILE_SIZE));
    const startRow = Math.max(0, Math.floor((refY - 8) / TILE_SIZE));
    const topClip = -TILE_SIZE * 4;
    ctx.beginPath();
    for (let c = cStart; c <= cEnd; c++) {
      let floorY = LEVEL_ROWS * TILE_SIZE;
      for (let r = startRow; r < LEVEL_ROWS; r++) {
        if (this.solidAt(c, r)) {
          floorY = r * TILE_SIZE;
          break;
        }
      }
      const rx = Math.max(left, c * TILE_SIZE);
      const rw = Math.min(right, (c + 1) * TILE_SIZE) - rx;
      if (rw > 0 && floorY > topClip) {
        ctx.rect(rx, topClip, rw + 0.5, floorY - topClip);
      }
    }
    ctx.clip();
  }

  private isOneWay(col: number, row: number): boolean {
    if (col < 0 || col >= this.level.cols || row < 0 || row >= LEVEL_ROWS) return false;
    return this.level.grid[row][col].type === 'cloud_plat';
  }

  private update(dt: number): void {
    this.globalTime += dt;
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.2);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.megaBannerTimer > 0) {
      this.megaBannerTimer = Math.max(0, this.megaBannerTimer - dt);
      if (this.megaBannerTimer === 0) {
        this.megaBannerText = null;
        this.megaBannerImage = null;
      }
    }

    // Gentle living title backdrop pan
    if (this.mode === 'TITLE_MENU') {
      this.cameraX = (this.globalTime * 45) % Math.max(100, this.level.cols * TILE_SIZE - this.viewW);
      return;
    }

    if (this.mode === 'LEVEL_INTRO') {
      this.introTimer -= dt;
      if (this.introTimer <= 0) {
        this.mode = 'PLAYING';
        this.emitHud(true);
      }
      return;
    }

    if (this.mode !== 'PLAYING') return;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticles(dt * 0.25);
      return;
    }

    // Handle flagpole slide or bridge collapse finale sequences
    if (this.flagSliding) {
      this.updateFlagSequence(dt);
      this.updateParticles(dt);
      this.updateFloatTexts(dt);
      return;
    }

    if (this.axeTriggered) {
      this.updateBossCollapse(dt);
      this.updateParticles(dt);
      this.updateFloatTexts(dt);
      return;
    }

    // Timer countdown
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      this.killPlayer();
      return;
    }

    // Active buffs timers
    if (this.player.invulnTimer > 0) this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
    if (this.player.fireCooldown > 0) this.player.fireCooldown = Math.max(0, this.player.fireCooldown - dt);
    if (this.charmanderAttackTimer > 0) {
      this.charmanderAttackTimer = Math.max(0, this.charmanderAttackTimer - dt);
    }
    if (this.charmeleonBeamTimer > 0) {
      if (this.pokemonId !== 'fire' || this.evoStage !== 1 || this.isMega) {
        this.charmeleonBeamTimer = 0;
      } else {
        this.charmeleonBeamTimer = Math.max(0, this.charmeleonBeamTimer - dt);
        this.charmeleonBeamAge += dt;
        this.updateCharmeleonBeamHits();
      }
    }
    if (this.megaXClawTimer > 0) {
      if (this.pokemonId !== 'fire' || !this.isMega || this.megaVariant !== 'X') {
        this.megaXClawTimer = 0;
      } else {
        this.megaXClawTimer = Math.max(0, this.megaXClawTimer - dt);
        this.megaXClawAge += dt;
        this.updateMegaXClawHits();
      }
    }
    if (this.megaYSpiritTimer > 0) {
      if (this.pokemonId !== 'fire' || !this.isMega || this.megaVariant !== 'Y') {
        this.megaYSpiritTimer = 0;
      } else {
        this.megaYSpiritTimer = Math.max(0, this.megaYSpiritTimer - dt);
        this.megaYSpiritAge += dt;
        this.updateMegaYSpiritHits();
      }
    }
    if (this.starTimer > 0) this.starTimer = Math.max(0, this.starTimer - dt);

    // Handle Pipe Route warp transition animation
    if (this.pipeWarpStage !== 'none') {
      this.updatePipeWarp(dt);
      this.updateParticles(dt);
      return;
    }
    if (this.pipeFadeAlpha > 0) {
      this.pipeFadeAlpha = Math.max(0, this.pipeFadeAlpha - dt * 2.8);
    }

    // Strict guard: Mega Evolution can NEVER remain active outside Final Form (evoStage === 2)
    if (this.isMega && this.evoStage < 2) {
      this.isMega = false;
      this.megaTimer = 0;
      this.syncPlayerHitbox();
    }

    if (this.isMega) {
      this.megaTimer -= dt;
      // Subtle aura trail particles
      if (Math.random() < 0.4) {
        const pLine = POKEMON_LINES[this.pokemonId];
        const isVariantY =
          (this.pokemonId === 'fire' || this.pokemonId === 'electric') &&
          this.megaVariant === 'Y';
        this.particles.push({
          x: this.player.x + Math.random() * this.player.w,
          y: this.player.y + Math.random() * this.player.h,
          vx: (Math.random() - 0.5) * 40,
          vy: -40 - Math.random() * 60,
          life: 0.35,
          maxLife: 0.35,
          size: 3.5 + Math.random() * 2.5,
          color: isVariantY && pLine.megaYColor ? pLine.megaYColor : pLine.megaColor,
          gravity: -60,
        });
      }
      if (this.megaTimer <= 0) {
        this.isMega = false;
        this.megaTimer = 0;
        this.syncPlayerHitbox();
        this.floatTexts.push({
          x: this.player.x + this.player.w / 2,
          y: this.player.y - 10,
          text: 'Mega Ended',
          color: '#e2e8f0',
          life: 0.9,
        });
      }
    }

    // Decay block bump animations
    for (const [k, v] of this.bumpMap.entries()) {
      const next = v * 0.72;
      if (Math.abs(next) < 0.3) this.bumpMap.delete(k);
      else this.bumpMap.set(k, next);
    }

    this.updatePlatforms(dt);
    this.updatePlayer(dt);
    this.checkPipeRouteInteraction();
    this.updateItems(dt);
    this.updateCoins(dt);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateProjectiles(dt);
    this.updateFireBarCollision();
    this.updateParticles(dt);
    this.updateFloatTexts(dt);

    // Clear one-frame edge triggers
    this.input.jumpPressed = false;
    this.input.attackPressed = false;

    // Camera follow smoothly with Boss Arena Lock!
    const maxCam = Math.max(0, this.level.cols * TILE_SIZE - this.viewW);
    let targetCam = Math.max(0, Math.min(maxCam, this.player.x - this.viewW * 0.35));
    if (this.inBossArena && this.boss && this.boss.alive && this.level.bridgeStartCol !== undefined) {
      const arenaCenter =
        ((this.level.bridgeStartCol + (this.level.bridgeEndCol ?? this.level.bridgeStartCol + 14)) /
          2) *
        TILE_SIZE;
      targetCam = Math.max(0, Math.min(maxCam, arenaCenter - this.viewW * 0.5));
    }
    this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 8.5);

    // Check Flagpole completion (ceiling-run players above the pole pass safely to the Warp Zone!)
    if (this.level.flagCol !== undefined) {
      const flagX = this.level.flagCol * TILE_SIZE + TILE_SIZE / 2;
      const poleTopY = 3.2 * TILE_SIZE;
      if (
        this.player.x + this.player.w >= flagX - 6 &&
        this.player.x <= flagX + 36 &&
        this.player.y + this.player.h > poleTopY &&
        !this.flagSliding
      ) {
        this.startFlagSequence(flagX);
      }
    }

    // Check Castle Boss Switch / Axe completion (only unlocks once boss is defeated!)
    if (this.level.axeCol !== undefined && !this.axeTriggered) {
      const ax = this.level.axeCol * TILE_SIZE;
      const ay = ((this.level.bridgeRow ?? 10) - 1) * TILE_SIZE;
      if (
        this.player.x + this.player.w > ax + 6 &&
        this.player.x < ax + TILE_SIZE - 6 &&
        this.player.y + this.player.h > ay &&
        this.player.y < ay + TILE_SIZE
      ) {
        if (this.boss && this.boss.alive) {
          this.floatTexts.push({
            x: ax + 22,
            y: ay - 16,
            text: `Defeat ${this.boss.spec.name} first!`,
            color: '#fb7185',
            life: 0.9,
          });
        } else {
          this.triggerAxeSwitch();
        }
      }
    }

    // Periodic HUD emission (~15Hz) to avoid React re-render overhead
    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.065) {
      this.hudEmitTimer = 0;
      this.emitHud(false);
    }
  }

  private updatePlatforms(dt: number): void {
    for (const p of this.platforms) {
      const prevX = p.x;
      const prevY = p.y;
      p.phase += dt * p.speed;
      if (p.axis === 'x') {
        p.x = p.baseX + Math.sin(p.phase) * p.rangePx;
      } else {
        p.y = p.baseY + Math.sin(p.phase) * p.rangePx;
      }
      p.dx = p.x - prevX;
      p.dy = p.y - prevY;
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    const line = POKEMON_LINES[this.pokemonId];
    const isWater = this.level.theme === 'water';

    // Carry player with moving platform
    if (p.onPlatformIdx >= 0 && this.platforms[p.onPlatformIdx]) {
      const plat = this.platforms[p.onPlatformIdx];
      p.x += plat.dx;
      p.y += plat.dy;
    }
    p.onPlatformIdx = -1;

    // Horizontal movement
    const speedMult = (this.input.runHeld || this.isMega ? 1.24 : 1.0) * line.baseSpeedBonus;
    const maxSpeed = (isWater ? 195 : 275) * speedMult;
    const accel = p.grounded ? 1850 : 1200;
    const decel = p.grounded ? 1600 : 380;

    if (this.input.left && !this.input.right) {
      p.vx = Math.max(-maxSpeed, p.vx - accel * dt);
      p.facing = -1;
    } else if (this.input.right && !this.input.left) {
      p.vx = Math.min(maxSpeed, p.vx + accel * dt);
      p.facing = 1;
    } else if (p.vx > 0) {
      p.vx = Math.max(0, p.vx - decel * dt);
    } else if (p.vx < 0) {
      p.vx = Math.min(0, p.vx + decel * dt);
    }

    // Coyote time & jump buffer
    if (p.grounded) p.coyoteTimer = 0.11;
    else p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);

    if (this.input.jumpPressed) p.jumpBuffer = 0.12;
    else p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

    // Jump execution (or buoyant swim kick in water levels!)
    if (isWater) {
      if (this.input.jumpPressed) {
        p.vy = -270 * line.jumpBonus;
        p.grounded = false;
        sound.playJump(false);
        this.spawnBurst(p.x + p.w / 2, p.y + p.h, '#bae6fd', 4, 90);
      }
      p.vy += 420 * dt;
      p.vy = Math.min(220, p.vy);
    } else {
      if (p.jumpBuffer > 0 && p.coyoteTimer > 0) {
        const isFireY = this.pokemonId === 'fire' && this.isMega && this.megaVariant === 'Y';
        const basePower = isFireY ? 875 : this.isMega ? 860 : 845;
        const jumpPower = basePower * line.jumpBonus;
        p.vy = -jumpPower;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        sound.playJump(this.evoStage >= 1 || this.isMega);
      }
      // Variable jump height cut on early release
      if (!this.input.jumpHeld && p.vy < -240) {
        p.vy *= 0.56;
      }

      // Gravity scaled by Pokémon species + Charizard / Mega Y gentle wing glide
      let grav = 1920 * line.gravityScale;
      if (
        this.pokemonId === 'fire' &&
        (this.evoStage === 2 || this.isMega) &&
        p.vy > 0 &&
        this.input.jumpHeld
      ) {
        grav = this.isMega && this.megaVariant === 'Y' ? 560 : 720;
      }
      p.vy = Math.min(880, p.vy + grav * dt);
    }

    // Attack / Signature Move — every playable form now has its own custom attack animation
    const canAttackHere = true;
    if (this.input.attackPressed && p.fireCooldown <= 0 && canAttackHere) {
      this.firePlayerAttack();
    }

    // Move X + resolve tile walls (3px forgiving margin prevents wide Mega forms wedging in 1-tile shafts)
    p.x += p.vx * dt;
    if (p.x < this.cameraX - 8) {
      p.x = this.cameraX - 8;
      p.vx = 0;
    }
    const maxPlayerX = this.level.cols * TILE_SIZE - p.w - 4;
    if (p.x > maxPlayerX) {
      p.x = maxPlayerX;
      p.vx = 0;
    }

    const rTop = Math.floor((p.y + 4) / TILE_SIZE);
    const rBot = Math.floor((p.y + p.h - 4) / TILE_SIZE);
    const sidePad = p.w > TILE_SIZE - 4 ? 4 : 1;
    if (p.vx > 0) {
      const cRight = Math.floor((p.x + p.w - sidePad) / TILE_SIZE);
      for (let r = rTop; r <= rBot; r++) {
        if (this.solidAt(cRight, r)) {
          p.x = cRight * TILE_SIZE - p.w + sidePad;
          p.vx = 0;
          break;
        }
      }
    } else if (p.vx < 0) {
      const cLeft = Math.floor((p.x + sidePad) / TILE_SIZE);
      for (let r = rTop; r <= rBot; r++) {
        if (this.solidAt(cLeft, r)) {
          p.x = (cLeft + 1) * TILE_SIZE - sidePad;
          p.vx = 0;
          break;
        }
      }
    }

    // Move Y + resolve ceilings, blocks, and floor
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    const minPlayerY = this.level.warpZone ? -Math.max(44, p.h) : 14;
    if (p.y < minPlayerY && p.vy < 0) {
      p.y = minPlayerY;
      p.vy = 0;
    }
    p.grounded = false;

    const cL = Math.floor((p.x + 4) / TILE_SIZE);
    const cR = Math.floor((p.x + p.w - 4) / TILE_SIZE);

    if (p.vy < 0) {
      const rHead = Math.floor(p.y / TILE_SIZE);
      for (let c = cL; c <= cR; c++) {
        if (this.solidAt(c, rHead)) {
          p.y = (rHead + 1) * TILE_SIZE;
          p.vy = 20;
          this.hitBlockFromBelow(c, rHead);
          break;
        }
      }
    } else if (p.vy >= 0) {
      const rFoot = Math.floor((p.y + p.h) / TILE_SIZE);
      for (let c = cL; c <= cR; c++) {
        if (this.solidAt(c, rFoot) || (this.isOneWay(c, rFoot) && prevBottom <= rFoot * TILE_SIZE + 8)) {
          p.y = rFoot * TILE_SIZE - p.h;
          p.vy = 0;
          p.grounded = true;
          break;
        }
      }
      // Check moving platforms
      if (!p.grounded) {
        for (let i = 0; i < this.platforms.length; i++) {
          const pl = this.platforms[i];
          if (
            p.x + p.w > pl.x + 2 &&
            p.x < pl.x + pl.w - 2 &&
            prevBottom <= pl.y + 10 &&
            p.y + p.h >= pl.y
          ) {
            p.y = pl.y - p.h;
            p.vy = 0;
            p.grounded = true;
            p.onPlatformIdx = i;
            break;
          }
        }
      }
    }

    // Check lava / pit fall death
    const footRow = Math.floor((p.y + p.h - 2) / TILE_SIZE);
    if (footRow >= 0 && footRow < LEVEL_ROWS) {
      const midCol = Math.floor((p.x + p.w / 2) / TILE_SIZE);
      if (this.level.grid[footRow][midCol]?.type === 'lava') {
        this.killPlayer();
        return;
      }
    }
    if (p.y > WORLD_HEIGHT + 80) {
      this.killPlayer();
    }
  }

  private hitBlockFromBelow(col: number, row: number): void {
    const cell = this.level.grid[row]?.[col];
    if (!cell) return;
    const key = `${col},${row}`;
    this.bumpMap.set(key, -10);

    if (cell.type === 'question') {
      const loot = cell.loot ?? 'coin';
      if (loot === 'multi_coin') {
        const left = (cell.lootCount ?? 5) - 1;
        cell.lootCount = left;
        this.collectCoin(col * TILE_SIZE + 12, (row - 1) * TILE_SIZE);
        if (left <= 0) cell.type = 'question_used';
      } else if (loot === 'coin') {
        this.collectCoin(col * TILE_SIZE + 12, (row - 1) * TILE_SIZE);
        cell.type = 'question_used';
      } else {
        cell.type = 'question_used';
        this.spawnItemFromBlock(col, row, loot);
      }
      return;
    }

    if (cell.type === 'brick') {
      if (cell.loot === 'multi_coin') {
        const left = (cell.lootCount ?? 5) - 1;
        cell.lootCount = left;
        this.collectCoin(col * TILE_SIZE + 12, (row - 1) * TILE_SIZE);
        if (left <= 0) cell.type = 'question_used';
        return;
      }
      if (cell.loot === 'star') {
        cell.type = 'question_used';
        this.spawnItemFromBlock(col, row, 'star');
        return;
      }
      if (this.evoStage >= 1 || this.isMega) {
        // Evolved Pokémon smash brick blocks cleanly!
        this.level.grid[row][col] = { type: 'empty' };
        this.addScore(50);
        sound.playBreakBrick();
        this.shakeTimer = 0.1;
        this.shakePower = 3.5;
        this.spawnBurst(
          col * TILE_SIZE + TILE_SIZE / 2,
          row * TILE_SIZE + TILE_SIZE / 2,
          this.level.theme === 'underground' ? '#64748b' : '#ea580c',
          10,
          240
        );
      } else {
        sound.playBump();
      }
    } else {
      sound.playBump();
    }
  }

  private spawnItemFromBlock(col: number, row: number, kind: 'power' | 'mega' | 'star' | 'oneup'): void {
    sound.playPowerUpSpawn();
    this.items.push({
      id: this.nextId++,
      kind,
      pokemonId: this.pokemonId,
      x: col * TILE_SIZE + 7,
      y: row * TILE_SIZE - 4,
      vx: kind === 'mega' || kind === 'star' ? 95 : 82,
      vy: 0,
      emergeY: (row - 1) * TILE_SIZE + 6,
      emerging: true,
    });
  }

  private firePlayerAttack(): void {
    const p = this.player;
    const f = p.facing;
    const sx = p.x + (f === 1 ? p.w + 4 : -4);
    const sy = p.y + p.h * 0.42;
    const mega = this.isMega;
    const isCharmander = this.pokemonId === 'fire' && this.evoStage === 0 && !mega;
    const isCharmeleon = this.pokemonId === 'fire' && this.evoStage === 1 && !mega;
    const isCharizard = this.pokemonId === 'fire' && this.evoStage === 2 && !mega;
    const isMegaCharizardX = this.pokemonId === 'fire' && mega && this.megaVariant === 'X';
    const isMegaCharizardY = this.pokemonId === 'fire' && mega && this.megaVariant === 'Y';

    p.fireCooldown = isMegaCharizardY
      ? 0.72
      : isMegaCharizardX
      ? 0.56
      : mega
      ? 0.19
      : isCharizard
      ? 0.68
      : isCharmeleon
      ? 0.62
      : isCharmander
      ? 0.36
      : 0.3;

    this.playAttackCry();

    if (isMegaCharizardX) {
      this.megaXClawTimer = 0.52;
      this.megaXClawAge = 0;
      this.megaXClawBossHit = false;
      this.megaXClawFacing = f;
      sound.playMegaXAttack();
      return;
    }

    if (isMegaCharizardY) {
      this.megaYSpiritTimer = 0.72;
      this.megaYSpiritAge = 0;
      this.megaYSpiritBossHit = false;
      this.megaYSpiritFacing = f;
      sound.playMegaYAttack();
      return;
    }
    if (isCharmander) {
      this.charmanderAttackTimer = 0.24;
      sound.playCharmanderAttack();
      // Charmander's custom Ember animation from uploaded MP4 (flies straight, explodes into dotted spark ring)
      this.projectiles.push({
        fromPlayer: true,
        pokemonId: 'fire',
        mega: false,
        charmanderEmber: true,
        x: sx + f * 4,
        y: p.y + p.h * 0.36,
        vx: f * 440,
        vy: 0,
        r: 14,
        life: 1.45,
        age: 0,
        bounces: 0,
        pierce: 1,
        color: '#fb923c',
      });
      return;
    }

    if (isCharmeleon) {
      this.charmeleonBeamTimer = 0.56;
      this.charmeleonBeamAge = 0;
      this.charmeleonBeamBossHit = false;
      this.charmeleonBeamFacing = f;
      sound.playCharmeleonAttack();
      return;
    }

    if (isCharizard) {
      // Snap Fire Spin vortex onto the nearest enemy or boss in front of Charizard (within 290px), or spawn forward
      let vx = p.x + p.w * 0.5 + f * 145;
      let vy = p.y + p.h * 0.52;
      let bestDist = 290;
      for (const e of this.enemies) {
        if (!e.alive || e.squishTimer > 0) continue;
        const ex = e.x + e.w * 0.5;
        const ey = e.y + e.h * 0.5;
        const dx = (ex - (p.x + p.w * 0.5)) * f;
        if (dx > -10 && dx < bestDist && Math.abs(ey - vy) < 160) {
          bestDist = dx;
          vx = ex;
          vy = ey;
        }
      }
      if (this.boss && this.boss.alive) {
        const bx = this.boss.x + this.boss.spec.width * 0.5;
        const by = this.boss.y + this.boss.spec.height * 0.55;
        const dx = (bx - (p.x + p.w * 0.5)) * f;
        if (dx > -10 && dx < 310 && Math.abs(by - vy) < 190) {
          vx = bx;
          vy = by;
        }
      }
      this.charizardVortices.push({ x: vx, y: vy, age: 0, duration: 1.08, bossHit: false });
      sound.playCharizardAttack();
      return;
    }

    const findNearestTarget = (range: number, maxDy = 175): { x: number; y: number } => {
      const originX = p.x + p.w * 0.5;
      let tx = originX + f * 145;
      let ty = p.y + p.h * 0.55;
      let bestDist = range;
      for (const e of this.enemies) {
        if (!e.alive || e.squishTimer > 0) continue;
        const ex = e.x + e.w * 0.5;
        const ey = e.y + e.h * 0.5;
        const dx = (ex - originX) * f;
        if (dx > -12 && dx < bestDist && Math.abs(ey - ty) < maxDy) {
          bestDist = dx;
          tx = ex;
          ty = ey;
        }
      }
      if (this.boss && this.boss.alive) {
        const bx = this.boss.x + this.boss.spec.width * 0.5;
        const by = this.boss.y + this.boss.spec.height * 0.55;
        const dx = (bx - originX) * f;
        if (dx > -12 && dx < range + 20 && Math.abs(by - ty) < maxDy + 30) {
          tx = bx;
          ty = by;
        }
      }
      return { x: tx, y: ty };
    };

    // Water Line custom attacks
    if (this.pokemonId === 'water') {
      if (mega) {
        p.fireCooldown = 0.6;
        this.customAttacks.push({
          key: 'megablastoise',
          mode: 'anchor',
          x: p.x + (f === 1 ? p.w - 4 : 4),
          y: p.y + p.h * 0.44,
          w: 224,
          h: 108,
          fw: 240,
          fh: 116,
          frames: 5,
          dir: f,
          age: 0,
          duration: 0.6,
          bossHit: false,
          bossDmg: 2,
          burstColor: '#38bdf8',
        });
        sound.playCustomAttack('megablastoise', 'water', true);
        return;
      }
      if (this.evoStage === 0) {
        p.fireCooldown = 0.68;
        const t = findNearestTarget(290);
        // Align Whirlpool flush on the ground/target feet so it never dips below the floor
        let groundY = p.y + p.h;
        for (const e of this.enemies) {
          if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
          const ex = e.x + e.w * 0.5;
          if (Math.abs(ex - t.x) < 28 && Math.abs(e.y + e.h * 0.5 - t.y) < 36) {
            groundY = e.y + e.h;
            break;
          }
        }
        if (this.boss && this.boss.alive) {
          const bx = this.boss.x + this.boss.spec.width * 0.5;
          if (Math.abs(bx - t.x) < 40) {
            groundY = this.boss.y + this.boss.spec.height;
          }
        }
        groundY = Math.min(groundY, this.getGroundSurfaceY(t.x, t.y));
        this.customAttacks.push({
          key: 'squirtle',
          mode: 'target',
          x: t.x,
          y: groundY,
          w: 162,
          h: 115,
          fw: 180,
          fh: 128,
          frames: 6,
          dir: f,
          age: 0,
          duration: 0.95,
          bossHit: false,
          bossDmg: 1,
          burstColor: '#38bdf8',
          bottomAlign: true,
          bottomPad: 0,
        });
        sound.playCustomAttack('squirtle', 'water', false);
        return;
      }
      if (this.evoStage === 1) {
        p.fireCooldown = 0.46;
        p.vx = f * 480;
        p.invulnTimer = Math.max(p.invulnTimer, 0.36);
        this.customAttacks.push({
          key: 'wartortle',
          mode: 'aura',
          x: p.x + p.w * 0.5,
          y: p.y + p.h * 0.5,
          w: 130,
          h: 90,
          fw: 160,
          fh: 110,
          frames: 4,
          dir: f,
          age: 0,
          duration: 0.48,
          bossHit: false,
          bossDmg: 1,
          burstColor: '#38bdf8',
        });
        sound.playCustomAttack('wartortle', 'water', false);
        return;
      }
      // Blastoise: Skull Bash forward shell-rush dash!
      p.fireCooldown = 0.52;
      p.vx = f * 520;
      p.invulnTimer = Math.max(p.invulnTimer, 0.42);
      this.customAttacks.push({
        key: 'blastoise',
        mode: 'aura',
        x: p.x + p.w * 0.5,
        y: p.y + p.h * 0.5,
        w: 92,
        h: 92,
        fw: 128,
        fh: 128,
        frames: 4,
        dir: f,
        age: 0,
        duration: 0.46,
        bossHit: false,
        bossDmg: 2,
        burstColor: '#60a5fa',
      });
      sound.playCustomAttack('blastoise', 'water', false);
      return;
    }

    // Grass Line custom attacks
    if (this.pokemonId === 'grass') {
      if (mega) {
        p.fireCooldown = 0.68;
        this.customAttacks.push({
          key: 'megavenusaur',
          mode: 'anchor',
          x: p.x + (f === 1 ? p.w - 4 : 4),
          y: p.y + p.h * 0.44,
          w: 236,
          h: 118,
          fw: 240,
          fh: 120,
          frames: 5,
          dir: f,
          age: 0,
          duration: 0.68,
          bossHit: false,
          bossDmg: 2,
          burstColor: '#a3e635',
          grabCoins: true,
        });
        sound.playCustomAttack('megavenusaur', 'grass', true);
        return;
      }
      if (this.evoStage === 0) {
        p.fireCooldown = 0.48;
        this.customAttacks.push({
          key: 'bulbasaur',
          mode: 'anchor',
          x: p.x + (f === 1 ? p.w - 4 : 4),
          y: p.y + p.h * 0.48,
          w: 192,
          h: 77,
          fw: 240,
          fh: 96,
          frames: 4,
          dir: f,
          age: 0,
          duration: 0.48,
          bossHit: false,
          bossDmg: 1,
          burstColor: '#4ade80',
          grabCoins: true,
        });
        sound.playCustomAttack('bulbasaur', 'grass', false);
        return;
      }
      if (this.evoStage === 1) {
        p.fireCooldown = 0.54;
        this.customAttacks.push({
          key: 'ivysaur',
          mode: 'anchor',
          x: p.x + (f === 1 ? p.w - 4 : 4),
          y: p.y + p.h * 0.46,
          w: 196,
          h: 96,
          fw: 220,
          fh: 108,
          frames: 4,
          dir: f,
          age: 0,
          duration: 0.54,
          bossHit: false,
          bossDmg: 1,
          burstColor: '#4ade80',
          grabCoins: true,
        });
        sound.playCustomAttack('ivysaur', 'grass', false);
        return;
      }
      // Venusaur: Seed Bomb wrap & blast
      p.fireCooldown = 0.66;
      const t = findNearestTarget(290);
      this.customAttacks.push({
        key: 'venusaur',
        mode: 'target',
        x: t.x,
        y: t.y,
        w: 144,
        h: 144,
        fw: 144,
        fh: 144,
        frames: 5,
        dir: f,
        age: 0,
        duration: 0.85,
        bossHit: false,
        bossDmg: 1,
        burstColor: '#4ade80',
        grabCoins: true,
      });
      sound.playCustomAttack('venusaur', 'grass', false);
      return;
    }

    // Electric Line custom attacks
    if (this.pokemonId === 'electric') {
      if (mega && this.megaVariant === 'Y') {
        p.fireCooldown = 0.52;
        this.customAttacks.push({
          key: 'megaraichuy',
          mode: 'anchor',
          x: p.x + (f === 1 ? p.w - 4 : 4),
          y: p.y + p.h * 0.46,
          w: 166,
          h: 148,
          fw: 160,
          fh: 144,
          frames: 4,
          dir: f,
          age: 0,
          duration: 0.52,
          bossHit: false,
          bossDmg: 2,
          burstColor: '#facc15',
        });
        sound.playCustomAttack('megaraichuy', 'electric', true);
        return;
      }
      if (mega) {
        p.fireCooldown = 0.66;
        const t = findNearestTarget(290);
        this.customAttacks.push({
          key: 'megaraichux',
          mode: 'target',
          x: t.x,
          y: t.y,
          w: 154,
          h: 154,
          fw: 160,
          fh: 160,
          frames: 5,
          dir: f,
          age: 0,
          duration: 0.88,
          bossHit: false,
          bossDmg: 2,
          burstColor: '#fde047',
          stunEnemies: true,
        });
        sound.playCustomAttack('megaraichux', 'electric', true);
        return;
      }
      if (this.evoStage === 0) {
        p.fireCooldown = 0.34;
        this.projectiles.push({
          fromPlayer: true,
          pokemonId: 'electric',
          mega: false,
          customSheet: 'pichu',
          x: sx + f * 4,
          y: p.y + p.h * 0.42,
          vx: f * 490,
          vy: 0,
          r: 13,
          life: 1.35,
          age: 0,
          bounces: 0,
          pierce: 1,
          color: '#fde047',
        });
        sound.playCustomAttack('pichu', 'electric', false);
        return;
      }
      if (this.evoStage === 1) {
        p.fireCooldown = 0.56;
        const t = findNearestTarget(290);
        let boltGroundY = p.y + p.h;
        for (const e of this.enemies) {
          if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
          const ex = e.x + e.w * 0.5;
          if (Math.abs(ex - t.x) < 28 && Math.abs(e.y + e.h * 0.5 - t.y) < 36) {
            boltGroundY = e.y + e.h;
            break;
          }
        }
        if (this.boss && this.boss.alive) {
          const bx = this.boss.x + this.boss.spec.width * 0.5;
          if (Math.abs(bx - t.x) < 40) {
            boltGroundY = this.boss.y + this.boss.spec.height;
          }
        }
        boltGroundY = Math.min(boltGroundY, this.getGroundSurfaceY(t.x, t.y));
        this.customAttacks.push({
          key: 'pikachu',
          mode: 'target',
          x: t.x,
          y: boltGroundY,
          w: 122,
          h: 210,
          fw: 140,
          fh: 240,
          frames: 4,
          dir: f,
          age: 0,
          duration: 0.56,
          bossHit: false,
          bossDmg: 1,
          burstColor: '#fde047',
          bottomAlign: true,
          bottomPad: 0,
        });
        sound.playCustomAttack('pikachu', 'electric', false);
        return;
      }
      // Raichu: Volt Tackle dash
      p.fireCooldown = 0.52;
      p.vx = f * 520;
      p.invulnTimer = Math.max(p.invulnTimer, 0.36);
      this.customAttacks.push({
        key: 'raichu',
        mode: 'aura',
        x: p.x + p.w * 0.5,
        y: p.y + p.h * 0.5,
        w: 142,
        h: 142,
        fw: 160,
        fh: 160,
        frames: 4,
        dir: f,
        age: 0,
        duration: 0.54,
        bossHit: false,
        bossDmg: 1,
        burstColor: '#facc15',
      });
      sound.playCustomAttack('raichu', 'electric', false);
      return;
    }

    // Greninja Line (Froakie -> Frogadier -> Greninja -> Ash-Greninja) custom attacks
    if (this.pokemonId === 'greninja') {
      if (mega) {
        // Ash-Greninja: rapid triple spinning Water Shuriken barrage!
        p.fireCooldown = 0.28;
        for (const vy of [-58, 0, 58]) {
          this.projectiles.push({
            fromPlayer: true,
            pokemonId: 'greninja',
            mega: true,
            customSheet: 'ashgreninja',
            spin: true,
            x: sx + f * 6,
            y: p.y + p.h * 0.44,
            vx: f * 580,
            vy,
            r: 18,
            life: 1.45,
            age: 0,
            bounces: 0,
            pierce: 4,
            color: '#38bdf8',
          });
        }
        sound.playCustomAttack('ashgreninja', 'water', true);
        return;
      }
      if (this.evoStage === 0) {
        // Froakie: Bubble Beam
        p.fireCooldown = 0.48;
        this.customAttacks.push({
          key: 'froakie',
          mode: 'anchor',
          x: p.x + (f === 1 ? p.w - 4 : 4),
          y: p.y + p.h * 0.44,
          w: 196,
          h: 64,
          fw: 220,
          fh: 72,
          frames: 4,
          dir: f,
          age: 0,
          duration: 0.5,
          bossHit: false,
          bossDmg: 1,
          burstColor: '#38bdf8',
        });
        sound.playCustomAttack('froakie', 'water', false);
        return;
      }
      if (this.evoStage === 1) {
        // Frogadier: Aerial Ace dash slash
        p.fireCooldown = 0.46;
        p.vx = f * 540;
        p.invulnTimer = Math.max(p.invulnTimer, 0.36);
        this.customAttacks.push({
          key: 'frogadier',
          mode: 'aura',
          x: p.x + p.w * 0.5,
          y: p.y + p.h * 0.5,
          w: 146,
          h: 128,
          fw: 160,
          fh: 140,
          frames: 4,
          dir: f,
          age: 0,
          duration: 0.46,
          bossHit: false,
          bossDmg: 1,
          burstColor: '#bae6fd',
        });
        sound.playCustomAttack('frogadier', 'water', false);
        return;
      }
      // Greninja: icy Blizzard gust (stuns enemies caught in the chill)
      p.fireCooldown = 0.6;
      this.customAttacks.push({
        key: 'greninja',
        mode: 'anchor',
        x: p.x + (f === 1 ? p.w - 4 : 4),
        y: p.y + p.h * 0.28,
        w: 220,
        h: 92,
        fw: 240,
        fh: 136,
        frames: 4,
        dir: f,
        age: 0,
        duration: 0.64,
        bossHit: false,
        bossDmg: 1,
        burstColor: '#e0f2fe',
        stunEnemies: true,
      });
      sound.playCustomAttack('greninja', 'water', false);
      return;
    }

    sound.playAttack(this.pokemonId, mega);

    if (this.pokemonId === 'fire') {
      if (mega && this.megaVariant === 'Y') {
        // Mega Charizard Y: Drought Heat Wave — twin wide golden-orange sunburst fireballs!
        for (const vy of [-140, -40]) {
          this.projectiles.push({
            fromPlayer: true,
            pokemonId: 'fire',
            mega: true,
            x: sx,
            y: sy,
            vx: f * 500,
            vy,
            r: 12,
            life: 2.3,
            age: 0,
            bounces: 5,
            pierce: 3,
            color: '#fb923c',
          });
        }
      } else {
        // Flamethrower (bouncing fireball) / Mega Charizard X Blast Burn (giant piercing blue dragon flame!)
        this.projectiles.push({
          fromPlayer: true,
          pokemonId: 'fire',
          mega,
          x: sx,
          y: sy,
          vx: f * (mega ? 460 : 380),
          vy: -80,
          r: mega ? 13 : 8,
          life: 2.2,
          age: 0,
          bounces: mega ? 5 : 4,
          pierce: mega ? 3 : 1,
          color: mega ? '#38bdf8' : '#f97316',
        });
      }
    } else if (this.pokemonId === 'water') {
      // Hydro Pump / Mega Blastoise triple Hydro Wave!
      const spreads = mega ? [-90, 0, 90] : [0];
      for (const vy of spreads) {
        this.projectiles.push({
          fromPlayer: true,
          pokemonId: 'water',
          mega,
          x: sx,
          y: sy,
          vx: f * (mega ? 510 : 470),
          vy,
          r: mega ? 11 : 8,
          life: 1.5,
          age: 0,
          bounces: 0,
          pierce: mega ? 4 : 2,
          color: mega ? '#22d3ee' : '#3b82f6',
        });
      }
    } else if (this.pokemonId === 'grass') {
      // Razor Leaf spinning boomerang / Mega Solar Beam + petal fan!
      const count = mega ? 3 : 1;
      for (let i = 0; i < count; i++) {
        this.projectiles.push({
          fromPlayer: true,
          pokemonId: 'grass',
          mega,
          x: sx,
          y: sy,
          vx: f * (mega ? 420 : 340),
          vy: (i - (count - 1) / 2) * 115 - 110,
          r: mega ? 12 : 9,
          life: 1.9,
          age: 0,
          bounces: 0,
          pierce: mega ? 3 : 2,
          color: mega ? '#ec4899' : '#10b981',
        });
      }
    } else if (mega) {
      if (this.megaVariant === 'Y') {
        // Mega Raichu Y: Hyper Volt Storm Y — wide orange-gold piercing lightning fan!
        for (const vy of [-85, 0, 85]) {
          this.projectiles.push({
            fromPlayer: true,
            pokemonId: 'electric',
            mega: true,
            x: sx,
            y: sy,
            vx: f * 660,
            vy,
            r: 13,
            life: 1.6,
            age: 0,
            bounces: 0,
            pierce: 4,
            color: '#fb923c',
          });
        }
      } else {
        // Mega Raichu X: Giga Volt Surge X — triple parallel crackling yellow lightning bolts!
        for (const yOff of [-14, 0, 14]) {
          this.projectiles.push({
            fromPlayer: true,
            pokemonId: 'electric',
            mega: true,
            x: sx,
            y: sy + yOff,
            vx: f * 620,
            vy: 0,
            r: 12,
            life: 1.5,
            age: 0,
            bounces: 0,
            pierce: 4,
            color: '#fef08a',
          });
        }
      }
    } else {
      // Thunderbolt — rapid piercing electric lightning bolt!
      this.projectiles.push({
        fromPlayer: true,
        pokemonId: 'electric',
        mega: false,
        x: sx,
        y: sy,
        vx: f * 580,
        vy: 0,
        r: 10,
        life: 1.4,
        age: 0,
        bounces: 0,
        pierce: 3,
        color: '#facc15',
      });
    }
  }

  private getCharmeleonBeamBounds(): {
    x: number;
    y: number;
    w: number;
    h: number;
    anchorX: number;
    anchorY: number;
    dir: 1 | -1;
  } {
    const p = this.player;
    const dir = this.charmeleonBeamFacing;
    const anchorX = dir === 1 ? p.x + p.w + 2 : p.x - 2;
    const anchorY = p.y + p.h * 0.21;
    const beamLen = 205;
    const beamH = 74;
    const x = dir === 1 ? anchorX : anchorX - beamLen;
    const y = anchorY - 24;
    return { x, y, w: beamLen, h: beamH, anchorX, anchorY, dir };
  }

  private updateCharmeleonBeamHits(): void {
    const beam = this.getCharmeleonBeamBounds();
    for (const e of this.enemies) {
      if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
      if (
        e.x + e.w > beam.x &&
        e.x < beam.x + beam.w &&
        e.y + e.h > beam.y &&
        e.y < beam.y + beam.h
      ) {
        if (e.kind === 'geodude') continue; // Rock resists non-mega fire
        this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, '#fb923c', 7, 130);
        this.defeatEnemy(e, 200);
      }
    }
    if (this.boss && this.boss.alive && !this.charmeleonBeamBossHit) {
      const b = this.boss;
      if (
        b.x + b.spec.width > beam.x &&
        b.x < beam.x + beam.w &&
        b.y + b.spec.height > beam.y &&
        b.y < beam.y + beam.h
      ) {
        this.charmeleonBeamBossHit = true;
        this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, '#fb923c', 12, 180);
        this.hitBoss(1);
      }
    }
  }

  private getMegaXClawBounds(): {
    x: number;
    y: number;
    w: number;
    h: number;
    anchorX: number;
    anchorY: number;
    dir: 1 | -1;
  } {
    const p = this.player;
    const dir = this.megaXClawFacing;
    const anchorX = dir === 1 ? p.x + p.w + 4 : p.x - 4;
    const anchorY = p.y + p.h * 0.48;
    const w = 178;
    const h = 136;
    const x = dir === 1 ? anchorX - 6 : anchorX - w + 6;
    const y = anchorY - h * 0.65;
    return { x, y, w, h, anchorX, anchorY, dir };
  }

  private updateMegaXClawHits(): void {
    const box = this.getMegaXClawBounds();
    for (const e of this.enemies) {
      if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
      if (
        e.x + e.w > box.x &&
        e.x < box.x + box.w &&
        e.y + e.h > box.y &&
        e.y < box.y + box.h
      ) {
        this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, '#34d399', 10, 170);
        this.defeatEnemy(e, 350);
      }
    }
    if (this.boss && this.boss.alive && !this.megaXClawBossHit) {
      const b = this.boss;
      if (
        b.x + b.spec.width > box.x &&
        b.x < box.x + box.w &&
        b.y + b.spec.height > box.y &&
        b.y < box.y + box.h
      ) {
        this.megaXClawBossHit = true;
        this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, '#34d399', 16, 220);
        this.hitBoss(2);
      }
    }
  }

  private getMegaYSpiritBounds(): {
    x: number;
    y: number;
    w: number;
    h: number;
    anchorX: number;
    anchorY: number;
    dir: 1 | -1;
  } {
    const p = this.player;
    const dir = this.megaYSpiritFacing;
    const anchorX = dir === 1 ? p.x + p.w * 0.55 : p.x + p.w * 0.45;
    const anchorY = p.y + p.h * 0.12;
    const w = 290;
    const h = 165;
    const x = dir === 1 ? anchorX : anchorX - w;
    const y = anchorY - 46;
    return { x, y, w, h, anchorX, anchorY, dir };
  }

  private updateMegaYSpiritHits(): void {
    const box = this.getMegaYSpiritBounds();
    const progress = Math.min(1, this.megaYSpiritAge / 0.72);
    // Hit sweeps forward as the spectral dragon lunges across!
    const reachX = box.dir === 1 ? box.x + box.w * Math.min(1, progress * 1.45) : box.x + box.w * (1 - Math.min(1, progress * 1.45));
    const minX = Math.min(box.anchorX, reachX);
    const maxX = Math.max(box.anchorX, reachX);
    for (const e of this.enemies) {
      if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
      if (
        e.x + e.w > minX &&
        e.x < maxX &&
        e.y + e.h > box.y &&
        e.y < box.y + box.h
      ) {
        this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, '#38bdf8', 10, 180);
        this.defeatEnemy(e, 350);
      }
    }
    if (this.boss && this.boss.alive && !this.megaYSpiritBossHit) {
      const b = this.boss;
      if (
        b.x + b.spec.width > minX &&
        b.x < maxX &&
        b.y + b.spec.height > box.y &&
        b.y < box.y + box.h
      ) {
        this.megaYSpiritBossHit = true;
        this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, '#38bdf8', 16, 220);
        this.hitBoss(2);
      }
    }
  }

  private updateItems(dt: number): void {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (it.emerging) {
        it.y -= 75 * dt;
        if (it.y <= it.emergeY) {
          it.y = it.emergeY;
          it.emerging = false;
        }
        continue;
      }

      it.vy = Math.min(540, it.vy + 1100 * dt);
      it.x += it.vx * dt;

      const cSide = Math.floor((it.vx > 0 ? it.x + 30 : it.x) / TILE_SIZE);
      const rMid = Math.floor((it.y + 15) / TILE_SIZE);
      if (this.solidAt(cSide, rMid)) {
        it.vx = -it.vx;
      }

      it.y += it.vy * dt;
      const rFoot = Math.floor((it.y + 30) / TILE_SIZE);
      const cMid = Math.floor((it.x + 15) / TILE_SIZE);
      if (this.solidAt(cMid, rFoot) || this.isOneWay(cMid, rFoot)) {
        it.y = rFoot * TILE_SIZE - 30;
        it.vy = it.kind === 'star' || it.kind === 'mega' ? -330 : 0;
      }

      if (it.y > WORLD_HEIGHT + 40) {
        this.items.splice(i, 1);
        continue;
      }

      // Check pickup by player
      if (
        this.player.x + this.player.w > it.x &&
        this.player.x < it.x + 30 &&
        this.player.y + this.player.h > it.y &&
        this.player.y < it.y + 30
      ) {
        this.items.splice(i, 1);
        this.collectItem(it.kind, it.pokemonId);
      }
    }
  }

  private collectItem(kind: 'power' | 'mega' | 'star' | 'oneup', itemPokemonId: PokemonId): void {
    const px = this.player.x + this.player.w / 2;
    const py = this.player.y;
    const targetId = kind === 'power' ? itemPokemonId : this.pokemonId;
    const line = POKEMON_LINES[targetId];

    if (kind === 'oneup') {
      this.lives++;
      sound.playOneUp();
      this.floatTexts.push({ x: px, y: py - 10, text: '+1 LIFE!', color: '#4ade80', life: 1.1 });
      this.emitHud(true);
      return;
    }

    if (kind === 'star') {
      this.starTimer = STAR_DURATION;
      this.addMegaCharge(25);
      sound.playMegaTransform();
      this.floatTexts.push({ x: px, y: py - 10, text: 'Rainbow Aura!', color: '#fde047', life: 1.1 });
      this.emitHud(true);
      return;
    }

    if (kind === 'mega') {
      // Strictly store the Mega Stone for USER-SELECTED activation at Final Form!
      this.addScore(1500);
      this.megaStones = Math.min(3, this.megaStones + 1);
      this.megaCharge = 100;
      sound.playPowerUpSpawn();
      this.spawnBurst(px, this.player.y + this.player.h / 2, '#38bdf8', 18, 220);
      const readyMsg =
        line.hasMega && this.evoStages[this.pokemonId] === 2
          ? 'Mega Ready! Press M'
          : 'Mega Stone Stored!';
      this.floatTexts.push({ x: px, y: py - 14, text: readyMsg, color: '#38bdf8', life: 1.5 });
      this.emitHud(true);
      return;
    }

    // Independent per-Pokémon evolution (0 -> 1 -> 2 ONLY for the matching power-up's Pokémon!)
    const prevStage = this.evoStages[targetId];
    if (prevStage < 2) {
      const nextStage = (prevStage + 1) as EvolutionStage;
      this.evoStages[targetId] = nextStage;
      if (targetId === this.pokemonId) {
        this.syncPlayerHitbox();
        this.playerMaxHp = nextStage === 2 ? 6 : 5;
        this.playerHp = Math.min(this.playerMaxHp, this.playerHp + 1);
      }
      this.addScore(1000);
      this.addMegaCharge(25);
      sound.playPokemonCry(targetId, nextStage, false);
      this.floatTexts.push({
        x: px,
        y: py - 16,
        text: `${line.forms[nextStage].name}! ${line.moveName}`,
        color: line.accentColor,
        life: 1.35,
      });
    } else {
      // Already final evolution for this Pokémon: bonus score + Mega gauge charge
      this.addScore(1000);
      this.addMegaCharge(35);
      sound.playPokemonCry(targetId, prevStage, false);
      this.floatTexts.push({
        x: px,
        y: py - 16,
        text: `${line.moveName}! +35% Mega`,
        color: line.megaColor,
        life: 1.15,
      });
    }
    this.emitHud(true);
  }

  private addMegaCharge(amount: number): void {
    if (this.isMega) {
      this.megaTimer = Math.min(MEGA_DURATION, this.megaTimer + amount * 0.06);
      return;
    }
    this.megaCharge = Math.min(100, this.megaCharge + amount);
  }

  private collectCoin(x: number, y: number): void {
    this.coinsCount++;
    if (this.coinsCount % 100 === 0) {
      this.lives++;
      sound.playOneUp();
    } else {
      sound.playCoin();
    }
    this.addScore(200);
    this.addMegaCharge(5);
    this.spawnBurst(x + 8, y + 8, '#fde047', 6, 120);
  }

  private updateCoins(dt: number): void {
    const px = this.player.x + this.player.w / 2;
    const py = this.player.y + this.player.h / 2;
    const hasMagnet = this.pokemonId === 'grass';

    for (const c of this.coins) {
      if (c.collected) continue;
      if (Math.abs(c.x - px) > 360) continue;

      const dist = Math.hypot(c.x + 11 - px, c.y + 11 - py);
      if (hasMagnet && dist < 130) {
        c.x += ((px - (c.x + 11)) / Math.max(1, dist)) * 320 * dt;
        c.y += ((py - (c.y + 11)) / Math.max(1, dist)) * 320 * dt;
      }

      if (dist < Math.max(this.player.w, this.player.h) * 0.65 + 10) {
        c.collected = true;
        this.collectCoin(c.x, c.y);
      }
    }
  }

  private updateEnemies(dt: number): void {
    const activeLeft = this.cameraX - 180;
    const activeRight = this.cameraX + this.viewW + 180;

    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.squishTimer > 0) {
        e.squishTimer -= dt;
        if (e.squishTimer <= 0) e.alive = false;
        continue;
      }
      if (e.x < activeLeft - 240 || e.x > activeRight) continue;

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        continue;
      }

      if (e.kind === 'bellsprout') {
        e.pipePhase += dt * 1.4;
        const s = Math.sin(e.pipePhase);
        if (s <= 0) {
          e.y = e.pipeBaseY + 10;
        } else {
          e.y = e.pipeBaseY - s * 46;
        }
      } else if (e.kind === 'slugma') {
        e.pipePhase += dt * 1.65;
        const jump = Math.max(0, Math.sin(e.pipePhase)) * 220;
        e.y = 13 * TILE_SIZE - jump;
      } else if (e.kind === 'voltorb') {
        e.x += e.vx * dt;
        if (e.x < this.cameraX - 120) {
          e.x = (e.spawnCol + 0.2) * TILE_SIZE;
        }
      } else if (e.kind === 'magikarp') {
        if (this.level.theme === 'castle') {
          e.pipePhase += dt * 1.65;
          const jump = Math.max(0, Math.sin(e.pipePhase)) * 220;
          e.y = 13 * TILE_SIZE - jump;
        } else {
          e.x += e.vx * dt;
          e.y += Math.sin(this.globalTime * 3 + e.id) * 28 * dt;
        }
      } else if (e.kind === 'tentacool') {
        e.pipePhase += dt * 2.2;
        e.x += Math.cos(e.pipePhase) * 24 * dt;
        e.y += Math.sin(e.pipePhase * 1.5) * 48 * dt;
      } else if (e.kind === 'zubat') {
        e.x += e.vx * dt;
        e.y += Math.sin(this.globalTime * 4 + e.id) * 70 * dt;
      } else {
        // Ground-patrolling Pokémon (Rattata, Shuckle, Shellder, Geodude, Cubone, Ferroseed)
        e.vy = Math.min(580, e.vy + 1200 * dt);
        e.x += e.vx * dt;

        // Horizontal wall turn
        const cSide = Math.floor((e.vx > 0 ? e.x + e.w : e.x) / TILE_SIZE);
        const rMid = Math.floor((e.y + e.h / 2) / TILE_SIZE);
        if (this.solidAt(cSide, rMid)) {
          e.vx = -e.vx;
        }

        // Shellder turns smartly at platform edges (like red Koopa!)
        if (e.kind === 'shellder' && !e.shellMoving) {
          const cAhead = Math.floor((e.vx > 0 ? e.x + e.w + 4 : e.x - 4) / TILE_SIZE);
          const rBelow = Math.floor((e.y + e.h + 4) / TILE_SIZE);
          if (!this.solidAt(cAhead, rBelow) && !this.isOneWay(cAhead, rBelow)) {
            e.vx = -e.vx;
          }
        }

        e.y += e.vy * dt;
        const rFoot = Math.floor((e.y + e.h) / TILE_SIZE);
        const cMid = Math.floor((e.x + e.w / 2) / TILE_SIZE);
        if (this.solidAt(cMid, rFoot) || this.isOneWay(cMid, rFoot)) {
          e.y = rFoot * TILE_SIZE - e.h;
          e.vy = 0;
        }

        // Cubone throws Bonemerang projectiles!
        if (e.kind === 'cubone') {
          e.actionTimer -= dt;
          if (e.actionTimer <= 0 && Math.abs(e.x - this.player.x) < 420) {
            e.actionTimer = 2.4;
            e.vy = -340;
            const dir = this.player.x < e.x ? -1 : 1;
            this.projectiles.push({
              fromPlayer: false,
              pokemonId: 'electric',
              mega: false,
              x: e.x + e.w / 2,
              y: e.y + 10,
              vx: dir * 210,
              vy: -220,
              r: 8,
              life: 2.2,
              age: 0,
              bounces: 0,
              pierce: 1,
              color: '#f8fafc',
            });
          }
        }

        if (e.y > WORLD_HEIGHT + 80) {
          e.alive = false;
          continue;
        }
      }

      // Sliding shell defeats other enemies!
      if (e.shellMoving) {
        for (const other of this.enemies) {
          if (other === e || !other.alive || other.squishTimer > 0) continue;
          if (
            e.x + e.w > other.x &&
            e.x < other.x + other.w &&
            e.y + e.h > other.y &&
            e.y < other.y + other.h
          ) {
            this.defeatEnemy(other, 300);
          }
        }
      }

      // Collision with Player (retracted Bellsprouts inside pipes are completely inactive & indestructible)
      if (this.isPipePlantHidden(e)) continue;
      if (
        this.player.x + this.player.w - 4 > e.x &&
        this.player.x + 4 < e.x + e.w &&
        this.player.y + this.player.h - 2 > e.y &&
        this.player.y + 4 < e.y + e.h
      ) {
        if (this.starTimer > 0 || (this.isMega && this.player.invulnTimer > 0.4)) {
          this.defeatEnemy(e, 400);
          continue;
        }

        const isStomp =
          this.player.vy > 0 &&
          this.player.y + this.player.h - e.y < Math.max(20, e.h * 0.55) &&
          e.kind !== 'bellsprout' &&
          e.kind !== 'ferroseed' &&
          e.kind !== 'slugma';

        if (isStomp) {
          this.player.vy = this.input.jumpHeld ? -480 : -360;
          if ((e.kind === 'shuckle' || e.kind === 'shellder') && !e.shelled) {
            e.shelled = true;
            e.vx = 0;
            e.shellMoving = false;
            sound.playStomp();
            this.playAttackCry();
            this.addScore(150);
          } else if (e.shelled && !e.shellMoving) {
            e.shellMoving = true;
            e.vx = this.player.x < e.x ? 340 : -340;
            sound.playStomp();
            this.playAttackCry();
          } else {
            e.squishTimer = 0.22;
            e.vx = 0;
            this.defeatEnemy(e, 200, true);
          }
        } else if (e.shelled && !e.shellMoving) {
          // Kick stationary shell!
          e.shellMoving = true;
          e.vx = this.player.x < e.x ? 340 : -340;
          sound.playStomp();
        } else {
          this.damagePlayer();
        }
      }
    }
  }

  private playAttackCry(): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastAttackCryAt < 450) return;
    this.lastAttackCryAt = now;
    sound.playPokemonCry(this.pokemonId, this.evoStage, this.isMega, this.megaVariant);
  }

  private isPipePlantHidden(e: ActiveEnemy): boolean {
    return e.kind === 'bellsprout' && e.y >= e.pipeBaseY - 6;
  }

  private defeatEnemy(e: ActiveEnemy, pts: number, keepSquish = false): void {
    if (this.isPipePlantHidden(e)) return;
    if (!keepSquish) e.alive = false;
    this.addScore(pts);
    this.addMegaCharge(10);
    sound.playStomp();
    this.playAttackCry();
    sound.playEnemyCry(e.kind);
    this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, '#facc15', 10, 180);
    this.floatTexts.push({
      x: e.x + e.w / 2,
      y: e.y - 6,
      text: `+${pts}`,
      color: '#fef08a',
      life: 0.7,
    });
  }

  private checkPipeRouteInteraction(): void {
    if (this.pipeWarpStage !== 'none' || !this.player.grounded) return;
    const routes = this.level.pipeRoutes;
    if (!routes || routes.length === 0) return;

    const px = this.player.x + this.player.w / 2;
    const pBottom = this.player.y + this.player.h;

    for (const route of routes) {
      const pipeLeft = route.entryCol * TILE_SIZE - 8;
      const pipeRight = (route.entryCol + 2) * TILE_SIZE + 8;
      const pipeTop = route.entryTopRow * TILE_SIZE;
      if (px >= pipeLeft && px <= pipeRight && Math.abs(pBottom - pipeTop) <= 14) {
        const isWorldWarp = route.targetWorld !== undefined;
        if (this.input.down || (!isWorldWarp && this.inBonusRoom && this.input.up)) {
          const pipeCenterX = (route.entryCol + 1) * TILE_SIZE;
          if (isWorldWarp) {
            this.pendingWorldWarp = {
              world: route.targetWorld!,
              stage: route.targetStage ?? 1,
            };
          } else {
            this.pendingWorldWarp = null;
            if (!this.inBonusRoom) {
              // Preserve the MAIN stage's true exit pipe so returning never lands somewhere random!
              this.savedPipeExit = { col: route.exitCol, topRow: route.exitTopRow };
            }
          }
          this.pipeWarpAnchor = { x: pipeCenterX, topY: pipeTop, col: route.entryCol };
          this.pipeWarpDuration = 0.5;
          this.pipeWarpTimer = this.pipeWarpDuration;
          this.pipeWarpStage = 'entering';
          this.player.x = pipeCenterX - this.player.w / 2;
          this.player.y = pipeTop - this.player.h;
          this.player.vx = 0;
          this.player.vy = 0;
          sound.playPipeWarp();
          this.spawnBurst(pipeCenterX, pipeTop + 4, '#22c55e', 10, 120);
        }
        return;
      }
    }
  }

  private updatePipeWarp(dt: number): void {
    this.pipeWarpTimer = Math.max(0, this.pipeWarpTimer - dt);
    const anchor = this.pipeWarpAnchor;
    const progress = 1 - this.pipeWarpTimer / Math.max(0.01, this.pipeWarpDuration);

    if (this.pipeWarpStage === 'entering') {
      if (anchor) {
        // Sink straight down inside the pipe rim from lip -> fully hidden below lip
        this.player.x = anchor.x - this.player.w / 2;
        this.player.y = anchor.topY - this.player.h + (this.player.h + 10) * progress;
      }
      // Smooth fade to black on the final 45% of pipe descent
      this.pipeFadeAlpha = Math.max(0, (progress - 0.55) / 0.45);
      if (this.pipeWarpTimer <= 0) {
        if (this.pendingWorldWarp) {
          const target = this.pendingWorldWarp;
          this.pendingWorldWarp = null;
          this.score += 1000;
          this.loadLevel(target.world, target.stage, true);
        } else if (!this.inBonusRoom) {
          this.enterBonusRoom();
        } else {
          this.exitBonusRoom();
        }
      }
    } else if (this.pipeWarpStage === 'exiting') {
      if (anchor) {
        // Rise straight up out of the pipe rim from hidden -> feet flush on lip
        this.player.x = anchor.x - this.player.w / 2;
        this.player.y = anchor.topY + 10 - (this.player.h + 10) * progress;
      }
      this.pipeFadeAlpha = Math.max(0, 1 - progress * 2.2);
      if (this.pipeWarpTimer <= 0) {
        if (anchor) {
          this.player.y = anchor.topY - this.player.h;
        }
        this.player.vy = 0;
        this.player.vx = 0;
        this.player.grounded = true;
        this.pipeWarpStage = 'none';
        this.pipeWarpAnchor = null;
        this.pipeFadeAlpha = 0;
        this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.35);
      }
    }
  }

  private enterBonusRoom(): void {
    this.savedMainLevel = this.level;
    this.savedMainCoins = this.coins;
    this.savedMainEnemies = this.enemies;
    this.savedMainPlatforms = this.platforms;
    this.savedMainItems = this.items;

    const bonus = buildBonusRoomLevel(this.world, this.stage);
    this.level = bonus;
    this.inBonusRoom = true;
    this.coins = bonus.coins.map((c) => ({
      x: c.col * TILE_SIZE + 7,
      y: c.row * TILE_SIZE + 7,
      collected: false,
    }));
    this.enemies = bonus.enemies.map((e) => {
      const baseH =
        e.kind === 'bellsprout' ? 40 : e.kind === 'cubone' ? 42 : e.kind === 'rattata' ? 30 : 34;
      const baseW = e.kind === 'magikarp' ? 38 : 34;
      const x = e.col * TILE_SIZE + (TILE_SIZE - baseW) / 2;
      const y =
        e.kind === 'bellsprout'
          ? (e.pipeTopRow ?? e.row) * TILE_SIZE + 10
          : e.row * TILE_SIZE + (TILE_SIZE - baseH);
      return {
        id: this.nextId++,
        kind: e.kind,
        x,
        y,
        w: baseW,
        h: baseH,
        vx: e.kind === 'bellsprout' || e.kind === 'slugma' || (e.kind === 'magikarp' && bonus.theme === 'castle') ? 0 : e.kind === 'voltorb' ? -190 : -58 - this.world * 3,
        vy: 0,
        alive: true,
        shelled: false,
        shellMoving: false,
        pipeBaseY: (e.pipeTopRow ?? e.row) * TILE_SIZE,
        pipePhase: Math.random() * Math.PI * 2,
        actionTimer: 1.5 + Math.random() * 1.5,
        stunTimer: 0,
        squishTimer: 0,
        spawnCol: e.col,
      };
    });
    this.platforms = bonus.platforms.map((p, idx) => ({
      baseX: p.col * TILE_SIZE,
      baseY: p.row * TILE_SIZE,
      x: p.col * TILE_SIZE,
      y: p.row * TILE_SIZE,
      dx: 0,
      dy: 0,
      w: p.widthTiles * TILE_SIZE,
      h: 18,
      axis: p.axis,
      rangePx: p.rangePx,
      speed: p.speed,
      phase: idx * 1.1,
    }));
    this.items = [];
    this.projectiles = [];
    this.player.x = bonus.spawnCol * TILE_SIZE - this.player.w / 2;
    this.player.y = bonus.spawnRow * TILE_SIZE - this.player.h;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.grounded = true;
    this.cameraX = 0;
    this.pipeWarpStage = 'none';
    this.pipeWarpAnchor = null;
    this.pipeFadeAlpha = 0.85;
    sound.startMusic(bonus.theme);
    this.emitHud(true);
  }

  private exitBonusRoom(): void {
    const saved = this.savedMainLevel;
    if (!saved) {
      this.pipeWarpStage = 'none';
      this.pipeWarpAnchor = null;
      this.pipeFadeAlpha = 0;
      this.inBonusRoom = false;
      return;
    }

    const fallbackRoute = saved.pipeRoutes && saved.pipeRoutes.length > 0 ? saved.pipeRoutes[0] : null;
    const exitTarget =
      this.savedPipeExit ??
      (fallbackRoute ? { col: fallbackRoute.exitCol, topRow: fallbackRoute.exitTopRow } : null);

    this.level = saved;
    this.coins = this.savedMainCoins;
    this.enemies = this.savedMainEnemies;
    this.platforms = this.savedMainPlatforms;
    this.items = this.savedMainItems;
    this.savedMainLevel = null;
    this.savedPipeExit = null;
    this.projectiles = [];
    this.inBonusRoom = false;

    const exitCol = exitTarget ? exitTarget.col : saved.spawnCol + 4;
    const exitTopRow = exitTarget ? exitTarget.topRow : 11;
    const pipeCenterX = (exitCol + 1) * TILE_SIZE;
    const pipeTopY = exitTopRow * TILE_SIZE;

    this.pipeWarpAnchor = { x: pipeCenterX, topY: pipeTopY, col: exitCol };
    this.player.x = pipeCenterX - this.player.w / 2;
    this.player.y = pipeTopY + 10;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.grounded = false;
    this.cameraX = Math.max(
      0,
      Math.min(Math.max(0, saved.cols * TILE_SIZE - this.viewW), pipeCenterX - this.viewW * 0.35)
    );
    this.pipeWarpDuration = 0.5;
    this.pipeWarpTimer = this.pipeWarpDuration;
    this.pipeWarpStage = 'exiting';
    this.pipeFadeAlpha = 0.85;
    sound.startMusic(saved.theme);
    sound.playPipeWarp();
    this.emitHud(true);
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b || !b.alive) return;
    if (b.flashTimer > 0) b.flashTimer = Math.max(0, b.flashTimer - dt);

    // Activate Boss Battle Arena once player approaches
    const arenaDist = Math.abs(this.player.x - b.x);
    if (arenaDist > this.viewW * 0.95 && !this.inBossArena) return;

    if (!this.inBossArena) {
      this.inBossArena = true;
      this.playerMaxHp = this.evoStage === 2 ? 6 : this.evoStage === 1 ? 5 : 4;
      this.playerHp = this.playerMaxHp;
      this.shakeTimer = 0.35;
      this.shakePower = 8;
      sound.playBattleStart();
      sound.playBossCry(b.spec.id);
      this.floatTexts.push({
        x: b.x + b.spec.width / 2,
        y: b.y - 18,
        text: `VS ${b.spec.name}!`,
        color: '#fda4af',
        life: 1.8,
      });
      this.emitHud(true);
    }

    const phaseSpeedMult = b.phase === 2 ? 1.38 : 1.0;
    const minX = ((this.level.bridgeStartCol ?? 0) + 1) * TILE_SIZE;
    const maxX = ((this.level.bridgeEndCol ?? this.level.cols - 4) - 1) * TILE_SIZE;
    const floorY = (this.level.bridgeRow ?? 10) * TILE_SIZE - b.spec.height;

    b.facing = this.player.x < b.x ? -1 : 1;
    if (b.dashTimer > 0) {
      b.dashTimer = Math.max(0, b.dashTimer - dt);
      b.x += b.dashVx * dt;
      if (b.dashVy !== 0) {
        b.y = Math.max(48, Math.min(floorY, b.y + b.dashVy * dt));
      }
      if (Math.random() < 0.65) {
        this.spawnBurst(
          b.x + b.spec.width * 0.5,
          b.y + b.spec.height * 0.5,
          b.spec.id === 'articuno' ? '#7dd3fc' : b.spec.id === 'raikou' ? '#fde047' : b.spec.accentColor,
          1,
          90
        );
      }
    } else {
      b.x += b.vx * phaseSpeedMult * dt;
    }
    if (b.x < minX) {
      b.x = minX;
      b.vx = Math.abs(b.spec.speed);
      if (b.dashTimer > 0) b.dashVx = Math.abs(b.dashVx) * 0.4;
    } else if (b.x > maxX) {
      b.x = maxX;
      b.vx = -Math.abs(b.spec.speed);
      if (b.dashTimer > 0) b.dashVx = -Math.abs(b.dashVx) * 0.4;
    }

    b.jumpTimer -= dt;
    if (b.dashTimer <= 0 && b.jumpTimer <= 0 && b.y >= floorY - 2) {
      b.vy = -b.spec.jumpForce;
      b.jumpTimer = 2.0 + Math.random() * 1.4;
    }

    if (b.dashTimer <= 0 || b.dashVy === 0) {
      b.vy = Math.min(620, b.vy + 1080 * dt);
      b.y += b.vy * dt;
    }
    if (b.y >= floorY) {
      b.y = floorY;
      b.vy = 0;
    }

    // Telegraphed signature boss attacks with Phase 2 Mega / Phase 3 Complete upgrades
    const hasPhase3 = Boolean(b.spec.phase3MoveName);
    const moveTier =
      hasPhase3 && b.phase >= 3
        ? 3
        : Boolean(b.spec.phase2MoveName) && b.phase >= 2 && b.attackCount % 3 !== 2
        ? 2
        : 1;
    const useAltMove = moveTier >= 2;
    const nextMoveName =
      moveTier === 3
        ? b.spec.phase3MoveName!
        : moveTier === 2
        ? b.spec.phase2MoveName!
        : b.phase === 2 && !b.spec.phase2MoveName
        ? `${b.spec.projectileName} MAX`
        : b.spec.projectileName;

    b.attackTimer -= dt;
    if (b.telegraphTimer > 0) {
      b.telegraphTimer = Math.max(0, b.telegraphTimer - dt);
    }
    if (b.attackTimer <= 0.65 && b.attackTimer > 0 && b.telegraphTimer <= 0) {
      b.telegraphTimer = 0.65;
      b.activeMoveName = nextMoveName;
      this.emitHud(true);
    }

    if (b.attackTimer <= 0) {
      b.attackCount++;
      b.attackTimer = b.spec.attackCooldown * (b.phase >= 3 ? 0.68 : b.phase === 2 ? 0.78 : 1.0);
      const bridgeFloorY = (this.level.bridgeRow ?? 10) * TILE_SIZE;
      const mouthX = b.x + (b.facing === -1 ? -8 : b.spec.width + 8);
      const mouthY = b.y + b.spec.height * 0.44;
      const dir = b.facing;
      let playedCustom = false;

      if (b.spec.id === 'hooh') {
        if (useAltMove) {
          // Ho-Oh — Flare Blitz blazing flame dive dash!
          sound.playBossAttack('hooh_flare_blitz', true);
          b.dashTimer = 0.48;
          b.dashVx = dir * 365;
          b.dashVy = this.player.y < b.y ? -70 : 95;
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'fire', mega: true, bossFx: 'flare_blitz',
            x: mouthX, y: mouthY,
            vx: dir * 375, vy: 0, r: 24, life: 1.4, age: 0, bounces: 0, pierce: 1, color: '#fb923c',
          });
          playedCustom = true;
        } else {
          // Ho-Oh — Shadow Ball dark purple sphere!
          sound.playBossAttack('hooh_shadow_ball', false);
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'fire', mega: false, bossFx: 'shadow_ball',
            x: mouthX, y: mouthY - 4,
            vx: dir * 285, vy: 0, r: 20, life: 3.0, age: 0, bounces: 0, pierce: 1, color: '#9333ea',
          });
          playedCustom = true;
        }
      } else if (b.spec.id === 'zygarde') {
        if (b.phase >= 3) {
          // Zygarde 100% — Tri Attack triple elemental beam fan!
          sound.playBossAttack('zygarde100_tri_attack', true);
          const beams: Array<{ fx: 'tri_attack_red' | 'tri_attack_yellow' | 'tri_attack_blue'; vy: number; color: string }> = [
            { fx: 'tri_attack_red', vy: -64, color: '#ef4444' },
            { fx: 'tri_attack_yellow', vy: 0, color: '#facc15' },
            { fx: 'tri_attack_blue', vy: 64, color: '#38bdf8' },
          ];
          for (const bm of beams) {
            this.projectiles.push({
              fromPlayer: false, pokemonId: 'fire', mega: true, bossFx: bm.fx,
              x: mouthX, y: mouthY,
              vx: dir * 380, vy: bm.vy, r: 16, life: 2.2, age: 0, bounces: 0, pierce: 2, color: bm.color,
            });
          }
          playedCustom = true;
        } else if (b.phase === 2) {
          // Zygarde 50% — Extreme Speed sonic dash!
          sound.playBossAttack('zygarde50_extreme_speed', true);
          b.dashTimer = 0.42; b.dashVx = dir * 430; b.dashVy = 0;
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'grass', mega: true, bossFx: 'extreme_speed',
            x: mouthX, y: mouthY + 2,
            vx: dir * 450, vy: 0, r: 22, life: 1.0, age: 0, bounces: 0, pierce: 1, color: '#84cc16',
          });
          playedCustom = true;
        } else {
          // Zygarde 10% — Swift golden star volley!
          sound.playBossAttack('zygarde10_swift', false);
          for (const vy of [-38, 0, 38]) {
            this.projectiles.push({
              fromPlayer: false, pokemonId: 'grass', mega: false, bossFx: 'swift',
              x: mouthX, y: mouthY - 4,
              vx: dir * 310, vy, r: 16, life: 2.6, age: 0, bounces: 0, pierce: 1, color: '#fde047',
            });
          }
          playedCustom = true;
        }
      } else if (b.spec.id === 'arceus') {
        if (useAltMove) {
          // Arceus — Rock Tomb falling boulders covering the arena floor!
          sound.playBossAttack('arceus_rock_tomb', true);
          for (let i = -1; i <= 1; i++) {
            const tx = Math.max(minX + 16, Math.min(maxX + 24, this.player.x + i * 96));
            this.projectiles.push({
              fromPlayer: false, pokemonId: 'water', mega: true, bossFx: 'rock_tomb',
              x: tx, y: Math.max(42, bridgeFloorY - 320 - Math.abs(i) * 40),
              vx: 0, vy: 360 + Math.abs(i) * 20, r: 24, life: 2.2, age: 0, bounces: 0, pierce: 1, color: '#a8a29e',
            });
          }
          playedCustom = true;
        } else {
          // Arceus — Acid Spray bubbling violet poison stream!
          sound.playBossAttack('arceus_acid_spray', false);
          for (let i = 0; i < 3; i++) {
            this.projectiles.push({
              fromPlayer: false, pokemonId: 'water', mega: false, bossFx: 'acid_spray',
              x: mouthX - dir * i * 20, y: mouthY - 6,
              vx: dir * 315, vy: 0, r: 16, life: 2.8, age: -i * 0.08, bounces: 0, pierce: 1, color: '#a855f7',
            });
          }
          playedCustom = true;
        }
      } else if (b.spec.id === 'gyarados') {
        if (useAltMove) {
          // Mega Gyarados — Hurricane vortex!
          sound.playBossAttack('megagyarados_hurricane', true);
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'water', mega: true, bossFx: 'hurricane',
            x: mouthX, y: bridgeFloorY - 46,
            vx: dir * 245, vy: 0, r: 30, life: 2.8, age: 0, bounces: 0, pierce: 2, color: '#bae6fd',
          });
          playedCustom = true;
        } else {
          // Gyarados — Crunch lunging dark-fang jaws!
          sound.playBossAttack('gyarados_crunch', false);
          b.dashTimer = 0.28; b.dashVx = dir * 220; b.dashVy = 0;
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'water', mega: false, bossFx: 'crunch',
            x: mouthX, y: mouthY + 4,
            vx: dir * 290, vy: 0, r: 22, life: 1.5, age: 0, bounces: 0, pierce: 1, color: '#a855f7',
          });
          playedCustom = true;
        }
      } else if (b.spec.id === 'raikou') {
        if (useAltMove) {
          // Raikou — Thunder Fang electric bite dash!
          sound.playBossAttack('raikou_thunder_fang', true);
          b.dashTimer = 0.36; b.dashVx = dir * 320; b.dashVy = 0;
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'electric', mega: true, bossFx: 'thunder_fang',
            x: mouthX, y: mouthY,
            vx: dir * 340, vy: 0, r: 22, life: 1.1, age: 0, bounces: 0, pierce: 1, color: '#38bdf8',
          });
          playedCustom = true;
        } else {
          // Raikou — Zap Cannon electric orb!
          sound.playBossAttack('raikou_zap_cannon', false);
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'electric', mega: false, bossFx: 'zap_cannon',
            x: mouthX, y: mouthY - 4,
            vx: dir * 270, vy: 0, r: 20, life: 3.0, age: 0, bounces: 0, pierce: 1, color: '#facc15',
          });
          playedCustom = true;
        }
      } else if (b.spec.id === 'articuno') {
        if (useAltMove) {
          // Articuno — Brave Bird sky-blue dive swoop!
          sound.playBossAttack('articuno_brave_bird', true);
          b.dashTimer = 0.52;
          b.dashVx = dir * 380;
          b.dashVy = this.player.y < b.y ? -90 : 120;
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'water', mega: true, bossFx: 'brave_bird',
            x: mouthX, y: mouthY,
            vx: dir * 395, vy: 0, r: 24, life: 1.35, age: 0, bounces: 0, pierce: 1, color: '#38bdf8',
          });
          playedCustom = true;
        } else {
          // Articuno — Gust triple wind-ring fan!
          sound.playBossAttack('articuno_gust', false);
          for (const vy of [-52, 0, 52]) {
            this.projectiles.push({
              fromPlayer: false, pokemonId: 'water', mega: false, bossFx: 'gust',
              x: mouthX, y: mouthY,
              vx: dir * 265, vy, r: 17, life: 2.6, age: 0, bounces: 0, pierce: 1, color: '#e0f2fe',
            });
          }
          playedCustom = true;
        }
      } else if (b.spec.id === 'dragonite') {
        if (useAltMove) {
          // Mega Dragonite — Draco Meteor diagonal meteor shower!
          sound.playBossAttack('megadragonite_draco_meteor', true);
          const baseStartX = this.player.x - 110;
          for (let i = 0; i < 4; i++) {
            this.projectiles.push({
              fromPlayer: false, pokemonId: 'fire', mega: true, bossFx: 'draco_meteor',
              x: baseStartX + i * 92 + dir * -60,
              y: Math.max(40, bridgeFloorY - 340 - i * 48),
              vx: dir * 115,
              vy: 330 + (i % 2) * 35,
              r: 18,
              life: 2.5,
              age: 0,
              bounces: 0,
              pierce: 1,
              color: '#fb923c',
            });
          }
          playedCustom = true;
        } else {
          // Dragonite — Brick Break lunging amber chop wave!
          sound.playBossAttack('dragonite_brick_break', false);
          b.dashTimer = 0.28; b.dashVx = dir * 240; b.dashVy = 0;
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'fire', mega: false, bossFx: 'brick_break',
            x: mouthX, y: bridgeFloorY - 26,
            vx: dir * 320, vy: 0, r: 22, life: 2.1, age: 0, bounces: 0, pierce: 1, color: '#f59e0b',
          });
          playedCustom = true;
        }
      } else if (b.spec.id === 'mewtwo') {
        if (useAltMove) {
          // Mega Mewtwo X — Stone Edge erupting jagged crystal spires!
          sound.playBossAttack('megamewtwox_stone_edge', true);
          for (let i = 0; i < 4; i++) {
            this.projectiles.push({
              fromPlayer: false, pokemonId: 'water', mega: true, bossFx: 'stone_edge',
              x: Math.max(minX, Math.min(maxX + 40, b.x + b.spec.width / 2 + dir * (68 + i * 74))),
              y: bridgeFloorY - 30,
              vx: 0, vy: 0, r: 20, life: 1.05 + i * 0.14, age: -i * 0.11, bounces: 0, pierce: 1, color: '#a5f3fc',
            });
          }
          playedCustom = true;
        } else {
          // Mewtwo — Energy Ball emerald psychic sphere!
          sound.playBossAttack('mewtwo_energy_ball', false);
          this.projectiles.push({
            fromPlayer: false, pokemonId: 'grass', mega: false, bossFx: 'energy_ball',
            x: mouthX, y: mouthY - 6,
            vx: dir * 310, vy: 0, r: 20, life: 3.1, age: 0, bounces: 0, pierce: 1, color: '#4ade80',
          });
          playedCustom = true;
        }
      }

      if (!playedCustom) {
        const shots = b.phase === 2 ? (b.spec.world >= 5 ? 3 : 2) : b.spec.world >= 7 ? 2 : 1;
        for (let i = 0; i < shots; i++) {
          const spread = shots === 1 ? 0 : (i - (shots - 1) / 2) * 78;
          this.projectiles.push({
            fromPlayer: false,
            pokemonId: 'fire',
            mega: b.phase === 2,
            x: mouthX,
            y: mouthY,
            vx: dir * ((b.phase === 2 ? 290 : 250) + b.spec.world * 16),
            vy: spread,
            r: b.phase === 2 ? 13 : 11,
            life: 3.2,
            age: 0,
            bounces: 0,
            pierce: 1,
            color: b.phase === 2 ? '#f43f5e' : b.spec.accentColor,
          });
        }
        sound.playAttack('fire', b.phase === 2);
      }
      b.telegraphTimer = 0;
    } else if (b.attackTimer > 0.7 && b.attackTimer < b.spec.attackCooldown * 0.65 && b.activeMoveName) {
      b.activeMoveName = null;
    }

    // Collision with player (stomping boss deals damage safely if jumping on top!)
    if (
      this.player.x + this.player.w - 6 > b.x &&
      this.player.x + 6 < b.x + b.spec.width &&
      this.player.y + this.player.h - 4 > b.y &&
      this.player.y + 6 < b.y + b.spec.height
    ) {
      const isStomp = this.player.vy > 0 && this.player.y + this.player.h - b.y < 28;
      if (isStomp || this.starTimer > 0) {
        this.player.vy = -510;
        this.hitBoss(this.isMega ? 2 : 1);
      } else {
        this.damagePlayer();
      }
    }
  }

  private hitBoss(dmg: number): void {
    const b = this.boss;
    if (!b || !b.alive || b.flashTimer > 0.14) return;

    const mult = getTypeMultiplier(this.pokemonId, b.spec.id);
    const effDmg = Math.max(1, Math.round(dmg * mult));
    b.hp = Math.max(0, b.hp - effDmg);
    b.flashTimer = 0.32;
    this.shakeTimer = 0.16;
    this.shakePower = mult >= 1.4 ? 9 : 6;
    this.playAttackCry();

    if (mult >= 1.4) {
      sound.playSuperEffective();
      this.floatTexts.push({
        x: b.x + b.spec.width / 2,
        y: b.y - 12,
        text: `SUPER EFFECTIVE! -${effDmg}`,
        color: '#fde047',
        life: 1.15,
      });
    } else {
      sound.playBossHit();
      this.floatTexts.push({
        x: b.x + b.spec.width / 2,
        y: b.y - 10,
        text: mult < 0.95 ? `Resisted -${effDmg}` : `-${effDmg}`,
        color: mult < 0.95 ? '#cbd5e1' : '#ffffff',
        life: 0.85,
      });
    }

    this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, b.spec.accentColor, 16, 250);

    // Multi-phase evolution transitions: Zygarde (10% -> 50% -> 100%) and Mega/Enrage bosses (<= 50% HP)
    if (b.spec.phase3Name && b.hp > 0) {
      if (b.phase === 1 && b.hp <= Math.ceil((b.spec.maxHp * 2) / 3)) {
        b.phase = 2;
        b.attackTimer = 0.5;
        b.attackCount = 0;
        this.shakeTimer = 0.4;
        this.shakePower = 10;
        this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, '#84cc16', 32, 320);
        sound.playBossCry(b.spec.id);
        this.floatTexts.push({
          x: b.x + b.spec.width / 2,
          y: b.y - 36,
          text: `${b.spec.phase2Name ?? b.spec.name}!`,
          color: '#bef264',
          life: 1.5,
        });
      } else if (b.phase === 2 && b.hp <= Math.ceil(b.spec.maxHp / 3)) {
        b.phase = 3;
        b.attackTimer = 0.55;
        b.attackCount = 0;
        this.shakeTimer = 0.5;
        this.shakePower = 12;
        this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, '#22c55e', 42, 380);
        sound.playBossCry(b.spec.id);
        this.floatTexts.push({
          x: b.x + b.spec.width / 2,
          y: b.y - 38,
          text: `${b.spec.phase3Name}!`,
          color: '#fde047',
          life: 1.7,
        });
      }
    } else if (b.hp > 0 && b.phase === 1 && b.hp <= b.spec.maxHp / 2) {
      b.phase = 2;
      b.attackTimer = 0.55;
      b.attackCount = 0;
      this.shakeTimer = 0.45;
      this.shakePower = 11;
      const evoLabel = b.spec.megaName ? `${b.spec.megaName}!` : `${b.spec.name} Enraged!`;
      this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, b.spec.megaName ? '#fde047' : '#f43f5e', 34, 340);
      sound.playBossCry(b.spec.id);
      this.floatTexts.push({
        x: b.x + b.spec.width / 2,
        y: b.y - 36,
        text: evoLabel,
        color: b.spec.megaName ? '#fef08a' : '#fda4af',
        life: 1.6,
      });
    }

    if (b.hp <= 0) {
      b.alive = false;
      b.activeMoveName = null;
      this.bossDefeated = true;
      this.addScore(5000 + this.world * 1000);
      sound.playBossDefeat();
      this.shakeTimer = 0.55;
      this.shakePower = 12;
      this.spawnBurst(b.x + b.spec.width / 2, b.y + b.spec.height / 2, '#fde047', 44, 400);
      this.floatTexts.push({
        x: b.x + b.spec.width / 2,
        y: b.y - 18,
        text: `${b.spec.name} Fainted!`,
        color: '#fef08a',
        life: 1.8,
      });
      this.triggerAxeSwitch();
    }
    this.emitHud(true);
  }

  private triggerAxeSwitch(): void {
    if (this.axeTriggered) return;
    this.axeTriggered = true;
    this.bridgeCollapseTimer = 0;
    this.bridgeCollapseIdx = 0;
    sound.playBossDefeat();
    if (this.boss && this.boss.alive) {
      this.boss.dropping = true;
    }
    this.emitHud(true);
  }

  private updateBossCollapse(dt: number): void {
    this.bridgeCollapseTimer += dt;
    const start = this.level.bridgeStartCol ?? 0;
    const end = this.level.bridgeEndCol ?? 0;
    const row = this.level.bridgeRow ?? 10;

    if (this.bridgeCollapseTimer >= 0.055 && start + this.bridgeCollapseIdx <= end) {
      this.bridgeCollapseTimer = 0;
      const col = end - this.bridgeCollapseIdx;
      this.level.grid[row][col] = { type: 'empty' };
      this.spawnBurst(col * TILE_SIZE + 22, row * TILE_SIZE + 12, '#f97316', 6, 150);
      this.bridgeCollapseIdx++;
    }

    if (this.boss && this.boss.alive && this.boss.dropping) {
      this.boss.vy += 900 * dt;
      this.boss.y += this.boss.vy * dt;
      if (this.boss.y > WORLD_HEIGHT + 90) {
        this.boss.alive = false;
        this.addScore(5000);
      }
    }

    if (start + this.bridgeCollapseIdx > end) {
      this.walkToGoalTimer += dt;
      this.player.vx = 140;
      this.player.x += this.player.vx * dt;
      if (this.walkToGoalTimer > 1.35) {
        this.completeStage();
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.age += dt;
      if (pr.age < 0) continue; // Staggered erupting attacks (e.g. Stone Edge) wait to emerge
      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.fromPlayer) {
        if (pr.charmanderEmber || pr.customSheet === 'pichu') {
          // Straight-line glowing shot matching the uploaded attack video
          pr.vy = Math.sin(pr.age * 16) * 14;
        } else if (pr.customSheet === 'blastoise') {
          // Straight heavy spinning Skull Bash shell
          pr.vy = 0;
        } else if (pr.customSheet === 'ashgreninja') {
          // High-speed Water Shuriken fan holds its trajectory!
        } else if (pr.pokemonId === 'fire') {
          pr.vy += 920 * dt;
        } else if (pr.pokemonId === 'grass') {
          pr.vy += 420 * dt; // arcing Razor Leaf boomerang
        } else if (pr.pokemonId === 'electric') {
          pr.vy = Math.sin(pr.age * 45) * 140; // crackling Thunderbolt wave!
        }
      } else if (pr.bossFx === 'gust') {
        pr.vy += Math.sin(pr.age * 12) * 30 * dt;
      } else if (!pr.bossFx && pr.color === '#f8fafc') {
        // Cubone Bonemerang arc
        pr.vy += 580 * dt;
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      // Ground-gliding boss attacks (Stone Edge, Crunch, Brick Break, Hurricane) never die on bridge edge
      const ignoreFloor =
        pr.bossFx === 'stone_edge' ||
        pr.bossFx === 'hurricane' ||
        pr.bossFx === 'brick_break' ||
        pr.bossFx === 'extreme_speed';

      // Tile collision
      const c = Math.floor(pr.x / TILE_SIZE);
      const r = Math.floor(pr.y / TILE_SIZE);
      if (!ignoreFloor && this.solidAt(c, r)) {
        if (pr.bossFx === 'draco_meteor') {
          this.spawnBurst(pr.x, r * TILE_SIZE - 4, '#fb923c', 12, 180);
          this.projectiles.splice(i, 1);
          continue;
        } else if (pr.bossFx === 'rock_tomb') {
          // Boulders crash flush on top of the bridge floor and shatter briefly
          pr.y = r * TILE_SIZE - 22;
          pr.vy = 0;
          pr.life = Math.min(pr.life, 0.45);
          this.spawnBurst(pr.x, r * TILE_SIZE - 4, '#a8a29e', 8, 130);
        } else if (pr.fromPlayer && pr.customSheet === 'blastoise' && pr.bounces > 0) {
          pr.vx = -pr.vx;
          pr.x += Math.sign(pr.vx) * 10;
          pr.bounces--;
          this.spawnBurst(pr.x, pr.y, '#93c5fd', 5, 120);
        } else if (pr.fromPlayer && pr.pokemonId === 'fire' && !pr.charmanderEmber && pr.bounces > 0) {
          pr.y = r * TILE_SIZE - pr.r;
          pr.vy = -310;
          pr.bounces--;
        } else if (pr.charmanderEmber) {
          this.charmanderImpacts.push({ x: pr.x, y: pr.y, age: 0, duration: 0.42, size: 78 });
          this.projectiles.splice(i, 1);
          continue;
        } else {
          this.spawnBurst(pr.x, pr.y, pr.color, 5, 110);
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      if (pr.fromPlayer) {
        // Collect nearby coins with Razor Leaf!
        if (pr.pokemonId === 'grass') {
          for (const coin of this.coins) {
            if (!coin.collected && Math.hypot(coin.x + 11 - pr.x, coin.y + 11 - pr.y) < 30) {
              coin.collected = true;
              this.collectCoin(coin.x, coin.y);
            }
          }
        }

        // Hit Enemies
        let consumed = false;
        for (const e of this.enemies) {
          if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
          if (
            pr.x + pr.r > e.x &&
            pr.x - pr.r < e.x + e.w &&
            pr.y + pr.r > e.y &&
            pr.y - pr.r < e.y + e.h
          ) {
            // Geodude resists non-mega standard fireballs (authentic rock typing!)
            if (e.kind === 'geodude' && pr.pokemonId === 'fire' && !pr.mega) {
              sound.playBump();
              consumed = true;
              break;
            }
            if (pr.pokemonId === 'grass' && pr.mega && e.kind !== 'voltorb') {
              e.stunTimer = 2.0; // Sleep Powder stun!
            }
            if (pr.charmanderEmber) {
              this.charmanderImpacts.push({
                x: e.x + e.w * 0.5,
                y: e.y + e.h * 0.42,
                age: 0,
                duration: 0.46,
                size: 112,
              });
            }
            this.defeatEnemy(e, pr.mega ? 350 : 200);
            pr.pierce--;
            if (pr.pierce <= 0) {
              consumed = true;
              break;
            }
          }
        }
        if (consumed) {
          this.projectiles.splice(i, 1);
          continue;
        }

        // Hit Boss
        if (this.boss && this.boss.alive) {
          const b = this.boss;
          if (
            pr.x + pr.r > b.x &&
            pr.x - pr.r < b.x + b.spec.width &&
            pr.y + pr.r > b.y &&
            pr.y - pr.r < b.y + b.spec.height
          ) {
            if (pr.charmanderEmber) {
              this.charmanderImpacts.push({
                x: pr.x,
                y: pr.y,
                age: 0,
                duration: 0.48,
                size: 128,
              });
            }
            this.hitBoss(pr.mega ? 2 : 1);
            this.projectiles.splice(i, 1);
          }
        }
      } else {
        // Enemy / Boss projectile hits player
        if (
          pr.x + pr.r > this.player.x + 4 &&
          pr.x - pr.r < this.player.x + this.player.w - 4 &&
          pr.y + pr.r > this.player.y + 4 &&
          pr.y - pr.r < this.player.y + this.player.h - 4
        ) {
          this.projectiles.splice(i, 1);
          if (this.starTimer <= 0) this.damagePlayer();
        }
      }
    }
  }

  private updateFireBarCollision(): void {
    if (this.starTimer > 0 || this.player.invulnTimer > 0) return;
    const px = this.player.x + this.player.w / 2;
    const py = this.player.y + this.player.h / 2;

    for (const fb of this.level.fireBars) {
      const originX = fb.col * TILE_SIZE + TILE_SIZE / 2;
      const originY = fb.row * TILE_SIZE + TILE_SIZE / 2;
      const angle = this.globalTime * fb.speed + (fb.phase ?? 0);
      for (let i = 1; i <= fb.length; i++) {
        const ox = originX + Math.cos(angle) * (i * 22);
        const oy = originY + Math.sin(angle) * (i * 22);
        if (Math.hypot(ox - px, oy - py) < 20) {
          this.damagePlayer();
          return;
        }
      }
    }
  }

  private damagePlayer(): void {
    if (this.player.invulnTimer > 0 || this.starTimer > 0) return;

    // Inside a Pokémon Boss Battle Arena, damage drains real Player HP pips so both Pokémon battle cleanly!
    if (this.inBossArena && this.boss && this.boss.alive) {
      this.playerHp = Math.max(0, this.playerHp - 1);
      if (this.isMega) {
        this.megaTimer = Math.max(0, this.megaTimer - 2.5);
        if (this.megaTimer <= 0) {
          this.isMega = false;
          this.syncPlayerHitbox();
        }
      }
      this.player.invulnTimer = 1.25;
      sound.playHurt();
      this.shakeTimer = 0.22;
      this.shakePower = 7;
      this.spawnBurst(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, '#f43f5e', 14, 200);
      if (this.playerHp <= 0) {
        this.killPlayer();
        return;
      }
      this.emitHud(true);
      return;
    }

    if (this.isMega) {
      // Mega armor reduces timer instead of killing!
      this.megaTimer -= 4.0;
      this.player.invulnTimer = 1.1;
      sound.playHurt();
      this.shakeTimer = 0.2;
      this.shakePower = 6;
      if (this.megaTimer <= 0) {
        this.isMega = false;
        this.megaTimer = 0;
        this.syncPlayerHitbox();
      }
      this.emitHud(true);
      return;
    }

    if (this.evoStage > 0) {
      this.evoStage = (this.evoStage - 1) as EvolutionStage;
      this.syncPlayerHitbox();
      this.player.invulnTimer = 1.6;
      sound.playHurt();
      this.shakeTimer = 0.25;
      this.shakePower = 7;
      this.emitHud(true);
      return;
    }

    this.killPlayer();
  }

  private killPlayer(): void {
    this.lives = Math.max(0, this.lives - 1);
    this.isMega = false;
    this.megaTimer = 0;
    this.evoStage = 0;
    sound.playHurt();
    sound.stopMusic();

    if (this.lives <= 0) {
      this.evoStages = { fire: 0, water: 0, grass: 0, electric: 0, greninja: 0 };
      this.megaTimers = { fire: 0, water: 0, grass: 0, electric: 0, greninja: 0 };
      this.mode = 'GAME_OVER';
      this.persistSave();
      sound.playGameOver();
    } else {
      this.loadLevel(this.world, this.stage, true);
    }
    this.emitHud(true);
  }

  private startFlagSequence(flagX: number): void {
    this.flagSliding = true;
    this.flagDropY = 0;
    this.walkToGoalTimer = 0;
    this.player.x = flagX - this.player.w / 2;
    this.player.y = Math.max(3.2 * TILE_SIZE, this.player.y);
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.grounded = false;
    this.stageBonus = Math.round(this.timeLeft) * 20;
    this.addScore(this.stageBonus + 1000);
    sound.stopMusic();
    sound.playStageClear();
  }

  private updateFlagSequence(dt: number): void {
    const flagCol = this.level.flagCol ?? 0;
    const flagX = flagCol * TILE_SIZE + TILE_SIZE / 2;
    const pedestalY = 12 * TILE_SIZE - this.player.h;
    const groundY = 13 * TILE_SIZE - this.player.h;
    const doorCenterX = flagX + 180;
    const doorTargetX = doorCenterX - this.player.w * 0.5;

    // Phase 1: Slide down the flagpole onto the pedestal base
    if (this.walkToGoalTimer === 0 && (this.player.y < pedestalY || this.flagDropY < 340)) {
      this.player.y = Math.min(pedestalY, this.player.y + 280 * dt);
      this.flagDropY = Math.min(340, this.flagDropY + 280 * dt);
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.grounded = false;
      return;
    }

    // Phase 2: Step off the pedestal, land on the real floor (row 13), and walk into the Pokémon Center door
    this.walkToGoalTimer += dt;
    this.player.facing = 1;
    if (this.player.x < doorTargetX) {
      this.player.vx = 120;
      this.player.x = Math.min(doorTargetX, this.player.x + 120 * dt);

      const stillOnPedestal = this.player.x < (flagCol + 1) * TILE_SIZE - 4;
      if (stillOnPedestal) {
        this.player.y = pedestalY;
        this.player.vy = 0;
        this.player.grounded = true;
      } else if (this.player.y < groundY) {
        this.player.vy = Math.min(620, this.player.vy + 1650 * dt);
        this.player.y = Math.min(groundY, this.player.y + this.player.vy * dt);
        this.player.grounded = this.player.y >= groundY;
        if (this.player.grounded) this.player.vy = 0;
      } else {
        this.player.y = groundY;
        this.player.vy = 0;
        this.player.grounded = true;
      }
      return;
    }

    // Pause briefly inside the doorway before showing stage clear
    this.player.vx = 0;
    this.player.y = groundY;
    this.player.grounded = true;
    if (this.walkToGoalTimer > 1.75) {
      this.completeStage();
    }
  }

  private completeStage(): void {
    this.flagSliding = false;
    this.axeTriggered = false;
    this.clearedLevels.add(this.level.id);
    this.persistSave();
    sound.stopMusic();

    if (this.world === 8 && this.stage === 4) {
      this.mode = 'VICTORY';
    } else {
      this.mode = 'STAGE_CLEAR';
    }
    this.emitHud(true);
  }

  private addScore(pts: number): void {
    this.score += pts;
    if (this.score > this.highScore) this.highScore = this.score;
  }

  private spawnBurst(x: number, y: number, color: string, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.7);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 3 + Math.random() * 4,
        color,
        gravity: 480,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
    for (let i = this.charmanderImpacts.length - 1; i >= 0; i--) {
      const fx = this.charmanderImpacts[i];
      fx.age += dt;
      if (fx.age >= fx.duration) {
        this.charmanderImpacts.splice(i, 1);
      }
    }
    for (let i = this.charizardVortices.length - 1; i >= 0; i--) {
      const v = this.charizardVortices[i];
      v.age += dt;
      // Sweep enemies trapped inside the Fire Spin vortex
      for (const e of this.enemies) {
        if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
        const ex = e.x + e.w * 0.5;
        const ey = e.y + e.h * 0.5;
        if (Math.abs(ex - v.x) < 78 && Math.abs(ey - v.y) < 58) {
          if (e.kind === 'geodude') continue;
          this.spawnBurst(ex, ey, '#f97316', 8, 150);
          this.defeatEnemy(e, 250);
        }
      }
      if (!v.bossHit && this.boss && this.boss.alive) {
        const bx = this.boss.x + this.boss.spec.width * 0.5;
        const by = this.boss.y + this.boss.spec.height * 0.5;
        if (Math.abs(bx - v.x) < 92 && Math.abs(by - v.y) < 76) {
          v.bossHit = true;
          this.spawnBurst(bx, by, '#fb923c', 14, 200);
          this.hitBoss(1);
        }
      }
      if (v.age >= v.duration) {
        this.charizardVortices.splice(i, 1);
      }
    }
    const pl = this.player;
    for (let i = this.customAttacks.length - 1; i >= 0; i--) {
      const fx = this.customAttacks[i];
      fx.age += dt;
      if (fx.mode === 'anchor') {
        fx.x = pl.x + (fx.dir === 1 ? pl.w - 4 : 4);
        fx.y = pl.y + (fx.key === 'greninja' ? pl.h * 0.28 : pl.h * 0.46);
      } else if (fx.mode === 'aura') {
        fx.x = pl.x + pl.w * 0.5;
        fx.y = pl.y + pl.h * 0.5;
      }

      let x1 = 0;
      let x2 = 0;
      let y1 = 0;
      let y2 = 0;
      if (fx.mode === 'anchor') {
        const reach = Math.min(fx.w * 0.92, this.getBeamWallClip(fx.x, fx.y, fx.dir, fx.w));
        x1 = fx.dir === 1 ? fx.x - 10 : fx.x - reach;
        x2 = fx.dir === 1 ? fx.x + reach : fx.x + 10;
        y1 = fx.y - fx.h * 0.46;
        y2 = fx.y + fx.h * 0.46;
      } else if (fx.bottomAlign) {
        const pad = fx.bottomPad ?? 22;
        x1 = fx.x - fx.w * 0.46;
        x2 = fx.x + fx.w * 0.46;
        y1 = fx.y - fx.h + pad * 0.5;
        y2 = fx.y + 8;
      } else {
        x1 = fx.x - fx.w * 0.48;
        x2 = fx.x + fx.w * 0.48;
        y1 = fx.y - fx.h * 0.5;
        y2 = fx.y + fx.h * 0.46;
      }

      if (fx.grabCoins) {
        for (const coin of this.coins) {
          if (!coin.collected) {
            const cx = coin.x + 11;
            const cy = coin.y + 11;
            if (cx >= x1 && cx <= x2 && cy >= y1 && cy <= y2) {
              coin.collected = true;
              this.collectCoin(coin.x, coin.y);
            }
          }
        }
      }

      for (const e of this.enemies) {
        if (!e.alive || e.squishTimer > 0 || this.isPipePlantHidden(e)) continue;
        if (e.x + e.w > x1 && e.x < x2 && e.y + e.h > y1 && e.y < y2) {
          if (fx.stunEnemies && e.kind !== 'voltorb') {
            e.stunTimer = 2.0;
          }
          this.spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.5, fx.burstColor, 7, 150);
          this.defeatEnemy(e, fx.bossDmg > 1 ? 350 : 250);
        }
      }

      if (!fx.bossHit && this.boss && this.boss.alive) {
        const b = this.boss;
        if (b.x + b.spec.width > x1 && b.x < x2 && b.y + b.spec.height > y1 && b.y < y2) {
          fx.bossHit = true;
          this.spawnBurst(
            b.x + b.spec.width * 0.5,
            b.y + b.spec.height * 0.5,
            fx.burstColor,
            14,
            200
          );
          this.hitBoss(fx.bossDmg);
        }
      }

      if (fx.age >= fx.duration) {
        this.customAttacks.splice(i, 1);
      }
    }
  }

  private updateFloatTexts(dt: number): void {
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const ft = this.floatTexts[i];
      ft.life -= dt;
      ft.y -= 48 * dt;
      if (ft.life <= 0) this.floatTexts.splice(i, 1);
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const scaleX = this.canvas.width / this.dpr / this.viewW;
    const scaleY = this.canvas.height / this.dpr / this.viewH;
    ctx.scale(scaleX, scaleY);

    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      sx = (Math.random() - 0.5) * this.shakePower * 2;
      sy = (Math.random() - 0.5) * this.shakePower * 2;
    }

    drawBackdrop(ctx, this.viewW, this.viewH, this.cameraX, this.level.theme, this.world, this.globalTime);

    ctx.save();
    ctx.translate(-Math.round(this.cameraX) + sx, sy);

    const startCol = Math.max(0, Math.floor(this.cameraX / TILE_SIZE) - 2);
    const endCol = Math.min(this.level.cols - 1, Math.ceil((this.cameraX + this.viewW) / TILE_SIZE) + 2);

    // Classic pure-black retro Warp Zone chamber backdrop + crisp white signage
    const wz = this.level.warpZone;
    if (wz) {
      const wzLeftX = (wz.leftWallCol + 1) * TILE_SIZE;
      const wzRightX = wz.rightWallCol * TILE_SIZE;
      const wzBotY = wz.floorRow * TILE_SIZE;
      if (wzRightX >= this.cameraX - 80 && wzLeftX <= this.cameraX + this.viewW + 80) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(wzLeftX, 0, wzRightX - wzLeftX, wzBotY);

        // Header banner: "WELCOME TO WARP ZONE!"
        const centerX = (wzLeftX + wzRightX) / 2;
        ctx.save();
        ctx.font = 'bold 26px "Courier New", ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000000';
        ctx.fillText(wz.text, centerX + 2, wz.textRow * TILE_SIZE + 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(wz.text, centerX, wz.textRow * TILE_SIZE);

        // Centered world numerals above each warp pipe (4, 3, 2 / 8, 7, 6)
        ctx.font = 'bold 30px "Courier New", ui-monospace, Menlo, monospace';
        for (const wp of wz.pipes) {
          const px = (wp.col + 1) * TILE_SIZE;
          const py = wz.labelRow * TILE_SIZE;
          ctx.fillStyle = '#000000';
          ctx.fillText(wp.label, px + 2, py + 2);
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(wp.label, px, py);
        }
        ctx.restore();
      }
    }

    // Draw Bellsprout pipes clipped strictly above the pipe lip behind pipe tops
    for (const e of this.enemies) {
      if (
        e.alive &&
        e.kind === 'bellsprout' &&
        e.y < e.pipeBaseY + 6 &&
        e.x > this.cameraX - 80 &&
        e.x < this.cameraX + this.viewW + 80
      ) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(e.x - 24, 0, e.w + 48, e.pipeBaseY + 2);
        ctx.clip();
        drawEnemyPokemon(ctx, e.kind, e.x, e.y, e.w, e.h, e.vx, this.globalTime, false, e.stunTimer);
        ctx.restore();
      }
    }

    // Draw non-pipe tiles first
    for (let r = 0; r < LEVEL_ROWS; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const meta = this.level.grid[r][c];
        if (meta.type === 'empty' || meta.type === 'water_body') continue;
        if (
          meta.type === 'pipe_tl' ||
          meta.type === 'pipe_tr' ||
          meta.type === 'pipe_bl' ||
          meta.type === 'pipe_br'
        ) {
          continue;
        }
        const bump = this.bumpMap.get(`${c},${r}`) ?? 0;
        drawTile(ctx, meta, c * TILE_SIZE, r * TILE_SIZE, r, this.level.theme, this.globalTime, bump, this.world);
      }
    }

    // If entering/exiting a pipe, render player clipped above the pipe lip BEFORE pipe tiles so they go inside!
    const warpingBehindPipe =
      this.mode !== 'TITLE_MENU' &&
      this.pipeWarpStage !== 'none' &&
      this.pipeWarpAnchor !== null;
    if (warpingBehindPipe && this.pipeWarpAnchor) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(
        this.pipeWarpAnchor.x - 160,
        0,
        320,
        this.pipeWarpAnchor.topY + 2
      );
      ctx.clip();
      drawPlayerPokemon(
        ctx,
        this.pokemonId,
        this.evoStage,
        this.isMega,
        this.player.x,
        this.player.y,
        this.player.w,
        this.player.h,
        this.player.facing,
        this.player.vx,
        this.player.vy,
        this.player.grounded,
        this.globalTime,
        0,
        this.megaTimer,
        MEGA_DURATION,
        this.starTimer,
        this.megaVariant
      );
      ctx.restore();
    }

    // Draw pipe tiles on top of any warping player (seamless classic Super Mario pipe entry/exit!)
    for (let r = 0; r < LEVEL_ROWS; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const meta = this.level.grid[r][c];
        if (
          meta.type !== 'pipe_tl' &&
          meta.type !== 'pipe_tr' &&
          meta.type !== 'pipe_bl' &&
          meta.type !== 'pipe_br'
        ) {
          continue;
        }
        const bump = this.bumpMap.get(`${c},${r}`) ?? 0;
        drawTile(ctx, meta, c * TILE_SIZE, r * TILE_SIZE, r, this.level.theme, this.globalTime, bump, this.world);
      }
    }

    // Moving platforms
    for (const pl of this.platforms) {
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(pl.x + 6, pl.y + 4, pl.w - 12, 5);
    }

    // Fire bars (authentic SMB riveted pivot hub + glowing ember core + layered fireballs)
    for (const fb of this.level.fireBars) {
      const tileX = fb.col * TILE_SIZE;
      const tileY = fb.row * TILE_SIZE;
      const originX = tileX + TILE_SIZE / 2;
      const originY = tileY + TILE_SIZE / 2;
      const angle = this.globalTime * fb.speed + (fb.phase ?? 0);

      // Riveted dark-bronze mounting block so the Fire Bar is visibly anchored on the tile
      ctx.save();
      ctx.fillStyle = '#451a03';
      ctx.fillRect(tileX + 1, tileY + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tileX + 4, tileY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.strokeRect(tileX + 3, tileY + 3, TILE_SIZE - 6, TILE_SIZE - 6);
      // Corner rivets
      ctx.fillStyle = '#fcd34d';
      const rivetOffsets = [8, TILE_SIZE - 8];
      for (const rx of rivetOffsets) {
        for (const ry of rivetOffsets) {
          ctx.beginPath();
          ctx.arc(tileX + rx, tileY + ry, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Subtle ember arm line connecting pivot to outermost fireball
      const endX = originX + Math.cos(angle) * (fb.length * 22);
      const endY = originY + Math.sin(angle) * (fb.length * 22);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Center core + rotating fireballs
      for (let i = 0; i <= fb.length; i++) {
        const ox = originX + Math.cos(angle) * (i * 22);
        const oy = originY + Math.sin(angle) * (i * 22);
        const r = i === 0 ? 10 : 9;
        const glow = ctx.createRadialGradient(ox, oy, 2, ox, oy, r * 1.9);
        glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.4)');
        glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(ox, oy, r * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(ox, oy, r * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(ox, oy, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Flagpole / Goal
    if (this.level.flagCol !== undefined) {
      drawFlagPole(ctx, this.level.flagCol * TILE_SIZE + TILE_SIZE / 2, this.flagDropY, this.globalTime);
    }

    // Boss Axe / Switch
    if (this.level.axeCol !== undefined && !this.axeTriggered) {
      drawAxeSwitch(ctx, this.level.axeCol * TILE_SIZE, ((this.level.bridgeRow ?? 10) - 1) * TILE_SIZE, this.globalTime);
    }

    // Coins
    for (const coin of this.coins) {
      if (coin.collected || coin.x < this.cameraX - 40 || coin.x > this.cameraX + this.viewW + 40) continue;
      drawPowerItem(ctx, 'coin', coin.x, coin.y, this.pokemonId, this.globalTime);
    }

    // Power-up items (each rendered with its own true elemental icon!)
    for (const it of this.items) {
      drawPowerItem(ctx, it.kind, it.x, it.y, it.pokemonId, this.globalTime);
    }

    // Enemies (non-Bellsprout)
    for (const e of this.enemies) {
      if (!e.alive || e.kind === 'bellsprout') continue;
      if (e.x < this.cameraX - 80 || e.x > this.cameraX + this.viewW + 80) continue;
      drawEnemyPokemon(
        ctx,
        e.kind,
        e.x,
        e.squishTimer > 0 ? e.y + e.h * 0.5 : e.y,
        e.w,
        e.squishTimer > 0 ? e.h * 0.5 : e.h,
        e.vx,
        this.globalTime,
        e.shelled,
        e.stunTimer
      );
    }

    // World Boss Pokémon
    if (this.boss && this.boss.alive) {
      drawBossPokemon(
        ctx,
        this.boss.spec,
        this.boss.x,
        this.boss.y,
        this.boss.facing,
        this.boss.hp,
        this.boss.flashTimer,
        this.globalTime,
        this.boss.telegraphTimer,
        this.boss.phase
      );
    }

    // Player Pokémon (normal foreground pass when not warping through a pipe or inside goal doorway)
    const insideGoalDoor =
      this.flagSliding &&
      this.level.flagCol !== undefined &&
      this.player.x >= this.level.flagCol * TILE_SIZE + TILE_SIZE / 2 + 180 - this.player.w * 0.55;
    if (this.mode !== 'TITLE_MENU' && !warpingBehindPipe && !insideGoalDoor) {
      drawPlayerPokemon(
        ctx,
        this.pokemonId,
        this.evoStage,
        this.isMega,
        this.player.x,
        this.player.y,
        this.player.w,
        this.player.h,
        this.player.facing,
        this.player.vx,
        this.player.vy,
        this.player.grounded,
        this.globalTime,
        this.player.invulnTimer,
        this.megaTimer,
        MEGA_DURATION,
        this.starTimer,
        this.megaVariant
      );
    }

    // Warm mouth/aura charge glow strictly for Charmander during its custom attack animation
    if (
      this.mode !== 'TITLE_MENU' &&
      !warpingBehindPipe &&
      this.pokemonId === 'fire' &&
      this.evoStage === 0 &&
      !this.isMega &&
      this.charmanderAttackTimer > 0
    ) {
      const t = this.charmanderAttackTimer / 0.24;
      const gx = this.player.x + (this.player.facing === 1 ? this.player.w + 4 : -4);
      const gy = this.player.y + this.player.h * 0.36;
      const r = 18 + (1 - t) * 20;
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
      grad.addColorStop(0, `rgba(255, 244, 179, ${0.85 * t})`);
      grad.addColorStop(0.5, `rgba(251, 146, 60, ${0.5 * t})`);
      grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.save();
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Charmeleon continuous Flamethrower stream animation (from uploaded MP4, Charmeleon ONLY)
    const charmeleonSheet = getCharmeleonFlamethrowerSheet();
    if (
      this.mode !== 'TITLE_MENU' &&
      !warpingBehindPipe &&
      !insideGoalDoor &&
      this.pokemonId === 'fire' &&
      this.evoStage === 1 &&
      !this.isMega &&
      this.charmeleonBeamTimer > 0 &&
      charmeleonSheet
    ) {
      const beam = this.getCharmeleonBeamBounds();
      const progress = Math.min(1, this.charmeleonBeamAge / 0.56);
      const frame = Math.floor(this.charmeleonBeamAge * 16) % 6;
      const alpha = progress > 0.8 ? (1 - progress) / 0.2 : Math.min(1, progress / 0.12);
      const drawW = 216;
      const drawH = 92;
      const clipW = this.getBeamWallClip(beam.anchorX, beam.anchorY, beam.dir, drawW);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      this.clipAboveGround(ctx, beam.x - 8, beam.x + beam.w + 8, beam.anchorY);
      ctx.translate(beam.anchorX, beam.anchorY);
      if (beam.dir === -1) ctx.scale(-1, 1);
      ctx.rotate(-0.18);
      ctx.beginPath();
      ctx.rect(-6, -34, clipW + 6, drawH + 16);
      ctx.clip();
      ctx.drawImage(charmeleonSheet, frame * 240, 0, 240, 102, -6, -24, drawW, drawH);
      ctx.restore();
    }

    // Mega Charizard X — Dragon Claw animation (emerald-cyan slash + burst, Mega X ONLY)
    const megaXSheet = getMegaXDragonClawSheet();
    if (
      this.mode !== 'TITLE_MENU' &&
      !warpingBehindPipe &&
      !insideGoalDoor &&
      this.pokemonId === 'fire' &&
      this.isMega &&
      this.megaVariant === 'X' &&
      this.megaXClawTimer > 0 &&
      megaXSheet
    ) {
      const box = this.getMegaXClawBounds();
      const progress = Math.min(0.999, this.megaXClawAge / 0.52);
      const frame = Math.floor(progress * 6);
      const alpha = progress > 0.8 ? (1 - progress) / 0.2 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      this.clipAboveGround(ctx, box.x - 10, box.x + box.w + 10, box.anchorY);
      ctx.translate(box.anchorX, box.anchorY);
      if (box.dir === -1) ctx.scale(-1, 1);
      ctx.drawImage(megaXSheet, frame * 200, 0, 200, 154, -8, -box.h * 0.65, box.w, box.h);
      ctx.restore();
    }

    // Mega Charizard Y — Dragon Spirit animation (spectral blue dragon + orb burst, Mega Y ONLY)
    const megaYSheet = getMegaYDragonSpiritSheet();
    if (
      this.mode !== 'TITLE_MENU' &&
      !warpingBehindPipe &&
      !insideGoalDoor &&
      this.pokemonId === 'fire' &&
      this.isMega &&
      this.megaVariant === 'Y' &&
      this.megaYSpiritTimer > 0 &&
      megaYSheet
    ) {
      const box = this.getMegaYSpiritBounds();
      const progress = Math.min(0.999, this.megaYSpiritAge / 0.72);
      const frame = Math.floor(progress * 6);
      const alpha = progress > 0.84 ? (1 - progress) / 0.16 : 1;
      const clipW = this.getBeamWallClip(box.anchorX, box.anchorY, box.dir, box.w);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      this.clipAboveGround(ctx, box.x - 8, box.x + box.w + 8, box.anchorY);
      ctx.translate(box.anchorX, box.anchorY);
      if (box.dir === -1) ctx.scale(-1, 1);
      ctx.beginPath();
      ctx.rect(-4, -56, clipW + 4, box.h + 24);
      ctx.clip();
      ctx.drawImage(megaYSheet, frame * 280, 0, 280, 160, 0, -46, box.w, box.h);
      ctx.restore();
    }

    // Projectiles
    const charmanderEmberSheet = getCharmanderEmberSheet();
    for (const pr of this.projectiles) {
      if (pr.age < 0) continue;
      ctx.save();
      if (pr.fromPlayer || pr.bossFx) {
        this.clipAboveGround(ctx, pr.x - 48, pr.x + 48, pr.y - 24);
      }
      ctx.translate(pr.x, pr.y);
      if (pr.bossFx) {
        const dir = pr.vx < 0 ? -1 : 1;
        if (pr.bossFx === 'crunch') {
          // Snapping violet dark-type fangs
          const bite = Math.abs(Math.sin(pr.age * 16)) * 12;
          ctx.scale(dir, 1);
          ctx.fillStyle = '#e9d5ff';
          ctx.strokeStyle = '#581c87';
          ctx.lineWidth = 2.5;
          for (let t = -1; t <= 1; t++) {
            ctx.beginPath();
            ctx.moveTo(t * 14 - 7, -18 + bite);
            ctx.lineTo(t * 14, -2 + bite);
            ctx.lineTo(t * 14 + 7, -18 + bite);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(t * 14 - 7, 18 - bite);
            ctx.lineTo(t * 14, 2 - bite);
            ctx.lineTo(t * 14 + 7, 18 - bite);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          ctx.restore(); continue;
        } else if (pr.bossFx === 'hurricane') {
          // Swirling white/cyan spiral tornado vortex
          for (let k = 0; k < 5; k++) {
            const ry = -28 + k * 14;
            const rw = 14 + k * 6 + Math.sin(pr.age * 18 + k) * 4;
            ctx.strokeStyle = k % 2 === 0 ? '#e0f2fe' : '#38bdf8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(Math.sin(pr.age * 16 + k) * 5, ry, rw, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore(); continue;
        } else if (pr.bossFx === 'zap_cannon') {
          // Crackling golden-electric cannon sphere with orbiting arcs
          const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 24);
          g.addColorStop(0, '#fef9c3'); g.addColorStop(0.55, '#facc15'); g.addColorStop(1, 'rgba(250,204,21,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
          ctx.rotate(pr.age * 10);
          ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0.5, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, -0.5, 0, Math.PI * 2); ctx.stroke();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'thunder_fang') {
          // Electric cyan-gold snapping lightning fangs
          const bite = Math.abs(Math.sin(pr.age * 20)) * 10;
          ctx.scale(dir, 1);
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 2.5;
          for (let t = -1; t <= 1; t += 2) {
            ctx.beginPath();
            ctx.moveTo(t * 10 - 8, -20 + bite); ctx.lineTo(t * 10, 0 + bite * 0.5); ctx.lineTo(t * 10 + 8, -20 + bite);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(t * 10 - 8, 20 - bite); ctx.lineTo(t * 10, 0 - bite * 0.5); ctx.lineTo(t * 10 + 8, 20 - bite);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          ctx.restore(); continue;
        } else if (pr.bossFx === 'gust') {
          // Sweeping icy white wind-ring spiral
          ctx.rotate(pr.age * 12);
          ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, 14, 0.2, Math.PI * 1.4); ctx.stroke();
          ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, Math.PI * 2.2); ctx.stroke();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'brave_bird') {
          // Blazing sky-blue wind-sheath projectile streak
          ctx.scale(dir, 1);
          const g = ctx.createLinearGradient(-34, 0, 26, 0);
          g.addColorStop(0, 'rgba(56,189,248,0)'); g.addColorStop(0.6, '#38bdf8'); g.addColorStop(1, '#f0f9ff');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(-26, -18); ctx.lineTo(-14, 0); ctx.lineTo(-26, 18); ctx.closePath(); ctx.fill();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'brick_break') {
          // Glowing amber martial-arts chopping arc
          ctx.scale(dir, 1);
          ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(-4, 0, 22, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(2, 0, 16, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'draco_meteor') {
          // Blazing orange-gold diagonal meteor fireball + trail
          const ang = Math.atan2(pr.vy, pr.vx);
          ctx.rotate(ang);
          const tg = ctx.createLinearGradient(-44, 0, 0, 0);
          tg.addColorStop(0, 'rgba(251,146,60,0)'); tg.addColorStop(1, 'rgba(251,191,36,0.95)');
          ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-46, 0); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 3; ctx.stroke();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'energy_ball') {
          // Pulsing emerald-green psychic energy orb
          const pulse = 1 + Math.sin(pr.age * 16) * 0.14;
          const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 24 * pulse);
          g.addColorStop(0, '#ecfdf5'); g.addColorStop(0.5, '#4ade80'); g.addColorStop(1, 'rgba(22,163,74,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24 * pulse, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 2;
          ctx.rotate(pr.age * 8);
          ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'stone_edge') {
          // Jagged cyan-white erupting stone crystal spires
          const rise = Math.min(1, pr.age / 0.18);
          const fade = pr.life < 0.25 ? pr.life / 0.25 : 1;
          ctx.globalAlpha = Math.max(0, fade);
          const spikeH = 62 * rise;
          ctx.fillStyle = '#67e8f9'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(-16, 30); ctx.lineTo(-4, 30 - spikeH); ctx.lineTo(14, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ecfeff';
          ctx.beginPath(); ctx.moveTo(-6, 30); ctx.lineTo(-2, 30 - spikeH * 0.9); ctx.lineTo(6, 30); ctx.closePath(); ctx.fill();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'shadow_ball') {
          // Pulsing dark-purple ghost energy sphere
          const pulse = 1 + Math.sin(pr.age * 16) * 0.14;
          const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 26 * pulse);
          g.addColorStop(0, '#f3e8ff'); g.addColorStop(0.42, '#9333ea'); g.addColorStop(0.75, '#3b0764'); g.addColorStop(1, 'rgba(59,7,100,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2); ctx.fill();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'flare_blitz') {
          // Blazing crimson-gold flame sheath dash streak
          ctx.scale(dir, 1);
          const g = ctx.createLinearGradient(-38, 0, 28, 0);
          g.addColorStop(0, 'rgba(239,68,68,0)'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#fef08a');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-28, -20); ctx.lineTo(-14, 0); ctx.lineTo(-28, 20); ctx.closePath(); ctx.fill();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'swift') {
          // Golden spinning four-point star
          ctx.rotate(pr.age * 12);
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let s = 0; s < 8; s++) {
            const rad = s % 2 === 0 ? 16 : 6;
            const ang = (s * Math.PI) / 4;
            if (s === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'extreme_speed') {
          // Emerald-white sonic afterimage speed streaks
          ctx.scale(dir, 1);
          for (let l = -1; l <= 1; l++) {
            ctx.strokeStyle = l === 0 ? '#ecfccb' : '#84cc16';
            ctx.lineWidth = l === 0 ? 6 : 3;
            ctx.beginPath();
            ctx.moveTo(-42, l * 10); ctx.lineTo(24, l * 10);
            ctx.stroke();
          }
          ctx.restore(); continue;
        } else if (
          pr.bossFx === 'tri_attack_red' ||
          pr.bossFx === 'tri_attack_yellow' ||
          pr.bossFx === 'tri_attack_blue'
        ) {
          // Tri Attack glowing elemental beam streak (Red / Gold / Blue)
          const ang = Math.atan2(pr.vy, pr.vx);
          ctx.rotate(ang);
          const core = pr.bossFx === 'tri_attack_red' ? '#ef4444' : pr.bossFx === 'tri_attack_yellow' ? '#facc15' : '#38bdf8';
          const tg = ctx.createLinearGradient(-46, 0, 14, 0);
          tg.addColorStop(0, 'rgba(255,255,255,0)'); tg.addColorStop(0.65, core); tg.addColorStop(1, '#ffffff');
          ctx.strokeStyle = tg; ctx.lineWidth = 10; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(14, 0); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(10, 0, 6, 0, Math.PI * 2); ctx.fill();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'acid_spray') {
          // Bubbling violet-purple poison globules
          const wob = Math.sin(pr.age * 18) * 3;
          ctx.fillStyle = '#9333ea'; ctx.strokeStyle = '#3b0764'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, wob, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d8b4fe';
          ctx.beginPath(); ctx.arc(-4, wob - 4, 4, 0, Math.PI * 2); ctx.fill();
          ctx.restore(); continue;
        } else if (pr.bossFx === 'rock_tomb') {
          // Heavy jagged brown falling boulder
          ctx.fillStyle = '#a8a29e'; ctx.strokeStyle = '#292524'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-18, -14); ctx.lineTo(-4, -24); ctx.lineTo(18, -12);
          ctx.lineTo(22, 10); ctx.lineTo(6, 22); ctx.lineTo(-16, 18); ctx.lineTo(-22, 2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#57534e'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(8, 4); ctx.lineTo(-2, 16); ctx.stroke();
          ctx.restore(); continue;
        }
      }
      if (pr.customSheet) {
        const sheet = getAttackSheet(pr.customSheet);
        if (sheet) {
          if (pr.customSheet === 'blastoise') {
            const frame = Math.floor(pr.age * 14) % 4;
            const dir = pr.vx >= 0 ? 1 : -1;
            ctx.rotate(pr.age * 18 * dir);
            const drawSize = 58;
            ctx.drawImage(sheet, frame * 128, 0, 128, 128, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          } else if (pr.customSheet === 'ashgreninja') {
            const frame = Math.floor(pr.age * 20) % 4;
            const dir = pr.vx >= 0 ? 1 : -1;
            ctx.rotate(pr.age * 24 * dir);
            const drawSize = 52;
            ctx.drawImage(sheet, frame * 96, 0, 96, 96, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          } else {
            const frame = Math.floor(pr.age * 16) % 4;
            const dir = pr.vx >= 0 ? 1 : -1;
            if (dir === -1) ctx.scale(-1, 1);
            const drawSize = 46;
            ctx.drawImage(sheet, frame * 96, 0, 96, 96, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          }
          ctx.restore();
          continue;
        }
      }
      if (pr.charmanderEmber && charmanderEmberSheet) {
        const frame = Math.floor(pr.age * 16) % 4;
        const dir = pr.vx >= 0 ? 1 : -1;
        if (dir === -1) ctx.scale(-1, 1);
        const drawSize = 46;
        ctx.drawImage(
          charmanderEmberSheet,
          frame * 96,
          0,
          96,
          96,
          -drawSize / 2,
          -drawSize / 2,
          drawSize,
          drawSize
        );
        ctx.restore();
        continue;
      }
      ctx.fillStyle = pr.color;
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = pr.mega ? 16 : 8;
      if (pr.fromPlayer && pr.pokemonId === 'grass') {
        ctx.rotate(pr.age * 18);
        ctx.beginPath();
        ctx.ellipse(0, 0, pr.r * 1.4, pr.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.fromPlayer && pr.pokemonId === 'electric') {
        // Crackling zig-zag Thunderbolt beam!
        const dir = pr.vx >= 0 ? 1 : -1;
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-18 * dir, -4);
        ctx.lineTo(-4 * dir, 5);
        ctx.lineTo(6 * dir, -6);
        ctx.lineTo(18 * dir, 2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(8 * dir, 0, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-pr.r * 0.25, -pr.r * 0.25, pr.r * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Charmander expanding dotted golden spark impact rings (from uploaded MP4)
    const charmanderImpactSheet = getCharmanderImpactSheet();
    if (charmanderImpactSheet && this.charmanderImpacts.length > 0) {
      for (const fx of this.charmanderImpacts) {
        const progress = Math.min(0.999, fx.age / fx.duration);
        const frame = Math.floor(progress * 4);
        const half = fx.size / 2;
        ctx.save();
        ctx.globalAlpha = progress > 0.72 ? (1 - progress) / 0.28 : 1;
        this.clipAboveGround(ctx, fx.x - half, fx.x + half, fx.y - 8);
        ctx.drawImage(
          charmanderImpactSheet,
          frame * 160,
          0,
          160,
          160,
          fx.x - half,
          fx.y - half,
          fx.size,
          fx.size
        );
        ctx.restore();
      }
    }

    // Charizard Fire Spin vortex animations (from uploaded MP4, Charizard ONLY)
    const charizardSpinSheet = getCharizardFireSpinSheet();
    if (charizardSpinSheet && this.charizardVortices.length > 0) {
      for (const v of this.charizardVortices) {
        const progress = Math.min(1, v.age / v.duration);
        const frame = Math.floor(v.age * 10) % 6;
        const popScale = progress < 0.14 ? 0.45 + 0.55 * (progress / 0.14) : 1;
        const alpha = progress > 0.8 ? (1 - progress) / 0.2 : 1;
        const drawW = 166 * popScale;
        const drawH = 124 * popScale;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        this.clipAboveGround(ctx, v.x - drawW * 0.5, v.x + drawW * 0.5, v.y - 12);
        ctx.drawImage(
          charizardSpinSheet,
          frame * 256,
          0,
          256,
          192,
          v.x - drawW * 0.5,
          v.y - drawH * 0.66,
          drawW,
          drawH
        );
        ctx.restore();
      }
    }

    // Water, Grass, Electric & Greninja custom attack sprite sheets (from uploaded MP4s)
    for (const fx of this.customAttacks) {
      const sheet = getAttackSheet(fx.key);
      if (!sheet) continue;
      const progress = Math.min(0.999, fx.age / fx.duration);
      const frame =
        fx.mode === 'target'
          ? Math.floor(fx.age * 10) % fx.frames
          : Math.min(fx.frames - 1, Math.floor(progress * fx.frames));
      const alpha = progress > 0.82 ? (1 - progress) / 0.18 : 1;
      const popScale = fx.mode === 'target' && progress < 0.14 ? 0.55 + 0.45 * (progress / 0.14) : 1;
      const drawW = fx.w * popScale;
      const drawH = fx.h * popScale;
      const clipLeft =
        fx.mode === 'anchor'
          ? fx.dir === 1
            ? fx.x - 8
            : fx.x - fx.w - 4
          : fx.x - drawW * 0.5;
      const clipRight =
        fx.mode === 'anchor'
          ? fx.dir === 1
            ? fx.x + fx.w + 4
            : fx.x + 8
          : fx.x + drawW * 0.5;
      const clipRefY = fx.bottomAlign ? fx.y - 12 : fx.y - 6;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      this.clipAboveGround(ctx, clipLeft, clipRight, clipRefY);
      ctx.translate(fx.x, fx.y);
      if (fx.dir === -1 && fx.mode !== 'target') ctx.scale(-1, 1);
      if (fx.mode === 'anchor') {
        const clipW = this.getBeamWallClip(fx.x, fx.y, fx.dir, fx.w);
        ctx.beginPath();
        ctx.rect(-4, -fx.h * 0.6, clipW + 4, fx.h * 1.2);
        ctx.clip();
        ctx.drawImage(sheet, frame * fx.fw, 0, fx.fw, fx.fh, 0, -fx.h * 0.5, fx.w, fx.h);
      } else if (fx.mode === 'aura' && fx.key === 'blastoise') {
        ctx.rotate(fx.age * 20 * fx.dir);
        ctx.drawImage(sheet, frame * fx.fw, 0, fx.fw, fx.fh, -fx.w * 0.5, -fx.h * 0.5, fx.w, fx.h);
      } else if (fx.bottomAlign) {
        const pad = fx.bottomPad ?? 22;
        ctx.drawImage(sheet, frame * fx.fw, 0, fx.fw, fx.fh, -drawW * 0.5, -drawH + pad, drawW, drawH);
      } else {
        ctx.drawImage(sheet, frame * fx.fw, 0, fx.fw, fx.fh, -drawW * 0.5, -drawH * 0.52, drawW, drawH);
      }
      ctx.restore();
    }

    // Particles
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating score/evolution popups
    ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    for (const ft of this.floatTexts) {
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Evolution / Mega Evolution cinematic screen flash
    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255,255,255,${this.flashAlpha})`;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }

    // Smooth black fade curtain for entering/exiting warp pipes
    if (this.pipeFadeAlpha > 0) {
      ctx.fillStyle = `rgba(2,6,23,${Math.min(1, this.pipeFadeAlpha)})`;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }

    ctx.restore();
  }

  private emitHud(force: boolean): void {
    const line = POKEMON_LINES[this.pokemonId];
    const isVariantY =
      (this.pokemonId === 'fire' || this.pokemonId === 'electric') && this.megaVariant === 'Y';
    const activePowerName = this.isMega
      ? isVariantY && line.megaYMoveName
        ? line.megaYMoveName
        : line.megaMoveName
      : this.pokemonId === 'fire'
      ? this.evoStage === 0
        ? 'Ember'
        : this.evoStage === 1
        ? 'Flamethrower'
        : 'Fire Spin'
      : this.pokemonId === 'water'
      ? this.evoStage === 0
        ? 'Whirlpool'
        : this.evoStage === 1
        ? 'Aqua Jet'
        : 'Skull Bash'
      : this.pokemonId === 'grass'
      ? this.evoStage === 0
        ? 'Vine Whip'
        : this.evoStage === 1
        ? 'Razor Leaf'
        : 'Seed Bomb'
      : this.pokemonId === 'electric'
      ? this.evoStage === 0
        ? 'Spark'
        : this.evoStage === 1
        ? 'Thunderbolt'
        : 'Volt Tackle'
      : this.evoStage === 0
      ? 'Bubble Beam'
      : this.evoStage === 1
      ? 'Aerial Ace'
      : 'Blizzard';

    const canTriggerMega =
      line.hasMega &&
      this.evoStage === 2 &&
      !this.isMega &&
      (this.megaStones > 0 || this.megaCharge >= 100);

    if (!force && this.mode === 'TITLE_MENU') return;

    this.onHudUpdate({
      mode: this.mode,
      score: this.score,
      highScore: this.highScore,
      coins: this.coinsCount,
      lives: this.lives,
      world: this.world,
      stage: this.stage,
      levelId: this.level.id,
      levelName: this.level.name,
      theme: this.level.theme,
      timeLeft: Math.ceil(this.timeLeft),
      pokemonId: this.pokemonId,
      evoStage: this.evoStage,
      evoStages: { ...this.evoStages },
      isMega: this.isMega,
      megaVariant: this.megaVariant,
      hasMega: line.hasMega,
      canTriggerMega,
      megaTimer: this.megaTimer,
      megaDuration: MEGA_DURATION,
      megaCharge: Math.floor(this.megaCharge),
      megaStones: this.megaStones,
      starTimer: this.starTimer,
      bossName:
        this.boss && this.boss.alive
          ? this.boss.phase >= 3 && this.boss.spec.phase3Name
            ? this.boss.spec.phase3Name
            : this.boss.phase >= 2 && (this.boss.spec.phase2Name ?? this.boss.spec.megaName)
            ? (this.boss.spec.phase2Name ?? this.boss.spec.megaName)!
            : this.boss.spec.name
          : null,
      bossType: this.boss && this.boss.alive ? this.boss.spec.typeLabel : null,
      bossHp: this.boss && this.boss.alive ? this.boss.hp : 0,
      bossMaxHp: this.boss ? this.boss.spec.maxHp : 0,
      bossPhase: this.boss ? this.boss.phase : 1,
      bossMoveName: this.boss && this.boss.alive ? this.boss.activeMoveName : null,
      bossDefeated: this.bossDefeated,
      inBossArena: this.inBossArena,
      playerHp: this.playerHp,
      playerMaxHp: this.playerMaxHp,
      inBonusRoom: this.inBonusRoom,
      nearPipeHint: false,
      muted: sound.getMuted(),
      clearedLevels: Array.from(this.clearedLevels),
      stageBonus: this.stageBonus,
      megaBannerText: this.megaBannerText,
      megaBannerImage: this.megaBannerImage,
      activePowerName,
    });
  }
}
