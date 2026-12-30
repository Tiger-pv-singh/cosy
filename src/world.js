import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const worldPropLoader = new GLTFLoader();

export const WORLD_RADIUS = 380;

export const WEATHER_MODES = [
  { id: 'clear', label: '☀️ Clear' },
  { id: 'mist', label: '🌫️ Misty Fog' },
  { id: 'rain', label: '🌧️ Khareef Rain' },
];
export const POND_CENTER = new THREE.Vector2(38, -24);
export const POND_RADIUS = 22.5;
export const WATER_LEVEL = -0.45;

export const CABIN_CENTER = { x: -44, z: 46 };
export const CABIN_FLOOR_Y = 2.05;

export const BIOMES = [
  {
    id: 'valley',
    name: 'Pinewood Valley',
    subtitle: 'Your Forest Cabin, Creek & Mirror Pond',
    location: 'Northern Pine Reserve',
    speciesCount: 20,
    description:
      'Your cozy log cabin home base surrounded by pine groves, wildflower meadows, a babbling creek, and Mirror Pond.',
    spawnPos: new THREE.Vector3(-43.2, CABIN_FLOOR_Y + 1.72, 46.0),
    spawnYaw: -Math.PI * 0.5,
    carPos: new THREE.Vector3(-32, 0, 46),
    carHeading: Math.PI * 0.5,
  },
  {
    id: 'dahariz',
    name: 'Khor Al Dahariz',
    subtitle: 'Salalah Coastal Lagoon, Mangroves & Arabian Sea',
    location: 'Salalah, Dhofar, Oman',
    speciesCount: 15,
    description:
      'Real-life Khor Al Dahariz coastal sanctuary in Salalah—wide flat pale-sand beach bar, open emerald-teal lagoon with bush islands, western reed wall, and distant Dhofar mountains.',
    spawnPos: new THREE.Vector3(6, 2.35, 29),
    spawnYaw: 0.14, // Facing North across the flat sandbar & khawr toward the Dhofar mountains (Street View angle)
    carPos: new THREE.Vector3(42, 0, 6),
    carHeading: Math.PI,
  },
  {
    id: 'darbat',
    name: 'Wadi Darbat',
    subtitle: 'Emerald Khareef Valley, River Pool & Travertine Waterfall',
    location: 'Dhofar Mountains, Oman',
    speciesCount: 14,
    description:
      'Salalah’s iconic lush monsoon gorge—turquoise river pool, dramatic terraced limestone waterfall with rising mist, overhanging fig & acacia canopies, and rolling Khareef green hills.',
    spawnPos: new THREE.Vector3(0, 2.35, 34),
    spawnYaw: 0, // Facing North straight toward the emerald pool & waterfall cliff!
    carPos: new THREE.Vector3(24, 0, 26),
    carHeading: -Math.PI * 0.65,
  },
  {
    id: 'circuit',
    name: 'Redrock Ridge Loop',
    subtitle: 'Scenic Canyon Parkway, Drift Flats & Desert Oasis',
    location: 'Redrock Canyon Reserve',
    speciesCount: 12,
    description:
      'A wide, smooth 10m-wide canyon driving loop with sweeping curves, open drift flats, roadside mile posts, and a desert oasis pond for drive-by wildlife photography.',
    spawnPos: new THREE.Vector3(-42, 2.55, 22),
    spawnYaw: -Math.PI * 0.5,
    carPos: new THREE.Vector3(-44, 0, 14),
    carHeading: 0,
  },
];

let activeBiomeId = 'valley';

export function getActiveBiomeId() {
  return activeBiomeId;
}

export function setActiveBiomeId(id) {
  activeBiomeId = id === 'dahariz' || id === 'darbat' || id === 'circuit' ? id : 'valley';
}

export const VALLEY_ROAD_POINTS = [
  new THREE.Vector2(-35, 46),
  new THREE.Vector2(-21, 35),
  new THREE.Vector2(-14, 30),
  new THREE.Vector2(-14, 16),
  new THREE.Vector2(-14, 2),
  new THREE.Vector2(4, 5),
  new THREE.Vector2(20, 2),
  new THREE.Vector2(26, -18),
  new THREE.Vector2(14, -36),
  new THREE.Vector2(-10, -44),
  new THREE.Vector2(-34, -42),
];

// Grand Open-World Main Road Loop (connects Cabin Trailhead, North Lookout, East Ridge, South Outpost & West Canyon)
export const MAIN_ROAD_POINTS = [
  new THREE.Vector2(-30, 45),
  new THREE.Vector2(-30, 68),
  new THREE.Vector2(-85, 85),
  new THREE.Vector2(-185, 30),
  new THREE.Vector2(-195, -55),
  new THREE.Vector2(-115, -155),
  new THREE.Vector2(18, -195),
  new THREE.Vector2(150, -135),
  new THREE.Vector2(195, -10),
  new THREE.Vector2(185, 45),
  new THREE.Vector2(115, 160),
  new THREE.Vector2(-35, 205),
  new THREE.Vector2(-115, 145),
  new THREE.Vector2(-85, 85),
];

// Google Maps road/track loop around Khor Al Dahariz (widened open coastal loop)
export const DAHARIZ_ROAD_POINTS = [
  new THREE.Vector2(-95, -120),
  new THREE.Vector2(-75, 12),
  new THREE.Vector2(-68, 42),
  new THREE.Vector2(-24, 48),
  new THREE.Vector2(88, 36),
  new THREE.Vector2(96, -24),
  new THREE.Vector2(65, -105),
];

// Scenic Wadi Darbat valley track curving past the overlook deck, river banks & outer ridge
export const DARBAT_ROAD_POINTS = [
  new THREE.Vector2(-65, 85),
  new THREE.Vector2(-24, 46),
  new THREE.Vector2(22, 34),
  new THREE.Vector2(68, 16),
  new THREE.Vector2(76, -32),
  new THREE.Vector2(48, -68),
];

export const TIME_PRESETS = [
  {
    id: 'morning',
    label: 'Morning Mist',
    skyTop: 0x4b7fa8,
    skyHorizon: 0xd6e1e8,
    fog: 0xcfdce3,
    fogDensity: 0.0038,
    sunColor: 0xffd7a8,
    sunIntensity: 1.75,
    hemiSky: 0xb9d8f0,
    hemiGround: 0x3f5734,
    hemiIntensity: 0.72,
    sunPos: new THREE.Vector3(-70, 26, 52),
    fireflyOpacity: 0.22,
    nightFactor: 0.15,
    cloudColor: 0xfff0dc,
  },
  {
    id: 'sunny',
    label: 'Sunny Noon',
    skyTop: 0x1f5f9e,
    skyHorizon: 0xaed0e4,
    fog: 0xa9cadc,
    fogDensity: 0.0020,
    sunColor: 0xfff0d4,
    sunIntensity: 2.25,
    hemiSky: 0x8fc3eb,
    hemiGround: 0x3f5931,
    hemiIntensity: 0.72,
    sunPos: new THREE.Vector3(52, 82, 42),
    fireflyOpacity: 0.08,
    nightFactor: 0.0,
    cloudColor: 0xffffff,
  },
  {
    id: 'golden',
    label: 'Golden Hour',
    skyTop: 0x394b78,
    skyHorizon: 0xf09c5a,
    fog: 0xe69f68,
    fogDensity: 0.0028,
    sunColor: 0xff9f45,
    sunIntensity: 2.35,
    hemiSky: 0xffbc88,
    hemiGround: 0x4a3922,
    hemiIntensity: 0.65,
    sunPos: new THREE.Vector3(-82, 18, -44),
    fireflyOpacity: 0.6,
    nightFactor: 0.38,
    cloudColor: 0xffc796,
  },
  {
    id: 'dusk',
    label: 'Firefly Dusk',
    skyTop: 0x111930,
    skyHorizon: 0x38466e,
    fog: 0x2b3654,
    fogDensity: 0.0044,
    sunColor: 0x99b3ff,
    sunIntensity: 0.65,
    hemiSky: 0x4a5b8c,
    hemiGround: 0x1f2b21,
    hemiIntensity: 0.52,
    sunPos: new THREE.Vector3(44, 48, -62),
    fireflyOpacity: 1.0,
    nightFactor: 1.0,
    cloudColor: 0x5d6a8a,
  },
];

function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distToSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? THREE.MathUtils.clamp((wx * vx + wz * vz) / lenSq, 0, 1) : 0;
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

export const CIRCUIT_ROAD_POINTS = [
  new THREE.Vector2(-44, 14),
  new THREE.Vector2(-48, -28),
  new THREE.Vector2(-26, -54),
  new THREE.Vector2(18, -56),
  new THREE.Vector2(54, -34),
  new THREE.Vector2(58, 12),
  new THREE.Vector2(40, 50),
  new THREE.Vector2(-4, 56),
  new THREE.Vector2(-38, 40),
  new THREE.Vector2(-44, 14),
];

