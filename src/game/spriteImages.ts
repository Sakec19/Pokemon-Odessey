import { BossId, EnemyKind, EvolutionStage, MegaVariant, PokemonId } from './types';

export interface CutoutSprite {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  aspect: number;
  /** Direction the character's head faces natively in the image file (-1 = left, 1 = right). */
  nativeFacing: 1 | -1;
}

interface SpriteEntry {
  url: string;
  nativeFacing: 1 | -1;
}

// Official 3D Pokémon HOME HD renders supplied directly by the user (/assets/aistudio/*)
const PLAYER_SPRITE_ENTRIES: Record<string, SpriteEntry> = {
  fire_0: { url: '/assets/aistudio/charmander-hd-1024px_6b224feb.png', nativeFacing: -1 },
  fire_1: { url: '/assets/aistudio/charmeleon-hd-1024px_4db28a8c.png', nativeFacing: -1 },
  fire_2: { url: '/assets/aistudio/charizard-hd-1024px_33ab8e40.png', nativeFacing: -1 },
  fire_mega_X: { url: '/assets/aistudio/charizard-mega-x-hd-1024px_50512869.png', nativeFacing: 1 },
  fire_mega_Y: { url: '/assets/aistudio/charizard-mega-y-hd-1024px_99b33cb2.png', nativeFacing: -1 },

  water_0: { url: '/assets/aistudio/squirtle-hd-1024px_d61cdfdd.png', nativeFacing: -1 },
  water_1: { url: '/assets/aistudio/wartortle-hd-1024px_80f29b0b.png', nativeFacing: -1 },
  water_2: { url: '/assets/aistudio/blastoise-hd-1024px_dc2de160.png', nativeFacing: 1 },
  water_mega: { url: '/assets/aistudio/blastoise-mega-hd-1024px_313df69d.png', nativeFacing: -1 },

  grass_0: { url: '/assets/aistudio/bulbasaur-hd-1024px_8df2c66b.png', nativeFacing: -1 },
  grass_1: { url: '/assets/aistudio/ivysaur-hd-1024px_c49ff6ad.png', nativeFacing: 1 },
  grass_2: { url: '/assets/aistudio/venusaur-hd-1024px_0293be19.png', nativeFacing: -1 },
  grass_mega: { url: '/assets/aistudio/venusaur-mega-hd-1024px_a47af33f.png', nativeFacing: -1 },

  electric_0: { url: '/assets/aistudio/pichu-hd-1024px_0ddf6b6a.png', nativeFacing: -1 },
  electric_1: { url: '/assets/aistudio/pikachu-hd-1024px_fa762a0a.png', nativeFacing: -1 },
  electric_2: { url: '/assets/aistudio/raichu-hd-1024px_74d1b177.png', nativeFacing: -1 },
  electric_mega_X: { url: '/assets/aistudio/mega-raichu-x-hd-1024px_2363873c.png', nativeFacing: -1 },
  electric_mega_Y: { url: '/assets/aistudio/mega-raichu-y-hd-1024px_ee85fb0b.png', nativeFacing: -1 },

  greninja_0: { url: '/assets/aistudio/froakie-official-1024px_2937fd94.png', nativeFacing: 1 },
  greninja_1: { url: '/assets/aistudio/frogadier-official-1024px_7487692d.png', nativeFacing: -1 },
  greninja_2: { url: '/assets/aistudio/Greninja_standing_1024px_21500477.png', nativeFacing: 1 },
  greninja_mega: { url: '/assets/aistudio/ash-greninja-official-1024px_93332a2a.png', nativeFacing: -1 },
};

