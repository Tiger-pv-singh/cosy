import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getWalkableHeight, isDeepWater } from './world.js';

const hideLoader = new GLTFLoader();

export function createCamoHide(scene) {
  let active = false;
  const hidePos = new THREE.Vector3();

  const group = new THREE.Group();
  const canvasMat = new THREE.MeshStandardMaterial({
    color: 0x4c5d3f,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x2f3829, roughness: 0.9 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.7 });

  // Cozy A-frame pop-up photography hide tent with open viewing window
  const dome = new THREE.Mesh(
    new THREE.ConeGeometry(1.42, 1.95, 4, 1, true),
    canvasMat
  );
  dome.rotation.y = Math.PI * 0.25;
  dome.position.y = 0.98;
  dome.castShadow = true;
  dome.receiveShadow = true;
  group.add(dome);

  // Dark horizontal camera viewing slit facing forward (+Z)
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.08), new THREE.MeshBasicMaterial({ color: 0x111510 }));
  slit.position.set(0, 1.2, 0.72);
  group.add(slit);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.26), trimMat);
  hood.position.set(0, 1.35, 0.78);
  hood.rotation.x = 0.14;
  group.add(hood);

  // Subtle floor mat inside hide
  const matMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.04, 1.65), trimMat);
  matMesh.position.y = 0.02;
  group.add(matMesh);

  // Corner anchor stakes
  for (const [sx, sz] of [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]]) {
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.35, 6), poleMat);
    stake.position.set(sx, 0.12, sz);
    group.add(stake);
  }

  group.visible = false;
  scene.add(group);

  hideLoader.load(
    './models/hide.glb',
    (gltf) => {
      const m = gltf.scene;
      m.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      while (group.children.length > 0) group.remove(group.children[0]);
      group.add(m);
    },
    undefined,
    () => {}
  );

  function toggle(playerPos, yaw) {
    if (active) {
      active = false;
      group.visible = false;
      return { active: false, msg: 'Camo Hide packed up.' };
    }
    const x = playerPos.x;
    const z = playerPos.z;
    if (isDeepWater(x, z)) {
      return { active: false, ok: false, msg: 'Cannot pitch Camo Hide in deep water.' };
    }
    const y = getWalkableHeight(x, z);
    hidePos.set(x, y, z);
    group.position.copy(hidePos);
    group.rotation.y = yaw + Math.PI; // Viewing slit faces the direction player is looking
    group.visible = true;
    active = true;
    return { active: true, ok: true, msg: 'Camo Hide deployed! Stay inside for stealth.' };
  }

  function isPlayerInside(playerPos) {
    if (!active) return false;
    return Math.hypot(playerPos.x - hidePos.x, playerPos.z - hidePos.z) < 1.85;
  }

  function clear() {
    active = false;
    group.visible = false;
  }

  return {
    get active() {
      return active;
    },
    get position() {
      return hidePos;
    },
    toggle,
    isPlayerInside,
    clear,
  };
}
