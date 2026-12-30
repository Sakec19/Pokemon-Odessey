export type PokemonId = 'fire' | 'water' | 'grass' | 'electric' | 'greninja';
export type MegaVariant = 'X' | 'Y';

/**
 * ALL 5 Pokémon lines now feature 4-level evolution:
 * 0 = Base   (Charmander / Squirtle / Bulbasaur / Pichu / Froakie)
 * 1 = Mid    (Charmeleon / Wartortle / Ivysaur / Pikachu / Frogadier)
 * 2 = Final  (Charizard  / Blastoise / Venusaur / Raichu / Greninja)
 * 3 = Mega   (user-selected at Final Form:
 *             - Charizard: Mega Charizard X OR Mega Charizard Y
 *             - Blastoise: Mega Blastoise
 *             - Venusaur:  Mega Venusaur
 *             - Raichu:    Mega Raichu — custom Volt Surge 4th tier
 *             - Greninja:  Ash-Greninja (Battle Bond))
 */
export type EvolutionStage = 0 | 1 | 2;

export type LevelTheme = 'overworld' | 'underground' | 'athletic' | 'water' | 'castle';

export type GameMode =
  | 'TITLE_MENU'
  | 'LEVEL_INTRO'
  | 'PLAYING'
  | 'PAUSED'
  | 'STAGE_CLEAR'
  | 'GAME_OVER'
  | 'VICTORY';

export interface PokemonFormSpec {
  name: string;
  heightScale: number;
  widthScale: number;
}

export interface PokemonLineSpec {
  id: PokemonId;
  typeLabel: string;
  shortLabel: string;
  evolutionLevels: 4;
  hasMega: true;
  accentColor: string;
  accentSecondary: string;
  megaColor: string;
  megaYColor?: string;
  portraitSrc: string;
  finalPortraitSrc?: string;
  megaPortraitSrc: string;
  megaYPortraitSrc?: string;
  forms: [PokemonFormSpec, PokemonFormSpec, PokemonFormSpec];
  megaName: string;
  megaYName?: string;
  megaStoneName: string;
  powerUpName: string;
  moveName: string;
  megaMoveName: string;
  megaYMoveName?: string;
  moveDescription: string;
  megaDescription: string;
  baseSpeedBonus: number;
  jumpBonus: number;
  gravityScale: number;
}

