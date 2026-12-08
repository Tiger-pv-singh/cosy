import * as THREE from 'three';
import {
  getTerrainHeight,
  isDeepWater,
  POND_CENTER,
  POND_RADIUS,
  WATER_LEVEL,
} from './world.js';

export const SPECIES_CATALOG = [
  { id: 'fox', name: 'Red Fox', rarity: 'Uncommon', basePay: 36, description: 'Nimble forest hunter with a russet coat and white-tipped brush tail.' },
  { id: 'deer', name: 'White-tailed Deer', rarity: 'Common', basePay: 24, description: 'Graceful meadow grazer. Approach quietly—it bolts if startled!' },
  { id: 'moose', name: 'Woodland Moose', rarity: 'Rare', basePay: 72, description: 'Towering antlered giant grazing near the misty creekside.' },
  { id: 'bear', name: 'Black Bear', rarity: 'Rare', basePay: 78, description: 'Powerful woodland forager wandering the deep pine ridge.' },
  { id: 'wolf', name: 'Gray Wolf', rarity: 'Rare', basePay: 82, description: 'Elusive timber wolf patrolling the quiet northern pine forest.' },
  { id: 'badger', name: 'American Badger', rarity: 'Uncommon', basePay: 40, description: 'Stocky striped burrower foraging near rocky ridge boulders.' },
  { id: 'raccoon', name: 'Raccoon', rarity: 'Uncommon', basePay: 32, description: 'Masked bandit foraging along the creek bank and cabin clearing.' },
  { id: 'squirrel', name: 'Red Squirrel', rarity: 'Common', basePay: 20, description: 'Quick woodland acrobat scampering across fallen mossy logs.' },
  { id: 'rabbit', name: 'Cottontail Rabbit', rarity: 'Common', basePay: 18, description: 'Soft-furred hopper nibbling clover near the cabin and trails.' },
  { id: 'duck', name: 'Mallard Duck', rarity: 'Common', basePay: 22, description: 'Emerald-headed dabbler gliding across Mirror Pond.' },
  { id: 'swan', name: 'Mute Swan', rarity: 'Uncommon', basePay: 45, description: 'Elegant snow-white swimmer with a graceful S-curved neck.' },
  { id: 'heron', name: 'Great Blue Heron', rarity: 'Uncommon', basePay: 48, description: 'Tall patient wader standing motionless in the pond shallows.' },
  { id: 'kingfisher', name: 'Belted Kingfisher', rarity: 'Uncommon', basePay: 44, description: 'Crested slate-blue fisher watching the creek from wooden rails.' },
  { id: 'cardinal', name: 'Scarlet Cardinal', rarity: 'Uncommon', basePay: 34, description: 'Bright crimson songbird perched on boulders and bridge rails.' },
  { id: 'bluebird', name: 'Eastern Bluebird', rarity: 'Uncommon', basePay: 36, description: 'Cobalt-blue and chestnut songbird singing from wooden fence posts.' },
  { id: 'owl', name: 'Barn Owl', rarity: 'Rare', basePay: 65, description: 'Heart-faced nocturnal watcher resting high in tall pine branches.' },
  { id: 'hawk', name: 'Red-tailed Hawk', rarity: 'Rare', basePay: 70, description: 'Raptor perched on Overlook Ridge and soaring high over the valley.' },
  { id: 'eagle', name: 'Bald Eagle', rarity: 'Rare', basePay: 88, description: 'Majestic white-headed raptor soaring high above Mirror Pond.' },
  { id: 'turtle', name: 'Painted Turtle', rarity: 'Uncommon', basePay: 30, description: 'Sunbather resting on the warm flat stones of Mirror Pond.' },
  { id: 'frog', name: 'Bullfrog', rarity: 'Common', basePay: 22, description: 'Emerald pond dweller perched atop floating lily pads.' },
];

function mat(color, roughness = 0.78) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

const EYE_MAT = new THREE.MeshStandardMaterial({ color: 0x151311, roughness: 0.12, metalness: 0.1 });

function addEyes(parent, xOffset, y, z, radius = 0.028) {
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), EYE_MAT);
    eye.position.set(s * xOffset, y, z);
    parent.add(eye);
  }
}

function makeLegPivot(lx, height, lz, rTop, rBot, legMat) {
  const pivot = new THREE.Group();
  pivot.position.set(lx, height, lz);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, height, 10), legMat);
  leg.position.y = -height * 0.5;
  leg.castShadow = true;
  pivot.add(leg);
  return pivot;
}

