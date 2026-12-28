/*
 * Bounce Mallow — an endless procedural auto-runner platformer.
 * Single file, no external libraries.
 */
'use strict';

// ---------------------------------------------------------------------------
// Palette — 31 (strict: only these 31 colors)
// ---------------------------------------------------------------------------
const PAL = {
  // Sky & atmosphere
  skyTop:      '#6c81a1',
  skyMid:      '#96a9c1',
  skyBot:      '#cae6d9',
  skyHorizon:  '#fee1b8',
  sunOuter:    '#fdd179',
  sunInner:    '#fee1b8',
  cloudLit:    '#f1f6f0',
  cloudShade:  '#bbc3d0',
  cloudFar:    '#d5d6db',

  // Mountains & Evergreen forest layers
  peakLit:     '#6c81a1',
  peakShade:   '#405273',
  snowLit:     '#f1f6f0',
  snowShade:   '#bbc3d0',
  mist:        '#cae6d9',
  ridgeFar:    '#546756',
  ridgeFarHi:  '#89a477',
  ridgeNear:   '#2f4d2f',
  pineDark:    '#2f4d2f',
  pineMid:     '#44702d',
  pineLit:     '#819447',
  trunk:       '#734c44',

  // Ground strata & evergreen turf
  turfLit:     '#a6b04f',
  turfMid:     '#819447',
  turfDark:    '#44702d',
  soilTop:     '#a57855',
  soilMid:     '#734c44',
  soilDeep:    '#593e47',
  pebble:      '#3d3333',
  flowerRed:   '#eb9661',
  flowerGold:  '#fdd179',

  // Rocky floating platforms
  rockTop:     '#bcad9f',
  rockLit:     '#87857c',
  rockMid:     '#636663',
  rockDark:    '#303843',
  rockOutline: '#14233a',
  mossLit:     '#a6b04f',
  mossDark:    '#44702d',

  // Upper alpine frost-dusted rocky platforms (strictly Palette 31)
  highRockTop:  '#d5d6db',
  highRockLit:  '#bbc3d0',
  highRockMid:  '#636663',
  highRockDark: '#405273',
  frostLit:     '#f1f6f0',
  frostShade:   '#bbc3d0',
  frostTint:    '#cae6d9',

  // Player (Marshmallow)
  mallowTop:   '#f1f6f0',
  mallowBot:   '#d5d6db',
  mallowShade: '#bbc3d0',
  mallowBlush: '#f2b888',
  mallowLine:  '#14233a',

  // Spikes & Spike Bugs
  spikeBase:   '#303843',
  spikeSteel:  '#f1f6f0',
  spikeMid:    '#bbc3d0',
  spikeDark:   '#6c81a1',
  spikeTip:    '#b55945',
  bugDark:     '#3d3333',
  bugRedDk:    '#734c44',
  bugRed:      '#b55945',
  bugRedHi:    '#eb9661',
  bugEye:      '#fdd179',
  bugEyeGlow:  '#de9f47',

  // UI / HUD
  navy:        '#14233a',
  navyPanel:   '#303843',
  white:       '#f1f6f0',
  yellow:      '#fdd179',
  pink:        '#f2b888',
  greenLt:     '#a6b04f',
  blueDk:      '#405273',
  blue:        '#6c81a1',
  red:         '#b55945',
  gray:        '#bbc3d0',

  // Powerups (Espresso & Chamomile)
  espressoCup:    '#fee1b8',
  espressoShade:  '#bcad9f',
  espressoCoffee: '#3d3333',
  espressoCrema:  '#de9f47',
  espressoBand:   '#b55945',
  espressoGlow:   '#fdd179',
  espressoSpark:  '#fee1b8',
  chamomilePetal: '#f1f6f0',
  chamomileShade: '#cae6d9',
  chamomileCore:  '#fdd179',
  chamomileCoreDk:'#de9f47',
  chamomileStem:  '#819447',
  chamomileGlow:  '#a4c5af',
  chamomileSleep: '#593e47',

  // Chocolate Bar (strictly Palette 31)
  chocDark:       '#3d3333',
  chocMid:        '#734c44',
  chocLit:        '#a57855',
  chocWrapper:    '#b55945',
  chocWrapHi:     '#eb9661',
  chocWrapDk:     '#593e47',
  chocFoil:       '#d4c692',
  chocGlow:       '#de9f47',
  chocSpark:      '#fee1b8',
};

// ---------------------------------------------------------------------------
// State machine & world constants
// ---------------------------------------------------------------------------
const STATE = { TITLE: 0, COUNTDOWN: 1, PLAYING: 2, PAUSED: 3, GAMEOVER: 4 };
let state = STATE.TITLE;
let prevState = STATE.TITLE;
let prevStateTime = 0;
let stateTime = 0;
let animTime = 0;
let titleCamX = 0;

const REF_W = 500;
const REF_H = 560;

const GROUND_Y = 470;
const GROUND_SOLID_H = 1200;
const FALL_DEATH_Y = GROUND_Y + 210;
const PLAYER_SIZE = 36;
const GRAVITY = 1700;
const JUMP_VEL = -640;
const BASE_SPEED = 260;
const MAX_SPEED = 420;
const CHUNK_W = 460;
const START_X = 120;
const PX_PER_M = 10;
const COYOTE = 0.09;
const JUMP_BUFFER = 0.1;

// Exact jump kinematics used to guarantee reachable floating platforms
const MAX_JUMP_APEX = (JUMP_VEL * JUMP_VEL) / (2 * GRAVITY); // ~120.47 px
const TIME_TO_APEX = -JUMP_VEL / GRAVITY;                   // ~0.3765 s
const PLAT_H = 22;
const MIN_PLAT_HEIGHT = 66;
const MAX_PLAT_HEIGHT = Math.floor(MAX_JUMP_APEX - 24);     // 96 px

// Upper (Tier 2) rocky platform layer — reachable from Tier 1 rock platforms
const UPPER_PLAT_CHANCE = 0.44;
const UPPER_PLAT_CHAIN_CHANCE = 0.28;
const MIN_UPPER_PLAT_DELTA = 66;
const MAX_UPPER_PLAT_DELTA = Math.floor(MAX_JUMP_APEX - 24); // 96 px
const UPPER_PLAT_MIN_Y = GROUND_Y - 210;                     // 260 (cap for high chains)
const UPPER_PLAT_MAX_Y = GROUND_Y - (MIN_PLAT_HEIGHT + MIN_UPPER_PLAT_DELTA); // 338 (132 px above ground)
const UPPER_POWERUP_CHANCE = 0.42;
const CAM_Y_MAX_UP_PAN = 240;

// Powerups (non-stackable speed modifiers + collectible Chocolate Bar double jump)
const POWERUP_TYPE = { ESPRESSO: 'espresso', CHAMOMILE: 'chamomile', CHOCOLATE: 'chocolate' };
const POWERUP_DURATION = 6.0;
const POWERUP_ESPRESSO_MULT = 2.0;
const POWERUP_CHAMOMILE_MULT = 0.5;
const POWERUP_SIZE = 32;
const POWERUP_CHANCE = 0.21;
const POWERUP_MIN_CHUNK_GAP = 2;
const MAX_CHOCOLATE_BARS = 3;
const DOUBLE_JUMP_VEL = JUMP_VEL;

// ---------------------------------------------------------------------------
// Responsive canvas / viewport
// ---------------------------------------------------------------------------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const view = {
  cssW: 640,
  cssH: 640,
  dpr: 1,
  scale: 1,
  w: 640,
  h: 640,
  aspect: 1,
  isPortrait: false,
  playerScreenX: 0.26,
  groundScreenY: 470,
  baseCamY: 0,
  camYOffset: 0,
  camY: 0,
};

const muteBtn = { x: 0, y: 0, w: 46, h: 46 };
const pauseBtn = { x: 0, y: 0, w: 46, h: 46 };
const resumeBtn = { x: 0, y: 0, w: 240, h: 54 };
const quitBtn = { x: 0, y: 0, w: 240, h: 54 };

let world = null;
let camX = 0;

// ---------------------------------------------------------------------------
// Player & particles
// ---------------------------------------------------------------------------
const player = {
  x: START_X,
  y: GROUND_Y - PLAYER_SIZE,
  vx: 0,
  vy: 0,
  grounded: false,
  coyote: 0,
  jumpBuf: 0,
  squash: 1,
  squashVel: 0,
  tilt: 0,
  runPhase: 0,
  blinkTimer: 2.4,
  blinkDur: 0,
  dustTimer: 0,
  onRock: false,
  rockTier: 0,
  deathCause: '',
  deathT: 0,
  dead: false,
  powerup: null,
  powerupTimer: 0,
  powerupDuration: POWERUP_DURATION,
  powerupAnimT: 0,
  powerupBurstT: 0,
  speedMult: 1,
  fxTimer: 0,
  chocolateBars: 0,
  usedDoubleJump: false,
  jumpPressed: false,
  chocPickupBurstT: 0,
  chocHudPopT: 0,
  doubleJumpAnimT: 0,
  doubleJumpOriginX: 0,
  doubleJumpOriginY: 0,
};

const playerTrail = [];
let trailSampleTimer = 0;

const popups = [];

function spawnPopup(x, y, text, color) {
  popups.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
}

function updatePopups(dt) {
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
    p.life -= dt;
    p.y -= 36 * dt;
    if (p.life <= 0) popups.splice(i, 1);
  }
}

const particles = [];
const MAX_PARTICLES = 140;

