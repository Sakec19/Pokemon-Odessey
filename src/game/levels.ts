import {
  BOSS_SPECS,
  BlockLoot,
  EnemyKind,
  EnemySpawn,
  FireBarDef,
  LEVEL_ROWS,
  LevelDef,
  LevelTheme,
  MovingPlatformDef,
  PipeRoute,
  TileMeta,
  TileType,
  WarpZoneDef,
} from './types';

function makeGrid(cols: number, fill: TileType = 'empty'): TileMeta[][] {
  return Array.from({ length: LEVEL_ROWS }, () =>
    Array.from({ length: cols }, () => ({ type: fill }))
  );
}

function setTile(
  grid: TileMeta[][],
  col: number,
  row: number,
  type: TileType,
  loot?: BlockLoot,
  lootCount?: number
): void {
  if (row < 0 || row >= grid.length) return;
  if (col < 0 || col >= grid[0].length) return;
  grid[row][col] = loot ? { type, loot, lootCount } : { type };
}

function fillRect(
  grid: TileMeta[][],
  c0: number,
  r0: number,
  w: number,
  h: number,
  type: TileType
): void {
  for (let r = r0; r < r0 + h; r++) {
    for (let c = c0; c < c0 + w; c++) {
      setTile(grid, c, r, type);
    }
  }
}

function addPipe(
  grid: TileMeta[][],
  col: number,
  topRow: number,
  bottomRow: number,
  withBellsprout?: EnemySpawn[]
): void {
  setTile(grid, col, topRow, 'pipe_tl');
  setTile(grid, col + 1, topRow, 'pipe_tr');
  for (let r = topRow + 1; r <= bottomRow; r++) {
    setTile(grid, col, r, 'pipe_bl');
    setTile(grid, col + 1, r, 'pipe_br');
  }
  if (withBellsprout) {
    withBellsprout.push({
      kind: 'bellsprout',
      col: col + 0.5,
      row: topRow,
      pipeTopRow: topRow,
    });
  }
}

function addStairs(
  grid: TileMeta[][],
  startCol: number,
  baseRow: number,
  height: number,
  ascending: boolean,
  tile: TileType = 'hard'
): void {
  for (let i = 0; i < height; i++) {
    const h = ascending ? i + 1 : height - i;
    fillRect(grid, startCol + i, baseRow - h + 1, 1, h, tile);
  }
}

function addCoinArc(
  coins: Array<{ col: number; row: number }>,
  startCol: number,
  endCol: number,
  baseRow: number,
  peakHeight: number
): void {
  const span = Math.max(1, endCol - startCol);
  for (let c = startCol; c <= endCol; c++) {
    const t = (c - startCol) / span;
    const arc = Math.sin(t * Math.PI) * peakHeight;
    coins.push({ col: c, row: Math.round(baseRow - arc) });
  }
}

// Deterministic seeded RNG so every one of the 32 levels is identical and fair on every playthrough
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEVEL_NAMES: Record<string, string> = {
  '1-1': 'Viridian Meadows',
  '1-2': 'Mt. Moon Caverns',
  '1-3': 'Canopy Sky Bridges',
  '1-4': 'Bell Tower Citadel',
  '2-1': 'Cerulean Plains',
  '2-2': 'Sunken Route Trench',
  '2-3': 'Nugget Wind Bridges',
  '2-4': 'Cascade Fortress',
  '3-1': 'Vermilion Sunset',
  '3-2': 'Ilex Dusk Trail',
  '3-3': 'Cloudstone Viaduct',
  '3-4': 'Rock Tunnel Keep',
  '4-1': 'Celadon Outskirts',
  '4-2': 'Diglett Sub-Tunnel',
  '4-3': 'Petal Drift Heights',
  '4-4': 'Safari Stronghold',
  '5-1': 'Fuchsia Coastline',
  '5-2': 'Saffron Outer Road',
  '5-3': 'Skyline Cannonway',
  '5-4': 'Blackthorn Spire',
  '6-1': 'Cinnabar Ridges',
  '6-2': 'Magma Conduit Way',
  '6-3': 'Highland Gale Span',
  '6-4': 'Terminus Bastion',
  '7-1': 'Indigo Plateau Gate',
  '7-2': 'Whirl Island Depths',
  '7-3': 'Starfall Overpass',
  '7-4': 'Mewtwo Throne Keep',
  '8-1': 'Victory Road Sprint',
  '8-2': 'Champion Pipeworks',
  '8-3': 'Final Ascent Bridges',
  '8-4': 'Hall of Origin',
};

// Classic SMB theme schedule matching every world & stage 1-1 through 8-4
const STAGE_THEME: Record<string, LevelTheme> = {
  '1-1': 'overworld', '1-2': 'underground', '1-3': 'athletic', '1-4': 'castle',
  '2-1': 'overworld', '2-2': 'water',       '2-3': 'athletic', '2-4': 'castle',
  '3-1': 'overworld', '3-2': 'overworld',   '3-3': 'athletic', '3-4': 'castle',
  '4-1': 'overworld', '4-2': 'underground', '4-3': 'athletic', '4-4': 'castle',
  '5-1': 'overworld', '5-2': 'overworld',   '5-3': 'athletic', '5-4': 'castle',
  '6-1': 'overworld', '6-2': 'overworld',   '6-3': 'athletic', '6-4': 'castle',
  '7-1': 'overworld', '7-2': 'water',       '7-3': 'athletic', '7-4': 'castle',
  '8-1': 'overworld', '8-2': 'overworld',   '8-3': 'athletic', '8-4': 'castle',
};

// Hand-crafted faithful classic Super Mario Bros. 1-1 layout
function buildLevel1_1(): LevelDef {
  const cols = 212;
  const grid = makeGrid(cols, 'empty');
  const coins: Array<{ col: number; row: number }> = [];
  const enemies: EnemySpawn[] = [];
  const platforms: MovingPlatformDef[] = [];
  const fireBars: FireBarDef[] = [];

  // Ground (rows 13-14) with authentic SMB 1-1 pits
  fillRect(grid, 0, 13, 69, 2, 'ground');
  fillRect(grid, 71, 13, 15, 2, 'ground');
  fillRect(grid, 89, 13, 64, 2, 'ground');
  fillRect(grid, 155, 13, 57, 2, 'ground');

  // Opening iconic ? block cluster
  setTile(grid, 16, 9, 'question', 'coin');
  setTile(grid, 20, 9, 'brick');
  setTile(grid, 21, 9, 'question', 'power'); // First Evolution Stone / Power-up!
  setTile(grid, 22, 9, 'brick');
  setTile(grid, 23, 9, 'question', 'coin');
  setTile(grid, 24, 9, 'brick');
  setTile(grid, 22, 5, 'question', 'mega'); // High reward Mega Stone!

  // 4 ascending pipes (classic SMB 1-1 rhythm)
  addPipe(grid, 28, 11, 12);
  addPipe(grid, 38, 10, 12, enemies);
  addPipe(grid, 46, 9, 12, enemies);
  addPipe(grid, 57, 9, 12, enemies);

  // Hidden 1-Up block near pit
  setTile(grid, 64, 8, 'question', 'oneup');

  // Post-pit elevated blocks & coin row
  setTile(grid, 77, 9, 'brick');
  setTile(grid, 78, 9, 'question', 'power');
  setTile(grid, 79, 9, 'brick');
  fillRect(grid, 80, 5, 8, 1, 'brick');
  addCoinArc(coins, 80, 87, 3.8, 0.5);

  fillRect(grid, 91, 5, 3, 1, 'brick');
  setTile(grid, 94, 5, 'question', 'coin');
  setTile(grid, 94, 9, 'brick', 'multi_coin', 6);

  setTile(grid, 100, 9, 'brick');
  setTile(grid, 101, 9, 'brick', 'star'); // Rainbow Wing Star!

  setTile(grid, 106, 9, 'question', 'coin');
  setTile(grid, 109, 9, 'question', 'coin');
  setTile(grid, 109, 5, 'question', 'power');
  setTile(grid, 112, 9, 'question', 'coin');

  setTile(grid, 118, 9, 'brick');
  fillRect(grid, 121, 5, 3, 1, 'brick');
  setTile(grid, 128, 5, 'brick');
  setTile(grid, 129, 5, 'question', 'coin');
  setTile(grid, 130, 5, 'question', 'mega');
  setTile(grid, 131, 5, 'brick');
  fillRect(grid, 129, 9, 2, 1, 'brick');

  // Classic double pyramids
  addStairs(grid, 134, 12, 4, true);
  addStairs(grid, 140, 12, 4, false);

  addStairs(grid, 148, 12, 4, true);
  fillRect(grid, 152, 9, 1, 4, 'hard');
  addStairs(grid, 155, 12, 4, false);

  // Final stretch pipes + blocks
  addPipe(grid, 163, 11, 12);
  fillRect(grid, 168, 9, 2, 1, 'brick');
  setTile(grid, 170, 9, 'question', 'coin');
  setTile(grid, 171, 9, 'brick');
  addPipe(grid, 179, 11, 12, enemies);

  // Grand flagpole staircase
  addStairs(grid, 181, 12, 8, true);
  fillRect(grid, 189, 5, 1, 8, 'hard');
  // Flag base block
  setTile(grid, 198, 12, 'hard');

  // Iconic first Rattata + patrols
  enemies.push(
    { kind: 'rattata', col: 22, row: 12 },
    { kind: 'rattata', col: 41, row: 12 },
    { kind: 'rattata', col: 51, row: 12 },
    { kind: 'rattata', col: 53, row: 12 },
    { kind: 'rattata', col: 80, row: 4 },
    { kind: 'rattata', col: 82, row: 4 },
    { kind: 'rattata', col: 97, row: 12 },
    { kind: 'rattata', col: 99, row: 12 },
    { kind: 'shuckle', col: 107, row: 12 },
    { kind: 'rattata', col: 114, row: 12 },
    { kind: 'rattata', col: 116, row: 12 },
    { kind: 'rattata', col: 124, row: 12 },
    { kind: 'rattata', col: 126, row: 12 },
    { kind: 'shuckle', col: 129, row: 12 },
    { kind: 'rattata', col: 174, row: 12 },
    { kind: 'rattata', col: 176, row: 12 }
  );

  // Guide coin arcs
  addCoinArc(coins, 69, 71, 10, 1.5);
  addCoinArc(coins, 148, 155, 7, 1.2);

  return {
    world: 1,
    stage: 1,
    id: '1-1',
    name: LEVEL_NAMES['1-1'],
    theme: 'overworld',
    cols,
    rows: LEVEL_ROWS,
    timeLimit: 400,
    grid,
    coins,
    enemies,
    platforms,
    fireBars,
    spawnCol: 3,
    spawnRow: 12,
    flagCol: 198,
  };
}

