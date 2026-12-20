import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const avatarLoader = new GLTFLoader();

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
    { id: 'sikh_turban', label: 'Sikh Turban (Dastar)' },
    { id: 'turban', label: 'Omani Turban' },
    { id: 'safari', label: 'Safari Helmet' },
    { id: 'bandana', label: 'Bandana' },
    { id: 'none', label: 'No Hat' },
  ],
  turbanColors: ['#1d3557', '#d97b28', '#8f2424', '#f4f1ea', '#1e2024', '#3f5e45'],
  beardStyles: [
    { id: 'none', label: 'Clean' },
    { id: 'stubble', label: 'Goatee' },
    { id: 'full', label: 'Full Beard' },
  ],
  jacketColors: ['#3f5e45', '#b89a6a', '#b5563b', '#2c4c6b', '#565c42', '#3a3d45'],
  pantsColors: ['#36322d', '#5c5042', '#2d3f54', '#4d5d43', '#1f2226'],
  packColors: ['#8b6742', '#3d5a42', '#383d46', '#9e5332', '#bfa57d'],
};

export const DEFAULT_APPEARANCE = {
  skin: '#e3b692',
  hairStyle: 'short',
  hairColor: '#211a16',
  hatStyle: 'cap',
  turbanColor: '#1d3557',
  beardStyle: 'none',
  jacket: '#3f5e45',
  pants: '#36322d',
  packColor: '#8b6742',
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
  const camBodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.35, metalness: 0.25 });
  const camAccentMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.3 });
  const camBarrelMat = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.3, metalness: 0.35 });
  const camRingMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.25 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x62a8c9, roughness: 0.1, metalness: 0.7 });

  // Torso / Jacket
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.12;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.25), jacketMat);
  torso.castShadow = true;
  torsoGroup.add(torso);
  group.add(torsoGroup);

  avatarLoader.load('./models/avatar_torso.glb', (gltf) => {
    const m = gltf.scene;
    m.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const n = (obj.name || '').toLowerCase();
        if (!n.includes('belt') && !n.includes('placket')) obj.material = jacketMat;
      }
    });
    while (torsoGroup.children.length > 0) torsoGroup.remove(torsoGroup.children[0]);
    torsoGroup.add(m);
  }, undefined, () => {});

  // Subtle collar & shirt V-neck
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 10), skinMat);
  collar.position.y = 1.41;
  group.add(collar);

  // Cross-body camera hanging on chest (dynamically matches your equipped body, finish & lens!)
  const camGroup = new THREE.Group();
  camGroup.position.set(0.06, 1.08, 0.16);
  const camBodyGroup = new THREE.Group();
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.105, 0.085), camBodyMat);
  camBodyGroup.add(camBody);
  const camGrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.025), camAccentMat);
  camGrip.position.set(-0.065, -0.005, 0.04);
  camBodyGroup.add(camGrip);
  camGroup.add(camBodyGroup);

  avatarLoader.load('./models/avatar_camera.glb', (gltf) => {
    const m = gltf.scene;
    m.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        const n = (obj.name || '').toLowerCase();
        if (n.includes('grip')) obj.material = camAccentMat;
        else if (n.includes('chassis') || n.includes('prism')) obj.material = camBodyMat;
      }
    });
    while (camBodyGroup.children.length > 0) camBodyGroup.remove(camBodyGroup.children[0]);
    camBodyGroup.add(m);
  }, undefined, () => {});
  const camLensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.044, 0.12, 12), camBarrelMat);
  camLensBarrel.rotation.x = Math.PI / 2;
  camLensBarrel.position.set(0.01, 0, 0.08);
  camGroup.add(camLensBarrel);
  const camLensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 12), camRingMat);
  camLensRing.rotation.x = Math.PI / 2;
  camLensRing.position.set(0.01, 0, 0.12);
  camGroup.add(camLensRing);
  const camGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.01, 12), lensMat);
  camGlass.rotation.x = Math.PI / 2;
  camGlass.position.set(0.01, 0, 0.145);
  camGroup.add(camGlass);
  group.add(camGroup);

  // Cozy Explorer Backpack
  const packGroup = new THREE.Group();
  packGroup.position.set(0, 1.14, -0.2);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.18), packMat);
  pack.castShadow = true;
  packGroup.add(pack);
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.38, 10), new THREE.MeshStandardMaterial({ color: 0xc27b3a, roughness: 0.85 }));
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 0.24, 0);
  packGroup.add(bedroll);
  group.add(packGroup);

  avatarLoader.load('./models/avatar_backpack.glb', (gltf) => {
    const m = gltf.scene;
    m.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const n = (obj.name || '').toLowerCase();
        if (n.includes('pack') || n.includes('flap') || n.includes('pouch')) obj.material = packMat;
      }
    });
    while (packGroup.children.length > 0) packGroup.remove(packGroup.children[0]);
    packGroup.add(m);
  }, undefined, () => {});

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

  // Sikh Turban / Dastar (dignified Patiala-style layered criss-cross folds + forehead fifty)
  const hatSikhTurban = new THREE.Group();
  const dastarMat = new THREE.MeshStandardMaterial({ color: DEFAULT_APPEARANCE.turbanColor, roughness: 0.78 });
  const fiftyMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.8 });

  // Clean forehead fifty peek
  const fifty = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 4), fiftyMat);
  fifty.position.set(0, 0.085, 0.165);
  fifty.rotation.x = -0.25;
  hatSikhTurban.add(fifty);

  // Full rounded upper crown (joora/keski volume beneath outer wraps)
  const dCrown = new THREE.Mesh(new THREE.SphereGeometry(0.228, 18, 14), dastarMat);
  dCrown.scale.set(1.02, 1.04, 1.08);
  dCrown.position.set(0, 0.15, -0.01);
  dCrown.castShadow = true;
  hatSikhTurban.add(dCrown);

  // Symmetrical V-layered outer larhs (cloth folds wrapping left & right across the brow)
  for (let i = 0; i < 3; i++) {
    for (const s of [-1, 1]) {
      const larh = new THREE.Mesh(new THREE.TorusGeometry(0.212 + i * 0.008, 0.038, 10, 22), dastarMat);
      larh.rotation.x = Math.PI * 0.44 + i * 0.04;
      larh.rotation.y = s * (0.28 + i * 0.08);
      larh.rotation.z = s * 0.18;
      larh.position.set(s * 0.012, 0.105 + i * 0.038, 0.015);
      larh.castShadow = true;
      hatSikhTurban.add(larh);
    }
  }
  headGroup.add(hatSikhTurban);

  // Omani Mussar / Turban (sculpted layered wrap + crisp crown folds)
  const hatTurban = new THREE.Group();
  const turbanMat = new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.86 });
  const turbanTrimMat = new THREE.MeshStandardMaterial({ color: 0x9e322e, roughness: 0.78 });
  const turbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.205, 0.18, 16), turbanMat);
  turbBase.position.y = 0.13;
  hatTurban.add(turbBase);
  const turbWrap1 = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.048, 8, 18), turbanMat);
  turbWrap1.rotation.x = Math.PI * 0.48;
  turbWrap1.rotation.y = 0.18;
  turbWrap1.position.y = 0.10;
  hatTurban.add(turbWrap1);
  const turbWrap2 = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.042, 8, 18), turbanTrimMat);
  turbWrap2.rotation.x = Math.PI * 0.52;
  turbWrap2.rotation.y = -0.22;
  turbWrap2.position.y = 0.16;
  hatTurban.add(turbWrap2);
  const turbTop = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), turbanMat);
  turbTop.position.y = 0.19;
  hatTurban.add(turbTop);
  headGroup.add(hatTurban);

  // Safari Pith Helmet
  const hatSafari = new THREE.Group();
  const safMat = new THREE.MeshStandardMaterial({ color: 0xd6c39c, roughness: 0.8 });
  const safDome = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), safMat);
  safDome.position.y = 0.05;
  hatSafari.add(safDome);
  const safBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.03, 16), safMat);
  safBrim.scale.set(0.92, 1.0, 1.15);
  safBrim.position.y = 0.055;
  hatSafari.add(safBrim);
  headGroup.add(hatSafari);

  // Explorer Bandana
  const hatBandana = new THREE.Group();
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xc24932, roughness: 0.85 });
  const bandWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.192, 0.09, 16), bandMat);
  bandWrap.position.y = 0.065;
  hatBandana.add(bandWrap);
  const bandKnot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bandMat);
  bandKnot.position.set(0, 0.06, -0.21);
  hatBandana.add(bandKnot);
  headGroup.add(hatBandana);

  // Facial Hair / Beard Styles
  const beardStubble = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.09, 10), hairMat);
  beardStubble.position.set(0, -0.1, 0.095);
  headGroup.add(beardStubble);

  const beardFull = new THREE.Group();
  const bfJaw = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), hairMat);
  bfJaw.scale.set(0.96, 1.08, 1.02);
  bfJaw.position.set(0, -0.04, 0.025);
  beardFull.add(bfJaw);
  const bfChin = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.08, 6, 8), hairMat);
  bfChin.position.set(0, -0.14, 0.095);
  beardFull.add(bfChin);
  headGroup.add(beardFull);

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
    packMat.color.set(look.packColor || DEFAULT_APPEARANCE.packColor);
    dastarMat.color.set(look.turbanColor || DEFAULT_APPEARANCE.turbanColor);
    glassesGroup.visible = Boolean(look.glasses);

    const hideHairUnderDastar = look.hatStyle === 'sikh_turban';
    hairShort.visible = !hideHairUnderDastar && look.hairStyle === 'short';
    hairLong.visible = !hideHairUnderDastar && look.hairStyle === 'long';
    hairPonytail.visible = !hideHairUnderDastar && look.hairStyle === 'ponytail';
    hairCurly.visible = !hideHairUnderDastar && look.hairStyle === 'curly';

    hatCap.visible = look.hatStyle === 'cap';
    hatBucket.visible = look.hatStyle === 'bucket';
    hatBeanie.visible = look.hatStyle === 'beanie';
    hatSikhTurban.visible = look.hatStyle === 'sikh_turban';
    hatTurban.visible = look.hatStyle === 'turban';
    hatSafari.visible = look.hatStyle === 'safari';
    hatBandana.visible = look.hatStyle === 'bandana';

    beardStubble.visible = look.beardStyle === 'stubble';
    beardFull.visible = look.beardStyle === 'full';
  }

  function setCameraRig(stats) {
    if (!stats) return;
    if (stats.finish) {
      camBodyMat.color.set(stats.finish.bodyHex || '#1b1d21');
      camAccentMat.color.set(stats.finish.accentHex || '#c92a2a');
    }
    if (stats.lens) {
      camBarrelMat.color.set(stats.lens.barrelHex || '#22252b');
      camRingMat.color.set(stats.lens.ringColor || '#c92a2a');
      const lenScale = stats.maxMm >= 550 ? 2.1 : stats.maxMm >= 350 ? 1.55 : stats.maxMm >= 180 ? 1.2 : 0.85;
      camLensBarrel.scale.set(1, lenScale, 1);
      camLensBarrel.position.z = 0.04 + 0.055 * lenScale;
      camLensRing.position.z = 0.04 + 0.095 * lenScale;
      camGlass.position.z = 0.04 + 0.115 * lenScale;
    }
  }

  function animate(dt, elapsed, { moving = false, sprinting = false, sneaking = false, seated = false } = {}) {
    if (seated) {
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, -Math.PI * 0.45, Math.min(1, dt * 10));
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, -Math.PI * 0.45, Math.min(1, dt * 10));
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -0.95, Math.min(1, dt * 10));
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -0.95, Math.min(1, dt * 10));
      headGroup.position.y = 1.58;
      packGroup.visible = false;
      return;
    }
    packGroup.visible = true;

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
  return { group, applyAppearance, setCameraRig, animate, dispose };
}
