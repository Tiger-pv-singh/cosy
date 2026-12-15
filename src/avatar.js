import * as THREE from 'three';

export const APPEARANCE_OPTIONS = {
  skinTones: ['#f4d2b8', '#e3b692', '#c89268', '#a66e46', '#7e4f31', '#54331f'],
  hairStyles: [
    { id: 'short', label: 'Short' },
    { id: 'long', label: 'Long' },
    { id: 'ponytail', label: 'Ponytail' },
    { id: 'curly', label: 'Curly' },
  ],
  hairColors: ['#211a16', '#4a3222', '#7c5332', '#b88a4a', '#a64329', '#cfd3d9'],
  hatStyles: [
    { id: 'cap', label: 'Field Cap' },
    { id: 'bucket', label: 'Bucket Hat' },
    { id: 'beanie', label: 'Beanie' },
    { id: 'none', label: 'No Hat' },
  ],
  jacketColors: ['#3f5e45', '#b89a6a', '#b5563b', '#2c4c6b', '#565c42', '#3a3d45'],
  pantsColors: ['#36322d', '#5c5042', '#2d3f54', '#4d5d43', '#1f2226'],
};

export const DEFAULT_APPEARANCE = {
  skin: '#e3b692',
  hairStyle: 'short',
  hairColor: '#211a16',
  hatStyle: 'cap',
  jacket: '#3f5e45',
  pants: '#36322d',
  glasses: false,
};

