/**
 * Cartomancer — "The Sundered Realm"
 * ----------------------------------------------------------------------------
 * The scene that greets you when the studio opens: a designed island rather
 * than a scatter of stickers on a blank sheet.
 *
 * Everything here is authored in a 1400×900 design space and scaled to the
 * live canvas, exactly like the template system. The scene is *composed*:
 *
 *   · one coherent landmass with a believable silhouette and offshore islets
 *   · biome bands that follow the terrain (meadow heartland, deep forest,
 *     dry canyon country, a lake, a fen, snowy highlands, coastal sand)
 *   · an erosion-shaped mountain spine with hillshaded relief
 *   · settlements pinned to real anchor points, with roads joining them
 *   · a river that flows downhill from the peaks to the sea
 *   · cartographer's flourishes — a rose, a banner, a border and a heading
 *
 * Nothing here touches gameplay: it only fills the offscreen canvases and
 * returns the stamps / paths / labels that go with them.
 */

import { PlacedLabel, PlacedPath, PlacedStamp } from '../../types';
import { DEFAULT_STAMP_ASSETS } from '../../data/defaultAssets';

export const SCENE_WIDTH = 1400;
export const SCENE_HEIGHT = 900;

export interface SceneAnchors {
  peaks: { x: number; y: number };
  meadow: { x: number; y: number };
  forest: { x: number; y: number };
  canyon: { x: number; y: number };
  lake: { x: number; y: number };
  fen: { x: number; y: number };
  coast: { x: number; y: number };
  capital: { x: number; y: number };
  river: { x: number; y: number }[];
}

/** Hand-placed landmarks, in design-space coordinates. */
export const SCENE_ANCHORS: SceneAnchors = {
  peaks: { x: 690, y: 300 },
  meadow: { x: 430, y: 430 },
  forest: { x: 470, y: 305 },
  canyon: { x: 1010, y: 560 },
  lake: { x: 470, y: 560 },
  fen: { x: 830, y: 690 },
  coast: { x: 300, y: 690 },
  capital: { x: 600, y: 380 },
  river: [
    { x: 660, y: 250 },
    { x: 668, y: 330 },
    { x: 690, y: 410 },
    { x: 672, y: 480 },
    { x: 640, y: 545 },
    { x: 632, y: 610 },
    { x: 660, y: 668 },
    { x: 706, y: 712 },
  ],
};

// ---------------------------------------------------------------------------
// Deterministic randomness — the opening scene is identical every reload.
// ---------------------------------------------------------------------------

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function valueNoise(seed: number) {
  const grid = new Map<string, number>();
  const rng = makeRng(seed);
  const at = (ix: number, iy: number) => {
    const key = `${ix},${iy}`;
    let v = grid.get(key);
    if (v === undefined) {
      v = rng();
      grid.set(key, v);
    }
    return v;
  };
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const noise = (x: number, y: number) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const a = at(x0, y0);
    const b = at(x0 + 1, y0);
    const c = at(x0, y0 + 1);
    const d = at(x0 + 1, y0 + 1);
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy;
  };
  return (x: number, y: number, octaves = 4) => {
    let amp = 0.5;
    let freq = 1;
    let sum = 0;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += noise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  };
}

// ---------------------------------------------------------------------------
// Palette
// ---------------------------------------------------------------------------

const PALETTE = {
  deepWater: '#173b3a',
  shallowWater: '#4d8b84',
  sand: '#e3cfa4',
  meadow: '#7fa458',
  meadowDeep: '#5f8a44',
  forest: '#3f6b3d',
  forestDeep: '#31553a',
  highland: '#8d9a6d',
  rock: '#a79a80',
  snow: '#eef2e9',
  canyon: '#c69a62',
  canyonShade: '#a97c4c',
  fen: '#6d8a5c',
  lake: '#5c9a92',
};

const BIOME_IDS = {
  meadow: 'lush_grass',
  forest: 'highland_forest',
  canyon: 'sandy_dunes',
  fen: 'swamp_wetland',
  highland: 'rocky_highlands',
  sand: 'coastal_sand',
};

type Ctx = CanvasRenderingContext2D;