export const POKEMON_LINES: Record<PokemonId, PokemonLineSpec> = {
  fire: {
    id: 'fire',
    typeLabel: 'Fire · Flying',
    shortLabel: 'Fire',
    evolutionLevels: 4,
    hasMega: true,
    accentColor: '#f97316',
    accentSecondary: '#fef08a',
    megaColor: '#38bdf8',
    megaYColor: '#fb923c',
    portraitSrc: '/assets/aistudio/charmander-official-hd-1024px_92898dbf.png',
    finalPortraitSrc: '/assets/aistudio/charizard-official-hd-1024px_a642e9b7.png',
    megaPortraitSrc: '/assets/aistudio/charizard-mega-x-official-hd-1024px_2bc5a125.png',
    megaYPortraitSrc: '/assets/aistudio/charizard-mega-y-official-hd-1024px_3d8928aa.png',
    forms: [
      { name: 'Charmander', heightScale: 0.92, widthScale: 0.92 },
      { name: 'Charmeleon', heightScale: 1.24, widthScale: 1.05 },
      { name: 'Charizard', heightScale: 1.44, widthScale: 1.18 },
    ],
    megaName: 'Mega Charizard X',
    megaYName: 'Mega Charizard Y',
    megaStoneName: 'Charizardite X / Y',
    powerUpName: 'Charcoal Flame Orb',
    moveName: 'Flamethrower',
    megaMoveName: 'Dragon Claw',
    megaYMoveName: 'Dragon Spirit',
    moveDescription: 'Bouncing fireballs & mid-air wing glide',
    megaDescription: 'Choose Mega X (cyan dragon flame) or Mega Y (high-altitude soaring)',
    baseSpeedBonus: 1.04,
    jumpBonus: 1.0,
    gravityScale: 0.98,
  },
  water: {
    id: 'water',
    typeLabel: 'Water',
    shortLabel: 'Water',
    evolutionLevels: 4,
    hasMega: true,
    accentColor: '#3b82f6',
    accentSecondary: '#bae6fd',
    megaColor: '#06b6d4',
    portraitSrc: '/assets/aistudio/squirtle-official-hd-1024px_971da4e6.png',
    finalPortraitSrc: '/assets/aistudio/blastoise-official-hd-1024px_52237d5b.png',
    megaPortraitSrc: '/assets/aistudio/blastoise-mega-official-hd-1024px_fcddc5c6.png',
    forms: [
      { name: 'Squirtle', heightScale: 0.9, widthScale: 0.95 },
      { name: 'Wartortle', heightScale: 1.2, widthScale: 1.06 },
      { name: 'Blastoise', heightScale: 1.4, widthScale: 1.22 },
    ],
    megaName: 'Mega Blastoise',
    megaStoneName: 'Blastoisinite',
    powerUpName: 'Mystic Water',
    moveName: 'Skull Bash',
    megaMoveName: 'Hydro Cannon',
    moveDescription: 'High-pressure water bolts with heavy knockback',
    megaDescription: 'User-triggered from Blastoise: triple aqua cannon wave',
    baseSpeedBonus: 0.98,
    jumpBonus: 1.07,
    gravityScale: 0.96,
  },
  grass: {
    id: 'grass',
    typeLabel: 'Grass · Poison',
    shortLabel: 'Grass',
    evolutionLevels: 4,
    hasMega: true,
    accentColor: '#10b981',
    accentSecondary: '#a7f3d0',
    megaColor: '#ec4899',
    portraitSrc: '/assets/aistudio/bulbasaur-official-hd-1024px_df337edf.png',
    finalPortraitSrc: '/assets/aistudio/venusaur-official-hd-1024px_34b35395.png',
    megaPortraitSrc: '/assets/aistudio/venusaur-mega-official-hd-1024px_5f01d6e2.png',
    forms: [
      { name: 'Bulbasaur', heightScale: 0.88, widthScale: 1.0 },
      { name: 'Ivysaur', heightScale: 1.18, widthScale: 1.12 },
      { name: 'Venusaur', heightScale: 1.38, widthScale: 1.24 },
    ],
    megaName: 'Mega Venusaur',
    megaStoneName: 'Venusaurite',
    powerUpName: 'Miracle Seed',
    moveName: 'Seed Bomb',
    megaMoveName: 'Solar Beam',
    moveDescription: 'Spinning leaf boomerangs grab coins & high jump',
    megaDescription: 'User-triggered from Venusaur: petal volley & Sleep Powder',
    baseSpeedBonus: 0.97,
    jumpBonus: 1.05,
    gravityScale: 0.99,
  },
  electric: {
    id: 'electric',
    typeLabel: 'Electric',
    shortLabel: 'Electric',
    evolutionLevels: 4,
    hasMega: true,
    accentColor: '#facc15',
    accentSecondary: '#fef9c3',
    megaColor: '#fde047',
    megaYColor: '#fb923c',
    portraitSrc: '/assets/aistudio/pichu-official-hd-1024px_e5c59b23.png',
    finalPortraitSrc: '/assets/aistudio/raichu-official-hd-1024px_31af62a6.png',
    megaPortraitSrc: '/assets/aistudio/mega-raichu-x-official-hd-1024px_ad6385f9.png',
    megaYPortraitSrc: '/assets/aistudio/mega-raichu-y-official-hd-1024px_f0a70444.png',
    forms: [
      { name: 'Pichu', heightScale: 0.86, widthScale: 0.9 },
      { name: 'Pikachu', heightScale: 1.16, widthScale: 1.04 },
      { name: 'Raichu', heightScale: 1.36, widthScale: 1.14 },
    ],
    megaName: 'Mega Raichu X',
    megaYName: 'Mega Raichu Y',
    megaStoneName: 'Raichuite X / Y',
    powerUpName: 'Thunder Stone',
    moveName: 'Volt Tackle',
    megaMoveName: 'Electroweb',
    megaYMoveName: 'Thunder Punch',
    moveDescription: 'Fast zig-zagging piercing lightning & agile speed',
    megaDescription: 'Choose Mega Raichu X (twin bolt barrage) or Mega Raichu Y (hyper surge)',
    baseSpeedBonus: 1.09,
    jumpBonus: 1.03,
    gravityScale: 0.95,
  },
  greninja: {
    id: 'greninja',
    typeLabel: 'Water · Dark',
    shortLabel: 'Greninja',
    evolutionLevels: 4,
    hasMega: true,
    accentColor: '#0ea5e9',
    accentSecondary: '#bae6fd',
    megaColor: '#f43f5e',
    portraitSrc: '/assets/aistudio/froakie-official-1024px_2937fd94.png',
    finalPortraitSrc: '/assets/aistudio/Greninja_standing_1024px_21500477.png',
    megaPortraitSrc: '/assets/aistudio/ash-greninja-official-1024px_93332a2a.png',
    forms: [
      { name: 'Froakie', heightScale: 0.9, widthScale: 0.94 },
      { name: 'Frogadier', heightScale: 1.2, widthScale: 1.06 },
      { name: 'Greninja', heightScale: 1.42, widthScale: 1.12 },
    ],
    megaName: 'Ash-Greninja',
    megaStoneName: 'Battle Bond',
    powerUpName: 'Fresh Water',
    moveName: 'Blizzard',
    megaMoveName: 'Water Shuriken',
    moveDescription: 'Agile ninja speed, Bubble Beam, Aerial Ace & icy Blizzard',
    megaDescription: 'User-triggered from Greninja: Ash-Greninja triple Water Shuriken',
    baseSpeedBonus: 1.12,
    jumpBonus: 1.06,
    gravityScale: 0.94,
  },
};