export function getMainRoadDistance(x, z) {
  if (activeBiomeId !== 'valley') return Infinity;
  let minDist = Infinity;
  for (let i = 0; i < MAIN_ROAD_POINTS.length - 1; i++) {
    const a = MAIN_ROAD_POINTS[i];
    const b = MAIN_ROAD_POINTS[i + 1];
    const d = distToSegment(x, z, a.x, a.y, b.x, b.y);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

export function getRoadDistance(x, z) {
  const pts =
    activeBiomeId === 'dahariz'
      ? DAHARIZ_ROAD_POINTS
      : activeBiomeId === 'darbat'
      ? DARBAT_ROAD_POINTS
      : activeBiomeId === 'circuit'
      ? CIRCUIT_ROAD_POINTS
      : VALLEY_ROAD_POINTS;
  let minDist = activeBiomeId === 'valley' ? getMainRoadDistance(x, z) : Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const d = distToSegment(x, z, a.x, a.y, b.x, b.y);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

export function getCreekDistance(x, z) {
  if (activeBiomeId === 'circuit') {
    return Math.abs(Math.hypot(x - 14, z + 6) - 14);
  }
  if (activeBiomeId === 'dahariz') {
    // Wadi inlet feeding from north hills into the lagoon
    return distToSegment(x, z, -10, -75, -4, -14);
  }
  if (activeBiomeId === 'darbat') {
    // Winding turquoise Wadi Darbat river flowing south from the waterfall plunge pool
    const d1 = distToSegment(x, z, 0, -34, 4, -8);
    const d2 = distToSegment(x, z, 4, -8, -8, 18);
    const d3 = distToSegment(x, z, -8, 18, -2, 68);
    return Math.min(d1, d2, d3);
  }
  const d1 = distToSegment(x, z, -65, 28, -14, 16);
  const d2 = distToSegment(x, z, -14, 16, 12, -2);
  const d3 = distToSegment(x, z, 12, -2, 34, -20);
  return Math.min(d1, d2, d3);
}

// Wadi Darbat emerald plunge pool & river basin factor (0 = deep center, 1+ = banks)
export function getDarbatPoolFactor(x, z) {
  const px = x / 23;
  const pz = (z + 10) / 22;
  const poolD = Math.hypot(px, pz);
  const riverD = getCreekDistance(x, z) / 8.2;
  return Math.min(poolD, riverD);
}

// Lagoon signed distance helper matching Google Maps Khor Al Dahariz (flat west wall, wide N-S basin, curvy south coves)
export function getDaharizLagoonFactor(x, z) {
  // Straight-ish western shoreline near x = -46, eastern curve tapering south toward Amazing Beach
  const eastEdge = 32 - Math.max(0, (z + 10) * 0.22) + Math.sin(z * 0.08) * 4.5;
  const westEdge = -45;
  const southEdge = 15 + Math.sin(x * 0.11) * 4.2 + Math.cos(x * 0.05) * 2.5;
  const northEdge = -72;

  const dx = x < westEdge ? (westEdge - x) / 10 : x > eastEdge ? (x - eastEdge) / 10 : 0;
  const dz = z > southEdge ? (z - southEdge) / 8 : z < northEdge ? (northEdge - z) / 12 : 0;
  const outside = Math.hypot(dx, dz);
  if (outside > 0) return 1.0 + outside;

  // Inside basin: smooth normalized distance from closest bank
  const edgeDist = Math.min(x - westEdge, eastEdge - x, southEdge - z, z - northEdge);
  return THREE.MathUtils.clamp(1.0 - edgeDist / 16, 0, 1);
}

export function getTerrainHeight(x, z) {
  if (activeBiomeId === 'circuit') {
    let h = 0.85 + Math.sin(x * 0.035) * Math.cos(z * 0.035) * 0.65;
    // Oasis basin near (14, -6)
    const oasisD = Math.hypot(x - 14, z + 6);
    if (oasisD < 20) {
      const ot = 1 - oasisD / 20;
      h = THREE.MathUtils.lerp(h, -1.35, Math.pow(ot, 1.3));
    }
    // Smooth, flat 11m-wide driving parkway
    const rd = getRoadDistance(x, z);
    if (rd < 9.5) {
      const rt = THREE.MathUtils.clamp(1 - (rd - 5.2) / 4.3, 0, 1);
      h = THREE.MathUtils.lerp(h, 0.88, rt * rt * (3 - 2 * rt));
    }
    // Outer Redrock canyon walls (widened open world)
    const edgeR = Math.hypot(x, z);
    if (edgeR > 165) {
      const et = Math.min(1.8, (edgeR - 165) / 52);
      h += et * et * 16 + Math.sin(x * 0.12 + z * 0.09) * 1.8 * Math.min(1, et);
    }
    return h;
  }

  if (activeBiomeId === 'darbat') {
    // Lush undulating Khareef valley floor
    let h =
      0.8 +
      Math.sin(x * 0.045) * Math.cos(z * 0.04) * 1.15 +
      Math.sin(x * 0.11 + 0.8) * Math.sin(z * 0.09) * 0.38;

    // Dramatic terraced limestone waterfall cliff framing the north end (z < -34)
    if (z < -34) {
      const t = THREE.MathUtils.clamp((-34 - z) / 14, 0, 1);
      const terrace = t * t * (3 - 2 * t) * 20.5;
      const crag = Math.sin(x * 0.14) * 1.9 + Math.cos(x * 0.29 + z * 0.18) * 0.8;
      h += terrace + crag * t;
    }

    // Lush rising Dhofar gorge walls on East and West flanks (widened)
    const wallDist = Math.abs(x) - 95;
    if (wallDist > 0) {
      const wt = Math.min(1.6, wallDist / 52);
      h += wt * wt * 14.0 + Math.sin(z * 0.08 + x * 0.05) * 2.2 * Math.min(1, wt);
    }

    // Turquoise plunge pool & winding river channel
    const pf = getDarbatPoolFactor(x, z);
    if (pf < 1.32 && z > -36) {
      const t = 1 - pf / 1.32;
      const smooth = Math.pow(t, 0.85);
      h = THREE.MathUtils.lerp(h, -1.65, smooth);
    }

    // Flatten scenic viewing area around spawn south of pool
    const dSpawn = Math.hypot(x - 0, z - 34);
    if (dSpawn < 12) {
      const st = 1 - dSpawn / 12;
      h = THREE.MathUtils.lerp(h, 0.9, st * st * 0.85);
    }

    return h;
  }

  if (activeBiomeId === 'dahariz') {
    // Very flat, wide open Salalah coastal sandbar & basin + distant Dhofar mountains on far North (-Z)
    let h = 0.55 + Math.sin(x * 0.03) * Math.cos(z * 0.03) * 0.12;

    // Distant hazy Dhofar Mountain Ridge along far northern horizon (z < -78)
    if (z < -78) {
      const t = (-78 - z) / 55;
      h += t * t * 18.0 + Math.sin(x * 0.06) * 2.4 * t + Math.cos(x * 0.13) * 1.1 * t;
    }

    // Khor Al Dahariz Lagoon basin (shallow sandy shoals near south coves, deeper north/west water)
    const lf = getDaharizLagoonFactor(x, z);
    if (lf < 1.25) {
      const t = 1 - lf / 1.25;
      const smooth = Math.pow(t, 0.78);
      const targetDepth = lf < 0.45 ? -1.35 : -0.72;
      h = THREE.MathUtils.lerp(h, targetDepth, smooth);
    }

    // Two small green bush islands inside the lagoon matching satellite & Street View
    for (const [ix, iz, ir] of [[-18, -14, 3.6], [-25, -42, 3.0]]) {
      const idist = Math.hypot(x - ix, z - iz);
      if (idist < ir) {
        const it = 1 - idist / ir;
        h = THREE.MathUtils.lerp(h, 0.35, it * it);
      }
    }

    // Flat sandy beach bar (z: +18..+46) & Arabian Sea sloping south of z = 46
    if (z > 18 && z < 46) {
      h = THREE.MathUtils.lerp(h, 0.48, 0.65);
    }
    if (z >= 46) {
      const seaT = THREE.MathUtils.clamp((z - 46) / 14, 0, 1);
      h = THREE.MathUtils.lerp(0.48, -2.2, seaT * seaT * (3 - 2 * seaT));
    }

    return h;
  }

  // Pinewood Valley terrain (strictly dry rolling hills outside Pond & Creek)
  let h =
    1.65 +
    Math.sin(x * 0.032) * Math.cos(z * 0.032) * 1.45 +
    Math.sin(x * 0.08 + 1.1) * Math.sin(z * 0.075) * 0.45 +
    Math.cos(x * 0.21 + z * 0.17) * 0.10;
  h = Math.max(h, WATER_LEVEL + 0.75);

  const distOverlook = Math.hypot(x - -36, z - -44);
  if (distOverlook < 26) {
    const t = 1 - distOverlook / 26;
    h += t * t * (3 - 2 * t) * 5.2;
  }

  const distCenter = Math.hypot(x, z);
  if (distCenter > 255) {
    const rim = Math.min(1.65, (distCenter - 255) / 115);
    const ang = Math.atan2(z, x);
    const ridgeNoise = 0.72 + 0.28 * (Math.sin(ang * 7.0 + 0.6) * 0.55 + Math.cos(ang * 13.0 - 0.9) * 0.45);
    h += rim * rim * 14.0 * ridgeNoise;
  }

  // Smooth grading along the Main Road loop for comfortable high-speed driving
  const mainRd = getMainRoadDistance(x, z);
  if (mainRd < 7.2) {
    const mt = THREE.MathUtils.clamp(1 - (mainRd - 4.2) / 3.0, 0, 1);
    h = THREE.MathUtils.lerp(h, 1.65, mt * mt * (3 - 2 * mt));
  }

  // Level dry pads around Cabin and the 4 Open-World Landmarks
  for (const [lx, lz, lr] of [
    [-39, 46, 20],
    [28, -208, 18],
    [202, 52, 18],
    [-42, 218, 22],
    [-195, -55, 16],
  ]) {
    const ld = Math.hypot(x - lx, z - lz);
    if (ld < lr) {
      const t = 1 - ld / lr;
      const smooth = t * t * (3 - 2 * t);
      h = THREE.MathUtils.lerp(h, 1.65, smooth);
    }
  }

  const distPond = Math.hypot(x - POND_CENTER.x, z - POND_CENTER.y);
  if (distPond < POND_RADIUS + 7.5) {
    const t = Math.max(0, 1 - distPond / (POND_RADIUS + 7.5));
    const bank = Math.pow(t, 0.36);
    h = THREE.MathUtils.lerp(h, -2.05, bank);
  }

  // Second Scenic Backwoods Lake (110, 92) inside the East-South Highway Loop
  const distLake = Math.hypot(x - 110, z - 92);
  if (distLake < 40) {
    const t = Math.max(0, 1 - distLake / 40);
    const bank = Math.pow(t, 0.38);
    h = THREE.MathUtils.lerp(h, -2.15, bank);
  }

  const creekDist = getCreekDistance(x, z);
  if (creekDist < 10.2) {
    const t = 1 - creekDist / 10.2;
    const bank = Math.pow(t, 0.42);
    h = THREE.MathUtils.lerp(h, -1.85, bank);
  }

  const distBridge = Math.hypot(x - -14, z - 16);
  if (distBridge < 12.0 && getRoadDistance(x, z) < 4.5 && Math.abs(z - 16) > 6.2) {
    h = Math.max(h, 0.28);
  }

  return h;
}

export function getWalkableHeight(x, z) {
  const ground = getTerrainHeight(x, z);

  if (activeBiomeId === 'circuit') {
    return ground;
  }
  if (activeBiomeId === 'dahariz') {
    return ground;
  }
  if (activeBiomeId === 'darbat') {
    // Timber viewing deck overlooking the emerald waterfall pool
    if (x >= -6.5 && x <= 6.5 && z >= 18.0 && z <= 24.5) {
      return Math.max(ground, 1.35);
    }
    return ground;
  }

  if (x >= -47.8 && x <= -37.2 && z >= 42.2 && z <= 49.8) {
    return Math.max(ground, CABIN_FLOOR_Y);
  }
  if (x > -37.2 && x <= -35.6 && z >= 44.2 && z <= 47.8) {
    const t = 1 - (x - -37.2) / 1.6;
    return Math.max(ground, THREE.MathUtils.lerp(ground, CABIN_FLOOR_Y, t));
  }
  if (x >= -17.9 && x <= -10.1) {
    if (z >= 4.8 && z <= 27.2) {
      return Math.max(ground, 0.56);
    }
    if (z >= 2.6 && z < 4.8) {
      const t = (z - 2.6) / 2.2;
      return Math.max(ground, THREE.MathUtils.lerp(ground, 0.56, t));
    }
    if (z > 27.2 && z <= 29.4) {
      const t = 1 - (z - 27.2) / 2.2;
      return Math.max(ground, THREE.MathUtils.lerp(ground, 0.56, t));
    }
  }
  if (x >= 13.5 && x <= 18.8 && z >= -23.5 && z <= -19.2) {
    return Math.max(ground, WATER_LEVEL + 0.36);
  }
  if (Math.abs(x - 28) <= 2.3 && Math.abs(z + 208) <= 2.3) {
    return ground + 6.45;
  }
  return ground;
}

export function isDeepWater(x, z) {
  if (activeBiomeId === 'circuit') {
    return getTerrainHeight(x, z) < WATER_LEVEL - 0.18;
  }
  if (activeBiomeId === 'dahariz') {
    return getTerrainHeight(x, z) < WATER_LEVEL - 0.16;
  }
  if (activeBiomeId === 'darbat') {
    if (x >= -6.5 && x <= 6.5 && z >= 18.0 && z <= 24.5) return false;
    return getTerrainHeight(x, z) < WATER_LEVEL - 0.16;
  }
  if (x >= -17.2 && x <= -10.8 && z >= 11.2 && z <= 20.8) return false;
  if (x >= 21.5 && x <= 26.8 && z >= -23.5 && z <= -19.2) return false;
  return getTerrainHeight(x, z) < WATER_LEVEL - 0.15;
}

export function getSurfaceType(x, z) {
  if (activeBiomeId === 'circuit') {
    if (getRoadDistance(x, z) < 5.4) return 'dirt';
    if (Math.hypot(x - 14, z + 6) < 22) return 'grass';
    return 'sand';
  }
  if (activeBiomeId === 'dahariz') {
    if (x >= -24.5 && x <= -17.5 && z >= -26.0 && z <= -14.0) return 'wood';
    if (z > 16 || getTerrainHeight(x, z) < WATER_LEVEL + 0.35) return 'sand';
    if (getRoadDistance(x, z) < 3.4) return 'dirt';
    return 'grass';
  }
  if (activeBiomeId === 'darbat') {
    if (x >= -6.5 && x <= 6.5 && z >= 18.0 && z <= 24.5) return 'wood';
    if (getTerrainHeight(x, z) < WATER_LEVEL + 0.35) return 'sand';
    if (getRoadDistance(x, z) < 3.4) return 'dirt';
    return 'grass';
  }
  if (x >= -47.8 && x <= -35.6 && z >= 42.2 && z <= 49.8) return 'wood';
  if (x >= -17.2 && x <= -10.8 && z >= 11.2 && z <= 20.8) return 'wood';
  if (x >= 21.5 && x <= 26.8 && z >= -23.5 && z <= -19.2) return 'wood';
  if (getRoadDistance(x, z) < 3.4) return 'dirt';
  if (getTerrainHeight(x, z) < WATER_LEVEL + 0.35) return 'sand';
  return 'grass';
}

function makeSkyNoiseTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = Math.floor(Math.random() * 255);
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createSkyDome() {
  const skyUniforms = {
    topColor: { value: new THREE.Color(0x1f5f9e) },
    bottomColor: { value: new THREE.Color(0xaed0e4) },
    sunDir: { value: new THREE.Vector3(0.4, 0.5, 0.4).normalize() },
    sunColor: { value: new THREE.Color(0xfff0d4) },
    cloudColor: { value: new THREE.Color(0xffffff) },
    warmAmt: { value: 0.35 },
    uTime: { value: 0 },
    uNoiseTex: { value: makeSkyNoiseTexture() },
  };
  const skyGeo = new THREE.SphereGeometry(680, 24, 14);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    depthFunc: THREE.LessEqualDepth,
    fog: false,
    vertexShader: `
      varying vec3 vLocalDir;
      void main() {
        vLocalDir = normalize(position);
        vec4 pos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = pos.xyww;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform vec3 cloudColor;
      uniform float warmAmt;
      uniform float uTime;
      uniform sampler2D uNoiseTex;
      varying vec3 vLocalDir;

      float noise(vec2 p) {
        return texture2D(uNoiseTex, p * 0.14).r;
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = p * 2.08 + vec2(0.37, 0.19);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vLocalDir);
        vec3 sDir = normalize(sunDir);
        float h = max(d.y, 0.0);
        float t = pow(h, 0.48);
        vec3 col = mix(bottomColor, topColor, t);
        float horBand = pow(1.0 - h, 5.2);
        col = mix(col, mix(bottomColor, sunColor, 0.16 + warmAmt * 0.48), horBand * 0.72);
        float sunAmt = max(dot(d, sDir), 0.0);
        col += sunColor * (pow(sunAmt, 10.0) * (0.20 + warmAmt * 0.30) + pow(sunAmt, 96.0) * 0.55);

        if (d.y > 0.015) {
          vec2 uv = d.xz / (d.y + 0.18);
          vec2 wind = vec2(uTime * 0.012, uTime * 0.005);
          float c1 = fbm(uv * 0.85 + wind);
          float c2 = noise(uv * 2.4 - wind * 0.7);
          float density = smoothstep(0.46, 0.76, c1 * 0.78 + c2 * 0.22);
          if (density > 0.01) {
            float horizonFade = smoothstep(0.015, 0.18, d.y);
            float cSun = noise((uv + sDir.xz * 0.12) * 0.85 + wind);
            float lit = clamp(0.62 + (c1 - cSun) * 1.6 + pow(sunAmt, 4.0) * 0.32, 0.28, 1.12);
            vec3 cloudShadow = mix(topColor * 0.72, bottomColor * 0.85, 0.55);
            vec3 cloudLit = mix(cloudColor, sunColor, 0.22 + warmAmt * 0.38);
            col = mix(col, mix(cloudShadow, cloudLit, lit), density * horizonFade * 0.82);
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.renderOrder = 1000;
  return { mesh, uniforms: skyUniforms };
}

function makeGroundDetailTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ecebe6';
  ctx.fillRect(0, 0, 512, 512);
  // Broad soft organic mottling
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 10 + Math.random() * 26;
    const v = 228 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgba(${v},${v + 2},${v - 4},0.16)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fine micro-grain for grounded crispness up close
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 200 + Math.floor(Math.random() * 54);
    ctx.fillStyle = `rgb(${v},${v + 3},${v - 4})`;
    ctx.fillRect(x, y, 2, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(44, 44);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFoliageDetailTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c8cfc2';
  ctx.fillRect(0, 0, 256, 256);
  // Deep interstitial canopy crevices (micro-AO)
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 4 + Math.random() * 14;
    const v = 105 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgba(${v - 8},${v},${v - 14},0.42)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crisp sunlit leaf/needle highlights
  for (let i = 0; i < 520; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const rx = 3 + Math.random() * 7;
    const ry = 1.5 + Math.random() * 3.5;
    const ang = Math.random() * Math.PI;
    const v = 195 + Math.floor(Math.random() * 58);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = `rgba(${v - 6},${v},${v - 14},0.55)`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBarkTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4c8bc';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 128;
    const v = 135 + Math.floor(Math.random() * 75);
    ctx.fillStyle = `rgba(${v},${v - 8},${v - 16},0.45)`;
    ctx.fillRect(x, 0, 1 + Math.random() * 2.5, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNormalMapFromHeight(size, repeatX, repeatY, strength, heightFn) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = heightFn((x - 1 + size) % size, y);
      const hR = heightFn((x + 1) % size, y);
      const hD = heightFn(x, (y - 1 + size) % size);
      const hU = heightFn(x, (y + 1) % size);
      let nx = (hL - hR) * strength;
      let ny = (hD - hU) * strength;
      let nz = 1.0;
      const inv = 1.0 / Math.hypot(nx, ny, nz);
      nx *= inv;
      ny *= inv;
      nz *= inv;
      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function makeTerrainNormalTexture() {
  const tau = Math.PI * 2;
  return makeNormalMapFromHeight(128, 52, 52, 1.45, (x, y) => {
    const u = (x / 128) * tau;
    const v = (y / 128) * tau;
    return (
      Math.sin(u * 3 + Math.cos(v * 2)) * 0.45 +
      Math.cos(v * 4 - Math.sin(u * 3)) * 0.35 +
      Math.sin((u + v) * 7) * 0.2
    );
  });
}

function makeBarkNormalTexture() {
  const tau = Math.PI * 2;
  return makeNormalMapFromHeight(128, 2, 2, 2.2, (x, y) => {
    const u = (x / 128) * tau;
    const v = (y / 128) * tau;
    return Math.sin(u * 9 + Math.sin(v * 2) * 0.6) * 0.65 + Math.cos(u * 17 + v * 3) * 0.35;
  });
}

function makeWaterNormalTexture() {
  const tau = Math.PI * 2;
  return makeNormalMapFromHeight(128, 24, 24, 1.15, (x, y) => {
    const u = (x / 128) * tau;
    const v = (y / 128) * tau;
    return (
      Math.sin(u * 2 + v * 1) * 0.45 +
      Math.cos(u * 3 - v * 2) * 0.32 +
      Math.sin(u * 5 + v * 4) * 0.23
    );
  });
}

function makeAlphaCutLeafTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  // Central stem
  ctx.strokeStyle = '#5c7c32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 124);
  ctx.quadraticCurveTo(66, 64, 64, 8);
  ctx.stroke();
  // Pinnate fern / foliage leaflets with crisp alpha edges
  for (let i = 0; i < 9; i++) {
    const y = 110 - i * 11.5;
    const span = 44 * (1 - i * 0.085);
    const h = 7.5 * (1 - i * 0.06);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(64, y);
      ctx.rotate(side * -0.28);
      ctx.fillStyle = i % 2 === 0 ? '#74a846' : '#5f943a';
      ctx.beginPath();
      ctx.ellipse(side * span * 0.52, 0, span * 0.52, h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAlphaCutGrassTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 64, 128);
  const blades = [
    { x: 16, tipX: 6, h: 106, w: 5, col: '#699b42' },
    { x: 26, tipX: 22, h: 120, w: 5.5, col: '#7db04c' },
    { x: 38, tipX: 43, h: 114, w: 5.5, col: '#72a547' },
    { x: 48, tipX: 59, h: 98, w: 4.5, col: '#5c8d3a' },
  ];
  for (const b of blades) {
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.moveTo(b.x - b.w * 0.5, 128);
    ctx.quadraticCurveTo(b.x, 128 - b.h * 0.55, b.tipX, 128 - b.h);
    ctx.quadraticCurveTo(b.x + b.w * 0.3, 128 - b.h * 0.55, b.x + b.w * 0.5, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWorld(scene, biomeId = 'valley') {
  setActiveBiomeId(biomeId);
  const rand = mulberry32(biomeId === 'dahariz' ? 31415 : biomeId === 'darbat' ? 77412 : biomeId === 'circuit' ? 55109 : 9124);
  const worldRoot = new THREE.Group();
  scene.add(worldRoot);

  const colliders = [];
  const wallBoxes = [];
  const perches = [];
  const interactables = [];
  const nightLights = [];
  const lilyPadPositions = [];
  const logSpots = [];
  const wadingSpots = [];
  const shoreSpots = [];
  const waveMeshes = [];

  // Sky Dome & Sun Disc
  const sky = createSkyDome();
  worldRoot.add(sky.mesh);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(14, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff5d6, fog: false })
  );
  worldRoot.add(sunDisc);

  // Soft additive solar halo sprite (painterly glow around the sun)
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hctx = haloCanvas.getContext('2d');
  const hg = hctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  hg.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
  hg.addColorStop(0.35, 'rgba(255, 214, 140, 0.35)');
  hg.addColorStop(1, 'rgba(255, 200, 120, 0)');
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 128, 128);
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(haloCanvas),
      color: 0xffe8b0,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  sunHalo.scale.set(140, 140, 1);
  worldRoot.add(sunHalo);

  // Night Starfield (fades in gracefully at Firefly Dusk)
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(0.08 + rand() * 0.92);
    const sr = 580;
    starPos[i * 3] = sr * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = sr * Math.cos(phi);
    starPos[i * 3 + 2] = sr * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf4f6ff,
    size: 2.2,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  worldRoot.add(stars);

  // Lights (deep cinematic sky fill + crisp warm sun key)
  const hemiLight = new THREE.HemisphereLight(0x8fc3eb, 0x3f5931, 0.72);
  worldRoot.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff0d4, 2.25);
  sunLight.position.set(52, 82, 42);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(768, 768);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 200;
  const d = 42;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  worldRoot.add(sunLight);
  worldRoot.add(sunLight.target);

  // Wider, smoother open-world terrain mesh (WORLD_RADIUS=380 -> ~2.7x wider)
  const segs = 140;
  const size = WORLD_RADIUS * 2.5;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = [];

  if (biomeId === 'circuit') {
    const sandRed = new THREE.Color(0xc97b52);
    const sandGold = new THREE.Color(0xdfa072);
    const asphalt = new THREE.Color(0x3a3d42);
    const shoulder = new THREE.Color(0x9e7d61);
    const oasisGreen = new THREE.Color(0x568c3e);
    const canyonWall = new THREE.Color(0xa64f33);

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = getTerrainHeight(x, z);
      posAttr.setY(i, y);

      const rDist = getRoadDistance(x, z);
      const oasisD = Math.hypot(x - 14, z + 6);
      let c;
      if (y > 4.2) {
        c = sandRed.clone().lerp(canyonWall, THREE.MathUtils.clamp((y - 4.2) / 9, 0, 0.9));
      } else if (rDist < 4.8) {
        c = asphalt.clone();
      } else if (rDist < 6.0) {
        c = shoulder.clone();
      } else if (oasisD < 23 && y > WATER_LEVEL - 0.1) {
        c = oasisGreen.clone().lerp(sandGold, THREE.MathUtils.clamp((oasisD - 15) / 8, 0, 0.85));
      } else {
        const patch = (Math.sin(x * 0.08) * Math.cos(z * 0.07) + 1) * 0.5;
        c = sandRed.clone().lerp(sandGold, patch * 0.72);
      }
      colors.push(c.r, c.g, c.b);
    }
  } else if (biomeId === 'darbat') {
    const khareefLush = new THREE.Color(0x4f8e3d);
    const khareefBright = new THREE.Color(0x6da644);
    const limestone = new THREE.Color(0xcabaa0);
    const limestoneDark = new THREE.Color(0x9b8c74);
    const wetPebble = new THREE.Color(0x8e8670);
    const trackSoil = new THREE.Color(0xa68e6e);

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = getTerrainHeight(x, z);
      posAttr.setY(i, y);

      const rDist = getRoadDistance(x, z);
      let c;
      if (z < -34 || y > 9.5) {
        const rockMix = (Math.sin(x * 0.22 + y * 0.35) + 1) * 0.5;
        c = limestone.clone().lerp(limestoneDark, rockMix * 0.6);
        if (y > 16) c.lerp(khareefLush, 0.35);
      } else if (y < WATER_LEVEL + 0.2) {
        c = wetPebble.clone();
      } else if (rDist < 3.0) {
        c = trackSoil.clone();
      } else {
        const patch = (Math.sin(x * 0.08) * Math.cos(z * 0.09) + 1) * 0.5;
        c = khareefLush.clone().lerp(khareefBright, patch * 0.68);
      }
      colors.push(c.r, c.g, c.b);
    }
  } else if (biomeId === 'dahariz') {
    const sandGrey = new THREE.Color(0xdad3c2);
    const sandWarm = new THREE.Color(0xe3cca6);
    const wetMud = new THREE.Color(0x9a9178);
    const marshGreen = new THREE.Color(0x63943c);
    const darkTreeGround = new THREE.Color(0x477330);
    const trackSand = new THREE.Color(0xc8bfa8);
    const dhofarMountain = new THREE.Color(0xb8a894);

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = getTerrainHeight(x, z);
      posAttr.setY(i, y);

      const rDist = getRoadDistance(x, z);
      const lf = getDaharizLagoonFactor(x, z);
      let c;
      if (z < -76) {
        // Hazy northern Dhofar mountain ridge
        c = dhofarMountain.clone();
      } else if (y < WATER_LEVEL + 0.04) {
        c = wetMud.clone();
      } else if (lf >= 0.92 && lf < 1.24) {
        // Low grassy marsh edge & shallow green-sandy tongues around the lagoon
        const n = Math.sin(x * 0.14 + z * 0.12) * 0.5 + 0.5;
        c = marshGreen.clone().lerp(sandWarm, n * 0.35);
      } else if (x < -43 && z < 22) {
        // Western tree & reed belt ground
        c = darkTreeGround.clone();
      } else if (rDist < 3.2) {
        c = trackSand.clone();
      } else {
        // Wide flat pale-grey & warm-tan sandbar (Amazing Beach & Dahariz Beach)
        const patch = (Math.sin(x * 0.09) * Math.cos(z * 0.08) + 1) * 0.5;
        c = sandGrey.clone().lerp(sandWarm, patch * 0.72);
      }
      colors.push(c.r, c.g, c.b);
    }
  } else {
    const grassLush = new THREE.Color(0x558c42);
    const grassWarm = new THREE.Color(0x6e9d48);
    const dryGrassCol = new THREE.Color(0x95944f);
    const mossCol = new THREE.Color(0x3f6e38);
    const dirtCol = new THREE.Color(0x9d7c54);
    const asphaltCol = new THREE.Color(0x4a4e54);
    const shoulderCol = new THREE.Color(0x7e7462);
    const sandCol = new THREE.Color(0xcab68a);
    const cliffCol = new THREE.Color(0x6e6a60);

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = getTerrainHeight(x, z);
      posAttr.setY(i, y);

      const slope =
        Math.abs(getTerrainHeight(x + 1.4, z) - y) +
        Math.abs(getTerrainHeight(x, z + 1.4) - y);
      const mainRoadDist = getMainRoadDistance(x, z);
      const roadDist = getRoadDistance(x, z);
      const creekDist = getCreekDistance(x, z);
      let c;

      const wetMudCol = new THREE.Color(0x3a2f22);
      const dampBankCol = new THREE.Color(0x7c6849);
      const hAboveWater = y - WATER_LEVEL;

      if (hAboveWater < 0.04) {
        c = wetMudCol.clone().lerp(dampBankCol, THREE.MathUtils.clamp((hAboveWater + 0.55) / 0.59, 0, 0.45));
      } else if (hAboveWater < 0.36) {
        const tBank = (hAboveWater - 0.04) / 0.32;
        c = dampBankCol.clone().lerp(sandCol, tBank * 0.65).lerp(mossCol, tBank * 0.35);
      } else if (hAboveWater < 0.68) {
        const tEdge = (hAboveWater - 0.36) / 0.32;
        c = sandCol.clone().lerp(mossCol, 0.55).lerp(grassLush, tEdge);
      } else if (mainRoadDist < 5.2) {
        c = shoulderCol.clone().lerp(grassWarm, THREE.MathUtils.clamp((mainRoadDist - 3.2) / 2.0, 0, 0.7));
      } else if (roadDist < 3.6 && !(x > -18.5 && x < -9.5 && z > 3.5 && z < 28.5)) {
        const blend = THREE.MathUtils.clamp((roadDist - 1.7) / 1.9, 0, 1);
        c = dirtCol.clone().lerp(grassWarm, blend * 0.85);
      } else if (slope > 1.15 || y > 5.0) {
        const rockMix = THREE.MathUtils.clamp(Math.max((slope - 1.15) * 0.65, (y - 5.0) / 5.0), 0, 0.8);
        c = mossCol.clone().lerp(cliffCol, rockMix);
      } else if (creekDist < 6.5) {
        c = mossCol.clone().lerp(grassLush, (creekDist - 3.0) / 3.5);
      } else {
        const noise = (Math.sin(x * 0.06) + Math.cos(z * 0.06) + 2) * 0.25;
        const dryMix = THREE.MathUtils.clamp((Math.sin(x * 0.035 + 1.1) * Math.cos(z * 0.04) + 0.2) * 0.55, 0, 0.45);
        c = grassLush.clone().lerp(grassWarm, noise).lerp(dryGrassCol, dryMix);
      }
      colors.push(c.r, c.g, c.b);
    }
  }

  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const groundDetailTex = makeGroundDetailTexture();
  const terrainNormalTex = makeTerrainNormalTexture();
  const barkTex = makeBarkTexture();
  const barkNormalTex = makeBarkNormalTexture();
  const waterNormalTex = makeWaterNormalTexture();
  const foliageTex = makeFoliageDetailTexture();
  const alphaLeafTex = makeAlphaCutLeafTexture();
  const alphaGrassTex = makeAlphaCutGrassTexture();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: groundDetailTex,
    normalMap: terrainNormalTex,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.35,
  });
  const grassUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.5, 0.78, 0.38).normalize() },
    uSunColor: { value: new THREE.Color(0xfff5d6) },
    uSkyHorizon: { value: new THREE.Color(0xbce0f0) },
    uSkyZenith: { value: new THREE.Color(0x4b93d6) },
    uFogHeightAmt: { value: 0.34 },
  };
  terrainMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.uniforms.uSkyHorizon = grassUniforms.uSkyHorizon;
    shader.uniforms.uFogHeightAmt = grassUniforms.uFogHeightAmt;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTerrainWorldPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uTime;\nuniform vec3 uSkyHorizon;\nuniform float uFogHeightAmt;\nvarying vec3 vTerrainWorldPos;'
      )
      .replace(
        '#include <dithering_fragment>',
        `float vDist = length(cameraPosition - vTerrainWorldPos);
         // Macro meadow variation (eliminates uniform flat green carpet)
         float macro = sin(vTerrainWorldPos.x * 0.032 + 0.7) * cos(vTerrainWorldPos.z * 0.029 - 0.4)
                     + 0.5 * sin((vTerrainWorldPos.x - vTerrainWorldPos.z) * 0.068);
         gl_FragColor.rgb *= mix(0.88, 1.12, clamp(macro * 0.42 + 0.5, 0.0, 1.0));
         // Drifting world-space cloud shadows for cinematic ground depth
         float cShad = sin(vTerrainWorldPos.x * 0.018 + uTime * 0.11) * cos(vTerrainWorldPos.z * 0.016 - uTime * 0.08);
         gl_FragColor.rgb *= mix(0.76, 1.04, smoothstep(-0.35, 0.45, cShad));
         // Wet eroded bank darkening near water level
         float wetBand = 1.0 - smoothstep(${(WATER_LEVEL + 0.02).toFixed(2)}, ${(WATER_LEVEL + 0.65).toFixed(2)}, vTerrainWorldPos.y);
         gl_FragColor.rgb *= mix(1.0, 0.62, wetBand * 0.75);
         // Height-layered volumetric valley mist
         float lowFog = exp(-max(vTerrainWorldPos.y - (${WATER_LEVEL.toFixed(2)} - 0.4), 0.0) * 0.36);
         float drift = 0.85 + 0.15 * sin(vTerrainWorldPos.x * 0.045 + uTime * 0.18) * cos(vTerrainWorldPos.z * 0.042 - uTime * 0.14);
         float volFogAmt = clamp(smoothstep(18.0, 155.0, vDist) * lowFog * drift * uFogHeightAmt, 0.0, 0.56);
         gl_FragColor.rgb = mix(gl_FragColor.rgb, uSkyHorizon, volFogAmt);
         #include <dithering_fragment>`
      );
  };
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  worldRoot.add(terrain);

  // Subdivided Water Surface with Depth-Faded Eroded Shoreline, Foam & Fresnel Glint Shader
  // In Pinewood Valley, restrict water plane strictly to Mirror Pond & Creek basin so outer lowlands never flood
  const waterGeo =
    biomeId === 'valley'
      ? new THREE.PlaneGeometry(220, 185, 64, 56)
      : new THREE.PlaneGeometry(size * 0.95, size * 0.95, 48, 48);
  waterGeo.rotateX(-Math.PI / 2);
  const attachWaterDepth = (geo, offX, offZ) => {
    const p = geo.attributes.position;
    const depths = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      depths[i] = WATER_LEVEL - getTerrainHeight(p.getX(i) + offX, p.getZ(i) + offZ);
    }
    geo.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1));
    const idx = geo.getIndex();
    if (idx) {
      const kept = [];
      const arr = idx.array;
      for (let i = 0; i < arr.length; i += 3) {
        const a = arr[i], b = arr[i + 1], c = arr[i + 2];
        if (depths[a] >= -0.75 || depths[b] >= -0.75 || depths[c] >= -0.75) {
          kept.push(a, b, c);
        }
      }
      geo.setIndex(kept);
    }
  };
  const waterOffX = biomeId === 'valley' ? -12 : 0;
  const waterOffZ = biomeId === 'valley' ? 14 : 0;
  attachWaterDepth(waterGeo, waterOffX, waterOffZ);

  const waterMat = new THREE.MeshStandardMaterial({
    color: biomeId === 'darbat' ? 0x1a8f84 : biomeId === 'dahariz' ? 0x347472 : 0x205b66,
    normalMap: waterNormalTex,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: biomeId === 'darbat' ? 0.64 : 0.58,
    depthWrite: false,
    envMapIntensity: 0.75,
  });
  waterMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.uniforms.uSunDir = grassUniforms.uSunDir;
    shader.uniforms.uSunColor = grassUniforms.uSunColor;
    shader.uniforms.uSkyHorizon = grassUniforms.uSkyHorizon;
    shader.uniforms.uSkyZenith = grassUniforms.uSkyZenith;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uTime;\nattribute float aDepth;\nvarying float vDepth;\nvarying vec2 vWaterXZ;\nvarying vec3 vWorldPos;\nvarying vec3 vWaterNormal;'
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
         vDepth = aDepth;
         vWaterXZ = position.xz;
         float wx = position.x;
         float wz = position.z;
         float dx = cos(wx * 0.28 + uTime * 1.6) * 0.022 + cos((wx + wz) * 0.19 - uTime * 1.1) * 0.014 + cos(wx * 0.75 - wz * 0.52 + uTime * 2.3) * 0.008;
         float dz = sin(wz * 0.31 + uTime * 1.4) * 0.022 + cos((wx + wz) * 0.19 - uTime * 1.1) * 0.014 + sin(wz * 0.68 + wx * 0.44 - uTime * 2.1) * 0.008;
         objectNormal = normalize(vec3(-dx, 1.0, -dz));
         vWaterNormal = objectNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float waveAmp = smoothstep(-0.05, 0.45, aDepth);
         transformed.y += (sin(position.x * 0.28 + uTime * 1.6) * 0.028 + cos(position.z * 0.31 + uTime * 1.4) * 0.022) * waveAmp;
         vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uTime;\nuniform vec3 uSunDir;\nuniform vec3 uSunColor;\nuniform vec3 uSkyHorizon;\nuniform vec3 uSkyZenith;\nvarying float vDepth;\nvarying vec2 vWaterXZ;\nvarying vec3 vWorldPos;\nvarying vec3 vWaterNormal;'
      )
      .replace(
        '#include <dithering_fragment>',
        `float shoreFade = smoothstep(0.01, 0.46, vDepth);
         float depthFactor = smoothstep(0.05, 1.45, vDepth);
         float shallowMix = 1.0 - smoothstep(0.0, 0.95, vDepth);
         vec3 siltWater = vec3(0.28, 0.45, 0.39);
         vec3 Nw = normalize(vWaterNormal);
         vec3 Vw = normalize(cameraPosition - vWorldPos);
         float NdotV = clamp(dot(Nw, Vw), 0.0, 1.0);
         float fresnel = 0.03 + 0.58 * pow(1.0 - NdotV, 4.4);
         vec3 R = reflect(-Vw, Nw);
         R.y = max(R.y, 0.001);
         vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(R.y, 0.0, 1.0), 0.55));
         vec2 cloudUV = R.xz / (R.y + 0.18) * 0.42 + vec2(uTime * 0.015, uTime * 0.008);
         float cloudPat = sin(cloudUV.x * 2.1) * cos(cloudUV.y * 1.9);
         float cloudMask = smoothstep(0.28, 0.78, cloudPat * 0.5 + 0.5) * smoothstep(0.04, 0.25, R.y);
         skyRefl = mix(skyRefl, mix(uSkyHorizon, vec3(1.0, 0.99, 0.96), 0.72), cloudMask * 0.34);
         float treeWave = 0.075 + 0.03 * sin(R.x * 9.0 + vWorldPos.x * 0.12) * cos(R.z * 9.0 - vWorldPos.z * 0.11);
         float treeMask = (1.0 - smoothstep(treeWave * 0.65, treeWave + 0.045, R.y)) * smoothstep(0.02, 0.3, vDepth);
         vec3 treeReflCol = mix(vec3(0.08, 0.15, 0.11), uSkyHorizon * 0.42, 0.35);
         vec3 envRefl = mix(skyRefl, treeReflCol, treeMask * 0.55);
         float sunDot = clamp(dot(R, normalize(uSunDir)), 0.0, 1.0);
         float sunGlint = pow(sunDot, 128.0) * 1.25 + pow(sunDot, 24.0) * 0.20;
         float foamBand = smoothstep(0.24, 0.04, vDepth) * smoothstep(0.0, 0.06, vDepth);
         float foamWave = 0.45 + 0.55 * sin(vWaterXZ.x * 1.2 + vWaterXZ.y * 1.1 - uTime * 2.2);
         vec3 baseCol = mix(gl_FragColor.rgb, siltWater, shallowMix * 0.68);
         vec3 reflectedWater = mix(baseCol, envRefl, fresnel * 0.72);
         vec3 foamCol = vec3(0.90, 0.94, 0.92);
         gl_FragColor.rgb = mix(reflectedWater, foamCol, foamBand * foamWave * 0.36) + uSunColor * sunGlint * shoreFade;
         gl_FragColor.a = clamp((0.26 + depthFactor * 0.52 + fresnel * 0.28) * shoreFade, 0.0, 0.88);
         #include <dithering_fragment>`
      );
  };
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(waterOffX, WATER_LEVEL, waterOffZ);
  worldRoot.add(water);

  let valleyLakeWater = null;
  if (biomeId === 'valley') {
    const lakeWaterGeo = new THREE.PlaneGeometry(92, 92, 24, 24);
    lakeWaterGeo.rotateX(-Math.PI / 2);
    attachWaterDepth(lakeWaterGeo, 110, 92);
    valleyLakeWater = new THREE.Mesh(lakeWaterGeo, waterMat);
    valleyLakeWater.position.set(110, WATER_LEVEL, 92);
    worldRoot.add(valleyLakeWater);
  }

  // Volumetric Canopy Sunbeams (soft additive light shafts filtering down through trees)
  const beamGroup = new THREE.Group();
  const beamMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: grassUniforms.uSunColor,
      uOpacity: { value: 0.045 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float edgeFade = pow(abs(dot(normalize(vN), normalize(vV))), 1.8);
        float vertFade = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
        gl_FragColor = vec4(uColor, edgeFade * vertFade * uOpacity);
      }
    `,
  });
  const beamGeo = new THREE.CylinderGeometry(0.9, 3.2, 34, 10, 1, true);
  const beamOffsets = [
    [-16, 15, -14],
    [18, 16, -12],
    [0, 17, 18],
  ];
  for (const [bx, by, bz] of beamOffsets) {
    const bm = new THREE.Mesh(beamGeo, beamMat);
    bm.position.set(bx, by, bz);
    beamGroup.add(bm);
  }
  worldRoot.add(beamGroup);

  // Sunlit Floating Dust / Pollen Particles
  const dustCount = 160;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 48;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 7.5;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 48;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xfff3c4,
    size: 0.08,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  dustMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float dp = float(gl_VertexID);
         transformed.x += sin(uTime * 0.4 + dp) * 0.55;
         transformed.y += cos(uTime * 0.55 + dp * 1.7) * 0.35;`
      );
  };
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.layers.set(1);
  worldRoot.add(dustPoints);
  let cabinLight = null;
  let laptopLidPivot = null;
  let laptopScreenMat = null;
  let turtleRockPos = new THREE.Vector3();
  let hawkRockPos = new THREE.Vector3();

  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x452d1d, map: barkTex, normalMap: barkNormalTex, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.88 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x8f623d, map: barkTex, normalMap: barkNormalTex, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.72 });
  const rockMat = new THREE.MeshStandardMaterial({
    color: biomeId === 'darbat' ? 0xbcae95 : biomeId === 'dahariz' ? 0xb5a488 : 0x7c7970,
    bumpMap: groundDetailTex,
    bumpScale: 0.24,
    roughness: 0.9,
  });

  function makeSmoothRock(radius) {
    const geo = new THREE.IcosahedronGeometry(radius, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n = 1 + 0.14 * Math.sin(vx * 3.1 + vy * 2.3) * Math.cos(vz * 2.7);
      pos.setXYZ(i, vx * n, vy * n, vz * n);
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, rockMat);
  }

  const waterfallSheets = [];
  let waterfallMist = null;

  if (biomeId === 'circuit') {
    // ==========================================================
    // BIOME 4: REDROCK RIDGE LOOP (SCENIC DRIVING CIRCUIT + OASIS)
    // ==========================================================
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf4c542 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.86 });
    const reflectorMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });

    // Instanced Redrock Circuit Road Dashes, Mileposts & Reflectors (3 draw calls total)
    const dashGeo = new THREE.BoxGeometry(0.24, 0.03, 2.4);
    const milePostGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.15, 6);
    const mileRefGeo = new THREE.BoxGeometry(0.14, 0.16, 0.14);
    const dashMats = [];
    const postMats = [];
    const refMats = [];
    const dDummy = new THREE.Object3D();
    for (let i = 0; i < CIRCUIT_ROAD_POINTS.length - 1; i++) {
      const a = CIRCUIT_ROAD_POINTS[i];
      const b = CIRCUIT_ROAD_POINTS[i + 1];
      const dx = b.x - a.x;
      const dz = b.y - a.y;
      const segLen = Math.hypot(dx, dz);
      const yaw = Math.atan2(dx, dz);
      const steps = Math.max(2, Math.floor(segLen / 5.5));
      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps;
        const px = a.x + dx * t;
        const pz = a.y + dz * t;
        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        const y0 = getTerrainHeight(px - sinY, pz - cosY);
        const y1 = getTerrainHeight(px + sinY, pz + cosY);
        const pitch = -Math.atan2(y1 - y0, 2.0);
        dDummy.position.set(px, getTerrainHeight(px, pz) + 0.09, pz);
        dDummy.rotation.order = 'YXZ';
        dDummy.rotation.set(pitch, yaw, 0);
        dDummy.scale.set(1, 1, 1);
        dDummy.updateMatrix();
        dashMats.push(dDummy.matrix.clone());
      }
      const nx = -dz / segLen;
      const nz = dx / segLen;
      const mx = (a.x + b.x) * 0.5 + nx * 6.2;
      const mz = (a.y + b.y) * 0.5 + nz * 6.2;
      const my = getTerrainHeight(mx, mz);
      dDummy.position.set(mx, my + 0.55, mz);
      dDummy.rotation.set(0, 0, 0);
      dDummy.updateMatrix();
      postMats.push(dDummy.matrix.clone());
      dDummy.position.set(mx, my + 1.0, mz);
      dDummy.updateMatrix();
      refMats.push(dDummy.matrix.clone());
    }
    if (dashMats.length) {
      const dashInst = new THREE.InstancedMesh(dashGeo, stripeMat, dashMats.length);
      dashMats.forEach((m, idx) => dashInst.setMatrixAt(idx, m));
      dashInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(dashInst);
    }
    if (postMats.length) {
      const postInst = new THREE.InstancedMesh(milePostGeo, postMat, postMats.length);
      postMats.forEach((m, idx) => postInst.setMatrixAt(idx, m));
      postInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(postInst);
      const refInst = new THREE.InstancedMesh(mileRefGeo, reflectorMat, refMats.length);
      refMats.forEach((m, idx) => refInst.setMatrixAt(idx, m));
      refInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(refInst);
    }

    const oasisBarkMat = new THREE.MeshStandardMaterial({ color: 0x7a5534, roughness: 0.9 });
    const oasisLeafMat = new THREE.MeshStandardMaterial({ color: 0x4b8736, roughness: 0.8 });
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      const px = 14 + Math.cos(ang) * 18.5;
      const pz = -6 + Math.sin(ang) * 18.5;
      if (getRoadDistance(px, pz) < 7.5) continue;
      const py = getTerrainHeight(px, pz);
      const palm = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 5.2, 7), oasisBarkMat);
      trunk.position.y = 2.6;
      trunk.castShadow = true;
      palm.add(trunk);
      for (let f = 0; f < 5; f++) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.3), oasisLeafMat);
        frond.position.set(Math.sin((f / 5) * Math.PI * 2) * 0.9, 5.1, Math.cos((f / 5) * Math.PI * 2) * 0.9);
        frond.rotation.y = (f / 5) * Math.PI * 2;
        frond.rotation.x = 0.28;
        palm.add(frond);
      }
      palm.position.set(px, py, pz);
      worldRoot.add(palm);
      colliders.push({ x: px, z: pz, r: 0.45 });
      wadingSpots.push(new THREE.Vector3(14 + Math.cos(ang) * 11, WATER_LEVEL - 0.22, -6 + Math.sin(ang) * 11));
      shoreSpots.push(new THREE.Vector3(14 + Math.cos(ang) * 15, py, -6 + Math.sin(ang) * 15));
    }

    for (let i = 0; i < 36; i++) {
      const rx = (rand() - 0.5) * 150;
      const rz = (rand() - 0.5) * 150;
      if (getRoadDistance(rx, rz) < 10.5 || Math.hypot(rx - 14, rz + 6) < 22) continue;
      const rad = 1.1 + rand() * 1.9;
      const rock = makeSmoothRock(rad);
      rock.scale.set(1.2, 0.85 + rand() * 0.9, 1.1);
      rock.position.set(rx, getTerrainHeight(rx, rz) + rad * 0.35, rz);
      rock.castShadow = true;
      rock.receiveShadow = true;
      worldRoot.add(rock);
      colliders.push({ x: rx, z: rz, r: rad * 0.95 });
    }
    hawkRockPos.set(-68, 6.5, -58);
    turtleRockPos.set(14, WATER_LEVEL + 0.14, -6);
  } else if (biomeId === 'darbat') {
    const cascadeMat = new THREE.MeshStandardMaterial({
      color: 0xdff8fb,
      emissive: 0x43b5bd,
      emissiveIntensity: 0.24,
      roughness: 0.14,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
    });
    const cliffMat = new THREE.MeshStandardMaterial({
      color: 0xc2b296,
      bumpMap: groundDetailTex,
      bumpScale: 0.35,
      roughness: 0.94,
    });

    for (const [lx, ly, lz, sx, sy, sz] of [
      [-8, 9.5, -35.5, 16, 18, 7],
      [9, 9.8, -35.8, 17, 19, 7],
      [0, 12.0, -37.2, 24, 15, 6],
      [-18, 6.2, -33.2, 11, 13, 8],
      [19, 6.6, -33.0, 12, 14, 8],
    ]) {
      const rock = makeSmoothRock(1);
      rock.material = cliffMat;
      rock.scale.set(sx * 0.55, sy * 0.55, sz * 0.55);
      rock.position.set(lx, ly, lz);
      rock.castShadow = true;
      rock.receiveShadow = true;
      worldRoot.add(rock);
    }

    for (const [wx, wWidth, wHeight, phase] of [
      [-6.5, 5.2, 18.5, 0.0],
      [0.0, 6.8, 19.2, 1.4],
      [6.2, 4.8, 18.0, 2.7],
    ]) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(wWidth, wHeight, 8, 14), cascadeMat.clone());
      sheet.position.set(wx, wHeight * 0.5 - 0.6, -32.2 + Math.abs(wx) * 0.08);
      sheet.rotation.x = 0.08;
      worldRoot.add(sheet);
      waterfallSheets.push({ mesh: sheet, phase, baseY: sheet.position.y });
    }

    const foam = new THREE.Mesh(
      new THREE.CircleGeometry(11.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xe6fbfc, transparent: true, opacity: 0.42 })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(0, WATER_LEVEL + 0.05, -28.5);
    foam.scale.set(1.3, 0.55, 1);
    worldRoot.add(foam);

    const mistCount = 120;
    const mistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = (rand() - 0.5) * 20;
      mistPos[i * 3 + 1] = WATER_LEVEL + rand() * 7.5;
      mistPos[i * 3 + 2] = -32.5 + rand() * 8.5;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 64;
    mistCanvas.height = 64;
    const mctx = mistCanvas.getContext('2d');
    const mg = mctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    mg.addColorStop(0, 'rgba(245, 253, 255, 0.8)');
    mg.addColorStop(0.5, 'rgba(225, 248, 252, 0.35)');
    mg.addColorStop(1, 'rgba(225, 248, 252, 0)');
    mctx.fillStyle = mg;
    mctx.fillRect(0, 0, 64, 64);
    const mistTex = new THREE.CanvasTexture(mistCanvas);
    waterfallMist = new THREE.Points(
      mistGeo,
      new THREE.PointsMaterial({ color: 0xf0fcff, map: mistTex, size: 3.4, transparent: true, opacity: 0.42, depthWrite: false })
    );
    worldRoot.add(waterfallMist);

    const deckY = 1.35;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.26, 6.5), floorMat);
    deck.position.set(0, deckY - 0.13, 21.25);
    deck.receiveShadow = true;
    deck.castShadow = true;
    worldRoot.add(deck);
    for (const sx of [-6.0, -2.0, 2.0, 6.0]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 8), darkWoodMat);
      post.position.set(sx, deckY - 1.75, 18.2);
      worldRoot.add(post);
      const backPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 8), darkWoodMat);
      backPost.position.set(sx, deckY - 1.75, 24.2);
      worldRoot.add(backPost);
      const railPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), darkWoodMat);
      railPost.position.set(sx, deckY + 0.52, 18.1);
      worldRoot.add(railPost);
      perches.push({ pos: new THREE.Vector3(sx, deckY + 1.12, 18.1), type: 'rail' });
    }
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.12, 0.18), darkWoodMat);
    railBar.position.set(0, deckY + 1.0, 18.1);
    worldRoot.add(railBar);

    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x357034, roughness: 0.88 });
    const canopyAltMat = new THREE.MeshStandardMaterial({ color: 0x4c8a3a, roughness: 0.86 });
    const darbatTrunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 1.0, 8);
    const darbatCrownGeo = new THREE.SphereGeometry(1.0, 12, 9);
    const dTrunkMats = [];
    const dCrownAMats = [];
    const dCrownBMats = [];
    const dTreeDummy = new THREE.Object3D();
    for (let i = 0; i < 110; i++) {
      const side = rand() < 0.5 ? -1 : 1;
      const tx = side * (22 + rand() * 96);
      const tz = -70 + rand() * 175;
      const ty = getTerrainHeight(tx, tz);
      if (isDeepWater(tx, tz) || ty < WATER_LEVEL + 0.35 || getRoadDistance(tx, tz) < 5.0) continue;
      const th = 3.2 + rand() * 2.8;
      const cr = 2.6 + rand() * 1.4;
      dTreeDummy.position.set(tx, ty + th * 0.5, tz);
      dTreeDummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dTreeDummy.scale.set(1, th, 1);
      dTreeDummy.updateMatrix();
      dTrunkMats.push(dTreeDummy.matrix.clone());

      dTreeDummy.position.set(tx, ty + th + 0.5, tz);
      dTreeDummy.scale.set(cr * 1.35, cr * 0.62, cr * 1.25);
      dTreeDummy.updateMatrix();
      if (i % 2 === 0) dCrownAMats.push(dTreeDummy.matrix.clone());
      else dCrownBMats.push(dTreeDummy.matrix.clone());

      colliders.push({ x: tx, z: tz, r: 0.55 });
      if (i % 5 === 0) perches.push({ pos: new THREE.Vector3(tx, ty + th + 1.5, tz), type: 'tree' });
    }
    if (dTrunkMats.length) {
      const dtInst = new THREE.InstancedMesh(darbatTrunkGeo, darkWoodMat, dTrunkMats.length);
      dTrunkMats.forEach((m, idx) => dtInst.setMatrixAt(idx, m));
      dtInst.castShadow = true;
      dtInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(dtInst);
    }
    if (dCrownAMats.length) {
      const dcAInst = new THREE.InstancedMesh(darbatCrownGeo, canopyMat, dCrownAMats.length);
      dCrownAMats.forEach((m, idx) => dcAInst.setMatrixAt(idx, m));
      dcAInst.castShadow = true;
      dcAInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(dcAInst);
    }
    if (dCrownBMats.length) {
      const dcBInst = new THREE.InstancedMesh(darbatCrownGeo, canopyAltMat, dCrownBMats.length);
      dCrownBMats.forEach((m, idx) => dcBInst.setMatrixAt(idx, m));
      dcBInst.castShadow = true;
      dcBInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(dcBInst);
    }

    const reedMat = new THREE.MeshStandardMaterial({ color: 0x5c9642, roughness: 0.8 });
    for (let i = 0; i < 42; i++) {
      const bx = (rand() - 0.5) * 62;
      const bz = -28 + rand() * 64;
      if (Math.abs(bx) < 9 && bz > 16 && bz < 26) continue;
      const by = getTerrainHeight(bx, bz);
      if (by > WATER_LEVEL - 0.55 && by < WATER_LEVEL + 1.6) {
        const r = 0.65 + rand() * 1.25;
        const b = makeSmoothRock(r);
        b.scale.set(1.2, 0.55, 1.0);
        b.position.set(bx, by + r * 0.25, bz);
        b.castShadow = true;
        b.receiveShadow = true;
        worldRoot.add(b);
        if (by < WATER_LEVEL + 0.15) wadingSpots.push(new THREE.Vector3(bx, WATER_LEVEL - 0.22, bz));
      }
    }
    for (let i = 0; i < 120; i++) {
      const rx = (rand() - 0.5) * 56;
      const rz = -28 + rand() * 64;
      const ry = getTerrainHeight(rx, rz);
      if (ry > WATER_LEVEL - 0.22 && ry < WATER_LEVEL + 0.55) {
        const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 1.6 + rand() * 1.1, 5), reedMat);
        blade.position.set(rx, ry + 0.8, rz);
        blade.rotation.z = (rand() - 0.5) * 0.18;
        worldRoot.add(blade);
        if (i % 4 === 0) wadingSpots.push(new THREE.Vector3(rx, WATER_LEVEL - 0.22, rz));
        if (i % 6 === 0) shoreSpots.push(new THREE.Vector3(rx, ry, rz));
      }
    }
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const wx = Math.cos(ang) * 14;
      const wz = -10 + Math.sin(ang) * 12;
      wadingSpots.push(new THREE.Vector3(wx, WATER_LEVEL - 0.22, wz));
      shoreSpots.push(new THREE.Vector3(Math.cos(ang) * 20, Math.max(WATER_LEVEL + 0.1, getTerrainHeight(Math.cos(ang) * 20, -10 + Math.sin(ang) * 17)), -10 + Math.sin(ang) * 17));
    }
    hawkRockPos.set(16, 12.2, -33.5);
    turtleRockPos.set(-12, WATER_LEVEL + 0.12, -2);

    // Wadi Darbat Story Props: Overlook bench, warm deck lantern posts, lush Khareef fern clusters
    const dbBench = new THREE.Group();
    const dbSeat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.56), floorMat);
    dbSeat.position.y = 0.48;
    dbBench.add(dbSeat);
    const dbBack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.44, 0.1), floorMat);
    dbBack.position.set(0, 0.78, 0.24);
    dbBench.add(dbBack);
    for (const bx of [-0.9, 0.9]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.48), darkWoodMat);
      leg.position.set(bx, 0.24, 0);
      dbBench.add(leg);
    }
    dbBench.position.set(-3.2, deckY, 22.8);
    worldRoot.add(dbBench);
    worldPropLoader.load('./models/bench.glb', (gltf) => {
      gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      while (dbBench.children.length > 0) dbBench.remove(dbBench.children[0]);
      dbBench.add(gltf.scene);
    }, undefined, () => {});

    const lanternGlassMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    for (const lx of [-6.0, 6.0]) {
      const lp = new THREE.Group();
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 0.16), darkWoodMat);
      post.position.y = 0.92;
      lp.add(post);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.24), lanternGlassMat);
      lamp.position.y = 1.98;
      lp.add(lamp);
      lp.position.set(lx, deckY, 24.1);
      worldRoot.add(lp);
      worldPropLoader.load('./models/lantern.glb', (gltf) => {
        gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        while (lp.children.length > 0) lp.remove(lp.children[0]);
        lp.add(gltf.scene);
      }, undefined, () => {});
    }
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x3b7d37, roughness: 0.9 });
    for (let i = 0; i < 48; i++) {
      const bx = (rand() - 0.5) * 90;
      const bz = -28 + rand() * 76;
      if (isDeepWater(bx, bz) || getRoadDistance(bx, bz) < 4.0) continue;
      if (Math.abs(bx) < 9 && bz > 16 && bz < 26) continue;
      const by = getTerrainHeight(bx, bz);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + rand() * 0.45, 1), bushMat);
      bush.scale.set(1.25, 0.65, 1.15);
      bush.position.set(bx, by + 0.28, bz);
      bush.castShadow = true;
      bush.receiveShadow = true;
      worldRoot.add(bush);
    }
  }

  // ==========================================================
  // BIOME 2: KHOR AL DAHARIZ (MATCHING GOOGLE MAPS & STREET VIEW)
  // ==========================================================
  else if (biomeId === 'dahariz') {
    // 1. Arabian Sea Breaking Wave Crests behind the South Sandbar (z: 48..74)
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xf0fbff,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
    });
    for (let w = 0; w < 4; w++) {
      const wave = new THREE.Mesh(new THREE.PlaneGeometry(240, 2.2), foamMat);
      wave.rotation.x = -Math.PI / 2;
      wave.position.set(0, WATER_LEVEL + 0.04, 50 + w * 9);
      worldRoot.add(wave);
      waveMeshes.push({ mesh: wave, baseZ: 50 + w * 9, phase: w * 1.4 });
    }

    // 2. Continuous Western Coastal Tree & Reed Wall (x ~ -47.5, running North-South like Satellite & Street View)
    const wallFoliageMat = new THREE.MeshStandardMaterial({ color: 0x3f6b2e, roughness: 0.88 });
    const wallTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4732, roughness: 0.9 });
    for (let wz = -72; wz <= 20; wz += 3.2) {
      const wx = -47.5 + (rand() - 0.5) * 2.2;
      const wy = getTerrainHeight(wx, wz);
      const tg = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.2, 6), wallTrunkMat);
      trunk.position.y = 1.1;
      tg.add(trunk);
      for (let c = 0; c < 3; c++) {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 + rand() * 0.55, 1), wallFoliageMat);
        crown.scale.set(1.15, 0.9, 1.15);
        crown.position.set((rand() - 0.5) * 1.1, 2.2 + rand() * 0.9, (rand() - 0.5) * 1.1);
        crown.castShadow = true;
        tg.add(crown);
      }
      tg.position.set(wx, wy, wz);
      worldRoot.add(tg);
      colliders.push({ x: wx, z: wz, r: 1.1 });
      if (rand() < 0.22) perches.push({ pos: new THREE.Vector3(wx, wy + 3.2, wz), type: 'mangrove' });
    }

    // 3. Two Small Green Bush Islands inside the Open Lagoon (matching Satellite & Street View!)
    for (const [ix, iz, sc] of [[-18, -14, 1.15], [-25, -42, 0.95]]) {
      const iy = getTerrainHeight(ix, iz);
      const ig = new THREE.Group();
      for (let c = 0; c < 5; c++) {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry((0.9 + rand() * 0.4) * sc, 1), wallFoliageMat);
        bush.scale.set(1.25, 0.78, 1.15);
        bush.position.set((rand() - 0.5) * 1.6, 0.75 + rand() * 0.5, (rand() - 0.5) * 1.6);
        bush.castShadow = true;
        ig.add(bush);
      }
      ig.position.set(ix, iy, iz);
      worldRoot.add(ig);
      perches.push({ pos: new THREE.Vector3(ix, iy + 1.5, iz), type: 'mangrove' });
    }

    // 4. Dense Phragmites Reed Beds lining the Western Bank & Southern Marsh Tongues (InstancedMesh)
    const reedGeo = new THREE.ConeGeometry(0.035, 2.2, 5);
    reedGeo.translate(0, 1.1, 0);
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x678f3e, roughness: 0.85 });
    const reedMax = 1800;
    const reedMesh = new THREE.InstancedMesh(reedGeo, reedMat, reedMax);
    const rDummy = new THREE.Object3D();
    let placedReeds = 0;
    for (let i = 0; i < 8000 && placedReeds < reedMax; i++) {
      const rx = -48 + rand() * 88;
      const rz = -74 + rand() * 98;
      const lf = getDaharizLagoonFactor(rx, rz);
      const ry = getTerrainHeight(rx, rz);
      const isWestWall = rx < -39 && rx > -48;
      const isMarshRim = lf >= 0.96 && lf < 1.2 && ry > WATER_LEVEL - 0.25 && ry < 0.45;
      if (!isWestWall && !isMarshRim) continue;
      rDummy.position.set(rx, ry, rz);
      rDummy.rotation.set((rand() - 0.5) * 0.22, rand() * Math.PI * 2, (rand() - 0.5) * 0.22);
      rDummy.scale.set(1, 0.7 + rand() * 0.85, 1);
      rDummy.updateMatrix();
      reedMesh.setMatrixAt(placedReeds++, rDummy.matrix);
    }
    reedMesh.count = placedReeds;
    reedMesh.instanceMatrix.needsUpdate = true;
    worldRoot.add(reedMesh);

    // 5. Distant Salalah Low-Rise Buildings & Red-White Telecom Mast on Far NW Horizon (left side of Street View)
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0xded3be, roughness: 0.88 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0x6f8394, roughness: 0.4 });
    for (const [bx, bz, bw, bh, bd] of [
      [-76, -56, 11, 6.5, 7],
      [-64, -64, 9, 5.5, 6],
      [-86, -42, 10, 6.0, 7],
    ]) {
      const by = getTerrainHeight(bx, bz);
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bldgMat);
      bldg.position.set(bx, by + bh * 0.5, bz);
      worldRoot.add(bldg);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.8, bd + 0.1), winMat);
      strip.position.set(bx, by + bh * 0.65, bz);
      worldRoot.add(strip);
    }
    // Distant Red & White Telecom Tower
    const towerY = getTerrainHeight(-66, -72);
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18 - s * 0.02, 0.24 - s * 0.02, 3.2, 6),
        new THREE.MeshStandardMaterial({ color: s % 2 === 0 ? 0xd94336 : 0xf4f2ed, roughness: 0.6 })
      );
      seg.position.set(-66, towerY + 1.6 + s * 3.2, -72);
      worldRoot.add(seg);
    }

    // 6. Occasional low coastal stones along east track
    for (let i = 0; i < 14; i++) {
      const rx = 34 + rand() * 30;
      const rz = -35 + rand() * 55;
      if (getRoadDistance(rx, rz) < 4.5 || isDeepWater(rx, rz)) continue;
      const ry = getTerrainHeight(rx, rz);
      const s = 0.45 + rand() * 0.45;
      const rock = makeSmoothRock(s);
      rock.scale.set(1.3, 0.6, 1.0);
      rock.position.set(rx, ry + s * 0.2, rz);
      worldRoot.add(rock);
      colliders.push({ x: rx, z: rz, r: s * 0.85 });
    }

    // 7. Collect shallow wading spots across open lagoon shoals (excluding island bushes & deep center)
    for (let i = 0; i < 1400; i++) {
      const wx = -41 + rand() * 70;
      const wz = -62 + rand() * 78;
      if (Math.hypot(wx - -18, wz - -14) < 6.5 || Math.hypot(wx - -25, wz - -42) < 6.5) continue;
      const wy = getTerrainHeight(wx, wz);
      if (wy > WATER_LEVEL - 0.36 && wy < WATER_LEVEL + 0.04) {
        wadingSpots.push(new THREE.Vector3(wx, wy, wz));
      }
    }
    for (let i = 0; i < 350; i++) {
      const sx = -40 + rand() * 74;
      const sz = 14 + rand() * 24;
      const sy = getTerrainHeight(sx, sz);
      if (sy > WATER_LEVEL + 0.05 && sy < 0.72) {
        shoreSpots.push(new THREE.Vector3(sx, sy, sz));
      }
    }

    // 8. Polyfork Coastal Ranger Shade Hut at Dahariz Shore
    const bhY = getTerrainHeight(38, 12);
    const bhGrp = new THREE.Group();
    bhGrp.position.set(38, bhY, 12);
    bhGrp.rotation.y = -0.6;
    worldRoot.add(bhGrp);
    colliders.push({ x: 38, z: 12, r: 2.2 });
    worldPropLoader.load('./models/pf_beach_hut.glb', (gltf) => {
      gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      bhGrp.add(gltf.scene);
    }, undefined, () => {});
  } else {
    // ==========================================================
    // BIOME 1: PINEWOOD VALLEY (CABIN, CREEK, BRIDGE, MIRROR POND)
    // ==========================================================
    const cabinGroup = new THREE.Group();
    const logMat = new THREE.MeshStandardMaterial({ color: 0x6f482c, map: barkTex, bumpMap: barkTex, bumpScale: 0.06, roughness: 0.86 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x344437, roughness: 0.82 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6d6962, bumpMap: groundDetailTex, bumpScale: 0.15, roughness: 0.92 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd1a44a, roughness: 0.28, metalness: 0.75 });
    const windowGlassMat = new THREE.MeshStandardMaterial({
      color: 0xdcf0ff,
      roughness: 0.08,
      metalness: 0.28,
      transparent: true,
      opacity: 0.3,
    });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.5, 7.6), floorMat);
    deck.position.set(-42.5, CABIN_FLOOR_Y - 0.25, 46);
    deck.castShadow = true;
    deck.receiveShadow = true;
    cabinGroup.add(deck);

    const rugBorder = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.024, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xd6c3a3, roughness: 0.95 })
    );
    rugBorder.position.set(-43.8, CABIN_FLOOR_Y + 0.015, 46);
    cabinGroup.add(rugBorder);

    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.032, 4.0),
      new THREE.MeshStandardMaterial({ color: 0x8c3b32, roughness: 0.95 })
    );
    rug.position.set(-43.8, CABIN_FLOOR_Y + 0.02, 46);
    cabinGroup.add(rug);

    const welcomeMat = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.025, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x9c784c, roughness: 0.95 })
    );
    welcomeMat.position.set(-39.8, CABIN_FLOOR_Y + 0.015, 46);
    cabinGroup.add(welcomeMat);

    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 3.6), darkWoodMat);
      step.position.set(-36.9 + s * 0.52, CABIN_FLOOR_Y - 0.12 - s * 0.15, 46);
      step.receiveShadow = true;
      cabinGroup.add(step);
    }
    for (const rz of [42.6, 49.4]) {
      const porchRail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.1), darkWoodMat);
      porchRail.position.set(-39.0, CABIN_FLOOR_Y + 0.95, rz);
      cabinGroup.add(porchRail);
      for (let p = 0; p < 4; p++) {
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 6), darkWoodMat);
        bal.position.set(-40.1 + p * 0.72, CABIN_FLOOR_Y + 0.46, rz);
        cabinGroup.add(bal);
      }
    }
    for (const rz of [43.3, 48.7]) {
      const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.5), darkWoodMat);
      frontRail.position.set(-37.6, CABIN_FLOOR_Y + 0.95, rz);
      cabinGroup.add(frontRail);
    }

    function addLogWall(cx, cz, length, axis, height = 3.2, baseOffset = 0, layers = 8) {
      const g = new THREE.Group();
      const r = height / (layers * 2);
      for (let i = 0; i < layers; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(r, r, length, 10), logMat);
        if (axis === 'x') log.rotation.z = Math.PI / 2;
        else log.rotation.x = Math.PI / 2;
        log.position.set(cx, CABIN_FLOOR_Y + baseOffset + r + i * r * 2, cz);
        log.castShadow = true;
        log.receiveShadow = true;
        g.add(log);
      }
      cabinGroup.add(g);
    }

    addLogWall(-47.5, 46, 7.2, 'z');
    wallBoxes.push({ minX: -47.85, maxX: -47.15, minZ: 42.3, maxZ: 49.7 });
    addLogWall(-44, 42.5, 7.2, 'x');
    wallBoxes.push({ minX: -47.7, maxX: -40.3, minZ: 42.15, maxZ: 42.85 });

    addLogWall(-46.4, 49.5, 2.5, 'x');
    addLogWall(-41.6, 49.5, 2.5, 'x');
    addLogWall(-44.0, 49.5, 2.4, 'x', 1.05, 0, 3);
    addLogWall(-44.0, 49.5, 2.4, 'x', 0.9, 2.3, 3);
    wallBoxes.push({ minX: -47.7, maxX: -40.3, minZ: 49.15, maxZ: 49.85 });

    const winGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 0.04), windowGlassMat);
    winGlass.position.set(-44.0, CABIN_FLOOR_Y + 1.68, 49.5);
    cabinGroup.add(winGlass);
    const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.08, 0.42), darkWoodMat);
    winSill.position.set(-44.0, CABIN_FLOOR_Y + 1.06, 49.45);
    cabinGroup.add(winSill);
    const winMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.25, 0.08), darkWoodMat);
    winMullionV.position.set(-44.0, CABIN_FLOOR_Y + 1.68, 49.5);
    cabinGroup.add(winMullionV);
    const winMullionH = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.08), darkWoodMat);
    winMullionH.position.set(-44.0, CABIN_FLOOR_Y + 1.68, 49.5);
    cabinGroup.add(winMullionH);

    addLogWall(-40.5, 43.65, 2.4, 'z');
    wallBoxes.push({ minX: -40.85, maxX: -40.15, minZ: 42.3, maxZ: 44.8 });
    addLogWall(-40.5, 48.35, 2.4, 'z');
    wallBoxes.push({ minX: -40.85, maxX: -40.15, minZ: 47.2, maxZ: 49.7 });

    const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, 2.4), logMat);
    doorHeader.position.set(-40.5, CABIN_FLOOR_Y + 2.82, 46);
    cabinGroup.add(doorHeader);
    for (const dz of [44.85, 47.15]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.45, 0.1), darkWoodMat);
      jamb.position.set(-40.5, CABIN_FLOOR_Y + 1.22, dz);
      cabinGroup.add(jamb);
    }

    for (const pz of [42.6, 49.4]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 12), darkWoodMat);
      pillar.position.set(-37.6, CABIN_FLOOR_Y + 1.6, pz);
      pillar.castShadow = true;
      cabinGroup.add(pillar);
      colliders.push({ x: -37.6, z: pz, r: 0.3 });
    }
    for (const rx of [-46.0, -44.0, -42.0]) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 6.8), darkWoodMat);
      rafter.position.set(rx, CABIN_FLOOR_Y + 3.22, 46);
      cabinGroup.add(rafter);
    }

    const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6), darkWoodMat);
    lampCord.position.set(-44.0, CABIN_FLOOR_Y + 3.6, 46);
    cabinGroup.add(lampCord);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 14, 1, true), brassMat);
    lampShade.position.set(-44.0, CABIN_FLOOR_Y + 3.12, 46);
    cabinGroup.add(lampShade);
    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffc66b, emissiveIntensity: 1.8 })
    );
    lampBulb.position.set(-44.0, CABIN_FLOOR_Y + 3.04, 46);
    cabinGroup.add(lampBulb);

    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 4.9), roofMat);
    roofLeft.position.set(-42.5, CABIN_FLOOR_Y + 3.88, 43.8);
    roofLeft.rotation.x = -0.45;
    roofLeft.castShadow = true;
    roofLeft.receiveShadow = true;
    cabinGroup.add(roofLeft);

    const ceilingLeft = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.06, 4.75), floorMat);
    ceilingLeft.position.set(-42.5, CABIN_FLOOR_Y + 3.74, 43.85);
    ceilingLeft.rotation.x = -0.45;
    cabinGroup.add(ceilingLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 4.9), roofMat);
    roofRight.position.set(-42.5, CABIN_FLOOR_Y + 3.88, 48.2);
    roofRight.rotation.x = 0.45;
    roofRight.castShadow = true;
    roofRight.receiveShadow = true;
    cabinGroup.add(roofRight);

    const ceilingRight = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.06, 4.75), floorMat);
    ceilingRight.position.set(-42.5, CABIN_FLOOR_Y + 3.74, 48.15);
    ceilingRight.rotation.x = 0.45;
    cabinGroup.add(ceilingRight);

    const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.26, 0.26), darkWoodMat);
    ridgeBeam.position.set(-42.5, CABIN_FLOOR_Y + 4.92, 46);
    cabinGroup.add(ridgeBeam);

    const porchBeam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 7.2), darkWoodMat);
    porchBeam.position.set(-37.6, CABIN_FLOOR_Y + 3.15, 46);
    cabinGroup.add(porchBeam);

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-3.6, 0);
    gableShape.lineTo(3.6, 0);
    gableShape.lineTo(0, 1.75);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.3, bevelEnabled: false });
    gableGeo.rotateY(Math.PI / 2);
    for (const gx of [-47.65, -40.65, -37.75]) {
      const gable = new THREE.Mesh(gableGeo, logMat);
      gable.position.set(gx, CABIN_FLOOR_Y + 3.2, 46);
      gable.castShadow = true;
      cabinGroup.add(gable);
    }

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.0, 5.4, 1.3), stoneMat);
    chimney.position.set(-47.1, CABIN_FLOOR_Y + 2.7, 46);
    chimney.castShadow = true;
    cabinGroup.add(chimney);

    const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 1.9), stoneMat);
    hearthBase.position.set(-46.65, CABIN_FLOOR_Y + 0.07, 46);
    cabinGroup.add(hearthBase);
    for (const fz of [45.28, 46.72]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.25, 0.35), stoneMat);
      pillar.position.set(-46.85, CABIN_FLOOR_Y + 0.65, fz);
      cabinGroup.add(pillar);
    }
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 2.05), darkWoodMat);
    mantel.position.set(-46.8, CABIN_FLOOR_Y + 1.32, 46);
    cabinGroup.add(mantel);

    const mantelLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.26, 8), brassMat);
    mantelLantern.position.set(-46.72, CABIN_FLOOR_Y + 1.5, 45.45);
    cabinGroup.add(mantelLantern);

    for (let l = 0; l < 2; l++) {
      const fLog = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.72, 8), darkWoodMat);
      fLog.rotation.x = Math.PI / 2;
      fLog.rotation.z = l === 0 ? 0.15 : -0.18;
      fLog.position.set(-46.7, CABIN_FLOOR_Y + 0.22, 46 + (l - 0.5) * 0.18);
      cabinGroup.add(fLog);
    }
    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xff8029, emissive: 0xff5a1f, emissiveIntensity: 1.7 })
    );
    ember.position.set(-46.7, CABIN_FLOOR_Y + 0.34, 46);
    cabinGroup.add(ember);

    cabinLight = new THREE.PointLight(0xffb469, 2.6, 15);
    cabinLight.position.set(-44.0, CABIN_FLOOR_Y + 2.85, 46);
    cabinGroup.add(cabinLight);

    const porchLight = new THREE.PointLight(0xffcb80, 1.9, 14);
    porchLight.position.set(-37.6, CABIN_FLOOR_Y + 2.35, 46);
    cabinGroup.add(porchLight);
    nightLights.push(cabinLight, porchLight);

    const porchCord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 6), darkWoodMat);
    porchCord.position.set(-37.6, CABIN_FLOOR_Y + 2.9, 46);
    cabinGroup.add(porchCord);
    const porchLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.28, 8), brassMat);
    porchLantern.position.set(-37.6, CABIN_FLOOR_Y + 2.52, 46);
    cabinGroup.add(porchLantern);

    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 1.4), darkWoodMat);
    bedFrame.position.set(-45.7, CABIN_FLOOR_Y + 0.21, 43.8);
    bedFrame.castShadow = true;
    cabinGroup.add(bedFrame);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 1.42), darkWoodMat);
    headboard.position.set(-46.82, CABIN_FLOOR_Y + 0.48, 43.8);
    cabinGroup.add(headboard);

    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.26, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x4d7352, roughness: 0.9 })
    );
    mattress.position.set(-45.7, CABIN_FLOOR_Y + 0.48, 43.8);
    cabinGroup.add(mattress);

    const quilt = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.28, 1.28),
      new THREE.MeshStandardMaterial({ color: 0xa64b3b, roughness: 0.92 })
    );
    quilt.position.set(-45.18, CABIN_FLOOR_Y + 0.49, 43.8);
    cabinGroup.add(quilt);

    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.16, 0.85),
      new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.85 })
    );
    pillow.position.set(-46.45, CABIN_FLOOR_Y + 0.64, 43.8);
    cabinGroup.add(pillow);

    const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.56, 0.6), darkWoodMat);
    nightstand.position.set(-46.7, CABIN_FLOOR_Y + 0.28, 44.85);
    cabinGroup.add(nightstand);

    interactables.push({
      id: 'bed',
      label: 'Take Rest (Change Time / Restore Stamina)',
      pos: new THREE.Vector3(-45.3, CABIN_FLOOR_Y + 0.8, 44.3),
      radius: 2.6,
    });

    const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.85, 0.45), darkWoodMat);
    shelfFrame.position.set(-42.3, CABIN_FLOOR_Y + 0.92, 42.95);
    shelfFrame.castShadow = true;
    cabinGroup.add(shelfFrame);
    const bookCols = [0xc94a38, 0x3b6e8c, 0x528246, 0xd99b38, 0x73527d];
    for (let row = 0; row < 3; row++) {
      for (let b = 0; b < 5; b++) {
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.28 + (b % 2) * 0.05, 0.28),
          new THREE.MeshStandardMaterial({ color: bookCols[(row + b) % bookCols.length], roughness: 0.8 })
        );
        book.position.set(-42.78 + b * 0.22, CABIN_FLOOR_Y + 0.35 + row * 0.55, 43.02);
        cabinGroup.add(book);
      }
    }

    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.05), darkWoodMat);
    artFrame.position.set(-44.6, CABIN_FLOOR_Y + 1.85, 42.72);
    cabinGroup.add(artFrame);
    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x7ca67d, roughness: 0.7 })
    );
    artCanvas.position.set(-44.6, CABIN_FLOOR_Y + 1.85, 42.76);
    cabinGroup.add(artCanvas);

    const tripodMat = new THREE.MeshStandardMaterial({ color: 0x24262b, metalness: 0.7, roughness: 0.35 });
    for (let t = 0; t < 3; t++) {
      const a = (t / 3) * Math.PI * 2;
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 1.35, 6), tripodMat);
      tLeg.position.set(-41.35 + Math.cos(a) * 0.18, CABIN_FLOOR_Y + 0.64, 48.75 + Math.sin(a) * 0.18);
      tLeg.rotation.z = -Math.cos(a) * 0.24;
      tLeg.rotation.x = Math.sin(a) * 0.24;
      cabinGroup.add(tLeg);
    }
    const tripodHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.18), tripodMat);
    tripodHead.position.set(-41.35, CABIN_FLOOR_Y + 1.32, 48.75);
    cabinGroup.add(tripodHead);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 0.95), darkWoodMat);
    desk.position.set(-44.2, CABIN_FLOOR_Y + 0.39, 48.5);
    desk.castShadow = true;
    cabinGroup.add(desk);

    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.05, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.25 })
    );
    mug.position.set(-43.6, CABIN_FLOOR_Y + 0.84, 48.45);
    cabinGroup.add(mug);

    const deskLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 10), brassMat);
    deskLampBase.position.set(-44.85, CABIN_FLOOR_Y + 0.8, 48.62);
    cabinGroup.add(deskLampBase);
    const deskLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 8), brassMat);
    deskLampStem.position.set(-44.85, CABIN_FLOOR_Y + 0.98, 48.62);
    cabinGroup.add(deskLampStem);
    const deskLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.12, 12), brassMat);
    deskLampShade.position.set(-44.8, CABIN_FLOOR_Y + 1.15, 48.55);
    deskLampShade.rotation.z = -0.35;
    cabinGroup.add(deskLampShade);

    const chairGroup = new THREE.Group();
    chairGroup.position.set(-44.2, CABIN_FLOOR_Y, 47.65);
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), logMat);
    chairSeat.position.set(0, 0.48, 0);
    chairSeat.castShadow = true;
    chairGroup.add(chairSeat);

    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.08), logMat);
    chairBack.position.set(0, 0.78, -0.25);
    chairGroup.add(chairBack);
    cabinGroup.add(chairGroup);

    worldPropLoader.load('./models/chair.glb', (gltf) => {
      const m = gltf.scene;
      m.traverse((obj) => { if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; } });
      while (chairGroup.children.length > 0) chairGroup.remove(chairGroup.children[0]);
      chairGroup.add(m);
    }, undefined, () => {});

    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-44.2, CABIN_FLOOR_Y + 0.78, 48.5);
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.035, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.35, metalness: 0.6 })
    );
    laptopBase.position.set(0, 0.02, 0);
    laptopGroup.add(laptopBase);

    laptopLidPivot = new THREE.Group();
    laptopLidPivot.position.set(0, 0.04, 0.19);
    const lidShell = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.38, 0.025),
      new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.35, metalness: 0.65 })
    );
    lidShell.position.set(0, 0.19, 0);
    laptopLidPivot.add(lidShell);

    laptopScreenMat = new THREE.MeshStandardMaterial({
      color: 0x8ad6ff,
      emissive: 0x3b96e0,
      emissiveIntensity: 0.1,
    });
    const laptopScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), laptopScreenMat);
    laptopScreen.position.set(0, 0.19, -0.015);
    laptopScreen.rotation.y = Math.PI;
    laptopLidPivot.add(laptopScreen);
    laptopLidPivot.rotation.x = -Math.PI * 0.48;
    laptopGroup.add(laptopLidPivot);
    cabinGroup.add(laptopGroup);

    worldPropLoader.load('./models/laptop.glb', (gltf) => {
      const m = gltf.scene;
      m.rotation.y = Math.PI;
      m.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          if ((obj.name || '').toLowerCase().includes('screen')) obj.material = laptopScreenMat;
        }
      });
      while (laptopGroup.children.length > 0) laptopGroup.remove(laptopGroup.children[0]);
      laptopGroup.add(m);
    }, undefined, () => {});

    interactables.push({
      id: 'laptop',
      label: 'Sit & Open Laptop (Windows FieldOS)',
      pos: new THREE.Vector3(-44.2, CABIN_FLOOR_Y + 1.0, 48.2),
      radius: 2.3,
    });

    wallBoxes.push(
      { minX: -46.9, maxX: -44.5, minZ: 43.05, maxZ: 44.55 },
      { minX: -45.2, maxX: -43.2, minZ: 48.0, maxZ: 49.05 },
      { minX: -43.05, maxX: -41.55, minZ: 42.65, maxZ: 43.25 },
      { minX: -47.2, maxX: -46.2, minZ: 45.0, maxZ: 47.0 }
    );

    worldRoot.add(cabinGroup);

    // Outdoor Campfire
    const campX = -34.5;
    const campZ = 54.0;
    const campY = getTerrainHeight(campX, campZ);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), stoneMat);
      st.scale.set(1.2, 0.7, 1.0);
      st.position.set(campX + Math.cos(a) * 0.75, campY + 0.08, campZ + Math.sin(a) * 0.75);
      worldRoot.add(st);
    }
    const campEmber = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xff8529, emissive: 0xff5a1f, emissiveIntensity: 1.6 })
    );
    campEmber.position.set(campX, campY + 0.14, campZ);
    worldRoot.add(campEmber);
    const campLight = new THREE.PointLight(0xff9e4a, 1.5, 11);
    campLight.position.set(campX, campY + 0.65, campZ);
    worldRoot.add(campLight);
    nightLights.push(campLight);

    for (const angle of [0.3, 2.5]) {
      const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 2.0, 10), logMat);
      bench.rotation.z = Math.PI / 2;
      bench.rotation.y = angle;
      bench.position.set(campX + Math.cos(angle + 1.5) * 2.1, campY + 0.2, campZ + Math.sin(angle + 1.5) * 2.1);
      bench.castShadow = true;
      worldRoot.add(bench);
      colliders.push({ x: bench.position.x, z: bench.position.z, r: 0.7 });
    }

    for (let i = 0; i < 6; i++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.0, 10), darkWoodMat);
      const fx = -36 + i * 2.4;
      const fz = 40.5;
      post.position.set(fx, getTerrainHeight(fx, fz) + 0.5, fz);
      post.castShadow = true;
      worldRoot.add(post);
      if (i === 2 || i === 4) {
        perches.push({ pos: new THREE.Vector3(fx, getTerrainHeight(fx, fz) + 1.0, fz), type: 'fence' });
      }
    }

    // Wooden Bridge over Creek (22.4m full bank-to-bank span + sloped approach ramps + timber pilings)
    const bridgeGroup = new THREE.Group();
    for (let i = 0; i < 32; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.18, 0.66), floorMat);
      plank.position.set(-14, 0.48, 4.9 + i * 0.72);
      plank.castShadow = true;
      plank.receiveShadow = true;
      bridgeGroup.add(plank);
    }
    // Sloped wooden approach ramps connecting directly into the dry road banks
    const southRamp = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.18, 2.4), floorMat);
    southRamp.position.set(-14, 0.25, 3.6);
    southRamp.rotation.x = -0.21;
    southRamp.receiveShadow = true;
    const northRamp = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.18, 2.4), floorMat);
    northRamp.position.set(-14, 0.25, 28.4);
    northRamp.rotation.x = 0.21;
    northRamp.receiveShadow = true;
    bridgeGroup.add(southRamp, northRamp);

    for (const bx of [-17.4, -10.6]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 22.8), darkWoodMat);
      rail.position.set(bx, 1.28, 16.0);
      rail.castShadow = true;
      bridgeGroup.add(rail);
      for (let p = 0; p < 8; p++) {
        const pz = 4.9 + p * 3.16;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), darkWoodMat);
        post.position.set(bx, 0.8, pz);
        post.castShadow = true;
        bridgeGroup.add(post);
        // Timber pilings anchored into creek bed
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.8, 8), darkWoodMat);
        piling.position.set(bx, -0.9, pz);
        bridgeGroup.add(piling);
      }
    }
    perches.push({ pos: new THREE.Vector3(-10.6, 1.38, 16.0), type: 'fence' });
    wallBoxes.push(
      { minX: -17.55, maxX: -17.25, minZ: 4.6, maxZ: 27.4 },
      { minX: -10.75, maxX: -10.45, minZ: 4.6, maxZ: 27.4 }
    );
    worldRoot.add(bridgeGroup);

    const dockGroup = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 3.6), floorMat);
      plank.position.set(14.0 + i * 0.72, WATER_LEVEL + 0.29, -21.3);
      plank.castShadow = true;
      plank.receiveShadow = true;
      dockGroup.add(plank);
    }
    worldRoot.add(dockGroup);

    turtleRockPos = new THREE.Vector3(POND_CENTER.x - 2.5, WATER_LEVEL - 0.08, POND_CENTER.y + 3.2);
    const turtleRock = makeSmoothRock(1.35);
    turtleRock.scale.set(1.3, 0.45, 1.1);
    turtleRock.position.copy(turtleRockPos);
    turtleRock.castShadow = true;
    turtleRock.receiveShadow = true;
    worldRoot.add(turtleRock);

    const lilyMat = new THREE.MeshStandardMaterial({ color: 0x438240, roughness: 0.65 });
    for (let i = 0; i < 18; i++) {
      const angle = rand() * Math.PI * 2;
      const rad = 3.2 + rand() * (POND_RADIUS - 5);
      const lx = POND_CENTER.x + Math.cos(angle) * rad;
      const lz = POND_CENTER.y + Math.sin(angle) * rad;
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55 + rand() * 0.28, 0.55, 0.04, 16), lilyMat);
      pad.position.set(lx, WATER_LEVEL + 0.02, lz);
      worldRoot.add(pad);
      lilyPadPositions.push(new THREE.Vector3(lx, WATER_LEVEL + 0.04, lz));
    }

    const reedMat = new THREE.MeshStandardMaterial({ color: 0x4c7838, roughness: 0.8 });
    const cattailHeadMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    for (let i = 0; i < 36; i++) {
      const a = rand() * Math.PI * 2;
      const r = POND_RADIUS - 1.5 + rand() * 2.2;
      const rx = POND_CENTER.x + Math.cos(a) * r;
      const rz = POND_CENTER.y + Math.sin(a) * r;
      const rg = new THREE.Group();
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.25, 8), reedMat);
      stalk.position.y = 0.62;
      rg.add(stalk);
      if (rand() > 0.35) {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 8), cattailHeadMat);
        tip.position.y = 1.08;
        rg.add(tip);
      }
      rg.position.set(rx, getTerrainHeight(rx, rz), rz);
      rg.rotation.z = (rand() - 0.5) * 0.15;
      worldRoot.add(rg);
    }

    const addBarkAoShader = (mat) => {
      mat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying float vBarkAo;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             vBarkAo = mix(0.55, 1.0, clamp(position.y / 1.5, 0.0, 1.0));`
          );
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vBarkAo;')
          .replace('#include <dithering_fragment>', `gl_FragColor.rgb *= vBarkAo;\n#include <dithering_fragment>`);
      };
      return mat;
    };
    const trunkMat = addBarkAoShader(
      new THREE.MeshStandardMaterial({ color: 0x593d2b, map: barkTex, normalMap: barkNormalTex, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.88 })
    );
    const birchMat = addBarkAoShader(
      new THREE.MeshStandardMaterial({ color: 0xdfd8c7, map: barkTex, normalMap: barkNormalTex, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.84 })
    );

    // Helper: merge multiple BufferGeometries (non-indexed pos+normal+uv) for InstancedMesh batching
    function mergeSimpleGeos(geos) {
      const nonIdx = geos.map((g) => {
        const ng = g.index ? g.toNonIndexed() : g;
        if (!ng.attributes.normal) ng.computeVertexNormals();
        return ng;
      });
      let totalVerts = 0;
      for (const g of nonIdx) totalVerts += g.attributes.position.count;
      const pos = new Float32Array(totalVerts * 3);
      const norm = new Float32Array(totalVerts * 3);
      const uv = new Float32Array(totalVerts * 2);
      let offset = 0;
      let uvOffset = 0;
      for (const g of nonIdx) {
        const p = g.attributes.position.array;
        const n = g.attributes.normal.array;
        const count = g.attributes.position.count;
        pos.set(p, offset);
        norm.set(n, offset);
        if (g.attributes.uv) {
          uv.set(g.attributes.uv.array, uvOffset);
        } else {
          for (let k = 0; k < count; k++) {
            uv[uvOffset + k * 2] = p[k * 3] * 0.4 + 0.5;
            uv[uvOffset + k * 2 + 1] = p[k * 3 + 1] * 0.4 + p[k * 3 + 2] * 0.4 + 0.5;
          }
        }
        offset += p.length;
        uvOffset += count * 2;
        if (g !== geos[0]) g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
      out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      return out;
    }

    function makeDisplacedIco(radius, detail, seedOffset, stretchY = 0.82) {
      const geo = new THREE.IcosahedronGeometry(radius, detail);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i);
        const vy = p.getY(i);
        const vz = p.getZ(i);
        const disp =
          1.0 +
          0.18 * Math.sin(vx * 3.1 + seedOffset) * Math.cos(vy * 2.7 + vz * 2.3) +
          0.10 * Math.cos(vz * 4.2 - vx * 2.9 + seedOffset);
        p.setXYZ(i, vx * disp, vy * disp * stretchY, vz * disp);
      }
      geo.computeVertexNormals();
      return geo;
    }

    // Wind sway + Crevice AO + Subsurface Scattering (SSS) material hook for instanced foliage
    function addCanopyWindShader(mat, amp = 0.08, heightBase = 2.2, cullMaxDist = 0) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = grassUniforms.uTime;
        shader.uniforms.uSunDir = grassUniforms.uSunDir;
        shader.uniforms.uSunColor = grassUniforms.uSunColor;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uSunDir;\nvarying float vFolAo;\nvarying vec3 vViewSunDir;\nvarying float vFolFade;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             vViewSunDir = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
             float hf = clamp((position.y - ${heightBase.toFixed(2)}) / 4.5, 0.0, 1.0);
             vFolAo = mix(0.62, 1.08, clamp((position.y - ${(heightBase * 0.6).toFixed(2)}) / 3.2, 0.0, 1.0));
             vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
             ${cullMaxDist > 0 ? `float dCam = length(cameraPosition - ip.xyz); vFolFade = smoothstep(${(cullMaxDist + 16).toFixed(1)}, ${(cullMaxDist - 8).toFixed(1)}, dCam);` : 'vFolFade = 1.0;'}
             transformed.x += sin(uTime * 1.15 + ip.x * 0.14 + ip.z * 0.11 + position.y * 0.3) * ${amp.toFixed(3)} * hf;
             transformed.z += cos(uTime * 0.95 + ip.z * 0.16 - ip.x * 0.09) * ${(amp * 0.65).toFixed(3)} * hf;`
          );
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform vec3 uSunColor;\nvarying float vFolAo;\nvarying vec3 vViewSunDir;\nvarying float vFolFade;')
          .replace(
            '#include <dithering_fragment>',
            `${cullMaxDist > 0 ? 'if (vFolFade < 0.05) discard;\n             ' : ''}gl_FragColor.rgb *= vFolAo;
             float sss = pow(clamp(dot(normalize(vViewPosition), -vViewSunDir), 0.0, 1.0), 2.5);
             gl_FragColor.rgb += diffuseColor.rgb * uSunColor * (sss * 0.36 + 0.03);
             #include <dithering_fragment>`
          );
      };
      return mat;
    }

    // Build 4 distinct procedural tree archetypes (curved tapered trunks + angled limbs + displaced Icosahedron canopy puffs)
    const buildTreeArchetype = (typeIdx) => {
      const trunkParts = [];
      const canopyParts = [];
      const addPart = (list, geo, px, py, pz, rx = 0, ry = 0, rz = 0) => {
        const g = geo.clone();
        if (rx || ry || rz) {
          const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
          g.applyMatrix4(m);
        }
        g.translate(px, py, pz);
        list.push(g);
        geo.dispose();
      };

      if (typeIdx === 0) {
        // 0: Tall Mountain Pine (gently curved trunk + angled limbs + 6 irregular needle puffs)
        addPart(trunkParts, new THREE.CylinderGeometry(0.20, 0.36, 2.6, 8), 0, 1.3, 0, 0.02, 0, 0.03);
        addPart(trunkParts, new THREE.CylinderGeometry(0.08, 0.20, 2.8, 7), 0.08, 3.8, 0.03, -0.02, 0, -0.04);
        addPart(trunkParts, new THREE.CylinderGeometry(0.04, 0.08, 1.3, 6), 0.45, 3.1, 0.15, 0.2, 0, -0.92);
        addPart(trunkParts, new THREE.CylinderGeometry(0.04, 0.08, 1.2, 6), -0.42, 3.5, -0.22, -0.25, 0, 0.88);
        addPart(trunkParts, new THREE.CylinderGeometry(0.035, 0.07, 1.0, 6), 0.12, 4.3, -0.45, -0.85, 0, 0.12);

        const puffs = [
          [0.0, 3.1, 0.0, 1.75, 0.72, 1.1],
          [0.65, 3.4, 0.35, 1.18, 0.74, 2.4],
          [-0.62, 3.7, -0.32, 1.15, 0.75, 3.7],
          [0.12, 4.5, 0.05, 1.38, 0.78, 4.9],
          [-0.25, 5.4, 0.18, 1.02, 0.84, 6.1],
          [0.08, 6.2, -0.05, 0.76, 0.92, 7.3],
        ];
        for (const [px, py, pz, r, sy, sd] of puffs) {
          addPart(canopyParts, makeDisplacedIco(r, 1, sd, sy), px, py, pz);
        }
      } else if (typeIdx === 1) {
        // 1: Broadleaf Meadow Oak (gnarled curved trunk + 3 forked limbs + 5 wide foliage puffs)
        addPart(trunkParts, new THREE.CylinderGeometry(0.24, 0.40, 2.2, 8), 0, 1.1, 0, 0.03, 0, -0.04);
        addPart(trunkParts, new THREE.CylinderGeometry(0.11, 0.21, 1.8, 7), 0.35, 2.7, 0.2, 0.18, 0, -0.42);
        addPart(trunkParts, new THREE.CylinderGeometry(0.10, 0.19, 1.7, 7), -0.38, 2.6, -0.18, -0.16, 0, 0.46);
        addPart(trunkParts, new THREE.CylinderGeometry(0.08, 0.15, 1.5, 6), 0.05, 2.9, -0.32, -0.42, 0, 0.08);

        const puffs = [
          [0.0, 4.1, 0.0, 1.68, 0.80, 1.8],
          [0.95, 3.6, 0.48, 1.25, 0.78, 3.1],
          [-0.92, 3.5, -0.38, 1.28, 0.76, 4.5],
          [0.18, 3.8, -0.82, 1.18, 0.82, 5.7],
          [-0.22, 4.7, 0.35, 1.12, 0.85, 6.9],
        ];
        for (const [px, py, pz, r, sy, sd] of puffs) {
          addPart(canopyParts, makeDisplacedIco(r, 1, sd, sy), px, py, pz);
        }
      } else if (typeIdx === 2) {
        // 2: Silver Birch (slender leaning pale trunk + forked limbs + 4 airy foliage puffs)
        addPart(trunkParts, new THREE.CylinderGeometry(0.13, 0.23, 2.7, 8), 0.05, 1.35, 0, 0.02, 0, -0.06);
        addPart(trunkParts, new THREE.CylinderGeometry(0.06, 0.12, 1.7, 6), 0.32, 3.1, 0.16, 0.18, 0, -0.34);
        addPart(trunkParts, new THREE.CylinderGeometry(0.055, 0.11, 1.6, 6), -0.18, 3.2, -0.14, -0.14, 0, 0.28);

        const puffs = [
          [0.12, 4.15, 0.05, 1.28, 0.90, 2.2],
          [0.72, 3.65, 0.34, 0.98, 0.85, 3.8],
          [-0.48, 3.80, -0.28, 1.02, 0.86, 5.1],
          [0.08, 4.85, -0.12, 0.88, 0.92, 6.4],
        ];
        for (const [px, py, pz, r, sy, sd] of puffs) {
          addPart(canopyParts, makeDisplacedIco(r, 1, sd, sy), px, py, pz);
        }
      } else {
        // 3: Spreading Cedar (sturdy trunk + wide horizontal limbs + 5 layered flat puffs)
        addPart(trunkParts, new THREE.CylinderGeometry(0.22, 0.38, 2.5, 8), 0, 1.25, 0, -0.02, 0, 0.02);
        addPart(trunkParts, new THREE.CylinderGeometry(0.09, 0.18, 2.0, 7), 0.0, 3.2, 0.0, 0.02, 0, 0.03);
        addPart(trunkParts, new THREE.CylinderGeometry(0.05, 0.11, 1.5, 6), 0.58, 2.8, 0.25, 0.15, 0, -1.05);
        addPart(trunkParts, new THREE.CylinderGeometry(0.05, 0.11, 1.4, 6), -0.55, 3.2, -0.22, -0.18, 0, 1.02);

        const puffs = [
          [0.0, 3.4, 0.0, 1.95, 0.54, 1.4],
          [1.05, 3.1, 0.42, 1.25, 0.52, 2.9],
          [-0.98, 3.5, -0.35, 1.22, 0.54, 4.2],
          [0.15, 4.25, 0.15, 1.45, 0.58, 5.6],
          [-0.12, 4.95, -0.08, 0.98, 0.65, 6.8],
        ];
        for (const [px, py, pz, r, sy, sd] of puffs) {
          addPart(canopyParts, makeDisplacedIco(r, 1, sd, sy), px, py, pz);
        }
      }

      return {
        trunkGeo: mergeSimpleGeos(trunkParts),
        canopyGeo: mergeSimpleGeos(canopyParts),
      };
    };

    const pineCanopyMat = addCanopyWindShader(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: foliageTex,
        roughness: 0.74,
        envMapIntensity: 0.65,
      }),
      0.075,
      2.2
    );
    const leafCanopyMat = addCanopyWindShader(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: foliageTex,
        roughness: 0.70,
        envMapIntensity: 0.72,
      }),
      0.095,
      2.2
    );

    const treeBuckets = [
      { ...buildTreeArchetype(0), trunkMat, canopyMat: pineCanopyMat, palette: [0x2a5432, 0x315f38, 0x25492c, 0x386a3f, 0x2f5a3a, 0x3f6e42], matrices: [], colors: [] },
      { ...buildTreeArchetype(1), trunkMat, canopyMat: leafCanopyMat, palette: [0x4c853c, 0x5c9142, 0x437637, 0x6f9b44, 0x558a3e, 0x7da146], matrices: [], colors: [] },
      { ...buildTreeArchetype(2), trunkMat: birchMat, canopyMat: leafCanopyMat, palette: [0x76a346, 0xc98a38, 0x91ad44, 0x629642, 0xb89640, 0x82aa4c], matrices: [], colors: [] },
      { ...buildTreeArchetype(3), trunkMat, canopyMat: pineCanopyMat, palette: [0x2c5a3e, 0x346444, 0x244c34, 0x3d704a, 0x295437, 0x46764c], matrices: [], colors: [] },
    ];

    // Natural grove centers (clustered forest edges + full outer coverage across 340m reserve)
    const groves = [];
    for (let g = 0; g < 42; g++) {
      const ga = (g / 42) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const gd = 28 + ((g % 3) * 0.3 + rand() * 0.4) * 290;
      groves.push({
        x: Math.cos(ga) * gd,
        z: Math.sin(ga) * gd,
        radius: 18 + rand() * 24,
        archBias: Math.floor(rand() * 4),
      });
    }

    const landmarkExclusions = [
      [-39, 46, 16.5],
      [28, -208, 10.5],
      [202, 52, 10.0],
      [-42, 218, 10.5],
      [-195, -55, 11.0],
    ];
    const tDummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    for (let i = 0; i < 640; i++) {
      let x;
      let z;
      let archIdx;
      if (i < 380) {
        const g = groves[i % groves.length];
        const a = rand() * Math.PI * 2;
        const r = Math.pow(rand(), 0.6) * g.radius;
        x = g.x + Math.cos(a) * r;
        z = g.z + Math.sin(a) * r;
        archIdx = rand() < 0.68 ? g.archBias : Math.floor(rand() * 4);
      } else {
        const angle = rand() * Math.PI * 2;
        const dist = 16 + Math.sqrt(rand()) * 315;
        x = Math.cos(angle) * dist;
        z = Math.sin(angle) * dist;
        archIdx = Math.floor(rand() * 4);
      }

      if (getRoadDistance(x, z) < 7.2) continue;
      if (getCreekDistance(x, z) < 6.2) continue;
      if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.y) < POND_RADIUS + 4.2) continue;
      if (landmarkExclusions.some(([lx, lz, lr]) => Math.hypot(x - lx, z - lz) < lr)) continue;

      const y = getTerrainHeight(x, z);
      if (isDeepWater(x, z) || y < WATER_LEVEL + 0.42) continue;
      const scale = 0.88 + rand() * 0.72;
      const rotY = rand() * Math.PI * 2;
      tDummy.position.set(x, y - 0.08, z);
      tDummy.rotation.set((rand() - 0.5) * 0.04, rotY, (rand() - 0.5) * 0.04);
      tDummy.scale.set(scale * (0.94 + rand() * 0.12), scale, scale * (0.94 + rand() * 0.12));
      tDummy.updateMatrix();

      const bucket = treeBuckets[archIdx];
      bucket.matrices.push(tDummy.matrix.clone());
      const hex = bucket.palette[Math.floor(rand() * bucket.palette.length)];
      bucket.colors.push(tmpColor.setHex(hex).clone());

      colliders.push({ x, z, r: 0.78 * scale });
      if ((archIdx === 0 || archIdx === 3) && scale > 1.08) {
        perches.push({
          pos: new THREE.Vector3(x + 0.65 * scale, y + 4.2 * scale, z + 0.45 * scale),
          type: 'tree',
        });
      }
    }

    // Spatial 4-Quadrant InstancedMesh helper so Three.js frustum-culls props outside camera view
    const addQuadInst = (geo, mat, matrices, colors = null, castShadow = false, receiveShadow = false) => {
      const qMats = [[], [], [], []];
      const qCols = [[], [], [], []];
      for (let i = 0; i < matrices.length; i++) {
        const m = matrices[i];
        const q = (m.elements[12] >= 0 ? 1 : 0) + (m.elements[14] >= 0 ? 2 : 0);
        qMats[q].push(m);
        if (colors) qCols[q].push(colors[i]);
      }
      for (let q = 0; q < 4; q++) {
        if (!qMats[q].length) continue;
        const inst = new THREE.InstancedMesh(geo, mat, qMats[q].length);
        inst.castShadow = castShadow;
        inst.receiveShadow = receiveShadow;
        for (let i = 0; i < qMats[q].length; i++) {
          inst.setMatrixAt(i, qMats[q][i]);
          if (colors) inst.setColorAt(i, qCols[q][i]);
        }
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        inst.computeBoundingSphere();
        if (!castShadow && !receiveShadow) inst.layers.set(1);
        worldRoot.add(inst);
      }
    };

    for (const bucket of treeBuckets) {
      if (bucket.matrices.length === 0) continue;
      addQuadInst(bucket.trunkGeo, bucket.trunkMat, bucket.matrices, null, true, false);
      addQuadInst(bucket.canopyGeo, bucket.canopyMat, bucket.matrices, bucket.colors, true, false);
    }

    // Instanced Partially Buried Displaced Boulders (detail 1 = 4x fewer tris, crisp under normalMap)
    const boulderGeo = makeDisplacedIco(0.85, 1, 9.1, 0.72);
    const boulderInstMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: terrainNormalTex,
      normalScale: new THREE.Vector2(0.75, 0.75),
      bumpMap: groundDetailTex,
      bumpScale: 0.24,
      roughness: 0.9,
    });
    const boulderMatrices = [];
    const boulderColors = [];
    const rockPalette = [0x7c7970, 0x6c6b64, 0x8b8579, 0x5f635e];
    for (let i = 0; i < 200; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 10 + Math.sqrt(rand()) * 315;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (getRoadDistance(x, z) < 6.4) continue;
      if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.y) < POND_RADIUS + 2.0) continue;
      if (landmarkExclusions.some(([lx, lz, lr]) => Math.hypot(x - lx, z - lz) < lr)) continue;

      const y = getTerrainHeight(x, z);
      if (isDeepWater(x, z) || y < WATER_LEVEL + 0.30) continue;
      const s = 0.65 + rand() * 1.15;
      tDummy.position.set(x, y + s * 0.16, z);
      tDummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
      tDummy.scale.set(s * 1.22, s * 0.85, s * 1.04);
      tDummy.updateMatrix();
      boulderMatrices.push(tDummy.matrix.clone());
      boulderColors.push(tmpColor.setHex(rockPalette[Math.floor(rand() * rockPalette.length)]).clone());
      colliders.push({ x, z, r: s * 0.92 });
      if (s > 0.95) {
        perches.push({ pos: new THREE.Vector3(x, y + s * 0.72, z), type: 'rock' });
      }
    }
    if (boulderMatrices.length > 0) {
      addQuadInst(boulderGeo, boulderInstMat, boulderMatrices, boulderColors, false, true);
    }

    hawkRockPos = new THREE.Vector3(-36, getTerrainHeight(-36, -44) + 2.08, -44);
    const hawkRock = makeSmoothRock(1.75);
    hawkRock.scale.set(1.3, 0.95, 1.1);
    hawkRock.position.set(-36, getTerrainHeight(-36, -44) + 0.6, -44);
    hawkRock.castShadow = true;
    worldRoot.add(hawkRock);
    colliders.push({ x: -36, z: -44, r: 1.7 });

    const capMat = new THREE.MeshStandardMaterial({ color: 0xc94238, roughness: 0.6 });
    for (let i = 0; i < 12; i++) {
      const lx = (rand() - 0.5) * 140;
      const lz = (rand() - 0.5) * 140;
      if (getRoadDistance(lx, lz) < 7.8 || isDeepWater(lx, lz)) continue;
      if (Math.hypot(lx - -39, lz - 46) < 16) continue;
      const ly = getTerrainHeight(lx, lz);
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.2, 12), trunkMat);
      log.rotation.z = Math.PI / 2;
      log.rotation.y = rand() * Math.PI;
      log.position.set(lx, ly + 0.24, lz);
      log.castShadow = true;
      worldRoot.add(log);
      logSpots.push(new THREE.Vector3(lx, ly + 0.54, lz));

      for (let m = 0; m < 2; m++) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), capMat);
        cap.scale.y = 0.6;
        cap.position.set(lx + (rand() - 0.5) * 1.4, ly + 0.14, lz + (rand() - 0.5) * 1.4);
        worldRoot.add(cap);
      }
    }

    // Instanced Multi-Puff Bushes / Shrubs
    const bushGeo = mergeSimpleGeos([
      makeDisplacedIco(0.55, 0, 2.1, 0.78),
      (() => { const g = makeDisplacedIco(0.42, 0, 4.3, 0.75); g.translate(0.35, -0.06, 0.2); return g; })(),
      (() => { const g = makeDisplacedIco(0.40, 0, 6.5, 0.76); g.translate(-0.32, -0.08, -0.18); return g; })(),
    ]);
    const bushMat = addCanopyWindShader(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: foliageTex,
        roughness: 0.74,
      }),
      0.04,
      0.0
    );
    const bushMats = [];
    const bushCols = [];
    const bushPalette = [0x3e7539, 0x4b8540, 0x356832, 0x568d45];
    for (let i = 0; i < 650 && bushMats.length < 260; i++) {
      const x = (rand() - 0.5) * 600;
      const z = (rand() - 0.5) * 600;
      if (getRoadDistance(x, z) < 5.8 || isDeepWater(x, z)) continue;
      if (Math.hypot(x - -39, z - 46) < 13) continue;
      const y = getTerrainHeight(x, z);
      if (y < WATER_LEVEL + 0.28) continue;
      const s = 0.75 + rand() * 0.6;
      tDummy.position.set(x, y + 0.22 * s, z);
      tDummy.rotation.set(0, rand() * Math.PI * 2, 0);
      tDummy.scale.set(s, s * (0.85 + rand() * 0.25), s);
      tDummy.updateMatrix();
      bushMats.push(tDummy.matrix.clone());
      bushCols.push(tmpColor.setHex(bushPalette[Math.floor(rand() * bushPalette.length)]).clone());
    }
    addQuadInst(bushGeo, bushMat, bushMats, bushCols, false, true);

    // Instanced Wildflower Clusters
    const flowerGeo = mergeSimpleGeos([
      (() => { const g = new THREE.CylinderGeometry(0.014, 0.016, 0.26, 5); g.translate(0, 0.13, 0); return g; })(),
      (() => { const g = new THREE.IcosahedronGeometry(0.075, 0); g.scale(1.1, 0.55, 1.1); g.translate(0, 0.27, 0); return g; })(),
      (() => { const g = new THREE.IcosahedronGeometry(0.055, 0); g.scale(1.0, 0.55, 1.0); g.translate(0.09, 0.22, 0.05); return g; })(),
    ]);
    const flowerInstMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
    const flowerMats = [];
    const flowerCols = [];
    const flowerColors = [0xf7d046, 0xf27d9d, 0xfff7e6, 0x9b8bf4];
    for (let i = 0; i < 980 && flowerMats.length < 480; i++) {
      const x = (rand() - 0.5) * 520;
      const z = (rand() - 0.5) * 520;
      if (getRoadDistance(x, z) < 5.2 || isDeepWater(x, z)) continue;
      const y = getTerrainHeight(x, z);
      if (y < WATER_LEVEL + 0.22) continue;
      tDummy.position.set(x, y, z);
      tDummy.rotation.set(0, rand() * Math.PI * 2, 0);
      const s = 0.8 + rand() * 0.55;
      tDummy.scale.setScalar(s);
      tDummy.updateMatrix();
      flowerMats.push(tDummy.matrix.clone());
      flowerCols.push(tmpColor.setHex(flowerColors[Math.floor(rand() * flowerColors.length)]).clone());
    }
    addQuadInst(flowerGeo, flowerInstMat, flowerMats, flowerCols, false, false);

    // Instanced Alpha-Cut Multi-Blade Swaying Meadow Grass Tufts
    const grassCount = 2000;
    const tuftGeo = mergeSimpleGeos([
      (() => { const g = new THREE.PlaneGeometry(0.34, 0.36); g.translate(0, 0.18, 0); return g; })(),
      (() => { const g = new THREE.PlaneGeometry(0.34, 0.36); g.translate(0, 0.18, 0); g.rotateY(Math.PI / 3); return g; })(),
      (() => { const g = new THREE.PlaneGeometry(0.34, 0.36); g.translate(0, 0.18, 0); g.rotateY(-Math.PI / 3); return g; })(),
    ]);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: alphaGrassTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.74,
    });
    bladeMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = grassUniforms.uTime;
      shader.uniforms.uSunDir = grassUniforms.uSunDir;
      shader.uniforms.uSunColor = grassUniforms.uSunColor;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uSunDir;\nvarying float vGrassAo;\nvarying vec3 vViewSunDir;\nvarying float vGrassFade;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vViewSunDir = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
           float hFactor = clamp(position.y / 0.45, 0.0, 1.0);
           vGrassAo = mix(0.54, 1.12, hFactor);
           vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
           float dGrass = length(cameraPosition - instPos.xyz);
           vGrassFade = smoothstep(105.0, 78.0, dGrass);
           transformed.x += sin(uTime * 1.8 + instPos.x * 0.35 + instPos.z * 0.25) * 0.095 * hFactor;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uSunColor;\nvarying float vGrassAo;\nvarying vec3 vViewSunDir;\nvarying float vGrassFade;')
        .replace(
          '#include <dithering_fragment>',
          `if (vGrassFade < 0.05) discard;
           gl_FragColor.rgb *= vGrassAo;
           float gSss = pow(clamp(dot(normalize(vViewPosition), -vViewSunDir), 0.0, 1.0), 2.5);
           gl_FragColor.rgb += diffuseColor.rgb * uSunColor * (gSss * 0.34 + 0.03);
           #include <dithering_fragment>`
        );
    };
    const grassMats = [];
    const grassCols = [];
    const grassPalette = [0x5e9443, 0x6ca249, 0x4f843a, 0x7aa64e, 0x899f47, 0x487a35];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 11000 && grassMats.length < grassCount; i++) {
      const gx = (rand() - 0.5) * 560;
      const gz = (rand() - 0.5) * 560;
      if (getRoadDistance(gx, gz) < 6.4 || isDeepWater(gx, gz)) continue;
      if (Math.hypot(gx - -39, gz - 46) < 12) continue;
      const gy = getTerrainHeight(gx, gz);
      if (gy < WATER_LEVEL + 0.24) continue;
      dummy.position.set(gx, gy, gz);
      dummy.rotation.set((rand() - 0.5) * 0.16, rand() * Math.PI * 2, (rand() - 0.5) * 0.16);
      dummy.scale.set(0.75 + rand() * 0.65, 0.68 + rand() * 0.92, 0.75 + rand() * 0.65);
      dummy.updateMatrix();
      grassMats.push(dummy.matrix.clone());
      grassCols.push(tmpColor.setHex(grassPalette[Math.floor(rand() * grassPalette.length)]).clone());
    }
    addQuadInst(tuftGeo, bladeMat, grassMats, grassCols, false, false);

    // Instanced Forest-Floor Leaf Litter & Pine Needles (flat quad = 10x fewer tris)
    const litterGeo = new THREE.PlaneGeometry(0.42, 0.34);
    litterGeo.rotateX(-Math.PI * 0.5);
    const litterMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
    const litterMats = [];
    const litterCols = [];
    const litterPalette = [0x6f5534, 0x876438, 0x5c4b2f, 0x9b723b, 0x4f5c30];
    for (let i = 0; i < 1800 && litterMats.length < 760; i++) {
      const lx = (rand() - 0.5) * 520;
      const lz = (rand() - 0.5) * 520;
      if (getRoadDistance(lx, lz) < 4.5 || isDeepWater(lx, lz)) continue;
      const ly = getTerrainHeight(lx, lz);
      if (ly < WATER_LEVEL + 0.25) continue;
      dummy.position.set(lx, ly + 0.015, lz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(0.8 + rand() * 1.1, 1.0, 0.8 + rand() * 1.1);
      dummy.updateMatrix();
      litterMats.push(dummy.matrix.clone());
      litterCols.push(tmpColor.setHex(litterPalette[Math.floor(rand() * litterPalette.length)]).clone());
    }
    addQuadInst(litterGeo, litterMat, litterMats, litterCols, false, false);

    // Instanced Alpha-Cut Forest Ferns
    const fernFronds = [];
    for (let f = 0; f < 4; f++) {
      const a = (f / 4) * Math.PI * 2;
      const fg = new THREE.PlaneGeometry(0.44, 0.48);
      fg.translate(0, 0.24, 0);
      fg.rotateX(0.62);
      fg.rotateY(a);
      fernFronds.push(fg);
    }
    const fernGeo = mergeSimpleGeos(fernFronds);
    const fernMat = addCanopyWindShader(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: alphaLeafTex,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.72,
      }),
      0.05,
      0.0,
      92.0
    );
    const fernMats = [];
    const fernCols = [];
    const fernPalette = [0x457d3b, 0x528d40, 0x3b6e35, 0x629647];
    for (let i = 0; i < 1400 && fernMats.length < 420; i++) {
      const fx = (rand() - 0.5) * 540;
      const fz = (rand() - 0.5) * 540;
      if (getRoadDistance(fx, fz) < 5.2 || isDeepWater(fx, fz)) continue;
      if (Math.hypot(fx - -39, fz - 46) < 13) continue;
      const fy = getTerrainHeight(fx, fz);
      if (fy < WATER_LEVEL + 0.22) continue;
      dummy.position.set(fx, fy, fz);
      dummy.rotation.set((rand() - 0.5) * 0.12, rand() * Math.PI * 2, (rand() - 0.5) * 0.12);
      dummy.scale.set(0.75 + rand() * 0.75, 0.7 + rand() * 0.65, 0.75 + rand() * 0.75);
      dummy.updateMatrix();
      fernMats.push(dummy.matrix.clone());
      fernCols.push(tmpColor.setHex(fernPalette[Math.floor(rand() * fernPalette.length)]).clone());
    }
    addQuadInst(fernGeo, fernMat, fernMats, fernCols, false, false);

    // Instanced Water-Edge Reeds & Cattails (Mirror Pond & Creek Edges, 4-quadrant culled)
    const valleyReedGeo = mergeSimpleGeos([
      (() => { const g = new THREE.CylinderGeometry(0.014, 0.025, 1.45, 5); g.translate(0, 0.725, 0); return g; })(),
      (() => { const g = new THREE.CylinderGeometry(0.032, 0.032, 0.24, 6); g.translate(0, 1.24, 0); return g; })(),
      (() => { const g = new THREE.ConeGeometry(0.025, 1.25, 4); g.rotateZ(0.12); g.translate(0.08, 0.62, 0.04); return g; })(),
    ]);
    const valleyReedMat = addCanopyWindShader(new THREE.MeshStandardMaterial({ color: 0x558c40, roughness: 0.8 }), 0.08, 0.0);
    const reedMats = [];
    for (let i = 0; i < 1600 && reedMats.length < 220; i++) {
      let rx;
      let rz;
      if (i < 1100) {
        const ang = rand() * Math.PI * 2;
        const rad = POND_RADIUS - 1.4 + rand() * 3.4;
        rx = POND_CENTER.x + Math.cos(ang) * rad;
        rz = POND_CENTER.y + Math.sin(ang) * rad;
      } else {
        rx = (rand() - 0.5) * 140;
        rz = (rand() - 0.5) * 140;
        if (getCreekDistance(rx, rz) > 4.2) continue;
      }
      const ry = getTerrainHeight(rx, rz);
      if (ry < WATER_LEVEL - 0.22 || ry > WATER_LEVEL + 0.45) continue;
      dummy.position.set(rx, ry - 0.05, rz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(0.85 + rand() * 0.4, 0.8 + rand() * 0.55, 0.85 + rand() * 0.4);
      dummy.updateMatrix();
      reedMats.push(dummy.matrix.clone());
    }
    addQuadInst(valleyReedGeo, valleyReedMat, reedMats, null, false, false);

    const addSignpost = (x, z, rotY) => {
      const sy = getTerrainHeight(x, z);
      const sg = new THREE.Group();
      sg.position.set(x, sy, z);
      sg.rotation.y = rotY;
      worldRoot.add(sg);
      colliders.push({ x, z, r: 0.25 });
      const fallback = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.8, 8), darkWoodMat);
      post.position.y = 0.9;
      post.castShadow = true;
      fallback.add(post);
      const board1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.06), floorMat);
      board1.position.set(0.2, 1.55, 0);
      fallback.add(board1);
      sg.add(fallback);
      worldPropLoader.load('./models/signpost.glb', (gltf) => {
        fallback.visible = false;
        const m = gltf.scene;
        m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        sg.add(m);
      }, undefined, () => {});
    };
    addSignpost(-25, 38, 0.6);
    addSignpost(20, -14, -0.4);

    // Clean 3D Road Ribbons (Shoulder + Asphalt Main Highway + Dirt Trails + Yellow Dashes + Mileposts)
    const buildRoadRibbon = (pts2D, width, yOffset, mat, skipFn = null) => {
      const samplePts = [];
      for (let i = 0; i < pts2D.length - 1; i++) {
        const a = pts2D[i];
        const b = pts2D[i + 1];
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const segs = Math.max(6, Math.ceil(len / 2.5));
        for (let s = 0; s < segs; s++) {
          const t = s / segs;
          samplePts.push(new THREE.Vector2(THREE.MathUtils.lerp(a.x, b.x, t), THREE.MathUtils.lerp(a.y, b.y, t)));
        }
      }
      samplePts.push(pts2D[pts2D.length - 1].clone());

      const positions = [];
      const uvs = [];
      const indices = [];
      const halfW = width * 0.5;
      for (let i = 0; i < samplePts.length; i++) {
        const cur = samplePts[i];
        const prev = samplePts[Math.max(0, i - 1)];
        const next = samplePts[Math.min(samplePts.length - 1, i + 1)];
        const tx = next.x - prev.x;
        const tz = next.y - prev.y;
        const tLen = Math.hypot(tx, tz) || 1;
        const nx = -tz / tLen;
        const nz = tx / tLen;

        const lx = cur.x + nx * halfW;
        const lz = cur.y + nz * halfW;
        const rx = cur.x - nx * halfW;
        const rz = cur.y - nz * halfW;
        const ly = Math.max(getTerrainHeight(lx, lz), getTerrainHeight(cur.x, cur.y) - 0.03) + yOffset;
        const ry = Math.max(getTerrainHeight(rx, rz), getTerrainHeight(cur.x, cur.y) - 0.03) + yOffset;
        positions.push(lx, ly, lz, rx, ry, rz);
        uvs.push(0, i * 0.25, 1, i * 0.25);

        if (i > 0 && !(skipFn && skipFn(cur.x, cur.y))) {
          const v0 = (i - 1) * 2;
          const v1 = v0 + 1;
          const v2 = i * 2;
          const v3 = v2 + 1;
          indices.push(v0, v2, v1, v1, v2, v3);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = true;
      worldRoot.add(mesh);
      return mesh;
    };

    const shoulderRibbonMat = new THREE.MeshStandardMaterial({
      color: 0x7b705c,
      map: groundDetailTex,
      roughness: 0.94,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    const asphaltRibbonMat = new THREE.MeshStandardMaterial({
      color: 0x3a3e45,
      map: groundDetailTex,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
    });
    const dirtTrailMat = new THREE.MeshStandardMaterial({
      color: 0x9b7a52,
      map: groundDetailTex,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });

    buildRoadRibbon(MAIN_ROAD_POINTS, 9.2, 0.08, shoulderRibbonMat);
    buildRoadRibbon(MAIN_ROAD_POINTS, 6.4, 0.13, asphaltRibbonMat);

    // Main Road Centerline Dashes & Mileposts (InstancedMesh)
    const dashMatrices = [];
    const postMatrices = [];
    for (let i = 0; i < MAIN_ROAD_POINTS.length - 1; i++) {
      const a = MAIN_ROAD_POINTS[i];
      const b = MAIN_ROAD_POINTS[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      const yaw = Math.atan2(b.x - a.x, b.y - a.y);
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const steps = Math.max(2, Math.floor(segLen / 9));
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const px = THREE.MathUtils.lerp(a.x, b.x, t);
        const pz = THREE.MathUtils.lerp(a.y, b.y, t);
        const py = getTerrainHeight(px, pz);
        const y0 = getTerrainHeight(px - sinY, pz - cosY);
        const y1 = getTerrainHeight(px + sinY, pz + cosY);
        const pitch = -Math.atan2(y1 - y0, 2.0);
        tDummy.position.set(px, py + 0.16, pz);
        tDummy.rotation.order = 'YXZ';
        tDummy.rotation.set(pitch, yaw, 0);
        tDummy.scale.set(1, 1, 1);
        tDummy.updateMatrix();
        dashMatrices.push(tDummy.matrix.clone());

        if (s % 4 === 0) {
          const sideX = Math.cos(yaw) * 4.5;
          const sideZ = -Math.sin(yaw) * 4.5;
          const mx = px + sideX;
          const mz = pz + sideZ;
          tDummy.position.set(mx, getTerrainHeight(mx, mz) + 0.45, mz);
          tDummy.rotation.set(0, yaw, 0);
          tDummy.scale.set(1, 1, 1);
          tDummy.updateMatrix();
          postMatrices.push(tDummy.matrix.clone());
        }
      }
    }
    if (dashMatrices.length > 0) {
      const dashInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.18, 0.03, 2.4),
        new THREE.MeshStandardMaterial({
          color: 0xe6c35c,
          roughness: 0.7,
          polygonOffset: true,
          polygonOffsetFactor: -8,
          polygonOffsetUnits: -8,
        }),
        dashMatrices.length
      );
      dashMatrices.forEach((m, idx) => dashInst.setMatrixAt(idx, m));
      dashInst.instanceMatrix.needsUpdate = true;
      dashInst.computeBoundingSphere();
      worldRoot.add(dashInst);
    }
    if (postMatrices.length > 0) {
      const postInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.06, 0.07, 0.9, 6),
        darkWoodMat,
        postMatrices.length
      );
      postMatrices.forEach((m, idx) => postInst.setMatrixAt(idx, m));
      postInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(postInst);
    }

    const placePolyforkProp = (glbName, x, z, rotY = 0, colR = 0, cast = true) => {
      const y = getTerrainHeight(x, z);
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      grp.rotation.y = rotY;
      worldRoot.add(grp);
      if (colR > 0) colliders.push({ x, z, r: colR });
      worldPropLoader.load(`./models/${glbName}`, (gltf) => {
        const m = gltf.scene;
        m.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = cast;
            o.receiveShadow = true;
            if (o.material?.color) o.material.color.multiplyScalar(1.18);
          }
        });
        grp.add(m);
      }, undefined, () => {});
      return grp;
    };

    // 1. North Firewatch Lookout Tower (28, -208) — Polyfork Splay-Leg Lookout Tower
    const fwX = 28;
    const fwZ = -208;
    const fwY = getTerrainHeight(fwX, fwZ);
    placePolyforkProp('pf_tower.glb', fwX, fwZ, 0.25, 2.2, true);
    interactables.push({
      id: 'climb_tower',
      label: 'Climb Firewatch Tower',
      pos: new THREE.Vector3(fwX, fwY + 1.2, fwZ + 2.8),
      radius: 3.4,
      deckPos: new THREE.Vector3(fwX, fwY + 6.45, fwZ),
      groundPos: new THREE.Vector3(fwX, fwY, fwZ + 3.2),
    });

    // 2. East Wildflower Ridge Trailhead & Overlook (202, 52)
    const erX = 202;
    const erZ = 52;
    const erY = getTerrainHeight(erX, erZ);
    const erBench = new THREE.Group();
    erBench.position.set(erX, erY, erZ);
    erBench.rotation.y = -Math.PI * 0.35;
    worldRoot.add(erBench);
    worldPropLoader.load('./models/bench.glb', (gltf) => {
      const m = gltf.scene;
      m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      erBench.add(m);
    }, undefined, () => {});
    const erLantern = new THREE.Group();
    erLantern.position.set(erX + 2.2, erY, erZ - 1.4);
    worldRoot.add(erLantern);
    worldPropLoader.load('./models/lantern.glb', (gltf) => {
      const m = gltf.scene;
      m.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      erLantern.add(m);
    }, undefined, () => {});
    placePolyforkProp('pf_ridge_tent.glb', 206, 47, -0.7, 1.45, true);

    // 3. South Ranger Outpost (-42, 218) — Polyfork A-Frame Cabin & Tents
    placePolyforkProp('pf_outpost_cabin.glb', -42, 218, 0.2, 2.8, true);
    placePolyforkProp('pf_dome_tent.glb', -48, 213, 0.55, 1.5, true);
    placePolyforkProp('pf_ridge_tent.glb', -36, 223, -0.45, 1.45, true);

    // Mirror Pond & Backwoods Lake Shoreline Wooden Canoes
    placePolyforkProp('pf_canoe.glb', 26.5, -13.5, 0.8, 1.1, false);
    placePolyforkProp('pf_canoe.glb', 98.5, 84.5, -0.5, 1.1, false);

    // Cabin Campfire Clearing & Trailhead Polyfork Props
    placePolyforkProp('pf_dome_tent.glb', -33, 35, 0.65, 1.5, true);
    placePolyforkProp('pf_sleeping_bag.glb', -32.2, 36.6, 0.65, 0, false);
    placePolyforkProp('pf_camp_stove.glb', -30.5, 38.2, 0.2, 0, false);
    placePolyforkProp('pf_trailhead.glb', -26.5, 41.5, 0.4, 0.4, false);
    placePolyforkProp('pf_trailhead.glb', 22, -200, 0.2, 0.4, false);

    // 4. West Mossy Canyon Arch (-204, -58 & -186, -52)
    for (const [ax, az, s] of [[-204, -58, 3.2], [-186, -52, 2.9]]) {
      const archRock = makeSmoothRock(s);
      archRock.scale.set(1.15, 1.55, 1.05);
      archRock.position.set(ax, getTerrainHeight(ax, az) + s * 0.85, az);
      archRock.castShadow = true;
      archRock.receiveShadow = true;
      worldRoot.add(archRock);
      colliders.push({ x: ax, z: az, r: s * 0.9 });
    }

    // 5. Environmental Storytelling: Outer Trailhead Signposts & Stone Hiker Cairns
    addSignpost(22, -196, 0.3);
    addSignpost(194, 46, -1.1);
    addSignpost(-38, 210, 2.8);
    addSignpost(-190, -48, 1.4);
    for (const [cx, cz] of [[34, -198], [198, 56], [-48, 212], [-188, -60]]) {
      const cy = getTerrainHeight(cx, cz);
      const cairn = new THREE.Group();
      cairn.position.set(cx, cy, cz);
      for (let k = 0; k < 4; k++) {
        const stone = makeSmoothRock(0.32 - k * 0.055);
        stone.scale.set(1.2, 0.62, 1.1);
        stone.position.y = 0.14 + k * 0.21;
        stone.rotation.y = k * 0.9;
        stone.castShadow = true;
        cairn.add(stone);
      }
      worldRoot.add(cairn);
    }

    // 6. Environmental Storytelling: Rare Wildlife Habitat Clues (resting beds, shed antlers/feathers, scratched logs)
    const clueNestMat = new THREE.MeshStandardMaterial({ color: 0x6f5838, roughness: 0.92 });
    const clueBoneMat = new THREE.MeshStandardMaterial({ color: 0xe3dac7, roughness: 0.65 });
    const clueZones = [
      [38, -182], [-162, -46], [190, 62], [-66, -230], [142, -200], [116, 108],
    ];
    for (let i = 0; i < clueZones.length; i++) {
      const [cx, cz] = clueZones[i];
      const cy = getTerrainHeight(cx, cz);
      if (cy < WATER_LEVEL + 0.15) continue;
      const clue = new THREE.Group();
      clue.position.set(cx, cy + 0.02, cz);
      clue.rotation.y = i * 1.15;
      // Pressed dry-leaf resting bed ring
      const bed = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.12, 6, 12), clueNestMat);
      bed.rotation.x = Math.PI * 0.5;
      bed.scale.set(1.25, 0.95, 0.45);
      bed.receiveShadow = true;
      clue.add(bed);
      // Small scratched marker log or shed antler/feather prop
      if (i % 2 === 0) {
        const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.036, 0.58, 6), clueBoneMat);
        antler.position.set(0.28, 0.06, -0.15);
        antler.rotation.z = 1.42;
        antler.rotation.y = 0.4;
        antler.castShadow = true;
        clue.add(antler);
      } else {
        const scratchLog = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.4, 7), darkWoodMat);
        scratchLog.rotation.z = Math.PI * 0.5;
        scratchLog.position.set(0.1, 0.1, 0.5);
        scratchLog.castShadow = true;
        clue.add(scratchLog);
      }
      worldRoot.add(clue);
    }

    // Outdoor Crackling Campfire (Polyfork Stone-Ring Campfire + flickering flames + embers)
    const fireX = -29;
    const fireZ = 39;
    const fireY = getTerrainHeight(fireX, fireZ);
    const fireGroup = placePolyforkProp('pf_campfire.glb', fireX, fireZ, 0.3, 1.05, false);
    const flameUniforms = { uTime: grassUniforms.uTime };
    const flameShaderMat = new THREE.ShaderMaterial({
      uniforms: flameUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float sway = sin(uTime * 10.5 + uv.y * 5.0) * 0.09 * uv.y;
          p.x += sway;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float dx = abs(vUv.x - 0.5) * 2.0;
          float flick = 0.85 + 0.15 * sin(uTime * 17.0 + vUv.y * 8.0) * cos(uTime * 11.3 - vUv.x * 6.0);
          float width = mix(0.88, 0.05, pow(vUv.y, 0.85)) * flick;
          float shape = 1.0 - smoothstep(width * 0.35, width, dx);
          shape *= smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
          vec3 core = vec3(1.0, 0.96, 0.65);
          vec3 mid = vec3(1.0, 0.45, 0.08);
          vec3 tip = vec3(0.85, 0.16, 0.04);
          vec3 col = mix(mix(core, mid, smoothstep(0.08, 0.52, vUv.y)), tip, smoothstep(0.5, 0.95, vUv.y));
          gl_FragColor = vec4(col * 1.35, shape * 0.92);
        }
      `,
    });
    const flameOuter = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.08), flameShaderMat);
    flameOuter.position.y = 0.58;
    const flameInner = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.02), flameShaderMat);
    flameInner.position.y = 0.56;
    flameInner.rotation.y = Math.PI * 0.5;
    fireGroup.add(flameOuter, flameInner);

    // Rising glowing ember sparks above campfire
    const emberCount = 26;
    const emberPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (rand() - 0.5) * 0.55;
      emberPos[i * 3 + 1] = 0.3 + rand() * 2.2;
      emberPos[i * 3 + 2] = (rand() - 0.5) * 0.55;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = new THREE.PointsMaterial({ color: 0xffaa44, size: 0.065, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    emberMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = grassUniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ep = float(gl_VertexID);\ntransformed.y = 0.25 + mod(transformed.y + uTime * 0.85 + ep * 0.13, 2.4);\ntransformed.x += sin(uTime * 2.1 + ep) * 0.14;');
    };
    const emberSparks = new THREE.Points(emberGeo, emberMat);
    fireGroup.add(emberSparks);

    const emberLight = new THREE.PointLight(0xff8e36, 2.2, 16, 1.6);
    emberLight.position.set(0, 0.95, 0);
    fireGroup.add(emberLight);
    nightLights.push(emberLight);

    // Store campfire animation refs & rest interactable
    worldRoot.userData.campfire = { flameOuter, flameInner, emberLight };
    interactables.push({
      id: 'campfire_rest',
      label: 'Warm Up & Rest at Campfire (Time)',
      pos: new THREE.Vector3(fireX, fireY + 0.6, fireZ),
      radius: 3.4,
    });

    // Cabin Wall Photo Frame Gallery (4 slots updated dynamically with your best 3★ photos!)
    const galleryFrames = [];
    const frameSpecs = [
      { pos: [-47.82, CABIN_FLOOR_Y + 1.85, 44.3], rotY: Math.PI * 0.5 },
      { pos: [-47.82, CABIN_FLOOR_Y + 1.85, 47.7], rotY: Math.PI * 0.5 },
      { pos: [-43.6, CABIN_FLOOR_Y + 1.9, 42.18], rotY: 0 },
      { pos: [-41.6, CABIN_FLOOR_Y + 1.9, 42.18], rotY: 0 },
    ];
    const frameWoodMat = new THREE.MeshStandardMaterial({ color: 0x3a2517, roughness: 0.72 });
    for (const spec of frameSpecs) {
      const fGroup = new THREE.Group();
      const border = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.8, 0.06), frameWoodMat);
      fGroup.add(border);
      const artMat = new THREE.MeshBasicMaterial({ color: 0xd8cdb6 });
      const art = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.66), artMat);
      art.position.z = 0.036;
      fGroup.add(art);
      fGroup.position.set(...spec.pos);
      fGroup.rotation.y = spec.rotY;
      worldRoot.add(fGroup);
      galleryFrames.push({ mat: artMat, lastSrc: '' });
    }
    worldRoot.userData.galleryFrames = galleryFrames;

    // Pinewood Valley Story Props: Rustic trail bench by Mirror Pond, porch firewood rack, lantern path posts
    const vBench = new THREE.Group();
    const vSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.56), floorMat);
    vSeat.position.y = 0.48;
    vBench.add(vSeat);
    const vBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.1), floorMat);
    vBack.position.set(0, 0.78, -0.24);
    vBench.add(vBack);
    for (const bx of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.48), darkWoodMat);
      leg.position.set(bx, 0.24, 0);
      vBench.add(leg);
    }
    const benchY = getTerrainHeight(22, -16);
    vBench.position.set(22, benchY, -16);
    vBench.rotation.y = 0.65;
    worldRoot.add(vBench);

    const fwRack = new THREE.Group();
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.68, 7), darkWoodMat);
        log.rotation.x = Math.PI / 2;
        log.position.set((col - 2) * 0.17, 0.1 + row * 0.15, 0);
        fwRack.add(log);
      }
    }
    fwRack.position.set(-37.8, getTerrainHeight(-37.8, 42.1), 42.1);
    worldRoot.add(fwRack);

    const vLampMat = new THREE.MeshBasicMaterial({ color: 0xffdf8c });
    for (const [lx, lz] of [[-35.0, 43.2], [-35.0, 48.8], [-22.5, 36.2], [-17.5, 16.5]]) {
      const ly = getTerrainHeight(lx, lz);
      const lp = new THREE.Group();
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.7, 0.15), darkWoodMat);
      post.position.y = 0.85;
      lp.add(post);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.22), vLampMat);
      head.position.y = 1.82;
      lp.add(head);
      lp.position.set(lx, ly, lz);
      worldRoot.add(lp);
    }

    // Cabin Standing Wall Mirror (Interact with E to customize your character live!)
    const mirrorGroup = new THREE.Group();
    const mirrorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 1.95, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.65 })
    );
    mirrorFrame.position.y = 0.98;
    mirrorGroup.add(mirrorFrame);
    const mirrorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 1.72),
      new THREE.MeshStandardMaterial({ color: 0xbed8e8, roughness: 0.04, metalness: 0.92 })
    );
    mirrorGlass.position.set(0, 0.98, 0.052);
    mirrorGroup.add(mirrorGlass);
    mirrorGroup.position.set(-46.2, CABIN_FLOOR_Y, 42.32);
    worldRoot.add(mirrorGroup);

    interactables.push({
      id: 'mirror',
      label: 'Customize Look (Mirror)',
      pos: new THREE.Vector3(-46.2, CABIN_FLOOR_Y + 1.25, 42.9),
      radius: 3.0,
    });

    // Northern Birch & Autumn Maple Sub-Zone (adds colorful woodland diversity!)
    const birchTrunkMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.85 });
    const autumnGoldMat = new THREE.MeshStandardMaterial({ color: 0xd98e32, roughness: 0.86 });
    const autumnRedMat = new THREE.MeshStandardMaterial({ color: 0xc25438, roughness: 0.86 });
    const birchTrunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.0, 7);
    const birchCrownGeo = new THREE.DodecahedronGeometry(1.0, 1);
    const bTrunkMats = [];
    const bGoldMats = [];
    const bRedMats = [];
    const bDummy = new THREE.Object3D();
    for (let i = 0; i < 24; i++) {
      const bx = -62 + rand() * 58;
      const bz = -92 + rand() * 38;
      if (isDeepWater(bx, bz) || getRoadDistance(bx, bz) < 4.5) continue;
      const by = getTerrainHeight(bx, bz);
      const bh = 4.2 + rand() * 2.4;
      const br = 1.8 + rand() * 0.9;
      bDummy.position.set(bx, by + bh * 0.5, bz);
      bDummy.rotation.set(0, rand() * Math.PI * 2, 0);
      bDummy.scale.set(1, bh, 1);
      bDummy.updateMatrix();
      bTrunkMats.push(bDummy.matrix.clone());

      bDummy.position.set(bx, by + bh + 0.35, bz);
      bDummy.scale.set(br * 1.15, br * 0.85, br * 1.15);
      bDummy.updateMatrix();
      if (i % 2 === 0) bGoldMats.push(bDummy.matrix.clone());
      else bRedMats.push(bDummy.matrix.clone());
      colliders.push({ x: bx, z: bz, r: 0.4 });
    }
    if (bTrunkMats.length) {
      const btInst = new THREE.InstancedMesh(birchTrunkGeo, birchTrunkMat, bTrunkMats.length);
      bTrunkMats.forEach((m, idx) => btInst.setMatrixAt(idx, m));
      btInst.castShadow = true;
      btInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(btInst);
    }
    if (bGoldMats.length) {
      const bgInst = new THREE.InstancedMesh(birchCrownGeo, autumnGoldMat, bGoldMats.length);
      bGoldMats.forEach((m, idx) => bgInst.setMatrixAt(idx, m));
      bgInst.castShadow = true;
      bgInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(bgInst);
    }
    if (bRedMats.length) {
      const brInst = new THREE.InstancedMesh(birchCrownGeo, autumnRedMat, bRedMats.length);
      bRedMats.forEach((m, idx) => brInst.setMatrixAt(idx, m));
      brInst.castShadow = true;
      brInst.instanceMatrix.needsUpdate = true;
      worldRoot.add(brInst);
    }
  }

  // Ambient Butterflies (shared geometries & 3 materials)
  const butterflies = [];
  const bfColors = [0xf5c542, 0xf28599, 0x8bd3f7];
  const bfWingGeo = new THREE.PlaneGeometry(0.14, 0.1);
  const bfMats = bfColors.map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  for (let i = 0; i < 20; i++) {
    const bf = new THREE.Group();
    const wingMat = bfMats[i % bfMats.length];
    const lw = new THREE.Mesh(bfWingGeo, wingMat);
    lw.position.x = -0.07;
    const rw = new THREE.Mesh(bfWingGeo, wingMat);
    rw.position.x = 0.07;
    bf.add(lw, rw);

    const bx = (rand() - 0.5) * 90;
    const bz = biomeId === 'dahariz' ? -45 + rand() * 75 : biomeId === 'darbat' ? -28 + rand() * 64 : (rand() - 0.5) * 90;
    const by = Math.max(WATER_LEVEL + 0.5, getTerrainHeight(bx, bz)) + 1.1;
    bf.position.set(bx, by, bz);
    worldRoot.add(bf);
    butterflies.push({ group: bf, lw, rw, origin: new THREE.Vector3(bx, by, bz), phase: rand() * 10 });
  }

  // Fireflies
  const fireflyCount = 220;
  const ffGeo = new THREE.BufferGeometry();
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffPhases = new Float32Array(fireflyCount);
  for (let i = 0; i < fireflyCount; i++) {
    const x = (rand() - 0.5) * 160;
    const z = biomeId === 'dahariz' ? -48 + rand() * 82 : biomeId === 'darbat' ? -30 + rand() * 70 : (rand() - 0.5) * 160;
    ffPositions[i * 3] = x;
    ffPositions[i * 3 + 1] = Math.max(WATER_LEVEL + 0.5, getTerrainHeight(x, z)) + 0.6 + rand() * 3.8;
    ffPositions[i * 3 + 2] = z;
    ffPhases[i] = rand() * Math.PI * 2;
  }
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  ffGeo.setAttribute('aPhase', new THREE.BufferAttribute(ffPhases, 1));
  const ffMat = new THREE.PointsMaterial({ color: 0xffe885, size: 0.22, transparent: true, opacity: 0.2 });
  ffMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aPhase;\nuniform float uTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += sin(uTime * 1.5 + aPhase) * 0.35;');
  };
  worldRoot.add(new THREE.Points(ffGeo, ffMat));

  // Dynamic Weather System (Rain Streaks + Water Ripples)
  const rainCount = 650;
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (rand() - 0.5) * 68;
    rainPos[i * 3 + 1] = rand() * 24;
    rainPos[i * 3 + 2] = (rand() - 0.5) * 68;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0xd9eef7,
    size: 0.16,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  rainMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         transformed.y = mod(transformed.y - uTime * 24.0 + 2.0, 24.0) - 2.0;`
      );
  };
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.layers.set(1);
  rainPoints.visible = false;
  worldRoot.add(rainPoints);

  const rippleRings = [];
  const rippleGeo = new THREE.RingGeometry(0.18, 0.28, 16);
  rippleGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 14; i++) {
    const rm = new THREE.MeshBasicMaterial({ color: 0xe6f7fc, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(rippleGeo, rm);
    ring.position.set((rand() - 0.5) * 38, WATER_LEVEL + 0.04, (rand() - 0.5) * 38);
    ring.visible = false;
    worldRoot.add(ring);
    rippleRings.push({ mesh: ring, phase: rand() });
  }

  let activeWeatherId = 'clear';
  let activeTimePreset = TIME_PRESETS[1];

  function applyWeather(weatherId) {
    activeWeatherId = weatherId || 'clear';
    rainPoints.visible = activeWeatherId === 'rain';
    for (const r of rippleRings) r.mesh.visible = activeWeatherId === 'rain';
    applyTimePreset(activeTimePreset);
  }

  let baseCabinLightIntensity = 1.6;
  const currentSunDir = new THREE.Vector3(52, 82, 42);
  let targetFogDensity = 0.0020;
  let targetSunIntensity = 2.25;
  let targetHemiIntensity = 0.72;
  let targetFogHeightAmt = 0.24;
  let targetCloudDarken = 1.0;

  function applyTimePreset(preset) {
    activeTimePreset = preset;
    sky.uniforms.topColor.value.setHex(preset.skyTop);
    sky.uniforms.bottomColor.value.setHex(preset.skyHorizon);
    sky.uniforms.sunDir.value.copy(preset.sunPos).normalize();
    sky.uniforms.sunColor.value.setHex(preset.sunColor);
    sky.uniforms.warmAmt.value = preset.id === 'golden' ? 0.95 : preset.id === 'dusk' ? 0.55 : preset.id === 'morning' ? 0.6 : 0.25;
    // Smooth exponential aerial perspective fog (transitions smoothly inside update())
    targetFogDensity = preset.fogDensity || 0.0028;
    if (activeWeatherId === 'mist') targetFogDensity = 0.0115;
    else if (activeWeatherId === 'rain') targetFogDensity = 0.0085;
    if (!scene.fog) scene.fog = new THREE.FogExp2(preset.fog, targetFogDensity);
    else scene.fog.color.setHex(preset.fog);
    sunLight.color.setHex(preset.sunColor);
    targetSunIntensity = activeWeatherId === 'rain' ? preset.sunIntensity * 0.68 : preset.sunIntensity;
    targetCloudDarken = activeWeatherId === 'rain' ? 0.66 : activeWeatherId === 'mist' ? 0.85 : 1.0;
    currentSunDir.copy(preset.sunPos);
    grassUniforms.uSunDir.value.copy(preset.sunPos).normalize();
    grassUniforms.uSunColor.value.setHex(preset.sunColor);
    grassUniforms.uSkyHorizon.value.setHex(preset.skyHorizon);
    grassUniforms.uSkyZenith.value.setHex(preset.skyTop);
    targetFogHeightAmt =
      activeWeatherId === 'mist' ? 0.62 : activeWeatherId === 'rain' ? 0.46 : preset.id === 'morning' || preset.id === 'golden' ? 0.38 : 0.24;
    beamMat.uniforms.uOpacity.value =
      activeWeatherId === 'rain' || preset.id === 'dusk'
        ? 0.0
        : preset.id === 'golden' || preset.id === 'morning'
        ? 0.082
        : 0.038;
    sunLight.position.copy(currentSunDir);
    sunDisc.position.copy(preset.sunPos).normalize().multiplyScalar(540);
    sunDisc.material.color.setHex(preset.sunColor);
    sunHalo.position.copy(sunDisc.position);
    sunHalo.material.color.setHex(preset.sunColor);
    sunHalo.material.opacity = preset.id === 'golden' ? 0.85 : preset.id === 'dusk' ? 0.45 : 0.55;
    starMat.opacity = preset.id === 'dusk' ? 0.85 : preset.id === 'golden' ? 0.22 : 0.0;
    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;
    ffMat.opacity = preset.fireflyOpacity;
    sky.uniforms.cloudColor.value.setHex(preset.cloudColor);
    baseCabinLightIntensity = 1.6 + preset.nightFactor * 2.4;
    for (const nl of nightLights) {
      nl.intensity = baseCabinLightIntensity;
    }
  }

  // Overhead Drifting V-Formation Bird Flock (adds living sky depth)
  const birdFlockGroup = new THREE.Group();
  const flockBirds = [];
  const flockBirdMat = new THREE.MeshBasicMaterial({ color: 0x263138, side: THREE.DoubleSide });
  const flockWingGeo = new THREE.PlaneGeometry(0.75, 0.28);
  for (let i = 0; i < 7; i++) {
    const rank = Math.ceil(i / 2);
    const side = i === 0 ? 0 : (i % 2 === 1 ? -1 : 1);
    const bg = new THREE.Group();
    const lw = new THREE.Mesh(flockWingGeo, flockBirdMat);
    lw.position.x = -0.34;
    lw.rotation.x = -Math.PI * 0.5;
    const rw = new THREE.Mesh(flockWingGeo, flockBirdMat);
    rw.position.x = 0.34;
    rw.rotation.x = -Math.PI * 0.5;
    bg.add(lw, rw);
    bg.position.set(side * rank * 2.2, (rand() - 0.5) * 0.8, -rank * 1.9);
    birdFlockGroup.add(bg);
    flockBirds.push({ lw, rw, phase: i * 0.55 });
  }
  birdFlockGroup.position.set(-120, 48, -60);
  worldRoot.add(birdFlockGroup);

  // Leaping River Trout & Water Ripples (adds living motion to Mirror Pond & Creek)
  const leapingFish = [];
  if (biomeId === 'valley' || biomeId === 'darbat') {
    const fishBodyGeo = new THREE.SphereGeometry(0.08, 10, 8);
    fishBodyGeo.scale(0.55, 0.85, 2.4);
    const fishTailGeo = new THREE.ConeGeometry(0.07, 0.14, 4);
    fishTailGeo.rotateX(Math.PI * 0.5);
    fishTailGeo.scale(0.24, 1.0, 1.1);
    const fishMat = new THREE.MeshStandardMaterial({ color: 0x769aa8, roughness: 0.24, metalness: 0.55 });
    const fishRippleGeo = new THREE.RingGeometry(0.14, 0.22, 14);
    fishRippleGeo.rotateX(-Math.PI / 2);
    const spots = biomeId === 'darbat'
      ? [[2, -6], [-4, -10], [5, -14]]
      : [[POND_CENTER.x - 6, POND_CENTER.y + 4], [POND_CENTER.x + 8, POND_CENTER.y - 5], [-8, 6], [108, 90], [2, 12]];
    for (let i = 0; i < spots.length; i++) {
      const [fx, fz] = spots[i];
      const fg = new THREE.Group();
      const body = new THREE.Mesh(fishBodyGeo, fishMat);
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0, -0.18);
      const tail = new THREE.Mesh(fishTailGeo, fishMat);
      tail.position.set(0, 0, -0.06);
      tailPivot.add(tail);
      fg.add(body, tailPivot);
      fg.visible = false;
      worldRoot.add(fg);
      const rm = new THREE.MeshBasicMaterial({ color: 0xe6f7fc, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
      const rp = new THREE.Mesh(fishRippleGeo, rm);
      rp.position.set(fx, WATER_LEVEL + 0.03, fz);
      rp.visible = false;
      worldRoot.add(rp);
      leapingFish.push({ mesh: fg, tailPivot, ripple: rp, rippleMat: rm, x: fx, z: fz, phase: i * 1.37, cycleLen: 5.5 + i * 0.8 });
    }
  }

  function setGraphicsQuality(mode) {
    waterMat.opacity = biomeId === 'darbat' ? 0.64 : 0.58;
  }

  function update(dt, elapsed, focusPos) {
    grassUniforms.uTime.value = elapsed;
    sky.uniforms.uTime.value = elapsed;
    waterNormalTex.offset.x = elapsed * 0.026;
    waterNormalTex.offset.y = elapsed * 0.018;
    water.position.y = WATER_LEVEL + Math.sin(elapsed * 1.4) * 0.02;
    if (valleyLakeWater) valleyLakeWater.position.y = water.position.y;
    // Dynamic weather transition smoothing + passing cloud-shadow modulation
    const tr = Math.min(1, dt * 1.4);
    if (scene.fog) scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, targetFogDensity, tr);
    grassUniforms.uFogHeightAmt.value = THREE.MathUtils.lerp(grassUniforms.uFogHeightAmt.value, targetFogHeightAmt, tr);
    const cloudMod = (0.88 + 0.12 * Math.sin(elapsed * 0.14) * Math.cos(elapsed * 0.073)) * targetCloudDarken;
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, targetSunIntensity * cloudMod, tr);
    targetHemiIntensity = activeTimePreset.hemiIntensity;
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, targetHemiIntensity * (0.94 + 0.06 * cloudMod), tr);
    // Advance overhead V-formation bird flock
    birdFlockGroup.position.x += dt * 7.8;
    birdFlockGroup.position.z += Math.sin(elapsed * 0.12) * dt * 1.2;
    if (birdFlockGroup.position.x > 180) {
      birdFlockGroup.position.x = -180;
      birdFlockGroup.position.z = -90 + Math.sin(elapsed) * 70;
    }
    for (const fb of flockBirds) {
      const fl = Math.sin(elapsed * 6.5 + fb.phase) * 0.52;
      fb.lw.rotation.z = fl;
      fb.rw.rotation.z = -fl;
    }
    if (cabinLight) {
      cabinLight.intensity = baseCabinLightIntensity + Math.sin(elapsed * 7.5) * 0.16;
    }
    const cf = worldRoot.userData.campfire;
    if (cf) {
      const flick = Math.sin(elapsed * 12.5) * 0.08 + Math.cos(elapsed * 19.3) * 0.05;
      cf.flameOuter.scale.set(1 + flick * 0.7, 1 + flick * 1.4, 1 - flick * 0.6);
      cf.flameInner.scale.set(1 - flick * 0.5, 1 + flick * 1.8, 1 + flick * 0.5);
      cf.emberLight.intensity = baseCabinLightIntensity * 1.45 + Math.sin(elapsed * 14.0) * 0.45;
    }

    for (const wm of waveMeshes) {
      const cycle = (elapsed * 0.22 + wm.phase) % 1;
      wm.mesh.position.z = wm.baseZ - cycle * 4.5;
      wm.mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.55;
    }

    for (const ws of waterfallSheets) {
      ws.mesh.material.opacity = 0.72 + Math.sin(elapsed * 4.6 + ws.phase) * 0.12;
      ws.mesh.position.y = ws.baseY + Math.sin(elapsed * 5.2 + ws.phase) * 0.08;
    }
    if (waterfallMist) {
      waterfallMist.position.y = Math.sin(elapsed * 0.9) * 0.45;
      waterfallMist.rotation.y = Math.sin(elapsed * 0.25) * 0.04;
    }

    if (focusPos) {
      beamGroup.position.set(focusPos.x, 0, focusPos.z);
      beamGroup.rotation.set(
        THREE.MathUtils.clamp(-grassUniforms.uSunDir.value.z * 0.38, -0.45, 0.45),
        0,
        THREE.MathUtils.clamp(grassUniforms.uSunDir.value.x * 0.38, -0.45, 0.45)
      );
      dustPoints.position.set(focusPos.x, 0, focusPos.z);
      sky.mesh.position.set(focusPos.x, 0, focusPos.z);
      stars.position.set(focusPos.x, 0, focusPos.z);
      sunDisc.position.copy(currentSunDir).normalize().multiplyScalar(540).add(sky.mesh.position);
      sunHalo.position.copy(sunDisc.position);
      const sx = Math.round(focusPos.x * 2) * 0.5;
      const sz = Math.round(focusPos.z * 2) * 0.5;
      sunLight.target.position.set(sx, 0, sz);
      sunLight.position.set(sx + currentSunDir.x, currentSunDir.y, sz + currentSunDir.z);

      if (rainPoints.visible) {
        rainPoints.position.set(focusPos.x, Math.max(0, focusPos.y - 4), focusPos.z);
      }
      if (activeWeatherId === 'rain') {
        for (const r of rippleRings) {
          const cyc = (elapsed * 0.95 + r.phase) % 1;
          r.mesh.scale.setScalar(0.5 + cyc * 3.8);
          r.mesh.material.opacity = (1 - cyc) * 0.45;
        }
      }
    }

    for (let i = 0; i < leapingFish.length; i++) {
      const lf = leapingFish[i];
      const cyc = ((elapsed + lf.phase) % lf.cycleLen) / lf.cycleLen;
      if (cyc < 0.22) {
        const u = cyc / 0.22;
        lf.mesh.visible = true;
        lf.mesh.position.set(lf.x + (u - 0.5) * 1.4, WATER_LEVEL - 0.1 + Math.sin(u * Math.PI) * 0.95, lf.z);
        lf.mesh.rotation.set(-Math.cos(u * Math.PI) * 0.85, Math.PI * 0.5, 0);
        lf.tailPivot.rotation.y = Math.sin(elapsed * 26.0 + lf.phase) * 0.48;
        lf.ripple.visible = false;
      } else if (cyc < 0.42) {
        lf.mesh.visible = false;
        const ru = (cyc - 0.22) / 0.20;
        lf.ripple.visible = true;
        lf.ripple.scale.setScalar(0.8 + ru * 3.4);
        lf.rippleMat.opacity = (1 - ru) * 0.5;
      } else {
        lf.mesh.visible = false;
        lf.ripple.visible = false;
      }
    }

    for (const b of butterflies) {
      const t = elapsed + b.phase;
      b.group.position.x = b.origin.x + Math.sin(t * 0.7) * 2.5;
      b.group.position.z = b.origin.z + Math.cos(t * 0.55) * 2.5;
      b.group.position.y = b.origin.y + Math.sin(t * 2.3) * 0.35;
      const flap = Math.sin(t * 16) * 0.75;
      b.lw.rotation.y = flap;
      b.rw.rotation.y = -flap;
    }
  }

  // Spatial hash grid for O(1) collider lookups
  const COLLIDER_CELL = 12;
  const colliderGrid = new Map();
  let gridBuiltCount = 0;
  function rebuildColliderGrid() {
    colliderGrid.clear();
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      const cx = Math.floor(c.x / COLLIDER_CELL);
      const cz = Math.floor(c.z / COLLIDER_CELL);
      const key = ((cx + 512) << 12) | (cz + 512);
      let bucket = colliderGrid.get(key);
      if (!bucket) {
        bucket = [];
        colliderGrid.set(key, bucket);
      }
      bucket.push(c);
    }
    gridBuiltCount = colliders.length;
  }
  function queryColliders(x, z, radius, out = []) {
    if (gridBuiltCount !== colliders.length) rebuildColliderGrid();
    out.length = 0;
    const minCx = Math.floor((x - radius) / COLLIDER_CELL);
    const maxCx = Math.floor((x + radius) / COLLIDER_CELL);
    const minCz = Math.floor((z - radius) / COLLIDER_CELL);
    const maxCz = Math.floor((z + radius) / COLLIDER_CELL);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const bucket = colliderGrid.get(((cx + 512) << 12) | (cz + 512));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) out.push(bucket[i]);
      }
    }
    return out;
  }

  function dispose() {
    scene.remove(worldRoot);
    const dispMat = (m) => {
      if (!m) return;
      ['map', 'normalMap', 'bumpMap', 'roughnessMap', 'emissiveMap', 'alphaMap'].forEach((k) => m[k]?.dispose?.());
      m.dispose?.();
    };
    worldRoot.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(dispMat);
        else dispMat(obj.material);
      }
    });
  }

  applyTimePreset(TIME_PRESETS[1]);

  function updateGalleryFrames(album) {
    const frames = worldRoot.userData.galleryFrames;
    if (!frames || !album) return;
    const topShots = Object.values(album)
      .filter((e) => e && typeof e.photo === 'string' && e.photo.startsWith('data:image/'))
      .sort((a, b) => (b.stars || 0) * 1000 + (b.points || 0) - ((a.stars || 0) * 1000 + (a.points || 0)))
      .slice(0, frames.length);
    frames.forEach((f, idx) => {
      const shot = topShots[idx];
      if (!shot || shot.photo === f.lastSrc) return;
      f.lastSrc = shot.photo;
      const img = new Image();
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        if (f.mat.map) f.mat.map.dispose();
        f.mat.map = tex;
        f.mat.color.setHex(0xffffff);
        f.mat.needsUpdate = true;
      };
      img.src = shot.photo;
    });
  }

  return {
    biomeId,
    colliders,
    queryColliders,
    wallBoxes,
    perches,
    interactables,
    turtleRockPos,
    hawkRockPos,
    lilyPadPositions,
    logSpots,
    wadingSpots,
    shoreSpots,
    laptopLidPivot,
    laptopScreenMat,
    applyTimePreset,
    applyWeather,
    setGraphicsQuality,
    updateGalleryFrames,
    update,
    dispose,
  };
}