// ---------------------------------------------------------------------------
// Landmass silhouette
// ---------------------------------------------------------------------------

/**
 * The subset of the 2D context API the outline helpers use, so the same
 * geometry can be replayed into a Path2D and into a live context.
 */
type TraceSink = Pick<Ctx, 'moveTo' | 'lineTo' | 'closePath'> & { beginPath?: () => void };

/**
 * Traces the island outline.
 *
 * Real coastlines are fractal: large bays and headlands carry medium inlets,
 * which carry small crenellations. Three octaves of noise at decreasing
 * amplitude, plus a few named features (a western sound, a north-eastern bay,
 * a south-western peninsula), give the silhouette somewhere to catch the eye.
 */
function traceLandmass(ctx: TraceSink): void {
  const cx = 700;
  const cy = 470;
  const coast = valueNoise(9182);
  const STEPS = 360;

  ctx.beginPath?.();
  for (let i = 0; i <= STEPS; i++) {
    const t = (i / STEPS) * Math.PI * 2;
    const cos = Math.cos(t);
    const sin = Math.sin(t);

    // Smoothly varying radii. Hard `if` thresholds here would introduce
    // discontinuities that read as straight, boxy edges.
    const rx = 492 * (1 - 0.06 * Math.cos(t));
    const ry = 358 * (1 + 0.05 * Math.sin(t + 0.6));

    // --- Named features, expressed as angular lobes ------------------------
    // West sound: a deep bite out of the western shore.
    const westSound = Math.exp(-Math.pow((t - Math.PI) * 2.4, 2));
    // North-east bay, where the river mouths.
    const neBay = Math.exp(-Math.pow((t - 5.95) * 3.1, 2));
    // South-west peninsula: land pushed out to sea.
    const swPeninsula = Math.exp(-Math.pow((t - 3.95) * 3.6, 2));
    // South-east reach.
    const seReach = Math.exp(-Math.pow((t - 1.05) * 3.3, 2));

    const feature =
      1 - westSound * 0.2 - neBay * 0.24 + swPeninsula * 0.26 + seReach * 0.13;

    // --- Fractal crenellation ---------------------------------------------
    // Coarse (bays), medium (headlands), fine (shingle).
    const coarse = (coast(cos * 1.15 + 4.1, sin * 1.15 + 2.7, 3) - 0.5) * 0.28;
    const medium = (coast(cos * 3.4 + 9.3, sin * 3.4 + 6.1, 3) - 0.5) * 0.13;
    const fine = (coast(cos * 9.0 + 2.2, sin * 9.0 + 7.4, 2) - 0.5) * 0.045;

    const r = feature * (1 + coarse + medium + fine);
    const x = cx + cos * rx * r;
    const y = cy + sin * ry * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** Small offshore islands, placed to balance the composition. */
function drawIslets(ctx: TraceSink): void {
  const islets: [number, number, number, number, number][] = [
    // x, y, rx, ry, rotation
    [240, 700, 54, 30, -0.25],
    [318, 742, 30, 18, 0.3],
    [1120, 330, 44, 26, 0.4],
    [1176, 392, 24, 15, -0.2],
    [520, 800, 38, 20, 0.1],
  ];
  const waviness = valueNoise(4411);
  for (const [x, y, rx, ry, rot] of islets) {
    ctx.beginPath?.();
    for (let i = 0; i <= 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const wob = 1 + (waviness(Math.cos(t) * 2 + x / 90, Math.sin(t) * 2 + y / 90, 3) - 0.5) * 0.3;
      const px = Math.cos(t) * rx * wob;
      const py = Math.sin(t) * ry * wob;
      const dx = px * Math.cos(rot) - py * Math.sin(rot) + x;
      const dy = px * Math.sin(rot) + py * Math.cos(rot) + y;
      if (i === 0) ctx.moveTo(dx, dy);
      else ctx.lineTo(dx, dy);
    }
    ctx.closePath();
  }
}

// ---------------------------------------------------------------------------
// Biome painting
// ---------------------------------------------------------------------------

/**
 * Paints biome bands into the texture canvas. Each band is clipped to the
 * landmass, and edges are feathered with soft radial dabs so neighbouring
 * biomes blend instead of showing hard seams.
 */
function paintBiomes(ctx: Ctx, maskPath: Path2D): void {
  ctx.save();
  ctx.clip(maskPath);

  // 1. Meadow carpet across the whole landmass.
  ctx.fillStyle = PALETTE.meadow;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

  const soft = (
    x: number,
    y: number,
    r: number,
    color: string,
    alpha = 0.9,
    inner = 0.35
  ) => {
    const g = ctx.createRadialGradient(x, y, r * inner, x, y, r);
    g.addColorStop(0, hexToRgba(color, alpha));
    g.addColorStop(1, hexToRgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };

  // 2. Northern conifer belt along the mountain flanks.
  soft(470, 300, 200, PALETTE.forest, 0.95);
  soft(560, 250, 150, PALETTE.forestDeep, 0.9);
  soft(860, 250, 130, PALETTE.forest, 0.7);

  // 3. Highland rock + snow along the mountain spine.
  soft(690, 300, 210, PALETTE.highland, 0.85);
  soft(690, 290, 120, PALETTE.rock, 0.8);
  soft(690, 280, 70, PALETTE.snow, 0.75);

  // 4. Dry canyon country in the south-east.
  soft(1010, 560, 190, PALETTE.canyon, 0.92);
  soft(1080, 620, 120, PALETTE.canyonShade, 0.7);

  // 5. The fen in the south — wet, low, green.
  soft(830, 690, 140, PALETTE.fen, 0.85);

  // 6. Sandy shore fringe following the coast.
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = PALETTE.sand;
  ctx.lineWidth = 22;
  ctx.stroke(maskPath);
  ctx.globalAlpha = 1;

  // 7. A lake in the western meadow, with a lighter rim.
  ctx.beginPath();
  ctx.ellipse(470, 560, 78, 52, -0.22, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.lake;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(470, 560, 88, 62, -0.22, 0, Math.PI * 2);
  ctx.strokeStyle = hexToRgba(PALETTE.sand, 0.7);
  ctx.lineWidth = 6;
  ctx.stroke();

  // 8. Grain: a light stipple so large fields are not flat colour.
  const grain = makeRng(7731);
  for (let i = 0; i < 2600; i++) {
    const x = grain() * SCENE_WIDTH;
    const y = grain() * SCENE_HEIGHT;
    ctx.fillStyle = grain() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.restore();
}

/** Cheap rgba() helper (local, so this module has no extra dependencies). */
function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ---------------------------------------------------------------------------
// Elevation / relief
// ---------------------------------------------------------------------------

/**
 * Elevation is authored as greyscale on the elevation canvas: a ridge along
 * the north-east, a shoulder running south, and soft foothills. The renderer
 * turns this into hillshade + contour relief.
 */
function paintElevation(ctx: Ctx, maskPath: Path2D): void {
  ctx.save();
  ctx.clip(maskPath);

  ctx.fillStyle = '#5c5c5c';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

  const ridge = (points: [number, number, number][], strength: number) => {
    for (const [x, y, r] of points) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${strength})`);
      g.addColorStop(0.55, `rgba(210,210,210,${strength * 0.5})`);
      g.addColorStop(1, 'rgba(120,120,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  };

  // Main spine: north-west → south-east, the tallest peaks near the middle.
  ridge(
    [
      [520, 250, 120],
      [600, 245, 140],
      [690, 270, 160],
      [780, 310, 150],
      [850, 380, 120],
    ],
    0.95
  );
  // Snow-line summits.
  ridge(
    [
      [640, 250, 60],
      [700, 262, 70],
      [756, 292, 55],
    ],
    1
  );
  // South-western highland shoulder.
  ridge([[400, 560, 120]], 0.45);
  // Canyon mesas.
  ridge(
    [
      [990, 540, 90],
      [1060, 600, 80],
    ],
    0.6
  );
  // Gentle fen basin (below sea-level feel).
  const basin = ctx.createRadialGradient(830, 700, 10, 830, 700, 160);
  basin.addColorStop(0, 'rgba(60,60,60,0.75)');
  basin.addColorStop(1, 'rgba(60,60,60,0)');
  ctx.fillStyle = basin;
  ctx.fillRect(670, 540, 320, 320);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Stamps
// ---------------------------------------------------------------------------

interface SceneStampSpec {
  assetId: string;
  x: number;
  y: number;
  scale: number;
  layer: number;
  rotation?: number;
}

const assetId = (category: string, index = 0): string | null => {
  const pool = DEFAULT_STAMP_ASSETS.filter((a) => a.category === category);
  if (!pool.length) return null;
  return pool[index % pool.length].id;
};

/** Trees clustered in belts and glades, never in a visible grid. */
function forestStamps(): SceneStampSpec[] {
  const rng = makeRng(20260214);
  const specs: SceneStampSpec[] = [];
  const bands: { cx: number; cy: number; rx: number; ry: number; count: number; scale: number }[] = [
    { cx: 452, cy: 300, rx: 128, ry: 74, count: 26, scale: 0.3 },
    { cx: 556, cy: 258, rx: 84, ry: 52, count: 15, scale: 0.27 },
    { cx: 348, cy: 392, rx: 64, ry: 46, count: 9, scale: 0.26 },
    { cx: 858, cy: 268, rx: 76, ry: 44, count: 10, scale: 0.28 },
    { cx: 866, cy: 668, rx: 66, ry: 36, count: 7, scale: 0.26 },
  ];
  for (const band of bands) {
    for (let i = 0; i < band.count; i++) {
      // Uniform sample inside the ellipse: sqrt keeps the centre from clumping.
      const a = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng());
      const id = assetId('trees', i);
      if (!id) continue;
      specs.push({
        assetId: id,
        x: band.cx + Math.cos(a) * band.rx * rad,
        y: band.cy + Math.sin(a) * band.ry * rad,
        scale: +(band.scale * (0.85 + rng() * 0.3)).toFixed(2),
        layer: 1,
        rotation: Math.round((rng() - 0.5) * 8),
      });
    }
  }
  return specs;
}

/**
 * The coastline as plain points, in design-space coordinates.
 * Used by the smoke harness to assert the outline is fractal rather than an
 * ellipse, and handy for future preview tooling.
 */
export function sampleCoastline(steps = 360): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  traceLandmass({
    moveTo: (x: number, y: number) => pts.push({ x, y }),
    lineTo: (x: number, y: number) => pts.push({ x, y }),
    closePath: () => undefined,
  });
  void steps;
  return pts;
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

export interface FirstRealmResult {
  stamps: PlacedStamp[];
  paths: PlacedPath[];
  labels: PlacedLabel[];
}

export interface FirstRealmCanvases {
  mask: HTMLCanvasElement | null;
  texture: HTMLCanvasElement | null;
  waterTexture: HTMLCanvasElement | null;
  elevation: HTMLCanvasElement | null;
}

/**
 * Composes the opening realm onto the offscreen canvases and returns the
 * matching vector content. Coordinates in the result are scaled to the live
 * canvas size.
 */
export function buildFirstRealm(
  canvases: FirstRealmCanvases,
  dimensions: { width: number; height: number },
  water: { deep: string; shallow: string }
): FirstRealmResult {
  const { mask, texture, waterTexture, elevation } = canvases;
  if (!mask || !texture || !elevation) {
    return { stamps: [], paths: [], labels: [] };
  }

  const sx = dimensions.width / SCENE_WIDTH;
  const sy = dimensions.height / SCENE_HEIGHT;
  const sAvg = Math.sqrt(sx * sy);

  const mCtx = mask.getContext('2d');
  const tCtx = texture.getContext('2d');
  const wtCtx = waterTexture?.getContext('2d') ?? null;
  const eCtx = elevation.getContext('2d');
  if (!mCtx || !tCtx || !eCtx) {
    return { stamps: [], paths: [], labels: [] };
  }

  [mCtx, tCtx, wtCtx, eCtx].forEach((c) => c?.clearRect(0, 0, dimensions.width, dimensions.height));

  // --- Mask: the island silhouette + islets -------------------------------
  // One reusable Path2D, in design space, shared by every pass.
  const landmassPath = new Path2D();
  traceLandmass(landmassPath);
  drawIslets(landmassPath);

  mCtx.save();
  mCtx.scale(sx, sy);
  mCtx.fillStyle = '#ffffff';
  mCtx.fill(landmassPath);
  mCtx.restore();

  // --- Water: deep ocean, with a shallow shelf hugging the coast ----------
  if (wtCtx) {
    wtCtx.save();
    wtCtx.scale(sx, sy);
    wtCtx.fillStyle = water.deep;
    wtCtx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    wtCtx.globalAlpha = 0.85;
    wtCtx.strokeStyle = water.shallow;
    wtCtx.lineWidth = 46;
    wtCtx.stroke(landmassPath);
    wtCtx.restore();
  }

  // --- Texture: biome bands ----------------------------------------------
  tCtx.save();
  tCtx.scale(sx, sy);
  paintBiomes(tCtx, landmassPath);
  tCtx.restore();

  // --- Elevation: the mountain spine -------------------------------------
  eCtx.save();
  eCtx.scale(sx, sy);
  paintElevation(eCtx, landmassPath);
  eCtx.restore();

  // --- Vector content ----------------------------------------------------
  const stamps = buildStamps(sx, sy, sAvg);
  const paths = buildPaths(sx, sy, sAvg);
  const labels = buildLabels(sx, sy, sAvg);

  return { stamps, paths, labels };
}

function buildStamps(sx: number, sy: number, sAvg: number): PlacedStamp[] {
  const specs: SceneStampSpec[] = forestStamps();

  const settlements: SceneStampSpec[] = [
    // Forts double as keeps and towers here — the only built structures in the
    // shipped art, sized to read as a capital, watchtowers and a frontier post.
    { assetId: assetId('forts', 0) ?? '', x: SCENE_ANCHORS.capital.x, y: SCENE_ANCHORS.capital.y, scale: 0.6, layer: 5 },
    { assetId: assetId('forts', 1) ?? '', x: 404, y: 258, scale: 0.4, layer: 5 },
    { assetId: assetId('forts', 2) ?? '', x: 620, y: 512, scale: 0.42, layer: 5 },
    { assetId: assetId('forts', 3) ?? '', x: 952, y: 500, scale: 0.4, layer: 5 },
    { assetId: assetId('forts', 4) ?? '', x: 1002, y: 552, scale: 0.38, layer: 5 },
    { assetId: assetId('forts', 5) ?? '', x: 742, y: 640, scale: 0.36, layer: 5 },
    // Piers only where the shore meets water.
    { assetId: assetId('piers', 0) ?? '', x: 300, y: 668, scale: 0.36, layer: 3 },
    { assetId: assetId('piers', 1) ?? '', x: 742, y: 706, scale: 0.38, layer: 3 },
    { assetId: assetId('piers', 2) ?? '', x: 236, y: 470, scale: 0.32, layer: 3 },
    // Marsh tufts through the fen.
    { assetId: assetId('swamps', 0) ?? '', x: 878, y: 660, scale: 0.34, layer: 1 },
    { assetId: assetId('swamps', 1) ?? '', x: 806, y: 700, scale: 0.3, layer: 1 },
    { assetId: assetId('swamps', 2) ?? '', x: 840, y: 632, scale: 0.28, layer: 1 },
  ].filter((s) => s.assetId);

  specs.push(...settlements);

  return specs.map((spec, index) => ({
    id: `first_realm_stamp_${index}`,
    assetId: spec.assetId,
    x: Math.round(spec.x * sx),
    y: Math.round(spec.y * sy),
    scale: +(spec.scale * sAvg).toFixed(3),
    rotation: spec.rotation ?? 0,
    flipX: false,
    flipY: false,
    opacity: 0.96,
    layer: spec.layer,
    createdAt: 1000 + index,
  }));
}

function buildPaths(sx: number, sy: number, sAvg: number): PlacedPath[] {
  const scalePoints = (pts: { x: number; y: number }[]) =>
    pts.map((p) => ({ x: Math.round(p.x * sx), y: Math.round(p.y * sy) }));

  return [
    {
      id: 'first_realm_river',
      style: 'river',
      points: scalePoints(SCENE_ANCHORS.river),
      width: Math.max(3, Math.round(11 * sAvg)),
      color: '#5c9a92',
      textureId: 'river_water',
      opacity: 0.95,
      smoothed: true,
      taper: true,
      restrictToLand: true,
    },
    {
      id: 'first_realm_tributary',
      style: 'river',
      points: scalePoints([
        { x: 470, y: 322 },
        { x: 520, y: 372 },
        { x: 580, y: 424 },
        { x: 646, y: 470 },
        { x: 640, y: 545 },
      ]),
      width: Math.max(2, Math.round(6 * sAvg)),
      color: '#6faba2',
      textureId: 'river_water',
      opacity: 0.9,
      smoothed: true,
      taper: true,
      restrictToLand: true,
    },
    {
      id: 'first_realm_road',
      style: 'road',
      points: scalePoints([
        { x: 300, y: 668 },
        { x: 372, y: 628 },
        { x: 452, y: 632 },
        { x: 512, y: 606 },
        { x: 540, y: 500 },
        { x: 566, y: 440 },
        { x: 600, y: 384 },
        { x: 760, y: 356 },
        { x: 906, y: 470 },
        { x: 1002, y: 552 },
      ]),
      width: Math.max(2, Math.round(7 * sAvg)),
      color: '#a98455',
      textureId: 'dirt_road',
      opacity: 0.85,
      smoothed: true,
      taper: false,
      restrictToLand: true,
    },
  ];
}

function buildLabels(sx: number, sy: number, sAvg: number): PlacedLabel[] {
  const make = (
    id: string,
    text: string,
    x: number,
    y: number,
    fontSize: number,
    extra: Partial<PlacedLabel> = {}
  ): PlacedLabel => ({
    id,
    text,
    x: Math.round(x * sx),
    y: Math.round(y * sy),
    fontSize: Math.round(fontSize * sAvg),
    scale: 1,
    fontFamily: "'Cinzel', serif",
    color: '#f6ebd2',
    strokeColor: '#241a10',
    strokeWidth: 3,
    rotation: 0,
    bannerStyle: 'none',
    letterSpacing: 2,
    curvature: 0,
    stylePreset: 'standard',
    ...extra,
  });

  return [
    make('first_realm_title', 'THE SUNDERED REALM', 700, 92, 34, {
      letterSpacing: 5,
      bannerStyle: 'royal_banner',
      boxColor: '#4a2c17',
      boxBorderColor: '#d9a757',
      boxOpacity: 0.92,
      stylePreset: 'imperial_spaced',
    }),
    make('first_realm_label_capital', 'Goldhaven', 600, 356, 18, {
      color: '#f7e7c2',
      stylePreset: 'regal_serif',
    }),
    make('first_realm_label_peaks', 'The Iron Spine', 690, 214, 17, {
      rotation: -4,
      letterSpacing: 1,
      color: '#eef2e9',
      strokeColor: '#2b2b2b',
    }),
    make('first_realm_label_forest', 'Whisperwood', 452, 236, 16, {
      rotation: -6,
      color: '#dcecc4',
      strokeColor: '#1e2c1a',
    }),
    make('first_realm_label_fen', 'The Low Fen', 830, 742, 16, {
      rotation: -3,
      color: '#e4efcf',
      strokeColor: '#22301c',
      bannerStyle: 'parchment_ribbon',
      boxColor: '#3d5230',
      boxBorderColor: '#a9bb84',
      boxOpacity: 0.85,
    }),
    make('first_realm_label_canyon', 'Ember Canyon', 1016, 610, 16, {
      rotation: 5,
      color: '#f6dcb4',
      strokeColor: '#3a2614',
    }),
    make('first_realm_label_lake', 'Mirrormere', 470, 594, 15, {
      color: '#dff3ef',
      strokeColor: '#173b3a',
      rotation: -2,
    }),
    make('first_realm_label_sea', 'The Greyreach', 232, 520, 20, {
      rotation: -18,
      color: '#b9d6d2',
      strokeColor: '#0f2a29',
      letterSpacing: 6,
      stylePreset: 'imperial_spaced',
    }),
  ];
}