// Official 1024px HD boss artwork supplied by the user (/assets/aistudio/*)
const BOSS_SPRITE_ENTRIES: Record<BossId, SpriteEntry> = {
  hooh: { url: '/assets/aistudio/hooh-boss.png', nativeFacing: 1 },
  onix: { url: '/assets/aistudio/onix-official-hd-1024px_9bf52f29.png', nativeFacing: -1 },
  gyarados: { url: '/assets/aistudio/gyarados-official-hd-1024px_e0c6fc5a.png', nativeFacing: -1 },
  raikou: { url: '/assets/aistudio/raikou-boss.png', nativeFacing: 1 },
  golem: { url: '/assets/aistudio/golem-official-hd-1024px_0bee01c8.png', nativeFacing: -1 },
  articuno: { url: '/assets/aistudio/articuno-boss.png', nativeFacing: 1 },
  nidoking: { url: '/assets/aistudio/nidoking-official-hd-1024px_f8fabc3f.png', nativeFacing: -1 },
  dragonite: { url: '/assets/aistudio/dragonite-official-hd-1024px_30d96382.png', nativeFacing: -1 },
  zygarde: { url: '/assets/aistudio/zygarde-10-boss.png', nativeFacing: 1 },
  tyranitar: { url: '/assets/aistudio/tyranitar-official-hd-1024px_bb0de213.png', nativeFacing: -1 },
  metagross: { url: '/assets/aistudio/metagross-official-hd-1024px_c89a66e6.png', nativeFacing: -1 },
  mewtwo: { url: '/assets/aistudio/mewtwo-official-hd-1024px_b21ed92d.png', nativeFacing: -1 },
  arceus: { url: '/assets/aistudio/arceus-boss.png', nativeFacing: 1 },
};

// Phase 2 Mega Evolution / Alternate Form cutouts extracted from uploaded videos
const BOSS_MEGA_SPRITE_ENTRIES: Partial<Record<BossId, SpriteEntry>> = {
  gyarados: { url: '/assets/aistudio/gyarados-mega-boss.png', nativeFacing: -1 },
  dragonite: { url: '/assets/aistudio/dragonite-mega-boss.png', nativeFacing: 1 },
  zygarde: { url: '/assets/aistudio/zygarde-50-boss.png', nativeFacing: 1 },
  mewtwo: { url: '/assets/aistudio/mewtwo-mega-x-boss.png', nativeFacing: -1 },
};

// Phase 3 Complete Form cutouts (Zygarde 100%)
const BOSS_PHASE3_SPRITE_ENTRIES: Partial<Record<BossId, SpriteEntry>> = {
  zygarde: { url: '/assets/aistudio/zygarde-100-boss.png', nativeFacing: 1 },
};

// Official 1024px HD wild enemy artwork supplied by the user (/assets/aistudio/*)
const ENEMY_SPRITE_ENTRIES: Record<EnemyKind, SpriteEntry> = {
  rattata: { url: '/assets/aistudio/rattata-official-hd-1024px_c5cd4315.png', nativeFacing: -1 },
  shuckle: { url: '/assets/aistudio/shuckle-official-hd-1024px_24d43325.png', nativeFacing: 1 },
  shellder: { url: '/assets/aistudio/shellder-official-hd-1024px_11b536de.png', nativeFacing: -1 },
  zubat: { url: '/assets/aistudio/zubat-official-hd-1024px_fbaae0ca.png', nativeFacing: -1 },
  geodude: { url: '/assets/aistudio/geodude-official-hd-1024px_7bbc6f3b.png', nativeFacing: -1 },
  ferroseed: { url: '/assets/aistudio/ferroseed-official-hd-1024px_efd33605.png', nativeFacing: -1 },
  cubone: { url: '/assets/aistudio/cubone-official-hd-1024px_8c424686.png', nativeFacing: -1 },
  bellsprout: { url: '/assets/aistudio/bellsprout-official-hd-1024px_418e0557.png', nativeFacing: -1 },
  voltorb: { url: '/assets/aistudio/voltorb-official-hd-1024px_fe287149.png', nativeFacing: 1 },
  slugma: { url: '/assets/aistudio/slugma-official-hd-1024px_9ef2b805.png', nativeFacing: -1 },
  magikarp: { url: '/assets/aistudio/magikarp-official-hd-1024px_a228869d.png', nativeFacing: -1 },
  tentacool: { url: '/assets/aistudio/tentacool-official-hd-1024px_069de046.png', nativeFacing: -1 },
};

const cutoutCache = new Map<string, CutoutSprite>();
const loadingKeys = new Set<string>();
const rawSheetCache = new Map<string, HTMLImageElement>();
const rawSheetLoading = new Set<string>();

