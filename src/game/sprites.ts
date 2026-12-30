import { getBossMegaSprite, getBossPhaseSprite, getEnemySprite, getPlayerSprite } from './spriteImages';
import {
  BossSpec,
  EnemyKind,
  EvolutionStage,
  LevelTheme,
  MegaVariant,
  PokemonId,
  TILE_SIZE,
  TileMeta,
  WORLD_HEIGHT,
} from './types';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

interface CastlePalette {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  bounceColor: string;
  pillar: string;
  hardTop: string;
  hardBot: string;
  brickBase: string;
  brickHi: string;
  bridgeBody: string;
  bridgeTop: string;
  bridgeRivet: string;
  lavaTop: string;
  lavaMid: string;
  lavaBot: string;
  lavaStroke: string;
  torchOuter: string;
  torchInner: string;
  torchGlow: string;
}

const CASTLE_PALETTES: Record<number, CastlePalette> = {
  // 1-4 Ho-Oh — Bell Tower Citadel (Crimson & Gold Johto Pagoda)
  1: {
    skyTop: '#160908', skyMid: '#3b1514', skyBot: '#6e2618',
    bounceColor: 'rgba(251,146,60,0.32)',
    pillar: 'rgba(42,16,12,0.7)',
    hardTop: '#9a5b44', hardBot: '#572a1c',
    brickBase: '#7c2d12', brickHi: '#d97706',
    bridgeBody: '#78350f', bridgeTop: '#f59e0b', bridgeRivet: '#fde68a',
    lavaTop: '#fef08a', lavaMid: '#f97316', lavaBot: '#991b1b', lavaStroke: '#fca5a5',
    torchOuter: '#f97316', torchInner: '#fef08a', torchGlow: 'rgba(251,191,36,0.28)',
  },
  // 2-4 Gyarados — Cascade Fortress (Deep-Sea Abyssal Citadel)
  2: {
    skyTop: '#03131d', skyMid: '#082c3f', skyBot: '#0f4c5c',
    bounceColor: 'rgba(34,211,238,0.26)',
    pillar: 'rgba(4,24,38,0.72)',
    hardTop: '#3b7388', hardBot: '#183a4a',
    brickBase: '#155e75', brickHi: '#38bdf8',
    bridgeBody: '#1e3a4c', bridgeTop: '#22d3ee', bridgeRivet: '#a5f3fc',
    lavaTop: '#cffafe', lavaMid: '#06b6d4', lavaBot: '#0c4a6e', lavaStroke: '#67e8f9',
    torchOuter: '#06b6d4', torchInner: '#e0f2fe', torchGlow: 'rgba(34,211,238,0.3)',
  },
  // 3-4 Raikou — Rock Tunnel Keep (Stormy Thunder-Volt Spire)
  3: {
    skyTop: '#0c0b1d', skyMid: '#231c3d', skyBot: '#433322',
    bounceColor: 'rgba(250,204,21,0.28)',
    pillar: 'rgba(20,18,36,0.74)',
    hardTop: '#606678', hardBot: '#2f3340',
    brickBase: '#3f3f46', brickHi: '#eab308',
    bridgeBody: '#3f3f46', bridgeTop: '#facc15', bridgeRivet: '#fef08a',
    lavaTop: '#fef9c3', lavaMid: '#f59e0b', lavaBot: '#713f12', lavaStroke: '#fde047',
    torchOuter: '#eab308', torchInner: '#fefce8', torchGlow: 'rgba(250,204,21,0.3)',
  },
  // 4-4 Articuno — Safari Stronghold (Glacial Frost Keep)
  4: {
    skyTop: '#061428', skyMid: '#123354', skyBot: '#225978',
    bounceColor: 'rgba(125,211,252,0.28)',
    pillar: 'rgba(16,42,72,0.6)',
    hardTop: '#93c5fd', hardBot: '#3b6ca8',
    brickBase: '#1d4ed8', brickHi: '#bae6fd',
    bridgeBody: '#334155', bridgeTop: '#bae6fd', bridgeRivet: '#f0f9ff',
    lavaTop: '#f0f9ff', lavaMid: '#38bdf8', lavaBot: '#1e3a8a', lavaStroke: '#bae6fd',
    torchOuter: '#38bdf8', torchInner: '#f0f9ff', torchGlow: 'rgba(125,211,252,0.32)',
  },
  // 5-4 Dragonite — Blackthorn Spire (Volcanic Obsidian & Magma)
  5: {
    skyTop: '#12080a', skyMid: '#2e1014', skyBot: '#5c1818',
    bounceColor: 'rgba(239,68,68,0.34)',
    pillar: 'rgba(26,10,12,0.78)',
    hardTop: '#574247', hardBot: '#2a1d20',
    brickBase: '#451a1d', brickHi: '#dc2626',
    bridgeBody: '#292524', bridgeTop: '#f97316', bridgeRivet: '#fdba74',
    lavaTop: '#fef08a', lavaMid: '#ef4444', lavaBot: '#7f1d1d', lavaStroke: '#fca5a5',
    torchOuter: '#ef4444', torchInner: '#fef08a', torchGlow: 'rgba(239,68,68,0.32)',
  },
  // 6-4 Zygarde — Terminus Bastion (Hex-Core Emerald Cavern)
  6: {
    skyTop: '#05120c', skyMid: '#0c291b', skyBot: '#14472c',
    bounceColor: 'rgba(52,211,153,0.28)',
    pillar: 'rgba(7,26,17,0.75)',
    hardTop: '#3d6b57', hardBot: '#1c382c',
    brickBase: '#14532d', brickHi: '#34d399',
    bridgeBody: '#1e2f26', bridgeTop: '#4ade80', bridgeRivet: '#bbf7d0',
    lavaTop: '#dcfce7', lavaMid: '#22c55e', lavaBot: '#064e3b', lavaStroke: '#86efac',
    torchOuter: '#22c55e', torchInner: '#ecfdf5', torchGlow: 'rgba(52,211,153,0.32)',
  },
  // 7-4 Mewtwo — Mewtwo Throne Keep (Psychic Amethyst Laboratory)
  7: {
    skyTop: '#0e071c', skyMid: '#241042', skyBot: '#461a66',
    bounceColor: 'rgba(192,132,252,0.3)',
    pillar: 'rgba(24,10,44,0.74)',
    hardTop: '#7b689c', hardBot: '#3d2f5a',
    brickBase: '#4c1d95', brickHi: '#e879f9',
    bridgeBody: '#3b2e52', bridgeTop: '#c084fc', bridgeRivet: '#f5d0fe',
    lavaTop: '#fae8ff', lavaMid: '#c084fc', lavaBot: '#581c87', lavaStroke: '#e879f9',
    torchOuter: '#c084fc', torchInner: '#faf5ff', torchGlow: 'rgba(192,132,252,0.32)',
  },
  // 8-4 Arceus — Hall of Origin (Celestial Obsidian & Solar Gold)
  8: {
    skyTop: '#060711', skyMid: '#181a2d', skyBot: '#4a3d1f',
    bounceColor: 'rgba(253,224,71,0.3)',
    pillar: 'rgba(18,18,30,0.72)',
    hardTop: '#9c9580', hardBot: '#4a4538',
    brickBase: '#3f3a2e', brickHi: '#fde047',
    bridgeBody: '#423514', bridgeTop: '#facc15', bridgeRivet: '#fef9c3',
    lavaTop: '#ffffff', lavaMid: '#facc15', lavaBot: '#854d0e', lavaStroke: '#fef08a',
    torchOuter: '#facc15', torchInner: '#ffffff', torchGlow: 'rgba(253,224,71,0.34)',
  },
};

function getCastlePalette(world: number): CastlePalette {
  return CASTLE_PALETTES[world] ?? CASTLE_PALETTES[5];
}

