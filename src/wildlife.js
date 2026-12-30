import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  getTerrainHeight,
  isDeepWater,
  POND_CENTER,
  POND_RADIUS,
  WATER_LEVEL,
} from './world.js';

const wildlifeLoader = new GLTFLoader();

export const SPECIES_CATALOG = [
  // Pinewood Valley (20 Species)
  { id: 'fox', biome: 'valley', name: 'Red Fox', rarity: 'Uncommon', basePay: 36, description: 'Nimble forest hunter with a russet coat and white-tipped brush tail.' },
  { id: 'deer', biome: 'valley', name: 'White-tailed Deer', rarity: 'Common', basePay: 24, description: 'Graceful meadow grazer. Approach quietly—it bolts if startled!' },
  { id: 'moose', biome: 'valley', name: 'Woodland Moose', rarity: 'Rare', basePay: 72, description: 'Towering antlered giant grazing near the misty creekside.' },
  { id: 'bear', biome: 'valley', name: 'Black Bear', rarity: 'Rare', basePay: 78, description: 'Powerful woodland forager wandering the deep pine ridge.' },
  { id: 'wolf', biome: 'valley', name: 'Gray Wolf', rarity: 'Rare', basePay: 82, description: 'Elusive timber wolf patrolling the quiet northern pine forest.' },
  { id: 'badger', biome: 'valley', name: 'American Badger', rarity: 'Uncommon', basePay: 40, description: 'Stocky striped burrower foraging near rocky ridge boulders.' },
  { id: 'raccoon', biome: 'valley', name: 'Raccoon', rarity: 'Uncommon', basePay: 32, description: 'Masked bandit foraging along the creek bank and cabin clearing.' },
  { id: 'squirrel', biome: 'valley', name: 'Red Squirrel', rarity: 'Common', basePay: 20, description: 'Quick woodland acrobat scampering across fallen mossy logs.' },
  { id: 'rabbit', biome: 'valley', name: 'Cottontail Rabbit', rarity: 'Common', basePay: 18, description: 'Soft-furred hopper nibbling clover near the cabin and trails.' },
  { id: 'duck', biome: 'valley', name: 'Mallard Duck', rarity: 'Common', basePay: 22, description: 'Emerald-headed dabbler gliding across Mirror Pond.' },
  { id: 'swan', biome: 'valley', name: 'Mute Swan', rarity: 'Uncommon', basePay: 45, description: 'Elegant snow-white swimmer with a graceful S-curved neck.' },
  { id: 'heron', biome: 'valley', name: 'Great Blue Heron', rarity: 'Uncommon', basePay: 48, description: 'Tall patient wader stalking fish in ponds and creeks.' },
  { id: 'kingfisher', biome: 'valley', name: 'Belted Kingfisher', rarity: 'Uncommon', basePay: 44, description: 'Crested slate-blue fisher watching creeks from rails and branches.' },
  { id: 'cardinal', biome: 'valley', name: 'Scarlet Cardinal', rarity: 'Uncommon', basePay: 34, description: 'Bright crimson songbird hopping between boulders and pine boughs.' },
  { id: 'bluebird', biome: 'valley', name: 'Eastern Bluebird', rarity: 'Uncommon', basePay: 36, description: 'Cobalt-blue and chestnut songbird flitting along posts and perches.' },
  { id: 'owl', biome: 'valley', name: 'Barn Owl', rarity: 'Rare', basePay: 65, description: 'Heart-faced nocturnal watcher resting high in tall pine branches.' },
  { id: 'hawk', biome: 'valley', name: 'Red-tailed Hawk', rarity: 'Rare', basePay: 70, description: 'Raptor perching on ridges and riding shifting valley thermals.' },
  { id: 'eagle', biome: 'valley', name: 'Bald Eagle', rarity: 'Rare', basePay: 88, description: 'Majestic white-headed raptor soaring high above Mirror Pond.' },
  { id: 'turtle', biome: 'valley', name: 'Painted Turtle', rarity: 'Uncommon', basePay: 30, description: 'Sunbather resting on the warm flat stones of Mirror Pond.' },
  { id: 'frog', biome: 'valley', name: 'Bullfrog', rarity: 'Common', basePay: 22, description: 'Emerald pond dweller perched atop floating lily pads.' },

  // Khor Al Dahariz, Salalah, Oman (15 Species)
  { id: 'flamingo', biome: 'dahariz', name: 'Greater Flamingo', rarity: 'Rare', basePay: 76, description: 'Iconic rose-pink wader filtering shrimp in the shallow Salalah lagoon.' },
  { id: 'spoonbill', biome: 'dahariz', name: 'Eurasian Spoonbill', rarity: 'Rare', basePay: 74, description: 'Snow-white khawr visitor sweeping its flat spoon-shaped bill side to side.' },
  { id: 'ibis', biome: 'dahariz', name: 'Glossy Ibis', rarity: 'Uncommon', basePay: 48, description: 'Bronze-plumaged wader probing tidal mudflats with a curved scimitar bill.' },
  { id: 'egret', biome: 'dahariz', name: 'Great White Egret', rarity: 'Uncommon', basePay: 44, description: 'Luminous white heron poised along the brackish mangroves of Khor Al Dahariz.' },
  { id: 'greyheron', biome: 'dahariz', name: 'Grey Heron', rarity: 'Common', basePay: 36, description: 'Tall coastal stalker watching mullet in the khawr channel and reed beds.' },
  { id: 'reefheron', biome: 'dahariz', name: 'Western Reef Heron', rarity: 'Uncommon', basePay: 46, description: 'Dark slate-grey coastal heron with yellow feet hunting along khawr reeds.' },
  { id: 'stilt', biome: 'dahariz', name: 'Black-winged Stilt', rarity: 'Uncommon', basePay: 42, description: 'Sleek black-and-white wader stepping gracefully on impossibly long pink legs.' },
  { id: 'crabplover', biome: 'dahariz', name: 'Crab-plover', rarity: 'Rare', basePay: 78, description: 'Dhofar coastal specialty in crisp black-and-white with a heavy crab-crushing bill.' },
  { id: 'plover', biome: 'dahariz', name: 'Kentish Plover', rarity: 'Common', basePay: 24, description: 'Quick sand-colored shorebird darting along the surf edge of Dahariz Beach.' },
  { id: 'shoveler', biome: 'dahariz', name: 'Northern Shoveler', rarity: 'Common', basePay: 28, description: 'Winter-visiting duck with emerald head and broad spatulate bill dabbling in the khawr.' },
  { id: 'gull', biome: 'dahariz', name: 'Slender-billed Gull', rarity: 'Common', basePay: 28, description: 'Graceful rose-breasted coastal gull gliding over the Arabian Sea lagoon.' },
  { id: 'tern', biome: 'dahariz', name: 'Caspian Tern', rarity: 'Uncommon', basePay: 46, description: 'Sleek black-capped seabird with a bright coral-red bill diving over surf.' },
  { id: 'omanikingfisher', biome: 'dahariz', name: 'White-breasted Kingfisher', rarity: 'Uncommon', basePay: 48, description: 'Electric turquoise and chestnut kingfisher perched on bridge rails and farm walls.' },
  { id: 'osprey', biome: 'dahariz', name: 'Osprey', rarity: 'Rare', basePay: 86, description: 'Coastal fish-hawk with a dark bandit eye-stripe soaring above the khawr.' },
  { id: 'arabianfox', biome: 'dahariz', name: 'Arabian Red Fox', rarity: 'Uncommon', basePay: 54, description: 'Slender sandy-coated fox with oversized ears prowling the coastal palm dunes.' },
  // Iconic Oman Mountain & Coastal Additions (4 Species — 39 Total!)
  { id: 'leopard', biome: 'darbat', name: 'Arabian Leopard', rarity: 'Legendary', basePay: 185, description: 'Ultra-rare golden spotted ghost of the Dhofar limestone cliffs above Wadi Darbat.' },
  { id: 'ibex', biome: 'darbat', name: 'Nubian Ibex', rarity: 'Rare', basePay: 96, description: 'Sure-footed mountain goat sporting massive backward-sweeping ridged scimitar horns.' },
  { id: 'camel', biome: 'darbat', name: 'Dromedary Camel', rarity: 'Uncommon', basePay: 62, description: 'Tall desert ship grazing the Khareef hills of Wadi Darbat and coastal sandbars.' },
  { id: 'seaturtle', biome: 'dahariz', name: 'Green Sea Turtle', rarity: 'Rare', basePay: 88, description: 'Graceful marine reptile resting and gliding in the shallow surf of Khor Al Dahariz.' },
  // New Sculta Wildlife Additions (43 Total!)
  { id: 'lynx', biome: 'valley', name: 'Canada Lynx', rarity: 'Rare', basePay: 84, description: 'Elusive snowshoe-pawed wildcat with tufted ears stalking the northern pine ridges.' },
  { id: 'otter', biome: 'valley', name: 'River Otter', rarity: 'Uncommon', basePay: 46, description: 'Sleek whiskered swimmer sliding along the mossy banks of Mirror Pond.' },
  { id: 'oryx', biome: 'darbat', name: 'Arabian Oryx', rarity: 'Rare', basePay: 98, description: 'Iconic snow-white desert antelope with a dark face mask and twin spear-like horns.' },
  { id: 'caracal', biome: 'dahariz', name: 'Desert Caracal', rarity: 'Rare', basePay: 92, description: 'Agile tawny wildcat with tall jet-black ear tufts prowling the palm dunes.' },
  // Open-World Expansion Wildlife (47 Total!)
  { id: 'snowyowl', biome: 'valley', name: 'Snowy Owl', rarity: 'Rare', basePay: 86, description: 'Ghost-white northern owl with golden eyes perched near quiet outer ridge clearings.' },
  { id: 'redstag', biome: 'valley', name: 'Red Stag', rarity: 'Rare', basePay: 94, description: 'Crowned woodland stag with wide branching antlers roaming the deep backwoods.' },
  { id: 'jackal', biome: 'dahariz', name: 'Golden Jackal', rarity: 'Uncommon', basePay: 58, description: 'Agile dusk-prowling coastal canid trotting across the outer dunes and khawr flats.' },
  { id: 'pelican', biome: 'darbat', name: 'Dalmatian Pelican', rarity: 'Rare', basePay: 90, description: 'Giant pale waterbird with a warm amber throat pouch resting along the Wadi Darbat lagoon.' },
];

const MAT_CACHE = new Map();
function mat(color, roughness = 0.78) {
  const key = `${color}_${roughness}`;
  let m = MAT_CACHE.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness });
    MAT_CACHE.set(key, m);
  }
  return m;
}

const EYE_MAT = new THREE.MeshStandardMaterial({ color: 0x11100e, roughness: 0.06, metalness: 0.15 });
const EYE_RING_MAT = new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.65 });
const EYE_GLINT_MAT = new THREE.MeshBasicMaterial({ color: 0xffffff });

function addEyes(parent, xOffset, y, z, radius = 0.028) {
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.18, 10, 8), EYE_RING_MAT);
    ring.scale.set(1.0, 1.0, 0.72);
    ring.position.set(s * xOffset, y, z - radius * 0.18);
    parent.add(ring);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), EYE_MAT);
    eye.position.set(s * xOffset, y, z);
    parent.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.28, 6, 6), EYE_GLINT_MAT);
    glint.position.set(s * (xOffset + radius * 0.22), y + radius * 0.32, z + radius * 0.78);
    parent.add(glint);
  }
}

function makeLegPivot(lx, height, lz, rTop, rBot, legMat, pawMat = legMat) {
  const pivot = new THREE.Group();
  pivot.position.set(lx, height, lz);

  const upperH = height * 0.52;
  const lowerH = height * 0.48;
  const thigh = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 1.25, rTop * 0.85, upperH, 10), legMat);
  thigh.position.y = -upperH * 0.5;
  thigh.castShadow = true;
  pivot.add(thigh);

  const shin = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.8, rBot, lowerH, 10), legMat);
  shin.position.y = -upperH - lowerH * 0.5;
  shin.castShadow = true;
  pivot.add(shin);

  const paw = new THREE.Mesh(new THREE.SphereGeometry(rBot * 1.28, 8, 6), pawMat);
  paw.scale.set(1.0, 0.55, 1.35);
  paw.position.set(0, -height + rBot * 0.35, rBot * 0.35);
  pivot.add(paw);

  return pivot;
}

function makeBirdBodyGeo(radius = 0.2, length = 0.56) {
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = tail tip (-Z), 1 = chest front (+Z)
    const y = (t - 0.48) * length;
    // Smooth avian teardrop: narrow tail taper, plump chest, rounded front
    const r = radius * Math.sin(Math.pow(t, 0.72) * Math.PI) * (0.72 + 0.36 * t);
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.rotateX(Math.PI / 2);
  return geo;
}

function makeTailFan(width, length, matRef) {
  const tail = new THREE.Mesh(new THREE.ConeGeometry(width * 0.55, length, 10), matRef);
  tail.rotation.x = -Math.PI / 2;
  tail.scale.set(1.0, 1.0, 0.22);
  return tail;
}

function makeWingPivot(side, shoulderX, shoulderY, shoulderZ, span, chord, wingMat, tipMat = wingMat) {
  const pivot = new THREE.Group();
  pivot.position.set(side * shoulderX, shoulderY, shoulderZ);

  const innerSpan = span * 0.56;
  const outerSpan = span * 0.44;

  // Smooth sculpted inner airfoil (no blocky rectangles)
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), wingMat);
  inner.scale.set(innerSpan, 0.055, chord * 0.92);
  inner.position.set(side * innerSpan * 0.46, 0.005, -chord * 0.08);
  inner.castShadow = true;
  pivot.add(inner);

  // Swept sculpted outer wing blade
  const outer = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), tipMat);
  outer.scale.set(outerSpan, 0.036, chord * 0.62);
  outer.position.set(side * (innerSpan * 0.88 + outerSpan * 0.42), -0.002, -chord * 0.18);
  outer.rotation.y = -side * 0.22;
  outer.castShadow = true;
  pivot.add(outer);

  // Tapered primary flight feather tips
  for (let f = 0; f < 3; f++) {
    const fLen = outerSpan * (0.48 - f * 0.08);
    const feather = new THREE.Mesh(new THREE.ConeGeometry(chord * 0.085, fLen, 6), tipMat);
    feather.rotation.z = -side * Math.PI * 0.5;
    feather.rotation.y = -side * (0.18 + f * 0.14);
    feather.scale.set(0.35, 1.0, 1.0);
    feather.position.set(
      side * (innerSpan + outerSpan * (0.72 - f * 0.1)),
      -0.004,
      -chord * (0.12 + f * 0.13)
    );
    pivot.add(feather);
  }

  return pivot;
}

function buildArabianLeopard() {
  const g = new THREE.Group();
  const coat = mat(0xd8b473, 0.8);
  const cream = mat(0xf2e4c7, 0.84);
  const spotMat = mat(0x3a2a1d, 0.86);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.92, 10, 16), coat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.58;
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.72, 6, 12), cream);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, 0.48, 0.02);
  g.add(belly);

  for (const [sx, sy, sz] of [
    [-0.22, 0.64, 0.25], [0.22, 0.64, 0.22], [-0.23, 0.6, -0.05], [0.23, 0.62, -0.08],
    [-0.21, 0.64, -0.32], [0.21, 0.64, -0.3], [0, 0.79, 0.12], [0, 0.8, -0.18],
  ]) {
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 7, 6), spotMat);
    spot.scale.set(0.45, 0.9, 1.0);
    spot.position.set(sx, sy, sz);
    g.add(spot);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.76, 0.6);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 12), coat);
  head.scale.set(1.02, 0.88, 1.06);
  head.castShadow = true;
  headGroup.add(head);

  const muzzle = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.1, 8, 10), cream);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, -0.05, 0.16);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), spotMat);
  nose.position.set(0, -0.03, 0.24);
  headGroup.add(nose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), coat);
    ear.position.set(s * 0.12, 0.15, -0.01);
    headGroup.add(ear);
  }
  addEyes(headGroup, 0.085, 0.04, 0.145, 0.025);
  g.add(headGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.6, -0.52);
  const tCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.08, -0.22),
    new THREE.Vector3(0, -0.02, -0.46),
    new THREE.Vector3(0, 0.18, -0.62),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 12, 0.042, 8, false), coat);
  tail.castShadow = true;
  tailGroup.add(tail);
  g.add(tailGroup);

  const legs = [];
  for (const [lx, lz] of [[-0.14, 0.36], [0.14, 0.36], [-0.14, -0.36], [0.14, -0.36]]) {
    const leg = makeLegPivot(lx, 0.48, lz, 0.06, 0.046, coat, cream);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, tailGroup, legs, centerOffset: 0.68 };
}

function buildNubianIbex() {
  const g = new THREE.Group();
  const coat = mat(0xb5956b, 0.84);
  const cream = mat(0xebe0c9, 0.86);
  const dark = mat(0x2d241c, 0.86);
  const hornMat = mat(0x4a3f34, 0.72);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.68, 8, 14), coat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.82;
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.56, 6, 10), cream);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, 0.7, 0);
  g.add(belly);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.98, 0.42);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.42, 10), coat);
  neck.rotation.x = 0.32;
  neck.position.set(0, 0.16, 0.08);
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), coat);
  head.scale.set(0.85, 0.88, 1.32);
  head.position.set(0, 0.38, 0.22);
  head.castShadow = true;
  headGroup.add(head);

  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 7), dark);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.23, 0.28);
  headGroup.add(beard);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 8), coat);
    ear.position.set(s * 0.12, 0.45, 0.12);
    ear.rotation.z = -s * 0.55;
    headGroup.add(ear);

    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.06, 0.48, 0.18),
      new THREE.Vector3(s * 0.16, 0.78, 0.06),
      new THREE.Vector3(s * 0.22, 0.96, -0.22),
      new THREE.Vector3(s * 0.2, 0.82, -0.52),
    ]);
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hCurve, 14, 0.028, 7, false), hornMat);
    horn.castShadow = true;
    headGroup.add(horn);
  }
  addEyes(headGroup, 0.11, 0.41, 0.28, 0.024);
  g.add(headGroup);

  const legs = [];
  for (const [lx, lz] of [[-0.16, 0.32], [0.16, 0.32], [-0.16, -0.32], [0.16, -0.32]]) {
    const leg = makeLegPivot(lx, 0.66, lz, 0.05, 0.038, dark, cream);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, legs, centerOffset: 0.95 };
}

function buildCamel() {
  const g = new THREE.Group();
  const sand = mat(0xcba675, 0.88);
  const dark = mat(0x7c5d3a, 0.88);
  const padMat = mat(0x4f3d2b, 0.9);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.96, 10, 14), sand);
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.48;
  body.castShadow = true;
  g.add(body);

  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 12), sand);
  hump.scale.set(0.84, 1.08, 1.05);
  hump.position.set(0, 1.96, -0.04);
  hump.castShadow = true;
  g.add(hump);

  const humpCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), dark);
  humpCap.scale.set(0.95, 0.65, 1.15);
  humpCap.position.set(0, 2.34, -0.04);
  g.add(humpCap);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0.68);
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.1, 0.34),
    new THREE.Vector3(0, 0.32, 0.56),
    new THREE.Vector3(0, 0.72, 0.62),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.16, 10, false), sand);
  neck.castShadow = true;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.32, 8, 12), sand);
  head.rotation.x = Math.PI / 2.05;
  head.position.set(0, 0.78, 0.8);
  head.castShadow = true;
  headGroup.add(head);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), sand);
    ear.position.set(s * 0.13, 0.9, 0.66);
    headGroup.add(ear);
  }
  addEyes(headGroup, 0.13, 0.84, 0.79, 0.028);
  g.add(headGroup);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.042, 0.58, 7), dark);
  tail.position.set(0, 1.24, -0.78);
  tail.rotation.x = -0.15;
  g.add(tail);

  const legs = [];
  for (const [lx, lz] of [[-0.24, 0.44], [0.24, 0.44], [-0.24, -0.44], [0.24, -0.44]]) {
    const leg = makeLegPivot(lx, 1.28, lz, 0.072, 0.056, sand, padMat);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, legs, centerOffset: 1.55 };
}