// Hand-crafted faithful classic 1-2 Underground cavern
function buildLevel1_2(): LevelDef {
  const cols = 218;
  const grid = makeGrid(cols, 'empty');
  const coins: Array<{ col: number; row: number }> = [];
  const enemies: EnemySpawn[] = [];
  const platforms: MovingPlatformDef[] = [];
  const fireBars: FireBarDef[] = [];

  // Floor with cavern gaps
  fillRect(grid, 0, 13, 80, 2, 'ground');
  fillRect(grid, 83, 13, 37, 2, 'ground');
  fillRect(grid, 123, 13, 95, 2, 'ground');

  // Cavern brick ceiling (classic 1-2 look + open shaft above lift to reach ceiling run!)
  fillRect(grid, 0, 0, 1, 13, 'brick');
  fillRect(grid, 6, 1, 145, 1, 'brick');

  // Opening 5 ? blocks
  for (let c = 10; c <= 14; c++) {
    setTile(grid, c, 9, 'question', c === 10 ? 'power' : 'coin');
  }

  // Pillars & coin vaults
  fillRect(grid, 17, 11, 1, 2, 'hard');
  fillRect(grid, 19, 10, 1, 3, 'hard');
  fillRect(grid, 21, 9, 1, 4, 'hard');
  fillRect(grid, 23, 9, 1, 4, 'hard');
  fillRect(grid, 25, 9, 1, 4, 'hard');
  fillRect(grid, 27, 9, 1, 4, 'hard');
  setTile(grid, 29, 9, 'question', 'mega');

  fillRect(grid, 39, 9, 1, 4, 'brick');
  fillRect(grid, 40, 8, 4, 1, 'brick');
  fillRect(grid, 44, 9, 1, 4, 'brick');
  addCoinArc(coins, 40, 43, 6, 0.5);

  fillRect(grid, 49, 6, 8, 1, 'brick');
  fillRect(grid, 58, 9, 6, 1, 'brick');
  setTile(grid, 61, 9, 'question', 'power');
  addCoinArc(coins, 50, 56, 4.5, 0.4);

  fillRect(grid, 68, 9, 8, 1, 'brick');
  fillRect(grid, 68, 5, 8, 1, 'brick');
  addCoinArc(coins, 69, 75, 7.5, 0);

  // Underground ascending warp pipes with Bellsprout
  addPipe(grid, 103, 10, 12, enemies);
  addPipe(grid, 109, 9, 12, enemies);
  addPipe(grid, 115, 11, 12, enemies);

  // Moving cavern lifts near end (second lift rises straight beside the secret ceiling run!)
  platforms.push({ col: 138, row: 9, widthTiles: 3, axis: 'y', rangePx: 110, speed: 1.5 });
  platforms.push({ col: 152, row: 6.5, widthTiles: 3, axis: 'y', rangePx: 140, speed: 1.4 });
  coins.push(
    { col: 153, row: 2 },
    { col: 155, row: 1 },
    { col: 157, row: 1 }
  );

  setTile(grid, 145, 7, 'question', 'star');
  addStairs(grid, 162, 12, 6, true, 'hard');
  fillRect(grid, 168, 7, 2, 6, 'hard');
  setTile(grid, 179, 12, 'hard');

  // Secret ceiling run (row 2 keeps even Mega forms fully visible above the flagpole)
  // Classic SMB 1-2 bonus coin stash along the top of the cavern ceiling
  fillRect(grid, 156, 2, 56, 1, 'brick');
  for (let c = 160; c <= 190; c += 2) {
    coins.push({ col: c, row: 1 });
  }

  // Classic 1-2 Secret Warp Zone chamber past the flagpole arch
  fillRect(grid, 194, 2, 2, 11, 'brick'); // Left cavern wall
  fillRect(grid, 216, 1, 2, 12, 'brick'); // Right cavern wall
  addPipe(grid, 198, 10, 12); // Pipe -> World 4-1
  addPipe(grid, 204, 10, 12); // Pipe -> World 3-1
  addPipe(grid, 210, 10, 12); // Pipe -> World 2-1

  const warpZone: WarpZoneDef = {
    text: 'WELCOME TO WARP ZONE!',
    leftWallCol: 195,
    rightWallCol: 216,
    ceilingRow: 2,
    floorRow: 13,
    textRow: 5.5,
    labelRow: 8.6,
    pipes: [
      { col: 198, topRow: 10, label: '4', targetWorld: 4, targetStage: 1 },
      { col: 204, topRow: 10, label: '3', targetWorld: 3, targetStage: 1 },
      { col: 210, topRow: 10, label: '2', targetWorld: 2, targetStage: 1 },
    ],
  };

  enemies.push(
    { kind: 'rattata', col: 16, row: 12 },
    { kind: 'rattata', col: 33, row: 12 },
    { kind: 'shuckle', col: 46, row: 12 },
    { kind: 'shuckle', col: 48, row: 12 },
    { kind: 'geodude', col: 62, row: 12 },
    { kind: 'rattata', col: 72, row: 12 },
    { kind: 'rattata', col: 74, row: 12 },
    { kind: 'shellder', col: 88, row: 12 },
    { kind: 'geodude', col: 95, row: 12 },
    { kind: 'rattata', col: 128, row: 12 },
    { kind: 'shuckle', col: 132, row: 12 },
    { kind: 'zubat', col: 147, row: 7 }
  );

  return {
    world: 1,
    stage: 2,
    id: '1-2',
    name: LEVEL_NAMES['1-2'],
    theme: 'underground',
    cols,
    rows: LEVEL_ROWS,
    timeLimit: 400,
    grid,
    coins,
    enemies,
    platforms,
    fireBars,
    spawnCol: 3,
    spawnRow: 12,
    flagCol: 179,
    warpZone,
    pipeRoutes: warpZone.pipes.map((p) => ({
      entryCol: p.col,
      entryTopRow: p.topRow,
      exitCol: p.col,
      exitTopRow: p.topRow,
      label: p.label,
      targetWorld: p.targetWorld,
      targetStage: p.targetStage,
    })),
  };
}

