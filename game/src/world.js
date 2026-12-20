// Ember Fjord world: an analytic heightfield shaped like a dawn fjord.
// Coordinates: x east, z north, y up, all in metres. The water channel
// meanders north from the cliff-top airstrip at the south end, past a
// fishing town and a lighthouse, then bends east toward the last gates.

export const WORLD = {
  minX: -4200, maxX: 5200,
  minZ: -2600, maxZ: 9800,
};

// Deterministic hash noise so every visit sees the same fjord.
function hash(ix, iz) {
  let h = (ix * 374761393 + iz * 668265263) | 0;
  h = (h ^ (h >> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}
function smoothNoise(x, z, scale) {
  const gx = x / scale, gz = z / scale;
  const ix = Math.floor(gx), iz = Math.floor(gz);
  const fx = gx - ix, fz = gz - iz;
  const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz);
  const c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
}
function fbm(x, z) {
  return smoothNoise(x, z, 1500) * 0.55
       + smoothNoise(x + 900, z - 400, 640) * 0.30
       + smoothNoise(x - 300, z + 700, 260) * 0.15;
}

// Centre line of the fjord channel at a given z.
export function channelX(z) {
  return Math.sin(z * 0.00042) * 540 + Math.sin(z * 0.0011 + 1.7) * 160;
}

// Cliff-top airstrip: a flat shelf south of the water, heading north.
export const RUNWAY = {
  x: 0, z0: -1750, z1: -750, halfWidth: 26, height: 118, heading: 0,
};

export function terrainHeight(x, z) {
  // Distance from the channel centre decides water vs mountain wall.
  const dx = x - channelX(z);
  const adx = Math.abs(dx);
  const wall = Math.max(0, (adx - 520) / 1500);
  let h = -26 + Math.pow(wall, 1.55) * 980;
  h += (fbm(x, z) - 0.5) * 2 * Math.min(340, 26 + wall * 300);
  // South end rises into the home plateau; far north closes with a ridge.
  const south = Math.max(0, (-z - 500) / 1600);
  h += south * south * 420;
  const north = Math.max(0, (z - 8200) / 1600);
  h += north * north * 520;
  // Eastern arm: a side valley the last gates swing through.
  const arm = Math.exp(-Math.pow((z - 6900) / 1150, 2)) *
              Math.exp(-Math.pow((x - 2300) / 1750, 2));
  h -= arm * 580;
  // Soft-cap the highest summits so the skyline stays a skyline.
  if (h > 620) h = 620 + (h - 620) * 0.34;
  // Flatten the airstrip shelf and blend its skirts into the hillside.
  const rx = Math.abs(x - RUNWAY.x) / 210;
  const rz = Math.abs(z - (RUNWAY.z0 + RUNWAY.z1) / 2) / 760;
  const r = Math.max(rx, rz);
  if (r < 1.6) {
    const t = Math.min(1, Math.max(0, (1.6 - r) / 0.9));
    const s = t * t * (3 - 2 * t);
    h = h * (1 - s) + RUNWAY.height * s;
  }
  // Flatten a town bench on the west shore.
  const tx = (x + 620) / 480, tz = (z - 3350) / 620;
  const tr = Math.sqrt(tx * tx + tz * tz);
  if (tr < 1.5) {
    const t = Math.min(1, Math.max(0, (1.5 - tr) / 0.8));
    const s = t * t * (3 - 2 * t);
    h = h * (1 - s) + 34 * s;
  }
  return h;
}

export function isWater(x, z) {
  return terrainHeight(x, z) < 1.5;
}

// The mail route: eight glowing gates threaded down the fjord and back.
export const GATES = [
  { x: 60,    z: -250,  y: 235, r: 62, label: 'Cliff Gate' },
  { x: -420,  z: 1150,  y: 205, r: 58, label: 'Herring Bend' },
  { x: 520,   z: 2450,  y: 255, r: 58, label: 'Gullwater Span' },
  { x: -350,  z: 3750,  y: 190, r: 54, label: 'Harbour Gate' },
  { x: 760,   z: 4950,  y: 300, r: 56, label: 'Lighthouse Rise' },
  { x: 1750,  z: 6050,  y: 360, r: 60, label: 'East Arm' },
  { x: 2150,  z: 7150,  y: 430, r: 62, label: 'Ember Turn' },
  { x: 700,   z: 7900,  y: 420, r: 66, label: 'Dawn Crown' },
];

// Fishing town on the west bench: deterministic house plots.
export const HOUSES = [];
{
  let seed = 1234567;
  const rnd = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) | 0;
    return ((seed >>> 0) / 4294967296);
  };
  const palette = ['#c8553d', '#e8dcc3', '#588157', '#3d5a80', '#e0a458', '#f2e8cf', '#9d4edd'];
  for (let i = 0; i < 64; i++) {
    const x = -620 + (rnd() - 0.5) * 560;
    const z = 3350 + (rnd() - 0.5) * 780;
    HOUSES.push({
      x, z,
      w: 26 + rnd() * 26, d: 24 + rnd() * 24, h: 15 + rnd() * 20,
      rot: (rnd() - 0.5) * 0.7,
      wall: palette[(rnd() * palette.length) | 0],
      roof: rnd() < 0.6 ? '#5b3a29' : '#334155',
    });
  }
  // A small harbour pier reaching into the water.
  for (let i = 0; i < 7; i++) {
    HOUSES.push({
      x: -300 + i * 34, z: 3180, w: 30, d: 14, h: 6,
      rot: 0, wall: '#8a6d4b', roof: '#6b543a', pier: true,
    });
  }
}