function buildSeaTurtle() {
  const g = new THREE.Group();
  const shellMat = mat(0x3f5e43, 0.58);
  const rimMat = mat(0x6c7c56, 0.72);
  const skinMat = mat(0x7c8f68, 0.72);

  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), shellMat);
  shell.scale.set(1.0, 0.58, 1.28);
  shell.position.y = 0.08;
  shell.castShadow = true;
  g.add(shell);

  const plastron = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.36, 0.06, 14), rimMat);
  plastron.scale.set(1.0, 1.0, 1.25);
  plastron.position.y = 0.06;
  g.add(plastron);

  for (const s of [-1, 1]) {
    const front = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), skinMat);
    front.scale.set(1.45, 0.16, 0.48);
    front.position.set(s * 0.46, 0.06, 0.22);
    front.rotation.y = -s * 0.48;
    g.add(front);

    const rear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), skinMat);
    rear.scale.set(1.0, 0.15, 0.65);
    rear.position.set(s * 0.28, 0.05, -0.44);
    rear.rotation.y = s * 0.45;
    g.add(rear);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.12, 0.52);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), skinMat);
  head.scale.set(0.88, 0.78, 1.24);
  headGroup.add(head);
  addEyes(headGroup, 0.075, 0.03, 0.09, 0.02);
  g.add(headGroup);

  return { group: g, headGroup, centerOffset: 0.22 };
}

function buildFox(furHex = 0xd15d24, earScale = 1.0) {
  const g = new THREE.Group();
  const orange = mat(furHex, 0.8);
  const cream = mat(0xf5ead7, 0.85);
  const dark = mat(0x261e19, 0.85);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 8, 14), orange);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.45;
  body.castShadow = true;
  g.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), cream);
  chest.scale.set(0.85, 0.9, 1.0);
  chest.position.set(0, 0.43, 0.3);
  g.add(chest);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.65, 0.44);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), orange);
  head.scale.set(0.95, 0.88, 1.08);
  head.castShadow = true;
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 12), orange);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.04, 0.22);
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), dark);
  nose.position.set(0, -0.04, 0.35);
  headGroup.add(nose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.068 * earScale, 0.19 * earScale, 10), orange);
    ear.position.set(s * 0.1, 0.18 * earScale, -0.02);
    ear.rotation.z = -s * 0.16;
    headGroup.add(ear);

    const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.03 * earScale, 0.065 * earScale, 8), dark);
    earTip.position.set(s * 0.115, 0.245 * earScale, -0.02);
    earTip.rotation.z = -s * 0.16;
    headGroup.add(earTip);

    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.036 * earScale, 0.12 * earScale, 8), cream);
    innerEar.position.set(s * 0.1, 0.17 * earScale, 0.012);
    innerEar.rotation.z = -s * 0.16;
    headGroup.add(innerEar);

    // Sculpted white cheek ruff
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), cream);
    cheek.scale.set(0.95, 0.72, 0.85);
    cheek.position.set(s * 0.11, -0.04, 0.06);
    headGroup.add(cheek);
  }
  addEyes(headGroup, 0.1, 0.04, 0.14);
  g.add(headGroup);

  for (const s of [-1, 1]) {
    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), orange);
    haunch.scale.set(0.72, 1.08, 1.18);
    haunch.position.set(s * 0.09, 0.39, -0.25);
    g.add(haunch);
  }

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.46, -0.36);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.1, -0.18),
    new THREE.Vector3(0, 0.14, -0.36),
    new THREE.Vector3(0, 0.08, -0.52),
  ]);
  const tailTube = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.085, 10, false), orange);
  tailTube.castShadow = true;
  tailGroup.add(tailTube);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.19, 10), cream);
  tip.rotation.x = -Math.PI * 0.62;
  tip.position.set(0, 0.055, -0.59);
  tailGroup.add(tip);
  g.add(tailGroup);

  const legs = [];
  for (const [lx, lz] of [[-0.12, 0.26], [0.12, 0.26], [-0.12, -0.26], [0.12, -0.26]]) {
    const leg = makeLegPivot(lx, 0.36, lz, 0.045, 0.035, dark);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, tailGroup, legs, centerOffset: 0.55 };
}

function buildDeer() {
  const g = new THREE.Group();
  const tan = mat(0xb07c4f, 0.82);
  const cream = mat(0xf2e6d0, 0.85);
  const dark = mat(0x3a2a1d, 0.85);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.78, 8, 14), tan);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.92;
  body.castShadow = true;
  g.add(body);

  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 1.06, 0.46);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.56, 12), tan);
  neck.position.set(0, 0.24, 0.08);
  neck.rotation.x = 0.24;
  neck.castShadow = true;
  neckGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), tan);
  head.scale.set(0.88, 0.92, 1.35);
  head.position.set(0, 0.52, 0.24);
  head.castShadow = true;
  neckGroup.add(head);

  const muzzle = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.2, 10), tan);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, 0.49, 0.42);
  neckGroup.add(muzzle);

  const deerNose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), dark);
  deerNose.position.set(0, 0.49, 0.52);
  neckGroup.add(deerNose);

  const chestPatch = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), cream);
  chestPatch.scale.set(0.75, 0.9, 1.05);
  chestPatch.position.set(0, 0.88, 0.42);
  g.add(chestPatch);

  // Subtle cream underbelly & dark dorsal ridge for silhouette depth
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.62, 6, 10), cream);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, 0.77, -0.02);
  g.add(belly);

  const shoulderHump = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), tan);
  shoulderHump.scale.set(0.82, 0.78, 1.1);
  shoulderHump.position.set(0, 1.04, 0.28);
  g.add(shoulderHump);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.2, 10), tan);
    ear.position.set(s * 0.15, 0.64, 0.1);
    ear.rotation.z = -s * 0.5;
    neckGroup.add(ear);

    const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.13, 8), cream);
    earIn.position.set(s * 0.15, 0.635, 0.125);
    earIn.rotation.z = -s * 0.5;
    neckGroup.add(earIn);

    // Multi-tine branched antlers
    const mainBeamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.06, 0.62, 0.14),
      new THREE.Vector3(s * 0.18, 0.82, 0.08),
      new THREE.Vector3(s * 0.25, 0.96, 0.16),
      new THREE.Vector3(s * 0.22, 1.07, 0.28),
    ]);
    const mainBeam = new THREE.Mesh(new THREE.TubeGeometry(mainBeamCurve, 10, 0.017, 7, false), cream);
    neckGroup.add(mainBeam);

    const browTine = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.14, 6), cream);
    browTine.position.set(s * 0.12, 0.74, 0.18);
    browTine.rotation.set(0.6, 0, -s * 0.2);
    neckGroup.add(browTine);

    const midTine = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.18, 6), cream);
    midTine.position.set(s * 0.21, 0.94, 0.13);
    midTine.rotation.set(0.2, 0, -s * 0.15);
    neckGroup.add(midTine);

    const backTine = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.16, 6), cream);
    backTine.position.set(s * 0.25, 1.01, 0.22);
    backTine.rotation.set(-0.25, 0, -s * 0.1);
    neckGroup.add(backTine);
  }
  addEyes(neckGroup, 0.12, 0.54, 0.31);
  g.add(neckGroup);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 10), cream);
  tail.position.set(0, 1.02, -0.62);
  tail.rotation.x = -0.5;
  g.add(tail);

  const legs = [];
  for (const [lx, lz] of [[-0.17, 0.38], [0.17, 0.38], [-0.17, -0.38], [0.17, -0.38]]) {
    const leg = makeLegPivot(lx, 0.76, lz, 0.048, 0.036, dark);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup: neckGroup, legs, centerOffset: 1.0 };
}

function buildBear() {
  const g = new THREE.Group();
  const black = mat(0x211e1d, 0.88);
  const muzzleMat = mat(0x765a42, 0.84);
  const innerEarMat = mat(0x4b3a30, 0.88);
  const noseMat = mat(0x0f0e0e, 0.25);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.9, 10, 16), black);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.78;
  body.castShadow = true;
  g.add(body);

  // Prominent muscular bear shoulder hump & heavy haunches
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), black);
  hump.scale.set(0.95, 0.82, 1.15);
  hump.position.set(0, 1.02, 0.34);
  hump.castShadow = true;
  g.add(hump);

  for (const s of [-1, 1]) {
    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), black);
    hip.scale.set(0.85, 1.0, 1.15);
    hip.position.set(s * 0.2, 0.74, -0.34);
    g.add(hip);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.98, 0.68);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12), black);
  head.scale.set(1.06, 0.94, 1.06);
  head.castShadow = true;
  headGroup.add(head);

  const muzzle = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.14, 8, 12), muzzleMat);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, -0.05, 0.27);
  headGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), noseMat);
  nose.scale.set(1.2, 0.85, 0.9);
  nose.position.set(0, -0.03, 0.39);
  headGroup.add(nose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), black);
    ear.position.set(s * 0.21, 0.25, -0.02);
    headGroup.add(ear);
    const inEar = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), innerEarMat);
    inEar.position.set(s * 0.21, 0.25, 0.032);
    headGroup.add(inEar);
  }
  addEyes(headGroup, 0.14, 0.06, 0.24, 0.032);
  g.add(headGroup);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), black);
  tail.position.set(0, 0.78, -0.68);
  g.add(tail);

  const legs = [];
  for (const [lx, lz] of [[-0.26, 0.42], [0.26, 0.42], [-0.26, -0.42], [0.26, -0.42]]) {
    const leg = makeLegPivot(lx, 0.54, lz, 0.115, 0.098, black);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, legs, centerOffset: 0.88 };
}

function buildWolf() {
  const g = new THREE.Group();
  const gray = mat(0x7d8287, 0.82);
  const light = mat(0xd8dcd6, 0.85);
  const dark = mat(0x3a3d42, 0.85);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 8, 14), gray);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.62;
  body.castShadow = true;
  g.add(body);

  const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), light);
  ruff.position.set(0, 0.64, 0.32);
  g.add(ruff);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0.56);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), gray);
  head.scale.set(0.92, 0.9, 1.12);
  head.castShadow = true;
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.29, 12), light);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.04, 0.25);
  headGroup.add(snout);

  const wolfNose = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), mat(0x141313, 0.22));
  wolfNose.position.set(0, -0.04, 0.39);
  headGroup.add(wolfNose);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.19, 10), dark);
    ear.position.set(s * 0.115, 0.19, -0.02);
    ear.rotation.z = -s * 0.14;
    headGroup.add(ear);
    const inEar = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 8), light);
    inEar.position.set(s * 0.115, 0.18, 0.015);
    inEar.rotation.z = -s * 0.14;
    headGroup.add(inEar);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), light);
    cheek.scale.set(0.9, 0.68, 0.85);
    cheek.position.set(s * 0.12, -0.04, 0.06);
    headGroup.add(cheek);
  }
  addEyes(headGroup, 0.1, 0.05, 0.16);
  g.add(headGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.64, -0.44);
  const wTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.08, -0.18),
    new THREE.Vector3(0, -0.22, -0.34),
    new THREE.Vector3(0, -0.30, -0.46),
  ]);
  const tailTube = new THREE.Mesh(new THREE.TubeGeometry(wTailCurve, 10, 0.068, 9, false), dark);
  tailTube.castShadow = true;
  tailGroup.add(tailTube);
  g.add(tailGroup);

  const legs = [];
  for (const [lx, lz] of [[-0.14, 0.32], [0.14, 0.32], [-0.14, -0.32], [0.14, -0.32]]) {
    const leg = makeLegPivot(lx, 0.48, lz, 0.05, 0.04, dark);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, tailGroup, legs, centerOffset: 0.65 };
}

function buildRaccoon() {
  const g = new THREE.Group();
  const fur = mat(0x78736d, 0.85);
  const dark = mat(0x211e1c, 0.85);
  const light = mat(0xdcd6cb, 0.85);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), fur);
  body.scale.set(0.95, 0.88, 1.32);
  body.position.y = 0.26;
  body.castShadow = true;
  g.add(body);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.36, 0.28);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), fur);
  head.scale.set(1.05, 0.9, 1.05);
  headGroup.add(head);

  const mask = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), dark);
  mask.position.set(0, 0.02, 0.12);
  headGroup.add(mask);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 10), light);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.03, 0.18);
  headGroup.add(snout);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 8), light);
    ear.position.set(s * 0.1, 0.13, 0);
    headGroup.add(ear);
  }
  addEyes(headGroup, 0.075, 0.03, 0.15, 0.022);
  g.add(headGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.26, -0.28);
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.07, 0.11, 10),
      i % 2 === 0 ? dark : light
    );
    seg.rotation.x = Math.PI / 2.3;
    seg.position.set(0, 0.05 + i * 0.03, -0.08 - i * 0.1);
    tailGroup.add(seg);
  }
  g.add(tailGroup);

  return { group: g, headGroup, tailGroup, centerOffset: 0.32 };
}

function buildSquirrel() {
  const g = new THREE.Group();
  const russet = mat(0xb55326, 0.8);
  const cream = mat(0xf2e3cc, 0.85);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), russet);
  body.scale.set(0.85, 0.9, 1.3);
  body.position.y = 0.12;
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), cream);
  belly.position.set(0, 0.1, 0.04);
  g.add(belly);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.22, 0.12);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), russet);
  headGroup.add(head);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 8), russet);
    ear.position.set(s * 0.05, 0.08, -0.01);
    headGroup.add(ear);
  }
  addEyes(headGroup, 0.055, 0.02, 0.06, 0.018);
  g.add(headGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.14, -0.11);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 8, 10), russet);
  tail.position.set(0, 0.14, -0.06);
  tail.rotation.x = 0.35;
  tailGroup.add(tail);
  g.add(tailGroup);

  return { group: g, headGroup, tailGroup, centerOffset: 0.18 };
}

function buildRabbit() {
  const g = new THREE.Group();
  const fur = mat(0xc2ac92, 0.85);
  const white = mat(0xfbf6ec, 0.85);
  const pink = mat(0xe8a5a5, 0.7);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), fur);
  body.scale.set(0.95, 0.9, 1.25);
  body.position.y = 0.2;
  body.castShadow = true;
  g.add(body);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.34, 0.2);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), fur);
  head.castShadow = true;
  headGroup.add(head);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.2, 6, 8), fur);
    ear.position.set(s * 0.065, 0.2, -0.02);
    ear.rotation.z = -s * 0.14;
    headGroup.add(ear);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), pink);
  nose.position.set(0, -0.02, 0.14);
  headGroup.add(nose);
  addEyes(headGroup, 0.095, 0.03, 0.09, 0.022);
  g.add(headGroup);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), white);
  tail.position.set(0, 0.18, -0.25);
  g.add(tail);

  return { group: g, headGroup, centerOffset: 0.26 };
}

function buildDuck() {
  const g = new THREE.Group();
  const bodyMat = mat(0x887668, 0.78);
  const greenHead = mat(0x216b43, 0.62);
  const billMat = mat(0xeab338, 0.65);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bodyMat);
  body.scale.set(0.85, 0.72, 1.3);
  body.position.y = 0.14;
  body.castShadow = true;
  g.add(body);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.25, 0.22);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.22, 12), greenHead);
  neck.position.y = 0.08;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), greenHead);
  head.position.set(0, 0.2, 0.02);
  head.castShadow = true;
  headGroup.add(head);

  const bill = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.16, 10), billMat);
  bill.rotation.x = Math.PI / 2;
  bill.scale.set(1.2, 1, 0.55);
  bill.position.set(0, 0.17, 0.16);
  headGroup.add(bill);

  addEyes(headGroup, 0.08, 0.22, 0.06, 0.02);
  g.add(headGroup);
  return { group: g, headGroup, centerOffset: 0.28 };
}

function buildSwan() {
  const g = new THREE.Group();
  const white = mat(0xf7f4ec, 0.65);
  const orange = mat(0xe37c24, 0.6);
  const black = mat(0x1f1c19, 0.7);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), white);
  body.scale.set(0.88, 0.68, 1.45);
  body.position.y = 0.22;
  body.castShadow = true;
  g.add(body);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.34, 0.36);

  // Curved S-neck segments
  const n1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.34, 12), white);
  n1.position.set(0, 0.14, 0.02);
  n1.rotation.x = -0.22;
  headGroup.add(n1);

  const n2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.34, 12), white);
  n2.position.set(0, 0.42, 0.04);
  n2.rotation.x = 0.28;
  headGroup.add(n2);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), white);
  head.scale.set(0.9, 0.9, 1.2);
  head.position.set(0, 0.58, 0.12);
  headGroup.add(head);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), black);
  knob.position.set(0, 0.59, 0.22);
  headGroup.add(knob);

  const bill = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 10), orange);
  bill.rotation.x = Math.PI / 2;
  bill.position.set(0, 0.56, 0.28);
  headGroup.add(bill);

  addEyes(headGroup, 0.075, 0.59, 0.15, 0.018);
  g.add(headGroup);
  return { group: g, headGroup, centerOffset: 0.48 };
}

function buildHeron(bodyHex = 0x7c8e9e, tipHex = 0x3a4552, headHex = 0xf2efe8) {
  const g = new THREE.Group();
  const slate = mat(bodyHex, 0.78);
  const wingTip = mat(tipHex, 0.8);
  const white = mat(headHex, 0.8);
  const dark = mat(0x282d33, 0.8);
  const billMat = mat(0xe3a83b, 0.65);

  // Articulated Legs Pivot (hangs vertical when wading, trails straight back in flight)
  const legsPivot = new THREE.Group();
  legsPivot.position.set(0, 0.76, -0.04);
  for (const lx of [-0.08, 0.08]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.76, 8), dark);
    leg.position.set(lx, -0.38, 0);
    legsPivot.add(leg);
  }
  g.add(legsPivot);

  // Body Tilt Pivot (upright when standing, horizontal when flying)
  const bodyTiltGroup = new THREE.Group();
  bodyTiltGroup.position.set(0, 0.76, 0);
  g.add(bodyTiltGroup);

  const body = new THREE.Mesh(makeBirdBodyGeo(0.2, 0.62), slate);
  body.castShadow = true;
  bodyTiltGroup.add(body);

  const tail = makeTailFan(0.22, 0.28, wingTip);
  tail.position.set(0, -0.02, -0.38);
  bodyTiltGroup.add(tail);

  // Broad Articulated Crane/Heron Wings (tucked neatly along flanks initially)
  const leftWing = makeWingPivot(-1, 0.13, 0.07, 0.04, 0.88, 0.3, slate, wingTip);
  const rightWing = makeWingPivot(1, 0.13, 0.07, 0.04, 0.88, 0.3, slate, wingTip);
  leftWing.rotation.set(0, -1.28, 0.22);
  rightWing.rotation.set(0, 1.28, -0.22);
  bodyTiltGroup.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.1, 0.24);
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.18, 0.06),
    new THREE.Vector3(0, 0.36, -0.01),
    new THREE.Vector3(0, 0.5, 0.06),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.044, 10, false), slate);
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), white);
  head.scale.set(0.85, 0.85, 1.3);
  head.position.set(0, 0.52, 0.08);
  headGroup.add(head);

  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.18, 8), dark);
  plume.rotation.x = -Math.PI * 0.55;
  plume.position.set(0, 0.55, -0.06);
  headGroup.add(plume);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.24, 10), billMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.51, 0.26);
  headGroup.add(beak);

  addEyes(headGroup, 0.06, 0.53, 0.11, 0.018);
  bodyTiltGroup.add(headGroup);

  return { group: g, headGroup, bodyTiltGroup, legsPivot, leftWing, rightWing, centerOffset: 0.9 };
}

function buildSongbird(primaryColor, bellyColor, crest = false) {
  const g = new THREE.Group();
  const mainMat = mat(primaryColor, 0.72);
  const chestMat = mat(bellyColor, 0.78);
  const beakMat = mat(0xe8942e, 0.65);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mainMat);
  body.scale.set(0.9, 0.95, 1.32);
  body.position.y = 0.16;
  body.castShadow = true;
  g.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), chestMat);
  chest.position.set(0, 0.15, 0.05);
  g.add(chest);

  const leftWing = makeWingPivot(-1, 0.11, 0.19, 0.0, 0.28, 0.14, mainMat);
  const rightWing = makeWingPivot(1, 0.11, 0.19, 0.0, 0.28, 0.14, mainMat);
  g.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.3, 0.11);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), mainMat);
  headGroup.add(head);

  if (crest) {
    const cr = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), mainMat);
    cr.position.set(0, 0.11, -0.02);
    cr.rotation.x = -0.3;
    headGroup.add(cr);
  }

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.01, 0.12);
  headGroup.add(beak);

  addEyes(headGroup, 0.068, 0.02, 0.055, 0.016);
  g.add(headGroup);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.24, 8), mainMat);
  tail.rotation.x = Math.PI * 0.42;
  tail.position.set(0, 0.14, -0.22);
  g.add(tail);

  return { group: g, headGroup, leftWing, rightWing, centerOffset: 0.22 };
}