// Hand-crafted faithful classic 1-3 Athletic Sky Bridges
function buildLevel1_3(): LevelDef {
  const cols = 176;
  const grid = makeGrid(cols, 'empty');
  const coins: Array<{ col: number; row: number }> = [];
  const enemies: EnemySpawn[] = [];
  const platforms: MovingPlatformDef[] = [];
  const fireBars: FireBarDef[] = [];

  fillRect(grid, 0, 13, 18, 2, 'ground');
  fillRect(grid, 140, 13, 36, 2, 'ground');

  const cloudSpans: Array<[number, number, number]> = [
    [20, 10, 6],
    [29, 7, 5],
    [37, 10, 7],
    [47, 6, 4],
    [54, 11, 6],
    [62, 8, 6],
    [71, 5, 5],
    [79, 9, 6],
    [89, 11, 6],
    [98, 8, 5],
    [106, 5, 5],
    [114, 9, 6],
    [125, 11, 5],
    [133, 8, 5],
  ];
  for (const [c, r, w] of cloudSpans) {
    fillRect(grid, c, r, w, 1, 'cloud_plat');
    addCoinArc(coins, c + 1, c + w - 2, r - 2.3, 0.8);
  }

  setTile(grid, 31, 3, 'question', 'power');
  setTile(grid, 64, 4, 'question', 'mega');
  setTile(grid, 108, 1, 'question', 'power');

  platforms.push(
    { col: 85, row: 7, widthTiles: 3, axis: 'x', rangePx: 110, speed: 1.5 },
    { col: 121, row: 8, widthTiles: 3, axis: 'y', rangePx: 95, speed: 1.6 }
  );

  addStairs(grid, 145, 12, 7, true);
  setTile(grid, 162, 12, 'hard');

  enemies.push(
    { kind: 'shellder', col: 23, row: 9 },
    { kind: 'zubat', col: 39, row: 8 },
    { kind: 'rattata', col: 56, row: 10 },
    { kind: 'shellder', col: 65, row: 7 },
    { kind: 'zubat', col: 81, row: 7 },
    { kind: 'shuckle', col: 92, row: 10 },
    { kind: 'shellder', col: 117, row: 8 },
    { kind: 'zubat', col: 135, row: 6 }
  );

  return {
    world: 1,
    stage: 3,
    id: '1-3',
    name: LEVEL_NAMES['1-3'],
    theme: 'athletic',
    cols,
    rows: LEVEL_ROWS,
    timeLimit: 300,
    grid,
    coins,
    enemies,
    platforms,
    fireBars,
    spawnCol: 3,
    spawnRow: 12,
    flagCol: 162,
  };
}

