import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getTerrainHeight, getWalkableHeight, WATER_LEVEL } from './world.js';

const boatLoader = new GLTFLoader();

export function createBoat(scene, world) {
  let worldRef = world;
  const boatGroup = new THREE.Group();
  const hullPivot = new THREE.Group();
  boatGroup.add(hullPivot);

  // Field Skiff Hull & Trim
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x2d5a4c, roughness: 0.48, metalness: 0.12 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x8f623d, roughness: 0.72 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xc2aa82, roughness: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.42, metalness: 0.65 });

  // Main hull body
  const hullBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 3.6), hullMat);
  hullBase.position.set(0, 0.22, 0);
  hullBase.castShadow = true;
  hullBase.receiveShadow = true;
  boatGroup.add(hullBase);

  // Tapered bow
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.45, 4), hullMat);
  bow.rotation.x = Math.PI * 0.5;
  bow.rotation.z = Math.PI * 0.25;
  bow.scale.set(1.32, 1.0, 0.55);
  bow.position.set(0, 0.26, 2.45);
  bow.castShadow = true;
  boatGroup.add(bow);

  // Inner deck & gunwales
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 3.35), deckMat);
  deck.position.set(0, 0.12, 0.05);
  deck.receiveShadow = true;
  boatGroup.add(deck);

  for (const sx of [-0.84, 0.84]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.65), trimMat);
    rail.position.set(sx, 0.52, 0);
    rail.castShadow = true;
    boatGroup.add(rail);
  }
  for (const bz of [-0.65, 0.85]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.1, 0.48), trimMat);
    bench.position.set(0, 0.34, bz);
    bench.castShadow = true;
    boatGroup.add(bench);
  }

  // Outboard Motor & Spinning Prop
  const motorHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.52), metalMat);
  motorHead.position.set(0, 0.68, -1.92);
  motorHead.castShadow = true;
  boatGroup.add(motorHead);

  const motorShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.72, 8), metalMat);
  motorShaft.position.set(0, 0.22, -1.98);
  boatGroup.add(motorShaft);

  const propGroup = new THREE.Group();
  propGroup.position.set(0, -0.1, -2.06);
  const propBlade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.03), metalMat);
  const propBlade2 = propBlade.clone();
  propBlade2.rotation.z = Math.PI * 0.5;
  propGroup.add(propBlade, propBlade2);
  boatGroup.add(propGroup);

  // Bow nav light
  const bowLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffe6a3, emissive: 0xffc65c, emissiveIntensity: 1.5 })
  );
  bowLight.position.set(0, 0.56, 2.75);
  hullPivot.add(bowLight);

  // Move procedural fallback parts into hullPivot
  for (const ch of [hullBase, bow, deck, motorHead, motorShaft, bowLight]) {
    hullPivot.add(ch);
  }
  const childrenToMove = [];
  for (const c of boatGroup.children) {
    if (c !== hullPivot && c !== propGroup) childrenToMove.push(c);
  }
  for (const c of childrenToMove) hullPivot.add(c);

  // Load Polyfork Motor Cruiser GLB for high-quality boat visuals
  boatLoader.load(
    './models/boat.glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const targetLen = 5.4;
      const scale = size.z > 0.1 ? targetLen / size.z : 0.6;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -box.min.y * scale - 0.18, -center.z * scale);
      model.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      while (hullPivot.children.length > 0) {
        const old = hullPivot.children[0];
        hullPivot.remove(old);
        old.geometry?.dispose?.();
      }
      hullPivot.add(model);
      propGroup.position.set(0, -0.08, -2.55);
    },
    undefined,
    () => {}
  );

  scene.add(boatGroup);

  // Realistic Splash Droplets & Wake Rings Pool
  const splashPool = [];
  const splashGeo = new THREE.IcosahedronGeometry(0.11, 0);
  const splashMat = new THREE.MeshStandardMaterial({
    color: 0xe6f7fc,
    roughness: 0.25,
    transparent: true,
    opacity: 0.85,
  });
  for (let i = 0; i < 42; i++) {
    const m = new THREE.Mesh(splashGeo, splashMat);
    m.visible = false;
    scene.add(m);
    splashPool.push({ mesh: m, life: 0, maxLife: 0.55, vx: 0, vy: 0, vz: 0 });
  }

  const wakePool = [];
  const wakeGeo = new THREE.RingGeometry(0.28, 0.44, 18);
  wakeGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const wm = new THREE.MeshBasicMaterial({
      color: 0xeaf8fc,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(wakeGeo, wm);
    ring.visible = false;
    scene.add(ring);
    wakePool.push({ mesh: ring, mat: wm, life: 0, maxLife: 1.1 });
  }

  function spawnSplash(x, y, z, count = 4, speed = 2.6) {
    let spawned = 0;
    for (let i = 0; i < splashPool.length && spawned < count; i++) {
      const s = splashPool[i];
      if (s.life <= 0) {
        s.life = 0.35 + Math.random() * 0.3;
        s.maxLife = s.life;
        s.mesh.position.set(x + (Math.random() - 0.5) * 0.5, y + 0.08, z + (Math.random() - 0.5) * 0.5);
        s.mesh.scale.setScalar(0.65 + Math.random() * 0.8);
        s.mesh.visible = true;
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.4 + Math.random() * 0.85) * speed;
        s.vx = Math.cos(ang) * spd;
        s.vy = 1.4 + Math.random() * speed * 0.9;
        s.vz = Math.sin(ang) * spd;
        spawned++;
      }
    }
  }

  function spawnWake(x, z) {
    for (let i = 0; i < wakePool.length; i++) {
      const w = wakePool[i];
      if (w.life <= 0) {
        w.life = 0.95 + Math.random() * 0.35;
        w.maxLife = w.life;
        w.mesh.position.set(x, WATER_LEVEL + 0.035, z);
        w.mesh.scale.setScalar(0.75);
        w.mat.opacity = 0.52;
        w.mesh.visible = true;
        break;
      }
    }
  }

  function getDefaultSpawnForBiome(biomeId) {
    if (biomeId === 'darbat') return { x: 0, z: 2, heading: 0 };
    if (biomeId === 'dahariz') return { x: -10, z: 4, heading: 0 };
    if (biomeId === 'circuit') return { x: 14, z: -6, heading: 0 };
    return { x: 21.8, z: -21.3, heading: Math.PI * 0.5 };
  }

  let heading = Math.PI * 0.5;
  let forwardSpeed = 0;
  let wakeTimer = 0;
  let splashTimer = 0;
  let bobPhase = 0;
  const boatState = { heading, speedKmh: 0, rawSpeed: 0 };

  function teleportToBiome(biomeId) {
    const sp = getDefaultSpawnForBiome(biomeId);
    heading = sp.heading;
    forwardSpeed = 0;
    boatGroup.position.set(sp.x, WATER_LEVEL + 0.02, sp.z);
    boatGroup.rotation.set(0, heading, 0);
  }

  teleportToBiome(worldRef.biomeId);

  function isWaterNavigable(nx, nz) {
    if (getTerrainHeight(nx, nz) >= WATER_LEVEL - 0.14) return false;
    // Prevent boat from clipping through the wooden creek bridge
    if (worldRef.biomeId === 'valley' && nx >= -19.2 && nx <= -8.8 && nz >= 2.5 && nz <= 29.5) {
      return false;
    }
    if (worldRef.wallBoxes) {
      for (let i = 0; i < worldRef.wallBoxes.length; i++) {
        const b = worldRef.wallBoxes[i];
        if (nx > b.minX - 1.2 && nx < b.maxX + 1.2 && nz > b.minZ - 1.2 && nz < b.maxZ + 1.2) return false;
      }
    }
    return true;
  }

  function findSafeExitSpot(px, pz) {
    // Prefer nearby dry land or dock within 10m
    let best = null;
    let bestD2 = 1e9;
    for (let r = 2.0; r <= 10.5; r += 1.5) {
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const tx = px + Math.cos(ang) * r;
        const tz = pz + Math.sin(ang) * r;
        const wh = getWalkableHeight(tx, tz);
        if (wh >= WATER_LEVEL - 0.1) {
          const d2 = (tx - px) * (tx - px) + (tz - pz) * (tz - pz);
          if (d2 < bestD2) {
            bestD2 = d2;
            best = { x: tx, y: wh + 1.7, z: tz };
          }
        }
      }
      if (best) return best;
    }
    return { x: px, y: Math.max(getWalkableHeight(px, pz), WATER_LEVEL) + 1.7, z: pz };
  }

  function update(dt, elapsed, input) {
    bobPhase = elapsed;
    const { throttle = 0, steer = 0, brake = false, isOccupied = false } = input || {};

    if (isOccupied) {
      const accel = throttle > 0 ? 11.5 : throttle < 0 ? -7.5 : 0;
      if (brake) {
        forwardSpeed *= Math.max(0, 1 - dt * 5.2);
      } else {
        forwardSpeed += accel * dt;
      }
      forwardSpeed *= Math.exp(-1.35 * dt);
      forwardSpeed = THREE.MathUtils.clamp(forwardSpeed, -5.5, 13.0);

      const steerFactor = Math.min(1, Math.abs(forwardSpeed) * 0.35 + 0.35);
      const steerDir = forwardSpeed >= -0.3 ? 1 : -1;
      heading += steer * steerDir * 1.85 * steerFactor * dt;

      const fwdX = Math.sin(heading);
      const fwdZ = Math.cos(heading);
      const nx = boatGroup.position.x + fwdX * forwardSpeed * dt;
      const nz = boatGroup.position.z + fwdZ * forwardSpeed * dt;

      // Test bow and stern points so boat glides along banks instead of beaching
      const bowX = nx + fwdX * 1.5;
      const bowZ = nz + fwdZ * 1.5;
      if (isWaterNavigable(nx, nz) && isWaterNavigable(bowX, bowZ)) {
        boatGroup.position.x = nx;
        boatGroup.position.z = nz;
      } else if (isWaterNavigable(nx, boatGroup.position.z)) {
        boatGroup.position.x = nx;
        forwardSpeed *= 0.6;
      } else if (isWaterNavigable(boatGroup.position.x, nz)) {
        boatGroup.position.z = nz;
        forwardSpeed *= 0.6;
      } else {
        forwardSpeed *= -0.25;
      }

      propGroup.rotation.z += dt * (4 + Math.abs(forwardSpeed) * 3.8);
      if (Math.abs(forwardSpeed) > 1.2) {
        wakeTimer -= dt;
        if (wakeTimer <= 0) {
          wakeTimer = THREE.MathUtils.clamp(0.28 - Math.abs(forwardSpeed) * 0.014, 0.08, 0.25);
          spawnWake(boatGroup.position.x - fwdX * 2.1, boatGroup.position.z - fwdZ * 2.1);
        }
        splashTimer -= dt;
        if (splashTimer <= 0) {
          splashTimer = 0.07;
          spawnSplash(
            boatGroup.position.x + fwdX * 2.2,
            WATER_LEVEL,
            boatGroup.position.z + fwdZ * 2.2,
            Math.abs(forwardSpeed) > 6 ? 3 : 1,
            1.4 + Math.abs(forwardSpeed) * 0.2
          );
          spawnSplash(
            boatGroup.position.x - fwdX * 2.1,
            WATER_LEVEL,
            boatGroup.position.z - fwdZ * 2.1,
            2,
            1.8 + Math.abs(forwardSpeed) * 0.18
          );
        }
      }
    } else {
      forwardSpeed *= Math.exp(-2.8 * dt);
    }

    // Wave bobbing, planing pitch, and turn roll
    const waveY = Math.sin(bobPhase * 2.1) * 0.042 + Math.cos(bobPhase * 1.45) * 0.022;
    boatGroup.position.y = WATER_LEVEL + 0.02 + waveY;
    const targetPitch = -Math.min(0.14, Math.max(-0.08, forwardSpeed * 0.011)) + Math.cos(bobPhase * 1.9) * 0.022;
    const targetRoll = (isOccupied ? steer * Math.min(1, Math.abs(forwardSpeed) * 0.15) * 0.14 : 0) + Math.sin(bobPhase * 1.6) * 0.028;
    boatGroup.rotation.order = 'YXZ';
    boatGroup.rotation.y = heading;
    boatGroup.rotation.x = THREE.MathUtils.lerp(boatGroup.rotation.x, targetPitch, Math.min(1, dt * 6));
    boatGroup.rotation.z = THREE.MathUtils.lerp(boatGroup.rotation.z, targetRoll, Math.min(1, dt * 6));

    // Update splash droplets
    for (let i = 0; i < splashPool.length; i++) {
      const s = splashPool[i];
      if (s.life > 0) {
        s.life -= dt;
        s.vy -= 9.8 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        const t = Math.max(0, s.life / s.maxLife);
        s.mesh.scale.setScalar(t * 1.15);
        if (s.life <= 0 || s.mesh.position.y < WATER_LEVEL - 0.1) {
          s.life = 0;
          s.mesh.visible = false;
        }
      }
    }

    // Update expanding wake rings
    for (let i = 0; i < wakePool.length; i++) {
      const w = wakePool[i];
      if (w.life > 0) {
        w.life -= dt;
        const p = 1 - Math.max(0, w.life / w.maxLife);
        w.mesh.scale.setScalar(0.8 + p * 3.8);
        w.mat.opacity = (1 - p) * 0.45;
        if (w.life <= 0) {
          w.life = 0;
          w.mesh.visible = false;
        }
      }
    }

    boatState.heading = heading;
    boatState.rawSpeed = forwardSpeed;
    boatState.speedKmh = Math.round(Math.abs(forwardSpeed) * 3.6);
    return boatState;
  }

  return {
    boatGroup,
    setWorld(nextWorld) {
      worldRef = nextWorld;
      teleportToBiome(nextWorld.biomeId);
    },
    teleportToBiome,
    findSafeExitSpot,
    spawnSplash,
    update,
  };
}