function spawnParticles(x, y, count, opts) {
  const o = opts || {};
  const colors = o.colors || [PAL.white];
  const isCloud = Boolean(o.cloud);
  for (let i = 0; i < count; i++) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    const ang = (o.angleMin ?? -Math.PI) + Math.random() * ((o.angleMax ?? 0) - (o.angleMin ?? -Math.PI));
    const spd = (o.speedMin ?? 40) + Math.random() * ((o.speedMax ?? 130) - (o.speedMin ?? 40));
    const life = (o.lifeMin ?? 0.25) + Math.random() * ((o.lifeMax ?? 0.5) - (o.lifeMin ?? 0.25));
    const r = (o.rMin ?? 2.2) + Math.random() * ((o.rMax ?? 4.8) - (o.rMin ?? 2.2));
    particles.push({
      x: x + (Math.random() - 0.5) * (o.spreadX ?? 10),
      y: y + (Math.random() - 0.5) * (o.spreadY ?? 4),
      vx: Math.cos(ang) * spd + (o.vxBias ?? 0),
      vy: Math.sin(ang) * spd + (o.vyBias ?? 0),
      r,
      rEnd: o.rEnd ?? (isCloud ? r * 1.85 : r),
      life,
      maxLife: life,
      gravity: o.gravity ?? 420,
      drag: o.drag ?? (isCloud ? 4.2 : 0),
      color: colors[Math.floor(Math.random() * colors.length)],
      shadeColor: o.shadeColor || PAL.cloudShade,
      square: Boolean(o.square),
      cloud: isCloud,
      seed: Math.random() * Math.PI * 2,
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    if (p.drag) {
      const damp = Math.exp(-p.drag * dt);
      p.vx *= damp;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

function layoutUI() {
  const btnS = Math.min(68, Math.max(46, Math.round(44 / view.scale)));
  muteBtn.w = btnS;
  muteBtn.h = btnS;
  muteBtn.x = view.w - btnS - 14;
  muteBtn.y = 14;

  pauseBtn.w = btnS;
  pauseBtn.h = btnS;
  pauseBtn.x = muteBtn.x - btnS - 10;
  pauseBtn.y = 14;

  const modalW = Math.min(270, Math.max(180, view.w - 60));
  const btnH = Math.min(72, Math.max(52, Math.round(44 / view.scale)));
  const centerY = view.h * 0.52;
  resumeBtn.w = modalW;
  resumeBtn.h = btnH;
  resumeBtn.x = (view.w - modalW) / 2;
  resumeBtn.y = centerY - 12;

  quitBtn.w = modalW;
  quitBtn.h = btnH;
  quitBtn.x = (view.w - modalW) / 2;
  quitBtn.y = resumeBtn.y + btnH + 18;
}

function readViewportSize() {
  const vv = window.visualViewport;
  const rawW = (vv && vv.width) ? vv.width : window.innerWidth;
  const rawH = (vv && vv.height) ? vv.height : window.innerHeight;
  return {
    cssW: Math.max(1, Math.round(rawW)),
    cssH: Math.max(1, Math.round(rawH)),
  };
}

function fitCanvas() {
  const { cssW, cssH } = readViewportSize();
  view.cssW = cssW;
  view.cssH = cssH;
  view.dpr = Math.min(window.devicePixelRatio || 1, 3);
  view.aspect = cssW / cssH;
  view.isPortrait = cssH > cssW;
  view.scale = Math.min(cssW / REF_W, cssH / REF_H);
  view.w = cssW / view.scale;
  view.h = cssH / view.scale;

  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * view.dpr);
  canvas.height = Math.round(cssH * view.dpr);

  const t = Math.max(0, Math.min(1, (view.aspect - 0.65) / 0.65));
  view.playerScreenX = 0.23 + t * 0.05;
  const groundFrac = view.isPortrait ? 0.71 : 0.76;
  view.groundScreenY = view.h * groundFrac;
  view.baseCamY = GROUND_Y - view.groundScreenY;
  if (!world || state === STATE.TITLE) {
    view.camYOffset = 0;
  }
  view.camY = view.baseCamY + view.camYOffset;

  layoutUI();

  // Keep camera and terrain synchronized if resized or rotated mid-game
  if (world && state !== STATE.TITLE) {
    camX = player.x - view.w * view.playerScreenX;
    updateChunks(camX);
  }
}

window.addEventListener('resize', fitCanvas);
window.addEventListener('orientationchange', () => {
  fitCanvas();
  setTimeout(fitCanvas, 120);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', fitCanvas);
}
fitCanvas();

function speedForDist(meters) {
  return Math.min(BASE_SPEED + meters * 0.55, MAX_SPEED);
}

// ---------------------------------------------------------------------------
// World data & procedural chunk generation
// ---------------------------------------------------------------------------
function newWorld() {
  world = {
    seed: Math.floor(Math.random() * 1e9),
    chunks: [],
    nextX: -CHUNK_W * 3,
    chunksSincePowerup: 1,
    upperBlockedUntilX: -Infinity,
  };
  // Opening safe flat chunks spanning left of START_X for ultra-wide viewports
  for (let i = 0; i < 5; i++) addChunk(true);
}

// Deterministic hash in [0, 1)
function hash(n) {
  const s = Math.sin(n * 127.1 + (world ? world.seed : 12345) * 0.017) * 43758.5453;
  return s - Math.floor(s);
}

function hashStatic(n, seedOffset) {
  const s = Math.sin(n * 127.1 + (seedOffset || 17.3) * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function difficulty() {
  const m = Math.max(0, (player.x - START_X) / PX_PER_M);
  return Math.min(m / 300, 1);
}

function subtractInterval(intervals, cutA, cutB) {
  const next = [];
  for (const [a, b] of intervals) {
    if (cutB <= a || cutA >= b) {
      next.push([a, b]);
    } else {
      if (cutA > a) next.push([a, cutA]);
      if (cutB < b) next.push([cutB, b]);
    }
  }
  return next;
}

function jumpTimeToDeltaY(deltaY) {
  const rem = Math.max(4, MAX_JUMP_APEX - deltaY);
  return TIME_TO_APEX + Math.sqrt((2 * rem) / GRAVITY);
}

function placeUpperPlatform(sourcePlat, targetY, v) {
  const deltaY = sourcePlat.y - targetY;
  const tLand = jumpTimeToDeltaY(deltaY);
  const jumpDist = v * tLand;
  const minW = Math.max(112, Math.ceil(0.5 * jumpDist - 12));
  const w = minW + Math.random() * 24;

  const lateLand = sourcePlat.x + sourcePlat.w - 14 + jumpDist;
  const minX = Math.max(sourcePlat.x + sourcePlat.w * 0.75, lateLand + 18 - w);
  const maxXNormal = lateLand - 24;
  const maxXChamomile = sourcePlat.x + sourcePlat.w + 0.5 * v * (tLand + 0.05) + 12;
  const maxX = Math.min(maxXNormal, maxXChamomile);
  const clampedMinX = Math.min(minX, maxX);

  const idealX = sourcePlat.x + sourcePlat.w * 0.45 + PLAYER_SIZE * 0.5 + jumpDist - w * 0.32 + (Math.random() * 16 - 8);
  const px = Math.max(clampedMinX, Math.min(idealX, maxX));

  return {
    x: px,
    y: targetY,
    w,
    h: PLAT_H,
    oneWay: true,
    tier: 2,
    seed: Math.floor(Math.random() * 100000),
  };
}

function buildChunk(x, d, safe, allowPowerup = true, upperBlockedUntilX = -Infinity) {
  const solids = [];
  const platforms = [];
  const spikes = [];
  const bugs = [];
  const powerups = [];

  if (safe) {
    solids.push({ x, y: GROUND_Y, w: CHUNK_W, h: GROUND_SOLID_H, oneWay: false });
    return { x, w: CHUNK_W, extentX: x + CHUNK_W, solids, platforms, spikes, bugs, powerups };
  }

  const maxGap = 95 + 55 * d;
  const minGap = 90;
  const wantGap = Math.random() < 0.45 + 0.15 * d;
  let gapX = -1;
  let gapW = 0;

  if (wantGap) {
    gapX = 115 + Math.random() * (CHUNK_W - 335); // [115, 240]
    gapW = minGap + Math.random() * (maxGap - minGap);
  }

  if (gapX >= 0) {
    solids.push({ x, y: GROUND_Y, w: gapX, h: GROUND_SOLID_H, oneWay: false, cliffLeft: false, cliffRight: true });
    solids.push({ x: x + gapX + gapW, y: GROUND_Y, w: CHUNK_W - gapX - gapW, h: GROUND_SOLID_H, oneWay: false, cliffLeft: true, cliffRight: false });
  } else {
    solids.push({ x, y: GROUND_Y, w: CHUNK_W, h: GROUND_SOLID_H, oneWay: false, cliffLeft: false, cliffRight: false });
  }

  // Flat no-hazard zones: edges of chunk, gap lips, and generous landing apron
  const noZone = [[0, 60]];
  if (gapX >= 0) {
    noZone.push([gapX - 55, gapX + gapW + 95]);
  }
  noZone.push([CHUNK_W - 45, CHUNK_W]);

  function inZones(zones, px, pw) {
    for (const [a, b] of zones) {
      if (px < b && px + pw > a) return true;
    }
    return false;
  }

  function spikesTooClose(candX, candW, minDist) {
    for (const sp of spikes) {
      if (candX < sp.x + sp.w + minDist && candX + candW > sp.x - minDist) return true;
    }
    return false;
  }

  // Floating rocky one-way platform — strictly bounded to guaranteed reachable heights
  const platChance = 0.55;
  if (Math.random() < platChance) {
    const hAbove = MIN_PLAT_HEIGHT + Math.floor(Math.random() * 4) * 10; // 66, 76, 86, 96
    const py = GROUND_Y - hAbove;
    const v = speedForDist(Math.max(0, (x - START_X) / PX_PER_M));
    const distToApex = v * TIME_TO_APEX;
    const minTier1LocalX = Math.max(0, upperBlockedUntilX - x);
    const wantUpper = Math.random() < UPPER_PLAT_CHANCE;

    let pw = (wantUpper ? 112 : 96) + Math.random() * (wantUpper ? 32 : 48);
    let px = null;

    const rightStart = gapX >= 0 ? gapX + gapW + 95 : 105;
    const canPlaceAfterGap = gapX >= 0 && (CHUNK_W - 55 - pw >= Math.max(rightStart, minTier1LocalX));
    const bridgeGap = gapX >= 0 && (!canPlaceAfterGap || Math.random() < 0.7);

    if (bridgeGap) {
      const idealCenter = gapX + Math.min(gapW * 0.48, distToApex * 0.62);
      const minReachableX = Math.max(55, gapX - 24, minTier1LocalX);
      const maxReachableX = Math.min(CHUNK_W - pw - 55, gapX + Math.min(gapW * 0.5, distToApex * 0.65));
      if (minReachableX <= maxReachableX) {
        px = idealCenter - pw * 0.35 + (Math.random() * 24 - 12);
        px = Math.max(minReachableX, Math.min(px, maxReachableX));
        if (px + pw < gapX + 50) {
          pw = Math.min(144, CHUNK_W - px - 55);
        }
      }
    } else if (gapX >= 0 && canPlaceAfterGap) {
      const startX = Math.max(rightStart, minTier1LocalX);
      if (CHUNK_W - 55 - pw >= startX) {
        px = startX + Math.random() * (CHUNK_W - 55 - pw - startX);
      }
    } else if (gapX < 0) {
      pw = (wantUpper ? 112 : 96) + Math.random() * (wantUpper ? 48 : 64);
      const startX = Math.max(105, minTier1LocalX);
      if (CHUNK_W - 55 - pw >= startX) {
        px = startX + Math.random() * (CHUNK_W - 55 - pw - startX);
      }
    }

    if (px !== null && px >= minTier1LocalX && px + pw <= CHUNK_W - 50) {
      const p1 = {
        x: x + px,
        y: py,
        w: pw,
        h: PLAT_H,
        oneWay: true,
        tier: 1,
        seed: Math.floor(Math.random() * 100000),
      };
      platforms.push(p1);

      if (wantUpper) {
        const deltaH = MIN_UPPER_PLAT_DELTA + Math.floor(Math.random() * 4) * 10;
        const p2aY = Math.max(UPPER_PLAT_MIN_Y, Math.min(UPPER_PLAT_MAX_Y, p1.y - deltaH));
        const p2a = placeUpperPlatform(p1, p2aY, v);
        platforms.push(p2a);

        if (Math.random() < UPPER_PLAT_CHAIN_CHANCE) {
          const steps = [-20, -10, 0, 10, 20].filter(s => p2a.y - s >= UPPER_PLAT_MIN_Y && p2a.y - s <= UPPER_PLAT_MAX_Y);
          const step = steps.length > 0 ? steps[Math.floor(Math.random() * steps.length)] : 0;
          const p2b = placeUpperPlatform(p2a, p2a.y - step, v);
          platforms.push(p2b);
        }
      }
    }
  }

  // Keep takeoff zone ahead of each Tier 1 platform free of ground spikes
  const spikeNoZone = noZone.slice();
  for (const p of platforms) {
    if (p.tier !== 1) continue;
    const pLocal = p.x - x;
    spikeNoZone.push([pLocal - 95, pLocal - 12]);
  }

  // Spike clusters
  const spikeClusters = 1 + Math.floor(Math.random() * (1 + d * 2));
  for (let i = 0; i < spikeClusters; i++) {
    const count = 1 + Math.floor(Math.random() * (1 + d * 2)); // 1..3
    const sw = count * 18;
    const px = 80 + Math.random() * (CHUNK_W - sw - 130);
    if (inZones(spikeNoZone, px, sw)) continue;
    if (spikesTooClose(x + px, sw, 70)) continue;
    spikes.push({ x: x + px, y: GROUND_Y - 30, w: sw, h: 30, seed: Math.random() * 100 });
  }

  // Spike bug patrolling strictly along a spike-free span of a single solid segment
  const bugChance = 0.28 + 0.44 * d;
  if (Math.random() < bugChance) {
    const bugW = 36;
    const bugH = 30;
    let bestInterval = null;
    let bestLen = 0;

    for (const seg of solids) {
      if (seg.w < 170) continue;
      let intervals = [[seg.x + 28, seg.x + seg.w - 28]];
      intervals = subtractInterval(intervals, x, x + 60);
      for (const [za, zb] of noZone) {
        intervals = subtractInterval(intervals, x + za, x + zb);
      }
      for (const sp of spikes) {
        intervals = subtractInterval(intervals, sp.x - 28, sp.x + sp.w + 28);
      }
      for (const iv of intervals) {
        const len = iv[1] - iv[0];
        if (len > bestLen) {
          bestLen = len;
          bestInterval = iv;
        }
      }
    }

    if (bestInterval && bestLen >= 105) {
      const [L, R] = bestInterval;
      const span = Math.min(bestLen, 110 + Math.random() * 80);
      const minX = L + Math.random() * (bestLen - span);
      const maxX = minX + span - bugW;
      const bugSpeed = 75 + 75 * d + Math.random() * 30;
      bugs.push({
        x: minX + (maxX - minX) * Math.random(),
        y: GROUND_Y - bugH,
        w: bugW,
        h: bugH,
        minX,
        maxX,
        speed: bugSpeed,
        dir: Math.random() < 0.5 ? -1 : 1,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  // Rare powerups (Espresso Cup, Chamomile Flower, or Chocolate Bar) placed clear of spikes
  const upperPlats = platforms.filter(p => p.tier === 2);
  const tier1Plat = platforms.find(p => p.tier === 1) || null;
  const effectivePowerupChance = upperPlats.length > 0 ? UPPER_POWERUP_CHANCE : POWERUP_CHANCE;
  if (allowPowerup && Math.random() < effectivePowerupChance) {
    const roll = Math.random();
    const type = roll < 1 / 3 ? POWERUP_TYPE.ESPRESSO
      : roll < 2 / 3 ? POWERUP_TYPE.CHAMOMILE
        : POWERUP_TYPE.CHOCOLATE;
    let itemX = null;
    let itemY = null;

    if (upperPlats.length > 0) {
      const locRoll = Math.random();
      if (locRoll < 0.70) {
        const plat = upperPlats[upperPlats.length - 1];
        itemX = plat.x + plat.w * 0.5 - POWERUP_SIZE * 0.5;
        itemY = plat.y - POWERUP_SIZE - 12;
      } else if (locRoll < 0.85 && tier1Plat) {
        const candX = tier1Plat.x + tier1Plat.w * 0.5 - POWERUP_SIZE * 0.5;
        const candY = tier1Plat.y - POWERUP_SIZE - 12;
        const candBox = { x: candX, y: candY, w: POWERUP_SIZE, h: POWERUP_SIZE };
        const overlapsUpper = upperPlats.some(up => overlap(candBox, up));
        if (overlapsUpper) {
          const plat = upperPlats[0];
          itemX = plat.x + plat.w * 0.5 - POWERUP_SIZE * 0.5;
          itemY = plat.y - POWERUP_SIZE - 12;
        } else {
          itemX = candX;
          itemY = candY;
        }
      }
    } else if (tier1Plat && Math.random() < 0.40) {
      itemX = tier1Plat.x + tier1Plat.w * 0.5 - POWERUP_SIZE * 0.5;
      itemY = tier1Plat.y - POWERUP_SIZE - 12;
    }

    if (itemX === null || itemY === null) {
      const spikeFree = [];
      for (const seg of solids) {
        if (seg.w < POWERUP_SIZE + 84) continue;
        let intervals = [[seg.x + 38, seg.x + seg.w - 38]];
        for (const sp of spikes) {
          intervals = subtractInterval(intervals, sp.x - 36, sp.x + sp.w + 36);
        }
        for (const iv of intervals) {
          if (iv[1] - iv[0] >= POWERUP_SIZE + 8) spikeFree.push(iv);
        }
      }

      const bugAndSpikeFree = [];
      for (const iv of spikeFree) {
        let safeIvs = [iv];
        for (const b of bugs) {
          safeIvs = subtractInterval(safeIvs, b.minX - 18, b.maxX + b.w + 18);
        }
        for (const siv of safeIvs) {
          if (siv[1] - siv[0] >= POWERUP_SIZE + 8) bugAndSpikeFree.push(siv);
        }
      }

      const candidates = bugAndSpikeFree.length > 0 ? bugAndSpikeFree : spikeFree;
      if (candidates.length > 0) {
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        const minX = chosen[0];
        const maxX = chosen[1] - POWERUP_SIZE;
        itemX = minX + Math.random() * Math.max(0, maxX - minX);
        itemY = GROUND_Y - POWERUP_SIZE - 12;
      }
    }

    if (itemX !== null && itemY !== null) {
      powerups.push({
        type,
        x: itemX,
        y: itemY,
        w: POWERUP_SIZE,
        h: POWERUP_SIZE,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  let extentX = x + CHUNK_W;
  for (const p of platforms) {
    if (p.x + p.w > extentX) extentX = p.x + p.w;
  }

  return { x, w: CHUNK_W, extentX, solids, platforms, spikes, bugs, powerups };
}

function addChunk(safe) {
  const d = difficulty();
  const allowPowerup = !safe && world.chunksSincePowerup >= POWERUP_MIN_CHUNK_GAP;
  const chunk = buildChunk(world.nextX, d, safe, allowPowerup, world.upperBlockedUntilX);
  if (!safe) {
    world.chunksSincePowerup = chunk.powerups.length > 0 ? 0 : world.chunksSincePowerup + 1;
    for (const p of chunk.platforms) {
      if (p.tier === 2) {
        world.upperBlockedUntilX = Math.max(world.upperBlockedUntilX, p.x + p.w + 65);
      }
    }
  }
  world.nextX = chunk.x + chunk.w;
  world.chunks.push(chunk);
}

function updateChunks(cx) {
  while (world.nextX < cx + view.w + CHUNK_W * 2) addChunk(false);
  world.chunks = world.chunks.filter(c => (c.extentX ?? (c.x + c.w)) > cx - CHUNK_W);
}

// ---------------------------------------------------------------------------
// Camera
// ---------------------------------------------------------------------------
function updateCamera(dt) {
  const target = player.x - view.w * view.playerScreenX;
  camX += (target - camX) * 0.25;
  if (camX < target) camX = target;

  const baseScreenY = player.y - view.baseCamY;
  const topMargin = Math.max(150, Math.min(215, view.groundScreenY * 0.48));
  let targetOffset = baseScreenY < topMargin ? (baseScreenY - topMargin) : 0;
  targetOffset = Math.max(-CAM_Y_MAX_UP_PAN, Math.min(0, targetOffset));

  const stepDt = dt || (1 / 60);
  const goingUp = targetOffset < view.camYOffset;
  const rate = goingUp ? 9.5 : (player.vy > 180 ? 10.5 : 7.5);
  const alpha = 1 - Math.exp(-rate * stepDt);
  view.camYOffset += (targetOffset - view.camYOffset) * alpha;
  if (targetOffset === 0 && Math.abs(view.camYOffset) < 0.25) view.camYOffset = 0;
  view.camY = view.baseCamY + view.camYOffset;
}

// ---------------------------------------------------------------------------
// Audio (WebAudio, no libraries)
// ---------------------------------------------------------------------------
let audioCtx = null;
let masterGain = null;
let compressor = null;
let noiseBuffer = null;
let audioEventCount = 0;
let lastAudioEvent = '';
let muted = false;
try { muted = localStorage.getItem('bounceMallowMuted') === '1'; } catch (e) { muted = false; }

function trackAudioEvent(name) {
  audioEventCount++;
  lastAudioEvent = name;
}

function initAudio() {
  if (!audioCtx) {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      audioCtx = new AudioCtor();
      compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
      compressor.knee.setValueAtTime(18, audioCtx.currentTime);
      compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
      compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
      compressor.release.setValueAtTime(0.12, audioCtx.currentTime);

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : 0.72, audioCtx.currentTime);
      masterGain.connect(compressor).connect(audioCtx.destination);

      const len = Math.floor(audioCtx.sampleRate * 0.5);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    } catch (e) {
      audioCtx = null;
      masterGain = null;
      compressor = null;
      noiseBuffer = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function tone(freq, dur, type, vol, slide, delay, filterFreq) {
  if (!audioCtx || !masterGain || muted) return;
  try {
    const t0 = audioCtx.currentTime + (delay || 0);
    const attack = Math.min(0.006, Math.max(0.004, dur * 0.15));
    const wave = type || 'triangle';
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(Math.max(30, freq), t0);
    if (slide) {
      o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    }

    const peak = Math.max(0.001, vol || 0.12);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(attack + 0.01, dur));

    if (filterFreq || wave === 'square' || wave === 'sawtooth') {
      const f = audioCtx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(filterFreq || (wave === 'sawtooth' ? 1400 : 1900), t0);
      f.Q.setValueAtTime(0.8, t0);
      o.connect(f).connect(g).connect(masterGain);
    } else {
      o.connect(g).connect(masterGain);
    }
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch (e) { /* ignore */ }
}

function noiseBurst(dur, vol, freq, type, delay, q) {
  if (!audioCtx || !masterGain || !noiseBuffer || muted) return;
  try {
    const t0 = audioCtx.currentTime + (delay || 0);
    const attack = 0.004;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const f = audioCtx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.setValueAtTime(freq || 1000, t0);
    f.Q.setValueAtTime(q || 1.2, t0);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.001, vol || 0.08), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(attack + 0.01, dur));
    src.connect(f).connect(g).connect(masterGain);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  } catch (e) { /* ignore */ }
}

function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('bounceMallowMuted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
  if (masterGain && audioCtx) {
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.01);
  }
  if (!muted) {
    initAudio();
    trackAudioEvent('unmute');
    tone(660, 0.07, 'sine', 0.08, 90, 0);
  } else {
    trackAudioEvent('mute');
  }
}

const sfx = {
  jump() {
    trackAudioEvent('jump');
    const pitch = player.powerup === POWERUP_TYPE.ESPRESSO ? 1.15
      : player.powerup === POWERUP_TYPE.CHAMOMILE ? 0.82 : 1;
    tone(290 * pitch, 0.14, 'triangle', 0.14, 240 * pitch, 0, 2200);
    tone(435 * pitch, 0.10, 'sine', 0.07, 320 * pitch, 0.01);
  },
  doubleJump() {
    trackAudioEvent('doubleJump');
    const pitch = player.powerup === POWERUP_TYPE.ESPRESSO ? 1.15
      : player.powerup === POWERUP_TYPE.CHAMOMILE ? 0.82 : 1;
    tone(390 * pitch, 0.10, 'triangle', 0.13, 280 * pitch, 0, 2600);
    tone(585 * pitch, 0.13, 'sine', 0.09, 340 * pitch, 0.045);
    tone(780 * pitch, 0.09, 'sine', 0.055, 180 * pitch, 0.08);
  },
  land(isRock, impact, rockTier) {
    trackAudioEvent(isRock ? 'land:rock' : 'land:turf');
    const k = Math.max(0.25, Math.min(1, impact ?? 0.6));
    if (isRock) {
      if (rockTier === 2) {
        tone(255, 0.06, 'triangle', 0.09 * k, -105, 0, 1750);
        noiseBurst(0.045, 0.065 * k, 1650, 'bandpass', 0, 2.4);
      } else {
        tone(220, 0.06, 'triangle', 0.09 * k, -95, 0, 1400);
        noiseBurst(0.045, 0.065 * k, 1300, 'bandpass', 0, 2.2);
      }
    } else {
      tone(145, 0.08, 'sine', 0.12 * k, -65, 0);
      noiseBurst(0.06, 0.045 * k, 520, 'lowpass', 0, 0.9);
    }
  },
  tick(n) {
    trackAudioEvent('tick:' + (n ?? ''));
    const freq = n === 1 ? 660 : n === 2 ? 587 : 523;
    tone(freq, 0.09, 'triangle', 0.11, -18, 0, 2400);
    tone(freq * 2, 0.05, 'sine', 0.035, 0, 0);
  },
  go() {
    trackAudioEvent('go');
    tone(523.25, 0.10, 'triangle', 0.11, 0, 0);
    tone(659.25, 0.10, 'triangle', 0.11, 0, 0.055);
    tone(783.99, 0.12, 'triangle', 0.12, 0, 0.11);
    tone(1046.5, 0.22, 'sine', 0.11, 20, 0.165);
  },
  die(cause) {
    trackAudioEvent('die:' + (cause || 'unknown'));
    if (cause === 'fall') {
      tone(420, 0.42, 'sine', 0.13, -340, 0);
      tone(260, 0.36, 'triangle', 0.07, -180, 0.06, 900);
    } else if (cause === 'spike') {
      noiseBurst(0.09, 0.11, 1800, 'highpass', 0, 1.0);
      tone(540, 0.22, 'sawtooth', 0.10, -400, 0, 1250);
      tone(190, 0.26, 'triangle', 0.10, -110, 0.08, 700);
    } else if (cause === 'bug') {
      tone(320, 0.14, 'square', 0.09, -150, 0, 1100);
      tone(230, 0.24, 'sawtooth', 0.10, -155, 0.08, 950);
    } else if (cause === 'wall') {
      noiseBurst(0.08, 0.12, 420, 'lowpass', 0, 1.1);
      tone(135, 0.20, 'triangle', 0.14, -85, 0, 650);
      tone(210, 0.18, 'square', 0.06, -120, 0.04, 800);
    } else {
      tone(300, 0.45, 'sawtooth', 0.11, -240, 0, 1200);
    }
  },
  start() {
    trackAudioEvent('start');
    tone(392, 0.11, 'triangle', 0.11, 130, 0, 2000);
    tone(523.25, 0.14, 'sine', 0.08, 60, 0.07);
  },
  espresso() {
    trackAudioEvent('espresso');
    noiseBurst(0.11, 0.06, 3200, 'highpass', 0, 0.8);
    tone(523.25, 0.09, 'square', 0.065, 110, 0, 1800);
    tone(659.25, 0.09, 'square', 0.065, 140, 0.055, 1900);
    tone(783.99, 0.11, 'triangle', 0.095, 170, 0.11, 2400);
    tone(1046.5, 0.18, 'sine', 0.09, 120, 0.16);
  },
  chamomile() {
    trackAudioEvent('chamomile');
    tone(523.25, 0.22, 'sine', 0.09, -15, 0);
    tone(440, 0.24, 'sine', 0.085, -15, 0.11);
    tone(349.23, 0.30, 'sine', 0.085, -10, 0.23);
    tone(698.46, 0.20, 'triangle', 0.035, -10, 0.12, 1600);
  },
  chocolate(isFull) {
    trackAudioEvent(isFull ? 'chocolate:full' : 'chocolate');
    noiseBurst(0.06, 0.045, 2900, 'highpass', 0, 1.1);
    if (isFull) {
      tone(659.25, 0.08, 'sine', 0.07, 25, 0);
      tone(880, 0.11, 'triangle', 0.065, 20, 0.05, 2200);
    } else {
      tone(440, 0.09, 'triangle', 0.10, 65, 0, 2000);
      tone(554.37, 0.10, 'triangle', 0.095, 75, 0.05, 2200);
      tone(659.25, 0.15, 'sine', 0.10, 60, 0.105);
    }
  },
  powerupEnd(type) {
    trackAudioEvent('powerupEnd:' + (type || ''));
    if (type === POWERUP_TYPE.ESPRESSO) {
      tone(660, 0.12, 'triangle', 0.08, -260, 0, 1600);
      tone(420, 0.16, 'sine', 0.07, -160, 0.08);
    } else {
      tone(392, 0.10, 'sine', 0.075, 120, 0);
      tone(523.25, 0.14, 'triangle', 0.08, 80, 0.07, 1900);
    }
  },
  pause() {
    trackAudioEvent('pause');
    tone(520, 0.065, 'triangle', 0.085, -120, 0, 1600);
    tone(390, 0.08, 'sine', 0.065, -40, 0.045);
  },
  resume() {
    trackAudioEvent('resume');
    tone(390, 0.065, 'triangle', 0.085, 120, 0, 1800);
    tone(520, 0.085, 'sine', 0.07, 80, 0.045);
  },
  quit() {
    trackAudioEvent('quit');
    tone(440, 0.08, 'triangle', 0.08, -110, 0, 1400);
    tone(310, 0.12, 'sine', 0.07, -90, 0.06);
  },
  milestone() {
    trackAudioEvent('milestone');
    tone(880, 0.12, 'sine', 0.08, 0, 0);
    tone(1174.66, 0.22, 'triangle', 0.075, 0, 0.07, 2600);
  },
  newBest() {
    trackAudioEvent('newBest');
    tone(659.25, 0.11, 'triangle', 0.095, 0, 0.34, 2200);
    tone(783.99, 0.11, 'triangle', 0.095, 0, 0.45, 2400);
    tone(1046.5, 0.26, 'sine', 0.11, 20, 0.56);
  },
};

// ---------------------------------------------------------------------------
// Best score (localStorage, guarded)
// ---------------------------------------------------------------------------
let best = 0;
let isNewBest = false;
try { best = Math.max(0, parseInt(localStorage.getItem('bounceMallowBest') || '0', 10) || 0); } catch (e) { best = 0; }
function saveBest(v) {
  if (v > best) {
    best = v;
    try { localStorage.setItem('bounceMallowBest', String(best)); } catch (e) { /* ignore */ }
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Game flow
// ---------------------------------------------------------------------------
let lastCount = 3;
let lastMilestone = 0;

function resetPlayerPowerup() {
  player.powerup = null;
  player.powerupTimer = 0;
  player.powerupDuration = POWERUP_DURATION;
  player.powerupAnimT = 0;
  player.powerupBurstT = 0;
  player.speedMult = 1;
  player.fxTimer = 0;
  playerTrail.length = 0;
  trailSampleTimer = 0;
}

function resetChocolateInventory() {
  player.chocolateBars = 0;
  player.usedDoubleJump = false;
  player.jumpPressed = false;
  player.chocPickupBurstT = 0;
  player.chocHudPopT = 0;
  player.doubleJumpAnimT = 0;
  player.doubleJumpOriginX = 0;
  player.doubleJumpOriginY = 0;
}

function collectChocolateBar(cx, cy) {
  if (player.chocolateBars < MAX_CHOCOLATE_BARS) {
    player.chocolateBars++;
    player.chocPickupBurstT = 0.55;
    player.chocHudPopT = 0.35;
    spawnParticles(cx, cy, 14, {
      colors: [PAL.chocLit, PAL.chocGlow, PAL.chocSpark, PAL.chocWrapper],
      angleMin: -Math.PI,
      angleMax: Math.PI,
      speedMin: 60,
      speedMax: 180,
      rMin: 2.2,
      rMax: 4.4,
      lifeMin: 0.26,
      lifeMax: 0.52,
      gravity: 190,
      square: true,
    });
    spawnPopup(cx, cy - 12, 'CHOCO +1 (' + player.chocolateBars + '/' + MAX_CHOCOLATE_BARS + ')', PAL.yellow);
    sfx.chocolate(false);
  } else {
    player.chocHudPopT = 0.25;
    spawnParticles(cx, cy, 8, {
      colors: [PAL.chocGlow, PAL.chocSpark, PAL.yellow],
      angleMin: -Math.PI,
      angleMax: Math.PI,
      speedMin: 40,
      speedMax: 120,
      rMin: 2.0,
      rMax: 3.8,
      lifeMin: 0.22,
      lifeMax: 0.44,
      gravity: 60,
      square: true,
    });
    spawnPopup(cx, cy - 12, 'CHOCO MAX! (' + MAX_CHOCOLATE_BARS + '/' + MAX_CHOCOLATE_BARS + ')', PAL.chocGlow);
    sfx.chocolate(true);
  }
}

function applyPowerup(type, cx, cy) {
  if (type === POWERUP_TYPE.CHOCOLATE) {
    collectChocolateBar(cx, cy);
    return;
  }

  player.powerup = type;
  player.powerupTimer = POWERUP_DURATION;
  player.powerupDuration = POWERUP_DURATION;
  player.powerupBurstT = 0.65;
  player.fxTimer = 0;

  if (type === POWERUP_TYPE.ESPRESSO) {
    player.speedMult = POWERUP_ESPRESSO_MULT;
    player.squash = 1.28;
    player.squashVel = 0;
    player.blinkDur = 0;
    spawnParticles(cx, cy, 18, {
      colors: [PAL.espressoGlow, PAL.espressoSpark, PAL.espressoBand, PAL.white],
      angleMin: -Math.PI,
      angleMax: Math.PI,
      speedMin: 70,
      speedMax: 210,
      rMin: 2.2,
      rMax: 4.5,
      lifeMin: 0.25,
      lifeMax: 0.50,
      gravity: 160,
      square: true,
    });
    spawnPopup(cx, cy - 12, 'ESPRESSO! 2x', PAL.espressoGlow);
    sfx.espresso();
  } else {
    player.speedMult = POWERUP_CHAMOMILE_MULT;
    player.squash = 0.78;
    player.squashVel = 0;
    playerTrail.length = 0;
    spawnParticles(cx, cy, 16, {
      colors: [PAL.chamomileGlow, PAL.chamomilePetal, PAL.chamomileCore, PAL.white],
      angleMin: -Math.PI,
      angleMax: Math.PI,
      speedMin: 25,
      speedMax: 95,
      rMin: 2.2,
      rMax: 4.2,
      lifeMin: 0.40,
      lifeMax: 0.80,
      gravity: -35,
    });
    spawnPopup(cx, cy - 12, 'CHAMOMILE! \u00BDx', PAL.chamomileGlow);
    sfx.chamomile();
  }

  const m = Math.max(0, (player.x - START_X) / PX_PER_M);
  player.vx = speedForDist(m) * player.speedMult;
}

function toTitle() {
  state = STATE.TITLE;
  stateTime = 0;
  particles.length = 0;
  popups.length = 0;
  resetPlayerPowerup();
  resetChocolateInventory();
  view.camYOffset = 0;
  view.camY = view.baseCamY;
}

function startGame() {
  newWorld();
  particles.length = 0;
  popups.length = 0;
  resetPlayerPowerup();
  resetChocolateInventory();
  player.x = START_X;
  player.y = GROUND_Y - PLAYER_SIZE;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.coyote = 0;
  player.jumpBuf = 0;
  player.squash = 1;
  player.squashVel = 0;
  player.tilt = 0;
  player.runPhase = 0;
  player.blinkTimer = 2.2;
  player.blinkDur = 0;
  player.dustTimer = 0;
  player.onRock = false;
  player.rockTier = 0;
  player.deathCause = '';
  player.deathT = 0;
  player.dead = false;

  view.camYOffset = 0;
  view.camY = view.baseCamY;
  camX = player.x - view.w * view.playerScreenX;
  updateChunks(camX);

  lastCount = 3;
  lastMilestone = 0;
  isNewBest = false;
  state = STATE.COUNTDOWN;
  stateTime = 0;
  sfx.start();
}

function pauseGame() {
  if (state !== STATE.PLAYING && state !== STATE.COUNTDOWN) return;
  prevState = state;
  prevStateTime = stateTime;
  player.jumpPressed = false;
  state = STATE.PAUSED;
  stateTime = 0;
  sfx.pause();
}

function resumeGame() {
  if (state !== STATE.PAUSED) return;
  player.jumpPressed = false;
  state = prevState;
  stateTime = prevStateTime;
  sfx.resume();
}

function onGameOver() {
  if (player.dead) return;
  player.dead = true;
  player.deathT = 0;
  player.squash = 0.78;
  playerTrail.length = 0;
  state = STATE.GAMEOVER;
  stateTime = 0;
  spawnParticles(player.x + PLAYER_SIZE * 0.5, player.y + PLAYER_SIZE * 0.5, 16, {
    colors: [PAL.white, PAL.mallowBlush, PAL.yellow],
    angleMin: -Math.PI,
    angleMax: Math.PI,
    speedMin: 60,
    speedMax: 210,
    rMin: 2.5,
    rMax: 5.5,
    lifeMin: 0.35,
    lifeMax: 0.65,
  });
  const prevBest = best;
  const score = scoreNow();
  isNewBest = saveBest(score);
  sfx.die(player.deathCause);
  if (isNewBest && prevBest > 0) sfx.newBest();
}

function scoreNow() {
  return Math.max(0, Math.floor((player.x - START_X) / PX_PER_M));
}

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
function pointIn(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function handleAction() {
  switch (state) {
    case STATE.TITLE:
      startGame();
      break;
    case STATE.COUNTDOWN:
      break;
    case STATE.PLAYING:
      player.jumpBuf = JUMP_BUFFER;
      player.jumpPressed = true;
      break;
    case STATE.PAUSED:
      resumeGame();
      break;
    case STATE.GAMEOVER:
      if (stateTime > 0.6) startGame();
      break;
  }
}

function handleQuit() {
  sfx.quit();
  toTitle();
}

window.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === 'Enter' || k === ' ' || k === 'Spacebar') {
    e.preventDefault();
    initAudio();
    handleAction();
  } else if (k === 'Escape') {
    e.preventDefault();
    initAudio();
    if (state === STATE.PLAYING || state === STATE.COUNTDOWN) {
      pauseGame();
    } else if (state === STATE.PAUSED) {
      resumeGame();
    }
  } else if (k === 'q' || k === 'Q') {
    if (state === STATE.PAUSED) {
      initAudio();
      handleQuit();
    }
  } else if (k === 'm' || k === 'M') {
    e.preventDefault();
    initAudio();
    toggleMute();
  }
});

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const px = (e.clientX - rect.left) / rect.width * view.w;
  const py = (e.clientY - rect.top) / rect.height * view.h;

  initAudio();

  if (pointIn(px, py, muteBtn)) {
    toggleMute();
    return;
  }

  if (state === STATE.PLAYING || state === STATE.COUNTDOWN) {
    if (pointIn(px, py, pauseBtn)) {
      pauseGame();
      return;
    }
    handleAction();
    return;
  }
  if (state === STATE.PAUSED) {
    if (pointIn(px, py, resumeBtn)) { resumeGame(); return; }
    if (pointIn(px, py, quitBtn)) { handleQuit(); return; }
    return;
  }
  handleAction();
}, { passive: false });

document.addEventListener('visibilitychange', () => {
  if (document.hidden && (state === STATE.PLAYING || state === STATE.COUNTDOWN)) {
    pauseGame();
  }
});

document.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

// ---------------------------------------------------------------------------
// Physics update
// ---------------------------------------------------------------------------
function allSolids() {
  const out = [];
  for (const c of world.chunks) {
    for (const s of c.solids) out.push(s);
    for (const p of c.platforms) out.push(p);
  }
  return out;
}

function updatePlayerBlink(dt) {
  if (player.blinkDur > 0) {
    player.blinkDur -= dt;
  } else {
    player.blinkTimer -= dt;
    if (player.blinkTimer <= 0) {
      player.blinkDur = 0.11;
      player.blinkTimer = 2.2 + Math.random() * 2.4;
    }
  }
}

function land(isRock, rockTier) {
  player.onRock = Boolean(isRock);
  player.rockTier = isRock ? (rockTier || 1) : 0;
  if (!player.grounded && player.vy > 140) {
    const impact = Math.min(1, (player.vy - 140) / 420);
    player.squash = Math.min(player.squash, 0.84 - impact * 0.10);
    player.squashVel = 0;
    const baseY = player.y + PLAYER_SIZE - 2;
    const cloudOpts = {
      cloud: true,
      colors: [PAL.white, PAL.cloudLit, PAL.cloudShade],
      angleMin: -Math.PI * 0.72,
      angleMax: -Math.PI * 0.12,
      speedMin: 24,
      speedMax: 68 + impact * 32,
      rMin: 3.5,
      rMax: 5.8,
      rEnd: 9 + impact * 4,
      lifeMin: 0.22,
      lifeMax: 0.42,
      gravity: -18,
      drag: 5.0,
      spreadX: 6,
      spreadY: 3,
    };
    spawnParticles(player.x + 5, baseY, 4, {
      ...cloudOpts,
      angleMin: -Math.PI * 0.92,
      angleMax: -Math.PI * 0.35,
      vxBias: -55 - impact * 55,
    });
    spawnParticles(player.x + PLAYER_SIZE - 5, baseY, 4, {
      ...cloudOpts,
      angleMin: -Math.PI * 0.65,
      angleMax: -Math.PI * 0.08,
      vxBias: 55 + impact * 55,
    });
    if (player.vy > 220) {
      spawnParticles(player.x + PLAYER_SIZE * 0.5, player.y + PLAYER_SIZE, 4, {
        colors: isRock
          ? (player.rockTier === 2 ? [PAL.frostLit, PAL.frostShade, PAL.highRockLit] : [PAL.rockTop, PAL.rockLit])
          : [PAL.turfLit, PAL.white],
        angleMin: -Math.PI * 0.9,
        angleMax: -Math.PI * 0.1,
        speedMin: 40,
        speedMax: 115,
        rMin: 2,
        rMax: 4,
        lifeMin: 0.18,
        lifeMax: 0.34,
        square: isRock,
      });
      sfx.land(isRock, impact, player.rockTier);
    }
  }
  player.grounded = true;
  player.usedDoubleJump = false;
  player.vy = 0;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function physicsStep(dt) {
  if (player.powerup !== null) {
    player.powerupTimer -= dt;
    player.powerupAnimT += dt;
    player.powerupBurstT = Math.max(0, player.powerupBurstT - dt);
    if (player.powerupTimer <= 0) {
      const ended = player.powerup;
      resetPlayerPowerup();
      sfx.powerupEnd(ended);
    }
  }

  player.chocPickupBurstT = Math.max(0, player.chocPickupBurstT - dt);
  player.chocHudPopT = Math.max(0, player.chocHudPopT - dt);
  player.doubleJumpAnimT = Math.max(0, player.doubleJumpAnimT - dt);

  const m = (player.x - START_X) / PX_PER_M;
  player.vx = speedForDist(m) * player.speedMult;
  player.x += player.vx * dt;

  // Jump (coyote + buffer) & Chocolate Bar double jump
  player.coyote = player.grounded ? COYOTE : Math.max(0, player.coyote - dt);
  player.jumpBuf = Math.max(0, player.jumpBuf - dt);
  const freshPress = player.jumpPressed;
  player.jumpPressed = false;

  if (player.jumpBuf > 0 && (player.grounded || player.coyote > 0)) {
    player.vy = JUMP_VEL;
    player.grounded = false;
    player.coyote = 0;
    player.jumpBuf = 0;
    player.usedDoubleJump = false;
    player.squash = 1.24;
    player.squashVel = 0;
    spawnParticles(player.x + PLAYER_SIZE * 0.5, player.y + PLAYER_SIZE - 1, 8, {
      cloud: true,
      colors: [PAL.white, PAL.cloudLit, PAL.cloudShade],
      angleMin: -Math.PI * 0.95,
      angleMax: -Math.PI * 0.05,
      speedMin: 45,
      speedMax: 125,
      rMin: 3.6,
      rMax: 6.0,
      lifeMin: 0.24,
      lifeMax: 0.44,
      gravity: -15,
      drag: 4.5,
      spreadX: 18,
      vxBias: -player.vx * 0.18,
    });
    sfx.jump();
  } else if (freshPress && !player.grounded && player.coyote <= 0 && !player.usedDoubleJump && player.chocolateBars > 0) {
    player.chocolateBars--;
    player.usedDoubleJump = true;
    player.jumpBuf = 0;
    player.vy = DOUBLE_JUMP_VEL;
    player.squash = 1.28;
    player.squashVel = 0;
    player.tilt = -0.22;
    player.chocHudPopT = 0.30;
    player.doubleJumpAnimT = 0.36;
    player.doubleJumpOriginX = player.x + PLAYER_SIZE * 0.5;
    player.doubleJumpOriginY = player.y + PLAYER_SIZE;
    spawnParticles(player.doubleJumpOriginX, player.doubleJumpOriginY - 2, 7, {
      cloud: true,
      colors: [PAL.chocSpark, PAL.white, PAL.cloudShade],
      angleMin: Math.PI * 0.12,
      angleMax: Math.PI * 0.88,
      speedMin: 30,
      speedMax: 95,
      rMin: 3.0,
      rMax: 5.2,
      lifeMin: 0.20,
      lifeMax: 0.38,
      gravity: -10,
      drag: 4.0,
      spreadX: 16,
      vxBias: -player.vx * 0.12,
    });
    spawnParticles(player.doubleJumpOriginX, player.doubleJumpOriginY, 8, {
      colors: [PAL.chocGlow, PAL.chocLit, PAL.chocSpark, PAL.yellow],
      angleMin: 0,
      angleMax: Math.PI,
      speedMin: 50,
      speedMax: 150,
      rMin: 2.0,
      rMax: 3.8,
      lifeMin: 0.22,
      lifeMax: 0.42,
      gravity: 160,
      square: true,
    });
    sfx.doubleJump();
  }

  player.vy += GRAVITY * dt;
  if (player.vy > 900) player.vy = 900;

  const prevBottom = player.y + PLAYER_SIZE;
  player.y += player.vy * dt;

  // Ground / rocky platform collision
  player.grounded = false;
  const solids = allSolids();
  for (const s of solids) {
    const withinX = player.x + PLAYER_SIZE - 4 > s.x && player.x + 4 < s.x + s.w;
    if (!withinX) continue;
    if (player.y + PLAYER_SIZE > s.y && player.y < s.y + s.h) {
      if (s.oneWay) {
        if (player.vy >= 0 && prevBottom <= s.y + Math.max(8, player.vy * dt + 4)) {
          player.y = s.y - PLAYER_SIZE;
          land(true, s.tier || 1);
        }
      } else {
        if (player.vy >= 0 && prevBottom <= s.y + Math.max(12, player.vy * dt + 4)) {
          player.y = s.y - PLAYER_SIZE;
          land(false, 0);
        } else {
          player.deathCause = 'wall';
          onGameOver();
          return;
        }
      }
    }
  }

  // Spring-damped squash/stretch & tilt animation
  const squashTarget = player.powerup === POWERUP_TYPE.CHAMOMILE ? 0.94 : 1;
  const springForce = (squashTarget - player.squash) * 140;
  player.squashVel = (player.squashVel + springForce * dt) * Math.exp(-12 * dt);
  player.squash += player.squashVel * dt;
  player.squash = Math.max(0.70, Math.min(1.30, player.squash));

  const baseTilt = player.grounded
    ? 0.06
    : Math.max(-0.18, Math.min(0.20, player.vy * 0.00028));
  const targetTilt = player.powerup === POWERUP_TYPE.ESPRESSO
    ? baseTilt + 0.06
    : player.powerup === POWERUP_TYPE.CHAMOMILE
      ? baseTilt * 0.45
      : baseTilt;
  player.tilt += (targetTilt - player.tilt) * Math.min(1, dt * 14);

  if (player.grounded) {
    const speedRate = Math.max(4.5, 11 + (player.vx - BASE_SPEED) * 0.03);
    const phaseMult = player.powerup === POWERUP_TYPE.ESPRESSO ? 1.25
      : player.powerup === POWERUP_TYPE.CHAMOMILE ? 0.65 : 1;
    player.runPhase += dt * speedRate * phaseMult;
    player.dustTimer -= dt;
    if (player.dustTimer <= 0) {
      player.dustTimer = player.powerup === POWERUP_TYPE.ESPRESSO ? 0.055
        : player.powerup === POWERUP_TYPE.CHAMOMILE ? 0.13 : 0.08;
      spawnParticles(player.x + 5, player.y + PLAYER_SIZE - 2, 2, {
        cloud: true,
        colors: [PAL.white, PAL.cloudLit, PAL.cloudShade],
        angleMin: -Math.PI * 0.94,
        angleMax: -Math.PI * 0.48,
        speedMin: 32,
        speedMax: 82,
        rMin: 3.0,
        rMax: 5.0,
        lifeMin: 0.22,
        lifeMax: 0.38,
        gravity: -22,
        drag: 4.2,
        spreadX: 8,
        vxBias: -player.vx * 0.12,
      });
    }
  }

  // Powerup ambient particles & espresso afterimage trail
  if (player.powerup === POWERUP_TYPE.ESPRESSO) {
    trailSampleTimer -= dt;
    if (trailSampleTimer <= 0) {
      trailSampleTimer = 0.028;
      playerTrail.push({
        x: player.x,
        y: player.y,
        squash: player.squash,
        tilt: player.tilt,
        runPhase: player.runPhase,
        grounded: player.grounded,
      });
      if (playerTrail.length > 4) playerTrail.shift();
    }
    player.fxTimer -= dt;
    if (player.fxTimer <= 0) {
      player.fxTimer = 0.065;
      spawnParticles(player.x + PLAYER_SIZE * 0.25, player.y + PLAYER_SIZE * 0.5, 1, {
        colors: [PAL.espressoGlow, PAL.espressoSpark, PAL.white],
        angleMin: Math.PI * 0.65,
        angleMax: Math.PI * 1.35,
        speedMin: 40,
        speedMax: 110,
        rMin: 1.8,
        rMax: 3.4,
        lifeMin: 0.14,
        lifeMax: 0.26,
        gravity: 40,
        square: true,
      });
    }
  } else if (player.powerup === POWERUP_TYPE.CHAMOMILE) {
    player.fxTimer -= dt;
    if (player.fxTimer <= 0) {
      player.fxTimer = 0.16;
      spawnParticles(player.x + PLAYER_SIZE * 0.5, player.y + 4, 1, {
        colors: [PAL.chamomileGlow, PAL.chamomilePetal, PAL.chamomileCore],
        angleMin: -Math.PI * 0.8,
        angleMax: -Math.PI * 0.2,
        speedMin: 14,
        speedMax: 34,
        rMin: 2.0,
        rMax: 3.6,
        lifeMin: 0.45,
        lifeMax: 0.75,
        gravity: -35,
        spreadX: 20,
      });
    }
  }

  // Off-screen fall
  if (player.y > FALL_DEATH_Y) {
    player.deathCause = 'fall';
    onGameOver();
    return;
  }

  // Spikes + spike bugs
  const hb = { x: player.x + 6, y: player.y + 6, w: PLAYER_SIZE - 12, h: PLAYER_SIZE - 12 };
  for (const c of world.chunks) {
    for (const sp of c.spikes) {
      const sb = { x: sp.x + 5, y: sp.y + 9, w: sp.w - 10, h: sp.h - 9 };
      if (overlap(hb, sb)) {
        player.deathCause = 'spike';
        onGameOver();
        return;
      }
    }
    for (const b of c.bugs) {
      const bb = { x: b.x + 5, y: b.y + 7, w: b.w - 10, h: b.h - 7 };
      if (overlap(hb, bb)) {
        player.deathCause = 'bug';
        onGameOver();
        return;
      }
    }
  }

  // Powerups (generous pickup hitbox; checked after hazards so dead players cannot collect)
  const pb = { x: player.x + 2, y: player.y + 2, w: PLAYER_SIZE - 4, h: PLAYER_SIZE - 4 };
  for (const c of world.chunks) {
    for (const item of c.powerups) {
      if (item.collected) continue;
      const ib = { x: item.x - 4, y: item.y - 4, w: item.w + 8, h: item.h + 8 };
      if (overlap(pb, ib)) {
        item.collected = true;
        applyPowerup(item.type, item.x + item.w * 0.5, item.y + item.h * 0.5);
      }
    }
  }
}

function updateBugs(dt) {
  for (const c of world.chunks) {
    for (const b of c.bugs) {
      b.x += b.dir * b.speed * dt;
      if (b.x < b.minX) { b.x = b.minX; b.dir = 1; }
      else if (b.x > b.maxX) { b.x = b.maxX; b.dir = -1; }
      b.phase += dt * 13;
    }
  }
}

function update(dt) {
  if (state === STATE.PAUSED) return;
  stateTime += dt;
  animTime += dt;
  updatePlayerBlink(dt);
  updateParticles(dt);

  switch (state) {
    case STATE.TITLE:
      titleCamX += 28 * dt;
      break;

    case STATE.COUNTDOWN: {
      const n = 3 - Math.floor(stateTime);
      if (n !== lastCount && n > 0) { lastCount = n; sfx.tick(n); }
      if (stateTime >= 3) {
        state = STATE.PLAYING;
        stateTime = 0;
        sfx.go();
      }
      break;
    }

    case STATE.PLAYING: {
      const steps = 4;
      const sdt = dt / steps;
      for (let i = 0; i < steps && state === STATE.PLAYING; i++) {
        updateBugs(sdt);
        physicsStep(sdt);
      }
      if (state !== STATE.PLAYING) break;
      const m = scoreNow();
      const milestone = Math.floor(m / 100);
      if (milestone > lastMilestone) {
        lastMilestone = milestone;
        sfx.milestone();
      }
      updateCamera(dt);
      updateChunks(camX);
      updatePopups(dt);
      break;
    }

    case STATE.PAUSED:
      break;

    case STATE.GAMEOVER:
      player.deathT += dt;
      player.squash += (0.88 - player.squash) * Math.min(1, dt * 8);
      updatePopups(dt);
      break;
  }
}

// ---------------------------------------------------------------------------
// Rendering helpers
// ---------------------------------------------------------------------------
function rr(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(lift = 0) {
  const groundSY = view.groundScreenY;
  const grad = ctx.createLinearGradient(0, 0, 0, Math.max(200, groundSY + lift * 0.12 + 40));
  grad.addColorStop(0, PAL.skyTop);
  grad.addColorStop(0.58, PAL.skyMid);
  grad.addColorStop(1, PAL.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, view.w, view.h);

  // Sun with warm halos & rotating soft rays
  const sunX = view.w * 0.80;
  const sunY = Math.max(66, Math.min(130, groundSY * 0.23)) + lift * 0.08;
  const pulse = 1 + Math.sin(animTime * 1.6) * 0.04;

  // Soft warm atmospheric glow behind sun (concentric fading rings strictly in Palette 31)
  ctx.save();
  ctx.fillStyle = PAL.skyHorizon;
  ctx.globalAlpha = 0.08;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 74 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.12;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 58 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.fillStyle = PAL.sunOuter;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.arc(0, 0, 56 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Subtle sunburst rays
  ctx.rotate(animTime * 0.08);
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(-5, -34);
    ctx.lineTo(0, -64 * pulse);
    ctx.lineTo(5, -34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = PAL.sunOuter;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PAL.sunInner;
  ctx.beginPath();
  ctx.arc(sunX - 3, sunY - 3, 27, 0, Math.PI * 2);
  ctx.fill();
}

function drawBirds(scrollX, lift = 0) {
  const groundSY = view.groundScreenY;
  const off = scrollX * 0.22 + animTime * 22;
  const step = 360;
  const first = Math.floor(off / step) - 1;
  const last = first + Math.ceil(view.w / step) + 3;

  ctx.strokeStyle = PAL.peakShade;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  for (let i = first; i <= last; i++) {
    const h1 = hashStatic(i, 41.2);
    if (h1 < 0.45) continue;
    const h2 = hashStatic(i, 73.8);
    const bx = i * step + h1 * 180 - off;
    const by = Math.max(48, groundSY * (0.16 + h2 * 0.20)) + lift * 0.16;
    const flap = Math.sin(animTime * 5.2 + i * 2.1) * 3.5;

    ctx.beginPath();
    ctx.moveTo(bx - 8, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 8, by + flap);
    ctx.stroke();
  }
}

function drawCloudLayer(scrollX, parallax, driftSpeed, step, baseFrac, scaleRange, shadeColor, litColor, alpha, liftY = 0) {
  const groundSY = view.groundScreenY;
  const off = scrollX * parallax + animTime * driftSpeed;
  const first = Math.floor(off / step) - 1;
  const last = first + Math.ceil(view.w / step) + 3;

  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = first; i <= last; i++) {
    const h1 = hashStatic(i, 12.4 + parallax * 10);
    const h2 = hashStatic(i, 89.7 + parallax * 10);
    const cx = i * step + h1 * (step * 0.6) - off;
    const cy = Math.max(44, groundSY * (baseFrac + h2 * 0.24)) + liftY;
    const s = scaleRange[0] + h1 * (scaleRange[1] - scaleRange[0]);

    // Shaded cloud underbelly
    ctx.fillStyle = shadeColor;
    ctx.beginPath();
    ctx.arc(cx, cy + 4 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(cx + 22 * s, cy + 2 * s, 20 * s, 0, Math.PI * 2);
    ctx.arc(cx + 46 * s, cy + 4 * s, 15 * s, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit puffy cloud top
    ctx.fillStyle = litColor;
    ctx.beginPath();
    ctx.arc(cx - 2 * s, cy, 15 * s, 0, Math.PI * 2);
    ctx.arc(cx + 18 * s, cy - 10 * s, 19 * s, 0, Math.PI * 2);
    ctx.arc(cx + 38 * s, cy - 4 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(cx + 50 * s, cy + 2 * s, 12 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMountains(scrollX, lift = 0) {
  const groundSY = view.groundScreenY;
  const skyScale = Math.min(1.15, Math.max(0.65, groundSY / 440));
  const off = scrollX * 0.07;
  const step = 240;
  const first = Math.floor(off / step) - 1;
  const last = first + Math.ceil(view.w / step) + 3;
  const baseY = groundSY + 8 + lift * 0.18;

  for (let i = first; i <= last; i++) {
    const h1 = hashStatic(i, 5.1);
    const h2 = hashStatic(i, 19.8);
    const leftX = i * step - off - 25;
    const w = step * (0.95 + h2 * 0.45);
    const peakH = (135 + h1 * 105) * skyScale;
    const peakX = leftX + w * (0.42 + (h2 - 0.5) * 0.16);
    const peakY = baseY - peakH;
    const rightX = leftX + w;
    const ridgeMidY = baseY - peakH * 0.35;

    // Shaded right face
    ctx.fillStyle = PAL.peakShade;
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(rightX, baseY);
    ctx.lineTo(peakX - w * 0.04, baseY);
    ctx.closePath();
    ctx.fill();

    // Sunlit left face
    ctx.fillStyle = PAL.peakLit;
    ctx.beginPath();
    ctx.moveTo(leftX, baseY);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(peakX + w * 0.04, ridgeMidY);
    ctx.lineTo(peakX - w * 0.06, baseY);
    ctx.closePath();
    ctx.fill();

    // Snow cap (jagged sunlit + shaded slopes)
    const snowFrac = 0.34 + h2 * 0.08;
    const sLeftX = peakX - (peakX - leftX) * snowFrac;
    const sLeftY = peakY + peakH * snowFrac;
    const sRightX = peakX + (rightX - peakX) * snowFrac;
    const sRightY = peakY + peakH * snowFrac;
    const sMidX = peakX + w * 0.015;
    const sMidY = peakY + peakH * (snowFrac + 0.06);

    ctx.fillStyle = PAL.snowLit;
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(sLeftX, sLeftY);
    ctx.lineTo(peakX - w * 0.04, sLeftY - 8);
    ctx.lineTo(sMidX, sMidY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PAL.snowShade;
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(sMidX, sMidY);
    ctx.lineTo(peakX + w * 0.06, sRightY - 7);
    ctx.lineTo(sRightX, sRightY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPineTree(cx, baseY, h, w, variant) {
  const trunkW = Math.max(3, w * 0.18);
  const trunkH = h * 0.22;
  ctx.fillStyle = PAL.trunk;
  ctx.fillRect(cx - trunkW / 2, baseY - trunkH, trunkW, trunkH + 4);

  const layers = 3;
  for (let L = 0; L < layers; L++) {
    const t0 = L / layers;
    const layerTop = baseY - trunkH - h * (0.28 + t0 * 0.56);
    const layerBot = baseY - trunkH - h * (t0 * 0.44);
    const halfW = (w * 0.52) * (1 - t0 * 0.34);

    // Dark side
    ctx.fillStyle = variant > 0.5 ? PAL.pineMid : PAL.pineDark;
    ctx.beginPath();
    ctx.moveTo(cx, layerTop);
    ctx.lineTo(cx + halfW, layerBot);
    ctx.lineTo(cx - halfW, layerBot);
    ctx.closePath();
    ctx.fill();

    // Sunlit left bough half
    ctx.fillStyle = variant > 0.5 ? PAL.pineLit : PAL.pineMid;
    ctx.beginPath();
    ctx.moveTo(cx, layerTop);
    ctx.lineTo(cx - halfW, layerBot);
    ctx.lineTo(cx + 1, layerBot);
    ctx.closePath();
    ctx.fill();
  }
}

function drawEvergreenRidges(scrollX, lift = 0) {
  const groundSY = view.groundScreenY;
  const skyScale = Math.min(1.15, Math.max(0.65, groundSY / 440));

  // Far pine ridge (parallax 0.18)
  const offFar = scrollX * 0.18;
  const stepFar = 170;
  const fStart = Math.floor(offFar / stepFar) - 1;
  const fEnd = fStart + Math.ceil(view.w / stepFar) + 3;
  const farBase = groundSY + 4 + lift * 0.28;
  const farBot = Math.max(farBase + 10, view.h + 40);

  ctx.fillStyle = PAL.ridgeFar;
  ctx.beginPath();
  ctx.moveTo(0, farBot);
  for (let i = fStart; i <= fEnd; i++) {
    const h1 = hashStatic(i, 31.4);
    const rx = i * stepFar - offFar;
    const ry = farBase - (54 + h1 * 48) * skyScale;
    const nx = (i + 1) * stepFar - offFar;
    const ny = farBase - (54 + hashStatic(i + 1, 31.4) * 48) * skyScale;
    ctx.quadraticCurveTo(rx + stepFar * 0.5, Math.min(ry, ny) - 18 * skyScale, nx, ny);
  }
  ctx.lineTo(view.w + stepFar, farBot);
  ctx.closePath();
  ctx.fill();

  // Silhouette distant spruce spires along far ridge
  ctx.fillStyle = PAL.ridgeFarHi;
  for (let i = fStart; i <= fEnd; i++) {
    const h1 = hashStatic(i, 31.4);
    const rx = i * stepFar - offFar;
    const ry = farBase - (54 + h1 * 48) * skyScale;
    for (let t = 0; t < 3; t++) {
      const th = hashStatic(i * 7 + t, 64.1);
      if (th < 0.35) continue;
      const tx = rx + t * 52 + th * 20;
      const spireH = (16 + th * 18) * skyScale;
      const ty = ry + 12 * skyScale;
      ctx.beginPath();
      ctx.moveTo(tx, ty - spireH);
      ctx.lineTo(tx + 9, ty + 8);
      ctx.lineTo(tx - 9, ty + 8);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Near lush conifer foothills + layered pine trees (parallax 0.34)
  const offNear = scrollX * 0.34;
  const stepNear = 150;
  const nStart = Math.floor(offNear / stepNear) - 1;
  const nEnd = nStart + Math.ceil(view.w / stepNear) + 3;
  const nearBase = groundSY + 6 + lift * 0.42;
  const nearBot = Math.max(nearBase + 12, view.h + 40);

  ctx.fillStyle = PAL.ridgeNear;
  ctx.beginPath();
  ctx.moveTo(0, nearBot);
  for (let i = nStart; i <= nEnd; i++) {
    const h1 = hashStatic(i, 52.9);
    const rx = i * stepNear - offNear;
    const ry = nearBase - (24 + h1 * 34) * skyScale;
    const nx = (i + 1) * stepNear - offNear;
    const ny = nearBase - (24 + hashStatic(i + 1, 52.9) * 34) * skyScale;
    ctx.quadraticCurveTo(rx + stepNear * 0.5, Math.min(ry, ny) - 12 * skyScale, nx, ny);
  }
  ctx.lineTo(view.w + stepNear, nearBot);
  ctx.closePath();
  ctx.fill();

  for (let i = nStart; i <= nEnd; i++) {
    const h1 = hashStatic(i, 52.9);
    const rx = i * stepNear - offNear;
    const hillY = nearBase - (22 + h1 * 30) * skyScale;
    for (let t = 0; t < 3; t++) {
      const th = hashStatic(i * 11 + t, 91.3);
      if (th < 0.28) continue;
      const tx = rx + t * 48 + th * 22;
      const treeH = (34 + th * 28) * skyScale;
      const treeW = 20 + th * 12;
      drawPineTree(tx, hillY + 18 * skyScale, treeH, treeW, th);
    }
  }
}

function drawBackdrop(scrollX) {
  const lift = Math.max(0, -view.camYOffset);
  drawSky(lift);
  drawBirds(scrollX, lift);
  drawCloudLayer(scrollX, 0.14, 7, 360, 0.12, [0.55, 0.85], PAL.cloudFar, PAL.cloudFar, 0.72, lift * 0.14);
  drawMountains(scrollX, lift);
  // Subtle alpine valley mist band separating distant peaks from forest ridges
  const mistTop = Math.max(40, view.groundScreenY - 96) + lift * 0.22;
  const mistBot = view.groundScreenY + 12 + lift * 0.22;
  ctx.save();
  ctx.fillStyle = PAL.mist;
  ctx.globalAlpha = 0.14;
  ctx.fillRect(0, mistTop + (mistBot - mistTop) * 0.35, view.w, (mistBot - mistTop) * 0.65);
  ctx.globalAlpha = 0.22;
  ctx.fillRect(0, mistTop + (mistBot - mistTop) * 0.68, view.w, (mistBot - mistTop) * 0.32);
  ctx.restore();
  drawCloudLayer(scrollX, 0.28, 12, 310, 0.20, [0.75, 1.15], PAL.cloudShade, PAL.cloudLit, 0.94, lift * 0.26);
  drawEvergreenRidges(scrollX, lift);
}

function drawGroundSolid(s, drawBottomY) {
  const bottom = Math.max(s.y + s.h, drawBottomY);
  const h = bottom - s.y;
  const drawW = s.cliffRight ? s.w : s.w + 1.2;

  // Topsoil & deep earth strata
  ctx.fillStyle = PAL.soilTop;
  ctx.fillRect(s.x, s.y, drawW, Math.min(48, h));

  if (h > 42) {
    ctx.fillStyle = PAL.soilMid;
    ctx.fillRect(s.x, s.y + 42, drawW, Math.min(70, h - 42));
  }
  if (h > 105) {
    ctx.fillStyle = PAL.soilDeep;
    ctx.fillRect(s.x, s.y + 105, drawW, h - 105);
  }

  // Deterministic buried pebbles & rocky strata flecks
  const firstStep = Math.ceil(s.x / 36) * 36;
  for (let sx = firstStep; sx < s.x + s.w - 10; sx += 36) {
    const h1 = hashStatic(sx, 14.1);
    const h2 = hashStatic(sx, 28.7);
    if (h1 > 0.35) {
      ctx.fillStyle = h2 > 0.5 ? PAL.soilMid : PAL.pebble;
      const py = s.y + 20 + h2 * 70;
      const pw = 6 + Math.floor(h1 * 7);
      const ph = 4 + Math.floor(h2 * 5);
      rr(sx + h1 * 12, py, pw, ph, 2);
      ctx.fill();
    }
    if (h2 > 0.55) {
      ctx.fillStyle = PAL.pebble;
      ctx.fillRect(sx + 10, s.y + 120 + h1 * 55, 5, 4);
    }
  }

  // Cliff edge vertical shading only at real gap walls (no vertical seam between adjacent chunks)
  if (s.cliffLeft || s.cliffRight) {
    ctx.fillStyle = PAL.pebble;
    ctx.globalAlpha = 0.42;
    if (s.cliffLeft) ctx.fillRect(s.x, s.y + 10, 6, h - 10);
    if (s.cliffRight) ctx.fillRect(s.x + s.w - 6, s.y + 10, 6, h - 10);
    ctx.globalAlpha = 1;
  }

  // Lush evergreen turf cap with seamless scalloped overhang across chunks
  ctx.save();
  ctx.beginPath();
  ctx.rect(s.x, s.y - 10, drawW, 36);
  ctx.clip();

  ctx.fillStyle = PAL.turfDark;
  ctx.fillRect(s.x, s.y + 8, drawW, 8);
  const scallopStart = Math.floor(s.x / 22) * 22;
  for (let gx = scallopStart; gx <= s.x + s.w + 22; gx += 22) {
    const r = 6 + hashStatic(gx, 3.3) * 4;
    ctx.beginPath();
    ctx.arc(gx, s.y + 13, r, 0, Math.PI);
    ctx.fill();
  }

  ctx.fillStyle = PAL.turfMid;
  ctx.fillRect(s.x, s.y + 3, drawW, 8);

  ctx.fillStyle = PAL.turfLit;
  ctx.fillRect(s.x, s.y, drawW, 4);
  ctx.restore();

  // Grass tufts & tiny alpine flowers along surface
  for (let gx = Math.ceil(s.x / 28) * 28; gx < s.x + s.w - 8; gx += 28) {
    const h1 = hashStatic(gx, 9.4);
    if (h1 > 0.3) {
      ctx.fillStyle = PAL.turfLit;
      ctx.beginPath();
      ctx.moveTo(gx, s.y + 1);
      ctx.lineTo(gx + 3, s.y - 5 - h1 * 3);
      ctx.lineTo(gx + 6, s.y + 1);
      ctx.fill();
    }
    if (h1 > 0.80) {
      ctx.fillStyle = h1 > 0.90 ? PAL.flowerGold : PAL.flowerRed;
      ctx.beginPath();
      ctx.arc(gx + 12, s.y - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawRockyPlatform(p) {
  const x = p.x;
  const y = p.y;
  const w = p.w;
  const h = p.h;
  const isUpper = p.tier === 2;
  const s0 = hashStatic(p.seed, 1.1);
  const s1 = hashStatic(p.seed, 2.3);
  const s2 = hashStatic(p.seed, 3.7);
  const s3 = hashStatic(p.seed, 5.9);

  // Craggy rocky silhouette vertices
  const pts = [
    [x + 3, y],
    [x + w - 3, y],
    [x + w, y + 4],
    [x + w - 4, y + h - 3],
    [x + w * 0.78, y + h + 6 + s0 * 4],
    [x + w * 0.56, y + h + 1 + s1 * 5],
    [x + w * 0.36, y + h + 7 + s2 * 4],
    [x + w * 0.16, y + h + 2 + s3 * 4],
    [x + 3, y + h - 4],
    [x, y + 4],
  ];

  ctx.save();
  // Drop shadow underneath floating rock
  ctx.fillStyle = PAL.rockOutline;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const px = pts[i][0];
    const py = pts[i][1] + 5;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Base granite fill
  ctx.fillStyle = isUpper ? PAL.highRockMid : PAL.rockMid;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fill();

  // Dark craggy bottom facets
  ctx.fillStyle = isUpper ? PAL.highRockDark : PAL.rockDark;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h - 4);
  ctx.lineTo(x + w * 0.24, y + 11);
  ctx.lineTo(x + w * 0.50, y + 13);
  ctx.lineTo(x + w * 0.76, y + 10);
  ctx.lineTo(x + w - 4, y + h - 3);
  ctx.lineTo(x + w * 0.78, y + h + 6 + s0 * 4);
  ctx.lineTo(x + w * 0.56, y + h + 1 + s1 * 5);
  ctx.lineTo(x + w * 0.36, y + h + 7 + s2 * 4);
  ctx.lineTo(x + w * 0.16, y + h + 2 + s3 * 4);
  ctx.closePath();
  ctx.fill();

  if (isUpper) {
    // Deeper slate shadow along lower crag teeth for alpine depth
    ctx.fillStyle = PAL.rockDark;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.10, y + h - 2);
    ctx.lineTo(x + w * 0.28, y + h + 1);
    ctx.lineTo(x + w * 0.52, y + h - 1);
    ctx.lineTo(x + w * 0.74, y + h + 2);
    ctx.lineTo(x + w - 6, y + h - 3);
    ctx.lineTo(x + w * 0.78, y + h + 6 + s0 * 4);
    ctx.lineTo(x + w * 0.56, y + h + 1 + s1 * 5);
    ctx.lineTo(x + w * 0.36, y + h + 7 + s2 * 4);
    ctx.lineTo(x + w * 0.16, y + h + 2 + s3 * 4);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Sunlit flat walkable stone top slab
  ctx.fillStyle = isUpper ? PAL.highRockLit : PAL.rockLit;
  ctx.beginPath();
  ctx.moveTo(x + 3, y);
  ctx.lineTo(x + w - 3, y);
  ctx.lineTo(x + w, y + 4);
  ctx.lineTo(x + w - 5, y + 10);
  ctx.lineTo(x + 5, y + 10);
  ctx.lineTo(x, y + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isUpper ? PAL.highRockTop : PAL.rockTop;
  ctx.fillRect(x + 4, y + 1, w - 8, 4);

  // Asymmetric stone fractures & geological flecks
  ctx.strokeStyle = PAL.rockOutline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.24, y + 6);
  ctx.lineTo(x + w * 0.31, y + 13);
  ctx.lineTo(x + w * 0.28, y + h + 1);
  ctx.moveTo(x + w * 0.62, y + 11);
  ctx.lineTo(x + w * 0.69, y + 17);
  ctx.lineTo(x + w * 0.65, y + h + 2);
  ctx.stroke();

  ctx.fillStyle = isUpper ? PAL.highRockLit : PAL.rockLit;
  ctx.fillRect(x + w * 0.44, y + 11, 7, 3);
  ctx.fillStyle = isUpper ? PAL.highRockDark : PAL.rockDark;
  ctx.fillRect(x + w * 0.14, y + 13, 6, 3);
  ctx.fillRect(x + w * 0.78, y + 12, 7, 3);

  // Crisp outer rock outline
  ctx.strokeStyle = PAL.rockOutline;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.stroke();

  if (isUpper) {
    // Crisp alpine frost/snow corner caps & subtle off-center ledge drift
    // Leaves cool slate visible across center for high contrast under white Mallow
    const leftFrostW = 20;
    const rightFrostW = 19;
    const midFrostX = x + w * (s1 > 0.5 ? 0.62 : 0.34);
    const midFrostW = 14;

    // Left corner frost
    ctx.fillStyle = PAL.frostShade;
    rr(x + 3, y, leftFrostW, 6.5, 2.5);
    ctx.fill();
    ctx.fillStyle = PAL.frostLit;
    rr(x + 4, y - 0.5, leftFrostW - 3, 3.8, 2);
    ctx.fill();
    ctx.fillStyle = PAL.frostTint;
    ctx.fillRect(x + 8, y + 4, 5, 1.5);

    // Right corner frost
    ctx.fillStyle = PAL.frostShade;
    rr(x + w - rightFrostW - 3, y, rightFrostW, 6, 2.5);
    ctx.fill();
    ctx.fillStyle = PAL.frostLit;
    rr(x + w - rightFrostW - 1, y - 0.5, rightFrostW - 3, 3.5, 2);
    ctx.fill();
    ctx.fillStyle = PAL.frostTint;
    ctx.fillRect(x + w - 12, y + 3.5, 4, 1.5);

    // Small off-center frost drift
    ctx.fillStyle = PAL.frostShade;
    rr(midFrostX, y, midFrostW, 4.5, 2);
    ctx.fill();
    ctx.fillStyle = PAL.frostLit;
    rr(midFrostX + 1.5, y - 0.5, midFrostW - 3, 2.6, 1.5);
    ctx.fill();

    // Two tiny subtle underside frost/icicle tips
    ctx.fillStyle = PAL.frostTint;
    ctx.strokeStyle = PAL.rockOutline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + h - 2);
    ctx.lineTo(x + 15, y + h + 5 + s0 * 2);
    ctx.lineTo(x + 18, y + h - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + w - 19, y + h - 2);
    ctx.lineTo(x + w - 16, y + h + 4 + s2 * 2.5);
    ctx.lineTo(x + w - 13, y + h - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Small natural corner moss accents (keeps rock silhouette dominant)
    ctx.fillStyle = PAL.mossDark;
    rr(x + 4, y, 14, 5, 2);
    ctx.fill();
    ctx.fillStyle = PAL.mossLit;
    rr(x + 5, y, 10, 3, 1.5);
    ctx.fill();

    ctx.fillStyle = PAL.mossDark;
    rr(x + w - 18, y, 13, 4.5, 2);
    ctx.fill();
    ctx.fillStyle = PAL.mossLit;
    rr(x + w - 16, y, 9, 2.5, 1.5);
    ctx.fill();
  }

  ctx.restore();
}

function drawSpikes(sp) {
  const n = Math.max(1, Math.round(sp.w / 18));
  const baseY = sp.y + sp.h;

  // Forged dark iron base plate anchored into turf
  ctx.fillStyle = PAL.spikeBase;
  rr(sp.x - 1, baseY - 6, sp.w + 2, 8, 2);
  ctx.fill();

  // Rivets on base plate
  ctx.fillStyle = PAL.spikeMid;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(sp.x + i * 18 + 9, baseY - 2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < n; i++) {
    const sx = sp.x + i * 18;
    const isCenter = n >= 3 && i === Math.floor(n / 2);
    const tipY = sp.y - (isCenter ? 4 : 0);
    const midX = sx + 9;
    const leftX = sx + 1;
    const rightX = sx + 17;

    // Left sunlit steel bevel
    ctx.fillStyle = PAL.spikeSteel;
    ctx.beginPath();
    ctx.moveTo(leftX, baseY - 4);
    ctx.lineTo(midX, tipY);
    ctx.lineTo(midX, baseY - 4);
    ctx.closePath();
    ctx.fill();

    // Right shadowed steel bevel
    ctx.fillStyle = PAL.spikeDark;
    ctx.beginPath();
    ctx.moveTo(midX, tipY);
    ctx.lineTo(rightX, baseY - 4);
    ctx.lineTo(midX, baseY - 4);
    ctx.closePath();
    ctx.fill();

    // Crimson danger glint at sharp apex
    ctx.fillStyle = PAL.spikeTip;
    ctx.beginPath();
    ctx.moveTo(midX, tipY);
    ctx.lineTo(midX + 2.4, tipY + 7);
    ctx.lineTo(midX - 2.4, tipY + 7);
    ctx.closePath();
    ctx.fill();

    // Crisp dark forged edge
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(leftX, baseY - 4);
    ctx.lineTo(midX, tipY);
    ctx.lineTo(rightX, baseY - 4);
    ctx.stroke();
  }
}

function drawBug(b) {
  const cx = b.x + b.w / 2;
  const baseY = b.y + b.h;
  const dir = b.dir >= 0 ? 1 : -1;
  const bob = Math.sin(b.phase * 0.5) * 1.4;

  ctx.save();

  // Contact shadow
  ctx.fillStyle = PAL.mallowLine;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 1, b.w * 0.44, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Articulated legs (3 sharp limbs scuttling)
  ctx.strokeStyle = PAL.bugDark;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const legOff = (i - 1) * 9;
    const step = Math.sin(b.phase + i * 2.1);
    const kneeX = cx + legOff + step * 3;
    const kneeY = baseY - 9 + bob * 0.5;
    const footX = cx + legOff * 1.15 - step * 4;
    const footY = baseY + (step > 0 ? -1.5 : 1);
    ctx.beginPath();
    ctx.moveTo(cx + legOff * 0.7, baseY - 12 + bob);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
  }

  // Swept-back curved dorsal bone thorns
  const spineCount = 4;
  for (let i = 0; i < spineCount; i++) {
    const t = (i + 0.6) / spineCount;
    const sx = b.x + 6 + t * (b.w - 14);
    const sy = b.y + 12 + Math.abs(t - 0.5) * 5 + bob;
    const tipLean = -dir * (3 + i * 0.8);
    const tipH = 10 + (i === 1 || i === 2 ? 3 : 0);

    ctx.fillStyle = PAL.spikeSteel;
    ctx.strokeStyle = PAL.bugDark;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sx - 3.5, sy);
    ctx.quadraticCurveTo(sx + tipLean * 0.4, sy - tipH * 0.7, sx + tipLean, sy - tipH);
    ctx.quadraticCurveTo(sx + 2, sy - tipH * 0.5, sx + 3.5, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Heavy armored carapace
  const bodyY = b.y + b.h * 0.56 + bob;
  ctx.fillStyle = PAL.bugRedDk;
  ctx.beginPath();
  ctx.ellipse(cx, bodyY, b.w * 0.48, b.h * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PAL.bugRed;
  ctx.beginPath();
  ctx.ellipse(cx, bodyY - 2, b.w * 0.44, b.h * 0.27, 0, 0, Math.PI * 2);
  ctx.fill();

  // Armored carapace specular arc & ridge lines
  ctx.fillStyle = PAL.bugRedHi;
  ctx.beginPath();
  ctx.ellipse(cx - dir * 3, bodyY - 5.5, b.w * 0.24, 3, -0.1 * dir, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PAL.bugDark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(cx, bodyY, b.w * 0.48, b.h * 0.34, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Snapping mandibles / pincers facing travel direction
  const jawSnap = Math.abs(Math.sin(b.phase * 0.9)) * 3;
  const frontX = cx + dir * (b.w * 0.44);
  ctx.fillStyle = PAL.spikeSteel;
  ctx.strokeStyle = PAL.bugDark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(frontX, bodyY + 1);
  ctx.lineTo(frontX + dir * 7, bodyY - 1 - jawSnap * 0.5);
  ctx.lineTo(frontX + dir * 2, bodyY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fierce glowing predator eye + angry brow ridge
  const ex = cx + dir * (b.w * 0.23);
  const ey = bodyY - 2;
  ctx.fillStyle = PAL.bugEyeGlow;
  ctx.beginPath();
  ctx.arc(ex, ey, 4.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PAL.bugEye;
  ctx.beginPath();
  ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Dark vertical predator slit
  ctx.fillStyle = PAL.bugDark;
  ctx.fillRect(ex + dir * 0.4 - 0.8, ey - 2.4, 1.6, 4.8);

  // Thick angry brow slant
  ctx.strokeStyle = PAL.bugDark;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(ex - dir * 5, ey - 5);
  ctx.lineTo(ex + dir * 4, ey - 2.5);
  ctx.stroke();

  ctx.restore();
}

function drawEspressoIcon(cx, cy, r) {
  ctx.save();
  const lw = Math.max(1.5, r * 0.14);

  // Saucer
  ctx.fillStyle = PAL.espressoShade;
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.68, r * 0.86, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cup handle
  ctx.lineCap = 'round';
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = Math.max(3, r * 0.32);
  ctx.beginPath();
  ctx.arc(cx + r * 0.44, cy + r * 0.14, r * 0.25, -Math.PI * 0.46, Math.PI * 0.46);
  ctx.stroke();
  ctx.strokeStyle = PAL.espressoCup;
  ctx.lineWidth = Math.max(1.4, r * 0.14);
  ctx.stroke();

  // Tapered ceramic cup body
  const drawCupPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.56, cy - r * 0.30);
    ctx.lineTo(cx + r * 0.56, cy - r * 0.30);
    ctx.lineTo(cx + r * 0.38, cy + r * 0.54);
    ctx.quadraticCurveTo(cx, cy + r * 0.72, cx - r * 0.38, cy + r * 0.54);
    ctx.closePath();
  };

  drawCupPath();
  ctx.fillStyle = PAL.espressoCup;
  ctx.fill();

  // Terracotta accent stripe + side shading clipped to cup
  ctx.save();
  drawCupPath();
  ctx.clip();
  ctx.fillStyle = PAL.espressoShade;
  ctx.fillRect(cx + r * 0.12, cy - r * 0.35, r * 0.55, r * 1.1);
  ctx.fillStyle = PAL.espressoBand;
  ctx.fillRect(cx - r * 0.65, cy + r * 0.04, r * 1.3, r * 0.24);
  ctx.restore();

  drawCupPath();
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Mini energy lightning bolt emblem on front of cup
  ctx.fillStyle = PAL.espressoGlow;
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.05, cy - r * 0.04);
  ctx.lineTo(cx - r * 0.10, cy + r * 0.18);
  ctx.lineTo(cx + r * 0.02, cy + r * 0.18);
  ctx.lineTo(cx - r * 0.06, cy + r * 0.40);
  ctx.lineTo(cx + r * 0.12, cy + r * 0.13);
  ctx.lineTo(cx + 0.0, cy + r * 0.13);
  ctx.closePath();
  ctx.fill();

  // Coffee surface & golden crema rim
  ctx.fillStyle = PAL.espressoCoffee;
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = lw * 0.85;
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.30, r * 0.56, r * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PAL.espressoCrema;
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.30, r * 0.42, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PAL.espressoCup;
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.18, cy - r * 0.32, r * 0.12, r * 0.045, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawChamomileIcon(cx, cy, r, sway) {
  ctx.save();
  ctx.translate(cx, cy);
  if (sway) ctx.rotate(sway);

  const lw = Math.max(1.3, r * 0.13);
  const petals = 8;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.fillStyle = PAL.chamomilePetal;
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.25, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PAL.chamomileShade;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.38, r * 0.12, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Domed golden center
  ctx.fillStyle = PAL.chamomileCore;
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = PAL.chamomileCoreDk;
  ctx.beginPath();
  ctx.arc(r * 0.08, r * 0.12, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.chamomileCore;
  ctx.beginPath();
  ctx.arc(-r * 0.06, -r * 0.06, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
  ctx.stroke();

  // Tiny pollen speckles
  ctx.fillStyle = PAL.chamomileCoreDk;
  for (const [px, py] of [[-0.12, -0.06], [0.10, -0.10], [0.02, 0.10]]) {
    ctx.beginPath();
    ctx.arc(r * px, r * py, Math.max(0.8, r * 0.055), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawEspressoItem(item) {
  const cx = item.x + item.w * 0.5;
  const bob = Math.sin(animTime * 4.5 + item.phase) * 3.5;
  const cy = item.y + item.h * 0.5 + bob;
  const pulse = 1 + Math.sin(animTime * 6 + item.phase) * 0.08;

  ctx.save();
  // Warm golden aura
  ctx.fillStyle = PAL.espressoGlow;
  ctx.globalAlpha = 0.24 + 0.08 * Math.sin(animTime * 6 + item.phase);
  ctx.beginPath();
  ctx.arc(cx, cy, 20 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Animated rising steam wisps
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const sx = cx + (i === 0 ? -4.5 : 4.5);
    const wave = Math.sin(animTime * 6.5 + item.phase + i * 2.1) * 2.5;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(sx, cy - 6);
    ctx.quadraticCurveTo(sx + wave, cy - 12, sx - wave * 0.8, cy - 18);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  drawEspressoIcon(cx, cy + 2, 13.5);

  // Twinkling energetic sparks around cup
  ctx.fillStyle = PAL.espressoSpark;
  for (let i = 0; i < 2; i++) {
    const ang = animTime * 3.2 + item.phase + i * Math.PI;
    const spx = cx + Math.cos(ang) * 18;
    const spy = cy + Math.sin(ang * 1.3) * 11 - 2;
    const sr = 2.0 + Math.sin(animTime * 10 + i) * 0.8;
    ctx.beginPath();
    ctx.moveTo(spx, spy - sr * 1.4);
    ctx.lineTo(spx + sr * 0.9, spy);
    ctx.lineTo(spx, spy + sr * 1.4);
    ctx.lineTo(spx - sr * 0.9, spy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawChamomileItem(item) {
  const cx = item.x + item.w * 0.5;
  const bob = Math.sin(animTime * 2.4 + item.phase) * 3.5;
  const cy = item.y + item.h * 0.5 + bob;
  const sway = Math.sin(animTime * 2.0 + item.phase) * 0.14;
  const pulse = 1 + Math.sin(animTime * 3 + item.phase) * 0.06;

  ctx.save();
  // Dreamy lavender halo
  ctx.fillStyle = PAL.chamomileGlow;
  ctx.globalAlpha = 0.24 + 0.08 * Math.sin(animTime * 3 + item.phase);
  ctx.beginPath();
  ctx.arc(cx, cy, 20 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Curved green stem + leaves
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 2);
  ctx.quadraticCurveTo(cx - 2, cy + 11, cx + 1.5, cy + 17);
  ctx.stroke();
  ctx.strokeStyle = PAL.chamomileStem;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  for (const [lx, ly, ang] of [[cx - 5, cy + 11, -0.55], [cx + 5.5, cy + 12.5, 0.55]]) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = PAL.chamomileStem;
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.6, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawChamomileIcon(cx, cy - 3, 12.5, sway);

  // Soft drifting sparkles
  ctx.fillStyle = PAL.chamomileGlow;
  for (let i = 0; i < 2; i++) {
    const t = ((animTime * 0.55 + i * 0.5 + item.phase) % 1);
    const sx = cx + (i === 0 ? -13 : 13) + Math.sin(t * Math.PI * 2) * 3;
    const sy = cy + 6 - t * 22;
    ctx.globalAlpha = Math.sin(t * Math.PI) * 0.85;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawChocolateIcon(cx, cy, r, tilt) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt ?? -0.28);

  const lw = Math.max(1.2, r * 0.12);
  const bw = r * 1.18;
  const bh = r * 1.56;
  const x0 = -bw * 0.5;
  const y0 = -bh * 0.5;
  const wrapTop = y0 + bh * 0.44;
  const foilTop = wrapTop - bh * 0.14;

  // Upper exposed chocolate slab (2x2 beveled cocoa squares)
  ctx.fillStyle = PAL.chocMid;
  rr(x0, y0, bw, bh * 0.52, r * 0.14);
  ctx.fill();

  const cols = 2;
  const rows = 2;
  const pad = r * 0.09;
  const gap = r * 0.07;
  const cellW = (bw - pad * 2 - gap) / cols;
  const cellH = (bh * 0.44 - pad * 2 - gap) / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const sx = x0 + pad + col * (cellW + gap);
      const sy = y0 + pad + row * (cellH + gap);
      // Dark bottom/right bevel
      ctx.fillStyle = PAL.chocDark;
      rr(sx, sy, cellW, cellH, r * 0.06);
      ctx.fill();
      // Main cocoa square
      ctx.fillStyle = PAL.chocMid;
      rr(sx, sy, cellW - r * 0.05, cellH - r * 0.05, r * 0.05);
      ctx.fill();
      // Warm sunlit top-left bevel
      ctx.fillStyle = PAL.chocLit;
      ctx.fillRect(sx + r * 0.04, sy + r * 0.04, cellW * 0.62, Math.max(1, r * 0.08));
      ctx.fillRect(sx + r * 0.04, sy + r * 0.04, Math.max(1, r * 0.08), cellH * 0.50);
    }
  }

  // Chocolate outer outline
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  rr(x0, y0, bw, bh * 0.52, r * 0.14);
  ctx.stroke();

  // Jagged torn gold foil collar
  ctx.fillStyle = PAL.chocFoil;
  ctx.beginPath();
  ctx.moveTo(x0 - r * 0.04, wrapTop + r * 0.08);
  ctx.lineTo(x0 - r * 0.04, foilTop + r * 0.04);
  ctx.lineTo(x0 + bw * 0.22, foilTop - r * 0.06);
  ctx.lineTo(x0 + bw * 0.45, foilTop + r * 0.06);
  ctx.lineTo(x0 + bw * 0.72, foilTop - r * 0.08);
  ctx.lineTo(x0 + bw + r * 0.04, foilTop + r * 0.03);
  ctx.lineTo(x0 + bw + r * 0.04, wrapTop + r * 0.08);
  ctx.closePath();
  ctx.fill();
  // Foil glint
  ctx.fillStyle = PAL.chocSpark;
  ctx.beginPath();
  ctx.moveTo(x0 + bw * 0.18, foilTop - r * 0.03);
  ctx.lineTo(x0 + bw * 0.32, foilTop + r * 0.04);
  ctx.lineTo(x0 + bw * 0.12, wrapTop - r * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = lw * 0.9;
  ctx.beginPath();
  ctx.moveTo(x0 - r * 0.04, foilTop + r * 0.04);
  ctx.lineTo(x0 + bw * 0.22, foilTop - r * 0.06);
  ctx.lineTo(x0 + bw * 0.45, foilTop + r * 0.06);
  ctx.lineTo(x0 + bw * 0.72, foilTop - r * 0.08);
  ctx.lineTo(x0 + bw + r * 0.04, foilTop + r * 0.03);
  ctx.stroke();

  // Crimson paper wrapper
  const drawWrapPath = () => {
    rr(x0 - r * 0.04, wrapTop, bw + r * 0.08, bh * 0.56, r * 0.12);
  };
  ctx.fillStyle = PAL.chocWrapper;
  drawWrapPath();
  ctx.fill();

  ctx.save();
  drawWrapPath();
  ctx.clip();
  // Side shading + top highlight + diagonal gold band
  ctx.fillStyle = PAL.chocWrapDk;
  ctx.fillRect(x0 + bw * 0.62, wrapTop, bw * 0.45, bh * 0.6);
  ctx.fillStyle = PAL.chocWrapHi;
  ctx.fillRect(x0 - r * 0.04, wrapTop, bw * 0.18, bh * 0.56);
  ctx.fillStyle = PAL.chocGlow;
  ctx.beginPath();
  ctx.moveTo(x0 - r * 0.12, wrapTop + bh * 0.34);
  ctx.lineTo(x0 + bw + r * 0.12, wrapTop + bh * 0.10);
  ctx.lineTo(x0 + bw + r * 0.12, wrapTop + bh * 0.22);
  ctx.lineTo(x0 - r * 0.12, wrapTop + bh * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawWrapPath();
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = lw;
  ctx.stroke();

  ctx.restore();
}

function drawChocolateItem(item) {
  const cx = item.x + item.w * 0.5;
  const bob = Math.sin(animTime * 3.6 + item.phase) * 3.5;
  const cy = item.y + item.h * 0.5 + bob;
  const sway = -0.26 + Math.sin(animTime * 2.6 + item.phase) * 0.10;
  const pulse = 1 + Math.sin(animTime * 4.5 + item.phase) * 0.07;

  ctx.save();
  // Warm caramel-gold aura
  ctx.fillStyle = PAL.chocGlow;
  ctx.globalAlpha = 0.24 + 0.08 * Math.sin(animTime * 4.5 + item.phase);
  ctx.beginPath();
  ctx.arc(cx, cy, 20 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  drawChocolateIcon(cx, cy, 13.5, sway);

  // Two twinkling diamond glints
  for (let i = 0; i < 2; i++) {
    const ang = animTime * 2.6 + item.phase + i * Math.PI;
    const gx = cx + Math.cos(ang) * 16;
    const gy = cy + Math.sin(ang * 1.2) * 10 - 2;
    const sr = 2.1 + Math.sin(animTime * 8 + i * 2) * 0.8;
    ctx.fillStyle = i === 0 ? PAL.chocSpark : PAL.yellow;
    ctx.beginPath();
    ctx.moveTo(gx, gy - sr * 1.5);
    ctx.lineTo(gx + sr * 0.85, gy);
    ctx.lineTo(gx, gy + sr * 1.5);
    ctx.lineTo(gx - sr * 0.85, gy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPowerup(item) {
  if (item.collected) return;
  if (item.type === POWERUP_TYPE.ESPRESSO) drawEspressoItem(item);
  else if (item.type === POWERUP_TYPE.CHAMOMILE) drawChamomileItem(item);
  else drawChocolateItem(item);
}

function drawMallow(opts) {
  const x = opts.x;
  const y = opts.y;
  const size = opts.size;
  const sq = opts.squash;
  const tilt = opts.tilt || 0;
  const runPhase = opts.runPhase || 0;
  const grounded = opts.grounded !== false;
  const dead = Boolean(opts.dead);
  const blinking = Boolean(opts.blinking);
  const lookX = opts.lookX ?? 2;
  const lookY = opts.lookY ?? 0;
  const mouthOpen = Boolean(opts.mouthOpen);
  const deathT = opts.deathT || 0;
  const powerup = opts.powerup || null;
  const pT = opts.powerupAnimT || 0;
  const isEspresso = !dead && powerup === POWERUP_TYPE.ESPRESSO;
  const isChamomile = !dead && powerup === POWERUP_TYPE.CHAMOMILE;

  const moving = Boolean(opts.moving);
  const titleHopAmount = opts.titleHopAmount || 0;

  const w = size / sq;
  const h = size * sq;
  const cx = x + size * 0.5;
  const bottomY = y + size;
  const px = cx - w * 0.5;
  const py = bottomY - h;

  const effectiveTilt = isEspresso
    ? tilt + 0.05
    : isChamomile
      ? tilt + Math.sin(pT * 2.4) * 0.06 - 0.03
      : tilt;

  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.rotate(effectiveTilt);

  if (isEspresso) {
    ctx.translate(Math.sin(pT * 52) * 1.4, Math.cos(pT * 61) * 0.9);
  } else if (isChamomile) {
    ctx.translate(0, Math.max(0, Math.sin(pT * 1.9)) * 1.1);
  }

  // Ground-contact cloud/dust puffs (replaces feet while keeping ground-action feedback)
  const drawLocalCloudPuff = (pxLocal, pyLocal, r, alpha) => {
    if (alpha <= 0.02 || r <= 0.5) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PAL.cloudShade;
    ctx.beginPath();
    ctx.arc(pxLocal, pyLocal + r * 0.22, r * 0.86, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PAL.cloudLit;
    ctx.beginPath();
    ctx.arc(pxLocal, pyLocal, r, 0, Math.PI * 2);
    ctx.arc(pxLocal - r * 0.52, pyLocal + r * 0.12, r * 0.72, 0, Math.PI * 2);
    ctx.arc(pxLocal + r * 0.52, pyLocal + r * 0.14, r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (!dead && grounded && moving) {
    const puffScale = isEspresso ? 1.28 : isChamomile ? 0.72 : 1;
    for (let k = 0; k < 3; k++) {
      const cycle = ((runPhase * 0.9 + k * 2.094) % (Math.PI * 2)) / (Math.PI * 2);
      const puffX = -w * 0.18 - cycle * (size * 0.48 * puffScale);
      const puffY = -2 - Math.sin(cycle * Math.PI) * (size * 0.16 * puffScale);
      const puffR = (size * 0.085 + cycle * size * 0.09) * puffScale;
      const puffAlpha = Math.sin((1 - cycle) * Math.PI * 0.5) * 0.78;
      drawLocalCloudPuff(puffX, puffY, puffR, puffAlpha);
    }
    const baseCycle = ((runPhase * 1.8) % (Math.PI * 2)) / (Math.PI * 2);
    drawLocalCloudPuff(
      w * 0.06 - baseCycle * (size * 0.2),
      -1 - baseCycle * (size * 0.06),
      size * (0.075 + 0.04 * (1 - baseCycle)) * puffScale,
      (1 - baseCycle) * 0.55
    );
  } else if (!dead && titleHopAmount > 0) {
    const spread = (1 - titleHopAmount * 0.35) * (size * 0.22);
    const puffR = size * 0.095 * (0.65 + 0.35 * titleHopAmount);
    const puffAlpha = titleHopAmount * 0.72;
    drawLocalCloudPuff(-w * 0.38 - spread, -2 - titleHopAmount * 2, puffR, puffAlpha);
    drawLocalCloudPuff(w * 0.38 + spread, -2 - titleHopAmount * 2, puffR, puffAlpha);
  }

  // Subtle grounded body scoot/bounce cadence without feet
  if (!dead && grounded && moving) {
    const stride = Math.sin(runPhase * 2);
    const scootLift = Math.max(0, stride) * (size * 0.045);
    ctx.translate(0, -scootLift);
  }

  // Body local rect relative to (cx, bottomY)
  const bx = -w * 0.5;
  const by = -h;
  const rad = Math.min(w, h) * 0.30;

  // Kinetic speed lines behind espresso Mallow
  if (isEspresso) {
    ctx.strokeStyle = PAL.espressoSpark;
    ctx.lineWidth = Math.max(1.8, size * 0.055);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ly = by + h * (0.24 + i * 0.26);
      const len = 8 + ((i * 5 + Math.floor(pT * 24)) % 9);
      ctx.globalAlpha = 0.72 - i * 0.12;
      ctx.beginPath();
      ctx.moveTo(bx - 4, ly);
      ctx.lineTo(bx - 4 - len, ly);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Soft marshmallow vertical gradient
  const bodyGrad = ctx.createLinearGradient(0, by, 0, 0);
  bodyGrad.addColorStop(0, PAL.mallowTop);
  bodyGrad.addColorStop(0.75, PAL.mallowTop);
  bodyGrad.addColorStop(1, PAL.mallowBot);
  ctx.fillStyle = bodyGrad;
  rr(bx, by, w, h, rad);
  ctx.fill();

  // Subtle lower rim shading inside marshmallow
  ctx.save();
  rr(bx, by, w, h, rad);
  ctx.clip();
  ctx.fillStyle = PAL.mallowShade;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(bx, -h * 0.14, w, h * 0.16);
  if (isEspresso) {
    ctx.fillStyle = PAL.espressoGlow;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(bx, -h * 0.12, w, h * 0.14);
  } else if (isChamomile) {
    ctx.fillStyle = PAL.chamomileGlow;
    ctx.globalAlpha = 0.34;
    ctx.fillRect(bx, -h * 0.16, w, h * 0.18);
  }
  ctx.globalAlpha = 1;

  // Top-left glossy highlight pill
  ctx.fillStyle = PAL.white;
  ctx.save();
  ctx.translate(bx + w * 0.22, by + h * 0.20);
  ctx.rotate(-0.45);
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.12, size * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Crisp outer marshmallow contour
  ctx.strokeStyle = PAL.mallowLine;
  ctx.lineWidth = Math.max(2.6, size * 0.08);
  rr(bx, by, w, h, rad);
  ctx.stroke();

  // Rosy cheek blushes
  const eyeCenterX = lookX * (size / 36);
  const eyeY = by + h * 0.40 + lookY * (size / 36);
  const eyeSpread = w * 0.18;

  ctx.fillStyle = PAL.mallowBlush;
  ctx.globalAlpha = isEspresso ? 0.85 : isChamomile ? 0.50 : 0.65;
  ctx.beginPath();
  ctx.ellipse(eyeCenterX - eyeSpread - size * 0.09, eyeY + size * 0.11, size * 0.08, size * 0.05, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeCenterX + eyeSpread + size * 0.09, eyeY + size * 0.11, size * 0.08, size * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (dead) {
    // Dramatic X eyes + wavy mouth
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = Math.max(2.4, size * 0.075);
    ctx.lineCap = 'round';
    for (const sx of [-eyeSpread, eyeSpread]) {
      const ex = eyeCenterX + sx;
      const r = size * 0.09;
      ctx.beginPath();
      ctx.moveTo(ex - r, eyeY - r);
      ctx.lineTo(ex + r, eyeY + r);
      ctx.moveTo(ex + r, eyeY - r);
      ctx.lineTo(ex - r, eyeY + r);
      ctx.stroke();
    }
    // Wavy sad mouth
    ctx.lineWidth = Math.max(2, size * 0.055);
    ctx.beginPath();
    ctx.moveTo(eyeCenterX - size * 0.10, eyeY + size * 0.18);
    ctx.quadraticCurveTo(eyeCenterX, eyeY + size * 0.11, eyeCenterX + size * 0.10, eyeY + size * 0.18);
    ctx.stroke();

    // Orbiting dizzy golden stars above Mallow
    for (let i = 0; i < 3; i++) {
      const ang = deathT * 5 + i * ((Math.PI * 2) / 3);
      const sx = Math.cos(ang) * (size * 0.42);
      const sy = by - 10 + Math.sin(ang) * 4;
      ctx.fillStyle = PAL.yellow;
      ctx.strokeStyle = PAL.mallowLine;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (isEspresso) {
    // Super energetic wired eyes (wide sclera + darting pupils + star catchlights + hyped brows)
    const scleraR = size * 0.14;
    const dartX = Math.sin(pT * 29) * (size * 0.025);
    const dartY = Math.cos(pT * 23) * (size * 0.015);
    for (const sx of [-eyeSpread, eyeSpread]) {
      const ex = eyeCenterX + sx;
      ctx.fillStyle = PAL.white;
      ctx.strokeStyle = PAL.mallowLine;
      ctx.lineWidth = Math.max(1.8, size * 0.05);
      ctx.beginPath();
      ctx.arc(ex, eyeY, scleraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PAL.mallowLine;
      ctx.beginPath();
      ctx.arc(ex + dartX, eyeY + dartY, scleraR * 0.50, 0, Math.PI * 2);
      ctx.fill();

      // Bright star-like catchlight
      ctx.fillStyle = PAL.white;
      ctx.beginPath();
      ctx.arc(ex + dartX + scleraR * 0.22, eyeY + dartY - scleraR * 0.24, scleraR * 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Hyped raised angled eyebrow
      const side = sx < 0 ? -1 : 1;
      ctx.strokeStyle = PAL.mallowLine;
      ctx.lineWidth = Math.max(1.8, size * 0.05);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - scleraR * 0.75, eyeY - scleraR * 1.35 + side * 1.2);
      ctx.lineTo(ex + scleraR * 0.75, eyeY - scleraR * 1.35 - side * 1.2);
      ctx.stroke();
    }

    // Wide open excited ':D' grin
    ctx.fillStyle = PAL.mallowBlush;
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = Math.max(1.8, size * 0.05);
    ctx.beginPath();
    ctx.arc(eyeCenterX, eyeY + size * 0.11, size * 0.105, 0.05, Math.PI - 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crackling lightning bolts above Mallow's head
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const pulseY = Math.sin(pT * 18 + i * 2.5) * 2.5;
      const lx = side * (size * 0.26);
      const ly = by - 5 + pulseY;
      ctx.fillStyle = PAL.espressoGlow;
      ctx.strokeStyle = PAL.mallowLine;
      ctx.lineWidth = 1.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx + side * 2, ly - 9);
      ctx.lineTo(lx - 3, ly - 3);
      ctx.lineTo(lx + 1, ly - 3);
      ctx.lineTo(lx - side * 2, ly + 3);
      ctx.lineTo(lx + 4, ly - 4);
      ctx.lineTo(lx, ly - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (isChamomile) {
    // Very sleepy heavy-lidded eyes + periodic cute yawn
    const eyeR = size * 0.105;
    const droop = 0.56 + 0.20 * Math.sin(pT * 2.2);

    if (blinking) {
      ctx.strokeStyle = PAL.mallowLine;
      ctx.lineWidth = Math.max(2.2, size * 0.068);
      ctx.lineCap = 'round';
      for (const sx of [-eyeSpread, eyeSpread]) {
        const ex = eyeCenterX + sx;
        ctx.beginPath();
        ctx.moveTo(ex - size * 0.09, eyeY + 1);
        ctx.quadraticCurveTo(ex, eyeY + size * 0.06, ex + size * 0.09, eyeY + 1);
        ctx.stroke();
      }
    } else {
      for (const sx of [-eyeSpread, eyeSpread]) {
        const ex = eyeCenterX + sx;
        const side = sx < 0 ? -1 : 1;
        ctx.fillStyle = PAL.mallowLine;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, eyeR * 0.92, eyeR * 1.02, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = PAL.white;
        ctx.beginPath();
        ctx.arc(ex + eyeR * 0.22, eyeY + eyeR * 0.25, eyeR * 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Heavy upper eyelid covering top part of eye
        const lidBottomY = eyeY - eyeR + eyeR * 2 * droop;
        ctx.fillStyle = PAL.mallowTop;
        ctx.beginPath();
        ctx.rect(ex - eyeR * 1.35, eyeY - eyeR * 1.45, eyeR * 2.7, lidBottomY - (eyeY - eyeR * 1.45));
        ctx.fill();

        ctx.strokeStyle = PAL.mallowLine;
        ctx.lineWidth = Math.max(2.1, size * 0.065);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - eyeR * 1.15, lidBottomY - side * 1.1);
        ctx.quadraticCurveTo(ex, lidBottomY + 1.2, ex + eyeR * 1.15, lidBottomY + side * 1.1);
        ctx.stroke();
      }
    }

    // Periodic sleepy yawn vs calm little mouth
    const yawnPhase = pT % 2.8;
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = Math.max(1.8, size * 0.05);
    ctx.lineCap = 'round';
    if (yawnPhase > 1.85) {
      const yawnOpen = Math.sin(((yawnPhase - 1.85) / 0.95) * Math.PI);
      ctx.fillStyle = PAL.mallowBlush;
      ctx.beginPath();
      ctx.ellipse(
        eyeCenterX,
        eyeY + size * 0.16,
        size * (0.045 + 0.025 * yawnOpen),
        size * (0.045 + 0.055 * yawnOpen),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(eyeCenterX, eyeY + size * 0.14, size * 0.045, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Floating upright 'Z z z' bubbles rising above Mallow
    ctx.save();
    ctx.translate(0, by - 4);
    ctx.rotate(-effectiveTilt);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labels = ['z', 'Z', 'z'];
    for (let i = 0; i < 3; i++) {
      const cycle = (pT * 0.65 + i * 0.33) % 1;
      const zx = Math.sin(cycle * Math.PI * 2 + i) * 5 + (i - 1) * 6;
      const zy = -4 - cycle * 26;
      const fSize = Math.round(9 + cycle * 6);
      ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.95;
      ctx.font = `bold ${fSize}px "Courier New", monospace`;
      ctx.strokeStyle = PAL.white;
      ctx.lineWidth = 3;
      ctx.strokeText(labels[i], zx, zy);
      ctx.fillStyle = PAL.chamomileSleep;
      ctx.fillText(labels[i], zx, zy);
    }
    ctx.restore();
  } else if (blinking) {
    // Cute closed eyes blink
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = Math.max(2.4, size * 0.075);
    ctx.lineCap = 'round';
    for (const sx of [-eyeSpread, eyeSpread]) {
      const ex = eyeCenterX + sx;
      ctx.beginPath();
      ctx.moveTo(ex - size * 0.08, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + size * 0.05, ex + size * 0.08, eyeY);
      ctx.stroke();
    }
  } else {
    // Expressive shiny beady eyes with white catchlights
    const eyeR = size * 0.105;
    for (const sx of [-eyeSpread, eyeSpread]) {
      const ex = eyeCenterX + sx;
      ctx.fillStyle = PAL.mallowLine;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeR * 0.92, eyeR * 1.12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PAL.white;
      ctx.beginPath();
      ctx.arc(ex + eyeR * 0.32, eyeY - eyeR * 0.34, eyeR * 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex - eyeR * 0.25, eyeY + eyeR * 0.35, eyeR * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little mouth (cheerful smile or cute surprised 'o' mid-jump)
    ctx.strokeStyle = PAL.mallowLine;
    ctx.lineWidth = Math.max(1.8, size * 0.05);
    ctx.lineCap = 'round';
    if (mouthOpen) {
      ctx.fillStyle = PAL.mallowBlush;
      ctx.beginPath();
      ctx.ellipse(eyeCenterX, eyeY + size * 0.16, size * 0.05, size * 0.065, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(eyeCenterX, eyeY + size * 0.12, size * 0.07, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }

  ctx.restore();

  // Keep lint happy if px/py computed only for shadow reference
  void px;
  void py;
}

function findShadowSurfaceY(worldX, feetY) {
  let bestY = null;
  for (const c of world.chunks) {
    for (const p of c.platforms) {
      if (worldX >= p.x + 2 && worldX <= p.x + p.w - 2 && p.y >= feetY - 2) {
        if (bestY === null || p.y < bestY) bestY = p.y;
      }
    }
    for (const s of c.solids) {
      if (worldX >= s.x + 2 && worldX <= s.x + s.w - 2 && s.y >= feetY - 2) {
        if (bestY === null || s.y < bestY) bestY = s.y;
      }
    }
  }
  return bestY;
}

function drawPlayer() {
  // Ground contact shadow on surface below player
  const centerX = player.x + PLAYER_SIZE * 0.5;
  const centerY = player.y + PLAYER_SIZE * 0.5;
  const surfY = findShadowSurfaceY(centerX, player.y + PLAYER_SIZE);
  if (surfY !== null) {
    const dist = Math.max(0, surfY - (player.y + PLAYER_SIZE));
    if (dist < 180) {
      const k = 1 - dist / 180;
      ctx.save();
      ctx.fillStyle = PAL.mallowLine;
      ctx.globalAlpha = 0.26 * k;
      ctx.beginPath();
      ctx.ellipse(centerX, surfY + 1, (PLAYER_SIZE * 0.48) * (0.45 + 0.55 * k), 3.6 * k, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Dreamy lavender aura behind chamomile Mallow
  if (!player.dead && player.powerup === POWERUP_TYPE.CHAMOMILE) {
    ctx.save();
    ctx.fillStyle = PAL.chamomileGlow;
    ctx.globalAlpha = 0.20 + 0.06 * Math.sin(player.powerupAnimT * 3);
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, PLAYER_SIZE * 0.72, PLAYER_SIZE * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Golden speed afterimages behind espresso Mallow
  if (!player.dead && player.powerup === POWERUP_TYPE.ESPRESSO && playerTrail.length > 0) {
    for (let i = 0; i < playerTrail.length; i++) {
      const tr = playerTrail[i];
      const frac = (i + 1) / (playerTrail.length + 1);
      ctx.save();
      ctx.globalAlpha = frac * 0.24;
      const w = PLAYER_SIZE / tr.squash;
      const h = PLAYER_SIZE * tr.squash;
      ctx.translate(tr.x + PLAYER_SIZE * 0.5, tr.y + PLAYER_SIZE);
      ctx.rotate(tr.tilt);
      ctx.fillStyle = PAL.espressoGlow;
      rr(-w * 0.5, -h, w, h, Math.min(w, h) * 0.30);
      ctx.fill();
      ctx.restore();
    }
  }

  // Expanding pickup shockwave ring
  if (!player.dead && player.powerupBurstT > 0 && player.powerup !== null) {
    const t = 1 - player.powerupBurstT / 0.65;
    ctx.save();
    ctx.strokeStyle = player.powerup === POWERUP_TYPE.ESPRESSO ? PAL.espressoGlow : PAL.chamomileGlow;
    ctx.globalAlpha = (1 - t) * 0.75;
    ctx.lineWidth = 3 * (1 - t * 0.5);
    ctx.beginPath();
    ctx.arc(centerX, centerY, PLAYER_SIZE * (0.55 + t * 0.95), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Independent caramel-gold shockwave ring on Chocolate Bar pickup
  if (!player.dead && player.chocPickupBurstT > 0) {
    const t = 1 - player.chocPickupBurstT / 0.55;
    ctx.save();
    ctx.strokeStyle = PAL.chocGlow;
    ctx.globalAlpha = (1 - t) * 0.82;
    ctx.lineWidth = 3.2 * (1 - t * 0.55);
    ctx.beginPath();
    ctx.arc(centerX, centerY, PLAYER_SIZE * (0.50 + t * 0.95), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // World-anchored horizontal air-bounce oval ring on Chocolate Bar double jump
  if (!player.dead && player.doubleJumpAnimT > 0) {
    const t = 1 - player.doubleJumpAnimT / 0.36;
    ctx.save();
    ctx.strokeStyle = PAL.chocGlow;
    ctx.globalAlpha = (1 - t) * 0.9;
    ctx.lineWidth = 3.5 * (1 - t * 0.6);
    ctx.beginPath();
    ctx.ellipse(player.doubleJumpOriginX, player.doubleJumpOriginY, 12 + t * 28, 4 + t * 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = PAL.chocSpark;
    ctx.globalAlpha = (1 - t) * 0.75;
    ctx.lineWidth = 1.8 * (1 - t * 0.5);
    ctx.beginPath();
    ctx.ellipse(player.doubleJumpOriginX, player.doubleJumpOriginY, 8 + t * 19, 2.5 + t * 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawMallow({
    x: player.x,
    y: player.y,
    size: PLAYER_SIZE,
    squash: player.squash,
    tilt: player.tilt,
    runPhase: player.runPhase,
    grounded: player.grounded,
    moving: state === STATE.PLAYING && player.vx > 1,
    dead: player.dead,
    deathT: player.deathT,
    blinking: player.blinkDur > 0,
    lookX: 2.5,
    lookY: Math.max(-1.8, Math.min(2.0, player.vy * 0.004)),
    mouthOpen: !player.grounded && Math.abs(player.vy) > 130,
    powerup: player.powerup,
    powerupAnimT: player.powerupAnimT,
  });
}

function drawParticles() {
  for (const p of particles) {
    const frac = Math.max(0, Math.min(1, p.life / p.maxLife));
    const t = 1 - frac;
    const alpha = p.cloud ? Math.sin(frac * Math.PI * 0.5) * 0.92 : frac;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.cloud) {
      const curR = p.r + (p.rEnd - p.r) * t;
      ctx.fillStyle = p.shadeColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y + curR * 0.22, curR * 0.86, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, curR, 0, Math.PI * 2);
      ctx.arc(p.x - curR * 0.55, p.y + curR * 0.12, curR * 0.72, 0, Math.PI * 2);
      ctx.arc(p.x + curR * 0.55, p.y + curR * 0.15, curR * 0.68, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.square) {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r * 1.4, p.r * 1.4);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * frac), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawPopups() {
  for (const p of popups) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = PAL.navy;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }
}

function drawWorld() {
  ctx.save();
  ctx.translate(-Math.round(camX), -Math.round(view.camY));

  const drawBottomY = view.camY + view.h + 40;

  // Smooth vertical chasm mist gradient inside gaps
  const chasmGrad = ctx.createLinearGradient(0, GROUND_Y + 18, 0, drawBottomY);
  chasmGrad.addColorStop(0, 'rgba(20, 35, 58, 0)');
  chasmGrad.addColorStop(0.45, 'rgba(20, 35, 58, 0.32)');
  chasmGrad.addColorStop(1, 'rgba(20, 35, 58, 0.75)');
  ctx.fillStyle = chasmGrad;
  ctx.fillRect(camX - 40, GROUND_Y + 18, view.w + 80, Math.max(0, drawBottomY - GROUND_Y - 18));

  for (const c of world.chunks) {
    for (const s of c.solids) drawGroundSolid(s, drawBottomY);
    for (const p of c.platforms) drawRockyPlatform(p);
    for (const sp of c.spikes) drawSpikes(sp);
    for (const b of c.bugs) drawBug(b);
    for (const item of c.powerups) drawPowerup(item);
  }

  drawPlayer();
  drawParticles();
  drawPopups();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// HUD & overlay screens
// ---------------------------------------------------------------------------
function drawScorePill() {
  const txt = scoreNow() + ' m';
  ctx.font = 'bold 22px "Courier New", monospace';
  const tw = ctx.measureText(txt).width;
  const pw = Math.ceil(tw + 30);
  ctx.save();
  ctx.fillStyle = PAL.navyPanel;
  ctx.globalAlpha = 0.88;
  rr(14, 14, pw, 42, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PAL.white;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 2;
  rr(14, 14, pw, 42, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PAL.white;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, 29, 36);
  ctx.restore();
  return pw;
}

function drawChocolateHud(x, y) {
  const pillW = 108;
  const pillH = 42;
  const slotW = 26;
  const slotH = 28;
  const slotGap = 6;
  const startX = x + (pillW - (slotW * MAX_CHOCOLATE_BARS + slotGap * (MAX_CHOCOLATE_BARS - 1))) * 0.5;
  const slotY = y + (pillH - slotH) * 0.5;
  const readyAir = state === STATE.PLAYING && !player.grounded && player.coyote <= 0 && !player.usedDoubleJump && player.chocolateBars > 0;
  const popScale = player.chocHudPopT > 0 ? 1 + Math.sin((player.chocHudPopT / 0.35) * Math.PI) * 0.18 : 1;

  ctx.save();
  ctx.fillStyle = PAL.navyPanel;
  ctx.globalAlpha = 0.88;
  rr(x, y, pillW, pillH, 12);
  ctx.fill();

  ctx.strokeStyle = player.chocolateBars > 0 ? PAL.chocGlow : PAL.white;
  ctx.globalAlpha = player.chocolateBars > 0 ? (readyAir ? 0.55 + 0.30 * Math.sin(animTime * 14) : 0.42) : 0.16;
  ctx.lineWidth = 2;
  rr(x, y, pillW, pillH, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;

  for (let i = 0; i < MAX_CHOCOLATE_BARS; i++) {
    const sx = startX + i * (slotW + slotGap);
    const scx = sx + slotW * 0.5;
    const scy = slotY + slotH * 0.5;
    const filled = i < player.chocolateBars;
    const isNextReady = readyAir && i === player.chocolateBars - 1;

    // Recessed slot backing
    ctx.fillStyle = PAL.navy;
    ctx.globalAlpha = filled ? 0.62 : 0.45;
    rr(sx, slotY, slotW, slotH, 6);
    ctx.fill();

    if (filled) {
      ctx.strokeStyle = PAL.chocGlow;
      ctx.globalAlpha = isNextReady ? 0.72 + 0.25 * Math.sin(animTime * 14) : 0.45;
      ctx.lineWidth = 1.5;
      rr(sx, slotY, slotW, slotH, 6);
      ctx.stroke();
      ctx.globalAlpha = 1;

      const s = i === player.chocolateBars - 1 ? popScale : 1;
      ctx.save();
      ctx.translate(scx, scy);
      ctx.scale(s, s);
      drawChocolateIcon(0, 0, 9.5, -0.22);
      ctx.restore();
    } else {
      // Subtle ghost chocolate bar silhouette
      ctx.fillStyle = PAL.gray;
      ctx.globalAlpha = 0.24;
      rr(scx - 5.5, scy - 7.5, 11, 15, 2.5);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

function drawMuteButton() {
  ctx.save();
  ctx.fillStyle = PAL.navyPanel;
  ctx.globalAlpha = 0.88;
  rr(muteBtn.x, muteBtn.y, muteBtn.w, muteBtn.h, 11);
  ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 2;
  rr(muteBtn.x, muteBtn.y, muteBtn.w, muteBtn.h, 11);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const cx = muteBtn.x + muteBtn.w * 0.5;
  const cy = muteBtn.y + muteBtn.h * 0.5;
  const s = muteBtn.w * 0.24;

  // Speaker cone
  ctx.fillStyle = muted ? PAL.gray : PAL.white;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.9, cy - s * 0.36);
  ctx.lineTo(cx - s * 0.38, cy - s * 0.36);
  ctx.lineTo(cx + s * 0.22, cy - s * 0.88);
  ctx.lineTo(cx + s * 0.22, cy + s * 0.88);
  ctx.lineTo(cx - s * 0.38, cy + s * 0.36);
  ctx.lineTo(cx - s * 0.9, cy + s * 0.36);
  ctx.closePath();
  ctx.fill();

  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, s * 0.22);
  if (muted) {
    ctx.strokeStyle = PAL.pink;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.45, cy - s * 0.42);
    ctx.lineTo(cx + s * 1.05, cy + s * 0.42);
    ctx.moveTo(cx + s * 1.05, cy - s * 0.42);
    ctx.lineTo(cx + s * 0.45, cy + s * 0.42);
    ctx.stroke();
  } else {
    ctx.strokeStyle = PAL.white;
    ctx.beginPath();
    ctx.arc(cx + s * 0.16, cy, s * 0.52, -0.72, 0.72);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + s * 0.16, cy, s * 0.92, -0.68, 0.68);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPauseButton() {
  ctx.save();
  ctx.fillStyle = PAL.navyPanel;
  ctx.globalAlpha = 0.88;
  rr(pauseBtn.x, pauseBtn.y, pauseBtn.w, pauseBtn.h, 11);
  ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 2;
  rr(pauseBtn.x, pauseBtn.y, pauseBtn.w, pauseBtn.h, 11);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const barW = Math.max(6, Math.round(pauseBtn.w * 0.14));
  const barH = Math.round(pauseBtn.h * 0.44);
  const gap = Math.round(pauseBtn.w * 0.14);
  const bx1 = pauseBtn.x + (pauseBtn.w - barW * 2 - gap) / 2;
  const by = pauseBtn.y + (pauseBtn.h - barH) / 2;
  ctx.fillStyle = PAL.white;
  rr(bx1, by, barW, barH, 2);
  ctx.fill();
  rr(bx1 + barW + gap, by, barW, barH, 2);
  ctx.fill();
  ctx.restore();
}

function centerTextFit(txt, y, maxW, baseSize, weight, color, shadowColor) {
  let size = baseSize;
  ctx.font = `${weight} ${size}px "Courier New", monospace`;
  const w = ctx.measureText(txt).width;
  if (w > maxW && w > 0) {
    size = Math.max(12, Math.floor(baseSize * (maxW / w)));
    ctx.font = `${weight} ${size}px "Courier New", monospace`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (shadowColor) {
    ctx.fillStyle = shadowColor;
    ctx.fillText(txt, view.w / 2 + 2.5, y + 2.5);
    ctx.save();
    ctx.strokeStyle = shadowColor;
    ctx.lineWidth = Math.max(2, size * 0.09);
    ctx.lineJoin = 'round';
    ctx.strokeText(txt, view.w / 2, y);
    ctx.restore();
  }
  ctx.fillStyle = color;
  ctx.fillText(txt, view.w / 2, y);
}

function drawTitle() {
  drawBackdrop(titleCamX);

  const groundSY = view.groundScreenY;
  const pseudoGround = { x: -20, y: groundSY, w: view.w + 40, h: view.h - groundSY + 40 };
  drawGroundSolid(pseudoGround, view.h + 40);

  const mascotSize = Math.min(84, Math.max(58, groundSY * 0.175));
  const hopWave = Math.sin(animTime * 3.1);
  const hopLift = Math.max(0, hopWave) * (mascotSize * 0.34);
  const mallowSq = hopLift > 2
    ? 1 + (hopLift / (mascotSize * 0.34)) * 0.12
    : 0.92 + Math.abs(Math.cos(animTime * 3.1)) * 0.08;
  const mallowX = view.w / 2 - mascotSize / 2;
  const mallowY = groundSY - mascotSize - hopLift;

  // Ground shadow beneath title mascot
  const shadowScale = 1 - (hopLift / (mascotSize * 0.34)) * 0.45;
  ctx.save();
  ctx.fillStyle = PAL.mallowLine;
  ctx.globalAlpha = 0.28 * shadowScale;
  ctx.beginPath();
  ctx.ellipse(view.w / 2, groundSY + 1, mascotSize * 0.48 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const groundContact = Math.max(0, 1 - hopLift / (mascotSize * 0.18));
  drawMallow({
    x: mallowX,
    y: mallowY,
    size: mascotSize,
    squash: mallowSq,
    tilt: hopLift > 2 ? -0.05 : 0.02,
    runPhase: animTime * 11,
    grounded: hopLift < 2,
    moving: false,
    titleHopAmount: groundContact,
    blinking: player.blinkDur > 0,
    lookX: 0.8,
    lookY: hopLift > 2 ? -1.0 : 0,
    mouthOpen: hopLift > mascotSize * 0.2,
  });

  // Title typography scaled smoothly across portrait & landscape
  const maxTextW = view.w - 48;
  const titleSize = Math.min(68, Math.max(40, groundSY * 0.145));
  const titleY1 = Math.max(58, groundSY * 0.22);
  const titleY2 = titleY1 + titleSize * 1.06;

  centerTextFit('BOUNCE', titleY1, maxTextW, titleSize, 'bold', PAL.white, PAL.navy);
  centerTextFit('MALLOW', titleY2, maxTextW, titleSize, 'bold', PAL.white, PAL.navy);

  const promptY = groundSY + Math.min(48, (view.h - groundSY) * 0.28);
  const pulseAlpha = 0.74 + 0.26 * Math.sin(stateTime * 4.2);
  ctx.save();
  ctx.globalAlpha = pulseAlpha;
  centerTextFit('PRESS ENTER / SPACE  OR  TAP TO START', promptY, maxTextW, 21, 'bold', PAL.white, PAL.navy);
  ctx.restore();
  centerTextFit('Catch Espresso (2x), Chamomile (\u00BDx) & Chocolate (Double Jump)!', promptY + 34, maxTextW, 15, 'bold', PAL.cloudLit, PAL.navy);
  if (best > 0) {
    centerTextFit('BEST: ' + best + ' m', promptY + 72, maxTextW, 20, 'bold', PAL.yellow, PAL.navy);
  }
  drawMuteButton();
}

function drawCountdown(opts) {
  const hideHudButtons = opts && opts.hideHudButtons;
  drawBackdrop(camX);
  drawWorld();
  const scoreW = drawScorePill();
  if (!hideHudButtons) {
    drawChocolateHud(14 + scoreW + 10, 14);
    drawMuteButton();
    drawPauseButton();
  }

  const n = Math.max(1, 3 - Math.floor(stateTime));
  const frac = stateTime % 1;
  const scale = 1 + (1 - Math.min(1, frac * 3)) * 0.45;
  ctx.save();
  ctx.translate(view.w / 2, Math.max(140, view.groundScreenY * 0.50));
  ctx.scale(scale, scale);
  ctx.font = 'bold 116px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PAL.navy;
  ctx.fillText(String(n), 4, 4);
  ctx.fillStyle = PAL.white;
  ctx.fillText(String(n), 0, 0);
  ctx.restore();

  centerTextFit('Get ready...', Math.min(view.groundScreenY - 38, view.h * 0.68), view.w - 48, 24, 'bold', PAL.white, PAL.navy);
}

function drawPowerupPill() {
  if (player.powerup === null) return;
  const isEsp = player.powerup === POWERUP_TYPE.ESPRESSO;
  const label = isEsp ? 'ESPRESSO 2x' : 'CHAMOMILE \u00BDx';
  const accent = isEsp ? PAL.espressoGlow : PAL.chamomileGlow;
  const frac = Math.max(0, Math.min(1, player.powerupTimer / player.powerupDuration));
  const pulse = player.powerupTimer <= 1.0 ? 0.55 + 0.45 * Math.sin(animTime * 16) : 1;

  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 15px "Courier New", monospace';
  const tw = ctx.measureText(label).width;
  const px = 14;
  const py = 64;
  const pw = Math.ceil(tw + 48);
  const ph = 36;

  ctx.fillStyle = PAL.navyPanel;
  ctx.globalAlpha = 0.88 * pulse;
  rr(px, py, pw, ph, 11);
  ctx.fill();

  // Shrinking timer bar clipped to pill bottom
  ctx.save();
  rr(px, py, pw, ph, 11);
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.30 * pulse;
  ctx.fillRect(px, py + ph - 5, pw, 5);
  ctx.globalAlpha = 0.95 * pulse;
  ctx.fillRect(px, py + ph - 5, pw * frac, 5);
  ctx.restore();

  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.65 * pulse;
  ctx.lineWidth = 2;
  rr(px, py, pw, ph, 11);
  ctx.stroke();

  ctx.globalAlpha = pulse;
  if (isEsp) {
    drawEspressoIcon(px + 20, py + 15, 8.5);
  } else {
    drawChamomileIcon(px + 20, py + 16, 8.5, Math.sin(player.powerupAnimT * 2) * 0.1);
  }

  ctx.fillStyle = PAL.white;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, px + 36, py + 16);
  ctx.restore();
}

function drawPlaying(opts) {
  const hideHudButtons = opts && opts.hideHudButtons;
  drawBackdrop(camX);
  drawWorld();
  const scoreW = drawScorePill();
  if (!hideHudButtons) {
    drawChocolateHud(14 + scoreW + 10, 14);
    drawPowerupPill();
    drawMuteButton();
    drawPauseButton();
  }
}

function drawDim() {
  ctx.fillStyle = PAL.navy;
  ctx.globalAlpha = 0.68;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.globalAlpha = 1;
}

function drawGameOver() {
  drawPlaying({ hideHudButtons: true });
  drawDim();
  drawMuteButton();

  const score = scoreNow();
  const maxTextW = view.w - 48;
  const cy = Math.min(view.h * 0.41, view.groundScreenY - 145);

  centerTextFit('GAME OVER', cy - 76, maxTextW, 54, 'bold', PAL.white, PAL.mallowLine);
  centerTextFit('DISTANCE: ' + score + ' m', cy - 6, maxTextW, 30, 'bold', PAL.yellow, PAL.mallowLine);
  centerTextFit('BEST: ' + best + ' m', cy + 34, maxTextW, 22, 'bold', PAL.pink, PAL.mallowLine);
  if (isNewBest) {
    centerTextFit('NEW BEST!', cy + 68, maxTextW, 20, 'bold', PAL.greenLt, PAL.mallowLine);
  }
  if (stateTime > 0.6) {
    const pulseAlpha = 0.74 + 0.26 * Math.sin(stateTime * 4.2);
    ctx.save();
    ctx.globalAlpha = pulseAlpha;
    centerTextFit('PRESS ENTER / SPACE  OR  TAP TO PLAY AGAIN', cy + 114, maxTextW, 20, 'bold', PAL.white, PAL.mallowLine);
    ctx.restore();
  }
}

function drawPaused() {
  if (prevState === STATE.COUNTDOWN) {
    drawCountdown({ hideHudButtons: true });
  } else {
    drawPlaying({ hideHudButtons: true });
  }
  drawDim();
  drawMuteButton();

  const maxTextW = view.w - 48;
  centerTextFit('PAUSED', resumeBtn.y - 68, maxTextW, 48, 'bold', PAL.white, PAL.mallowLine);

  ctx.fillStyle = PAL.blueDk;
  rr(resumeBtn.x, resumeBtn.y, resumeBtn.w, resumeBtn.h, 12);
  ctx.fill();
  ctx.strokeStyle = PAL.white;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  rr(resumeBtn.x, resumeBtn.y, resumeBtn.w, resumeBtn.h, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;
  centerTextFit('RESUME', resumeBtn.y + resumeBtn.h / 2, resumeBtn.w - 20, 24, 'bold', PAL.white);

  ctx.fillStyle = PAL.red;
  rr(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h, 12);
  ctx.fill();
  ctx.strokeStyle = PAL.white;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  rr(quitBtn.x, quitBtn.y, quitBtn.w, quitBtn.h, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;
  centerTextFit('QUIT', quitBtn.y + quitBtn.h / 2, quitBtn.w - 20, 24, 'bold', PAL.white);

  centerTextFit('ESC / ENTER: resume     Q: quit', quitBtn.y + quitBtn.h + 36, maxTextW, 16, 'bold', PAL.gray);
}

function render() {
  ctx.setTransform(view.scale * view.dpr, 0, 0, view.scale * view.dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  switch (state) {
    case STATE.TITLE:     drawTitle(); break;
    case STATE.COUNTDOWN: drawCountdown(); break;
    case STATE.PLAYING:   drawPlaying(); break;
    case STATE.PAUSED:    drawPaused(); break;
    case STATE.GAMEOVER:  drawGameOver(); break;
  }
}

// ---------------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------------
let lastT = performance.now();
function frame(now) {
  const { cssW, cssH } = readViewportSize();
  if (cssW !== view.cssW || cssH !== view.cssH) fitCanvas();

  let dt = (now - lastT) / 1000;
  lastT = now;
  if (dt > 1 / 20) dt = 1 / 20;
  if (dt < 0) dt = 0;
  if (dt > 0) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Read-only / non-gameplay-altering inspection interface for automated testing
window.__bounceMallowDebug = {
  getState: () => ({
    state,
    prevState,
    STATE,
    stateTime,
    animTime,
    camX,
    best,
    isNewBest,
    audio: {
      initialized: Boolean(audioCtx),
      state: audioCtx ? audioCtx.state : 'uninitialized',
      muted,
      eventCount: audioEventCount,
      lastEvent: lastAudioEvent,
    },
    view: { ...view },
    player: { ...player },
    buttons: {
      muteBtn: { ...muteBtn },
      pauseBtn: { ...pauseBtn },
      resumeBtn: { ...resumeBtn },
      quitBtn: { ...quitBtn },
    },
    world: world ? {
      nextX: world.nextX,
      chunkCount: world.chunks.length,
      chunks: world.chunks,
    } : null,
    constants: {
      GROUND_Y,
      PLAYER_SIZE,
      GRAVITY,
      JUMP_VEL,
      BASE_SPEED,
      MAX_SPEED,
      CHUNK_W,
      START_X,
      MAX_JUMP_APEX,
      TIME_TO_APEX,
      PLAT_H,
      MIN_PLAT_HEIGHT,
      MAX_PLAT_HEIGHT,
      UPPER_PLAT_CHANCE,
      UPPER_PLAT_CHAIN_CHANCE,
      MIN_UPPER_PLAT_DELTA,
      MAX_UPPER_PLAT_DELTA,
      UPPER_PLAT_MIN_Y,
      UPPER_PLAT_MAX_Y,
      UPPER_POWERUP_CHANCE,
      CAM_Y_MAX_UP_PAN,
      FALL_DEATH_Y,
      POWERUP_TYPE,
      POWERUP_DURATION,
      POWERUP_ESPRESSO_MULT,
      POWERUP_CHAMOMILE_MULT,
      POWERUP_SIZE,
      POWERUP_CHANCE,
      POWERUP_MIN_CHUNK_GAP,
      MAX_CHOCOLATE_BARS,
      DOUBLE_JUMP_VEL,
    },
  }),
  speedForDist,
  jumpTimeToDeltaY,
  sampleChunks: (count, distMeters) => {
    const savedPlayerX = player.x;
    player.x = START_X + (distMeters || 0) * PX_PER_M;
    const d = difficulty();
    const out = [];
    let nx = 0;
    let sincePowerup = 1;
    let upperBlockedUntilX = -Infinity;
    for (let i = 0; i < count; i++) {
      const allowPowerup = sincePowerup >= POWERUP_MIN_CHUNK_GAP;
      const c = buildChunk(nx, d, false, allowPowerup, upperBlockedUntilX);
      sincePowerup = c.powerups.length > 0 ? 0 : sincePowerup + 1;
      for (const p of c.platforms) {
        if (p.tier === 2) {
          upperBlockedUntilX = Math.max(upperBlockedUntilX, p.x + p.w + 65);
        }
      }
      out.push(c);
      nx = c.x + c.w;
    }
    player.x = savedPlayerX;
    return out;
  },
  testPlatformTransition: (srcPlat, dstPlat, speed, allowCoyote = false) => {
    const dt = 1 / 180;
    const startMin = srcPlat.x;
    const coyotePad = allowCoyote ? speed * COYOTE * 0.7 : 0;
    const startMax = srcPlat.x + srcPlat.w - 6 + coyotePad;
    const stepSize = 4;
    let validTakeoffCount = 0;
    let totalSamples = 0;
    let firstHitX = null;
    let lastHitX = null;
    for (let tx = startMin; tx <= startMax; tx += stepSize) {
      totalSamples++;
      let sx = tx;
      let sy = srcPlat.y - PLAYER_SIZE;
      let svy = JUMP_VEL;
      let hit = false;
      for (let step = 0; step < 360; step++) {
        sx += speed * dt;
        svy += GRAVITY * dt;
        if (svy > 900) svy = 900;
        const prevBottom = sy + PLAYER_SIZE;
        sy += svy * dt;
        const withinX = sx + PLAYER_SIZE - 4 > dstPlat.x && sx + 4 < dstPlat.x + dstPlat.w;
        if (withinX && sy + PLAYER_SIZE > dstPlat.y && sy < dstPlat.y + dstPlat.h) {
          if (svy >= 0 && prevBottom <= dstPlat.y + Math.max(8, svy * dt + 4)) {
            hit = true;
            break;
          }
        }
        if (sy > FALL_DEATH_Y) break;
      }
      if (hit) {
        validTakeoffCount++;
        if (firstHitX === null) firstHitX = tx;
        lastHitX = tx;
      }
    }
    return {
      reachable: validTakeoffCount > 0,
      validTakeoffCount,
      totalSamples,
      firstHitX,
      lastHitX,
    };
  },
  testPlatformLanding: (heightAboveGround) => {
    // Pure physics step simulation matching physicsStep() against a single test platform
    const simYStart = GROUND_Y - PLAYER_SIZE;
    const platY = GROUND_Y - heightAboveGround;
    const plat = { x: 220, y: platY, w: 120, h: PLAT_H, oneWay: true };
    let sx = 100;
    let sy = simYStart;
    let svy = JUMP_VEL;
    let landed = false;
    const dt = 1 / 180;
    for (let step = 0; step < 360; step++) {
      sx += BASE_SPEED * dt;
      svy += GRAVITY * dt;
      if (svy > 900) svy = 900;
      const prevBottom = sy + PLAYER_SIZE;
      sy += svy * dt;
      const withinX = sx + PLAYER_SIZE - 4 > plat.x && sx + 4 < plat.x + plat.w;
      if (withinX && sy + PLAYER_SIZE > plat.y && sy < plat.y + plat.h) {
        if (svy >= 0 && prevBottom <= plat.y + Math.max(8, svy * dt + 4)) {
          sy = plat.y - PLAYER_SIZE;
          landed = true;
          break;
        }
      }
    }
    return { landed, platY, finalY: sy, finalX: sx };
  },
};