// 8 Distinct Classic SMB-Inspired Castle Builders (1-4 through 8-4)
function buildCastleLevel(world: number): LevelDef {
  const id = `${world}-4`;
  const boss = BOSS_SPECS[world];
  const cols =
    world === 1 ? 152 :
    world === 2 ? 160 :
    world === 3 ? 164 :
    world === 4 ? 176 :
    world === 5 ? 174 :
    world === 6 ? 150 : // Compact, intense counter-rotating firebar sprint (classic 6-4!)
    world === 7 ? 186 : // Grand triple-tier labyrinth maze (classic 7-4!)
    208;                // Ultimate multi-act marathon finale (classic 8-4!)
  const grid = makeGrid(cols, 'empty');
  const coins: Array<{ col: number; row: number }> = [];
  const enemies: EnemySpawn[] = [];
  const platforms: MovingPlatformDef[] = [];
  const fireBars: FireBarDef[] = [];

  // Full castle stone ceiling & lava floor baseline
  fillRect(grid, 0, 0, cols, 2, 'hard');
  fillRect(grid, 0, 13, cols, 2, 'lava');

  // Safe starting stone ledge (spawnCol: 3, spawnRow: 9 stands flush on row 9!)
  fillRect(grid, 0, 11, 18, 4, 'hard');
  fillRect(grid, 0, 9, 6, 2, 'hard');
  setTile(grid, 10, 7, 'question', 'power');
  setTile(grid, 14, 7, 'question', 'mega');

  const arenaStart = cols - 30;

  if (world === 1) {
    // 1-4 (Ho-Oh · Bell Tower Citadel): Classic linear intro castle — clean lava hops & slow single Fire Bars (no Podoboos)
    fillRect(grid, 18, 11, 8, 4, 'hard');
    fillRect(grid, 26, 12, 5, 1, 'bridge'); // Introductory low lava bridge
    fillRect(grid, 31, 10, 12, 5, 'hard');
    fireBars.push({ col: 37, row: 10, length: 4, speed: 1.05, phase: 0 });
    addCoinArc(coins, 34, 40, 8.2, 0.8);

    // Rising & dropping stepping-stone corridor
    fillRect(grid, 43, 12, 6, 1, 'bridge');
    fillRect(grid, 49, 10, 9, 5, 'hard');
    setTile(grid, 53, 6, 'question', 'coin');
    fillRect(grid, 61, 10, 8, 5, 'hard');
    fireBars.push({ col: 65, row: 10, length: 4, speed: -1.15, phase: 1.2 });

    // Low-ceiling duck/hop corridor with hanging Fire Bar
    fillRect(grid, 72, 11, 22, 4, 'hard');
    fillRect(grid, 76, 5, 14, 2, 'hard');
    fireBars.push({ col: 83, row: 6, length: 3, speed: 1.15, phase: 0.6 });
    enemies.push({ kind: 'rattata', col: 86, row: 10 });
    addCoinArc(coins, 75, 90, 9, 0.5);

    // Final slow twin pillar bridge into Ho-Oh's arena
    fillRect(grid, 97, 10, 7, 5, 'hard');
    fireBars.push({ col: 100, row: 10, length: 4, speed: 1.2, phase: 2.1 });
    fillRect(grid, 104, 11, 6, 1, 'bridge');
    fillRect(grid, 110, 10, arenaStart - 110, 5, 'hard');
    setTile(grid, 114, 6, 'question', 'power');
    fireBars.push({ col: 118, row: 10, length: 4, speed: -1.1, phase: 0.3 });
  } else if (world === 2) {
    // 2-4 (Gyarados · Cascade Fortress): Classic vertical hydro-leap debut with leaping Magikarp + upper coin gallery
    fillRect(grid, 18, 10, 7, 5, 'hard');
    // Hydro Pit 1 with leaping Magikarp
    enemies.push({ kind: 'magikarp', col: 27, row: 13 });
    fillRect(grid, 29, 10, 10, 5, 'hard');
    addCoinArc(coins, 24, 30, 8.0, 1.1);

    // Hydro Pit 2 with twin Magikarp leaps & narrow islands
    fillRect(grid, 42, 11, 4, 4, 'hard');
    enemies.push({ kind: 'magikarp', col: 40, row: 13 }, { kind: 'magikarp', col: 48, row: 13 });
    fillRect(grid, 50, 10, 10, 5, 'hard');
    fireBars.push({ col: 55, row: 10, length: 4, speed: -1.25, phase: 0.8 });

    // Twin-tier upper bonus coin shelf vs lower fire-bar walkway
    fillRect(grid, 63, 11, 28, 4, 'hard');
    fillRect(grid, 68, 7, 18, 1, 'hard');
    addCoinArc(coins, 69, 85, 5.8, 0.25);
    setTile(grid, 65, 7, 'question', 'power');
    fireBars.push({ col: 72, row: 7, length: 3, speed: 1.35, phase: 0 });
    fireBars.push({ col: 82, row: 7, length: 3, speed: -1.35, phase: 1.5 });
    enemies.push({ kind: 'shellder', col: 76, row: 10 });

    // Dual lift river crossing with leaping Magikarp
    platforms.push({ col: 94, row: 10, widthTiles: 3, axis: 'y', rangePx: 66, speed: 1.45 });
    enemies.push({ kind: 'magikarp', col: 98, row: 13 });
    fillRect(grid, 100, 10, 7, 5, 'hard');
    platforms.push({ col: 110, row: 9, widthTiles: 3, axis: 'y', rangePx: 70, speed: 1.55 });
    enemies.push({ kind: 'magikarp', col: 115, row: 13 });
    fillRect(grid, 117, 10, arenaStart - 117, 5, 'hard');
    fireBars.push({ col: 122, row: 10, length: 4, speed: 1.3, phase: 1.1 });
  } else if (world === 3) {
    // 3-4 (Raikou · Rock Tunnel Keep): Dense tightly spaced double-Firebar corridors & stepping blocks
    fillRect(grid, 18, 10, 8, 5, 'hard');
    // Paired tight Fire Bar hallway 1
    fillRect(grid, 28, 11, 26, 4, 'hard');
    fillRect(grid, 33, 6, 16, 1, 'hard');
    fireBars.push(
      { col: 34, row: 11, length: 4, speed: 1.45, phase: 0 },
      { col: 41, row: 6, length: 4, speed: -1.45, phase: 1.6 },
      { col: 48, row: 11, length: 4, speed: 1.45, phase: 0.8 }
    );
    addCoinArc(coins, 35, 47, 4.2, 0.2);

    // Tight rhythmic pillar hops with overhead Fire Bars
    for (let i = 0; i < 4; i++) {
      const px = 57 + i * 9;
      fillRect(grid, px, 10, 5, 5, 'hard');
      if (i % 2 === 1) {
        fireBars.push({ col: px + 2, row: 10, length: 4, speed: i === 1 ? 1.55 : -1.55, phase: i * 1.1 });
      } else {
        enemies.push({ kind: 'slugma', col: px + 6, row: 13 });
      }
    }

    // Paired tight Fire Bar hallway 2 + Geodude guard
    fillRect(grid, 93, 11, 28, 4, 'hard');
    setTile(grid, 102, 7, 'question', 'mega');
    fireBars.push(
      { col: 99, row: 11, length: 5, speed: -1.5, phase: 0.4 },
      { col: 107, row: 11, length: 4, speed: 1.5, phase: 2.0 },
      { col: 115, row: 11, length: 5, speed: -1.5, phase: 1.0 }
    );
    enemies.push({ kind: 'geodude', col: 111, row: 10 });

    // Final bridge run into Raikou's arena
    fillRect(grid, 121, 10, arenaStart - 121, 5, 'hard');
    addCoinArc(coins, 124, 130, 7.5, 1.0);
  } else if (world === 4) {
    // 4-4 (Articuno · Safari Stronghold): Famous First Maze Castle — dual branching Upper vs Lower corridors!
    // Fork 1 (cols 22..68): Upper route = clean reward path; Lower route = longer Fire Bar & Slugma gauntlet
    fillRect(grid, 18, 10, 6, 5, 'hard');
    fillRect(grid, 24, 11, 46, 4, 'hard');
    fillRect(grid, 28, 7, 36, 1, 'hard'); // Floor divider splitting Upper & Lower lanes!
    fillRect(grid, 28, 2, 1, 2, 'hard');  // Iconic archway entry frame
    fillRect(grid, 64, 2, 1, 2, 'hard');
    // Upper safe coin corridor (correct classic 4-4 path!)
    for (let cx = 32; cx <= 58; cx += 3) coins.push({ col: cx, row: 6 });
    setTile(grid, 25, 7, 'question', 'power');
    // Lower hazard detour corridor
    fireBars.push(
      { col: 36, row: 11, length: 3, speed: 1.5, phase: 0 },
      { col: 46, row: 11, length: 3, speed: -1.5, phase: 1.5 },
      { col: 56, row: 11, length: 3, speed: 1.5, phase: 0.7 }
    );
    enemies.push({ kind: 'shuckle', col: 41, row: 10 }, { kind: 'rattata', col: 51, row: 10 });

    // Central Maze Checkpoint Pit
    platforms.push({ col: 73, row: 10, widthTiles: 3, axis: 'x', rangePx: 64, speed: 1.55 });
    enemies.push({ kind: 'slugma', col: 76, row: 13 });
    fillRect(grid, 82, 10, 6, 5, 'hard');

    // Fork 2 (cols 88..134): Classic flip! Lower bridge lane = calm, Upper shelf = fast fire-bar sprint
    fillRect(grid, 88, 11, 46, 4, 'hard');
    fillRect(grid, 92, 6, 36, 1, 'hard');
    fireBars.push(
      { col: 98, row: 6, length: 3, speed: -1.6, phase: 0.5 },
      { col: 110, row: 6, length: 4, speed: 1.6, phase: 1.8 },
      { col: 122, row: 6, length: 3, speed: -1.6, phase: 0.9 }
    );
    setTile(grid, 89, 7, 'question', 'mega');
    addCoinArc(coins, 95, 125, 9.5, 0.2);
    enemies.push({ kind: 'cubone', col: 104, row: 10 });

    // Exit shaft leading smoothly into Articuno's arena
    fillRect(grid, 134, 10, arenaStart - 134, 5, 'hard');
    fireBars.push({ col: 140, row: 10, length: 4, speed: 1.5, phase: 0.2 });
  } else if (world === 5) {
    // 5-4 (Dragonite · Blackthorn Spire): Grand Continuous Lava River with Moving Lifts & frequent Slugmas!
    fillRect(grid, 18, 10, 8, 5, 'hard');

    // Wide Lava River Act 1 — alternating lifts threading between Slugmas & floating pillars
    platforms.push({ col: 29, row: 10, widthTiles: 3, axis: 'y', rangePx: 72, speed: 1.6 });
    enemies.push({ kind: 'slugma', col: 33, row: 13 });
    fillRect(grid, 35, 10, 5, 5, 'hard');
    fireBars.push({ col: 37, row: 10, length: 4, speed: 1.6, phase: 0 });

    platforms.push({ col: 44, row: 9, widthTiles: 3, axis: 'x', rangePx: 78, speed: 1.6 });
    enemies.push({ kind: 'slugma', col: 49, row: 13 });
    fillRect(grid, 51, 10, 5, 5, 'hard');
    platforms.push({ col: 58, row: 9, widthTiles: 3, axis: 'y', rangePx: 68, speed: 1.7 });
    enemies.push({ kind: 'slugma', col: 62, row: 13 });
    fillRect(grid, 64, 10, 5, 5, 'hard');
    setTile(grid, 66, 6, 'question', 'power');

    // Long bridge gauntlet with suspended overhead Fire Bars
    fillRect(grid, 71, 11, 20, 1, 'bridge');
    enemies.push({ kind: 'slugma', col: 76, row: 13 }, { kind: 'slugma', col: 85, row: 13 });
    setTile(grid, 77, 6, 'hard');
    setTile(grid, 84, 6, 'hard');
    fireBars.push(
      { col: 77, row: 6, length: 4, speed: -1.65, phase: 0.4 },
      { col: 84, row: 6, length: 4, speed: 1.65, phase: 1.9 }
    );
    addCoinArc(coins, 72, 90, 9.2, 0.8);

    // Final double lift canyon into Dragonite's spire
    fillRect(grid, 94, 10, 6, 5, 'hard');
    platforms.push({ col: 103, row: 9, widthTiles: 3, axis: 'y', rangePx: 74, speed: 1.75 });
    enemies.push({ kind: 'slugma', col: 108, row: 13 });
    fillRect(grid, 110, 10, 6, 5, 'hard');
    setTile(grid, 113, 6, 'question', 'mega');
    platforms.push({ col: 121, row: 10, widthTiles: 3, axis: 'x', rangePx: 112, speed: 1.7 });
    enemies.push({ kind: 'slugma', col: 128, row: 13 });
    fillRect(grid, 130, 10, arenaStart - 130, 5, 'hard');
  } else if (world === 6) {
    // 6-4 (Zygarde · Terminus Bastion): Compact, intense counter-rotating long Fire Bar gauntlet!
    fillRect(grid, 18, 11, 22, 4, 'hard');
    fillRect(grid, 22, 5, 1, 2, 'hard');
    fillRect(grid, 34, 5, 1, 2, 'hard');
    // Counter-rotating sweeping Fire Bars (tight opposite spins — classic 6-4!)
    fireBars.push(
      { col: 25, row: 11, length: 5, speed: 1.7, phase: 0 },
      { col: 32, row: 11, length: 5, speed: -1.7, phase: Math.PI / 2 }
    );
    addCoinArc(coins, 23, 35, 8.2, 0.4);

    // Narrow lava sprint with counter-rotating ceiling & floor bars
    fillRect(grid, 43, 10, 5, 5, 'hard');
    enemies.push({ kind: 'slugma', col: 41, row: 13 }, { kind: 'slugma', col: 50, row: 13 });
    fillRect(grid, 52, 11, 26, 4, 'hard');
    fillRect(grid, 58, 5, 14, 1, 'hard');
    fireBars.push(
      { col: 59, row: 5, length: 5, speed: -1.75, phase: 0.3 },
      { col: 65, row: 11, length: 5, speed: 1.75, phase: 1.6 },
      { col: 71, row: 5, length: 5, speed: -1.75, phase: 2.5 }
    );
    enemies.push({ kind: 'ferroseed', col: 68, row: 10 });

    // Final speed hall with rapid counter-bars & Mega refresh before Zygarde 10/50/100%
    fillRect(grid, 82, 11, 30, 4, 'hard');
    setTile(grid, 88, 7, 'question', 'mega');
    fireBars.push(
      { col: 86, row: 11, length: 5, speed: 1.85, phase: 0 },
      { col: 94, row: 11, length: 6, speed: -1.85, phase: 1.1 },
      { col: 103, row: 11, length: 5, speed: 1.85, phase: 2.2 }
    );
    addCoinArc(coins, 85, 105, 8.8, 0.4);
    fillRect(grid, 112, 10, arenaStart - 112, 5, 'hard');
  } else if (world === 7) {
    // 7-4 (Mewtwo · Mewtwo Throne Keep): Famous Triple-Tier Grand Labyrinth (3 stacked paths!)
    const buildTripleHall = (startC: number, len: number, safeTier: 0 | 1 | 2, hasMega = false) => {
      fillRect(grid, startC, 11, len, 4, 'hard');       // Bottom gallery (floor at row 11)
      fillRect(grid, startC + 3, 8, len - 6, 1, 'hard'); // Middle gallery (floor at row 8)
      fillRect(grid, startC + 3, 5, len - 6, 1, 'hard'); // Top gallery (floor at row 5)
      if (safeTier === 2) {
        for (let cx = startC + 6; cx < startC + len - 6; cx += 3) coins.push({ col: cx, row: 4 });
        fireBars.push({ col: startC + Math.floor(len / 2), row: 8, length: 3, speed: 1.7, phase: 0.4 });
        fireBars.push({ col: startC + Math.floor(len / 2), row: 11, length: 3, speed: -1.7, phase: 1.3 });
      } else if (safeTier === 1) {
        for (let cx = startC + 6; cx < startC + len - 6; cx += 3) coins.push({ col: cx, row: 7 });
        fireBars.push({ col: startC + Math.floor(len / 2), row: 5, length: 2, speed: -1.75, phase: 0 });
        fireBars.push({ col: startC + Math.floor(len / 2), row: 11, length: 3, speed: 1.75, phase: 1.1 });
      } else {
        for (let cx = startC + 6; cx < startC + len - 6; cx += 3) coins.push({ col: cx, row: 10 });
        fireBars.push({ col: startC + Math.floor(len / 2), row: 5, length: 2, speed: 1.8, phase: 0.8 });
        fireBars.push({ col: startC + Math.floor(len / 2), row: 8, length: 3, speed: -1.8, phase: 1.9 });
      }
      if (hasMega) setTile(grid, startC + 1, 7, 'question', 'mega');
    };

    // Labyrinth Chamber 1 (Middle safe!)
    buildTripleHall(20, 34, 1, false);
    // Lava shaft jump 1
    platforms.push({ col: 57, row: 10, widthTiles: 3, axis: 'y', rangePx: 66, speed: 1.7 });
    enemies.push({ kind: 'slugma', col: 61, row: 13 });

    // Labyrinth Chamber 2 (Top safe!)
    buildTripleHall(64, 34, 2, true);
    // Lava shaft jump 2
    platforms.push({ col: 101, row: 9, widthTiles: 3, axis: 'x', rangePx: 74, speed: 1.75 });
    enemies.push({ kind: 'slugma', col: 105, row: 13 });

    // Labyrinth Chamber 3 (Bottom safe!)
    buildTripleHall(109, 34, 0, false);
    enemies.push({ kind: 'cubone', col: 120, row: 10 });

    // Grand descending staircase approaching Mewtwo's Throne Keep
    fillRect(grid, 143, 10, arenaStart - 143, 5, 'hard');
    addStairs(grid, 144, 9, 3, false, 'hard');
    setTile(grid, 151, 6, 'question', 'power');
  } else {
    // 8-4 (Arceus · Hall of Origin): Grand 4-Act Marathon Finale Castle!
    // ACT 1: High-speed lava-pit sprint & wide moving chasm
    fillRect(grid, 18, 10, 8, 5, 'hard');
    enemies.push({ kind: 'slugma', col: 28, row: 13 });
    fillRect(grid, 30, 10, 7, 5, 'hard');
    fireBars.push({ col: 34, row: 10, length: 5, speed: 1.8, phase: 0 });
    platforms.push({ col: 43, row: 10, widthTiles: 3, axis: 'x', rangePx: 132, speed: 1.75 });
    enemies.push({ kind: 'slugma', col: 50, row: 13 });
    fillRect(grid, 53, 10, 9, 5, 'hard');
    setTile(grid, 57, 6, 'question', 'power');

    // ACT 2: Classic SMB 8-4 Pipe Conduit Room (overhead stone vault + green pipes + Bellsprout!)
    fillRect(grid, 64, 11, 34, 4, 'hard');
    fillRect(grid, 64, 2, 34, 2, 'hard');
    addPipe(grid, 68, 9, 10, enemies);
    addPipe(grid, 76, 8, 10, enemies);
    addPipe(grid, 84, 9, 10, enemies);
    addPipe(grid, 92, 8, 10);
    addCoinArc(coins, 70, 90, 6.8, 0.5);

    // ACT 3: Counter-Rotating Fire Bar Gauntlet Hall + Cubone (Hammer Bro!) Bridge Guard
    fillRect(grid, 100, 11, 36, 4, 'hard');
    fillRect(grid, 106, 5, 24, 1, 'hard');
    fireBars.push(
      { col: 107, row: 5, length: 5, speed: 1.85, phase: 0 },
      { col: 115, row: 11, length: 5, speed: -1.85, phase: 1.1 },
      { col: 123, row: 5, length: 5, speed: 1.85, phase: 2.2 },
      { col: 131, row: 11, length: 5, speed: -1.85, phase: 0.6 }
    );
    enemies.push({ kind: 'ferroseed', col: 118, row: 10 });

    // Wide final lava moat crossing + Mega Stone + Twin Cubone guards before Hall of Origin!
    platforms.push({ col: 141, row: 10, widthTiles: 3, axis: 'x', rangePx: 100, speed: 1.8 });
    enemies.push({ kind: 'slugma', col: 146, row: 13 });
    fillRect(grid, 149, 11, arenaStart - 149, 4, 'hard');
    setTile(grid, 154, 7, 'question', 'mega');
    addCoinArc(coins, 152, 168, 8.2, 0.6);
    enemies.push({ kind: 'cubone', col: 162, row: 10 }, { kind: 'cubone', col: 170, row: 10 });
  }

  // Iconic Boss Arena: Left ledge, long suspension Bridge over lava, Axe/Switch on right pillar, sanctuary floor beyond!
  const bridgeStartCol = arenaStart + 4;
  const bridgeEndCol = arenaStart + 18;
  const bridgeRow = 10;
  const axeCol = bridgeEndCol + 1;

  fillRect(grid, arenaStart, 10, 4, 5, 'hard');
  // Open lava under bridge
  fillRect(grid, bridgeStartCol, 13, bridgeEndCol - bridgeStartCol + 2, 2, 'lava');
  // Bridge planks
  fillRect(grid, bridgeStartCol, bridgeRow, bridgeEndCol - bridgeStartCol + 1, 1, 'bridge');
  // Small overhead safety block with bonus power-up
  setTile(grid, arenaStart + 2, 6, 'question', 'power');
  // Right sanctuary platform holding the Axe / Poké Switch
  fillRect(grid, axeCol, 10, 12, 5, 'hard');
  // Back wall closing off arena
  fillRect(grid, cols - 2, 2, 2, 13, 'hard');

  return {
    world,
    stage: 4,
    id,
    name: LEVEL_NAMES[id],
    theme: 'castle',
    cols,
    rows: LEVEL_ROWS,
    timeLimit: world === 8 ? 460 : 320 + world * 15,
    grid,
    coins,
    enemies,
    platforms,
    fireBars,
    spawnCol: 3,
    spawnRow: 9,
    bossCol: bridgeEndCol - 3,
    axeCol,
    bridgeStartCol,
    bridgeEndCol,
    bridgeRow,
    boss,
  };
}