export const LIGHTHOUSE = { x: 1080, z: 5120 };

// Pine forest: scattered cones on slopes below the snow line.
export const TREES = [];
{
  let seed = 987654;
  const rnd = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) | 0;
    return ((seed >>> 0) / 4294967296);
  };
  let guard = 0;
  while (TREES.length < 520 && guard++ < 9000) {
    const x = WORLD.minX + rnd() * (WORLD.maxX - WORLD.minX);
    const z = WORLD.minZ + rnd() * (WORLD.maxZ - WORLD.minZ);
    const h = terrainHeight(x, z);
    if (h < 14 || h > 430) continue;
    if (Math.abs(x) < 320 && z > -2400 && z < -300) continue; // keep strip clear
    if (Math.hypot(x + 620, z - 3350) < 540) continue;        // keep town clear
    TREES.push({ x, z, h, s: 0.75 + rnd() * 0.9, tone: rnd() });
  }
}

// Dawn clouds drifting over the channel.
export const CLOUDS = [];
{
  let seed = 24680;
  const rnd = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) | 0;
    return ((seed >>> 0) / 4294967296);
  };
  for (let i = 0; i < 46; i++) {
    CLOUDS.push({
      x: -3600 + rnd() * 8200,
      z: -1800 + rnd() * 11200,
      y: 760 + rnd() * 420,
      s: 200 + rnd() * 340,
      drift: 2 + rnd() * 4,
    });
  }
}

// Colour ramp for a terrain triangle at height h with slope s. Stops are
// interpolated so the mountainside shades continuously instead of
// stepping into contour terraces; steep faces blend toward bare rock.
const RAMP = [
  [2, [176, 158, 118]],     // shingle shore
  [26, [92, 132, 74]],      // meadow
  [150, [62, 104, 66]],     // pine slopes
  [330, [94, 116, 82]],     // alpine scrub
  [500, [150, 152, 156]],   // high scree
  [660, [214, 222, 232]],   // snowfields
  [820, [240, 244, 250]],   // snow cap
];
export function terrainColour(h, slope) {
  if (h < 1.5) return [44, 108, 142];             // fjord water (drawn glossy)
  let col = RAMP[RAMP.length - 1][1];
  for (let i = 1; i < RAMP.length; i++) {
    if (h <= RAMP[i][0]) {
      const [h0, c0] = RAMP[i - 1];
      const [h1, c1] = RAMP[i];
      const t = Math.max(0, Math.min(1, (h - h0) / (h1 - h0)));
      col = c0.map((v, k) => v + (c1[k] - v) * t);
      break;
    }
  }
  const rock = Math.max(0, Math.min(1, (slope - 0.42) / 0.4)) * 0.72;
  if (rock > 0 && h < 620) {
    col = col.map((v, k) => v + ([108, 100, 98][k] - v) * rock);
  }
  return col;
}
