import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getWalkableHeight, isDeepWater } from './world.js';

export const MAX_TRAIL_CAMS = 3;

let cachedTrailCamScene = null;
new GLTFLoader().load(
  './models/trailcam.glb',
  (gltf) => {
    gltf.scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    cachedTrailCamScene = gltf.scene;
  },
  undefined,
  () => {}
);

export function createTrailCameras(scene) {
  const camRoot = new THREE.Group();
  scene.add(camRoot);

  const cameras = [];
  let nextId = 1;

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b4736, roughness: 0.78, metalness: 0.12 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x222622, roughness: 0.65, metalness: 0.35 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x162936, roughness: 0.1, metalness: 0.85 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x5c636a, roughness: 0.45, metalness: 0.7 });

  const tmpToAnimal = new THREE.Vector3();
  const tmpFwd = new THREE.Vector3();

  function buildTrailCamMesh() {
    const g = new THREE.Group();

    // Rugged aluminum tripod / ground stake
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.05, 8), legMat);
    pole.position.y = 0.52;
    pole.castShadow = true;
    g.add(pole);

    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.58, 6), legMat);
      leg.position.set(Math.sin(ang) * 0.14, 0.22, Math.cos(ang) * 0.14);
      leg.rotation.x = Math.cos(ang) * 0.48;
      leg.rotation.z = -Math.sin(ang) * 0.48;
      leg.castShadow = true;
      g.add(leg);
    }

    // Weatherproof olive camera housing
    const head = new THREE.Group();
    head.position.set(0, 1.08, 0);

    if (cachedTrailCamScene) {
      head.add(cachedTrailCamScene.clone());
    } else {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.14), bodyMat);
      housing.castShadow = true;
      head.add(housing);
    }

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.03, 0.09), trimMat);
    visor.position.set(0, 0.13, 0.07);
    head.add(visor);

    // Front recessed lens
    const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.035, 14), trimMat);
    lensRing.rotation.x = Math.PI / 2;
    lensRing.position.set(0, 0.03, 0.07);
    const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.04, 14), lensMat);
    lensGlass.rotation.x = Math.PI / 2;
    lensGlass.position.set(0, 0.03, 0.072);
    head.add(lensRing, lensGlass);

    // PIR Motion sensor window
    const pir = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.02), new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.5 }));
    pir.position.set(0, -0.065, 0.072);
    head.add(pir);

    // IR LED array dots
    const irMat = new THREE.MeshBasicMaterial({ color: 0x3b1818 });
    for (const [ix, iy] of [[-0.07, 0.09], [0.07, 0.09], [-0.07, -0.01], [0.07, -0.01]]) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), irMat);
      dot.position.set(ix, iy, 0.072);
      head.add(dot);
    }

    // Armed/Trigger status LED
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x30d158 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), ledMat);
    led.position.set(0.08, 0.11, 0.073);
    head.add(led);

    // Subtle ground detection cone hint (very faint ring)
    const coneRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.36, 20),
      new THREE.MeshBasicMaterial({ color: 0x52c46a, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
    );
    coneRing.rotation.x = -Math.PI / 2;
    coneRing.position.y = 0.03;
    g.add(coneRing);

    g.add(head);
    return { group: g, ledMat };
  }

  function placeCamera(playerPos, yaw, maxCams = MAX_TRAIL_CAMS) {
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);
    const x = playerPos.x + fwdX * 1.85;
    const z = playerPos.z + fwdZ * 1.85;
    if (isDeepWater(x, z)) return { ok: false, reason: 'Cannot place Trail Cam in deep water.' };

    // Limit to maxCams; recycle oldest automatically
    while (cameras.length >= maxCams) {
      const oldest = cameras.shift();
      camRoot.remove(oldest.mesh);
    }

    const y = getWalkableHeight(x, z);
    const built = buildTrailCamMesh();
    built.group.position.set(x, y, z);
    built.group.rotation.y = yaw + Math.PI; // Lens faces away from player toward wildlife ahead
    camRoot.add(built.group);

    const cam = {
      id: nextId++,
      x,
      y,
      z,
      yaw: yaw + Math.PI,
      mesh: built.group,
      ledMat: built.ledMat,
      cooldown: 2.5,
      flashTimer: 0,
      captures: 0,
    };
    cameras.push(cam);
    return { ok: true, cam, count: cameras.length };
  }

  function getNearestCamera(playerPos, maxDist = 3.4) {
    let best = null;
    let bestD = maxDist;
    for (const c of cameras) {
      const d = Math.hypot(playerPos.x - c.x, playerPos.z - c.z);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  function pickupCamera(camId) {
    const idx = cameras.findIndex((c) => c.id === camId);
    if (idx === -1) return false;
    const [removed] = cameras.splice(idx, 1);
    camRoot.remove(removed.mesh);
    return true;
  }

  function clearAll() {
    while (cameras.length > 0) {
      const c = cameras.pop();
      camRoot.remove(c.mesh);
    }
  }

  function update(dt, elapsed, animals, timePreset, onCapture, upgrades = {}) {
    const maxRange = upgrades.tcRange || 17;
    const cdTime = upgrades.tcCooldown || 14.0;
    const payMult = upgrades.tcPayMult || 1.0;

    for (const c of cameras) {
      c.cooldown = Math.max(0, c.cooldown - dt);
      if (c.flashTimer > 0) {
        c.flashTimer -= dt;
        c.ledMat.color.setHex(0xffd60a);
      } else {
        c.ledMat.color.setHex(Math.sin(elapsed * 2.4 + c.id) > 0.7 ? 0x30d158 : 0x164a24);
      }

      if (c.cooldown > 0) continue;

      tmpFwd.set(Math.sin(c.yaw), 0, Math.cos(c.yaw)).normalize();

      for (const a of animals) {
        if (!a.group.visible) continue;
        tmpToAnimal.set(a.group.position.x - c.x, 0, a.group.position.z - c.z);
        const dist = tmpToAnimal.length();
        if (dist > maxRange || dist < 0.8) continue;

        tmpToAnimal.normalize();
        if (tmpFwd.dot(tmpToAnimal) < 0.65) continue; // ~±49° PIR detection cone

        // Motion-triggered capture!
        c.cooldown = cdTime;
        c.flashTimer = 0.6;
        c.captures += 1;

        const stars = dist < maxRange * 0.45 ? 3 : dist < maxRange * 0.75 ? 2 : 1;
        const starMult = stars === 3 ? 1.55 : stars === 2 ? 1.25 : 1.0;
        const payout = Math.round(a.basePay * 0.65 * starMult * payMult);

        onCapture?.({
          camId: c.id,
          animal: a,
          dist: Math.round(dist),
          stars,
          payout,
          behavior: a.behaviorLabel,
          timeLabel: timePreset.label,
        });
        break;
      }
    }
  }

  return {
    cameras,
    get count() {
      return cameras.length;
    },
    placeCamera,
    getNearestCamera,
    pickupCamera,
    clearAll,
    update,
  };
}