// Faithful procedural generator for Worlds 2-8 Overworld, Underground, Water, and Athletic stages
function buildStandardStage(world: number, stage: number): LevelDef {
  const id = `${world}-${stage}`;
  const theme = STAGE_THEME[id] || 'overworld';
  const rng = mulberry32(world * 3137 + stage * 971);
  const baseCols = theme === 'athletic' ? 182 : theme === 'water' ? 170 : 196 + world * 4;
  const cols = theme === 'underground' ? baseCols + 28 : baseCols;
  const grid = makeGrid(cols, 'empty');
  const coins: Array<{ col: number; row: number }> = [];
  const enemies: EnemySpawn[] = [];
  const platforms: MovingPlatformDef[] = [];
  const fireBars: FireBarDef[] = [];

  if (theme === 'water') {
    // Classic SMB 2-2 & 7-2 underwater trench
    fillRect(grid, 0, 2, cols, 11, 'water_body');
    fillRect(grid, 0, 13, cols, 2, 'ground');
    fillRect(grid, 0, 0, cols, 1, 'brick');

    // Coral rock formations & pipes
    for (let c = 16; c < cols - 30; c += 15) {
      const rHeight = 2 + Math.floor(rng() * 3);
      fillRect(grid, c, 13 - rHeight, 3 + Math.floor(rng() * 3), rHeight, 'hard');
      if (rng() > 0.5) {
        const shelfRow = 4 + Math.floor(rng() * 3);
        fillRect(grid, c + 6, shelfRow, 4, 1, 'hard');
        setTile(grid, c + 8, shelfRow, 'question', rng() > 0.72 ? 'mega' : 'power');
      }
      addCoinArc(coins, c + 2, c + 8, 8.5 - (rng() * 3), 1.4);

      if (rng() > 0.25) {
        enemies.push({
          kind: rng() > 0.4 ? 'magikarp' : 'tentacool',
          col: c + 5,
          row: 5 + Math.floor(rng() * 5),
        });
      }
      if (world >= 7 && rng() > 0.55) {
        enemies.push({
          kind: 'tentacool',
          col: c + 11,
          row: 6 + Math.floor(rng() * 4),
        });
      }
    }

    // End pipe & stairs exiting water
    setTile(grid, 22, 8, 'question', 'power');
    setTile(grid, 64, 7, 'question', 'mega');
    fillRect(grid, cols - 28, 13, 28, 2, 'ground');
    addStairs(grid, cols - 26, 12, 6, true);
    setTile(grid, cols - 12, 12, 'hard');

    return {
      world,
      stage,
      id,
      name: LEVEL_NAMES[id],
      theme,
      cols,
      rows: LEVEL_ROWS,
      timeLimit: 380,
      grid,
      coins,
      enemies,
      platforms,
      fireBars,
      spawnCol: 3,
      spawnRow: 10,
      flagCol: cols - 12,
    };
  }

  if (theme === 'athletic') {
    // Classic x-3 Sky Bridges with ascending platforms, lifts, Zubat & Cubone escalations
    fillRect(grid, 0, 13, 18, 2, 'ground');
    fillRect(grid, cols - 30, 13, 30, 2, 'ground');

    let c = 20;
    let placedMega = false;
    while (c < cols - 36) {
      const span = 4 + Math.floor(rng() * 3);
      const r = 6 + Math.floor(rng() * 6);
      fillRect(grid, c, r, span, 1, 'cloud_plat');
      addCoinArc(coins, c, c + span - 1, r - 2.3, 0.7);

      if (rng() > 0.55 && r >= 7) {
        const isMega = !placedMega && c > cols * 0.35;
        if (isMega) placedMega = true;
        setTile(grid, c + Math.floor(span / 2), r - 4, 'question', isMega ? 'mega' : 'power');
      }

      // Enemy selection escalates authentically by World
      const roll = rng();
      const enemyKind: EnemyKind =
        world >= 5 && roll > 0.78
          ? 'cubone'
          : roll > 0.52
          ? 'zubat'
          : roll > 0.25
          ? 'shellder'
          : 'shuckle';
      if (span >= 5) {
        enemies.push({ kind: enemyKind, col: c + 2, row: r - 1 });
      }

      const gap = 3 + Math.floor(rng() * 2);
      if (rng() > 0.62) {
        platforms.push({
          col: c + span + 1,
          row: Math.max(5, Math.min(11, r)),
          widthTiles: 3,
          axis: rng() > 0.5 ? 'y' : 'x',
          rangePx: 75 + world * 6,
          speed: 1.45 + world * 0.1,
        });
        c += span + 7;
      } else {
        c += span + gap;
      }
    }

    if (!placedMega) {
      setTile(grid, 14, 9, 'question', 'mega');
    }

    addStairs(grid, cols - 27, 12, 7, true);
    setTile(grid, cols - 12, 12, 'hard');

    return {
      world,
      stage,
      id,
      name: LEVEL_NAMES[id],
      theme,
      cols,
      rows: LEVEL_ROWS,
      timeLimit: 320,
      grid,
      coins,
      enemies,
      platforms,
      fireBars,
      spawnCol: 3,
      spawnRow: 12,
      flagCol: cols - 12,
    };
  }

  // Overworld (x-1, 3-2, 5-2, 6-2, 8-2) & Underground (4-2)
  const isCavern = theme === 'underground';
  if (isCavern) {
    fillRect(grid, 6, 1, baseCols - 42, 1, 'brick');
    fillRect(grid, 0, 0, 1, 13, 'brick');
  }

  fillRect(grid, 0, 13, 22, 2, 'ground');
  setTile(grid, 12, 9, 'question', 'power');
  setTile(grid, 14, 9, 'brick');
  setTile(grid, 15, 9, 'question', 'coin');

  let c = 22;
  let placedMega = false;
  let placedStar = false;

  // Keep final pattern completely clear of the flagpole staircase (starts at baseCols - 28)
  const patternEndCol = isCavern ? baseCols - 52 : baseCols - 48;
  while (c < patternEndCol) {
    const pattern = Math.floor(rng() * 5);

    if (pattern === 0) {
      // Pipe gauntlet
      fillRect(grid, c, 13, 20, 2, 'ground');
      const h1 = 1 + Math.floor(rng() * 2);
      const h2 = 2 + Math.floor(rng() * 2);
      addPipe(grid, c + 3, 12 - h1, 12, rng() > 0.3 ? enemies : undefined);
      addPipe(grid, c + 12, 12 - h2, 12, enemies);
      enemies.push({ kind: world >= 4 ? 'geodude' : 'rattata', col: c + 8, row: 12 });
      c += 20;
    } else if (pattern === 1) {
      // Pit + Question/Brick bridge
      const pit = 3 + (world >= 6 ? 1 : 0);
      addCoinArc(coins, c - 1, c + pit, 9.5, 1.5);
      c += pit;
      fillRect(grid, c, 13, 16, 2, 'ground');
      const loot: BlockLoot = !placedMega && c > cols * 0.32 ? 'mega' : rng() > 0.72 ? 'power' : 'coin';
      if (loot === 'mega') placedMega = true;
      setTile(grid, c + 4, 9, 'brick');
      setTile(grid, c + 5, 9, 'question', loot);
      setTile(grid, c + 6, 9, 'brick');
      if (rng() > 0.45) {
        fillRect(grid, c + 5, 5, 5, 1, 'brick');
        addCoinArc(coins, c + 5, c + 9, 3.8, 0.3);
      }
      const ek: EnemyKind =
        world >= 5 && rng() > 0.65
          ? 'cubone'
          : world >= 3 && rng() > 0.65
          ? 'ferroseed'
          : rng() > 0.5
          ? 'shuckle'
          : 'rattata';
      enemies.push({ kind: ek, col: c + 9, row: 12 });
      if (world >= 3) {
        enemies.push({ kind: 'rattata', col: c + 12, row: 12 });
      }
      c += 16;
    } else if (pattern === 2) {
      // Poké-Cannon tower launching Voltorb missiles
      fillRect(grid, c, 13, 15, 2, 'ground');
      fillRect(grid, c + 6, 10, 1, 3, 'hard');
      setTile(grid, c + 6, 9, 'cannon');
      if (world >= 2) {
        enemies.push({ kind: 'voltorb', col: c + 6, row: 9 });
      }
      setTile(grid, c + 11, 9, 'question', !placedStar && rng() > 0.5 ? 'star' : 'coin');
      if (grid[9][c + 11].loot === 'star') placedStar = true;
      c += 15;
    } else if (pattern === 3) {
      // Pyramid hills
      fillRect(grid, c, 13, 18, 2, 'ground');
      addStairs(grid, c + 2, 12, 4, true);
      addStairs(grid, c + 9, 12, 4, false);
      addCoinArc(coins, c + 5, c + 9, 7.5, 1);
      enemies.push({ kind: world >= 6 ? 'cubone' : 'shellder', col: c + 14, row: 12 });
      c += 18;
    } else {
      // Long flat battle lane with high brick tier
      fillRect(grid, c, 13, 18, 2, 'ground');
      fillRect(grid, c + 3, 9, 7, 1, 'brick');
      setTile(grid, c + 6, 9, 'question', 'multi_coin', 5);
      enemies.push(
        { kind: 'rattata', col: c + 5, row: 8 },
        { kind: world >= 4 ? 'geodude' : 'shuckle', col: c + 11, row: 12 },
        { kind: world >= 5 ? 'zubat' : 'rattata', col: c + 15, row: world >= 5 ? 9 : 12 }
      );
      c += 18;
    }
  }

  if (!placedMega) {
    setTile(grid, 18, 5, 'question', 'mega');
  }

  // Final flagpole run
  fillRect(grid, c, 13, cols - c, 2, 'ground');
  addStairs(grid, baseCols - 28, 12, 8, true);
  fillRect(grid, baseCols - 20, 5, 1, 8, 'hard');
  setTile(grid, baseCols - 11, 12, 'hard');

  let warpZone: WarpZoneDef | undefined;
  let pipeRoutes: PipeRoute[] | undefined;
  if (isCavern) {
    const liftCol = baseCols - 34;
    fillRect(grid, liftCol - 2, 1, 6, 12, 'empty');
    platforms.push({ col: liftCol, row: 6.5, widthTiles: 3, axis: 'y', rangePx: 140, speed: 1.4 });
    coins.push(
      { col: liftCol + 1, row: 2 },
      { col: liftCol + 3, row: 1 },
      { col: liftCol + 5, row: 1 }
    );

    const warpLeftWall = baseCols + 4;
    const warpRightWall = cols - 2;
    fillRect(grid, baseCols - 30, 2, warpRightWall - 4 - (baseCols - 30), 1, 'brick');
    for (let cx = baseCols - 26; cx <= warpLeftWall - 4; cx += 2) {
      coins.push({ col: cx, row: 1 });
    }
    fillRect(grid, warpLeftWall, 2, 2, 11, 'brick');
    fillRect(grid, warpRightWall, 1, 2, 12, 'brick');

    const p1Col = warpLeftWall + 4;
    const p2Col = warpLeftWall + 10;
    const p3Col = warpLeftWall + 16;
    addPipe(grid, p1Col, 10, 12);
    addPipe(grid, p2Col, 10, 12);
    addPipe(grid, p3Col, 10, 12);

    warpZone = {
      text: 'WELCOME TO WARP ZONE!',
      leftWallCol: warpLeftWall + 1,
      rightWallCol: warpRightWall,
      ceilingRow: 2,
      floorRow: 13,
      textRow: 5.5,
      labelRow: 8.6,
      pipes: [
        { col: p1Col, topRow: 10, label: '8', targetWorld: 8, targetStage: 1 },
        { col: p2Col, topRow: 10, label: '7', targetWorld: 7, targetStage: 1 },
        { col: p3Col, topRow: 10, label: '6', targetWorld: 6, targetStage: 1 },
      ],
    };
    pipeRoutes = warpZone.pipes.map((p) => ({
      entryCol: p.col,
      entryTopRow: p.topRow,
      exitCol: p.col,
      exitTopRow: p.topRow,
      label: p.label,
      targetWorld: p.targetWorld,
      targetStage: p.targetStage,
    }));
  }

  return {
    world,
    stage,
    id,
    name: LEVEL_NAMES[id],
    theme,
    cols,
    rows: LEVEL_ROWS,
    timeLimit: world >= 8 ? 420 : 380,
    grid,
    coins,
    enemies,
    platforms,
    fireBars,
    spawnCol: 3,
    spawnRow: 12,
    flagCol: baseCols - 11,
    warpZone,
    pipeRoutes,
  };
}