function buildOwl() {
  const g = new THREE.Group();
  const tawny = mat(0xb08250, 0.82);
  const pale = mat(0xf5ead6, 0.85);
  const beakMat = mat(0xe09f3e, 0.6);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.26, 8, 14), tawny);
  body.position.y = 0.26;
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), pale);
  belly.scale.set(0.95, 1.2, 0.7);
  belly.position.set(0, 0.25, 0.09);
  g.add(belly);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.52, 0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), tawny);
  head.scale.set(1.08, 0.94, 0.95);
  head.castShadow = true;
  headGroup.add(head);

  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), pale);
  face.rotation.x = Math.PI / 2;
  face.position.set(0, 0, 0.15);
  headGroup.add(face);

  addEyes(headGroup, 0.068, 0.02, 0.18, 0.03);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.04, 0.21);
  headGroup.add(beak);

  const leftWing = makeWingPivot(-1, 0.15, 0.3, 0.0, 0.52, 0.24, tawny);
  const rightWing = makeWingPivot(1, 0.15, 0.3, 0.0, 0.52, 0.24, tawny);
  g.add(leftWing, rightWing);

  g.add(headGroup);
  return { group: g, headGroup, leftWing, rightWing, centerOffset: 0.35 };
}

function buildHawk(withSpreadWings = false) {
  const g = new THREE.Group();
  const brown = mat(0x6b452c, 0.78);
  const chest = mat(0xefe1c8, 0.82);
  const rust = mat(0xa83c24, 0.78);
  const beakMat = mat(0xeab338, 0.65);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.32, 8, 14), brown);
  body.position.y = 0.28;
  body.rotation.x = withSpreadWings ? Math.PI / 2.2 : -0.22;
  body.castShadow = true;
  g.add(body);

  const front = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), chest);
  front.scale.set(0.95, 1.25, 0.75);
  front.position.set(0, 0.26, 0.09);
  g.add(front);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.36), rust);
  tail.position.set(0, 0.12, -0.26);
  tail.rotation.x = withSpreadWings ? 0.1 : 0.65;
  g.add(tail);

  const span = withSpreadWings ? 0.92 : 0.62;
  const leftWing = makeWingPivot(-1, 0.14, 0.32, 0.02, span, 0.28, brown);
  const rightWing = makeWingPivot(1, 0.14, 0.32, 0.02, span, 0.28, brown);
  g.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, withSpreadWings ? 0.34 : 0.56, withSpreadWings ? 0.26 : 0.06);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), brown);
  headGroup.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.12, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.14);
  headGroup.add(beak);
  addEyes(headGroup, 0.08, 0.02, 0.06, 0.02);
  g.add(headGroup);

  return { group: g, headGroup, leftWing, rightWing, centerOffset: 0.36 };
}

function buildTurtle() {
  const g = new THREE.Group();
  const shellMat = mat(0x3f5e3b, 0.65);
  const rimMat = mat(0xc48b3b, 0.7);
  const skinMat = mat(0x5d824e, 0.75);

  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), shellMat);
  shell.scale.set(1.0, 0.68, 1.25);
  shell.position.y = 0.09;
  shell.castShadow = true;
  g.add(shell);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.07, 16), rimMat);
  rim.scale.set(1, 1, 1.25);
  rim.position.y = 0.07;
  g.add(rim);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.12, 0.42);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), skinMat);
  head.scale.set(0.9, 0.85, 1.25);
  headGroup.add(head);
  addEyes(headGroup, 0.05, 0.03, 0.05, 0.016);
  g.add(headGroup);

  return { group: g, headGroup, centerOffset: 0.16 };
}

function buildFrog() {
  const g = new THREE.Group();
  const green = mat(0x4b8f3c, 0.45);
  const belly = mat(0xcbe094, 0.6);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), green);
  body.scale.set(1.05, 0.78, 1.2);
  body.position.y = 0.1;
  body.castShadow = true;
  g.add(body);

  const throat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), belly);
  throat.position.set(0, 0.08, 0.08);
  g.add(throat);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.17, 0.09);
  for (const s of [-1, 1]) {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), green);
    bump.position.set(s * 0.06, 0.03, 0.02);
    headGroup.add(bump);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), EYE_MAT);
    eye.position.set(s * 0.065, 0.04, 0.045);
    headGroup.add(eye);
  }
  g.add(headGroup);

  return { group: g, headGroup, centerOffset: 0.14 };
}

function buildMoose() {
  const g = new THREE.Group();
  const darkBrown = mat(0x3f291b, 0.86);
  const legTan = mat(0x6d5846, 0.86);
  const antlerMat = mat(0xd9cab0, 0.78);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.08, 10, 14), darkBrown);
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.32;
  body.castShadow = true;
  g.add(body);

  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), darkBrown);
  hump.scale.set(0.92, 0.96, 1.15);
  hump.position.set(0, 1.56, 0.42);
  hump.castShadow = true;
  g.add(hump);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0.68);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.28, 0.56, 12), darkBrown);
  neck.rotation.x = 0.82;
  neck.position.set(0, 0.04, 0.14);
  headGroup.add(neck);

  // Iconic drooping moose snout & hanging throat bell (dewlap)
  const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.44, 10, 14), darkBrown);
  head.rotation.x = Math.PI / 2.15;
  head.position.set(0, 0.1, 0.34);
  head.castShadow = true;
  headGroup.add(head);

  const bell = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 6, 8), darkBrown);
  bell.position.set(0, -0.18, 0.22);
  headGroup.add(bell);

  for (const s of [-1, 1]) {
    // Broad sculpted ear
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 8), darkBrown);
    ear.position.set(s * 0.18, 0.24, 0.08);
    ear.rotation.z = -s * 0.58;
    headGroup.add(ear);

    // Authentic palmated moose antlers: curved beam + broad flattened palm + radiating tines
    const beamCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.1, 0.24, 0.12),
      new THREE.Vector3(s * 0.34, 0.34, 0.1),
      new THREE.Vector3(s * 0.56, 0.46, 0.08),
    ]);
    headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(beamCurve, 8, 0.032, 7, false), antlerMat));

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), antlerMat);
    palm.scale.set(1.25, 0.18, 0.86);
    palm.position.set(s * 0.54, 0.45, 0.1);
    palm.rotation.z = s * 0.42;
    headGroup.add(palm);

    for (let t = 0; t < 4; t++) {
      const tine = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.2, 6), antlerMat);
      tine.position.set(s * (0.48 + t * 0.1), 0.52 + t * 0.04, 0.22 - t * 0.08);
      tine.rotation.set(0.45, 0, -s * 0.18);
      headGroup.add(tine);
    }
  }
  addEyes(headGroup, 0.16, 0.16, 0.28, 0.03);
  g.add(headGroup);

  const legs = [];
  for (const [lx, lz] of [[-0.25, 0.5], [0.25, 0.5], [-0.25, -0.5], [0.25, -0.5]]) {
    const leg = makeLegPivot(lx, 1.12, lz, 0.075, 0.055, legTan);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, legs, centerOffset: 1.38 };
}

function buildBadger() {
  const g = new THREE.Group();
  const gray = mat(0x6b6862, 0.88);
  const dark = mat(0x211e1b, 0.88);
  const white = mat(0xf2efe9, 0.85);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), gray);
  body.scale.set(1.15, 0.72, 1.45);
  body.position.y = 0.22;
  body.castShadow = true;
  g.add(body);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.24, 0.36);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), dark);
  head.scale.set(1.0, 0.8, 1.35);
  headGroup.add(head);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.32), white);
  stripe.position.set(0, 0.08, 0.04);
  headGroup.add(stripe);

  addEyes(headGroup, 0.08, 0.03, 0.14, 0.02);
  g.add(headGroup);

  return { group: g, headGroup, centerOffset: 0.24 };
}

function buildEagle(withSpreadWings = false) {
  const g = new THREE.Group();
  const darkBrown = mat(0x3b281c, 0.78);
  const white = mat(0xf7f5f0, 0.82);
  const beakMat = mat(0xf0b832, 0.6);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.4, 8, 14), darkBrown);
  body.position.y = 0.32;
  body.rotation.x = withSpreadWings ? Math.PI / 2.2 : -0.2;
  body.castShadow = true;
  g.add(body);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.4), white);
  tail.position.set(0, 0.16, -0.32);
  tail.rotation.x = withSpreadWings ? 0.08 : 0.65;
  g.add(tail);

  const span = withSpreadWings ? 1.25 : 0.72;
  const leftWing = makeWingPivot(-1, 0.16, 0.36, 0.02, span, 0.36, darkBrown);
  const rightWing = makeWingPivot(1, 0.16, 0.36, 0.02, span, 0.36, darkBrown);
  g.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, withSpreadWings ? 0.38 : 0.66, withSpreadWings ? 0.3 : 0.08);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), white);
  headGroup.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.16);
  headGroup.add(beak);
  addEyes(headGroup, 0.09, 0.02, 0.07, 0.022);
  g.add(headGroup);

  return { group: g, headGroup, leftWing, rightWing, centerOffset: 0.42 };
}

function buildLongWader({
  bodyHex,
  wingTipHex = bodyHex,
  legHex = 0x26292e,
  billHex = 0x2b2927,
  legHeight = 0.86,
  neckHeight = 0.64,
  scale = 1.0,
  billStyle = 'pointed',
}) {
  const g = new THREE.Group();
  const bodyMat = mat(bodyHex, 0.75);
  const tipMat = mat(wingTipHex, 0.8);
  const legMat = mat(legHex, 0.72);
  const billMat = mat(billHex, 0.6);

  const legsPivot = new THREE.Group();
  legsPivot.position.set(0, legHeight, -0.03);
  const waderLegs = [];
  for (const lx of [-0.075, 0.075]) {
    const singleLeg = new THREE.Group();
    singleLeg.position.set(lx, 0, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.017, legHeight * 0.52, 8), legMat);
    upper.position.y = -legHeight * 0.26;
    upper.castShadow = true;
    singleLeg.add(upper);

    // Ankle (intertarsal) joint knob for authentic wader silhouette
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), legMat);
    joint.position.y = -legHeight * 0.52;
    singleLeg.add(joint);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, legHeight * 0.48, 8), legMat);
    lower.position.y = -legHeight * 0.76;
    lower.castShadow = true;
    singleLeg.add(lower);

    // Splayed wading toes
    for (const ta of [-0.42, 0, 0.42]) {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.11, 5), legMat);
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = -ta;
      toe.position.set(Math.sin(ta) * 0.04, -legHeight + 0.008, 0.055);
      singleLeg.add(toe);
    }

    legsPivot.add(singleLeg);
    waderLegs.push(singleLeg);
  }
  g.add(legsPivot);

  const bodyTiltGroup = new THREE.Group();
  bodyTiltGroup.position.set(0, legHeight, 0);
  g.add(bodyTiltGroup);

  const body = new THREE.Mesh(makeBirdBodyGeo(0.19, 0.58), bodyMat);
  body.castShadow = true;
  bodyTiltGroup.add(body);

  // Subtle layered breast plumage contour
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), bodyMat);
  breast.scale.set(0.82, 0.92, 1.08);
  breast.position.set(0, -0.01, 0.19);
  bodyTiltGroup.add(breast);

  const tail = makeTailFan(0.2, 0.26, tipMat);
  tail.position.set(0, -0.02, -0.36);
  bodyTiltGroup.add(tail);

  const leftWing = makeWingPivot(-1, 0.13, 0.06, 0.04, 0.9, 0.3, bodyMat, tipMat);
  const rightWing = makeWingPivot(1, 0.13, 0.06, 0.04, 0.9, 0.3, bodyMat, tipMat);
  leftWing.rotation.set(0, -1.28, 0.22);
  rightWing.rotation.set(0, 1.28, -0.22);
  bodyTiltGroup.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.1, 0.23);

  // Smooth organic S-curve TubeGeometry neck
  const neckCurve =
    billStyle === 'hooked'
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, neckHeight * 0.32, 0.09),
          new THREE.Vector3(0, neckHeight * 0.68, -0.02),
          new THREE.Vector3(0, neckHeight * 0.92, 0.08),
        ])
      : new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, neckHeight * 0.35, 0.06),
          new THREE.Vector3(0, neckHeight * 0.7, 0.02),
          new THREE.Vector3(0, neckHeight * 0.92, 0.08),
        ]);
  const neckTube = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.036, 10, false), bodyMat);
  headGroup.add(neckTube);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), bodyMat);
  head.scale.set(0.85, 0.85, 1.25);
  head.position.set(0, neckHeight * 0.92, 0.08);
  headGroup.add(head);

  if (billStyle === 'hooked') {
    const pinkBill = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.12, 10), mat(0xf7b2ba, 0.6));
    pinkBill.rotation.x = Math.PI * 0.66;
    pinkBill.position.set(0, neckHeight * 0.89, 0.18);
    headGroup.add(pinkBill);
    const tipBill = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.09, 8), mat(0x1f1c1c, 0.6));
    tipBill.rotation.x = Math.PI * 0.92;
    tipBill.position.set(0, neckHeight * 0.83, 0.22);
    headGroup.add(tipBill);
  } else if (billStyle === 'spoon') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.2, 8), billMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(0, neckHeight * 0.89, 0.22);
    headGroup.add(shaft);
    const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.016, 12), mat(0xe8be38, 0.6));
    spoon.position.set(0, neckHeight * 0.89, 0.34);
    headGroup.add(spoon);
  } else if (billStyle === 'curved') {
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.14, 8), billMat);
    b1.rotation.x = Math.PI * 0.56;
    b1.position.set(0, neckHeight * 0.89, 0.19);
    headGroup.add(b1);
    const b2 = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.13, 8), billMat);
    b2.rotation.x = Math.PI * 0.72;
    b2.position.set(0, neckHeight * 0.84, 0.29);
    headGroup.add(b2);
  } else {
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.24, 10), billMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, neckHeight * 0.9, 0.25);
    headGroup.add(beak);
  }

  addEyes(headGroup, 0.056, neckHeight * 0.94, 0.1, 0.016);
  bodyTiltGroup.add(headGroup);
  g.scale.setScalar(scale);

  return {
    group: g,
    headGroup,
    bodyTiltGroup,
    legsPivot,
    legs: waderLegs,
    leftWing,
    rightWing,
    centerOffset: legHeight * scale + 0.15,
  };
}

function buildCoastalBird({
  bodyHex,
  backHex,
  billHex,
  legHex = 0xd98a4a,
  blackCap = false,
  forkedTail = false,
  span = 0.74,
  scale = 1.0,
  legHeight = 0.16,
  crest = false,
}) {
  const g = new THREE.Group();
  const bodyMat = mat(bodyHex, 0.75);
  const backMat = mat(backHex, 0.78);
  const billMat = mat(billHex, 0.6);
  const legMat = mat(legHex, 0.75);

  const legs = [];
  for (const lx of [-0.048, 0.048]) {
    const leg = makeLegPivot(lx, legHeight, 0, 0.014, 0.011, legMat);
    g.add(leg);
    legs.push(leg);
  }

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), bodyMat);
  body.scale.set(0.88, 0.82, 1.45);
  body.position.y = legHeight + 0.09;
  body.castShadow = true;
  g.add(body);

  const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), backMat);
  mantle.scale.set(0.9, 0.45, 1.35);
  mantle.position.set(0, legHeight + 0.15, -0.01);
  g.add(mantle);

  if (forkedTail) {
    for (const s of [-1, 1]) {
      const tf = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.24, 6), backMat);
      tf.rotation.x = -Math.PI * 0.48;
      tf.rotation.z = s * 0.22;
      tf.position.set(s * 0.035, legHeight + 0.11, -0.25);
      g.add(tf);
    }
  } else {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.2), backMat);
    tail.position.set(0, legHeight + 0.11, -0.22);
    tail.rotation.x = 0.15;
    g.add(tail);
  }

  const leftWing = makeWingPivot(-1, 0.11, legHeight + 0.15, 0.02, span, 0.22, backMat, mat(0x282b30, 0.8));
  const rightWing = makeWingPivot(1, 0.11, legHeight + 0.15, 0.02, span, 0.22, backMat, mat(0x282b30, 0.8));
  g.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, legHeight + 0.22, 0.14);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), bodyMat);
  headGroup.add(head);

  if (blackCap) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0x1f2226, 0.8));
    cap.position.y = 0.012;
    headGroup.add(cap);
  }
  if (crest) {
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.12), mat(0x2f251e, 0.8));
    crown.position.set(0, 0.075, 0.01);
    headGroup.add(crown);
  }

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.13, 8), billMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.01, 0.14);
  headGroup.add(beak);
  addEyes(headGroup, 0.06, 0.015, 0.055, 0.015);
  g.add(headGroup);

  g.scale.setScalar(scale);
  return { group: g, headGroup, leftWing, rightWing, legs, centerOffset: (legHeight + 0.15) * scale };
}

function buildOsprey(withSpreadWings = false) {
  const g = new THREE.Group();
  const darkBrown = mat(0x473325, 0.78);
  const white = mat(0xf7f5ef, 0.82);
  const beakMat = mat(0x25272b, 0.6);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.36, 8, 14), white);
  body.position.y = 0.3;
  body.rotation.x = withSpreadWings ? Math.PI / 2.2 : -0.2;
  body.castShadow = true;
  g.add(body);

  const back = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), darkBrown);
  back.scale.set(0.95, 0.55, 1.45);
  back.position.set(0, 0.35, -0.02);
  g.add(back);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.038, 0.36), darkBrown);
  tail.position.set(0, 0.16, -0.28);
  tail.rotation.x = withSpreadWings ? 0.08 : 0.65;
  g.add(tail);

  const span = withSpreadWings ? 1.15 : 0.68;
  const leftWing = makeWingPivot(-1, 0.15, 0.34, 0.02, span, 0.32, darkBrown, mat(0x261d17, 0.8));
  const rightWing = makeWingPivot(1, 0.15, 0.34, 0.02, span, 0.32, darkBrown, mat(0x261d17, 0.8));
  g.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, withSpreadWings ? 0.36 : 0.6, withSpreadWings ? 0.28 : 0.07);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), white);
  headGroup.add(head);
  for (const s of [-1, 1]) {
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.15), darkBrown);
    mask.position.set(s * 0.1, 0.01, 0.02);
    headGroup.add(mask);
  }
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.14);
  headGroup.add(beak);
  addEyes(headGroup, 0.085, 0.02, 0.06, 0.02);
  g.add(headGroup);

  return { group: g, headGroup, leftWing, rightWing, centerOffset: 0.38 };
}

function buildGlbAnimal(glbFile, height, radius, scale = 1.0) {
  const group = new THREE.Group();
  const headGroup = new THREE.Group();
  const tailGroup = new THREE.Group();
  group.add(headGroup, tailGroup);
  wildlifeLoader.load(
    `./models/${glbFile}`,
    (gltf) => {
      const m = gltf.scene;
      m.scale.setScalar(scale);
      m.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      group.add(m);
    },
    undefined,
    () => {}
  );
  return { group, headGroup, tailGroup, legs: [], height, radius, centerOffset: height * 0.55 };
}