export const POKEMON_ORDER: PokemonId[] = ['fire', 'water', 'grass', 'electric', 'greninja'];

export type TileType =
  | 'empty'
  | 'ground'
  | 'brick'
  | 'question'
  | 'question_used'
  | 'hard'
  | 'pipe_tl'
  | 'pipe_tr'
  | 'pipe_bl'
  | 'pipe_br'
  | 'cloud_plat'
  | 'bridge'
  | 'lava'
  | 'water_body'
  | 'cannon'
  | 'coin_block_hidden';

export type BlockLoot = 'coin' | 'multi_coin' | 'power' | 'mega' | 'star' | 'oneup';

export interface TileMeta {
  type: TileType;
  loot?: BlockLoot;
  lootCount?: number;
}

export type EnemyKind =
  | 'rattata'
  | 'shuckle'
  | 'shellder'
  | 'zubat'
  | 'bellsprout'
  | 'geodude'
  | 'cubone'
  | 'ferroseed'
  | 'voltorb'
  | 'magikarp'
  | 'tentacool'
  | 'slugma';

export interface EnemySpawn {
  kind: EnemyKind;
  col: number;
  row: number;
  pipeTopRow?: number;
}

export interface MovingPlatformDef {
  col: number;
  row: number;
  widthTiles: number;
  axis: 'x' | 'y';
  rangePx: number;
  speed: number;
}

export interface FireBarDef {
  col: number;
  row: number;
  length: number;
  speed: number;
  phase?: number;
}

export interface PipeRoute {
  entryCol: number;
  entryTopRow: number;
  exitCol: number;
  exitTopRow: number;
  label: string;
  targetWorld?: number;
  targetStage?: number;
}

export interface WarpZoneDef {
  text: string;
  leftWallCol: number;
  rightWallCol: number;
  ceilingRow: number;
  floorRow: number;
  textRow: number;
  labelRow: number;
  pipes: Array<{
    col: number;
    topRow: number;
    label: string;
    targetWorld: number;
    targetStage: number;
  }>;
}

export type BossId =
  | 'hooh'
  | 'onix'
  | 'gyarados'
  | 'raikou'
  | 'golem'
  | 'articuno'
  | 'nidoking'
  | 'dragonite'
  | 'zygarde'
  | 'tyranitar'
  | 'metagross'
  | 'mewtwo'
  | 'arceus';

export interface BossSpec {
  id: BossId;
  name: string;
  megaName?: string;
  phase2Name?: string;
  phase3Name?: string;
  world: number;
  typeLabel: string;
  maxHp: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  projectileName: string;
  phase2MoveName?: string;
  phase3MoveName?: string;
  speed: number;
  jumpForce: number;
  attackCooldown: number;
  width: number;
  height: number;
}