function hasPipeHeadroom(grid: TileMeta[][], col: number, topRow: number): boolean {
  if (topRow < 2) return false;
  for (let r = topRow - 2; r < topRow; r++) {
    if (
      grid[r][col].type !== 'empty' ||
      grid[r][col + 1].type !== 'empty'
    ) {
      return false;
    }
  }
  return true;
}

function attachPipeRoutes(def: LevelDef): void {
  if (def.theme === 'castle' || def.theme === 'water') return;
  const maxSafeExitCol = (def.flagCol ?? def.cols - 12) - 8;
  const foundPipes: Array<{ col: number; topRow: number }> = [];
  for (let c = 2; c < def.cols - 2; c++) {
    for (let r = 2; r < LEVEL_ROWS - 1; r++) {
      if (
        def.grid[r][c].type === 'pipe_tl' &&
        def.grid[r][c + 1].type === 'pipe_tr' &&
        hasPipeHeadroom(def.grid, c, r)
      ) {
        foundPipes.push({ col: c, topRow: r });
      }
    }
  }
  if (foundPipes.length < 2) return;

  const routes: PipeRoute[] = [];
  if (def.id === '1-1') {
    // Classic SMB 1-1 secret underground coin room pipe (col 57 -> exits cleanly at col 163)
    const entry = foundPipes.find((p) => p.col === 57) ?? foundPipes[0];
    const exit = foundPipes.find((p) => p.col === 163) ?? foundPipes[foundPipes.length - 1];
    routes.push({
      entryCol: entry.col,
      entryTopRow: entry.topRow,
      exitCol: exit.col,
      exitTopRow: exit.topRow,
      label: '',
    });
  } else {
    const entry = foundPipes[0];
    const candidates = foundPipes.filter(
      (p) => p.col - entry.col >= 8 && p.col <= maxSafeExitCol
    );
    if (candidates.length > 0) {
      // Pick a balanced forward exit pipe (never teleporting past the entire stage)
      const preferred =
        candidates.find((p) => p.col - entry.col >= 18) ?? candidates[candidates.length - 1];
      routes.push({
        entryCol: entry.col,
        entryTopRow: entry.topRow,
        exitCol: preferred.col,
        exitTopRow: preferred.topRow,
        label: '',
      });
    }
  }

  const existingWarpRoutes = (def.pipeRoutes ?? []).filter((r) => r.targetWorld !== undefined);
  def.pipeRoutes = [...routes, ...existingWarpRoutes];
}