function makeWingPivot(side, shoulderX, shoulderY, shoulderZ, span, chord, wingMat, tipMat = wingMat) {
  const pivot = new THREE.Group();
  pivot.position.set(side * shoulderX, shoulderY, shoulderZ);

  const innerSpan = span * 0.56;
  const outerSpan = span * 0.44;

  const inner = new THREE.Mesh(new THREE.BoxGeometry(innerSpan, 0.032, chord), wingMat);
  inner.position.set(side * innerSpan * 0.5, 0, -0.02);
  inner.castShadow = true;
  pivot.add(inner);

  const outer = new THREE.Mesh(new THREE.BoxGeometry(outerSpan, 0.024, chord * 0.68), tipMat);
  outer.position.set(side * (innerSpan + outerSpan * 0.46), 0, -0.06);
  outer.rotation.y = -side * 0.24;
  outer.castShadow = true;
  pivot.add(outer);

  return pivot;
}

function buildFox() {
  const g = new THREE.Group();
  const orange = mat(0xd15d24, 0.8);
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
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 10), orange);
    ear.position.set(s * 0.1, 0.18, -0.02);
    ear.rotation.z = -s * 0.15;
    headGroup.add(ear);
  }
  addEyes(headGroup, 0.1, 0.04, 0.14);
  g.add(headGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.46, -0.36);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.38, 8, 12), orange);
  tail.rotation.x = -Math.PI * 0.62;
  tail.position.set(0, 0.08, -0.22);
  tailGroup.add(tail);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), cream);
  tip.position.set(0, 0.18, -0.44);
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

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 10), tan);
    ear.position.set(s * 0.14, 0.64, 0.1);
    ear.rotation.z = -s * 0.45;
    neckGroup.add(ear);

    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.42, 8), cream);
    antler.position.set(s * 0.09, 0.78, 0.14);
    antler.rotation.z = -s * 0.28;
    neckGroup.add(antler);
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
  const black = mat(0x232020, 0.88);
  const muzzleMat = mat(0x6e5540, 0.85);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.88, 10, 16), black);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.78;
  body.castShadow = true;
  g.add(body);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.98, 0.68);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), black);
  head.scale.set(1.05, 0.95, 1.05);
  head.castShadow = true;
  headGroup.add(head);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.22, 12), muzzleMat);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, -0.05, 0.28);
  headGroup.add(muzzle);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), black);
    ear.position.set(s * 0.2, 0.24, -0.02);
    headGroup.add(ear);
  }
  addEyes(headGroup, 0.14, 0.06, 0.24, 0.032);
  g.add(headGroup);

  const legs = [];
  for (const [lx, lz] of [[-0.26, 0.42], [0.26, 0.42], [-0.26, -0.42], [0.26, -0.42]]) {
    const leg = makeLegPivot(lx, 0.54, lz, 0.11, 0.095, black);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, legs, centerOffset: 0.85 };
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

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 12), light);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.04, 0.24);
  headGroup.add(snout);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.17, 10), dark);
    ear.position.set(s * 0.11, 0.19, -0.02);
    headGroup.add(ear);
  }
  addEyes(headGroup, 0.1, 0.05, 0.16);
  g.add(headGroup);

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.64, -0.44);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.42, 8, 12), dark);
  tail.rotation.x = -Math.PI * 0.35;
  tail.position.set(0, -0.06, -0.2);
  tailGroup.add(tail);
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

function buildHeron() {
  const g = new THREE.Group();
  const slate = mat(0x7c8e9e, 0.78);
  const wingTip = mat(0x3a4552, 0.8);
  const white = mat(0xf2efe8, 0.8);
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

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), slate);
  body.scale.set(0.8, 0.85, 1.48);
  body.castShadow = true;
  bodyTiltGroup.add(body);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.26), wingTip);
  tail.position.set(0, -0.02, -0.36);
  bodyTiltGroup.add(tail);

  // Broad Articulated Crane/Heron Wings
  const leftWing = makeWingPivot(-1, 0.14, 0.08, 0.02, 0.92, 0.34, slate, wingTip);
  const rightWing = makeWingPivot(1, 0.14, 0.08, 0.02, 0.92, 0.34, slate, wingTip);
  bodyTiltGroup.add(leftWing, rightWing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.1, 0.24);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.065, 0.54, 10), slate);
  neck.position.set(0, 0.24, 0.02);
  neck.rotation.x = 0.12;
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
  const darkBrown = mat(0x422c1d, 0.85);
  const antlerMat = mat(0xd9cab0, 0.8);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.05, 10, 14), darkBrown);
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.32;
  body.castShadow = true;
  g.add(body);

  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), darkBrown);
  hump.position.set(0, 1.52, 0.4);
  g.add(hump);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0.68);
  const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.38, 8, 12), darkBrown);
  head.rotation.x = Math.PI / 2.2;
  head.position.set(0, 0.1, 0.25);
  headGroup.add(head);

  for (const s of [-1, 1]) {
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.34), antlerMat);
    palm.position.set(s * 0.42, 0.36, 0.08);
    palm.rotation.z = s * 0.35;
    headGroup.add(palm);
  }
  addEyes(headGroup, 0.16, 0.16, 0.25, 0.03);
  g.add(headGroup);

  const legs = [];
  for (const [lx, lz] of [[-0.25, 0.5], [0.25, 0.5], [-0.25, -0.5], [0.25, -0.5]]) {
    const leg = makeLegPivot(lx, 1.12, lz, 0.075, 0.055, darkBrown);
    g.add(leg);
    legs.push(leg);
  }
  return { group: g, headGroup, legs, centerOffset: 1.35 };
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