const CHARMANDER_EMBER_SHEET_URL = '/assets/aistudio/charmander_ember_frames.png';
const CHARMANDER_IMPACT_SHEET_URL = '/assets/aistudio/charmander_impact_frames.png';
const CHARMELEON_FLAMETHROWER_SHEET_URL = '/assets/aistudio/charmeleon_flamethrower_frames.png';
const CHARIZARD_FIRESPIN_SHEET_URL = '/assets/aistudio/charizard_firespin_frames.png';
const MEGAX_DRAGON_CLAW_SHEET_URL = '/assets/aistudio/megax_dragon_claw_frames.png';
const MEGAY_DRAGON_SPIRIT_SHEET_URL = '/assets/aistudio/megay_dragon_spirit_frames.png';

export type AttackSheetKey =
  | 'squirtle'
  | 'wartortle'
  | 'blastoise'
  | 'megablastoise'
  | 'bulbasaur'
  | 'ivysaur'
  | 'venusaur'
  | 'megavenusaur'
  | 'pichu'
  | 'pikachu'
  | 'raichu'
  | 'megaraichux'
  | 'megaraichuy'
  | 'froakie'
  | 'frogadier'
  | 'greninja'
  | 'ashgreninja';

const ATTACK_SHEET_URLS: Record<AttackSheetKey, string> = {
  squirtle: '/assets/aistudio/squirtle_whirlpool_frames.png',
  wartortle: '/assets/aistudio/wartortle_aquajet_frames.png',
  blastoise: '/assets/aistudio/blastoise_skullbash_frames.png',
  megablastoise: '/assets/aistudio/megablastoise_hydrocannon_frames.png',
  bulbasaur: '/assets/aistudio/bulbasaur_vinewhip_frames.png',
  ivysaur: '/assets/aistudio/ivysaur_razorleaf_frames.png',
  venusaur: '/assets/aistudio/venusaur_seedbomb_frames.png',
  megavenusaur: '/assets/aistudio/megavenusaur_solarbeam_frames.png',
  pichu: '/assets/aistudio/pichu_spark_frames.png',
  pikachu: '/assets/aistudio/pikachu_thunderbolt_frames.png',
  raichu: '/assets/aistudio/raichu_volttackle_frames.png',
  megaraichux: '/assets/aistudio/megaraichux_electroweb_frames.png',
  megaraichuy: '/assets/aistudio/megaraichuy_thunderpunch_frames.png',
  froakie: '/assets/aistudio/froakie_bubblebeam_frames.png',
  frogadier: '/assets/aistudio/frogadier_aerialace_frames.png',
  greninja: '/assets/aistudio/greninja_blizzard_frames.png',
  ashgreninja: '/assets/aistudio/ashgreninja_shuriken_frames.png',
};

function ensureRawSheet(key: string, url: string): HTMLImageElement | null {
  const cached = rawSheetCache.get(key);
  if (cached) return cached;
  if (rawSheetLoading.has(key) || typeof window === 'undefined') return null;
  rawSheetLoading.add(key);
  const img = new Image();
  img.onload = () => {
    rawSheetCache.set(key, img);
    rawSheetLoading.delete(key);
  };
  img.onerror = () => {
    rawSheetLoading.delete(key);
  };
  img.src = url;
  return null;
}

function isBgWhite(r: number, g: number, b: number): boolean {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  if (minC >= 232) return true;
  return minC >= 216 && maxC - minC <= 18;
}

/**
 * If the image already carries a native alpha channel (e.g. official transparent 3D PNG renders),
 * preserves every pixel losslessly and just auto-crops to tight figure bounds.
 * Otherwise removes the outer solid-white JPG background via BFS flood-fill + anti-aliased edge feathering.
 */