export const BOSS_SPECS: Record<number, BossSpec> = {
  1: { id: 'hooh', name: 'Ho-Oh', world: 1, typeLabel: 'Fire · Flying', maxHp: 7, primaryColor: '#ef4444', secondaryColor: '#fef08a', accentColor: '#fb923c', projectileName: 'Shadow Ball', phase2MoveName: 'Flare Blitz', speed: 80, jumpForce: 450, attackCooldown: 2.2, width: 76, height: 78 },
  2: { id: 'gyarados', name: 'Gyarados', megaName: 'Mega Gyarados', world: 2, typeLabel: 'Water · Flying', maxHp: 8, primaryColor: '#0284c7', secondaryColor: '#bae6fd', accentColor: '#38bdf8', projectileName: 'Crunch', phase2MoveName: 'Hurricane', speed: 86, jumpForce: 460, attackCooldown: 2.05, width: 76, height: 82 },
  3: { id: 'raikou', name: 'Raikou', world: 3, typeLabel: 'Electric', maxHp: 9, primaryColor: '#facc15', secondaryColor: '#a78bfa', accentColor: '#38bdf8', projectileName: 'Zap Cannon', phase2MoveName: 'Thunder Fang', speed: 102, jumpForce: 470, attackCooldown: 1.9, width: 78, height: 70 },
  4: { id: 'articuno', name: 'Articuno', world: 4, typeLabel: 'Ice · Flying', maxHp: 10, primaryColor: '#38bdf8', secondaryColor: '#e0f2fe', accentColor: '#7dd3fc', projectileName: 'Gust', phase2MoveName: 'Brave Bird', speed: 94, jumpForce: 510, attackCooldown: 1.85, width: 72, height: 80 },
  5: { id: 'dragonite', name: 'Dragonite', megaName: 'Mega Dragonite', world: 5, typeLabel: 'Dragon · Flying', maxHp: 11, primaryColor: '#f59e0b', secondaryColor: '#fef3c7', accentColor: '#fb923c', projectileName: 'Brick Break', phase2MoveName: 'Draco Meteor', speed: 104, jumpForce: 510, attackCooldown: 1.75, width: 74, height: 84 },
  6: { id: 'zygarde', name: 'Zygarde 10%', phase2Name: 'Zygarde 50%', phase3Name: 'Zygarde 100%', world: 6, typeLabel: 'Dragon · Ground', maxHp: 15, primaryColor: '#44403c', secondaryColor: '#84cc16', accentColor: '#a3e635', projectileName: 'Swift', phase2MoveName: 'Extreme Speed', phase3MoveName: 'Tri Attack', speed: 108, jumpForce: 470, attackCooldown: 1.65, width: 76, height: 78 },
  7: { id: 'mewtwo', name: 'Mewtwo', megaName: 'Mega Mewtwo X', world: 7, typeLabel: 'Psychic', maxHp: 16, primaryColor: '#e2e8f0', secondaryColor: '#9333ea', accentColor: '#4ade80', projectileName: 'Energy Ball', phase2MoveName: 'Stone Edge', speed: 120, jumpForce: 525, attackCooldown: 1.5, width: 68, height: 86 },
  8: { id: 'arceus', name: 'Arceus', world: 8, typeLabel: 'Normal · Mythic', maxHp: 18, primaryColor: '#f8fafc', secondaryColor: '#facc15', accentColor: '#a855f7', projectileName: 'Acid Spray', phase2MoveName: 'Rock Tomb', speed: 124, jumpForce: 520, attackCooldown: 1.38, width: 74, height: 88 },
};

export interface LevelDef {
  world: number;
  stage: number;
  id: string;
  name: string;
  theme: LevelTheme;
  cols: number;
  rows: number;
  timeLimit: number;
  grid: TileMeta[][];
  coins: Array<{ col: number; row: number }>;
  enemies: EnemySpawn[];
  platforms: MovingPlatformDef[];
  fireBars: FireBarDef[];
  spawnCol: number;
  spawnRow: number;
  flagCol?: number;
  bossCol?: number;
  axeCol?: number;
  bridgeStartCol?: number;
  bridgeEndCol?: number;
  bridgeRow?: number;
  boss?: BossSpec;
  pipeRoutes?: PipeRoute[];
  warpZone?: WarpZoneDef;
}

export interface HudSnapshot {
  mode: GameMode;
  score: number;
  highScore: number;
  coins: number;
  lives: number;
  world: number;
  stage: number;
  levelId: string;
  levelName: string;
  theme: LevelTheme;
  timeLeft: number;
  pokemonId: PokemonId;
  evoStage: EvolutionStage;
  evoStages: Record<PokemonId, EvolutionStage>;
  isMega: boolean;
  megaVariant: MegaVariant;
  hasMega: boolean;
  canTriggerMega: boolean;
  megaTimer: number;
  megaDuration: number;
  megaCharge: number;
  megaStones: number;
  starTimer: number;
  bossName: string | null;
  bossType: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: number;
  bossMoveName: string | null;
  bossDefeated: boolean;
  inBossArena: boolean;
  playerHp: number;
  playerMaxHp: number;
  inBonusRoom: boolean;
  nearPipeHint: boolean;
  muted: boolean;
  clearedLevels: string[];
  stageBonus: number;
  megaBannerText: string | null;
  megaBannerImage: string | null;
  activePowerName: string;
}

export const TILE_SIZE = 44;
export const LEVEL_ROWS = 15;
export const WORLD_HEIGHT = TILE_SIZE * LEVEL_ROWS;
export const MEGA_DURATION = 15;
export const STAR_DURATION = 10;