export function createWildlife(scene, world) {
  const animals = [];

  function findDryClearPos(sx, sz) {
    const isClear = (cx, cz) => {
      if (isDeepWater(cx, cz)) return false;
      for (const c of world.colliders) {
        const dx = cx - c.x;
        const dz = cz - c.z;
        if (dx * dx + dz * dz < (c.r + 0.8) * (c.r + 0.8)) return false;
      }
      return true;
    };
    if (isClear(sx, sz)) return [sx, sz];
    for (let r = 1.5; r <= 24; r += 1.5) {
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
    else if (speciesId === 'deer') built = buildDeer();
    else if (speciesId === 'moose') built = buildMoose();
    else if (speciesId === 'bear') built = buildBear();
    else if (speciesId === 'wolf') built = buildWolf();
    else if (speciesId === 'badger') built = buildBadger();
    else if (speciesId === 'raccoon') built = buildRaccoon();
    else if (speciesId === 'squirrel') built = buildSquirrel();
    else if (speciesId === 'rabbit') built = buildRabbit();
    else if (speciesId === 'duck') built = buildDuck();
    else if (speciesId === 'swan') built = buildSwan();
    else if (speciesId === 'heron') built = buildHeron();
    else if (speciesId === 'kingfisher') built = buildSongbird(0x3a6e9c, 0xf2ede4, true);
    else if (speciesId === 'cardinal') built = buildSongbird(0xd93030, 0xc42929, true);
    else if (speciesId === 'bluebird') built = buildSongbird(0x2f6ec4, 0xc96b38, false);
    else if (speciesId === 'owl') built = buildOwl();
    else if (speciesId === 'hawk') built = buildHawk(!!extra.soaring);
    else if (speciesId === 'eagle') built = buildEagle(!!extra.soaring);
    else if (speciesId === 'turtle') built = buildTurtle();
    else built = buildFrog();

    const aquatic = speciesId === 'duck' || speciesId === 'swan';
    let spawnX = x;
    let spawnZ = z;
    if (!extra.fixedPos && !aquatic && !extra.soaring) {
      [spawnX, spawnZ] = findDryClearPos(x, z);
    }

    const y = extra.fixedPos ? extra.fixedPos.y : getTerrainHeight(spawnX, spawnZ);
    built.group.position.set(
      extra.fixedPos ? extra.fixedPos.x : spawnX,
      y,
      extra.fixedPos ? extra.fixedPos.z : spawnZ
    );
    scene.add(built.group);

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
      timer: Math.random() * 4,
      targetPos: new THREE.Vector3(spawnX, y, spawnZ),
      homePos: new THREE.Vector3(spawnX, y, spawnZ),
      orbitCenter: new THREE.Vector3(spawnX, y, spawnZ),
      orbitAngle: 0,
      isDescending: false,
      speed: extra.speed ?? 1.7,
      spookRadius: extra.spookRadius ?? 8.0,
      aquatic,
      stationary: !!extra.stationary,
      soaring: !!extra.soaring,
      soarCenter: extra.soarCenter || null,
      soarRadius: extra.soarRadius || 24,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // 38+ Living Wildlife Across the Valley (20 Distinct Species)
  spawnAnimal('rabbit', -28, 32, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Nibbling Clover' });
  spawnAnimal('rabbit', -20, 48, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Ear Twitching' });
  spawnAnimal('rabbit', 4, 4, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Foraging' });
  spawnAnimal('rabbit', 16, 28, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Nibbling Clover' });
  spawnAnimal('rabbit', -6, 36, { speed: 2.7, spookRadius: 7.5, defaultBehavior: 'Foraging' });

  spawnAnimal('raccoon', -31, 36, { speed: 1.9, spookRadius: 7.0, defaultBehavior: 'Foraging by Trail' });
  spawnAnimal('raccoon', -10, 6, { speed: 1.9, spookRadius: 7.0, defaultBehavior: 'Washing Paws by Creek' });
  spawnAnimal('raccoon', 18, -11, { speed: 1.9, spookRadius: 7.0, defaultBehavior: 'Foraging Near Shore' });

  spawnAnimal('fox', -25, 22, { speed: 2.4, spookRadius: 9.5, defaultBehavior: 'Sniffing Pine Trail' });
  spawnAnimal('fox', 12, -26, { speed: 2.4, spookRadius: 9.5, defaultBehavior: 'Stalking Tall Grass' });
  spawnAnimal('fox', -26, -24, { speed: 2.4, spookRadius: 9.5, defaultBehavior: 'Trotting Along Ridge' });

  spawnAnimal('deer', 8, 22, { speed: 2.2, spookRadius: 12.0, defaultBehavior: 'Grazing Meadow' });
  spawnAnimal('deer', 18, 6, { speed: 2.2, spookRadius: 12.0, defaultBehavior: 'Grazing Meadow' });
  spawnAnimal('deer', -4, -18, { speed: 2.2, spookRadius: 12.0, defaultBehavior: 'Grazing Meadow' });
  spawnAnimal('deer', 28, 18, { speed: 2.2, spookRadius: 12.0, defaultBehavior: 'Grazing Meadow' });

  spawnAnimal('moose', -26, 12, { speed: 1.8, spookRadius: 12.5, defaultBehavior: 'Wading Near Creek' });
  spawnAnimal('moose', 18, -38, { speed: 1.8, spookRadius: 12.5, defaultBehavior: 'Browsing Willows' });

  spawnAnimal('bear', -54, -22, { speed: 1.75, spookRadius: 13.0, defaultBehavior: 'Foraging in Pines' });
  spawnAnimal('bear', 44, 24, { speed: 1.75, spookRadius: 13.0, defaultBehavior: 'Sniffing Berry Bushes' });

  spawnAnimal('wolf', -16, -54, { speed: 2.6, spookRadius: 12.5, defaultBehavior: 'Patrolling Ridge' });
  spawnAnimal('wolf', -52, 8, { speed: 2.6, spookRadius: 12.5, defaultBehavior: 'Trotting Through Woods' });

  spawnAnimal('badger', -24, -40, { speed: 1.6, spookRadius: 6.5, defaultBehavior: 'Digging Near Rocks' });
  spawnAnimal('badger', 2, -48, { speed: 1.6, spookRadius: 6.5, defaultBehavior: 'Sniffing Burrow' });

  // Squirrels on fallen logs
  for (let i = 0; i < Math.min(4, world.logSpots.length); i++) {
    const lp = world.logSpots[i];
    spawnAnimal('squirrel', lp.x, lp.z, {
      fixedPos: lp.clone(),
      stationary: true,
      spookRadius: 4.5,
      defaultBehavior: 'Perched on Mossy Log',
    });
  }

  // Pond & Creek Birds + Reptiles + Amphibians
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
    stationary: true,
    spookRadius: 7.5,
    defaultBehavior: 'Stalking Fish in Shallows',
  });
  spawnAnimal('heron', -4, 11, {
    fixedPos: new THREE.Vector3(-4, WATER_LEVEL - 0.25, 11),
    stationary: true,
    spookRadius: 7.5,
    defaultBehavior: 'Wading in Creek',
  });

  spawnAnimal('kingfisher', -16.8, 14.5, {
    fixedPos: new THREE.Vector3(-16.8, 1.38, 14.5),
    stationary: true,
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
      spookRadius: 5.5,
      defaultBehavior: 'Perched & Singing',
    });
  }

  const fencePerches = world.perches.filter((p) => p.type === 'fence');
  for (const p of fencePerches) {
    spawnAnimal('bluebird', p.pos.x, p.pos.z, {
      fixedPos: p.pos.clone(),
      stationary: true,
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
      spookRadius: 4.0,
      defaultBehavior: 'Watching from Pine',
    });
  }

  spawnAnimal('hawk', world.hawkRockPos.x, world.hawkRockPos.z, {
    fixedPos: world.hawkRockPos.clone(),
    stationary: true,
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

  function pickLandTarget(origin, radius = 15) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * radius;
      const nx = THREE.MathUtils.clamp(origin.x + Math.cos(a) * r, -82, 82);
      const nz = THREE.MathUtils.clamp(origin.z + Math.sin(a) * r, -82, 82);
      if (!isDeepWater(nx, nz)) {
        return new THREE.Vector3(nx, getTerrainHeight(nx, nz), nz);
      }
    }
    return origin.clone();
  }

  function pickPondTarget() {
    const a = Math.random() * Math.PI * 2;
    const r = 1.8 + Math.random() * (POND_RADIUS - 4.0);
    return new THREE.Vector3(
      POND_CENTER.x + Math.cos(a) * r,
      WATER_LEVEL - 0.04,
      POND_CENTER.y + Math.sin(a) * r
    );
  }

  const tmpVec = new THREE.Vector3();
  const tmpAway = new THREE.Vector3();

  function update(dt, elapsed, playerPos, isSneaking, stealthMult, carPos, carSpeed) {
    for (const a of animals) {
      if (a.soaring && a.soarCenter) {
        const ang = elapsed * 0.22 + a.phase;
        const nx = a.soarCenter.x + Math.cos(ang) * a.soarRadius;
        const nz = a.soarCenter.z + Math.sin(ang) * a.soarRadius;
        const ny = a.soarCenter.y + Math.sin(elapsed * 0.7 + a.phase) * 1.8;
        a.group.position.set(nx, ny, nz);
        a.group.rotation.order = 'YXZ';
        a.group.rotation.y = -ang;
        a.group.rotation.z = 0.26;
        a.group.rotation.x = -Math.cos(elapsed * 0.7 + a.phase) * 0.1;

        if (a.leftWing && a.rightWing) {
          // Periodic slow wingbeats interspersed with flat thermaling glides
          const cycle = (elapsed * 0.35 + a.phase) % 1;
          const flapAmt = cycle < 0.35 ? Math.sin(elapsed * 8.5) * 0.34 : 0.04;
          a.leftWing.rotation.z = flapAmt;
          a.rightWing.rotation.z = -flapAmt;
        }
        a.behaviorLabel = a.defaultBehavior;
        continue;
      }

      const distPlayer = a.group.position.distanceTo(playerPos);
      const distCar = a.group.position.distanceTo(carPos);
      const playerSpook = a.spookRadius * (isSneaking ? 0.42 : 1.0) * stealthMult;
      const carSpook = carSpeed > 2.5 ? a.spookRadius * (1.2 + carSpeed * 0.08) : 0;

      if (a.stationary) {
        const isBird =
          a.speciesId === 'cardinal' ||
          a.speciesId === 'bluebird' ||
          a.speciesId === 'kingfisher' ||
          a.speciesId === 'heron' ||
          a.speciesId === 'owl' ||
          a.speciesId === 'hawk';

        if (isBird) {
          const threatPos =
            carSpook > 0 && distCar < carSpook ? carPos : distPlayer < playerSpook ? playerPos : null;
          const isHeron = a.speciesId === 'heron';
          const isLargeBird = isHeron || a.speciesId === 'owl' || a.speciesId === 'hawk';

          if (a.state !== 'fly_away' && a.state !== 'return_perch') {
            // Smoothly return to upright perched/wading posture
            a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, 0, Math.min(1, dt * 6));
            a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, 0, Math.min(1, dt * 6));

            if (a.bodyTiltGroup && a.legsPivot) {
              a.bodyTiltGroup.rotation.x = THREE.MathUtils.lerp(a.bodyTiltGroup.rotation.x, 0, Math.min(1, dt * 6));
              a.legsPivot.rotation.x = THREE.MathUtils.lerp(a.legsPivot.rotation.x, 0, Math.min(1, dt * 6));
              a.headGroup.position.set(0, 0.1, 0.24);
            }

            if (a.leftWing && a.rightWing) {
              a.leftWing.rotation.z = THREE.MathUtils.lerp(a.leftWing.rotation.z, 1.25, Math.min(1, dt * 8));
              a.rightWing.rotation.z = THREE.MathUtils.lerp(a.rightWing.rotation.z, -1.25, Math.min(1, dt * 8));
            }

            if (threatPos) {
              a.state = 'fly_away';
              a.isDescending = false;
              a.timer = isHeron ? 4.2 : 3.2;
              tmpAway.copy(a.group.position).sub(threatPos).setY(0).normalize();
              a.targetPos.set(
                THREE.MathUtils.clamp(a.homePos.x + tmpAway.x * (isHeron ? 24 : 16), -92, 92),
                a.homePos.y + (isHeron ? 9.5 : 7.5) + Math.random() * 3.5,
                THREE.MathUtils.clamp(a.homePos.z + tmpAway.z * (isHeron ? 24 : 16), -92, 92)
              );
            } else {
              if (a.speciesId === 'owl' || a.speciesId === 'hawk') {
                a.headGroup.rotation.y = Math.sin(elapsed * 0.85 + a.phase) * 0.8;
                a.behaviorLabel =
                  distPlayer < 16
                    ? 'Looking at Camera'
                    : a.speciesId === 'hawk'
                    ? 'Surveying the Valley'
                    : 'Watching from Pine';
              } else if (isHeron) {
                a.headGroup.rotation.x = Math.max(0, Math.sin(elapsed * 0.65 + a.phase)) * 0.35;
                a.headGroup.rotation.y = Math.sin(elapsed * 0.4 + a.phase) * 0.25;
                a.behaviorLabel =
                  a.headGroup.rotation.x > 0.2 ? 'Peering Into Water' : 'Stalking Fish in Shallows';
              } else {
                a.headGroup.rotation.y = Math.sin(elapsed * 2.5 + a.phase) * 0.55;
                a.group.rotation.y = Math.sin(elapsed * 0.6 + a.phase) * 0.4;
                a.behaviorLabel =
                  a.speciesId === 'bluebird'
                    ? 'Singing on Post'
                    : a.speciesId === 'kingfisher'
                    ? 'Watching Creek'
                    : 'Perched & Singing';
              }
            }
          } else if (a.state === 'fly_away') {
            a.timer -= dt;
            tmpVec.copy(a.targetPos).sub(a.group.position);
            const dist = tmpVec.length();

            if (dist > 0.8 && a.timer > 0) {
              tmpVec.normalize();
              const flySpeed = isHeron ? 7.2 : 9.2;
              a.group.position.addScaledVector(tmpVec, flySpeed * dt);

              const targetYaw = Math.atan2(tmpVec.x, tmpVec.z);
              const yawDiff = (((targetYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
              a.group.rotation.order = 'YXZ';
              a.group.rotation.y += yawDiff * Math.min(1, dt * 6);
              a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, -tmpVec.y * 0.65, Math.min(1, dt * 6));
              a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, THREE.MathUtils.clamp(-yawDiff * 0.45, -0.45, 0.45), Math.min(1, dt * 5));

              if (a.bodyTiltGroup && a.legsPivot) {
                a.bodyTiltGroup.rotation.x = THREE.MathUtils.lerp(a.bodyTiltGroup.rotation.x, 1.12, Math.min(1, dt * 5));
                a.legsPivot.rotation.x = THREE.MathUtils.lerp(a.legsPivot.rotation.x, -1.42, Math.min(1, dt * 5));
                a.headGroup.position.set(0, 0.04, 0.14);
                a.headGroup.rotation.x = -0.35;
              }

              if (a.leftWing && a.rightWing) {
                const flapSpeed = isLargeBird ? 7.5 : 19.0;
                const flapAmp = isLargeBird ? 0.58 : 0.72;
                const flap = Math.sin(elapsed * flapSpeed + a.phase) * flapAmp;
                a.leftWing.rotation.z = flap;
                a.rightWing.rotation.z = -flap;
              }
              a.behaviorLabel = 'Taking Flight!';
            } else {
              // Seamless orbit initialization from current position (zero teleport!)
              const radius = isHeron ? 9.5 : 5.5;
              a.orbitAngle = Math.atan2(a.group.position.z - a.homePos.z, a.group.position.x - a.homePos.x);
              a.orbitCenter.set(
                a.group.position.x - Math.cos(a.orbitAngle) * radius,
                a.group.position.y,
                a.group.position.z - Math.sin(a.orbitAngle) * radius
              );
              a.isDescending = false;
              a.state = 'return_perch';
              a.timer = 4.5;
            }
          } else if (a.state === 'return_perch') {
            a.timer -= dt;
            const coastClear = distPlayer > playerSpook + 4 && (carSpook === 0 || distCar > carSpook + 4);

            if (a.isDescending && !coastClear) {
              // Startled again mid-landing -> smoothly climb back up instead of snapping to orbit!
              a.state = 'fly_away';
              a.isDescending = false;
              a.timer = 3.0;
              tmpAway.copy(a.group.position).sub(threatPos || playerPos).setY(0).normalize();
              a.targetPos.set(
                THREE.MathUtils.clamp(a.homePos.x + tmpAway.x * 16, -92, 92),
                a.homePos.y + 8.5,
                THREE.MathUtils.clamp(a.homePos.z + tmpAway.z * 16, -92, 92)
              );
            } else if ((a.timer <= 0 && coastClear) || a.isDescending) {
              a.isDescending = true;
              tmpVec.copy(a.homePos).sub(a.group.position);
              const dist = tmpVec.length();
              if (dist < 0.45) {
                a.group.position.copy(a.homePos);
                a.isDescending = false;
                a.state = 'idle';
              } else {
                tmpVec.normalize();
                const retSpeed = isHeron ? 5.6 : 6.8;
                a.group.position.addScaledVector(tmpVec, retSpeed * dt);

                const targetYaw = Math.atan2(tmpVec.x, tmpVec.z);
                const yawDiff = (((targetYaw - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
                a.group.rotation.order = 'YXZ';
                a.group.rotation.y += yawDiff * Math.min(1, dt * 5);
                a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, -tmpVec.y * 0.5, Math.min(1, dt * 5));
                a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, 0, Math.min(1, dt * 5));

                if (a.bodyTiltGroup && a.legsPivot) {
                  const landingT = THREE.MathUtils.clamp(1 - dist / 6, 0, 1);
                  a.bodyTiltGroup.rotation.x = THREE.MathUtils.lerp(1.12, 0, landingT);
                  a.legsPivot.rotation.x = THREE.MathUtils.lerp(-1.42, 0, landingT);
                  a.headGroup.rotation.x = THREE.MathUtils.lerp(-0.35, 0, landingT);
                }

                if (a.leftWing && a.rightWing) {
                  const flapSpeed = isLargeBird ? 6.5 : 15.0;
                  const flap = Math.sin(elapsed * flapSpeed + a.phase) * 0.42;
                  a.leftWing.rotation.z = flap;
                  a.rightWing.rotation.z = -flap;
                }
                a.behaviorLabel = 'Gliding Back to Perch';
              }
            } else {
              const angSpeed = isHeron ? 0.55 : 0.95;
              const radius = isHeron ? 9.5 : 5.5;
              a.orbitAngle += angSpeed * dt;
              a.group.position.x = a.orbitCenter.x + Math.cos(a.orbitAngle) * radius;
              a.group.position.z = a.orbitCenter.z + Math.sin(a.orbitAngle) * radius;
              a.group.position.y = a.orbitCenter.y + Math.sin(elapsed * 1.1 + a.phase) * 0.6;
              a.group.rotation.order = 'YXZ';
              a.group.rotation.y = -a.orbitAngle;
              a.group.rotation.z = 0.28;
              a.group.rotation.x = 0;

              if (a.bodyTiltGroup && a.legsPivot) {
                a.bodyTiltGroup.rotation.x = 1.12;
                a.legsPivot.rotation.x = -1.42;
              }
              if (a.leftWing && a.rightWing) {
                const cycle = (elapsed * 0.45 + a.phase) % 1;
                const flapSpeed = isLargeBird ? 6.8 : 16.0;
                const flap = cycle < 0.55 ? Math.sin(elapsed * flapSpeed + a.phase) * 0.48 : 0.08;
                a.leftWing.rotation.z = flap;
                a.rightWing.rotation.z = -flap;
              }
              a.behaviorLabel = 'Circling Overhead';
            }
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
          a.behaviorLabel = distPlayer < playerSpook ? 'Hopping Away!' : 'Resting on Lily Pad';
        } else if (a.speciesId === 'turtle') {
          a.headGroup.position.z = 0.42 + Math.sin(elapsed * 1.1 + a.phase) * 0.03;
        }
        continue;
      }

      const threatPos =
        carSpook > 0 && distCar < carSpook ? carPos : distPlayer < playerSpook ? playerPos : null;

      if (threatPos && a.state !== 'flee') {
        a.state = 'flee';
        a.timer = 2.8;
        if (a.aquatic) {
          a.targetPos = pickPondTarget();
        } else {
          tmpAway.copy(a.group.position).sub(threatPos).setY(0).normalize();
          const fx = THREE.MathUtils.clamp(a.group.position.x + tmpAway.x * 15, -85, 85);
          const fz = THREE.MathUtils.clamp(a.group.position.z + tmpAway.z * 15, -85, 85);
          if (isDeepWater(fx, fz)) {
            a.targetPos = pickLandTarget(a.homePos, 15);
          } else {
            a.targetPos.set(fx, getTerrainHeight(fx, fz), fz);
          }
        }
      }

      a.timer -= dt;

      if (a.state === 'idle') {
        // Return legs smoothly to natural standing angle
        for (const leg of a.legs) {
          leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, Math.min(1, dt * 8));
        }
        a.group.rotation.x = THREE.MathUtils.lerp(a.group.rotation.x, 0, Math.min(1, dt * 8));
        a.group.rotation.z = THREE.MathUtils.lerp(a.group.rotation.z, 0, Math.min(1, dt * 8));

        if (a.speciesId === 'deer' || a.speciesId === 'moose') {
          a.headGroup.rotation.x = 0.48 + Math.sin(elapsed * 1.8 + a.phase) * 0.08;
          a.behaviorLabel = distPlayer < playerSpook + 4 ? 'Alert & Listening' : 'Grazing Meadow';
        } else if (a.speciesId === 'fox' || a.speciesId === 'wolf') {
          a.headGroup.rotation.y = Math.sin(elapsed * 1.5 + a.phase) * 0.35;
          if (a.tailGroup) a.tailGroup.rotation.y = Math.sin(elapsed * 3 + a.phase) * 0.25;
          a.behaviorLabel =
            distPlayer < playerSpook + 3
              ? 'Curious Glance'
              : a.speciesId === 'wolf'
              ? 'Scanning Forest'
              : 'Sniffing Wildflowers';
        } else if (a.speciesId === 'bear') {
          a.headGroup.rotation.x = 0.25 + Math.sin(elapsed * 1.2 + a.phase) * 0.1;
          a.behaviorLabel = 'Foraging in Pines';
        } else if (a.speciesId === 'raccoon' || a.speciesId === 'badger') {
          a.headGroup.rotation.y = Math.sin(elapsed * 2.5 + a.phase) * 0.4;
          a.behaviorLabel = a.speciesId === 'badger' ? 'Digging Near Rocks' : 'Foraging by Trail';
        } else if (a.speciesId === 'rabbit') {
          a.headGroup.rotation.y = Math.sin(elapsed * 3 + a.phase) * 0.3;
          a.behaviorLabel = 'Nibbling Clover';
        } else if (a.speciesId === 'duck' || a.speciesId === 'swan') {
          a.headGroup.rotation.x = Math.max(0, Math.sin(elapsed * 1.3 + a.phase)) * 0.38;
          a.group.position.y = WATER_LEVEL - 0.04 + Math.sin(elapsed * 2 + a.phase) * 0.015;
          a.behaviorLabel =
            a.speciesId === 'swan'
              ? 'Gliding Gracefully'
              : a.headGroup.rotation.x > 0.2
              ? 'Dipping for Food'
              : 'Floating Calmly';
        }

        if (a.timer <= 0) {
          a.state = 'move';
          a.timer = 3 + Math.random() * 4.5;
          a.targetPos = a.aquatic ? pickPondTarget() : pickLandTarget(a.homePos, 15);
        }
      } else if (a.state === 'move' || a.state === 'flee') {
        const moveSpeed = a.state === 'flee' ? a.speed * 2.2 : a.speed;
        tmpVec.copy(a.targetPos).sub(a.group.position);
        tmpVec.y = 0;
        const dist = tmpVec.length();

        if (dist < 0.4 || a.timer <= 0) {
          a.state = 'idle';
          a.timer = 2.5 + Math.random() * 4.5;
          if (a.headGroup) a.headGroup.rotation.x = 0;
        } else {
          tmpVec.normalize();
          const nx = a.group.position.x + tmpVec.x * moveSpeed * dt;
          const nz = a.group.position.z + tmpVec.z * moveSpeed * dt;

          // Keep land animals out of deep water mid-path
          if (!a.aquatic && isDeepWater(nx, nz)) {
            a.targetPos = pickLandTarget(a.homePos, 15);
            a.timer = Math.min(a.timer, 0.5);
            continue;
          }
          a.group.position.x = nx;
          a.group.position.z = nz;

          const targetAngle = Math.atan2(tmpVec.x, tmpVec.z);
          const diff = (((targetAngle - a.group.rotation.y + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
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
            a.group.rotation.x = -Math.cos(hopPhase) * 0.22; // natural leap pitch
            a.behaviorLabel = a.state === 'flee' ? 'Dashing Away!' : 'Hopping';
          } else {
            a.group.position.y = baseY;
            if (a.aquatic) {
              a.group.rotation.z = THREE.MathUtils.clamp(-diff * 0.25, -0.15, 0.15);
            } else if (a.speciesId === 'raccoon' || a.speciesId === 'badger') {
              a.group.rotation.z = Math.sin(elapsed * 10 + a.phase) * 0.06; // subtle waddle
            }
            a.behaviorLabel =
              a.state === 'flee' ? 'Startled!' : a.aquatic ? 'Gliding on Pond' : 'Trotting';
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
          }
        }
      }
    }
  }

  return { animals, update };
}