function buildCutoutFromImage(img: HTMLImageElement, nativeFacing: 1 | -1): CutoutSprite {
  const size = 256;
  const raw = document.createElement('canvas');
  raw.width = size;
  raw.height = size;
  const rctx = raw.getContext('2d', { willReadFrequently: true });
  if (!rctx) {
    return { canvas: raw, w: size, h: size, aspect: 1, nativeFacing };
  }
  rctx.drawImage(img, 0, 0, size, size);
  const imgData = rctx.getImageData(0, 0, size, size);
  const d = imgData.data;

  // Check 4 corners for existing PNG transparency so we never erase white bellies/eyes/shells
  const corners = [
    0,
    (size - 1) * 4,
    (size - 1) * size * 4,
    ((size - 1) * size + (size - 1)) * 4,
  ];
  const hasNativeAlpha = corners.every((idx) => d[idx + 3] < 24);

  if (!hasNativeAlpha) {
    const visited = new Uint8Array(size * size);
    const queue = new Int32Array(size * size);
    let head = 0;
    let tail = 0;

    const tryPush = (x: number, y: number) => {
      if (x < 0 || x >= size || y < 0 || y >= size) return;
      const idx = y * size + x;
      if (visited[idx]) return;
      const p = idx * 4;
      if (d[p + 3] < 24 || isBgWhite(d[p], d[p + 1], d[p + 2])) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < size; x++) {
      tryPush(x, 0);
      tryPush(x, size - 1);
    }
    for (let y = 0; y < size; y++) {
      tryPush(0, y);
      tryPush(size - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      d[idx * 4 + 3] = 0;
      const x = idx % size;
      const y = (idx - x) / size;
      tryPush(x + 1, y);
      tryPush(x - 1, y);
      tryPush(x, y + 1);
      tryPush(x, y - 1);
    }

    // Feather anti-aliased fringe pixels along cutout boundary
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const idx = y * size + x;
        if (visited[idx]) continue;
        const touchesBg =
          visited[idx - 1] ||
          visited[idx + 1] ||
          visited[idx - size] ||
          visited[idx + size];
        if (!touchesBg) continue;
        const p = idx * 4;
        const r = d[p];
        const g = d[p + 1];
        const b = d[p + 2];
        const lum = (r + g + b) / 3;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (lum > 205 && sat < 28) {
          const fade = Math.max(0, Math.min(1, (240 - lum) / 40));
          d[p + 3] = Math.round(fade * 255);
        }
      }
    }

    rctx.putImageData(imgData, 0, 0);
  }

  // Tightly crop bounding box to visible figure pixels
  let minX = size;
  let minY = size;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (d[(y * size + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { canvas: raw, w: size, h: size, aspect: 1, nativeFacing };
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = cropW;
  out.height = cropH;
  const octx = out.getContext('2d');
  if (octx) {
    octx.drawImage(raw, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
  }
  return {
    canvas: out,
    w: cropW,
    h: cropH,
    aspect: cropW / Math.max(1, cropH),
    nativeFacing,
  };
}

function ensureLoaded(key: string, url: string, nativeFacing: 1 | -1 = -1): CutoutSprite | null {
  const cached = cutoutCache.get(key);
  if (cached) return cached;
  if (loadingKeys.has(key) || typeof window === 'undefined') return null;
  loadingKeys.add(key);
  const img = new Image();
  img.onload = () => {
    try {
      const sprite = buildCutoutFromImage(img, nativeFacing);
      cutoutCache.set(key, sprite);
    } catch {
      // ignore extraction error, fallback render stays active
    } finally {
      loadingKeys.delete(key);
    }
  };
  img.onerror = () => {
    loadingKeys.delete(key);
  };
  img.src = url;
  return null;
}

export function preloadAllSprites(): void {
  for (const [k, entry] of Object.entries(PLAYER_SPRITE_ENTRIES)) {
    ensureLoaded(k, entry.url, entry.nativeFacing);
  }
  for (const [bossId, entry] of Object.entries(BOSS_SPRITE_ENTRIES)) {
    ensureLoaded(`boss_${bossId}`, entry.url, entry.nativeFacing);
  }
  for (const [bossId, entry] of Object.entries(BOSS_MEGA_SPRITE_ENTRIES)) {
    if (entry) ensureLoaded(`boss_mega_${bossId}`, entry.url, entry.nativeFacing);
  }
  for (const [bossId, entry] of Object.entries(BOSS_PHASE3_SPRITE_ENTRIES)) {
    if (entry) ensureLoaded(`boss_p3_${bossId}`, entry.url, entry.nativeFacing);
  }
  for (const [enemyKind, entry] of Object.entries(ENEMY_SPRITE_ENTRIES)) {
    ensureLoaded(`enemy_${enemyKind}`, entry.url, entry.nativeFacing);
  }
  ensureRawSheet('charmander_ember', CHARMANDER_EMBER_SHEET_URL);
  ensureRawSheet('charmander_impact', CHARMANDER_IMPACT_SHEET_URL);
  ensureRawSheet('charmeleon_flamethrower', CHARMELEON_FLAMETHROWER_SHEET_URL);
  ensureRawSheet('charizard_firespin', CHARIZARD_FIRESPIN_SHEET_URL);
  ensureRawSheet('megax_dragon_claw', MEGAX_DRAGON_CLAW_SHEET_URL);
  ensureRawSheet('megay_dragon_spirit', MEGAY_DRAGON_SPIRIT_SHEET_URL);
  for (const [k, url] of Object.entries(ATTACK_SHEET_URLS)) {
    ensureRawSheet(`atk_${k}`, url);
  }
}

export function getAttackSheet(key: AttackSheetKey): HTMLImageElement | null {
  return ensureRawSheet(`atk_${key}`, ATTACK_SHEET_URLS[key]);
}

export function getCharmanderEmberSheet(): HTMLImageElement | null {
  return ensureRawSheet('charmander_ember', CHARMANDER_EMBER_SHEET_URL);
}

export function getCharmanderImpactSheet(): HTMLImageElement | null {
  return ensureRawSheet('charmander_impact', CHARMANDER_IMPACT_SHEET_URL);
}

export function getCharmeleonFlamethrowerSheet(): HTMLImageElement | null {
  return ensureRawSheet('charmeleon_flamethrower', CHARMELEON_FLAMETHROWER_SHEET_URL);
}

export function getCharizardFireSpinSheet(): HTMLImageElement | null {
  return ensureRawSheet('charizard_firespin', CHARIZARD_FIRESPIN_SHEET_URL);
}

export function getMegaXDragonClawSheet(): HTMLImageElement | null {
  return ensureRawSheet('megax_dragon_claw', MEGAX_DRAGON_CLAW_SHEET_URL);
}

export function getMegaYDragonSpiritSheet(): HTMLImageElement | null {
  return ensureRawSheet('megay_dragon_spirit', MEGAY_DRAGON_SPIRIT_SHEET_URL);
}

export function getPlayerSprite(
  id: PokemonId,
  stage: EvolutionStage,
  isMega: boolean,
  megaVariant: MegaVariant = 'X'
): CutoutSprite | null {
  const key = isMega
    ? id === 'fire' || id === 'electric'
      ? `${id}_mega_${megaVariant}`
      : `${id}_mega`
    : `${id}_${stage}`;
  const entry = PLAYER_SPRITE_ENTRIES[key];
  if (!entry) return null;
  return ensureLoaded(key, entry.url, entry.nativeFacing);
}

export function getBossSprite(bossId: BossId): CutoutSprite | null {
  const entry = BOSS_SPRITE_ENTRIES[bossId];
  if (!entry) return null;
  return ensureLoaded(`boss_${bossId}`, entry.url, entry.nativeFacing);
}

export function getBossMegaSprite(bossId: BossId): CutoutSprite | null {
  const entry = BOSS_MEGA_SPRITE_ENTRIES[bossId];
  if (!entry) return null;
  return ensureLoaded(`boss_mega_${bossId}`, entry.url, entry.nativeFacing);
}

export function getBossPhaseSprite(bossId: BossId, phase: number): CutoutSprite | null {
  if (phase >= 3) {
    const p3 = BOSS_PHASE3_SPRITE_ENTRIES[bossId];
    if (p3) return ensureLoaded(`boss_p3_${bossId}`, p3.url, p3.nativeFacing);
  }
  if (phase >= 2) {
    const p2 = BOSS_MEGA_SPRITE_ENTRIES[bossId];
    if (p2) return ensureLoaded(`boss_mega_${bossId}`, p2.url, p2.nativeFacing);
  }
  return getBossSprite(bossId);
}

export function getEnemySprite(kind: EnemyKind): CutoutSprite | null {
  const entry = ENEMY_SPRITE_ENTRIES[kind];
  if (!entry) return null;
  return ensureLoaded(`enemy_${kind}`, entry.url, entry.nativeFacing);
}