export function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  cameraX: number,
  theme: LevelTheme,
  world: number,
  time: number
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, viewH);
  if (theme === 'overworld') {
    if (world === 3 || world === 5) {
      // Sunset dusk overworld (3-x, 5-x)
      sky.addColorStop(0, '#1e3a8a');
      sky.addColorStop(0.48, '#f97316');
      sky.addColorStop(1, '#fde68a');
    } else if (world === 6 || world === 8) {
      // Dramatic stormy twilight overworld (6-x, 8-x)
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.55, '#334155');
      sky.addColorStop(1, '#64748b');
    } else {
      // Crisp sunlit cerulean sky
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(0.52, '#38bdf8');
      sky.addColorStop(1, '#bae6fd');
    }
  } else if (theme === 'athletic') {
    sky.addColorStop(0, '#0369a1');
    sky.addColorStop(0.5, '#7dd3fc');
    sky.addColorStop(1, '#e0f2fe');
  } else if (theme === 'underground') {
    sky.addColorStop(0, '#090d16');
    sky.addColorStop(0.55, '#131d33');
    sky.addColorStop(1, '#1e293b');
  } else if (theme === 'water') {
    sky.addColorStop(0, '#0c4a6e');
    sky.addColorStop(0.45, '#0369a1');
    sky.addColorStop(1, '#082f49');
  } else {
    // Castle — unique atmosphere per boss world (1-4..8-4)
    const cp = getCastlePalette(world);
    sky.addColorStop(0, cp.skyTop);
    sky.addColorStop(0.58, cp.skyMid);
    sky.addColorStop(1, cp.skyBot);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, viewH);

  // Subtle sun / moon glow
  if (theme === 'overworld' || theme === 'athletic') {
    const sunX = viewW * 0.78;
    const sunY = viewH * 0.2;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 150);
    glow.addColorStop(0, 'rgba(255,251,235,0.92)');
    glow.addColorStop(0.28, 'rgba(253,224,71,0.35)');
    glow.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
    ctx.fill();

    // Parallax fluffy clouds
    const cloudOffset = -(cameraX * 0.12 + time * 8) % 340;
    ctx.fillStyle = world === 6 || world === 8 ? 'rgba(203,213,225,0.28)' : 'rgba(255,255,255,0.88)';
    for (let x = cloudOffset - 340; x < viewW + 340; x += 340) {
      const cy = 92 + ((Math.round((x - cloudOffset) / 340) % 2) * 38);
      drawCloud(ctx, x, cy, 1.0);
      drawCloud(ctx, x + 170, cy + 52, 0.72);
    }

    // Far misty mountain silhouettes
    const mOffset = -(cameraX * 0.18) % 480;
    ctx.fillStyle =
      world === 3 || world === 5
        ? 'rgba(124,45,18,0.28)'
        : world === 6 || world === 8
        ? 'rgba(15,23,42,0.55)'
        : 'rgba(14,116,144,0.22)';
    for (let x = mOffset - 480; x < viewW + 480; x += 480) {
      ctx.beginPath();
      ctx.moveTo(x, viewH);
      ctx.lineTo(x + 140, viewH - 270);
      ctx.lineTo(x + 280, viewH - 130);
      ctx.lineTo(x + 390, viewH - 310);
      ctx.lineTo(x + 480, viewH);
      ctx.closePath();
      ctx.fill();
    }

    // Foreground rolling hills (classic SMB hills modernized!)
    if (theme === 'overworld') {
      const hOffset = -(cameraX * 0.3) % 420;
      for (let x = hOffset - 420; x < viewW + 420; x += 420) {
        const hg = ctx.createLinearGradient(0, viewH - 220, 0, viewH);
        hg.addColorStop(0, world >= 6 ? '#1e3a3a' : '#22c55e');
        hg.addColorStop(1, world >= 6 ? '#0f2027' : '#15803d');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.moveTo(x, viewH);
        ctx.quadraticCurveTo(x + 125, viewH - 250, x + 250, viewH);
        ctx.fill();

        // Secondary smaller bush hill
        ctx.fillStyle = world >= 6 ? '#115e59' : '#4ade80';
        ctx.beginPath();
        ctx.moveTo(x + 210, viewH);
        ctx.quadraticCurveTo(x + 310, viewH - 160, x + 420, viewH);
        ctx.fill();
      }
    }
  } else if (theme === 'underground') {
    // Cavern crystal arches & distant stalactites
    const offset = -(cameraX * 0.2) % 240;
    ctx.fillStyle = 'rgba(56,189,248,0.06)';
    for (let x = offset - 240; x < viewW + 240; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x + 40, 0);
      ctx.lineTo(x + 70, 120);
      ctx.lineTo(x + 100, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 160, 260, 58, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 'water') {
    // Sunbeams penetrating ocean
    ctx.fillStyle = 'rgba(186,230,253,0.08)';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 230 - cameraX * 0.15) % (viewW + 260) + (viewW + 260)) % (viewW + 260) - 100;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 85, 0);
      ctx.lineTo(bx - 60, viewH);
      ctx.lineTo(bx - 160, viewH);
      ctx.closePath();
      ctx.fill();
    }
    // Floating bubbles
    ctx.strokeStyle = 'rgba(224,242,254,0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 18; i++) {
      const bx = ((i * 113 - cameraX * 0.25) % viewW + viewW) % viewW;
      const by = ((viewH - (time * (22 + (i % 5) * 9) + i * 77)) % viewH + viewH) % viewH;
      const r = 3 + (i % 4) * 2.2;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (theme === 'castle') {
    const cp = getCastlePalette(world);
    // Elemental floor bounce glow matched to each boss castle
    const lavaGlow = ctx.createLinearGradient(0, viewH - 220, 0, viewH);
    lavaGlow.addColorStop(0, 'rgba(0,0,0,0)');
    lavaGlow.addColorStop(1, cp.bounceColor);
    ctx.fillStyle = lavaGlow;
    ctx.fillRect(0, viewH - 220, viewW, 220);

    // World-specific secondary sky effects behind the pillars
    if (world === 1) {
      // Ho-Oh: swaying golden pagoda paper lanterns & distant tiered eaves
      const eOff = -(cameraX * 0.14) % 340;
      for (let x = eOff - 340; x < viewW + 340; x += 340) {
        ctx.fillStyle = 'rgba(28,10,8,0.52)';
        ctx.beginPath();
        ctx.moveTo(x + 60, 120);
        ctx.quadraticCurveTo(x + 170, 92, x + 280, 120);
        ctx.lineTo(x + 258, 134);
        ctx.lineTo(x + 82, 134);
        ctx.closePath();
        ctx.fill();
        const sway = Math.sin(time * 2.2 + x * 0.01) * 4;
        ctx.strokeStyle = 'rgba(245,158,11,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 170, 132);
        ctx.lineTo(x + 170 + sway, 162);
        ctx.stroke();
        ctx.fillStyle = 'rgba(251,191,36,0.22)';
        ctx.beginPath();
        ctx.arc(x + 170 + sway, 174, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        roundRect(ctx, x + 160 + sway, 162, 20, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        roundRect(ctx, x + 164 + sway, 166, 12, 16, 5);
        ctx.fill();
      }
    } else if (world === 2) {
      // Gyarados: abyssal glowing hydro bubbles & faint cyan caustic beams
      ctx.save();
      ctx.strokeStyle = 'rgba(103,232,249,0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) {
        const bx = (((i * 97 - cameraX * 0.16) % (viewW + 80)) + viewW + 80) % (viewW + 80) - 40;
        const by = ((viewH - (time * (20 + (i % 5) * 7) + i * 73)) % viewH + viewH) % viewH;
        const r = 3 + (i % 4) * 2.4;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (world === 3) {
      // Raikou: jagged storm lightning flashes & copper spire trusses
      const flash = Math.pow(Math.max(0, Math.sin(time * 0.85) * Math.sin(time * 7.3)), 10);
      if (flash > 0.05) {
        ctx.fillStyle = `rgba(254,240,138,${flash * 0.18})`;
        ctx.fillRect(0, 0, viewW, viewH);
      }
      const lOff = -(cameraX * 0.15) % 360;
      ctx.strokeStyle = 'rgba(250,204,21,0.16)';
      ctx.lineWidth = 2;
      for (let x = lOff - 360; x < viewW + 360; x += 360) {
        ctx.beginPath();
        ctx.moveTo(x + 180, 30);
        ctx.lineTo(x + 166, 108);
        ctx.lineTo(x + 188, 128);
        ctx.lineTo(x + 162, 210);
        ctx.stroke();
      }
    } else if (world === 4) {
      // Articuno: shimmering polar aurora ribbons & soft falling snow motes
      const aWave = Math.sin(time * 0.7);
      const aurora = ctx.createLinearGradient(0, 50, viewW, 200);
      aurora.addColorStop(0, 'rgba(56,189,248,0)');
      aurora.addColorStop(0.35, 'rgba(56,189,248,0.18)');
      aurora.addColorStop(0.6, 'rgba(45,212,191,0.2)');
      aurora.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.fillStyle = aurora;
      ctx.beginPath();
      ctx.moveTo(0, 120 + aWave * 18);
      ctx.bezierCurveTo(viewW * 0.3, 60 - aWave * 22, viewW * 0.7, 175 + aWave * 20, viewW, 95 - aWave * 16);
      ctx.lineTo(viewW, 185);
      ctx.lineTo(0, 205);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(240,249,255,0.65)';
      for (let i = 0; i < 24; i++) {
        const sx = (((i * 83 + time * 14 - cameraX * 0.12) % (viewW + 40)) + viewW + 40) % (viewW + 40) - 20;
        const sy = ((time * (26 + (i % 4) * 9) + i * 59) % viewH + viewH) % viewH;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (world === 5) {
      // Dragonite: rising molten embers across volcanic obsidian halls
      ctx.fillStyle = 'rgba(251,146,60,0.65)';
      for (let i = 0; i < 20; i++) {
        const ex = (((i * 89 - cameraX * 0.18 + Math.sin(time * 2 + i) * 14) % (viewW + 40)) + viewW + 40) % (viewW + 40) - 20;
        const ey = ((viewH - (time * (34 + (i % 5) * 10) + i * 67)) % viewH + viewH) % viewH;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.8 + (i % 3) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (world === 6) {
      // Zygarde: glowing geometric emerald hexagon lattice & floating cell motes
      const hOff = -(cameraX * 0.14) % 160;
      ctx.strokeStyle = 'rgba(52,211,153,0.16)';
      ctx.lineWidth = 2;
      for (let x = hOff - 160; x < viewW + 160; x += 160) {
        for (let y = 110; y <= 390; y += 140) {
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k + Math.PI / 6;
            const hx = x + 80 + Math.cos(a) * 44;
            const hy = y + Math.sin(a) * 44;
            if (k === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(134,239,172,0.55)';
      for (let i = 0; i < 16; i++) {
        const mx = (((i * 103 - cameraX * 0.2) % (viewW + 40)) + viewW + 40) % (viewW + 40) - 20;
        const my = 100 + ((i * 71 + Math.sin(time * 1.8 + i) * 26) % (viewH - 180));
        ctx.beginPath();
        ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (world === 7) {
      // Mewtwo: glowing psychic amethyst energy rings & drifting psi-orbs
      const pOff = -(cameraX * 0.12) % 320;
      for (let x = pOff - 320; x < viewW + 320; x += 320) {
        const pulse = 0.8 + Math.sin(time * 2.5 + x * 0.01) * 0.2;
        ctx.strokeStyle = `rgba(216,180,254,${0.2 * pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x + 160, 215, 58, 92, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(232,121,249,${0.14 * pulse})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(x + 160, 215, 34, 58, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(232,121,249,0.45)';
      for (let i = 0; i < 14; i++) {
        const px = (((i * 113 - cameraX * 0.22) % (viewW + 40)) + viewW + 40) % (viewW + 40) - 20;
        const py = 90 + ((i * 61 + Math.sin(time * 2.1 + i) * 32) % (viewH - 160));
        ctx.beginPath();
        ctx.arc(px, py, 2.6 + (i % 2) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (world === 8) {
      // Arceus: cosmic starfield, golden origin rings & ascending sanctuary rays
      ctx.fillStyle = 'rgba(254,249,195,0.72)';
      for (let i = 0; i < 42; i++) {
        const sx = (((i * 79 - cameraX * 0.08) % viewW) + viewW) % viewW;
        const sy = (i * 53) % (viewH - 120);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i * 1.7));
        ctx.globalAlpha = tw;
        ctx.beginPath();
        ctx.arc(sx, sy, 1 + (i % 3) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const gOff = -(cameraX * 0.1) % 420;
      for (let x = gOff - 420; x < viewW + 420; x += 420) {
        const cx = x + 210;
        const cy = 220;
        ctx.strokeStyle = 'rgba(250,204,21,0.2)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 86, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(254,249,195,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 62, 0, Math.PI * 2);
        ctx.stroke();
        // Subtle celestial vertical ray
        const ray = ctx.createLinearGradient(cx, 0, cx, viewH);
        ray.addColorStop(0, 'rgba(254,249,195,0.06)');
        ray.addColorStop(1, 'rgba(250,204,21,0)');
        ctx.fillStyle = ray;
        ctx.fillRect(cx - 26, 0, 52, viewH);
      }
    }

    // Parallax stone pillars with themed iron sconces mounted flush onto each pillar
    const offset = -(cameraX * 0.22) % 280;
    for (let x = offset - 280; x < viewW + 280; x += 280) {
      ctx.fillStyle = cp.pillar;
      ctx.fillRect(x, 0, 48, viewH);
      // Pillar trim highlight
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(x + 2, 0, 3, viewH);

      const tx = x + 24;
      const ty = 212;
      const flicker = Math.sin(time * 9 + x * 0.05) * 1.8;
      const tGlow = ctx.createRadialGradient(tx, ty - 6, 2, tx, ty - 6, 38);
      tGlow.addColorStop(0, cp.torchGlow);
      tGlow.addColorStop(0.5, cp.bounceColor.replace(/[\d.]+\)$/, '0.1)'));
      tGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tGlow;
      ctx.beginPath();
      ctx.arc(tx, ty - 6, 38, 0, Math.PI * 2);
      ctx.fill();
      // Bracket & cup
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx - 3, ty, 6, 20);
      ctx.fillRect(tx - 8, ty - 2, 16, 4);
      // Teardrop flickering themed flame
      ctx.fillStyle = cp.torchOuter;
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty - 2);
      ctx.quadraticCurveTo(tx - 7, ty - 12, tx + flicker * 0.4, ty - 18 - Math.abs(flicker));
      ctx.quadraticCurveTo(tx + 7, ty - 12, tx + 6, ty - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = cp.torchInner;
      ctx.beginPath();
      ctx.moveTo(tx - 3, ty - 2);
      ctx.quadraticCurveTo(tx - 3, ty - 8, tx + flicker * 0.25, ty - 12 - Math.abs(flicker) * 0.5);
      ctx.quadraticCurveTo(tx + 3, ty - 8, tx + 3, ty - 2);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 22 * s, y - 10 * s, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 52 * s, y - 4 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 70 * s, y + 6 * s, 16 * s, 0, Math.PI * 2);
  ctx.arc(x - 18 * s, y + 6 * s, 15 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileMeta,
  x: number,
  y: number,
  row: number,
  theme: LevelTheme,
  time: number,
  bumpOffset = 0,
  world = 1
): void {
  const s = TILE_SIZE;
  const drawY = y + bumpOffset;

  if (tile.type === 'empty' || tile.type === 'water_body' || tile.type === 'coin_block_hidden') {
    return;
  }

  if (tile.type === 'ground') {
    const isTop = row <= 13;
    if (theme === 'underground') {
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(x, drawY, s, s);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, drawY + 1, s - 2, s - 2);
      if (isTop) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x, drawY, s, 6);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x + 4, drawY + 8, s - 8, 5);
    } else if (theme === 'water') {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(x, drawY, s, s);
      ctx.strokeStyle = '#115e59';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, drawY + 1, s - 2, s - 2);
      if (isTop) {
        ctx.fillStyle = '#2dd4bf';
        ctx.fillRect(x, drawY, s, 7);
      }
    } else {
      // Rich earthy turf block
      const g = ctx.createLinearGradient(x, drawY, x, drawY + s);
      g.addColorStop(0, '#92400e');
      g.addColorStop(1, '#451a03');
      ctx.fillStyle = g;
      ctx.fillRect(x, drawY, s, s);
      // Stone speckles
      ctx.fillStyle = 'rgba(253,186,116,0.22)';
      ctx.fillRect(x + 6, drawY + 14, 10, 7);
      ctx.fillRect(x + 24, drawY + 26, 12, 8);
      ctx.strokeStyle = 'rgba(15,23,42,0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, drawY + 0.5, s - 1, s - 1);

      if (isTop) {
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(x, drawY, s, 12);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(x, drawY, s, 5);
        // Rounded turf tufts
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(x + 11, drawY + 12, 6, 0, Math.PI);
        ctx.arc(x + 28, drawY + 12, 7, 0, Math.PI);
        ctx.fill();
      }
    }
    return;
  }

  if (tile.type === 'brick') {
    const cp = theme === 'castle' ? getCastlePalette(world) : null;
    const base = theme === 'underground' ? '#334155' : cp ? cp.brickBase : '#c2410c';
    const hi = theme === 'underground' ? '#64748b' : cp ? cp.brickHi : '#fb923c';
    ctx.fillStyle = base;
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 4);
    ctx.fill();
    ctx.fillStyle = hi;
    ctx.fillRect(x + 4, drawY + 4, s - 8, 5);
    ctx.fillRect(x + 4, drawY + 23, s * 0.4, 4);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 1, drawY + s / 2);
    ctx.lineTo(x + s - 1, drawY + s / 2);
    ctx.moveTo(x + s / 2, drawY + 1);
    ctx.lineTo(x + s / 2, drawY + s / 2);
    ctx.moveTo(x + s * 0.25, drawY + s / 2);
    ctx.lineTo(x + s * 0.25, drawY + s - 1);
    ctx.moveTo(x + s * 0.75, drawY + s / 2);
    ctx.lineTo(x + s * 0.75, drawY + s - 1);
    ctx.stroke();
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 4);
    ctx.stroke();
    return;
  }

  if (tile.type === 'question') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 6);
    const qGrad = ctx.createLinearGradient(x, drawY, x, drawY + s);
    if (tile.loot === 'mega') {
      // Shimmering Mega prism block!
      qGrad.addColorStop(0, '#38bdf8');
      qGrad.addColorStop(0.5, '#a855f7');
      qGrad.addColorStop(1, '#ec4899');
    } else {
      qGrad.addColorStop(0, '#fde047');
      qGrad.addColorStop(1, '#d97706');
    }
    ctx.fillStyle = qGrad;
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 7);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 7);
    ctx.stroke();

    // Inner specular bevel
    ctx.fillStyle = `rgba(255,255,255,${0.28 + pulse * 0.22})`;
    roundRect(ctx, x + 5, drawY + 4, s - 10, 7, 3);
    ctx.fill();

    // Corner rivets
    ctx.fillStyle = '#0f172a';
    const rivets = [[6, 6], [s - 6, 6], [6, s - 6], [s - 6, s - 6]];
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(x + rx, drawY + ry, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Symbol: M for Mega block, ? for classic question block
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sym = tile.loot === 'mega' ? 'M' : '?';
    ctx.strokeText(sym, x + s / 2, drawY + s / 2 + 1);
    ctx.fillText(sym, x + s / 2, drawY + s / 2 + 1);
    return;
  }

  if (tile.type === 'question_used') {
    ctx.fillStyle = '#78716c';
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 6);
    ctx.fill();
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 6);
    ctx.stroke();
    return;
  }

  if (tile.type === 'hard') {
    const hg = ctx.createLinearGradient(x, drawY, x, drawY + s);
    if (theme === 'castle') {
      const cp = getCastlePalette(world);
      hg.addColorStop(0, cp.hardTop);
      hg.addColorStop(1, cp.hardBot);
    } else if (theme === 'underground') {
      hg.addColorStop(0, '#475569');
      hg.addColorStop(1, '#1e293b');
    } else {
      hg.addColorStop(0, '#b45309');
      hg.addColorStop(1, '#78350f');
    }
    ctx.fillStyle = hg;
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 4, drawY + 4, s - 8, 5);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 1, drawY + 1, s - 2, s - 2, 4);
    ctx.stroke();
    return;
  }

  if (tile.type === 'pipe_tl' || tile.type === 'pipe_tr' || tile.type === 'pipe_bl' || tile.type === 'pipe_br') {
    const isLeft = tile.type === 'pipe_tl' || tile.type === 'pipe_bl';
    const isTop = tile.type === 'pipe_tl' || tile.type === 'pipe_tr';
    const pg = ctx.createLinearGradient(x, 0, x + s, 0);
    if (isLeft) {
      pg.addColorStop(0, '#14532d');
      pg.addColorStop(0.38, '#4ade80');
      pg.addColorStop(0.85, '#16a34a');
      pg.addColorStop(1, '#15803d');
    } else {
      pg.addColorStop(0, '#15803d');
      pg.addColorStop(0.45, '#166534');
      pg.addColorStop(1, '#052e16');
    }
    ctx.fillStyle = pg;
    const inset = isTop ? 0 : 4;
    ctx.fillRect(isLeft ? x + inset : x, drawY, s - inset, s);
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2.5;
    if (isTop) {
      ctx.strokeRect(x + (isLeft ? 1 : -1), drawY + 1, s, s - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      if (isLeft) ctx.fillRect(x + 9, drawY + 5, 10, s - 10);
    } else {
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(x + inset, drawY);
        ctx.lineTo(x + inset, drawY + s);
      } else {
        ctx.moveTo(x + s - inset, drawY);
        ctx.lineTo(x + s - inset, drawY + s);
      }
      ctx.stroke();
    }
    return;
  }

  if (tile.type === 'cloud_plat') {
    const cg = ctx.createLinearGradient(x, drawY, x, drawY + s * 0.6);
    cg.addColorStop(0, '#ef4444');
    cg.addColorStop(0.45, '#f97316');
    cg.addColorStop(1, '#fef08a');
    ctx.fillStyle = cg;
    roundRect(ctx, x, drawY, s, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(x + 12, drawY + 22, s - 24, 10);
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2;
    roundRect(ctx, x, drawY, s, 22, 8);
    ctx.stroke();
    return;
  }

  if (tile.type === 'bridge') {
    const cp = theme === 'castle' ? getCastlePalette(world) : null;
    ctx.fillStyle = cp ? cp.bridgeBody : '#92400e';
    roundRect(ctx, x + 1, drawY + 4, s - 2, 16, 4);
    ctx.fill();
    ctx.fillStyle = cp ? cp.bridgeTop : '#f59e0b';
    ctx.fillRect(x + 4, drawY + 6, s - 8, 4);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 1, drawY + 4, s - 2, 16, 4);
    ctx.stroke();
    // Suspension chain rivets
    ctx.fillStyle = cp ? cp.bridgeRivet : '#cbd5e1';
    ctx.beginPath();
    ctx.arc(x + 8, drawY + 12, 2.5, 0, Math.PI * 2);
    ctx.arc(x + s - 8, drawY + 12, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (tile.type === 'lava') {
    const cp = theme === 'castle' ? getCastlePalette(world) : null;
    const wave = Math.sin(time * 4 + x * 0.08) * 3;
    const lg = ctx.createLinearGradient(0, drawY, 0, drawY + s);
    lg.addColorStop(0, cp ? cp.lavaTop : '#fef08a');
    lg.addColorStop(0.25, cp ? cp.lavaMid : '#f97316');
    lg.addColorStop(1, cp ? cp.lavaBot : '#991b1b');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(x, drawY + s);
    ctx.lineTo(x, drawY + 8 + wave);
    ctx.quadraticCurveTo(x + s / 2, drawY + 2 - wave, x + s, drawY + 8 + wave);
    ctx.lineTo(x + s, drawY + s);
    ctx.closePath();
    ctx.fill();
    if (cp) {
      ctx.strokeStyle = cp.lavaStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, drawY + 8 + wave);
      ctx.quadraticCurveTo(x + s / 2, drawY + 2 - wave, x + s, drawY + 8 + wave);
      ctx.stroke();
    }
    return;
  }

  if (tile.type === 'cannon') {
    ctx.fillStyle = '#1e293b';
    roundRect(ctx, x + 2, drawY + 2, s - 4, s - 4, 6);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 8, drawY + 14, s - 16, 16);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x + 12, drawY + s / 2, 6, 0, Math.PI * 2);
    ctx.arc(x + s - 12, drawY + s / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawFlagPole(
  ctx: CanvasRenderingContext2D,
  x: number,
  flagDropY: number,
  time: number
): void {
  const baseY = 12 * TILE_SIZE;
  const topY = 3.2 * TILE_SIZE;
  // Pole
  const pg = ctx.createLinearGradient(x - 4, 0, x + 4, 0);
  pg.addColorStop(0, '#475569');
  pg.addColorStop(0.5, '#f8fafc');
  pg.addColorStop(1, '#334155');
  ctx.fillStyle = pg;
  ctx.fillRect(x - 4, topY, 8, baseY - topY);

  // Pokéball finial orb
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(x, topY, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(x, topY, 13, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, topY, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 13, topY - 1.5, 26, 3);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(x, topY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Pennant flag waving
  const fy = topY + 18 + flagDropY;
  const wave = Math.sin(time * 8) * 5;
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 4, fy);
  ctx.lineTo(x - 52, fy + 16 + wave);
  ctx.lineTo(x - 4, fy + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Star emblem on flag
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(x - 24, fy + 17 + wave * 0.4, 5, 0, Math.PI * 2);
  ctx.fill();

  // Goal Pokémon Center / Gym finish arch
  const gx = x + 180;
  ctx.fillStyle = '#cbd5e1';
  roundRect(ctx, gx - 58, 9 * TILE_SIZE, 116, 4 * TILE_SIZE, 10);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Red roof dome
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(gx, 9 * TILE_SIZE + 8, 64, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Doorway
  ctx.fillStyle = '#0f172a';
  roundRect(ctx, gx - 20, 11 * TILE_SIZE, 40, 2 * TILE_SIZE, 14);
  ctx.fill();
}

export function drawPlayerPokemon(
  ctx: CanvasRenderingContext2D,
  id: PokemonId,
  stage: EvolutionStage,
  isMega: boolean,
  x: number,
  y: number,
  w: number,
  h: number,
  facing: 1 | -1,
  vx: number,
  vy: number,
  grounded: boolean,
  time: number,
  invulnTimer: number,
  megaTimer: number,
  megaDuration: number,
  starTimer: number,
  megaVariant: MegaVariant = 'X'
): void {
  if (invulnTimer > 0 && Math.floor(invulnTimer * 18) % 2 === 0) {
    return;
  }

  ctx.save();
  const cx = x + w / 2;
  const cy = y + h;
  const isVariantY = (id === 'fire' || id === 'electric') && isMega && megaVariant === 'Y';

  // Ground contact shadow with soft penumbra
  if (grounded) {
    const shGrad = ctx.createRadialGradient(cx, cy + 1, 2, cx, cy + 1, w * 0.56);
    shGrad.addColorStop(0, 'rgba(15,23,42,0.42)');
    shGrad.addColorStop(1, 'rgba(15,23,42,0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 1, w * 0.56, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mega Evolution pulsing aura halo & radial countdown arc
  if (isMega) {
    const auraColor =
      id === 'fire'
        ? isVariantY
          ? '#fb923c'
          : '#38bdf8'
        : id === 'water'
        ? '#06b6d4'
        : id === 'grass'
        ? '#ec4899'
        : isVariantY
        ? '#fb923c'
        : '#fde047';
    const auraR = Math.max(w, h) * (0.76 + Math.sin(time * 12) * 0.08);
    const ag = ctx.createRadialGradient(cx, y + h / 2, auraR * 0.18, cx, y + h / 2, auraR * 1.42);
    ag.addColorStop(0, `${auraColor}72`);
    ag.addColorStop(0.6, `${auraColor}28`);
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(cx, y + h / 2, auraR * 1.42, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting plasma rings for Mega Raichu X / Y
    if (id === 'electric') {
      ctx.save();
      ctx.translate(cx, y + h * 0.48);
      ctx.rotate(time * 4.5);
      ctx.strokeStyle = isVariantY
        ? 'rgba(251, 146, 60, 0.9)'
        : 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = auraColor;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(0, 0, auraR * 0.94, auraR * 0.34, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, auraR * 0.86, auraR * 0.3, -0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Countdown ring around Mega Pokémon
    const frac = Math.max(0, megaTimer / megaDuration);
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, y + h / 2, auraR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();
  }

  // Star / Rainbow Wing rainbow shimmer
  if (starTimer > 0) {
    const hue = (time * 360) % 360;
    ctx.shadowColor = `hsl(${hue}, 95%, 60%)`;
    ctx.shadowBlur = 18;
  }

  // Squash & stretch driven by vertical velocity + running stride bob
  const speedRatio = Math.min(1, Math.abs(vx) / 260);
  const stride = grounded ? Math.sin(time * 16) * speedRatio : 0;
  let sx = 1;
  let sy = 1;
  if (!grounded) {
    sx = vy < 0 ? 0.92 : 1.07;
    sy = vy < 0 ? 1.1 : 0.93;
  } else if (speedRatio > 0.1) {
    sy = 1 + Math.abs(stride) * 0.05;
    sx = 1 - Math.abs(stride) * 0.03;
  }

  ctx.translate(cx, cy);

  // Use the user-provided HD 3D Pokémon render cutout when loaded!
  const cutout = getPlayerSprite(id, stage, isMega, megaVariant);
  if (cutout) {
    // Flip horizontally only when runtime facing differs from the render's native orientation
    const dirSign = cutout.nativeFacing === facing ? 1 : -1;
    ctx.scale(dirSign * sx, sy);

    // Dynamic running bob, lean tilt, and subtle float for liveliness
    const runTilt = grounded ? Math.min(0.12, Math.abs(vx) / 2400) * facing * dirSign : (vy < 0 ? -0.09 : 0.07) * facing * dirSign;
    const bobY = grounded ? -Math.abs(stride) * 3.8 : Math.sin(time * 12) * 1.6;
    ctx.rotate(runTilt);

    // Keep natural aspect ratio inside a crisp, readable hero bounding box
    const visualH = h * (isMega ? 1.62 : stage === 2 ? 1.46 : stage === 1 ? 1.38 : 1.32);
    const drawW = Math.min(visualH * 1.45, visualH * cutout.aspect);
    const drawH = drawW / Math.max(0.45, cutout.aspect);

    const isElecY = id === 'electric' && isMega && megaVariant === 'Y';
    if (isMega) {
      ctx.save();
      ctx.shadowColor =
        id === 'fire'
          ? isVariantY
            ? '#fb923c'
            : '#38bdf8'
          : id === 'water'
          ? '#06b6d4'
          : id === 'grass'
          ? '#ec4899'
          : isElecY
          ? '#fb923c'
          : '#fde047';
      ctx.shadowBlur = 18;
      ctx.drawImage(cutout.canvas, -drawW / 2, -drawH + bobY + 3, drawW, drawH);
      ctx.restore();
    } else {
      ctx.drawImage(cutout.canvas, -drawW / 2, -drawH + bobY + 3, drawW, drawH);
    }
    ctx.restore();
    return;
  }

  ctx.scale(facing * sx, sy);

  // Fallback procedural 3D shading while cutout initializes (rare first frame)
  const fillSphere = (
    gx: number,
    gy: number,
    rx: number,
    ry: number,
    lightHex: string,
    midHex: string,
    darkHex: string,
    rimHex = 'rgba(255,255,255,0.22)'
  ) => {
    const rMax = Math.max(rx, ry);
    const rg = ctx.createRadialGradient(
      gx - rx * 0.36,
      gy - ry * 0.42,
      rMax * 0.06,
      gx,
      gy,
      rMax * 1.18
    );
    rg.addColorStop(0, lightHex);
    rg.addColorStop(0.52, midHex);
    rg.addColorStop(1, darkHex);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(gx, gy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle specular rim crescent on upper edge
    ctx.save();
    ctx.strokeStyle = rimHex;
    ctx.lineWidth = Math.max(1.1, rMax * 0.09);
    ctx.beginPath();
    ctx.ellipse(gx - rx * 0.06, gy - ry * 0.08, rx * 0.84, ry * 0.84, 0, Math.PI * 1.08, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
  };

  // Helper for realistic curved claws
  const drawClaws = (fx: number, fy: number, count: number, color = '#f8fafc') => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(15,23,42,0.7)';
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const cxOff = fx + i * 3.8;
      ctx.beginPath();
      ctx.moveTo(cxOff, fy - 2);
      ctx.lineTo(cxOff + 3.5, fy + 2.5);
      ctx.lineTo(cxOff - 1.2, fy + 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  const bw = w;
  const bh = h;
  const legSwing = stride * 5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.lineWidth = 1.65;

  if (id === 'fire') {
    const isMegaX = isMega && megaVariant === 'X';
    const isMegaY = isMega && megaVariant === 'Y';
    const light = isMegaX
      ? '#475569'
      : isMegaY
      ? '#fdba74'
      : stage === 1
      ? '#f87171'
      : '#fdba74';
    const mid = isMegaX
      ? '#1e293b'
      : isMegaY
      ? '#f97316'
      : stage === 1
      ? '#dc2626'
      : '#ea580c';
    const dark = isMegaX
      ? '#090d16'
      : isMegaY
      ? '#9a3412'
      : stage === 1
      ? '#7f1d1d'
      : '#7c2d12';
    const bellyL = isMegaX ? '#7dd3fc' : isMegaY ? '#fef9c3' : '#fef9c3';
    const bellyD = isMegaX ? '#0284c7' : isMegaY ? '#f59e0b' : '#d97706';
    const flameOuter = isMegaX ? '#0ea5e9' : isMegaY ? '#fb923c' : '#f97316';
    const flameMid = isMegaX ? '#38bdf8' : isMegaY ? '#facc15' : '#fbbf24';
    const flameCore = isMegaX ? '#e0f2fe' : '#fffbeb';
    const flicker = Math.sin(time * 24) * 3;

    // Sweeping anatomically articulated wings for Charizard, Mega X, and soaring Mega Y
    if (stage === 2 || isMega) {
      const flap = grounded
        ? Math.sin(time * (isMegaY ? 7.5 : 6)) * (isMegaY ? 6 : 4)
        : Math.sin(time * (isMegaY ? 20 : 22)) * (isMegaY ? 14 : 11);

      if (isMegaY) {
        // Mega Charizard Y: massive soaring scalloped wings + emerald inner membrane + bone struts
        const wmY = ctx.createLinearGradient(-bw * 0.1, -bh * 1.15, -bw * 1.05, -bh * 0.25);
        wmY.addColorStop(0, '#34d399');
        wmY.addColorStop(0.55, '#0f766e');
        wmY.addColorStop(1, '#115e59');
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.08, -bh * 0.56);
        ctx.quadraticCurveTo(-bw * 0.55, -bh * 1.18 + flap, -bw * 1.16, -bh * 1.06 + flap * 1.1);
        ctx.quadraticCurveTo(-bw * 0.96, -bh * 0.62 + flap * 0.7, -bw * 0.78, -bh * 0.66 + flap * 0.5);
        ctx.quadraticCurveTo(-bw * 0.62, -bh * 0.3 + flap * 0.35, -bw * 0.42, -bh * 0.42 + flap * 0.2);
        ctx.quadraticCurveTo(-bw * 0.25, -bh * 0.28, -bw * 0.1, -bh * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = wmY;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.14, -bh * 0.54);
        ctx.quadraticCurveTo(-bw * 0.52, -bh * 1.06 + flap, -bw * 1.04, -bh * 0.96 + flap * 1.05);
        ctx.quadraticCurveTo(-bw * 0.84, -bh * 0.58 + flap * 0.6, -bw * 0.44, -bh * 0.44 + flap * 0.25);
        ctx.closePath();
        ctx.fill();

        // Wing finger struts
        ctx.save();
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.55, -bh * 0.88 + flap * 0.82);
        ctx.lineTo(-bw * 0.78, -bh * 0.65 + flap * 0.5);
        ctx.moveTo(-bw * 0.48, -bh * 0.84 + flap * 0.75);
        ctx.lineTo(-bw * 0.48, -bh * 0.48 + flap * 0.3);
        ctx.stroke();
        ctx.restore();
      } else {
        const wingMembrane = ctx.createLinearGradient(-bw * 0.2, -bh * 0.95, -bw * 0.85, -bh * 0.32);
        if (isMegaX) {
          wingMembrane.addColorStop(0, '#60a5fa');
          wingMembrane.addColorStop(0.5, '#2563eb');
          wingMembrane.addColorStop(1, '#1e3a8a');
        } else {
          wingMembrane.addColorStop(0, '#2dd4bf');
          wingMembrane.addColorStop(0.6, '#0d9488');
          wingMembrane.addColorStop(1, '#115e59');
        }
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.1, -bh * 0.56);
        ctx.lineTo(-bw * 0.96, -bh * 0.98 + flap);
        ctx.lineTo(-bw * 0.74, -bh * 0.68 + flap * 0.6);
        ctx.lineTo(-bw * 0.52, -bh * 0.34 + flap * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = wingMembrane;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.15, -bh * 0.54);
        ctx.lineTo(-bw * 0.84, -bh * 0.88 + flap);
        ctx.lineTo(-bw * 0.64, -bh * 0.64 + flap * 0.55);
        ctx.lineTo(-bw * 0.43, -bh * 0.42 + flap * 0.35);
        ctx.closePath();
        ctx.fill();

        // Wing bone highlight
        ctx.save();
        ctx.strokeStyle = isMegaX ? '#38bdf8' : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.14, -bh * 0.56);
        ctx.lineTo(-bw * 0.92, -bh * 0.95 + flap);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3D curved flame tail with realistic taper
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.15, -bh * 0.24);
    ctx.quadraticCurveTo(-bw * 0.68, -bh * 0.06, -bw * 0.7, -bh * 0.46);
    ctx.quadraticCurveTo(-bw * 0.5, -bh * 0.26, -bw * 0.12, -bh * 0.38);
    ctx.fill();
    ctx.stroke();

    // Glowing layered volumetric tail flame (taller soaring plume for Mega Y!)
    ctx.save();
    ctx.shadowColor = flameOuter;
    ctx.shadowBlur = isMega ? 18 : 14;
    const fRx = 8 + (isMegaY ? 4.5 : isMegaX ? 3.5 : 0);
    const fRy = 11 + (isMegaY ? 8.5 : isMegaX ? 4.5 : 0);
    ctx.fillStyle = flameOuter;
    ctx.beginPath();
    ctx.ellipse(-bw * 0.69, -bh * 0.52 + flicker * 0.35, fRx, fRy, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flameMid;
    ctx.beginPath();
    ctx.ellipse(-bw * 0.69, -bh * 0.5 + flicker * 0.28, fRx * 0.7, fRy * 0.72, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flameCore;
    ctx.beginPath();
    ctx.arc(-bw * 0.69, -bh * 0.47 + flicker * 0.22, fRx * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Depth-sorted rear & front legs + ivory claws
    fillSphere(-bw * 0.16 + legSwing, -bh * 0.09, bw * 0.16, bh * 0.1, light, mid, dark);
    drawClaws(-bw * 0.12 + legSwing, -2, 2);
    fillSphere(bw * 0.16 - legSwing, -bh * 0.09, bw * 0.16, bh * 0.1, light, mid, dark);
    drawClaws(bw * 0.18 - legSwing, -2, 2);

    // Volumetric torso + scaled belly plate
    fillSphere(
      0,
      -bh * 0.4,
      bw * 0.38,
      bh * 0.31,
      light,
      mid,
      dark,
      isMegaX ? 'rgba(56,189,248,0.45)' : 'rgba(255,237,213,0.32)'
    );
    const bg = ctx.createRadialGradient(bw * 0.08, -bh * 0.45, 2, bw * 0.12, -bh * 0.38, bw * 0.26);
    bg.addColorStop(0, bellyL);
    bg.addColorStop(1, bellyD);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(bw * 0.13, -bh * 0.38, bw * 0.19, bh * 0.23, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Subtle shoulder fin on Mega Charizard Y or armor spike on Mega X
    if (isMegaY) {
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.moveTo(bw * 0.16, -bh * 0.48);
      ctx.lineTo(-bw * 0.02, -bh * 0.56);
      ctx.lineTo(bw * 0.1, -bh * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (isMegaX) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.18, -bh * 0.6);
      ctx.lineTo(-bw * 0.34, -bh * 0.74);
      ctx.lineTo(-bw * 0.08, -bh * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 3D Head + sculpted snout + nostrils + horns
    fillSphere(bw * 0.08, -bh * 0.74, bw * 0.33, bh * 0.22, light, mid, dark);
    // Snout
    fillSphere(bw * 0.28, -bh * 0.69, bw * 0.16, bh * 0.1, light, mid, dark);
    // Nostril slit
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(bw * 0.36, -bh * 0.72, 1.3, 0, Math.PI * 2);
    ctx.fill();

    if (isMegaY) {
      // Swept triple curved horn crest for Mega Charizard Y
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.02, -bh * 0.88);
      ctx.lineTo(-bw * 0.16, -bh * 1.24);
      ctx.lineTo(bw * 0.08, -bh * 0.94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.12, -bh * 0.84);
      ctx.lineTo(-bw * 0.38, -bh * 1.08);
      ctx.lineTo(-bw * 0.04, -bh * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (stage >= 1 || isMegaX) {
      ctx.fillStyle = isMegaX ? '#38bdf8' : mid;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.08, -bh * 0.88);
      ctx.lineTo(-bw * 0.32, -bh * 1.15);
      ctx.lineTo(bw * 0.04, -bh * 0.94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Blazing cyan mouth/shoulder flames for Mega Charizard X
    if (isMegaX) {
      ctx.save();
      ctx.shadowColor = '#0ea5e9';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(bw * 0.32, -bh * 0.67);
      ctx.lineTo(bw * 0.68, -bh * 0.82 + flicker);
      ctx.lineTo(bw * 0.38, -bh * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Fierce brow ridge + expressive specular eyes
    ctx.fillStyle = isMegaX ? '#ef4444' : '#ffffff';
    ctx.beginPath();
    ctx.ellipse(bw * 0.2, -bh * 0.78, 5, 5.8, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isMegaX ? '#fee2e2' : isMegaY ? '#10b981' : '#0f766e';
    ctx.beginPath();
    ctx.ellipse(bw * 0.22, -bh * 0.78, 2.8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bw * 0.24, -bh * 0.8, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'water') {
    const light = isMega ? '#60a5fa' : '#7dd3fc';
    const mid = isMega ? '#1d4ed8' : stage === 1 ? '#3b82f6' : '#0ea5e9';
    const dark = isMega ? '#172554' : '#0369a1';
    const shellL = isMega ? '#64748b' : '#b45309';
    const shellM = isMega ? '#334155' : '#92400e';
    const shellD = isMega ? '#020617' : '#451a03';

    // Fluffy curling cloud tail
    fillSphere(-bw * 0.42, -bh * 0.28, stage >= 1 ? 13 : 9, stage >= 1 ? 11 : 8, '#ffffff', '#e0f2fe', '#94a3b8');

    // Brushed metallic 3D twin shoulder Hydro Cannons (Blastoise / Mega Blastoise)
    if (stage === 2 || isMega) {
      const cg = ctx.createLinearGradient(0, -18, 16, 4);
      cg.addColorStop(0, '#f8fafc');
      cg.addColorStop(0.35, '#cbd5e1');
      cg.addColorStop(0.7, '#64748b');
      cg.addColorStop(1, '#1e293b');
      ctx.save();
      ctx.translate(-bw * 0.14, -bh * 0.64);
      ctx.rotate(-0.48);
      ctx.fillStyle = cg;
      roundRect(ctx, -5, -21, 18, 25, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.ellipse(4, -19, 6.8, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.ellipse(4, -19, 3.5, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (isMega) {
        // Massive central dorsal Mega Cannon with glowing cyan ring
        ctx.fillStyle = cg;
        roundRect(ctx, -bw * 0.24, -bh * 1.15, 36, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bw * 0.16, -bh * 1.11, 12, 14);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(bw * 0.18, -bh * 1.09, 10, 10);
      }
    }

    // 3D domed tortoise shell with hexagonal scute ridge shading
    fillSphere(-bw * 0.14, -bh * 0.44, bw * 0.35, bh * 0.33, shellL, shellM, shellD);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-bw * 0.15, -bh * 0.46, bw * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Legs with clawed toes
    fillSphere(-bw * 0.15 + legSwing, -bh * 0.09, bw * 0.16, bh * 0.1, light, mid, dark);
    drawClaws(-bw * 0.11 + legSwing, -2, 2);
    fillSphere(bw * 0.17 - legSwing, -bh * 0.09, bw * 0.16, bh * 0.1, light, mid, dark);
    drawClaws(bw * 0.19 - legSwing, -2, 2);

    // Glossy cream plastron belly with segmented plate line
    fillSphere(bw * 0.12, -bh * 0.4, bw * 0.27, bh * 0.27, '#fefce8', '#fde68a', '#b45309');
    ctx.save();
    ctx.strokeStyle = 'rgba(146, 64, 14, 0.35)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.05, -bh * 0.4);
    ctx.lineTo(bw * 0.32, -bh * 0.4);
    ctx.moveTo(bw * 0.13, -bh * 0.6);
    ctx.lineTo(bw * 0.13, -bh * 0.2);
    ctx.stroke();
    ctx.restore();

    // 3D rounded head + lower jaw line
    fillSphere(bw * 0.1, -bh * 0.76, bw * 0.31, bh * 0.23, light, mid, dark);

    if (stage === 1) {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.08, -bh * 0.84);
      ctx.lineTo(-bw * 0.38, -bh * 1.04);
      ctx.lineTo(-bw * 0.12, -bh * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glossy specular eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(bw * 0.22, -bh * 0.78, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isMega ? '#dc2626' : '#1e3a8a';
    ctx.beginPath();
    ctx.ellipse(bw * 0.24, -bh * 0.78, 2.8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bw * 0.25, -bh * 0.8, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'grass') {
    const light = isMega ? '#2dd4bf' : '#34d399';
    const mid = isMega ? '#0d9488' : '#10b981';
    const dark = isMega ? '#134e4a' : '#065f46';

    // Bulb / Bud / Grand 3D Rafflesia Flower on back with leaf venation!
    if (stage === 0) {
      fillSphere(-bw * 0.08, -bh * 0.68, bw * 0.34, bw * 0.3, '#4ade80', '#16a34a', '#14532d');
    } else if (stage === 1) {
      fillSphere(-bw * 0.08, -bh * 0.68, bw * 0.38, bh * 0.17, '#4ade80', '#16a34a', '#14532d');
      fillSphere(-bw * 0.08, -bh * 0.88, 13, 12, '#fda4af', '#f43f5e', '#9f1239');
    } else {
      ctx.fillStyle = isMega ? '#10b981' : '#15803d';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.1, -bh * 0.58);
      ctx.lineTo(-bw * 0.62, -bh * 0.74);
      ctx.lineTo(-bw * 0.1, -bh * 0.79);
      ctx.lineTo(bw * 0.42, -bh * 0.74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Leaf midrib veins
      ctx.save();
      ctx.strokeStyle = 'rgba(220,252,231,0.38)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.54, -bh * 0.73);
      ctx.lineTo(bw * 0.34, -bh * 0.73);
      ctx.stroke();
      ctx.restore();

      const pL = isMega ? '#f9a8d4' : '#fb7185';
      const pM = isMega ? '#ec4899' : '#e11d48';
      const pD = isMega ? '#831843' : '#881337';
      for (let i = -1; i <= 1; i++) {
        fillSphere(-bw * 0.08 + i * 15, -bh * 0.9, 13, 10, pL, pM, pD);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.arc(-bw * 0.08 + i * 15, -bh * 0.9, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      fillSphere(-bw * 0.08, -bh * 0.9, 8.5, 6.2, '#fef08a', '#facc15', '#b45309');
    }

    // Sturdy 3D quadruped body
    fillSphere(0, -bh * 0.38, bw * 0.46, bh * 0.28, light, mid, dark);

    // Darker organic skin spots
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(-bw * 0.16, -bh * 0.44, 5, 0, Math.PI * 2);
    ctx.arc(bw * 0.04, -bh * 0.32, 4, 0, Math.PI * 2);
    ctx.fill();

    // Depth-sorted legs + ivory claws
    fillSphere(-bw * 0.22 + legSwing, -bh * 0.09, bw * 0.14, bh * 0.1, light, mid, dark);
    drawClaws(-bw * 0.2 + legSwing, -2, 2);
    fillSphere(bw * 0.22 - legSwing, -bh * 0.09, bw * 0.14, bh * 0.1, light, mid, dark);
    drawClaws(bw * 0.22 - legSwing, -2, 2);

    // Ear crest
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(bw * 0.08, -bh * 0.6);
    ctx.lineTo(bw * 0.2, -bh * 0.78);
    ctx.lineTo(bw * 0.3, -bh * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy red eye
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(bw * 0.26, -bh * 0.46, 5.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bw * 0.28, -bh * 0.48, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Electric 4-level line: Pichu (0) → Pikachu (1) → Raichu (2) → Mega Raichu (isMega)
    const isRaichu = stage === 2 || isMega;
    const isPichu = stage === 0 && !isMega;
    const light = isMega ? '#fefce8' : isRaichu ? '#fde047' : '#fef9c3';
    const mid = isMega ? '#facc15' : isRaichu ? '#f59e0b' : '#facc15';
    const dark = isMega ? '#d97706' : isRaichu ? '#b45309' : '#ca8a04';
    const rim = isMega ? 'rgba(255,255,255,0.68)' : 'rgba(254,249,195,0.34)';

    // Tail: lightning bolt for Pichu/Pikachu, black cord + glowing plasma gold blade for Raichu/Mega Raichu!
    if (isRaichu) {
      ctx.strokeStyle = isMega ? '#fde047' : '#3f2e21';
      ctx.lineWidth = isMega ? 4.5 : 4;
      if (isMega) {
        ctx.save();
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.moveTo(-bw * 0.22, -bh * 0.22);
      ctx.bezierCurveTo(-bw * 0.65, -bh * 0.1, -bw * 0.68, -bh * 0.68, -bw * 0.5, -bh * 0.78);
      ctx.stroke();
      ctx.strokeStyle = isMega ? '#fef9c3' : 'rgba(15,23,42,0.82)';
      ctx.lineWidth = 2;
      ctx.fillStyle = isMega ? '#fffbeb' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.48, -bh * 0.76);
      ctx.lineTo(-bw * 0.84, -bh * 1.02);
      ctx.lineTo(-bw * 0.6, -bh * 0.62);
      ctx.lineTo(-bw * 0.88, -bh * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (isMega) ctx.restore();
    } else {
      ctx.fillStyle = isPichu ? '#1e293b' : '#facc15';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.2, -bh * 0.26);
      ctx.lineTo(-bw * 0.52, -bh * 0.46);
      ctx.lineTo(-bw * 0.36, -bh * 0.54);
      ctx.lineTo(-bw * 0.72, -bh * 0.86);
      ctx.lineTo(-bw * 0.48, -bh * 0.88);
      ctx.lineTo(-bw * 0.22, -bh * 0.52);
      ctx.lineTo(-bw * 0.34, -bh * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Ears (swept elongated plasma-tipped bolt ears on Mega Raichu!)
    const earSwing = Math.sin(time * 10) * 1.5;
    if (isRaichu) {
      ctx.fillStyle = isMega ? '#78350f' : '#451a03';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.14, -bh * 0.84);
      ctx.quadraticCurveTo(
        -bw * (isMega ? 0.56 : 0.42),
        -bh * (isMega ? 1.28 : 1.18) + earSwing,
        -bw * (isMega ? 0.36 : 0.28),
        -bh * (isMega ? 1.08 : 1.04) + earSwing
      );
      ctx.lineTo(0, -bh * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bw * 0.1, -bh * 0.84);
      ctx.quadraticCurveTo(
        bw * (isMega ? 0.44 : 0.34),
        -bh * (isMega ? 1.26 : 1.18) - earSwing,
        bw * (isMega ? 0.26 : 0.18),
        -bh * (isMega ? 1.06 : 1.02) - earSwing
      );
      ctx.lineTo(bw * 0.28, -bh * 0.84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (isMega) {
        // Golden lightning ear flare
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-bw * 0.35, -bh * 1.12 + earSwing, 4, 0, Math.PI * 2);
        ctx.arc(bw * 0.27, -bh * 1.12 - earSwing, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const earTip = '#0f172a';
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.14, -bh * 0.84);
      ctx.lineTo(-bw * 0.38, -bh * 1.2 + earSwing);
      ctx.lineTo(0, -bh * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = earTip;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.28, -bh * 1.07 + earSwing * 0.7);
      ctx.lineTo(-bw * 0.38, -bh * 1.2 + earSwing);
      ctx.lineTo(-bw * 0.13, -bh * 1.02 + earSwing * 0.4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.moveTo(bw * 0.08, -bh * 0.84);
      ctx.lineTo(bw * 0.22, -bh * 1.22 - earSwing);
      ctx.lineTo(bw * 0.28, -bh * 0.84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = earTip;
      ctx.beginPath();
      ctx.moveTo(bw * 0.16, -bh * 1.08 - earSwing * 0.7);
      ctx.lineTo(bw * 0.22, -bh * 1.22 - earSwing);
      ctx.lineTo(bw * 0.26, -bh * 1.06 - earSwing * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    // Feet (brown paws on Raichu / Mega Raichu)
    fillSphere(
      -bw * 0.18 + legSwing,
      -bh * 0.08,
      bw * 0.15,
      bh * 0.09,
      isRaichu ? '#78350f' : light,
      isRaichu ? '#451a03' : mid,
      isRaichu ? '#271204' : dark,
      rim
    );
    fillSphere(
      bw * 0.18 - legSwing,
      -bh * 0.08,
      bw * 0.15,
      bh * 0.09,
      isRaichu ? '#78350f' : light,
      isRaichu ? '#451a03' : mid,
      isRaichu ? '#271204' : dark,
      rim
    );

    // 3D glossy fur body
    fillSphere(0, -bh * 0.36, bw * 0.38, bh * 0.28, light, mid, dark, rim);
    if (isRaichu) {
      fillSphere(bw * 0.1, -bh * 0.34, bw * 0.22, bh * 0.21, '#ffffff', '#f8fafc', '#cbd5e1');
    } else if (!isPichu) {
      ctx.fillStyle = '#78350f';
      roundRect(ctx, -bw * 0.34, -bh * 0.44, bw * 0.22, 5, 2);
      ctx.fill();
      roundRect(ctx, -bw * 0.32, -bh * 0.32, bw * 0.2, 5, 2);
      ctx.fill();
    }

    // 3D Head
    fillSphere(bw * 0.04, -bh * 0.72, bw * 0.33, bh * 0.24, light, mid, dark, rim);

    // Iconic crackling cheek pouches
    ctx.save();
    ctx.fillStyle = isMega ? '#ffffff' : isRaichu ? '#fef08a' : isPichu ? '#f43f5e' : '#ef4444';
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = isMega ? 16 : stage >= 1 ? 8 : 3;
    ctx.beginPath();
    ctx.arc(bw * 0.22, -bh * 0.64, isMega ? 8.5 : isRaichu ? 7.5 : 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Live crackling double-forked electric arcs on Pikachu / Raichu / Mega Raichu
    if (stage >= 1 && (isMega || Math.sin(time * 28) > 0.1)) {
      ctx.save();
      ctx.strokeStyle = isMega ? '#ffffff' : '#fef08a';
      ctx.lineWidth = isMega ? 2.4 : 1.8;
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = isMega ? 10 : 4;
      ctx.beginPath();
      ctx.moveTo(bw * 0.26, -bh * 0.64);
      ctx.lineTo(bw * 0.44, -bh * 0.74);
      ctx.lineTo(bw * 0.37, -bh * 0.58);
      ctx.lineTo(bw * 0.52, -bh * 0.64);
      ctx.stroke();
      if (isMega) {
        ctx.beginPath();
        ctx.moveTo(-bw * 0.2, -bh * 0.62);
        ctx.lineTo(-bw * 0.42, -bh * 0.72);
        ctx.lineTo(-bw * 0.34, -bh * 0.54);
        ctx.lineTo(-bw * 0.5, -bh * 0.6);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Glossy expressive dark brown eyes
    ctx.fillStyle = isMega ? '#38bdf8' : '#1e1b18';
    ctx.beginPath();
    ctx.ellipse(bw * 0.19, -bh * 0.76, 4.8, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bw * 0.21, -bh * 0.79, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawEnemyPokemon(
  ctx: CanvasRenderingContext2D,
  kind: EnemyKind,
  x: number,
  y: number,
  w: number,
  h: number,
  vx: number,
  time: number,
  shelled: boolean,
  stunTimer: number
): void {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h;
  const facing = vx >= 0 ? 1 : -1;
  ctx.translate(cx, cy);
  const bob = Math.sin(time * 12) * 1.5;

  const enemyCutout = getEnemySprite(kind);
  if (enemyCutout) {
    ctx.save();
    const isFloating = kind === 'zubat' || kind === 'geodude' || kind === 'magikarp' || kind === 'tentacool';
    const isPlant = kind === 'bellsprout';
    const hover = isFloating
      ? Math.sin(time * 6 + cx * 0.05) * 4
      : kind === 'slugma'
      ? Math.sin(time * 7) * 1.5
      : Math.abs(Math.sin(time * 10 + cx * 0.03)) * -2;

    if (kind === 'voltorb') {
      // Rolling Poké Ball missile spins along its direction of travel
      const rSize = Math.max(w, h) * 1.08;
      ctx.translate(0, -rSize * 0.5);
      ctx.rotate(time * 10 * facing);
      ctx.drawImage(enemyCutout.canvas, -rSize / 2, -rSize / 2, rSize, rSize);
    } else {
      const dirSign = isPlant || kind === 'ferroseed' ? 1 : enemyCutout.nativeFacing === facing ? 1 : -1;
      ctx.scale(dirSign, 1);
      if (isPlant) {
        ctx.rotate(Math.sin(time * 4 + cx * 0.04) * 0.05);
      }
      const heightBoost =
        kind === 'bellsprout'
          ? 1.18
          : kind === 'cubone'
          ? 1.18
          : kind === 'zubat'
          ? 1.38
          : kind === 'geodude'
          ? 1.24
          : kind === 'tentacool'
          ? 1.25
          : kind === 'magikarp'
          ? 1.22
          : kind === 'rattata'
          ? 1.28
          : 1.15;
      let targetH = h * heightBoost;
      let targetW = targetH * enemyCutout.aspect;
      const maxW = kind === 'zubat' || kind === 'geodude' ? w * 2.1 : w * 1.6;
      if (targetW > maxW) {
        targetW = maxW;
        targetH = targetW / Math.max(0.4, enemyCutout.aspect);
      }
      if (shelled && (kind === 'shuckle' || kind === 'shellder')) {
        // Tuck & wobble slightly when kicked as a shell
        ctx.translate(0, -targetH * 0.42);
        ctx.scale(1.06, 0.82);
        if (Math.abs(vx) > 20) ctx.rotate(time * 14);
        ctx.drawImage(enemyCutout.canvas, -targetW / 2, -targetH * 0.5, targetW, targetH);
      } else {
        ctx.drawImage(enemyCutout.canvas, -targetW / 2, -targetH + hover + 2, targetW, targetH);
      }
    }
    ctx.restore();

    // Sleep Powder / Blizzard stun stars overlay
    if (stunTimer > 0) {
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 3; i++) {
        const a = time * 6 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 14, -h - 8 + Math.sin(a) * 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (kind !== 'bellsprout' && kind !== 'ferroseed' && kind !== 'voltorb' && kind !== 'slugma') {
    ctx.scale(facing, 1);
  }
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';

  if (kind === 'rattata') {
    // Purple & cream classic Goomba replacement
    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.44 + bob, w * 0.46, h * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ears
    ctx.beginPath();
    ctx.arc(-w * 0.28, -h * 0.78 + bob, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cream belly
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(w * 0.14, -h * 0.34 + bob, w * 0.22, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Curled tail
    ctx.strokeStyle = '#7e22ce';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-w * 0.46, -h * 0.56, 7, 0.5, 4.2);
    ctx.stroke();
    // Buck tooth + angry eye
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w * 0.22, -h * 0.3 + bob, 5, 6);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(w * 0.2, -h * 0.54 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'shuckle' || kind === 'shellder') {
    const shellCol = kind === 'shuckle' ? '#dc2626' : '#7e22ce';
    const spotCol = kind === 'shuckle' ? '#fef9c3' : '#c084fc';
    if (shelled) {
      ctx.fillStyle = shellCol;
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.42, w * 0.48, h * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spotCol;
      ctx.beginPath();
      ctx.arc(-7, -h * 0.46, 5, 0, Math.PI * 2);
      ctx.arc(8, -h * 0.38, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = shellCol;
      ctx.beginPath();
      ctx.ellipse(-3, -h * 0.46 + bob, w * 0.4, h * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spotCol;
      ctx.beginPath();
      ctx.arc(-8, -h * 0.52 + bob, 5, 0, Math.PI * 2);
      ctx.fill();
      // Peeking head
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(w * 0.34, -h * 0.5 + bob, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.4, -h * 0.52 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'zubat') {
    const flap = Math.sin(time * 22) * 10;
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(-4, -h * 0.52);
    ctx.lineTo(-w * 0.68, -h * 0.8 + flap);
    ctx.lineTo(-w * 0.4, -h * 0.28 + flap * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, -h * 0.52);
    ctx.lineTo(w * 0.68, -h * 0.8 + flap);
    ctx.lineTo(w * 0.4, -h * 0.28 + flap * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.5, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'bellsprout') {
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.sin(time * 5) * 8, -h * 0.45, 0, -h * 0.72);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.78, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, -h * 0.86, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'geodude') {
    // Iron-rock armored enemy (immune to standard fireballs!)
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(0, -h * 0.45, w * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(-w * 0.56, -h * 0.56, 12, 10);
    ctx.strokeRect(-w * 0.56, -h * 0.56, 12, 10);
    ctx.fillRect(w * 0.34, -h * 0.56, 12, 10);
    ctx.strokeRect(w * 0.34, -h * 0.56, 12, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -h * 0.54, 7, 4);
  } else if (kind === 'cubone') {
    // Hammer Bro replacement wearing skull helm!
    ctx.fillStyle = '#a16207';
    roundRect(ctx, -w * 0.34, -h * 0.56, w * 0.68, h * 0.5, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.76, w * 0.38, h * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(w * 0.14, -h * 0.76, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'ferroseed') {
    // Spiky steel orb (do not stomp!)
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(0, -h * 0.46, w * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + time * 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.2) * 11, -h * 0.46 + Math.sin(a - 0.2) * 11);
      ctx.lineTo(Math.cos(a) * 20, -h * 0.46 + Math.sin(a) * 20);
      ctx.lineTo(Math.cos(a + 0.2) * 11, -h * 0.46 + Math.sin(a + 0.2) * 11);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'voltorb') {
    // Rocket Voltorb missile
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -h * 0.5, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, -h * 0.5, 16, 0, Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -h * 0.5, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-7, -h * 0.56, 4, 4);
    ctx.fillRect(3, -h * 0.56, 4, 4);
  } else if (kind === 'magikarp') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.5, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-16, -h * 0.5);
    ctx.lineTo(-26, -h * 0.72);
    ctx.lineTo(-26, -h * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(9, -h * 0.54, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(10, -h * 0.54, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'tentacool') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -h * 0.6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-8, -h * 0.64, 4, 0, Math.PI * 2);
    ctx.arc(8, -h * 0.64, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -h * 0.35);
    ctx.lineTo(-8 + Math.sin(time * 8) * 4, -2);
    ctx.moveTo(6, -h * 0.35);
    ctx.lineTo(8 - Math.sin(time * 8) * 4, -2);
    ctx.stroke();
  } else {
    // Slugma lava jumper
    const flicker = Math.sin(time * 20) * 3;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(0, -h * 0.48, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-8, -h * 0.56);
    ctx.lineTo(0, -h * 1.05 + flicker);
    ctx.lineTo(8, -h * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-5, -h * 0.5, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -h * 0.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sleep Powder stun stars overlay
  if (stunTimer > 0) {
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14, -h - 8 + Math.sin(a) * 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawPipeRouteMarker(
  ctx: CanvasRenderingContext2D,
  pipeLeftX: number,
  pipeTopY: number,
  time: number,
  isExit = false
): void {
  ctx.save();
  const cx = pipeLeftX + TILE_SIZE;
  const bob = Math.sin(time * 6) * 4;
  const cy = pipeTopY - 22 + bob;

  ctx.shadowColor = isExit ? '#34d399' : '#fbbf24';
  ctx.shadowBlur = 12;
  ctx.fillStyle = isExit ? '#34d399' : '#fbbf24';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;

  // Classic crisp directional chevron arrow above warp pipe
  ctx.beginPath();
  if (isExit) {
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 10, cy + 4);
    ctx.lineTo(cx - 10, cy + 4);
  } else {
    ctx.moveTo(cx, cy + 6);
    ctx.lineTo(cx + 10, cy - 6);
    ctx.lineTo(cx - 10, cy - 6);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.font = '800 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  const label = isExit ? 'UP / EXIT' : 'DOWN';
  ctx.strokeText(label, cx, cy - 11);
  ctx.fillText(label, cx, cy - 11);
  ctx.restore();
}

export function drawBossPokemon(
  ctx: CanvasRenderingContext2D,
  spec: BossSpec,
  x: number,
  y: number,
  facing: 1 | -1,
  hp: number,
  flashTimer: number,
  time: number,
  telegraph = 0,
  phase = 1
): void {
  ctx.save();
  const cx = x + spec.width / 2;
  const cy = y + spec.height;
  ctx.translate(cx, cy);

  if (flashTimer > 0 && Math.floor(flashTimer * 24) % 2 === 0) {
    ctx.filter = 'brightness(2.2)';
  }

  const w = spec.width;
  const h = spec.height;
  const bob = Math.sin(time * 6) * 3;

  // Ground shadow
  ctx.fillStyle = 'rgba(15,23,42,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.65, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Imposing boss aura (intensifies crimson in Phase 2!)
  const auraCol = phase >= 2 ? '#ef4444' : spec.accentColor;
  const ag = ctx.createRadialGradient(0, -h * 0.55, 10, 0, -h * 0.55, w * 1.15);
  ag.addColorStop(0, `${auraCol}${phase >= 2 ? '66' : '44'}`);
  ag.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.arc(0, -h * 0.55, w * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Telegraph attack wind-up ring!
  if (telegraph > 0) {
    ctx.save();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, -h * 0.55, w * (0.55 + telegraph * 0.55), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const bossCutout = getBossPhaseSprite(spec.id, phase);
  if (bossCutout) {
    const dirSign = bossCutout.nativeFacing === facing ? 1 : -1;
    ctx.scale(dirSign, 1);
    const hover =
      spec.id === 'mewtwo' ||
      spec.id === 'articuno' ||
      spec.id === 'hooh' ||
      spec.id === 'arceus'
        ? Math.sin(time * 4.6) * 9 - 8
        : spec.id === 'dragonite' && phase >= 2
        ? Math.sin(time * 5.2) * 6 - 5
        : bob;
    const isEvolvedPhase =
      phase >= 3 || (phase >= 2 && Boolean(getBossMegaSprite(spec.id)));
    const visualH = h * (phase >= 3 ? 1.72 : isEvolvedPhase ? 1.62 : 1.48);
    const drawW = Math.min(visualH * 1.45, visualH * bossCutout.aspect);
    const drawH = drawW / Math.max(0.45, bossCutout.aspect);
    if (isEvolvedPhase) {
      ctx.save();
      const mg = ctx.createRadialGradient(0, -drawH * 0.45, 8, 0, -drawH * 0.45, drawW * 0.72);
      mg.addColorStop(0, phase >= 3 ? 'rgba(163, 230, 53, 0.36)' : 'rgba(250, 204, 21, 0.35)');
      mg.addColorStop(0.5, phase >= 3 ? 'rgba(34, 197, 94, 0.25)' : 'rgba(236, 72, 153, 0.25)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.45, drawW * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.drawImage(bossCutout.canvas, -drawW / 2, -drawH + hover + 4, drawW, drawH);
    ctx.restore();
  } else {
    // Procedural fallback silhouettes are drawn facing right natively
    ctx.scale(facing, 1);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';

    if (spec.id === 'onix') {
      for (let i = 3; i >= 0; i--) {
        const rx = -i * 12;
        const ry = -h * (0.2 + i * 0.19) + bob * (i * 0.25);
        const rad = 16 + (3 - i) * 3.5;
        ctx.fillStyle = i % 2 === 0 ? spec.primaryColor : spec.secondaryColor;
        ctx.beginPath();
        ctx.arc(rx, ry, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = spec.accentColor;
      ctx.beginPath();
      ctx.moveTo(4, -h * 0.92 + bob);
      ctx.lineTo(14, -h * 1.18 + bob);
      ctx.lineTo(-8, -h * 0.88 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (spec.id === 'gyarados') {
      ctx.fillStyle = spec.primaryColor;
      ctx.beginPath();
      ctx.ellipse(-6, -h * 0.38, w * 0.42, h * 0.34, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.secondaryColor;
      ctx.beginPath();
      ctx.ellipse(8, -h * 0.4 + bob, w * 0.24, h * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = spec.primaryColor;
      ctx.beginPath();
      ctx.ellipse(12, -h * 0.78 + bob, w * 0.36, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.accentColor;
      ctx.beginPath();
      ctx.moveTo(-4, -h * 0.95 + bob);
      ctx.lineTo(10, -h * 1.18 + bob);
      ctx.lineTo(22, -h * 0.9 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      if (spec.id === 'dragonite') {
        ctx.fillStyle = spec.accentColor;
        ctx.beginPath();
        ctx.moveTo(-8, -h * 0.6);
        ctx.lineTo(-w * 0.78, -h * 0.98 + bob * 1.8);
        ctx.lineTo(-w * 0.35, -h * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = spec.primaryColor;
      roundRect(ctx, -w * 0.42, -h * 0.72 + bob, w * 0.84, h * 0.62, spec.id === 'golem' ? 32 : 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.secondaryColor;
      ctx.beginPath();
      ctx.ellipse(8, -h * 0.4 + bob, w * 0.24, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      if (spec.id === 'metagross') {
        ctx.strokeStyle = spec.secondaryColor;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-14, -h * 0.64 + bob);
        ctx.lineTo(22, -h * 0.36 + bob);
        ctx.moveTo(22, -h * 0.64 + bob);
        ctx.lineTo(-14, -h * 0.36 + bob);
        ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
      }
      ctx.fillStyle = spec.accentColor;
      ctx.beginPath();
      ctx.moveTo(4, -h * 0.78 + bob);
      ctx.lineTo(14, -h * 1.02 + bob);
      ctx.lineTo(-6, -h * 0.78 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(w * 0.16, -h * 0.78 + bob, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w * 0.18, -h * 0.79 + bob, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Mini health pip bar right above boss
  const bw = 82;
  const bx = x + spec.width / 2 - bw / 2;
  const by = y - 28;
  ctx.fillStyle = 'rgba(15,23,42,0.82)';
  roundRect(ctx, bx, by, bw, 9, 4);
  ctx.fill();
  ctx.fillStyle = phase >= 2 ? '#f43f5e' : '#ef4444';
  roundRect(ctx, bx + 1.5, by + 1.5, Math.max(0, ((bw - 3) * hp) / spec.maxHp), 6, 3);
  ctx.fill();
}

export function drawPowerItem(
  ctx: CanvasRenderingContext2D,
  kind: 'power' | 'mega' | 'star' | 'oneup' | 'coin',
  x: number,
  y: number,
  pokemonId: PokemonId,
  time: number
): void {
  ctx.save();
  const cx = x + 15;
  const cy = y + 15;
  const bob = Math.sin(time * 6) * 2.5;
  ctx.translate(cx, cy + bob);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;

  if (kind === 'coin') {
    const spin = Math.max(0.25, Math.abs(Math.cos(time * 5 + x * 0.1)));
    ctx.scale(spin, 1);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-2, -2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'mega') {
    // Rotating Rainbow Mega Stone / Key Stone prism!
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 16);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, '#38bdf8');
    grad.addColorStop(0.8, '#a855f7');
    grad.addColorStop(1, '#ec4899');
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 14;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    // DNA swirl icon inside
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0.3, Math.PI * 1.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(6, 4);
    ctx.stroke();
  } else if (kind === 'star') {
    ctx.rotate(time * 3);
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 15 : 7;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'oneup') {
    // Golden Max Revive diamond
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(13, 0);
    ctx.lineTo(0, 15);
    ctx.lineTo(-13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#bbf7d0';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
  } else if (pokemonId === 'fire') {
    // Charcoal Flame Orb — glowing dark volcanic core crowned with flickering flame!
    const flicker = Math.sin(time * 18) * 2.5;
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.45)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();

    // Outer flickering flame silhouette
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(0, -18 - flicker);
    ctx.quadraticCurveTo(13, -7, 12, 4);
    ctx.quadraticCurveTo(10, 14, 0, 15);
    ctx.quadraticCurveTo(-10, 14, -12, 4);
    ctx.quadraticCurveTo(-13, -7, 0, -18 - flicker);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright flame + charcoal ember core
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(0, -10 - flicker * 0.7);
    ctx.quadraticCurveTo(7, -1, 6, 7);
    ctx.quadraticCurveTo(0, 12, -6, 7);
    ctx.quadraticCurveTo(-7, -1, 0, -10 - flicker * 0.7);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(0, 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pokemonId === 'water') {
    // Mystic Water — shimmering aqua teardrop jewel with pulsing ripple rings!
    const ripple = (time * 1.6) % 1;
    ctx.strokeStyle = `rgba(56, 189, 248, ${1 - ripple})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 3, 12 + ripple * 11, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    const wg = ctx.createRadialGradient(-3, 1, 2, 0, 4, 16);
    wg.addColorStop(0, '#e0f2fe');
    wg.addColorStop(0.4, '#38bdf8');
    wg.addColorStop(1, '#0369a1');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.bezierCurveTo(13, -2, 14, 13, 0, 15);
    ctx.bezierCurveTo(-14, 13, -13, -2, 0, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(-4, 2, 3, 5, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (pokemonId === 'grass') {
    // Miracle Seed — glowing emerald seed sprouting swaying twin leaves!
    const sway = Math.sin(time * 7) * 0.18;
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-7, -11, 8, 4.2, -0.75 + sway, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, -11, 8, 4.2, 0.75 - sway, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const gg = ctx.createRadialGradient(-3, 0, 2, 0, 4, 14);
    gg.addColorStop(0, '#fef08a');
    gg.addColorStop(0.45, '#4ade80');
    gg.addColorStop(1, '#15803d');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.ellipse(0, 4, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floating pollen motes
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < 3; i++) {
      const a = time * 4 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16, Math.sin(a) * 12, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Thunder Stone — faceted jade-amber hexagonal crystal with crackling lightning bolt!
    const pulse = 0.8 + Math.sin(time * 16) * 0.2;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 14 * pulse;
    const eg = ctx.createLinearGradient(-10, -14, 10, 14);
    eg.addColorStop(0, '#bef264');
    eg.addColorStop(0.5, '#facc15');
    eg.addColorStop(1, '#15803d');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(13, -7);
    ctx.lineTo(11, 10);
    ctx.lineTo(0, 16);
    ctx.lineTo(-11, 10);
    ctx.lineTo(-13, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Jagged crackling bolt core
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, -10);
    ctx.lineTo(-6, 1);
    ctx.lineTo(1, 1);
    ctx.lineTo(-2, 10);
    ctx.lineTo(6, -1);
    ctx.lineTo(-1, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawAxeSwitch(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const pulse = Math.sin(time * 8) * 3;
  ctx.save();
  ctx.translate(x + TILE_SIZE / 2, y + TILE_SIZE / 2 + pulse);
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#facc15';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 1);
  ctx.restore();
}

export { WORLD_HEIGHT };