/**
 * Generates one of 5 distinct themed Bonus Pipe Vaults based on (world, stage)
 * so every Pipe Route feels fresh and rewarding instead of repeating the same room.
 * Exit via the right-side pipe to emerge from the matching exit pipe in the main stage.
 */
export function buildBonusRoomLevel(world: number, stage: number): LevelDef {
  const variant = (world * 3 + stage) % 5;
  const cols = variant === 0 || variant === 4 ? 34 : 36;
  const exitPipeCol = cols - 7;
  const grid = makeGrid(cols, 'empty');
  const coins: Array<{ col: number; row: number }> = [];
  const enemies: EnemySpawn[] = [];
  const platforms: MovingPlatformDef[] = [];
  const fireBars: FireBarDef[] = [];
  let theme: LevelTheme = 'underground';
  let name = 'Coin Treasury Vault';

  if (variant === 0) {
    // 0: Upgraded Coin Treasury Vault — twin brick steps, multi-coin + rewards + guards
    theme = 'underground';
    name = 'Coin Treasury Vault';
    fillRect(grid, 0, 13, cols, 2, 'ground');
    fillRect(grid, 0, 0, 2, 13, 'brick');
    fillRect(grid, cols - 2, 0, 2, 13, 'brick');
    fillRect(grid, 0, 1, cols, 1, 'brick');
    addPipe(grid, 2, 2, 4);

    // Twin stepped treasure vaults with coin arches
    fillRect(grid, 7, 11, 5, 2, 'brick');
    fillRect(grid, 13, 9, 7, 4, 'brick');
    fillRect(grid, 21, 11, 4, 2, 'brick');
    addCoinArc(coins, 7, 11, 8.5, 1.2);
    addCoinArc(coins, 13, 19, 6.2, 1.0);
    addCoinArc(coins, 21, 24, 8.5, 1.2);
    for (let c = 14; c <= 18; c++) coins.push({ col: c, row: 7 });

    setTile(grid, 9, 7, 'question', 'multi_coin', 5);
    setTile(grid, 14, 5, 'question', 'power');
    setTile(grid, 16, 5, 'question', 'mega');
    setTile(grid, 18, 5, 'question', 'oneup');
    enemies.push({ kind: 'rattata', col: 11, row: 10 }, { kind: 'rattata', col: 22, row: 10 });
  } else if (variant === 1) {
    // 1: Skyway Bonus Loft — bright sky room with moving lifts & cloud arcs
    theme = 'overworld';
    name = 'Skyway Bonus Loft';
    fillRect(grid, 0, 13, 8, 2, 'ground');
    fillRect(grid, cols - 10, 13, 10, 2, 'ground');
    fillRect(grid, 0, 0, 2, 13, 'hard');
    fillRect(grid, cols - 2, 0, 2, 13, 'hard');
    addPipe(grid, 2, 2, 4);

    platforms.push({ col: 10, row: 10, widthTiles: 3, axis: 'y', rangePx: 68, speed: 1.5 });
    platforms.push({ col: 19, row: 8, widthTiles: 3, axis: 'y', rangePx: 74, speed: 1.7 });
    fillRect(grid, 14, 9, 4, 1, 'cloud_plat');
    fillRect(grid, 14, 5, 5, 1, 'cloud_plat');
    addCoinArc(coins, 8, 13, 6.5, 1.5);
    addCoinArc(coins, 15, 22, 3.8, 0.8);
    addCoinArc(coins, 21, 25, 7.2, 1.2);

    setTile(grid, 14, 5, 'question', 'star');
    setTile(grid, 16, 5, 'question', 'mega');
    setTile(grid, 18, 5, 'question', 'power');
    setTile(grid, 23, 8, 'question', 'oneup');
    enemies.push({ kind: 'zubat', col: 17, row: 6 });
  } else if (variant === 2) {
    // 2: Crystal Pillar Vault — stepped pillars, horizontal lift over coin trench
    theme = 'underground';
    name = 'Crystal Pillar Vault';
    fillRect(grid, 0, 13, 9, 2, 'ground');
    fillRect(grid, 9, 13, 15, 2, 'ground');
    fillRect(grid, 24, 13, cols - 24, 2, 'ground');
    fillRect(grid, 0, 0, 2, 13, 'brick');
    fillRect(grid, cols - 2, 0, 2, 13, 'brick');
    fillRect(grid, 0, 1, cols, 1, 'brick');
    addPipe(grid, 2, 2, 4);

    // Ascending/descending crystal pillars with coin pockets
    fillRect(grid, 8, 11, 2, 2, 'hard');
    fillRect(grid, 12, 9, 2, 4, 'hard');
    fillRect(grid, 16, 10, 2, 3, 'hard');
    fillRect(grid, 20, 9, 2, 4, 'hard');
    fillRect(grid, 24, 11, 2, 2, 'hard');
    platforms.push({ col: 13, row: 7, widthTiles: 3, axis: 'x', rangePx: 120, speed: 1.4 });
    for (let c = 9; c <= 23; c++) {
      coins.push({ col: c, row: 4 });
      if (c % 2 === 1) coins.push({ col: c, row: 6 });
    }
    setTile(grid, 10, 8, 'question', 'power');
    setTile(grid, 16, 6, 'question', 'mega');
    setTile(grid, 22, 8, 'question', 'oneup');
    enemies.push({ kind: 'shuckle', col: 14, row: 12 }, { kind: 'geodude', col: 22, row: 12 });
  } else if (variant === 3) {
    // 3: Lava Jackpot Vault — stone bridge over lava guarded by 1 Fire Bar
    theme = 'castle';
    name = 'Lava Jackpot Vault';
    fillRect(grid, 0, 12, 8, 3, 'hard');
    fillRect(grid, cols - 10, 12, 10, 3, 'hard');
    fillRect(grid, 8, 14, cols - 18, 1, 'lava');
    fillRect(grid, 8, 11, cols - 18, 1, 'bridge');
    fillRect(grid, 0, 0, 2, 12, 'hard');
    fillRect(grid, cols - 2, 0, 2, 12, 'hard');
    fillRect(grid, 0, 1, cols, 1, 'hard');
    addPipe(grid, 2, 2, 4);

    // Central Fire Bar protecting a rich jackpot cluster
    setTile(grid, 17, 9, 'hard');
    fireBars.push({ col: 17, row: 9, length: 4, speed: 1.35, phase: 0 });
    for (let c = 9; c <= 24; c++) {
      if (c === 17) continue;
      coins.push({ col: c, row: 7 });
      if (Math.abs(c - 17) >= 3) coins.push({ col: c, row: 9 });
    }
    setTile(grid, 12, 6, 'question', 'power');
    setTile(grid, 15, 5, 'question', 'mega');
    setTile(grid, 19, 5, 'question', 'star');
    setTile(grid, 22, 6, 'question', 'oneup');
    enemies.push({ kind: 'slugma', col: 13, row: 13 });
  } else {
    // 4: Sunken Grotto Vault — underwater swimming break with coin curtains
    theme = 'water';
    name = 'Sunken Grotto Vault';
    fillRect(grid, 0, 2, cols, 11, 'water_body');
    fillRect(grid, 0, 13, cols, 2, 'ground');
    fillRect(grid, 0, 0, 2, 13, 'hard');
    fillRect(grid, cols - 2, 0, 2, 13, 'hard');
    fillRect(grid, 0, 0, cols, 1, 'brick');
    addPipe(grid, 2, 2, 4);

    // Coral arches & shimmering vertical coin curtains
    fillRect(grid, 9, 10, 3, 3, 'hard');
    fillRect(grid, 16, 9, 3, 4, 'hard');
    fillRect(grid, 22, 10, 2, 3, 'hard');
    for (let c = 7; c <= 23; c += 2) {
      for (let r = 4; r <= 8; r += 2) {
        coins.push({ col: c, row: r });
      }
    }
    setTile(grid, 10, 6, 'question', 'power');
    setTile(grid, 15, 5, 'question', 'mega');
    setTile(grid, 20, 6, 'question', 'oneup');
    enemies.push(
      { kind: 'magikarp', col: 13, row: 8 },
      { kind: 'tentacool', col: 21, row: 6 }
    );
  }

  // Return Exit Pipe on the right side (ground row is 12 in Lava vault so pipe rests cleanly on floor!)
  const exitBaseRow = variant === 3 ? 11 : 12;
  const exitTopRow = exitBaseRow - 2;
  addPipe(grid, exitPipeCol, exitTopRow, exitBaseRow);

  const level: LevelDef = {
    world,
    stage,
    id: `${world}-${stage}-bonus`,
    name,
    theme,
    cols,
    rows: LEVEL_ROWS,
    timeLimit: 300,
    grid,
    coins,
    enemies,
    platforms,
    fireBars,
    spawnCol: 3,
    spawnRow: variant === 3 ? 12 : 13,
    pipeRoutes: [
      {
        entryCol: exitPipeCol,
        entryTopRow: exitTopRow,
        exitCol: exitPipeCol,
        exitTopRow: exitTopRow,
        label: '',
      },
    ],
  };
  sanitizeLevel(level);
  return level;
}