export function createWildlife(scene, world) {
  const wildlifeRoot = new THREE.Group();
  scene.add(wildlifeRoot);

  const contactShadowGeo = new THREE.CircleGeometry(1, 14);
  contactShadowGeo.rotateX(-Math.PI / 2);
  const contactShadowMat = new THREE.MeshBasicMaterial({
    color: 0x0a1009,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });

  // Pooled Ground Animal Footprints / Tracks (allows tracking rare mammals!)
  const TRACK_SPECIES = new Set(['leopard', 'wolf', 'deer', 'moose', 'bear', 'ibex', 'camel', 'fox', 'arabianfox', 'lynx', 'oryx', 'caracal', 'redstag', 'jackal']);
  const trackPool = [];
  const TRACK_MAX = 72;
  let trackCursor = 0;
  const trackGeo = new THREE.CircleGeometry(0.11, 8);
  trackGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < TRACK_MAX; i++) {
    const tMat = new THREE.MeshBasicMaterial({ color: 0x3b2f21, transparent: true, opacity: 0.0, depthWrite: false });
    const tm = new THREE.Mesh(trackGeo, tMat);
    tm.visible = false;
    wildlifeRoot.add(tm);
    trackPool.push({ mesh: tm, mat: tMat, age: 99 });
  }
  const dropTrack = (x, y, z, yaw, scale = 1.0) => {
    const slot = trackPool[trackCursor];
    trackCursor = (trackCursor + 1) % TRACK_MAX;
    slot.mesh.position.set(x, y + 0.035, z);
    slot.mesh.rotation.y = yaw;
    slot.mesh.scale.set(scale, 1, scale * 1.35);
    slot.age = 0;
    slot.mesh.visible = true;
    slot.mat.opacity = 0.42;
  };

  const animals = [];
  const isDahariz = world.biomeId === 'dahariz';
  const isDarbat = world.biomeId === 'darbat';
  const isCircuit = world.biomeId === 'circuit';
  const isOman = isDahariz || isDarbat || isCircuit;
  const zMin = isDahariz ? -145 : isDarbat ? -115 : -290;
  const zMax = isDahariz ? 115 : isDarbat ? 120 : 290;
  const xMin = isDahariz ? -145 : isDarbat ? -125 : -290;
  const xMax = isDahariz ? 145 : isDarbat ? 125 : 290;

  const isWetLand = (cx, cz) => getTerrainHeight(cx, cz) < WATER_LEVEL + 0.16;

  function findDryClearPos(sx, sz) {
    const isClear = (cx, cz) => {
      if (cx < xMin || cx > xMax || cz < zMin || cz > zMax) return false;
      if (isWetLand(cx, cz)) return false;
      for (const c of world.colliders) {
        const dx = cx - c.x;
        const dz = cz - c.z;
        if (dx * dx + dz * dz < (c.r + 0.85) * (c.r + 0.85)) return false;
      }
      return true;
    };
    if (isClear(sx, sz)) return [sx, sz];
    for (let r = 1.5; r <= 75; r += 2.0) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const nx = sx + Math.cos(ang) * r;
        const nz = sz + Math.sin(ang) * r;
        if (isClear(nx, nz)) return [nx, nz];
      }
    }
    return [sx, sz];
  }

  function spawnAnimal(speciesId, x, z, extra = {}) {
    const catalog = SPECIES_CATALOG.find((s) => s.id === speciesId);
    let built;
    if (speciesId === 'fox') built = buildFox();
    else if (speciesId === 'lynx') built = buildGlbAnimal('lynx.glb', 0.86, 0.55, 1.12);
    else if (speciesId === 'otter') built = buildGlbAnimal('otter.glb', 0.42, 0.45, 1.08);
    else if (speciesId === 'oryx') built = buildGlbAnimal('oryx.glb', 1.65, 0.82, 1.12);
    else if (speciesId === 'caracal') built = buildGlbAnimal('caracal.glb', 0.90, 0.55, 1.08);
    else if (speciesId === 'snowyowl') built = buildGlbAnimal('snowyowl.glb', 0.68, 0.36, 1.12);
    else if (speciesId === 'redstag') built = buildGlbAnimal('redstag.glb', 1.98, 0.88, 1.1);
    else if (speciesId === 'jackal') built = buildGlbAnimal('jackal.glb', 0.83, 0.55, 1.08);
    else if (speciesId === 'pelican') built = buildGlbAnimal('pelican.glb', 0.98, 0.62, 1.15);
    else if (speciesId === 'arabianfox') built = buildFox(0xd9a15f, 1.3);
    else if (speciesId === 'leopard') built = buildArabianLeopard();
    else if (speciesId === 'ibex') built = buildNubianIbex();
    else if (speciesId === 'camel') built = buildCamel();
    else if (speciesId === 'seaturtle') built = buildSeaTurtle();
    else if (speciesId === 'deer') built = buildDeer();
    else if (speciesId === 'moose') built = buildMoose();
    else if (speciesId === 'bear') built = buildBear();
    else if (speciesId === 'wolf') built = buildWolf();
    else if (speciesId === 'badger') built = buildBadger();
    else if (speciesId === 'raccoon') built = buildRaccoon();
    else if (speciesId === 'squirrel') built = buildSquirrel();
    else if (speciesId === 'rabbit') built = buildRabbit();
    else if (speciesId === 'duck' || speciesId === 'shoveler') built = buildDuck();
    else if (speciesId === 'swan') built = buildSwan();
    else if (speciesId === 'heron') built = buildHeron();
    else if (speciesId === 'greyheron') built = buildHeron(0x8896a3, 0x3f4752, 0xf2f0eb);
    else if (speciesId === 'reefheron') built = buildHeron(0x3a434f, 0x222730, 0xdce2e8);
    else if (speciesId === 'stilt') {
      built = buildLongWader({
        bodyHex: 0xf7f6f2,
        wingTipHex: 0x1c1e22,
        legHex: 0xf06586,
        billHex: 0x1c1e22,
        legHeight: 0.78,
        neckHeight: 0.36,
        scale: 0.72,
        billStyle: 'pointed',
      });
    } else if (speciesId === 'crabplover') {
      built = buildCoastalBird({
        bodyHex: 0xfaf9f5,
        backHex: 0x1e2126,
        billHex: 0x1c1e22,
        legHex: 0x708294,
        span: 0.84,
        scale: 1.0,
        legHeight: 0.3,
      });
    } else if (speciesId === 'omanikingfisher') {
      built = buildSongbird(0x1697b8, 0xf7f5ef, false);
    }
    else if (speciesId === 'flamingo') {
      built = buildLongWader({
        bodyHex: 0xf48da6,
        wingTipHex: 0x1e1c20,
        legHex: 0xeb708c,
        legHeight: 1.02,
        neckHeight: 0.78,
        scale: 1.02,
        billStyle: 'hooked',
      });
    } else if (speciesId === 'spoonbill') {
      built = buildLongWader({
        bodyHex: 0xf7f5ef,
        wingTipHex: 0xe6e1d5,
        legHex: 0x24262b,
        billHex: 0x252629,
        legHeight: 0.76,
        neckHeight: 0.56,
        scale: 0.94,
        billStyle: 'spoon',
      });
    } else if (speciesId === 'ibis') {
      built = buildLongWader({
        bodyHex: 0x5c2f24,
        wingTipHex: 0x2c3b2e,
        legHex: 0x3b3531,
        billHex: 0x453b34,
        legHeight: 0.54,
        neckHeight: 0.42,
        scale: 0.78,
        billStyle: 'curved',
      });
    } else if (speciesId === 'egret') {
      built = buildLongWader({
        bodyHex: 0xfaf9f5,
        wingTipHex: 0xfaf9f5,
        legHex: 0x202328,
        billHex: 0xeba92d,
        legHeight: 0.88,
        neckHeight: 0.66,
        scale: 0.96,
        billStyle: 'pointed',
      });
    } else if (speciesId === 'plover') {
      built = buildCoastalBird({
        bodyHex: 0xf3efe8,
        backHex: 0xb89c78,
        billHex: 0x232220,
        legHex: 0x35322e,
        span: 0.42,
        scale: 0.72,
        legHeight: 0.14,
      });
    } else if (speciesId === 'gull') {
      built = buildCoastalBird({
        bodyHex: 0xf7f4f0,
        backHex: 0xbac3cc,
        billHex: 0xb83535,
        legHex: 0xc23e3e,
        span: 0.92,
        scale: 1.05,
        legHeight: 0.18,
      });
    } else if (speciesId === 'tern') {
      built = buildCoastalBird({
        bodyHex: 0xf7f7f5,
        backHex: 0xaab4be,
        billHex: 0xe3392b,
        legHex: 0x302926,
        blackCap: true,
        forkedTail: true,
        span: 1.08,
        scale: 1.08,
        legHeight: 0.14,
      });
    } else if (speciesId === 'osprey') {
      built = buildOsprey(!!extra.soaring);
    } else if (speciesId === 'kingfisher') built = buildSongbird(0x3a6e9c, 0xf2ede4, true);
    else if (speciesId === 'cardinal') built = buildSongbird(0xd93030, 0xc42929, true);
    else if (speciesId === 'bluebird') built = buildSongbird(0x2f74c9, 0xe89b5e);
    else if (speciesId === 'owl') built = buildOwl();
    else if (speciesId === 'hawk') built = buildHawk(!!extra.soaring);
    else if (speciesId === 'eagle') built = buildEagle(!!extra.soaring);
    else if (speciesId === 'turtle') built = buildTurtle();
    else built = buildFrog();

    const aquatic =
      speciesId === 'duck' ||
      speciesId === 'swan' ||
      speciesId === 'shoveler' ||
      (speciesId === 'gull' && !extra.soaring && !extra.perched);
    let spawnX = x;
    let spawnZ = z;
    if (!extra.fixedPos && !aquatic && !extra.soaring && !extra.wader) {
      if (!extra.shorebird || isDeepWater(spawnX, spawnZ)) {
        [spawnX, spawnZ] = findDryClearPos(x, z);
      }
    }

    const y = extra.fixedPos ? extra.fixedPos.y : getTerrainHeight(spawnX, spawnZ);
    built.group.position.set(
      extra.fixedPos ? extra.fixedPos.x : spawnX,
      y,
      extra.fixedPos ? extra.fixedPos.z : spawnZ
    );
    const startYaw = Math.random() * Math.PI * 2;
    if (!extra.stationary) built.group.rotation.y = startYaw;
    if (!extra.soaring && built.leftWing && built.rightWing) {
      built.leftWing.rotation.set(0, -1.28, 0.22);
      built.rightWing.rotation.set(0, 1.28, -0.22);
    }

    // Rare Variant (Albino / Melanistic / Golden) ~12% spawn chance
    let variantLabel = extra.variant || null;
    if (!variantLabel && Math.random() < 0.12) {
      const r = Math.random();
      variantLabel = r < 0.45 ? 'Albino' : r < 0.8 ? 'Melanistic' : 'Golden';
    }
    if (variantLabel) {
      const tintHex = variantLabel === 'Albino' ? 0xf5f2eb : variantLabel === 'Melanistic' ? 0x22252c : 0xe6b448;
      const clonedMats = new Map();
      built.group.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const m = obj.material;
        if (m.color && m.color.getHex() !== 0x111111 && m.color.getHex() !== 0x0a0a0a) {
          let nextM = clonedMats.get(m);
          if (!nextM) {
            nextM = m.clone();
            nextM.color.setHex(tintHex);
            if (variantLabel === 'Albino') {
              nextM.emissive?.setHex(0x2a2720);
              nextM.emissiveIntensity = 0.22;
            } else if (variantLabel === 'Golden') {
              nextM.emissive?.setHex(0x3a2808);
              nextM.emissiveIntensity = 0.18;
            }
            clonedMats.set(m, nextM);
          }
          obj.material = nextM;
        }
      });
    }
    if (!aquatic && !extra.soaring && !extra.perchedBird) {
      const cShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
      cShadow.scale.set(built.radius * 0.95, 1, built.radius * 1.15);
      cShadow.position.y = 0.025;
      built.group.add(cShadow);
    }
    wildlifeRoot.add(built.group);

    animals.push({
      speciesId,
      name: catalog.name,
      rarity: catalog.rarity,
      basePay: catalog.basePay,
      description: catalog.description,
      group: built.group,
      headGroup: built.headGroup,
      tailGroup: built.tailGroup,
      bodyTiltGroup: built.bodyTiltGroup || null,
      legsPivot: built.legsPivot || null,
      leftWing: built.leftWing,
      rightWing: built.rightWing,
      legs: built.legs || [],
      centerOffset: built.centerOffset,
      state: 'idle',
      behaviorLabel: extra.defaultBehavior || 'Resting',
      defaultBehavior: extra.defaultBehavior || 'Resting',
      timer: 0.6 + Math.random() * 4.0,
      hopTimer: 12 + Math.random() * 18,
      targetPos: new THREE.Vector3(spawnX, y, spawnZ),
      homePos: new THREE.Vector3(spawnX, y, spawnZ),
      baseSoarCenter: extra.soarCenter ? extra.soarCenter.clone() : null,
      soarCenter: extra.soarCenter ? extra.soarCenter.clone() : null,
      soarRadius: extra.soarRadius || 24,
      orbitCenter: new THREE.Vector3(spawnX, y, spawnZ),
      orbitAngle: 0,
      isDescending: false,
      wanderHeading: startYaw,
      wanderTurn: (Math.random() - 0.5) * 0.4,
      speed: extra.speed ?? 1.7,
      spookRadius: extra.spookRadius ?? 8.0,
      aquatic,
      wader: !!extra.wader,
      shorebird: !!extra.shorebird,
      stationary: !!extra.stationary,
      perchedBird: !!extra.perchedBird,
      perchTypes: extra.perchTypes || null,
      soaring: !!extra.soaring,
      activeTimes: extra.activeTimes || null,
      huntTarget: null,
      huntCooldown: 8 + Math.random() * 14,
      isDiving: false,
      divePhase: 0,
      diveTimer: 12 + Math.random() * 18,
      strikeTimer: 8 + Math.random() * 12,
      phase: Math.random() * Math.PI * 2,
      variant: variantLabel,
      height: built.height ?? built.centerOffset * 1.8,
    });
  }

  // Fallback valley wading list if none collected by world
  const wadingPool =
    world.wadingSpots && world.wadingSpots.length > 0
      ? world.wadingSpots
      : [
          new THREE.Vector3(POND_CENTER.x - 11.2, WATER_LEVEL - 0.25, POND_CENTER.y + 8.8),
          new THREE.Vector3(POND_CENTER.x + 10.5, WATER_LEVEL - 0.24, POND_CENTER.y - 7.5),
          new THREE.Vector3(POND_CENTER.x + 9.2, WATER_LEVEL - 0.24, POND_CENTER.y + 9.8),
          new THREE.Vector3(-4, WATER_LEVEL - 0.25, 11),
          new THREE.Vector3(6, WATER_LEVEL - 0.25, 4),
          new THREE.Vector3(-18, WATER_LEVEL - 0.25, 18),
        ];

  const shorePool =
    world.shoreSpots && world.shoreSpots.length > 0
      ? world.shoreSpots
      : [new THREE.Vector3(0, 0.05, 38), new THREE.Vector3(24, 0.05, 37), new THREE.Vector3(-24, 0.05, 37)];

  if (isCircuit) {
    // ==========================================================
    // REDROCK RIDGE LOOP — CANYON & OASIS WILDLIFE
    // ==========================================================
    const oasisWaders = ['flamingo', 'egret', 'stilt', 'greyheron'];
    oasisWaders.forEach((id, idx) => {
      const spot = wadingPool[idx % wadingPool.length];
      spawnAnimal(id, spot.x, spot.z, {
        fixedPos: new THREE.Vector3(spot.x, WATER_LEVEL - 0.22, spot.z),
        wader: true,
        speed: 0.55,
        spookRadius: 11,
        defaultBehavior: 'Wading in Canyon Oasis',
      });
    });
    spawnAnimal('camel', -12, -28, { speed: 1.4, spookRadius: 10, defaultBehavior: 'Crossing Redrock Flats' });
    spawnAnimal('camel', 34, 24, { speed: 1.3, spookRadius: 10, defaultBehavior: 'Grazing Near Parkway' });
    spawnAnimal('ibex', -62, -48, { speed: 1.8, spookRadius: 12, defaultBehavior: 'Climbing Canyon Ridge' });
    spawnAnimal('ibex', 64, -38, { speed: 1.8, spookRadius: 12, defaultBehavior: 'Scanning Redrock Cliffs' });
    spawnAnimal('arabianfox', -24, 10, { speed: 2.2, spookRadius: 11, defaultBehavior: 'Trotting Along Shoulder' });
    spawnAnimal('arabianfox', 28, -28, { speed: 2.2, spookRadius: 11, defaultBehavior: 'Hunting Desert Lizards' });
    spawnAnimal('leopard', 68, 18, { speed: 2.4, spookRadius: 14, defaultBehavior: 'Prowling Redrock Mesa', activeTimes: ['dawn', 'golden', 'dusk'] });
    spawnAnimal('deer', 22, 8, { speed: 1.7, spookRadius: 11, defaultBehavior: 'Drinking at Oasis' });
    spawnAnimal('rabbit', -16, -8, { speed: 2.1, spookRadius: 8, defaultBehavior: 'Foraging Canyon Scrub' });
    spawnAnimal('osprey', 14, -6, { soaring: true, soarCenter: new THREE.Vector3(14, 13.5, -6), soarRadius: 24, speed: 4.0, defaultBehavior: 'Circling Canyon Oasis' });
    spawnAnimal('eagle', -20, -20, { soaring: true, soarCenter: new THREE.Vector3(-10, 17, -10), soarRadius: 34, speed: 4.4, defaultBehavior: 'Soaring Above Scenic Loop' });
  } else if (isDarbat) {
    // ==========================================================
    // WADI DARBAT (DHOFAR MOUNTAINS, OMAN) — KHAREEF WILDLIFE
    // ==========================================================
    const pickWadiWader = (idx) => wadingPool[idx % wadingPool.length];
    const darbatWaders = [
      { id: 'flamingo', behavior: 'Filtering Emerald Pool' },
      { id: 'flamingo', behavior: 'Filtering Emerald Pool' },
      { id: 'egret', behavior: 'Stalking Fish in Shallows' },
      { id: 'greyheron', behavior: 'Watching Waterfall Pool' },
      { id: 'spoonbill', behavior: 'Sweeping Bill Side to Side' },
      { id: 'ibis', behavior: 'Probing River Mudflats' },
      { id: 'stilt', behavior: 'Stepping Through Shallows' },
    ];
    darbatWaders.forEach((w, idx) => {
      const spot = pickWadiWader(idx * 3);
      spawnAnimal(w.id, spot.x, spot.z, {
        fixedPos: new THREE.Vector3(spot.x, WATER_LEVEL - 0.24, spot.z),
        wader: true,
        speed: 0.85,
        spookRadius: 11.5,
        defaultBehavior: w.behavior,
      });
    });

    for (let i = 0; i < 3; i++) {
      spawnAnimal('shoveler', (i - 1) * 7, -10 + (i % 2) * 5, {
        aquatic: true,
        speed: 1.25,
        spookRadius: 11,
        defaultBehavior: 'Gliding on Wadi Pool',
      });
    }

    for (let i = 0; i < 2; i++) {
      spawnAnimal('arabianfox', i === 0 ? -24 : 26, i === 0 ? 10 : -8, {
        speed: 1.85,
        spookRadius: 14,
        defaultBehavior: 'Prowling Khareef Banks',
      });
    }

    const perchesDarbat = world.perches && world.perches.length > 0 ? world.perches : [new THREE.Vector3(-6, 2.5, 18.1), new THREE.Vector3(6, 2.5, 18.1)];
    for (let i = 0; i < 2; i++) {
      const pObj = perchesDarbat[(i * 3) % perchesDarbat.length];
      const p = pObj.pos || pObj;
      spawnAnimal('omanikingfisher', p.x, p.z, {
        fixedPos: p.clone(),
        stationary: true,
        perchedBird: true,
        spookRadius: 10,
        defaultBehavior: 'Watching Emerald River',
      });
    }

    spawnAnimal('osprey', 0, -12, {
      soaring: true,
      soarCenter: new THREE.Vector3(0, 22, -10),
      soarRadius: 22,
      defaultBehavior: 'Soaring Above Waterfall',
    });

    spawnAnimal('plover', 16, 6, {
      shorebird: true,
      speed: 2.1,
      spookRadius: 9,
      defaultBehavior: 'Pecking River Pebbles',
    });

    spawnAnimal('leopard', -68, -58, {
      speed: 2.35,
      spookRadius: 21,
      defaultBehavior: 'Stalking High Limestone Cliffs',
    });
    spawnAnimal('leopard', 74, -44, {
      speed: 2.35,
      spookRadius: 21,
      activeTimes: ['dawn', 'golden', 'dusk'],
      defaultBehavior: 'Shadowing Back Gorge',
    });
    spawnAnimal('ibex', 64, -52, {
      speed: 1.55,
      spookRadius: 17,
      defaultBehavior: 'Climbing Outer Gorge Ridges',
    });
    spawnAnimal('ibex', -72, -18, {
      speed: 1.5,
      spookRadius: 17,
      defaultBehavior: 'Grazing Remote Cliffs',
    });
    spawnAnimal('oryx', 82, 24, {
      speed: 2.1,
      spookRadius: 17,
      defaultBehavior: 'Grazing Far Khareef Plateau',
    });
    spawnAnimal('oryx', -86, 48, {
      speed: 2.1,
      spookRadius: 17,
      defaultBehavior: 'Standing Sentinel in Backlands',
    });
    spawnAnimal('camel', 52, 58, {
      speed: 1.15,
      spookRadius: 12,
      defaultBehavior: 'Wandering Outer Khareef Valley',
    });
    spawnAnimal('camel', -58, 72, {
      speed: 1.1,
      spookRadius: 12,
      defaultBehavior: 'Grazing Far Valley Grass',
    });
    spawnAnimal('pelican', 22, 18, {
      speed: 0.9,
      spookRadius: 10.5,
      defaultBehavior: 'Resting by Wadi Lagoon',
    });
    spawnAnimal('pelican', -26, 44, {
      speed: 0.9,
      spookRadius: 10.5,
      defaultBehavior: 'Preening Near Water Edge',
    });
  } else if (isDahariz) {
    // ==========================================================
    // KHOR AL DAHARIZ (SALALAH, OMAN) — REALISTIC SPACED WILDLIFE
    // ==========================================================
    const usedWaderSpots = [];
    const pickSpacedWader = (minX = -42, maxX = 32, minSep = 14) => {
      const inRange = wadingPool.filter((w) => w.x >= minX && w.x <= maxX);
      const pool = inRange.length > 0 ? inRange : wadingPool;
      for (let attempt = 0; attempt < 50; attempt++) {
        const cand = pool[Math.floor(Math.random() * pool.length)];
        const tooClose = usedWaderSpots.some((u) => Math.hypot(u.x - cand.x, u.z - cand.z) < minSep);
        if (!tooClose) {
          usedWaderSpots.push(cand);
          return cand;
        }
      }
      // Deterministic max-min-distance scan across entire wadingPool so birds NEVER stack!
      let bestCand = wadingPool[0];
      let bestMinDist = -1;
      for (const cand of wadingPool) {
        let minD = Infinity;
        for (const u of usedWaderSpots) {
          const d = Math.hypot(u.x - cand.x, u.z - cand.z);
          if (d < minD) minD = d;
        }
        if (minD > bestMinDist) {
          bestMinDist = minD;
          bestCand = cand;
        }
      }
      usedWaderSpots.push(bestCand);
      return bestCand;
    };

    // 1. Small trio of Greater Flamingos filtering in the central khawr shoals ("Flamingo salalah")
    const flamAnchor = pickSpacedWader(-14, 14, 14);
    for (let i = 0; i < 3; i++) {
      const fx = flamAnchor.x + (i - 1) * 2.8;
      const fz = flamAnchor.z + ((i % 2) - 0.5) * 1.8;
      spawnAnimal('flamingo', fx, fz, {
        fixedPos: new THREE.Vector3(fx, WATER_LEVEL - 0.24, fz),
        wader: true,
        speed: 0.7,
        spookRadius: 10.5,
        defaultBehavior: 'Filtering Shallow Khawr',
      });
    }

    // 2. Solitary Eurasian Spoonbill in western reed shallows
    const spoonPos = pickSpacedWader(-40, -22, 16);
    spawnAnimal('spoonbill', spoonPos.x, spoonPos.z, {
      fixedPos: new THREE.Vector3(spoonPos.x, WATER_LEVEL - 0.22, spoonPos.z),
      wader: true,
      speed: 0.75,
      spookRadius: 9.0,
      defaultBehavior: 'Sweeping Bill in Mudflats',
    });

    // 3. Pair of Glossy Ibises probing mudflats in central-south reeds
    const ibisAnchor = pickSpacedWader(-14, 12, 18);
    for (let i = 0; i < 2; i++) {
      const ix = ibisAnchor.x + i * 2.4;
      const iz = ibisAnchor.z + i * 1.1;
      spawnAnimal('ibis', ix, iz, {
        fixedPos: new THREE.Vector3(ix, WATER_LEVEL - 0.16, iz),
        wader: true,
        speed: 0.88,
        spookRadius: 7.5,
        defaultBehavior: 'Probing Mudflats',
      });
    }

    // 4. Solitary Great White Egret, Grey Heron, Western Reef Heron & Black-winged Stilt
    const egretPos = pickSpacedWader(-36, 0, 18);
    spawnAnimal('egret', egretPos.x, egretPos.z, {
      fixedPos: new THREE.Vector3(egretPos.x, WATER_LEVEL - 0.22, egretPos.z),
      wader: true,
      speed: 0.68,
      spookRadius: 8.5,
      defaultBehavior: 'Stalking Lagoon Shallows',
    });
    const heronPos = pickSpacedWader(16, 30, 16);
    spawnAnimal('greyheron', heronPos.x, heronPos.z, {
      fixedPos: new THREE.Vector3(heronPos.x, WATER_LEVEL - 0.24, heronPos.z),
      wader: true,
      speed: 0.62,
      spookRadius: 8.5,
      defaultBehavior: 'Standing Poised in Reeds',
    });
    const reefPos = pickSpacedWader(42, 54, 16);
    spawnAnimal('reefheron', reefPos.x, reefPos.z, {
      fixedPos: new THREE.Vector3(reefPos.x, WATER_LEVEL - 0.22, reefPos.z),
      wader: true,
      speed: 0.65,
      spookRadius: 8.5,
      defaultBehavior: 'Hunting Along East Reeds',
    });
    const stiltPos = pickSpacedWader(-52, -30, 14);
    spawnAnimal('stilt', stiltPos.x, stiltPos.z, {
      fixedPos: new THREE.Vector3(stiltPos.x, WATER_LEVEL - 0.18, stiltPos.z),
      wader: true,
      speed: 0.85,
      spookRadius: 8.0,
      defaultBehavior: 'Stepping Through Shallows',
    });

    // 5. Kentish Plovers & Crab-plovers spaced along Dahariz Beach & Sandbar
    for (let i = 0; i < 2; i++) {
      const sp = shorePool[(i * 27) % shorePool.length];
      spawnAnimal('plover', sp.x, sp.z, {
        fixedPos: sp.clone(),
        shorebird: true,
        speed: 2.3,
        spookRadius: 6.5,
        defaultBehavior: 'Scurrying Along Surf',
      });
    }
    const cpSpot = shorePool[Math.floor(shorePool.length * 0.6)];
    spawnAnimal('crabplover', cpSpot.x, cpSpot.z, {
      fixedPos: cpSpot.clone(),
      shorebird: true,
      speed: 1.9,
      spookRadius: 8.0,
      defaultBehavior: 'Patrolling White Sandbar',
    });

    // 6. Northern Shoveler & Slender-billed Gulls on the khawr
    spawnAnimal('shoveler', -8, -4, {
      fixedPos: new THREE.Vector3(-8, WATER_LEVEL - 0.04, -4),
      speed: 1.05,
      spookRadius: 7.0,
      defaultBehavior: 'Dabbling in Khawr Channel',
    });
    spawnAnimal('gull', 10, -2, {
      fixedPos: new THREE.Vector3(10, WATER_LEVEL - 0.03, -2),
      speed: 1.0,
      spookRadius: 7.5,
      defaultBehavior: 'Floating on Lagoon',
    });
    spawnAnimal('gull', 14, 34, {
      fixedPos: new THREE.Vector3(14, 15, 34),
      soaring: true,
      soarCenter: new THREE.Vector3(10, 15, 34),
      soarRadius: 26,
      defaultBehavior: 'Gliding Over Dahariz Surf',
    });

    // 7. White-breasted Kingfisher on Western Mangrove / Island Perch + Caspian Tern soaring
    const kpList = world.perches.filter((p) => p.type === 'mangrove' || p.type === 'fence');
    if (kpList.length > 0) {
      const kp = kpList[0];
      spawnAnimal('omanikingfisher', kp.pos.x, kp.pos.z, {
        fixedPos: kp.pos.clone(),
        stationary: true,
        perchedBird: true,
        perchTypes: ['mangrove', 'fence'],
        spookRadius: 6.0,
        defaultBehavior: 'Watching Khawr from Perch',
      });
    }
    spawnAnimal('tern', -16, 26, {
      fixedPos: new THREE.Vector3(-16, 17, 26),
      soaring: true,
      soarCenter: new THREE.Vector3(-12, 17, 26),
      soarRadius: 30,
      defaultBehavior: 'Scanning Lagoon for Mullet',
    });

    // 8. Osprey soaring high over the khawr
    spawnAnimal('osprey', 0, -2, {
      fixedPos: new THREE.Vector3(0, 24, -2),
      soaring: true,
      soarCenter: new THREE.Vector3(0, 24, -2),
      soarRadius: 36,
      defaultBehavior: 'Circling High Above Lagoon',
    });

    // 9. Two Arabian Red Foxes roaming the palm groves & northern dunes
    spawnAnimal('arabianfox', -42, -28, { speed: 2.45, spookRadius: 10.5, defaultBehavior: 'Prowling Coastal Palms' });
    spawnAnimal('arabianfox', 40, 18, { speed: 2.45, spookRadius: 10.5, defaultBehavior: 'Trotting Along Dunes' });

    spawnAnimal('camel', 36, 22, {
      speed: 1.05,
      spookRadius: 12,
      defaultBehavior: 'Resting Near Amazing Beach',
    });
    spawnAnimal('seaturtle', 10, 38, {
      stationary: true,
      fixedPos: new THREE.Vector3(10, 0.56, 38),
      spookRadius: 8,
      defaultBehavior: 'Basking on Sandbar',
    });
    spawnAnimal('seaturtle', -18, 40, {
      stationary: true,
      fixedPos: new THREE.Vector3(-18, 0.56, 40),
      spookRadius: 8,
      defaultBehavior: 'Heading to Arabian Sea',
    });

    // 10. Time-of-Day Dynamic Wildlife (Dawn/Golden Flocks + Dusk Nocturnal Hunters)
    const morningFlam = pickSpacedWader(-30, 10, 10);
    spawnAnimal('flamingo', morningFlam.x, morningFlam.z, {
      fixedPos: new THREE.Vector3(morningFlam.x, WATER_LEVEL - 0.24, morningFlam.z),
      wader: true,
      speed: 0.72,
      spookRadius: 10.0,
      activeTimes: ['morning', 'golden'],
      defaultBehavior: 'Dawn Filtering in Khawr',
    });
    const morningCp = shorePool[Math.floor(shorePool.length * 0.25)];
    spawnAnimal('crabplover', morningCp.x, morningCp.z, {
      fixedPos: morningCp.clone(),
      shorebird: true,
      speed: 1.9,
      spookRadius: 8.0,
      activeTimes: ['morning', 'golden'],
      defaultBehavior: 'Foraging at Tide Edge',
    });
    spawnAnimal('arabianfox', 28, -22, {
      speed: 2.6,
      spookRadius: 10.5,
      activeTimes: ['dusk'],
      defaultBehavior: 'Nocturnal Prowl',
    });
    spawnAnimal('caracal', -88, -62, {
      speed: 2.6,
      spookRadius: 16.5,
      defaultBehavior: 'Stalking Back Palm Dunes',
    });
    spawnAnimal('caracal', 92, -58, {
      speed: 2.6,
      spookRadius: 16.5,
      defaultBehavior: 'Scanning Outer Coastal Dunes',
    });
    spawnAnimal('arabianfox', -105, 18, {
      speed: 2.5,
      spookRadius: 13.0,
      defaultBehavior: 'Prowling Far West Road',
    });
    spawnAnimal('camel', 96, 34, {
      speed: 1.05,
      spookRadius: 12.5,
      defaultBehavior: 'Crossing Outer Sandbar',
    });
    spawnAnimal('jackal', -84, -46, {
      speed: 2.55,
      spookRadius: 14.5,
      defaultBehavior: 'Trotting Along Outer Khawr Dunes',
    });
    spawnAnimal('jackal', 74, -22, {
      speed: 2.55,
      spookRadius: 14.5,
      defaultBehavior: 'Scouting Coastal Scrub',
    });
  } else {
    // ==========================================================
    // PINEWOOD VALLEY — FULL ROAMING ECOSYSTEM (22 SPECIES)
    // ==========================================================
    // Outer Open-World Backwoods, Highway & Landmark Wildlife (spread deep so tracking is rewarding)
    spawnAnimal('deer', 185, 65, { speed: 2.2, spookRadius: 13.5, defaultBehavior: 'Grazing East Wildflower Ridge' });
    spawnAnimal('deer', 175, 42, { speed: 2.2, spookRadius: 13.5, defaultBehavior: 'Browsing Ridge' });
    spawnAnimal('deer', -135, -185, { speed: 2.25, spookRadius: 14.0, defaultBehavior: 'Grazing Deep North Clearing' });
    spawnAnimal('deer', 125, 195, { speed: 2.25, spookRadius: 14.0, defaultBehavior: 'Browsing South Pines' });
    spawnAnimal('fox', 160, -110, { speed: 2.45, spookRadius: 11.5, defaultBehavior: 'Trotting Along Main Road' });
    spawnAnimal('fox', -195, -125, { speed: 2.45, spookRadius: 11.5, defaultBehavior: 'Hunting Far West Hollow' });
    spawnAnimal('fox', 85, 225, { speed: 2.45, spookRadius: 11.5, defaultBehavior: 'Stalking South Meadow' });
    spawnAnimal('lynx', 36, -185, { speed: 2.45, spookRadius: 15.5, defaultBehavior: 'Stalking Firewatch Pines' });
    spawnAnimal('redstag', 186, 58, { speed: 2.1, spookRadius: 15.0, defaultBehavior: 'Bugling on Wildflower Ridge' });
    spawnAnimal('redstag', -142, -168, { speed: 2.1, spookRadius: 15.0, defaultBehavior: 'Grazing Deep North Timberline' });
    spawnAnimal('snowyowl', 38, -192, { stationary: true, perchedBird: true, spookRadius: 11.5, defaultBehavior: 'Perched Watching Clearing' });
    spawnAnimal('snowyowl', -182, -56, { stationary: true, spookRadius: 11.5, defaultBehavior: 'Silent Watch in Mossy Canyon' });
    spawnAnimal('lynx', -210, -140, { speed: 2.45, spookRadius: 15.5, defaultBehavior: 'Prowling Back Northwoods' });
    spawnAnimal('lynx', 220, 115, { speed: 2.45, spookRadius: 15.5, defaultBehavior: 'Watching Far East Ridge' });
    spawnAnimal('wolf', -160, -45, { speed: 2.65, spookRadius: 16.0, defaultBehavior: 'Patrolling West Canyon' });
    spawnAnimal('wolf', 145, -205, { speed: 2.65, spookRadius: 16.0, defaultBehavior: 'Running Back North Timberline' });
    spawnAnimal('wolf', -95, 235, { speed: 2.65, spookRadius: 16.0, defaultBehavior: 'Stalking South Frontier' });
    spawnAnimal('bear', -175, 35, { speed: 1.8, spookRadius: 15.0, defaultBehavior: 'Foraging Near Highway' });
    spawnAnimal('bear', 215, -65, { speed: 1.8, spookRadius: 15.0, defaultBehavior: 'Roaming Far East Groves' });
    spawnAnimal('bear', -65, -235, { speed: 1.8, spookRadius: 15.0, defaultBehavior: 'Foraging Deep North Ridge' });
    spawnAnimal('moose', -25, 185, { speed: 1.85, spookRadius: 14.5, defaultBehavior: 'Grazing South Meadow' });
    spawnAnimal('moose', -225, 95, { speed: 1.85, spookRadius: 14.5, defaultBehavior: 'Wading Far West Marsh' });
    spawnAnimal('moose', 175, 155, { speed: 1.85, spookRadius: 14.5, defaultBehavior: 'Browsing Backwoods Willows' });
    spawnAnimal('badger', -145, 125, { speed: 1.65, spookRadius: 9.0, defaultBehavior: 'Digging Near Back Boulders' });
    spawnAnimal('badger', 165, -165, { speed: 1.65, spookRadius: 9.0, defaultBehavior: 'Sniffing Remote Burrow' });
    spawnAnimal('eagle', 28, -205, { soaring: true, soarCenter: new THREE.Vector3(28, 32, -205), soarRadius: 34, defaultBehavior: 'Soaring Over Firewatch Tower' });
    spawnAnimal('rabbit', -28, 32, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Nibbling Clover' });
    spawnAnimal('rabbit', 16, 28, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Nibbling Clover' });
    spawnAnimal('rabbit', -120, -60, { speed: 2.7, spookRadius: 8.5, defaultBehavior: 'Foraging in Back Clearing' });

    spawnAnimal('raccoon', -31, 36, { speed: 1.9, spookRadius: 7.5, defaultBehavior: 'Foraging by Trail' });
    spawnAnimal('raccoon', -105, 85, { speed: 1.9, spookRadius: 8.0, defaultBehavior: 'Foraging Near Back Trail' });
    spawnAnimal('raccoon', 135, -35, { speed: 1.9, spookRadius: 8.0, defaultBehavior: 'Exploring East Hollow' });

    spawnAnimal('fox', 82, -78, { speed: 2.4, spookRadius: 11.0, defaultBehavior: 'Stalking Outer Grass' });
    spawnAnimal('deer', 92, 54, { speed: 2.25, spookRadius: 13.5, defaultBehavior: 'Grazing Outer Meadow' });

    spawnAnimal('otter', -6, 14, { speed: 1.75, spookRadius: 9.5, defaultBehavior: 'Exploring Pond Bank' });
    spawnAnimal('otter', 14, 10, { speed: 1.75, spookRadius: 9.5, defaultBehavior: 'Sunbathing Near Creek' });
    spawnAnimal('swan', 110, 90, {
      fixedPos: new THREE.Vector3(110, WATER_LEVEL - 0.04, 90),
      speed: 0.95,
      spookRadius: 7.5,
      defaultBehavior: 'Gliding on Backwoods Lake',
    });
    spawnAnimal('duck', 105, 96, {
      fixedPos: new THREE.Vector3(105, WATER_LEVEL - 0.04, 96),
      speed: 1.2,
      spookRadius: 7.0,
      defaultBehavior: 'Paddling on Backwoods Lake',
    });
    spawnAnimal('heron', 92, 92, {
      fixedPos: new THREE.Vector3(92, WATER_LEVEL - 0.24, 92),
      wader: true,
      speed: 0.7,
      spookRadius: 8.5,
      defaultBehavior: 'Stalking Lake Shallows',
    });

    for (let i = 0; i < Math.min(4, world.logSpots.length); i++) {
      const lp = world.logSpots[i];
      spawnAnimal('squirrel', lp.x, lp.z, {
        fixedPos: lp.clone(),
        stationary: true,
        spookRadius: 4.5,
        defaultBehavior: 'Perched on Mossy Log',
      });
    }

    spawnAnimal('duck', POND_CENTER.x + 3, POND_CENTER.y - 2, {
      fixedPos: new THREE.Vector3(POND_CENTER.x + 3, WATER_LEVEL - 0.04, POND_CENTER.y - 2),
      speed: 1.2,
      spookRadius: 6.0,
      defaultBehavior: 'Gliding on Pond',
    });
    spawnAnimal('duck', POND_CENTER.x - 4, POND_CENTER.y - 4, {
      fixedPos: new THREE.Vector3(POND_CENTER.x - 4, WATER_LEVEL - 0.04, POND_CENTER.y - 4),
      speed: 1.1,
      spookRadius: 6.0,
      defaultBehavior: 'Paddling Gently',
    });
    spawnAnimal('duck', POND_CENTER.x + 6, POND_CENTER.y + 4, {
      fixedPos: new THREE.Vector3(POND_CENTER.x + 6, WATER_LEVEL - 0.04, POND_CENTER.y + 4),
      speed: 1.15,
      spookRadius: 6.0,
      defaultBehavior: 'Dipping for Food',
    });

    spawnAnimal('swan', POND_CENTER.x - 1, POND_CENTER.y + 6, {
      fixedPos: new THREE.Vector3(POND_CENTER.x - 1, WATER_LEVEL - 0.04, POND_CENTER.y + 6),
      speed: 0.95,
      spookRadius: 6.5,
      defaultBehavior: 'Gliding Gracefully',
    });
    spawnAnimal('swan', POND_CENTER.x + 5, POND_CENTER.y - 7, {
      fixedPos: new THREE.Vector3(POND_CENTER.x + 5, WATER_LEVEL - 0.04, POND_CENTER.y - 7),
      speed: 0.9,
      spookRadius: 6.5,
      defaultBehavior: 'Gliding Gracefully',
    });

    spawnAnimal('heron', POND_CENTER.x - 11.2, POND_CENTER.y + 8.8, {
      fixedPos: new THREE.Vector3(POND_CENTER.x - 11.2, WATER_LEVEL - 0.25, POND_CENTER.y + 8.8),
      wader: true,
      speed: 0.65,
      spookRadius: 7.5,
      defaultBehavior: 'Stalking Fish in Shallows',
    });
    spawnAnimal('heron', -4, 11, {
      fixedPos: new THREE.Vector3(-4, WATER_LEVEL - 0.25, 11),
      wader: true,
      speed: 0.65,
      spookRadius: 7.5,
      defaultBehavior: 'Wading in Creek',
    });

    spawnAnimal('kingfisher', -16.8, 14.5, {
      fixedPos: new THREE.Vector3(-16.8, 1.38, 14.5),
      stationary: true,
      perchedBird: true,
      perchTypes: ['fence', 'rock', 'tree'],
      spookRadius: 5.0,
      defaultBehavior: 'Watching Creek from Rail',
    });

    spawnAnimal('turtle', world.turtleRockPos.x, world.turtleRockPos.z, {
      fixedPos: new THREE.Vector3(world.turtleRockPos.x, world.turtleRockPos.y + 0.59, world.turtleRockPos.z),
      stationary: true,
      spookRadius: 4.5,
      defaultBehavior: 'Sunbathing on Rock',
    });

    for (let i = 0; i < Math.min(3, world.lilyPadPositions.length); i++) {
      const lp = world.lilyPadPositions[i * 3] || world.lilyPadPositions[i];
      spawnAnimal('frog', lp.x, lp.z, {
        fixedPos: lp.clone(),
        stationary: true,
        spookRadius: 4.0,
        defaultBehavior: 'Resting on Lily Pad',
      });
    }

    const rockPerches = world.perches.filter((p) => p.type === 'rock');
    for (let i = 0; i < Math.min(3, rockPerches.length); i++) {
      const p = rockPerches[i * 3] || rockPerches[i];
      spawnAnimal('cardinal', p.pos.x, p.pos.z, {
        fixedPos: p.pos.clone(),
        stationary: true,
        perchedBird: true,
        perchTypes: ['rock', 'fence', 'tree'],
        spookRadius: 5.5,
        defaultBehavior: 'Perched & Singing',
      });
    }

    const fencePerches = world.perches.filter((p) => p.type === 'fence');
    for (const p of fencePerches) {
      spawnAnimal('bluebird', p.pos.x, p.pos.z, {
        fixedPos: p.pos.clone(),
        stationary: true,
        perchedBird: true,
        perchTypes: ['fence', 'rock', 'tree'],
        spookRadius: 5.5,
        defaultBehavior: 'Singing on Post',
      });
    }

    const treePerches = world.perches.filter((p) => p.type === 'tree');
    for (let i = 0; i < Math.min(3, treePerches.length); i++) {
      const p = treePerches[i * 3] || treePerches[i];
      spawnAnimal('owl', p.pos.x, p.pos.z, {
        fixedPos: p.pos.clone(),
        stationary: true,
        perchedBird: true,
        perchTypes: ['tree'],
        spookRadius: 4.0,
        defaultBehavior: 'Watching from Pine',
      });
    }

    spawnAnimal('hawk', world.hawkRockPos.x, world.hawkRockPos.z, {
      fixedPos: world.hawkRockPos.clone(),
      stationary: true,
      perchedBird: true,
      perchTypes: ['rock', 'tree'],
      spookRadius: 5.0,
      defaultBehavior: 'Surveying the Valley',
    });
    spawnAnimal('hawk', 0, 0, {
      fixedPos: new THREE.Vector3(0, 22, 0),
      soaring: true,
      soarCenter: new THREE.Vector3(0, 22, 0),
      soarRadius: 34,
      defaultBehavior: 'Soaring High Overhead',
    });
    spawnAnimal('eagle', POND_CENTER.x, POND_CENTER.y, {
      fixedPos: new THREE.Vector3(POND_CENTER.x, 26, POND_CENTER.y),
      soaring: true,
      soarCenter: new THREE.Vector3(POND_CENTER.x, 26, POND_CENTER.y),
      soarRadius: 28,
      defaultBehavior: 'Soaring Above Pond',
    });

    // Time-of-Day Valley Extras (Dawn/Golden Deer & Dusk Nocturnal Owl/Wolf)
    spawnAnimal('deer', 14, 12, {
      speed: 2.2,
      spookRadius: 12.0,
      activeTimes: ['morning', 'golden'],
      defaultBehavior: 'Grazing Morning Mist',
    });
    spawnAnimal('wolf', -28, -32, {
      speed: 2.75,
      spookRadius: 12.5,
      activeTimes: ['dusk'],
      defaultBehavior: 'Nocturnal Prowl',
    });
    if (treePerches.length > 1) {
      const p = treePerches[1];
      spawnAnimal('owl', p.pos.x, p.pos.z, {
        fixedPos: p.pos.clone(),
        stationary: true,
        perchedBird: true,
        perchTypes: ['tree'],
        spookRadius: 4.5,
        activeTimes: ['dusk'],
        defaultBehavior: 'Hunting at Dusk',
      });
    }

    // Extra Valley Wildlife Density Pack (ensures all species populate across near & outer zones)
    const extraValleySpawns = [
      ['deer', -48, -22, { speed: 2.2, spookRadius: 13, defaultBehavior: 'Grazing West Meadow' }],
      ['deer', 54, -26, { speed: 2.2, spookRadius: 13, defaultBehavior: 'Browsing East Pines' }],
      ['deer', -92, 62, { speed: 2.2, spookRadius: 13, defaultBehavior: 'Grazing South Grove' }],
      ['fox', -52, 18, { speed: 2.45, spookRadius: 11, defaultBehavior: 'Trotting Along Creek' }],
      ['fox', 44, 38, { speed: 2.45, spookRadius: 11, defaultBehavior: 'Stalking Tall Grass' }],
      ['rabbit', -18, 34, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Hopping Near Path' }],
      ['rabbit', 36, -14, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Nibbling Wildflowers' }],
      ['rabbit', 72, 42, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Foraging Meadow' }],
      ['raccoon', 26, -34, { speed: 1.9, spookRadius: 7.5, defaultBehavior: 'Checking Creek Bank' }],
      ['raccoon', -68, -14, { speed: 1.9, spookRadius: 7.5, defaultBehavior: 'Foraging Pines' }],
      ['badger', -46, -68, { speed: 1.65, spookRadius: 9, defaultBehavior: 'Digging Under Roots' }],
      ['badger', 68, -48, { speed: 1.65, spookRadius: 9, defaultBehavior: 'Sniffing Burrows' }],
      ['redstag', 64, 72, { speed: 2.1, spookRadius: 15, defaultBehavior: 'Striding Through Pines' }],
      ['redstag', -98, -76, { speed: 2.1, spookRadius: 15, defaultBehavior: 'Grazing North Clearing' }],
      ['lynx', -78, -94, { speed: 2.45, spookRadius: 15, defaultBehavior: 'Prowling Pine Ridge' }],
      ['lynx', 96, -88, { speed: 2.45, spookRadius: 15, defaultBehavior: 'Stalking East Hollow' }],
      ['wolf', -82, 92, { speed: 2.65, spookRadius: 16, defaultBehavior: 'Trotting South Timberline' }],
      ['wolf', 88, 125, { speed: 2.65, spookRadius: 16, defaultBehavior: 'Patrolling Lake Trail' }],
      ['bear', -112, -24, { speed: 1.8, spookRadius: 15, defaultBehavior: 'Foraging West Woods' }],
      ['bear', 118, -32, { speed: 1.8, spookRadius: 15, defaultBehavior: 'Wandering East Pines' }],
      ['moose', 42, 112, { speed: 1.85, spookRadius: 14.5, defaultBehavior: 'Wading South Creek' }],
      ['moose', -64, 118, { speed: 1.85, spookRadius: 14.5, defaultBehavior: 'Browsing Willow Bank' }],
      ['otter', 8, -18, { speed: 1.75, spookRadius: 9.5, defaultBehavior: 'Playing by Pond' }],
      ['snowyowl', -62, 68, { stationary: true, spookRadius: 11.5, defaultBehavior: 'Watching Clearing' }],
    ];
    for (const [spId, sx, sz, opts] of extraValleySpawns) {
      spawnAnimal(spId, sx, sz, opts);
    }
  }

  // Pick truly varied, biome-wide waypoints instead of looping around spawn
  function pickRoamLandTarget(currentPos, minDist = 20, maxDist = 85) {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = minDist + Math.random() * (maxDist - minDist);
      const nx = THREE.MathUtils.clamp(currentPos.x + Math.cos(a) * r, xMin, xMax);
      const nz = THREE.MathUtils.clamp(currentPos.z + Math.sin(a) * r, zMin, zMax);
      // Avoid walking straight through cabin interior
      if (!isOman && nx > -51 && nx < -38 && nz > 41 && nz < 51) continue;
      if (!isWetLand(nx, nz)) {
        return new THREE.Vector3(nx, getTerrainHeight(nx, nz), nz);
      }
    }
    return currentPos.clone();
  }

  function pickWaterTarget(currentPos) {
    if (isOman) {
      for (let i = 0; i < 16; i++) {
        const nx = -36 + Math.random() * 64;
        const nz = -56 + Math.random() * 64;
        if (getTerrainHeight(nx, nz) < WATER_LEVEL - 0.12) {
          return new THREE.Vector3(nx, WATER_LEVEL - 0.03, nz);
        }
      }
      return new THREE.Vector3(-8 + (Math.random() - 0.5) * 24, WATER_LEVEL - 0.03, -16 + (Math.random() - 0.5) * 16);
    }
    const a = Math.random() * Math.PI * 2;
    const r = 1.8 + Math.random() * (POND_RADIUS - 4.0);
    return new THREE.Vector3(
      POND_CENTER.x + Math.cos(a) * r,
      WATER_LEVEL - 0.04,
      POND_CENTER.y + Math.sin(a) * r
    );
  }

  function pickRandomPerch(a) {
    if (!world.perches || world.perches.length === 0) return a.homePos.clone();
    const candidates = a.perchTypes
      ? world.perches.filter((p) => a.perchTypes.includes(p.type))
      : world.perches;
    const list = candidates.length > 0 ? candidates : world.perches;
    // Prefer a different perch at least 4m away
    const far = list.filter((p) => p.pos.distanceToSquared(a.group.position) > 16);
    const pool = far.length > 0 ? far : list;
    return pool[Math.floor(Math.random() * pool.length)].pos.clone();
  }

  function pickRandomWadingSpot(currentPos, minDist = 3, maxDist = 28) {
    const close = wadingPool.filter((w) => {
      const d = w.distanceTo(currentPos);
      return d >= minDist && d <= maxDist;
    });
    const pool = close.length > 0 ? close : wadingPool;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return new THREE.Vector3(chosen.x, WATER_LEVEL - 0.22, chosen.z);
  }

  function pickRandomShoreSpot(currentPos) {
    const pool = shorePool.filter((s) => s.distanceTo(currentPos) > 4);
    const list = pool.length > 0 ? pool : shorePool;
    return list[Math.floor(Math.random() * list.length)].clone();
  }

  const tmpVec = new THREE.Vector3();
  const tmpAway = new THREE.Vector3();

  function updateFlyState(a, dt, elapsed, threatPos, distPlayer, playerSpook, distCar, carSpook, isLargeBird, targetFn) {
    if (a.state !== 'fly_away' && a.state !== 'return_perch') {
      a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, 0, Math.min(1, dt * 6));
      a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, 0, Math.min(1, dt * 6));

      if (a.bodyTiltGroup && a.legsPivot) {
        a.bodyTiltGroup.rotation.x = THREE.MathUtils.lerp(a.bodyTiltGroup.rotation.x, 0, Math.min(1, dt * 6));
        a.legsPivot.rotation.x = THREE.MathUtils.lerp(a.legsPivot.rotation.x, 0, Math.min(1, dt * 6));
        a.headGroup.position.set(0, 0.1, 0.24);
      }
      if (a.leftWing && a.rightWing) {
        a.leftWing.rotation.y = THREE.MathUtils.lerp(a.leftWing.rotation.y, -1.28, Math.min(1, dt * 8));
        a.rightWing.rotation.y = THREE.MathUtils.lerp(a.rightWing.rotation.y, 1.28, Math.min(1, dt * 8));
        a.leftWing.rotation.z = THREE.MathUtils.lerp(a.leftWing.rotation.z, 0.22, Math.min(1, dt * 8));
        a.rightWing.rotation.z = THREE.MathUtils.lerp(a.rightWing.rotation.z, -0.22, Math.min(1, dt * 8));
      }

      a.hopTimer -= dt;
      if (threatPos || (a.perchedBird && a.hopTimer <= 0)) {
        a.state = 'fly_away';
        a.isDescending = false;
        a.timer = isLargeBird ? 3.8 : 2.9;
        a.hopTimer = 14 + Math.random() * 20;
        // Pick a brand-new landing perch/wading spot across the map!
        a.homePos.copy(targetFn(a));
        if (threatPos) {
          tmpAway.copy(a.group.position).sub(threatPos).setY(0).normalize();
        } else {
          const randAng = Math.random() * Math.PI * 2;
          tmpAway.set(Math.cos(randAng), 0, Math.sin(randAng));
        }
        a.targetPos.set(
          THREE.MathUtils.clamp(a.group.position.x + tmpAway.x * (isLargeBird ? 26 : 16), -88, 88),
          Math.max(a.group.position.y, a.homePos.y) + (isLargeBird ? 9.5 : 7.5) + Math.random() * 3.5,
          THREE.MathUtils.clamp(a.group.position.z + tmpAway.z * (isLargeBird ? 26 : 16), -88, 88)
        );
        return true;
      }
      return false;
    }

    if (a.state === 'fly_away') {
      a.timer -= dt;
      tmpVec.copy(a.targetPos).sub(a.group.position);
      const dist = tmpVec.length();

      if (dist > 0.9 && a.timer > 0) {
        tmpVec.normalize();
        const flySpeed = isLargeBird ? 7.6 : 9.4;
        a.group.position.addScaledVector(tmpVec, flySpeed * dt);

        const targetYaw = Math.atan2(tmpVec.x, tmpVec.z);
        const yawDiff = (((targetYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        a.group.rotation.order = 'YXZ';
        a.group.rotation.y += yawDiff * Math.min(1, dt * 6);
        a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, -tmpVec.y * 0.6, Math.min(1, dt * 6));
        a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, THREE.MathUtils.clamp(-yawDiff * 0.45, -0.45, 0.45), Math.min(1, dt * 5));

        if (a.bodyTiltGroup && a.legsPivot) {
          a.bodyTiltGroup.rotation.x = THREE.MathUtils.lerp(a.bodyTiltGroup.rotation.x, 0.0, Math.min(1, dt * 5));
          // Positive X rotation trails downward-hanging legs cleanly backward (-Z) behind tail!
          a.legsPivot.rotation.x = THREE.MathUtils.lerp(a.legsPivot.rotation.x, 1.44, Math.min(1, dt * 5));
          const flyNeckAngle = a.speciesId === 'heron' || a.speciesId === 'greyheron' || a.speciesId === 'reefheron' ? 0.35 : 1.05;
          a.headGroup.position.set(0, 0.04, 0.2);
          a.headGroup.rotation.x = THREE.MathUtils.lerp(a.headGroup.rotation.x, flyNeckAngle, Math.min(1, dt * 5));
        }
        if (a.leftWing && a.rightWing) {
          const flapSpeed = isLargeBird ? 7.4 : 18.5;
          const flapAmp = isLargeBird ? 0.58 : 0.72;
          const flap = Math.sin(elapsed * flapSpeed + a.phase) * flapAmp;
          a.leftWing.rotation.y = THREE.MathUtils.lerp(a.leftWing.rotation.y, 0, Math.min(1, dt * 10));
          a.rightWing.rotation.y = THREE.MathUtils.lerp(a.rightWing.rotation.y, 0, Math.min(1, dt * 10));
          a.leftWing.rotation.z = flap;
          a.rightWing.rotation.z = -flap;
        }
        a.behaviorLabel = 'Taking Flight!';
      } else {
        const radius = isLargeBird ? 9.5 : 5.5;
        a.orbitAngle = Math.atan2(a.group.position.z - a.homePos.z, a.group.position.x - a.homePos.x);
        a.orbitCenter.set(
          a.group.position.x - Math.cos(a.orbitAngle) * radius,
          a.group.position.y,
          a.group.position.z - Math.sin(a.orbitAngle) * radius
        );
        a.isDescending = false;
        a.state = 'return_perch';
        a.timer = 3.2;
      }
      return true;
    }

    if (a.state === 'return_perch') {
      a.timer -= dt;
      const coastClear = distPlayer > playerSpook + 3.5 && (carSpook === 0 || distCar > carSpook + 3.5);

      if (a.isDescending && !coastClear) {
        a.state = 'fly_away';
        a.isDescending = false;
        a.timer = 3.0;
        a.homePos.copy(targetFn(a));
        tmpAway.copy(a.group.position).sub(threatPos || playerPos).setY(0).normalize();
        a.targetPos.set(
          THREE.MathUtils.clamp(a.group.position.x + tmpAway.x * 18, -88, 88),
          a.homePos.y + 9.0,
          THREE.MathUtils.clamp(a.group.position.z + tmpAway.z * 18, -88, 88)
        );
      } else if ((a.timer <= 0 && coastClear) || a.isDescending) {
        a.isDescending = true;
        tmpVec.copy(a.homePos).sub(a.group.position);
        const dist = tmpVec.length();
        if (dist < 0.45) {
          a.group.position.copy(a.homePos);
          a.isDescending = false;
          a.state = 'idle';
          a.timer = 2.0 + Math.random() * 4.0;
        } else {
          tmpVec.normalize();
          const retSpeed = isLargeBird ? 6.2 : 7.2;
          a.group.position.addScaledVector(tmpVec, retSpeed * dt);

          const targetYaw = Math.atan2(tmpVec.x, tmpVec.z);
          const yawDiff = (((targetYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
          a.group.rotation.order = 'YXZ';
          a.group.rotation.y += yawDiff * Math.min(1, dt * 5);
          a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, -tmpVec.y * 0.5, Math.min(1, dt * 5));
          a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, 0, Math.min(1, dt * 5));

          if (a.bodyTiltGroup && a.legsPivot) {
            const landingT = THREE.MathUtils.clamp(1 - dist / 6, 0, 1);
            const flyNeckAngle = a.speciesId === 'heron' || a.speciesId === 'greyheron' || a.speciesId === 'reefheron' ? 0.35 : 1.05;
            a.bodyTiltGroup.rotation.x = 0;
            a.legsPivot.rotation.x = THREE.MathUtils.lerp(1.44, 0, landingT);
            a.headGroup.rotation.x = THREE.MathUtils.lerp(flyNeckAngle, 0, landingT);
            a.headGroup.position.set(0, THREE.MathUtils.lerp(0.04, 0.1, landingT), THREE.MathUtils.lerp(0.2, 0.24, landingT));
          }
          if (a.leftWing && a.rightWing) {
            const flapSpeed = isLargeBird ? 6.5 : 15.0;
            const flap = Math.sin(elapsed * flapSpeed + a.phase) * 0.42;
            a.leftWing.rotation.y = THREE.MathUtils.lerp(a.leftWing.rotation.y, 0, Math.min(1, dt * 8));
            a.rightWing.rotation.y = THREE.MathUtils.lerp(a.rightWing.rotation.y, 0, Math.min(1, dt * 8));
            a.leftWing.rotation.z = flap;
            a.rightWing.rotation.z = -flap;
          }
          a.behaviorLabel = 'Landing';
        }
      } else {
        const angSpeed = isLargeBird ? 0.58 : 0.95;
        const radius = isLargeBird ? 9.5 : 5.5;
        a.orbitAngle += angSpeed * dt;
        a.group.position.x = a.orbitCenter.x + Math.cos(a.orbitAngle) * radius;
        a.group.position.z = a.orbitCenter.z + Math.sin(a.orbitAngle) * radius;
        a.group.position.y = a.orbitCenter.y + Math.sin(elapsed * 1.1 + a.phase) * 0.6;
        a.group.rotation.order = 'YXZ';
        a.group.rotation.y = -a.orbitAngle;
        a.group.rotation.z = 0.28;
        a.group.rotation.x = 0;

        if (a.bodyTiltGroup && a.legsPivot) {
          const flyNeckAngle = a.speciesId === 'heron' || a.speciesId === 'greyheron' || a.speciesId === 'reefheron' ? 0.35 : 1.05;
          a.bodyTiltGroup.rotation.x = 0;
          a.legsPivot.rotation.x = 1.44;
          a.headGroup.rotation.x = flyNeckAngle;
          a.headGroup.position.set(0, 0.04, 0.2);
        }
        if (a.leftWing && a.rightWing) {
          const cycle = (elapsed * 0.45 + a.phase) % 1;
          const flapSpeed = isLargeBird ? 6.8 : 16.0;
          const flap = cycle < 0.55 ? Math.sin(elapsed * flapSpeed + a.phase) * 0.48 : 0.08;
          a.leftWing.rotation.y = 0;
          a.rightWing.rotation.y = 0;
          a.leftWing.rotation.z = flap;
          a.rightWing.rotation.z = -flap;
        }
        a.behaviorLabel = 'Circling Overhead';
      }
      return true;
    }

    return false;
  }

  const tmpDir = new THREE.Vector3();
  const tmpTarget = new THREE.Vector3();
  const frustum = new THREE.Frustum();
  const projScreenMat = new THREE.Matrix4();
  const tmpCullSphere = new THREE.Sphere(new THREE.Vector3(), 3.2);
  const tmpAnimalCols = [];

  function update(dt, elapsed, playerPos, isSneaking, stealthMult, carPos, carSpeed, timeId = 'sunny', activeCamera = null) {
    if (activeCamera) {
      projScreenMat.multiplyMatrices(activeCamera.projectionMatrix, activeCamera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(projScreenMat);
    }
    const isPredator = (id) => id === 'fox' || id === 'arabianfox' || id === 'wolf' || id === 'leopard' || id === 'lynx' || id === 'caracal' || id === 'jackal';
    const isPrey = (id) => id === 'rabbit' || id === 'plover' || id === 'raccoon';
    const colliders = world.colliders || [];

    // Fade pooled animal tracks smoothly over 24 seconds
    for (let i = 0; i < TRACK_MAX; i++) {
      const tp = trackPool[i];
      if (!tp.mesh.visible) continue;
      tp.age += dt;
      if (tp.age >= 24) {
        tp.mesh.visible = false;
      } else {
        tp.mat.opacity = 0.42 * (1 - tp.age / 24);
      }
    }

    const resolveAnimalColliders = (a, radius = 0.65) => {
      if (a.soaring || a.aquatic || a.stationary) return;
      const px = a.group.position.x;
      const pz = a.group.position.z;
      // Keep non-cabin wildlife out of Pinewood cabin walls
      if (!isOman && px > -48.8 && px < -36.2 && pz > 41.4 && pz < 50.6) {
        const dxMin = Math.abs(px - -48.8);
        const dxMax = Math.abs(px - -36.2);
        const dzMin = Math.abs(pz - 41.4);
        const dzMax = Math.abs(pz - 50.6);
        const m = Math.min(dxMin, dxMax, dzMin, dzMax);
        if (m === dxMin) a.group.position.x = -48.95;
        else if (m === dxMax) a.group.position.x = -36.05;
        else if (m === dzMin) a.group.position.z = 41.25;
        else a.group.position.z = 50.75;
        if (typeof a.wanderHeading === 'number') a.wanderHeading += Math.PI * 0.6;
      }
      const colList = world.queryColliders ? world.queryColliders(px, pz, radius + 2.5, tmpAnimalCols) : colliders;
      for (let i = 0; i < colList.length; i++) {
        const c = colList[i];
        const minDist = (c.r || 0.5) + radius;
        const dx = a.group.position.x - c.x;
        const dz = a.group.position.z - c.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDist * minDist) {
          const d = Math.sqrt(dSq) || 0.001;
          const nx = dx / d;
          const nz = dz / d;
          a.group.position.x = c.x + nx * (minDist + 0.04);
          a.group.position.z = c.z + nz * (minDist + 0.04);
          if (typeof a.wanderHeading === 'number') {
            a.wanderHeading = Math.atan2(nx, nz);
          }
        }
      }
    };
    const isSocialSpecies = (id) =>
      id === 'deer' ||
      id === 'flamingo' ||
      id === 'spoonbill' ||
      id === 'egret' ||
      id === 'duck' ||
      id === 'shoveler' ||
      id === 'plover' ||
      id === 'gull' ||
      id === 'crabplover' ||
      id === 'stilt';

    const propagateAlert = (source, threat) => {
      if (!isSocialSpecies(source.speciesId) || !threat) return;
      for (const peer of animals) {
        if (peer === source || !peer.group.visible || peer.speciesId !== source.speciesId) continue;
        if (peer.state === 'flee' || peer.state === 'fly_away' || peer.state === 'return_perch') continue;
        if (peer.group.position.distanceTo(source.group.position) < 15) {
          peer.alertedTimer = 0.25 + Math.random() * 0.45;
          peer.alertThreatPos = threat.clone();
        }
      }
    };

    for (const a of animals) {
      const isActive = !a.activeTimes || a.activeTimes.includes(timeId);
      a.group.visible = isActive;
      if (!isActive) continue;

      if (activeCamera) {
        const dxC = a.group.position.x - activeCamera.position.x;
        const dzC = a.group.position.z - activeCamera.position.z;
        const d2C = dxC * dxC + dzC * dzC;
        const maxCullD2 = a.height < 0.7 && !a.soaring ? 12100 : 28900;
        if (d2C <= 576) {
          a.group.visible = true;
        } else if (d2C > maxCullD2) {
          a.group.visible = false;
        } else {
          tmpCullSphere.center.set(a.group.position.x, a.group.position.y + 1.0, a.group.position.z);
          a.group.visible = frustum.intersectsSphere(tmpCullSphere);
        }
        if (!a.group.visible && d2C > 4900) continue;
      }

      // 1. Soaring Raptors & Coastal Seabirds (drifting thermals + dynamic dive-fishing!)
      if (a.soaring && a.baseSoarCenter) {
        const driftX = Math.sin(elapsed * 0.045 + a.phase) * 18 + Math.cos(elapsed * 0.023 + a.phase * 1.7) * 10;
        const driftZ = Math.cos(elapsed * 0.038 + a.phase * 1.3) * 14;
        a.soarCenter.set(a.baseSoarCenter.x + driftX, a.baseSoarCenter.y, a.baseSoarCenter.z + driftZ);

        const ang = elapsed * 0.2 + a.phase;
        const dynamicR = a.soarRadius + Math.sin(elapsed * 0.14 + a.phase) * 6;
        const nx = a.soarCenter.x + Math.cos(ang) * dynamicR;
        const nz = a.soarCenter.z + Math.sin(ang) * dynamicR;
        let ny = a.soarCenter.y + Math.sin(elapsed * 0.65 + a.phase) * 2.2;
        let divePitch = -Math.cos(elapsed * 0.65 + a.phase) * 0.09;
        let label = a.defaultBehavior;

        if (a.speciesId === 'osprey' || a.speciesId === 'eagle' || a.speciesId === 'tern') {
          if (!a.isDiving) {
            a.diveTimer -= dt;
            if (a.diveTimer <= 0) {
              a.isDiving = true;
              a.divePhase = 0;
              a.diveTimer = 18 + Math.random() * 16;
            }
          } else {
            a.divePhase += dt / 4.2;
            if (a.divePhase >= 1) {
              a.isDiving = false;
              a.divePhase = 0;
            } else {
              const swoop = Math.sin(a.divePhase * Math.PI);
              const waterTargetY = WATER_LEVEL + 1.1;
              ny = THREE.MathUtils.lerp(ny, waterTargetY, Math.pow(swoop, 1.25));
              divePitch = Math.cos(a.divePhase * Math.PI) * 0.55;
              label = swoop > 0.85 ? 'Catching Fish!' : 'Diving for Fish!';
            }
          }
        }

        const tangentYaw = Math.atan2(-Math.sin(ang), Math.cos(ang));
        a.group.position.set(nx, ny, nz);
        a.group.rotation.order = 'YXZ';
        a.group.rotation.y = tangentYaw;
        a.group.rotation.z = 0.24 + Math.sin(elapsed * 0.2 + a.phase) * 0.08;
        a.group.rotation.x = divePitch;

        if (a.leftWing && a.rightWing) {
          const cycle = (elapsed * 0.35 + a.phase) % 1;
          const flapAmt = a.isDiving
            ? Math.sin(elapsed * 11 + a.phase) * 0.42
            : cycle < 0.35
            ? Math.sin(elapsed * 8.5 + a.phase) * 0.36
            : 0.04;
          a.leftWing.rotation.z = flapAmt;
          a.rightWing.rotation.z = -flapAmt;
        }
        a.behaviorLabel = label;
        continue;
      }

      const distPlayer = a.group.position.distanceTo(playerPos);
      const distCar = a.group.position.distanceTo(carPos);
      const playerSpook = a.spookRadius * (isSneaking ? 0.42 : 1.0) * stealthMult;
      const carSpook = carSpeed > 2.5 ? a.spookRadius * (1.2 + carSpeed * 0.08) : 0;
      let threatPos =
        carSpook > 0 && distCar < carSpook ? carPos : distPlayer < playerSpook ? playerPos : null;

      // Consume delayed herd/flock social alert trigger
      if (a.alertedTimer > 0) {
        a.alertedTimer -= dt;
        if (a.alertedTimer <= 0 && !threatPos && a.alertThreatPos) {
          threatPos = a.alertThreatPos;
          a.alertThreatPos = null;
        }
      }

      // 2. Wading Birds (Flamingos, Spoonbills, Ibises, Egrets, Herons)
      if (a.wader) {
        const prevState = a.state;
        const flyBusy = updateFlyState(
          a,
          dt,
          elapsed,
          threatPos,
          distPlayer,
          playerSpook,
          distCar,
          carSpook,
          true,
          () => pickRandomWadingSpot(a.group.position, 10, 48)
        );
        if (flyBusy) {
          if (prevState !== 'fly_away' && a.state === 'fly_away') {
            if (a.legs && a.legs.length === 2) {
              a.legs[0].rotation.x = 0;
              a.legs[1].rotation.x = 0;
            }
            propagateAlert(a, threatPos);
          }
          continue;
        }

        a.timer -= dt;
        if (a.state === 'idle') {
          if (a.legs && a.legs.length === 2) {
            a.legs[0].rotation.x = THREE.MathUtils.lerp(a.legs[0].rotation.x, 0, Math.min(1, dt * 6));
            a.legs[1].rotation.x = THREE.MathUtils.lerp(a.legs[1].rotation.x, 0, Math.min(1, dt * 6));
          }
          a.strikeTimer -= dt;
          if (a.strikeTimer <= -1.2) {
            a.strikeTimer = 10 + Math.random() * 14;
          }
          if (a.strikeTimer <= 0 && a.strikeTimer > -1.2) {
            const lunge = Math.sin((-a.strikeTimer / 1.2) * Math.PI);
            a.headGroup.rotation.x = 0.35 + lunge * 0.72;
            a.behaviorLabel = 'Catching Fish!';
          } else if (a.speciesId === 'spoonbill') {
            a.headGroup.rotation.x = 0.38;
            a.headGroup.rotation.y = Math.sin(elapsed * 2.4 + a.phase) * 0.52;
            a.behaviorLabel = 'Sweeping Bill Side to Side';
          } else if (a.speciesId === 'flamingo' || a.speciesId === 'ibis') {
            a.headGroup.rotation.x = 0.35 + Math.max(0, Math.sin(elapsed * 0.9 + a.phase)) * 0.35;
            a.headGroup.rotation.y = Math.sin(elapsed * 0.6 + a.phase) * 0.3;
            a.behaviorLabel =
              a.speciesId === 'flamingo'
                ? timeId === 'dusk'
                  ? 'Roosting at Dusk'
                  : 'Filtering Brine in Lagoon'
                : 'Probing Soft Mudflats';
          } else {
            a.headGroup.rotation.x = Math.max(0, Math.sin(elapsed * 0.65 + a.phase)) * 0.35;
            a.headGroup.rotation.y = Math.sin(elapsed * 0.4 + a.phase) * 0.25;
            a.behaviorLabel =
              a.headGroup.rotation.x > 0.2 ? 'Peering Into Water' : 'Stalking Fish in Shallows';
          }

          if (a.timer <= 0) {
            a.state = 'wade_step';
            a.timer = 4.0 + Math.random() * 5.0;
            a.targetPos.copy(pickRandomWadingSpot(a.group.position, 2.5, 16));
          }
        } else if (a.state === 'wade_step') {
          tmpVec.copy(a.targetPos).sub(a.group.position);
          tmpVec.y = 0;
          const dist = tmpVec.length();
          if (dist < 0.35 || a.timer <= 0) {
            a.state = 'idle';
            a.timer = 3.5 + Math.random() * 6.0;
          } else {
            tmpVec.normalize();
            a.group.position.x += tmpVec.x * a.speed * dt;
            a.group.position.z += tmpVec.z * a.speed * dt;
            a.group.position.y = WATER_LEVEL - 0.22;
            const targetYaw = Math.atan2(tmpVec.x, tmpVec.z);
            const diff = (((targetYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
            a.group.rotation.y += diff * Math.min(1, dt * 4);
            if (a.legs && a.legs.length === 2) {
              const stride = Math.sin(elapsed * 4.2 + a.phase) * 0.26;
              a.legs[0].rotation.x = stride;
              a.legs[1].rotation.x = -stride;
            }
            if (a.headGroup) a.headGroup.rotation.x = Math.sin(elapsed * 1.8 + a.phase) * 0.12;
            a.behaviorLabel = 'Wading Through Shallows';
          }
        }
        continue;
      }

      // 3. Perched Birds & Non-Flying Stationary Critters
      if (a.stationary) {
        if (a.perchedBird) {
          const flyBusy = updateFlyState(
            a,
            dt,
            elapsed,
            threatPos,
            distPlayer,
            playerSpook,
            distCar,
            carSpook,
            a.speciesId === 'owl' || a.speciesId === 'hawk' || a.speciesId === 'osprey' || a.speciesId === 'tern',
            () => pickRandomPerch(a)
          );
          if (flyBusy) continue;

          if (a.speciesId === 'owl' || a.speciesId === 'hawk' || a.speciesId === 'osprey') {
            a.headGroup.rotation.y = Math.sin(elapsed * 0.85 + a.phase) * 0.8;
            a.behaviorLabel =
              distPlayer < 16
                ? 'Looking at Camera'
                : a.speciesId === 'osprey'
                ? 'Scanning Khawr from Palm'
                : a.speciesId === 'hawk'
                ? 'Surveying the Valley'
                : 'Watching from Pine';
          } else {
            a.headGroup.rotation.y = Math.sin(elapsed * 2.5 + a.phase) * 0.55;
            a.group.rotation.y = Math.sin(elapsed * 0.6 + a.phase) * 0.4;
            a.behaviorLabel =
              a.speciesId === 'bluebird'
                ? 'Singing on Post'
                : a.speciesId === 'kingfisher'
                ? 'Watching Creek'
                : a.speciesId === 'tern'
                ? 'Resting on Coastal Stone'
                : 'Perched & Singing';
          }
          continue;
        }

        if (a.speciesId === 'squirrel') {
          a.headGroup.rotation.y = Math.sin(elapsed * 3.8 + a.phase) * 0.45;
          if (a.tailGroup) a.tailGroup.rotation.x = Math.sin(elapsed * 5 + a.phase) * 0.25;
          const twitch = distPlayer < playerSpook ? Math.abs(Math.sin(elapsed * 10 + a.phase)) * 0.14 : 0;
          a.group.position.y = a.homePos.y + twitch;
          a.group.rotation.y = distPlayer < playerSpook ? Math.sin(elapsed * 8) * 0.5 : 0;
          a.behaviorLabel = distPlayer < playerSpook ? 'Scurrying!' : 'Perched on Mossy Log';
        } else if (a.speciesId === 'frog') {
          const jump = distPlayer < playerSpook ? Math.abs(Math.sin(elapsed * 7 + a.phase)) * 0.35 : 0;
          a.group.position.y = a.homePos.y + Math.abs(Math.sin(elapsed * 2.2 + a.phase)) * 0.03 + jump;
          a.behaviorLabel =
            distPlayer < playerSpook ? 'Hopping Away!' : timeId === 'dusk' ? 'Calling at Dusk' : 'Resting on Lily Pad';
        } else if (a.speciesId === 'turtle') {
          a.headGroup.position.z = 0.42 + Math.sin(elapsed * 1.1 + a.phase) * 0.03;
        }
        continue;
      }

      // 4. Free-Roaming Map-Wide Wildlife + Predator-Prey Hunting & Feeding
      if (isPredator(a.speciesId)) {
        a.huntCooldown -= dt;
        if ((a.state === 'idle' || a.state === 'move') && a.huntCooldown <= 0 && !threatPos) {
          let nearestPrey = null;
          let nearestDist = 24;
          for (const other of animals) {
            if (!other.group.visible || !isPrey(other.speciesId) || other.state === 'flee') continue;
            const d = a.group.position.distanceTo(other.group.position);
            if (d < nearestDist) {
              nearestDist = d;
              nearestPrey = other;
            }
          }
          if (nearestPrey) {
            a.huntTarget = nearestPrey;
            a.state = 'hunt_stalk';
            a.timer = 6.5;
            a.huntCooldown = 22 + Math.random() * 14;
          } else {
            a.huntCooldown = 5;
          }
        }
      }

      if (threatPos && a.state !== 'flee') {
        if (threatPos === playerPos && a.state !== 'alert' && !a.aquatic && !a.shorebird && distPlayer > playerSpook * 0.68) {
          a.huntTarget = null;
          a.state = 'alert';
          a.timer = 1.15;
        } else if (a.state !== 'alert') {
          a.huntTarget = null;
          a.state = 'flee';
          a.timer = 2.6 + Math.random() * 1.4;
          propagateAlert(a, threatPos);
          if (a.aquatic) {
            a.targetPos = pickWaterTarget(a.group.position);
          } else if (a.shorebird) {
            a.targetPos = pickRandomShoreSpot(a.group.position);
          } else {
            tmpAway.copy(a.group.position).sub(threatPos).setY(0).normalize();
            a.wanderHeading = Math.atan2(tmpAway.x, tmpAway.z) + (Math.random() - 0.5) * 0.5;
            const fx = THREE.MathUtils.clamp(a.group.position.x + tmpAway.x * 24, xMin, xMax);
            const fz = THREE.MathUtils.clamp(a.group.position.z + tmpAway.z * 24, zMin, zMax);
            if (isDeepWater(fx, fz)) {
              a.targetPos = pickRoamLandTarget(a.group.position, 16, 40);
            } else {
              a.targetPos.set(fx, getTerrainHeight(fx, fz), fz);
            }
          }
        }
      }

      a.timer -= dt;

      if (a.state === 'alert') {
        for (const leg of a.legs) {
          leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, Math.min(1, dt * 10));
        }
        const toPYaw = Math.atan2(playerPos.x - a.group.position.x, playerPos.z - a.group.position.z);
        const relA = (((toPYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        a.group.rotation.y += relA * Math.min(1, dt * 6.5);
        if (a.headGroup) {
          a.headGroup.rotation.x = THREE.MathUtils.lerp(a.headGroup.rotation.x, -0.14, Math.min(1, dt * 8));
        }
        a.behaviorLabel = 'Alert! Freeze!';
        if (distPlayer > playerSpook + 1.4 && (!carPos || a.group.position.distanceTo(carPos) > carSpook + 2)) {
          a.state = 'idle';
          a.timer = 2.0 + Math.random() * 2.0;
        } else if (a.timer <= 0 || distPlayer < playerSpook * 0.68) {
          a.state = 'flee';
          a.timer = 2.8 + Math.random() * 1.4;
          propagateAlert(a, playerPos);
          tmpAway.copy(a.group.position).sub(playerPos).setY(0).normalize();
          a.wanderHeading = Math.atan2(tmpAway.x, tmpAway.z) + (Math.random() - 0.5) * 0.5;
          const fx = THREE.MathUtils.clamp(a.group.position.x + tmpAway.x * 26, xMin, xMax);
          const fz = THREE.MathUtils.clamp(a.group.position.z + tmpAway.z * 26, zMin, zMax);
          if (isWetLand(fx, fz)) {
            a.targetPos.copy(pickRoamLandTarget(a.group.position, 20, 48));
          } else {
            a.targetPos.set(fx, getTerrainHeight(fx, fz), fz);
          }
        }
        continue;
      }

      if (a.state === 'feeding') {
        for (const leg of a.legs) {
          leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, Math.min(1, dt * 8));
        }
        if (a.headGroup) {
          a.headGroup.rotation.x = 0.55 + Math.sin(elapsed * 6 + a.phase) * 0.14;
        }
        a.behaviorLabel = 'Feeding on Catch';
        if (a.timer <= 0) {
          a.state = 'idle';
          a.timer = 2.0 + Math.random() * 3.0;
          if (a.headGroup) a.headGroup.rotation.x = 0;
        }
        continue;
      }

      if (a.state === 'idle') {
        const breath = 1.0 + Math.sin(elapsed * 1.9 + a.phase) * 0.024;
        a.group.scale.y = breath;
        for (const leg of a.legs) {
          leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, Math.min(1, dt * 8));
        }
        a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, 0, Math.min(1, dt * 8));
        a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, 0, Math.min(1, dt * 8));

        if (a.leftWing && a.rightWing && (a.shorebird || a.speciesId === 'gull')) {
          a.leftWing.rotation.y = THREE.MathUtils.lerp(a.leftWing.rotation.y, -1.28, Math.min(1, dt * 8));
          a.rightWing.rotation.y = THREE.MathUtils.lerp(a.rightWing.rotation.y, 1.28, Math.min(1, dt * 8));
          a.leftWing.rotation.z = THREE.MathUtils.lerp(a.leftWing.rotation.z, 0.22, Math.min(1, dt * 8));
          a.rightWing.rotation.z = THREE.MathUtils.lerp(a.rightWing.rotation.z, -0.22, Math.min(1, dt * 8));
        }

        if (a.speciesId === 'deer' || a.speciesId === 'moose') {
          if (distPlayer < playerSpook + 10) {
            const toPlayerYaw = Math.atan2(playerPos.x - a.group.position.x, playerPos.z - a.group.position.z);
            const rel = (((toPlayerYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
            a.headGroup.rotation.y = THREE.MathUtils.lerp(a.headGroup.rotation.y, THREE.MathUtils.clamp(rel, -0.85, 0.85), Math.min(1, dt * 4.5));
            a.headGroup.rotation.x = THREE.MathUtils.lerp(a.headGroup.rotation.x, -0.08, Math.min(1, dt * 4.5));
            a.behaviorLabel = 'Alert & Watching You';
          } else {
            a.headGroup.rotation.y = THREE.MathUtils.lerp(a.headGroup.rotation.y, 0, Math.min(1, dt * 3));
            a.headGroup.rotation.x = 0.48 + Math.sin(elapsed * 1.8 + a.phase) * 0.08;
            const nearWaterBank = a.group.position.y < WATER_LEVEL + 0.85;
            a.behaviorLabel =
              (timeId === 'morning' || timeId === 'golden') && nearWaterBank
                ? 'Drinking at Creek Bank'
                : 'Grazing Meadow';
          }
        } else if (a.speciesId === 'fox' || a.speciesId === 'arabianfox' || a.speciesId === 'wolf') {
          if (distPlayer < playerSpook + 9) {
            const toPlayerYaw = Math.atan2(playerPos.x - a.group.position.x, playerPos.z - a.group.position.z);
            const rel = (((toPlayerYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
            a.headGroup.rotation.y = THREE.MathUtils.lerp(a.headGroup.rotation.y, THREE.MathUtils.clamp(rel, -0.9, 0.9), Math.min(1, dt * 5));
            a.behaviorLabel = 'Curious Glance';
          } else {
            a.headGroup.rotation.y = Math.sin(elapsed * 1.5 + a.phase) * 0.35;
            a.behaviorLabel =
              a.speciesId === 'wolf'
                ? 'Scanning Forest'
                : a.speciesId === 'arabianfox'
                ? 'Sniffing Desert Palms'
                : 'Sniffing Wildflowers';
          }
          if (a.tailGroup) a.tailGroup.rotation.y = Math.sin(elapsed * 3 + a.phase) * 0.25;
        } else if (a.speciesId === 'bear') {
          a.headGroup.rotation.x = 0.25 + Math.sin(elapsed * 1.2 + a.phase) * 0.1;
          a.behaviorLabel = 'Foraging in Pines';
        } else if (a.speciesId === 'raccoon' || a.speciesId === 'badger') {
          a.headGroup.rotation.y = Math.sin(elapsed * 2.5 + a.phase) * 0.4;
          a.behaviorLabel = a.speciesId === 'badger' ? 'Digging Near Rocks' : 'Foraging by Trail';
        } else if (a.speciesId === 'heron' || a.speciesId === 'greyheron' || a.speciesId === 'egret' || a.speciesId === 'kingfisher' || a.speciesId === 'omanikingfisher') {
          const strikeWave = Math.sin(elapsed * 1.35 + a.phase);
          if (strikeWave > 0.86) {
            if (a.headGroup) a.headGroup.rotation.x = 0.68;
            a.behaviorLabel = 'Striking at Trout!';
          } else {
            if (a.headGroup) a.headGroup.rotation.x = THREE.MathUtils.lerp(a.headGroup.rotation.x, 0.08, Math.min(1, dt * 5));
            a.behaviorLabel = a.defaultBehavior;
          }
        } else if (a.speciesId === 'rabbit') {
          a.headGroup.rotation.y = Math.sin(elapsed * 3 + a.phase) * 0.3;
          a.behaviorLabel = 'Nibbling Clover';
        } else if (a.shorebird) {
          a.headGroup.rotation.x = Math.max(0, Math.sin(elapsed * 5.0 + a.phase)) * 0.55;
          a.behaviorLabel = 'Pecking Sand Crabs';
        } else if (a.aquatic) {
          a.headGroup.rotation.x = Math.max(0, Math.sin(elapsed * 1.3 + a.phase)) * 0.36;
          a.group.position.y = WATER_LEVEL - 0.04 + Math.sin(elapsed * 2 + a.phase) * 0.015;
          a.behaviorLabel =
            a.speciesId === 'swan'
              ? 'Gliding Gracefully'
              : a.speciesId === 'gull'
              ? 'Floating on Lagoon'
              : a.headGroup.rotation.x > 0.2
              ? 'Dipping for Food'
              : 'Floating Calmly';
        }

        if (a.timer <= 0) {
          a.state = 'move';
          a.timer = 4.5 + Math.random() * 6.5;
          a.wanderTurn = (Math.random() - 0.5) * 0.65;
          if (a.aquatic) {
            a.targetPos = pickWaterTarget(a.group.position);
          } else if (a.shorebird) {
            a.targetPos = pickRandomShoreSpot(a.group.position);
          } else {
            a.targetPos = pickRoamLandTarget(a.group.position, 14, 54);
          }
          a.wanderHeading = Math.atan2(
            a.targetPos.x - a.group.position.x,
            a.targetPos.z - a.group.position.z
          );
        }
      } else if (a.state === 'hunt_stalk' || a.state === 'hunt_chase') {
        const prey = a.huntTarget;
        if (!prey || !prey.group.visible || a.timer <= 0) {
          a.huntTarget = null;
          a.state = 'idle';
          a.timer = 2.5;
          continue;
        }
        a.targetPos.copy(prey.group.position);
        tmpVec.copy(a.targetPos).sub(a.group.position);
        tmpVec.y = 0;
        const pDist = tmpVec.length();

        if (a.state === 'hunt_stalk' && pDist < 9.5) {
          a.state = 'hunt_chase';
          a.timer = 5.5;
          if (prey.state !== 'flee') {
            prey.state = 'flee';
            prey.timer = 4.0;
            prey.targetPos = prey.shorebird
              ? pickRandomShoreSpot(prey.group.position)
              : pickRoamLandTarget(prey.group.position, 22, 48);
          }
        } else if (a.state === 'hunt_chase' && pDist < 2.1) {
          a.state = 'feeding';
          a.timer = 4.8;
          a.huntTarget = null;
          const safeSpot = prey.shorebird
            ? pickRandomShoreSpot(prey.group.position)
            : pickRoamLandTarget(prey.group.position, 28, 56);
          prey.group.position.copy(safeSpot);
          prey.state = 'idle';
          prey.timer = 3.0;
          continue;
        }

        tmpVec.normalize();
        const huntSpeed = a.state === 'hunt_stalk' ? a.speed * 0.65 : a.speed * 2.15;
        const nx = a.group.position.x + tmpVec.x * huntSpeed * dt;
        const nz = a.group.position.z + tmpVec.z * huntSpeed * dt;
        if (!isDeepWater(nx, nz)) {
          a.group.position.x = nx;
          a.group.position.z = nz;
          resolveAnimalColliders(a, 0.65);
          a.group.position.y = getTerrainHeight(a.group.position.x, a.group.position.z);
        }
        const targetYaw = Math.atan2(tmpVec.x, tmpVec.z);
        const diff = (((targetYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        a.group.rotation.y += diff * Math.min(1, dt * 8);
        if (a.headGroup) a.headGroup.rotation.x = a.state === 'hunt_stalk' ? 0.28 : 0.08;
        if (a.legs.length === 4) {
          const swing = Math.sin(elapsed * (a.state === 'hunt_stalk' ? 6 : 16) + a.phase) * (a.state === 'hunt_stalk' ? 0.28 : 0.55);
          a.legs[0].rotation.x = swing;
          a.legs[1].rotation.x = -swing;
          a.legs[2].rotation.x = -swing;
          a.legs[3].rotation.x = swing;
        }
        a.behaviorLabel = a.state === 'hunt_stalk' ? 'Stalking Prey' : 'Chasing Prey!';
      } else if (a.state === 'move' || a.state === 'flee') {
        const moveSpeed = a.state === 'flee' ? a.speed * 2.25 : a.speed;
        tmpVec.copy(a.targetPos).sub(a.group.position);
        tmpVec.y = 0;
        const dist = tmpVec.length();

        if (dist < 0.8 || a.timer <= 0) {
          a.state = 'idle';
          a.timer = 1.8 + Math.random() * 3.8;
          if (a.headGroup) a.headGroup.rotation.x = 0;
        } else {
          // Organic curved steering: blend desired heading with smooth sinusoidal wander curve
          const desiredHeading = Math.atan2(tmpVec.x, tmpVec.z);
          if (Math.random() < dt * 0.8) {
            a.wanderTurn = (Math.random() - 0.5) * 0.85;
          }
          const headingDiff =
            (((desiredHeading - a.wanderHeading + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
          const meanderOffset = a.state === 'flee' ? 0 : Math.sin(elapsed * 0.65 + a.phase) * 0.35 + a.wanderTurn * 0.25;
          // Gentle separation steering so nearby animals do not clip through each other
          let sepTurn = 0;
          if (a.state === 'move') {
            for (const other of animals) {
              if (other === a || !other.group.visible) continue;
              const dx = a.group.position.x - other.group.position.x;
              const dz = a.group.position.z - other.group.position.z;
              const dSq = dx * dx + dz * dz;
              if (dSq > 0.01 && dSq < 10.2) {
                const awayYaw = Math.atan2(dx, dz);
                const awayDiff = (((awayYaw - a.wanderHeading + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
                sepTurn += THREE.MathUtils.clamp(awayDiff, -1.2, 1.2) * (1 - Math.sqrt(dSq) / 3.2) * 1.4;
              }
            }
          }
          a.wanderHeading += (headingDiff * 1.45 + meanderOffset + sepTurn) * dt;

          const dirX = Math.sin(a.wanderHeading);
          const dirZ = Math.cos(a.wanderHeading);
          const nx = a.group.position.x + dirX * moveSpeed * dt;
          const nz = a.group.position.z + dirZ * moveSpeed * dt;

          if (!a.aquatic && ((a.shorebird ? isDeepWater(nx, nz) : isWetLand(nx, nz)) || nx < xMin || nx > xMax || nz < zMin || nz > zMax)) {
            a.targetPos = a.shorebird ? pickRandomShoreSpot(a.group.position) : pickRoamLandTarget(a.group.position, 12, 42);
            a.wanderHeading = Math.atan2(
              a.targetPos.x - a.group.position.x,
              a.targetPos.z - a.group.position.z
            );
            continue;
          }
          a.group.position.x = nx;
          a.group.position.z = nz;
          resolveAnimalColliders(a, a.speciesId === 'moose' || a.speciesId === 'camel' || a.speciesId === 'bear' ? 1.05 : 0.65);
          if (TRACK_SPECIES.has(a.speciesId)) {
            a.trackTimer = (a.trackTimer || 0) - dt;
            if (a.trackTimer <= 0) {
              a.trackTimer = a.state === 'flee' ? 0.35 : 0.72;
              const ty = getTerrainHeight(a.group.position.x, a.group.position.z);
              if (ty > WATER_LEVEL + 0.05) {
                const sc = a.speciesId === 'moose' || a.speciesId === 'camel' || a.speciesId === 'bear' ? 1.35 : 0.9;
                dropTrack(a.group.position.x, ty, a.group.position.z, a.group.rotation.y, sc);
              }
            }
          }

          const diff =
            (((a.wanderHeading - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
          a.group.rotation.order = 'YXZ';
          a.group.rotation.y += diff * Math.min(1, dt * 7);

          const baseY = a.aquatic
            ? WATER_LEVEL - 0.04 + Math.sin(elapsed * 2.2 + a.phase) * 0.02
            : getTerrainHeight(a.group.position.x, a.group.position.z);

          if (a.speciesId === 'rabbit') {
            const hopFreq = a.state === 'flee' ? 12 : 8;
            const hopPhase = elapsed * hopFreq + a.phase;
            const hop = Math.abs(Math.sin(hopPhase));
            a.group.position.y = baseY + hop * 0.3;
            a.group.rotation.x = -Math.cos(hopPhase) * 0.22;
            a.behaviorLabel = a.state === 'flee' ? 'Dashing Away!' : 'Hopping';
          } else {
            a.group.position.y = baseY;
            if (a.aquatic) {
              a.group.rotation.z = THREE.MathUtils.clamp(-diff * 0.25, -0.15, 0.15);
            } else {
              // Subtle terrain slope pitch alignment on hills (only when visible)
              if (a.group.visible) {
                const aheadH = getTerrainHeight(a.group.position.x + dirX * 0.9, a.group.position.z + dirZ * 0.9);
                const behindH = getTerrainHeight(a.group.position.x - dirX * 0.9, a.group.position.z - dirZ * 0.9);
                const slopePitch = THREE.MathUtils.clamp(-Math.atan2(aheadH - behindH, 1.8), -0.28, 0.28);
                a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, slopePitch, Math.min(1, dt * 6));
                if (a.speciesId === 'raccoon' || a.speciesId === 'badger') {
                  a.group.rotation.z = Math.sin(elapsed * 10 + a.phase) * 0.06;
                }
              }
            }
            a.behaviorLabel =
              a.state === 'flee'
                ? 'Startled!'
                : a.aquatic
                ? isOman
                  ? isDarbat
                    ? 'Gliding on Wadi Pool'
                    : 'Drifting on Khawr'
                  : 'Gliding on Pond'
                : a.shorebird
                ? 'Scurrying Along Surf'
                : 'Roaming';
          }

          if (a.headGroup) {
            a.headGroup.rotation.x = THREE.MathUtils.lerp(a.headGroup.rotation.x, 0, Math.min(1, dt * 6));
          }
          if (a.legs.length === 4) {
            const strideSpeed = a.state === 'flee' ? 16 : 9;
            const strideAmp = a.state === 'flee' ? 0.55 : 0.38;
            const swing = Math.sin(elapsed * strideSpeed + a.phase) * strideAmp;
            a.legs[0].rotation.x = swing;
            a.legs[1].rotation.x = -swing;
            a.legs[2].rotation.x = -swing;
            a.legs[3].rotation.x = swing;
          } else if (a.legs.length === 2) {
            const swing = Math.sin(elapsed * 18 + a.phase) * 0.48;
            a.legs[0].rotation.x = swing;
            a.legs[1].rotation.x = -swing;
          }
        }
      }
    }
  }

  function dispose() {
    scene.remove(wildlifeRoot);
    const dispMat = (m) => {
      if (!m) return;
      ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap'].forEach((k) => m[k]?.dispose?.());
      m.dispose?.();
    };
    wildlifeRoot.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(dispMat);
        else dispMat(obj.material);
      }
    });
    MAT_CACHE.clear();
  }

  function attractNearby(pos, radius = 28) {
    let lured = 0;
    for (const a of animals) {
      if (!a.group.visible || a.soaring || a.stationary) continue;
      if (a.state === 'flee' || a.state === 'fly_away') continue;
      const d = a.group.position.distanceTo(pos);
      if (d > radius || d < 4) continue;
      tmpDir.subVectors(pos, a.group.position).setY(0).normalize();
      tmpTarget.copy(a.group.position).addScaledVector(tmpDir, Math.min(8, d - 3.5));
      if (!a.aquatic && isDeepWater(tmpTarget.x, tmpTarget.z)) continue;
      a.targetPos.set(tmpTarget.x, a.aquatic ? WATER_LEVEL - 0.04 : getTerrainHeight(tmpTarget.x, tmpTarget.z), tmpTarget.z);
      a.state = a.wader ? 'wade_step' : 'move';
      a.timer = 4.5;
      a.wanderHeading = Math.atan2(tmpDir.x, tmpDir.z);
      lured += 1;
    }
    return lured;
  }

  function attractWaterWildlife(pos, radius = 45) {
    let lured = 0;
    for (const a of animals) {
      if (!a.group.visible || a.soaring) continue;
      if (!a.aquatic && !a.wader && !a.shorebird) continue;
      if (a.state === 'flee' || a.state === 'fly_away') continue;
      const d = a.group.position.distanceTo(pos);
      if (d > radius || d < 3.5) continue;
      tmpDir.subVectors(pos, a.group.position).setY(0).normalize();
      tmpTarget.copy(a.group.position).addScaledVector(tmpDir, Math.min(12, d - 3.0));
      a.targetPos.set(tmpTarget.x, a.aquatic ? WATER_LEVEL - 0.04 : getTerrainHeight(tmpTarget.x, tmpTarget.z), tmpTarget.z);
      a.state = a.wader ? 'wade_step' : 'move';
      a.timer = 5.5;
      a.wanderHeading = Math.atan2(tmpDir.x, tmpDir.z);
      a.behaviorLabel = 'Drawn to Water Lure!';
      lured += 1;
    }
    return lured;
  }

  return { animals, attractNearby, attractWaterWildlife, update, dispose };
}