export function createAvatar(initialLook = DEFAULT_APPEARANCE) {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: DEFAULT_APPEARANCE.skin, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: DEFAULT_APPEARANCE.hairColor, roughness: 0.85 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: DEFAULT_APPEARANCE.jacket, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: DEFAULT_APPEARANCE.pants, roughness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x2b2019, roughness: 0.85 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x8b6742, roughness: 0.86 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x4b5c42, roughness: 0.82 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.35 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x62a8c9, roughness: 0.1, metalness: 0.7 });

  // Torso / Jacket
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.25), jacketMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  group.add(torso);

  // Subtle collar & shirt V-neck
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 10), skinMat);
  collar.position.y = 1.41;
  group.add(collar);

  // Cross-body camera hanging on chest
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.09), darkMat);
  camBody.position.set(0.06, 1.08, 0.16);
  group.add(camBody);
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.08, 10), lensMat);
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0.06, 1.08, 0.22);
  group.add(camLens);

  // Cozy Explorer Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.18), packMat);
  pack.position.set(0, 1.14, -0.2);
  pack.castShadow = true;
  group.add(pack);
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.38, 10), new THREE.MeshStandardMaterial({ color: 0xc27b3a, roughness: 0.85 }));
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 1.38, -0.2);
  group.add(bedroll);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.58, 0);
  group.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), skinMat);
  head.scale.set(0.95, 1.04, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), skinMat);
  nose.position.set(0, -0.02, 0.185);
  headGroup.add(nose);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), darkMat);
    eye.position.set(s * 0.068, 0.025, 0.16);
    headGroup.add(eye);
  }

  // Optional Glasses
  const glassesGroup = new THREE.Group();
  for (const s of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 6, 12), darkMat);
    rim.position.set(s * 0.068, 0.025, 0.175);
    glassesGroup.add(rim);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.012), darkMat);
  bridge.position.set(0, 0.028, 0.18);
  glassesGroup.add(bridge);
  headGroup.add(glassesGroup);

  // Hair styles
  const hairShort = new THREE.Group();
  const hsCap = new THREE.Mesh(new THREE.SphereGeometry(0.192, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hsCap.position.y = 0.02;
  hairShort.add(hsCap);
  headGroup.add(hairShort);

  const hairLong = new THREE.Group();
  const hlCap = hsCap.clone();
  hairLong.add(hlCap);
  const hlBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.24, 6, 10), hairMat);
  hlBack.position.set(0, -0.08, -0.1);
  hlBack.scale.set(1.25, 1.0, 0.7);
  hairLong.add(hlBack);
  headGroup.add(hairLong);

  const hairPonytail = new THREE.Group();
  hairPonytail.add(hsCap.clone());
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 8), hairMat);
  tail.position.set(0, -0.02, -0.2);
  tail.rotation.x = 0.45;
  hairPonytail.add(tail);
  headGroup.add(hairPonytail);

  const hairCurly = new THREE.Group();
  for (const [cx, cy, cz, cr] of [
    [0, 0.14, 0, 0.13], [-0.11, 0.12, 0.02, 0.095], [0.11, 0.12, 0.02, 0.095],
    [-0.1, 0.1, -0.1, 0.1], [0.1, 0.1, -0.1, 0.1], [0, 0.11, -0.13, 0.105],
  ]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 9, 8), hairMat);
    puff.position.set(cx, cy, cz);
    hairCurly.add(puff);
  }
  headGroup.add(hairCurly);

  // Hat styles
  const hatCap = new THREE.Group();
  const capCrown = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hatMat);
  capCrown.position.y = 0.03;
  hatCap.add(capCrown);
  const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 12, 1, false, -Math.PI * 0.4, Math.PI * 0.8), hatMat);
  capBrim.position.set(0, 0.04, 0.12);
  hatCap.add(capBrim);
  headGroup.add(hatCap);

  const hatBucket = new THREE.Group();
  const bCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.14, 14), hatMat);
  bCrown.position.y = 0.12;
  hatBucket.add(bCrown);
  const bBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.025, 16), hatMat);
  bBrim.position.y = 0.06;
  hatBucket.add(bBrim);
  headGroup.add(hatBucket);

  const hatBeanie = new THREE.Group();
  const bnDome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xb5563b, roughness: 0.9 }));
  bnDome.position.y = 0.045;
  hatBeanie.add(bnDome);
  const bnCuff = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.035, 8, 16), new THREE.MeshStandardMaterial({ color: 0x99422b, roughness: 0.9 }));
  bnCuff.rotation.x = Math.PI / 2;
  bnCuff.position.y = 0.055;
  hatBeanie.add(bnCuff);
  headGroup.add(hatBeanie);

  // Articulated Arms
  const makeArm = (sx) => {
    const p = new THREE.Group();
    p.position.set(sx * 0.29, 1.36, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 6, 10), jacketMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    p.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
    hand.position.y = -0.44;
    p.add(hand);
    return p;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  group.add(leftArm, rightArm);

  // Articulated Legs
  const makeLeg = (lx) => {
    const p = new THREE.Group();
    p.position.set(lx * 0.125, 0.84, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.52, 6, 10), pantsMat);
    leg.position.y = -0.34;
    leg.castShadow = true;
    p.add(leg);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.25), bootMat);
    boot.position.set(0, -0.74, 0.045);
    boot.castShadow = true;
    p.add(boot);
    return p;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  group.add(leftLeg, rightLeg);

  function applyAppearance(raw = DEFAULT_APPEARANCE) {
    const look = { ...DEFAULT_APPEARANCE, ...raw };
    skinMat.color.set(look.skin);
    hairMat.color.set(look.hairColor);
    jacketMat.color.set(look.jacket);
    pantsMat.color.set(look.pants);
    glassesGroup.visible = Boolean(look.glasses);

    hairShort.visible = look.hairStyle === 'short';
    hairLong.visible = look.hairStyle === 'long';
    hairPonytail.visible = look.hairStyle === 'ponytail';
    hairCurly.visible = look.hairStyle === 'curly';

    hatCap.visible = look.hatStyle === 'cap';
    hatBucket.visible = look.hatStyle === 'bucket';
    hatBeanie.visible = look.hatStyle === 'beanie';
  }

  function animate(dt, elapsed, { moving = false, sprinting = false, sneaking = false, seated = false } = {}) {
    if (seated) {
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, -Math.PI * 0.45, Math.min(1, dt * 10));
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -Math.PI * 0.45, Math.min(1, dt * 10));
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -0.95, Math.min(1, dt * 10));
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.95, Math.min(1, dt * 10));
      headGroup.position.y = 1.58;
      pack.visible = false;
      bedroll.visible = false;
      return;
    }
    pack.visible = true;
    bedroll.visible = true;

    if (moving) {
      const freq = sprinting ? 13 : sneaking ? 5.5 : 8.5;
      const amp = sprinting ? 0.65 : sneaking ? 0.25 : 0.42;
      const swing = Math.sin(elapsed * freq) * amp;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.8;
      rightArm.rotation.x = swing * 0.8;
      headGroup.position.y = 1.58 + Math.abs(Math.cos(elapsed * freq)) * 0.025;
    } else {
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, Math.min(1, dt * 10));
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, Math.min(1, dt * 10));
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, Math.sin(elapsed * 1.4) * 0.04, Math.min(1, dt * 6));
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -Math.sin(elapsed * 1.4) * 0.04, Math.min(1, dt * 6));
      headGroup.position.y = 1.58 + Math.sin(elapsed * 1.8) * 0.012;
    }
  }

  function dispose() {
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  applyAppearance(initialLook);
  return { group, applyAppearance, animate, dispose };
}