const levelCache = new Map<string, LevelDef>();

function isSolidTileType(t: TileType): boolean {
  return (
    t === 'ground' ||
    t === 'brick' ||
    t === 'question' ||
    t === 'question_used' ||
    t === 'hard' ||
    t === 'bridge' ||
    t === 'cannon' ||
    t === 'pipe_tl' ||
    t === 'pipe_tr' ||
    t === 'pipe_bl' ||
    t === 'pipe_br'
  );
}

/** Ensures zero coins, enemies, or unhittable ? blocks overlap solid terrain across all 32 levels. */
function sanitizeLevel(def: LevelDef): void {
  const safeCoins: Array<{ col: number; row: number }> = [];
  for (const coin of def.coins) {
    let { col, row } = coin;
    if (col < 0 || col >= def.cols || row < 0 || row >= LEVEL_ROWS) continue;
    if (isSolidTileType(def.grid[row][col].type)) {
      let moved = false;
      for (let up = 1; up <= 3; up++) {
        if (row - up >= 0 && !isSolidTileType(def.grid[row - up][col].type)) {
          row -= up;
          moved = true;
          break;
        }
      }
      if (!moved) continue;
    }
    safeCoins.push({ col, row });
  }
  def.coins = safeCoins;

  def.enemies = def.enemies.filter((e) => {
    if (e.kind === 'bellsprout' || e.kind === 'voltorb' || e.kind === 'slugma') return true;
    const ec = Math.floor(e.col);
    const er = Math.floor(e.row);
    if (ec < 0 || ec >= def.cols || er < 0 || er >= LEVEL_ROWS) return false;
    return !isSolidTileType(def.grid[er][ec].type);
  });
}

export function getLevel(world: number, stage: number): LevelDef {
  const key = `${world}-${stage}`;
  if (!levelCache.has(key)) {
    let built: LevelDef;
    if (world === 1 && stage === 1) built = buildLevel1_1();
    else if (world === 1 && stage === 2) built = buildLevel1_2();
    else if (world === 1 && stage === 3) built = buildLevel1_3();
    else if (stage === 4) built = buildCastleLevel(world);
    else built = buildStandardStage(world, stage);
    sanitizeLevel(built);
    attachPipeRoutes(built);
    levelCache.set(key, built);
  }
  const src = levelCache.get(key)!;
  // Deep clone mutable tile grid so restarts restore all bricks, ? blocks & bridges!
  return {
    ...src,
    grid: src.grid.map((row) => row.map((cell) => ({ ...cell }))),
    coins: src.coins.map((c) => ({ ...c })),
    enemies: src.enemies.map((e) => ({ ...e })),
    platforms: src.platforms.map((p) => ({ ...p })),
    fireBars: src.fireBars.map((f) => ({ ...f })),
    pipeRoutes: src.pipeRoutes ? src.pipeRoutes.map((r) => ({ ...r })) : [],
    warpZone: src.warpZone
      ? { ...src.warpZone, pipes: src.warpZone.pipes.map((p) => ({ ...p })) }
      : undefined,
  };
}

export function getAllLevelMeta(): Array<{
  world: number;
  stage: number;
  id: string;
  name: string;
  theme: LevelTheme;
  bossName?: string;
}> {
  const list = [];
  for (let w = 1; w <= 8; w++) {
    for (let s = 1; s <= 4; s++) {
      const id = `${w}-${s}`;
      list.push({
        world: w,
        stage: s,
        id,
        name: LEVEL_NAMES[id],
        theme: STAGE_THEME[id],
        bossName: s === 4 ? BOSS_SPECS[w].name : undefined,
      });
    }
  }
  return list;
}
