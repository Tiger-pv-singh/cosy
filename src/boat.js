import * as THREE from 'three';
import { getTerrainHeight, getWalkableHeight, WATER_LEVEL } from './world.js';

export function createBoat(scene, world) {
  let worldRef = world;
  const boatGroup = new THREE.Group();

  // Sleek 3.85m Cedar-Strip Expedition Canoe (proper 1:1 human scale)
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0x8f4e27, roughness: 0.56, metalness: 0.05 });
  const innerWoodMat = new THREE.MeshStandardMaterial({ color: 0xc28e5c, roughness: 0.72 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.65 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0xd1b88a, roughness: 0.85 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a64a, roughness: 0.35, metalness: 0.75 });

  // Tapered canoe hull using deformed cylinder (open-look streamlined profile)
  const hullGeo = new THREE.CylinderGeometry(0.46, 0.34, 3.65, 16, 10, false);
  hullGeo.rotateX(Math.PI * 0.5);
  const hp = hullGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i);
    const y = hp.getY(i);
    const z = hp.getZ(i);
    const zNorm = Math.min(1, Math.abs(z) / 1.825);
    const taper = Math.max(0.08, Math.cos(zNorm * Math.PI * 0.48));
    const rocker = zNorm * zNorm * 0.14;
    const flatTop = y > 0.12 ? 0.12 : y * 0.72;
    hp.setXYZ(i, x * taper * 1.02, flatTop + rocker, z);
  }
  hullGeo.computeVertexNormals();
  const hull = new THREE.Mesh(hullGeo, cedarMat);
  hull.position.set(0, 0.22, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  boatGroup.add(hull);

  // Dark inner floor & gunwale rails
  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 2.3), innerWoodMat);
  floor.position.set(0, 0.08, 0);
  floor.receiveShadow = true;
  boatGroup.add(floor);

  for (const sx of [-1, 1]) {
    const railPts = [
      new THREE.Vector3(0, 0.40, 1.82),
      new THREE.Vector3(sx * 0.34, 0.35, 1.0),
      new THREE.Vector3(sx * 0.45, 0.34, 0.0),
      new THREE.Vector3(sx * 0.34, 0.35, -1.0),
      new THREE.Vector3(0, 0.40, -1.82),
    ];
    const railGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 20, 0.032, 6, false);
    const rail = new THREE.Mesh(railGeo, walnutMat);
    rail.castShadow = true;
    boatGroup.add(rail);
  }

  // Thwarts & woven cane seat
  for (const tz of [-0.95, 0.65]) {
    const thwart = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.09), walnutMat);
    thwart.position.set(0, 0.32, tz);
    boatGroup.add(thwart);
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.38), seatMat);
  seat.position.set(0, 0.24, -0.35);
  seat.castShadow = true;
  boatGroup.add(seat);

  // Brass bow & stern deck caps
  for (const sz of [1.72, -1.72]) {
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 4), brassMat);
    cap.rotation.x = sz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    cap.rotation.z = Math.PI * 0.25;
    cap.scale.set(1.0, 1.0, 0.45);
    cap.position.set(0, 0.39, sz);
    boatGroup.add(cap);
  }

  // Bow Exploration Lantern (toggleable with L key)
  let lanternOn = false;
  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb84d,
    emissiveIntensity: 0.25,
  });
  const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.26, 6), walnutMat);
  lanternPost.position.set(0, 0.49, 1.56);
  const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), lanternBulbMat);
  lanternBulb.position.set(0, 0.63, 1.56);
  const bowSpot = new THREE.SpotLight(0xffe0a6, 0, 34, Math.PI / 4.2, 0.55, 1.4);
  bowSpot.position.set(0, 0.65, 1.6);
  const bowTarget = new THREE.Object3D();
  bowTarget.position.set(0, 0.0, 12.0);
  boatGroup.add(lanternPost, lanternBulb, bowSpot, bowTarget);
  bowSpot.target = bowTarget;

  // Animated Double-Bladed Expedition Paddle
  const paddleGroup = new THREE.Group();
  paddleGroup.position.set(0.52, 0.46, 0.05);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.95, 6), walnutMat);
  shaft.rotation.z = Math.PI * 0.5;
  paddleGroup.add(shaft);
  for (const sx of [-1.02, 1.02]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.13), cedarMat);
    blade.position.set(sx, 0, 0);
    paddleGroup.add(blade);
  }
  boatGroup.add(paddleGroup);

  // 3D Canoe Fishing Rod, Dynamic Line, Floating Bobber & Caught Fish Showcase (R key in Canoe)
  const rodGroup = new THREE.Group();
  rodGroup.position.set(0.28, 0.38, 0.18);
  rodGroup.rotation.set(0.55, 0.12, -0.08);
  const rodMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.022, 1.85, 6), walnutMat);
  rodMesh.position.set(0, 0.92, 0);
  const rodTipMarker = new THREE.Object3D();
  rodTipMarker.position.set(0, 1.85, 0);
  rodGroup.add(rodMesh, rodTipMarker);
  rodGroup.visible = false;
  boatGroup.add(rodGroup);

  const linePosArr = new Float32Array(18);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePosArr, 3));
  const fishLine = new THREE.Line(
    lineGeo,
    new THREE.LineBasicMaterial({ color: 0xeef5f7, transparent: true, opacity: 0.72 })
  );
  fishLine.frustumCulled = false;
  fishLine.visible = false;
  scene.add(fishLine);

  const bobber = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xe63b2e, emissive: 0xaa1f18, emissiveIntensity: 0.35 })
  );
  bobber.visible = false;
  scene.add(bobber);

  // Detailed 3D Caught Fish Model (pulled out of the water & held up in showcase!)
  const caughtFishGroup = new THREE.Group();
  const fishBodyMat = new THREE.MeshStandardMaterial({ color: 0x7baab8, roughness: 0.24, metalness: 0.55 });
  const fishFinMat = new THREE.MeshStandardMaterial({ color: 0xd9a77e, roughness: 0.5, side: THREE.DoubleSide });
  const fishStripeMat = new THREE.MeshStandardMaterial({ color: 0xe07b8f, roughness: 0.35 });
  const fishEyeMat = new THREE.MeshBasicMaterial({ color: 0x111518 });
  const fBodyGeo = new THREE.SphereGeometry(0.11, 14, 10);
  fBodyGeo.scale(0.55, 0.85, 2.55);
  const fBody = new THREE.Mesh(fBodyGeo, fishBodyMat);
  const fStripe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.032, 0.38), fishStripeMat);
  const fDorsal = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), fishFinMat);
  fDorsal.scale.set(0.25, 1.0, 1.5);
  fDorsal.position.set(0, 0.11, -0.02);
  fDorsal.rotation.x = -0.35;
  const fTailPivot = new THREE.Group();
  fTailPivot.position.set(0, 0, -0.26);
  const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.18, 4), fishFinMat);
  fTail.rotation.x = Math.PI * 0.5;
  fTail.scale.set(0.22, 1.0, 1.15);
  fTail.position.set(0, 0, -0.09);
  fTailPivot.add(fTail);
  for (const sx of [-1, 1]) {
    const fEye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), fishEyeMat);
    fEye.position.set(sx * 0.048, 0.028, 0.19);
    caughtFishGroup.add(fEye);
  }
  caughtFishGroup.add(fBody, fStripe, fDorsal, fTailPivot);
  caughtFishGroup.scale.setScalar(1.35);
  caughtFishGroup.visible = false;
  scene.add(caughtFishGroup);

  const tmpRodTipWorld = new THREE.Vector3();
  const tmpShowcaseWorld = new THREE.Vector3();
  const tmpFishPos = new THREE.Vector3();

  const FISH_SPECIES = [
    { name: 'Rainbow Trout', reward: 55, xp: 25, body: 0x7baab8, stripe: 0xe07b8f },
    { name: 'Brook Trout', reward: 70, xp: 30, body: 0x5c7c58, stripe: 0xd9a04c },
    { name: 'Golden Trout', reward: 95, xp: 40, body: 0xd8a846, stripe: 0xe6653c },
    { name: 'Silver Salmon', reward: 120, xp: 50, body: 0x9cb8c9, stripe: 0x628fa8 },
  ];
  let fishState = 'idle'; // 'idle' | 'waiting' | 'bite' | 'pulling' | 'showcase'
  let fishTimer = 0;
  let fishAnimT = 0;
  let bobberX = 0;
  let bobberZ = 0;

  function toggleFishing() {
    if (fishState === 'idle') {
      const fwdX = Math.sin(heading);
      const fwdZ = Math.cos(heading);
      bobberX = boatGroup.position.x + fwdX * 5.2;
      bobberZ = boatGroup.position.z + fwdZ * 5.2;
      bobber.position.set(bobberX, WATER_LEVEL + 0.02, bobberZ);
      bobber.visible = true;
      rodGroup.visible = true;
      fishLine.visible = true;
      caughtFishGroup.visible = false;
      fishState = 'waiting';
      fishTimer = 2.6 + Math.random() * 2.4;
      spawnSplash(bobberX, WATER_LEVEL, bobberZ, 5, 1.8);
      return { action: 'cast' };
    }
    if (fishState === 'bite') {
      const catchInfo = FISH_SPECIES[Math.floor(Math.random() * FISH_SPECIES.length)];
      fishBodyMat.color.setHex(catchInfo.body);
      fishStripeMat.color.setHex(catchInfo.stripe);
      spawnSplash(bobberX, WATER_LEVEL, bobberZ, 10, 2.8);
      bobber.visible = false;
      caughtFishGroup.visible = true;
      fishState = 'pulling';
      fishAnimT = 0;
      return { action: 'caught', fish: catchInfo };
    }
    fishState = 'idle';
    bobber.visible = false;
    rodGroup.visible = false;
    fishLine.visible = false;
    caughtFishGroup.visible = false;
    return { action: 'retract' };
  }

  scene.add(boatGroup);

  // Realistic Splash Droplets & Wake Rings Pool
  const splashPool = [];
  const splashGeo = new THREE.IcosahedronGeometry(0.085, 0);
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
  const wakeGeo = new THREE.RingGeometry(0.18, 0.30, 16);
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
    wakePool.push({ mesh: ring, mat: wm, life: 0, maxLife: 1.05 });
  }

  function spawnSplash(x, y, z, count = 4, speed = 2.2) {
    let spawned = 0;
    for (let i = 0; i < splashPool.length && spawned < count; i++) {
      const s = splashPool[i];
      if (s.life <= 0) {
        s.life = 0.32 + Math.random() * 0.28;
        s.maxLife = s.life;
        s.mesh.position.set(x + (Math.random() - 0.5) * 0.35, y + 0.06, z + (Math.random() - 0.5) * 0.35);
        s.mesh.scale.setScalar(0.65 + Math.random() * 0.75);
        s.mesh.visible = true;
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.35 + Math.random() * 0.8) * speed;
        s.vx = Math.cos(ang) * spd;
        s.vy = 1.2 + Math.random() * speed * 0.85;
        s.vz = Math.sin(ang) * spd;
        spawned++;
      }
    }
  }

  function spawnWake(x, z) {
    for (let i = 0; i < wakePool.length; i++) {
      const w = wakePool[i];
      if (w.life <= 0) {
        w.life = 0.9 + Math.random() * 0.35;
        w.maxLife = w.life;
        w.mesh.position.set(x, WATER_LEVEL + 0.03, z);
        w.mesh.scale.setScalar(0.75);
        w.mat.opacity = 0.48;
        w.mesh.visible = true;
        break;
      }
    }
  }

  function setLantern(on) {
    lanternOn = !!on;
    bowSpot.intensity = lanternOn ? 4.2 : 0;
    lanternBulbMat.emissiveIntensity = lanternOn ? 2.2 : 0.25;
  }

  function getDefaultSpawnForBiome(biomeId) {
    if (biomeId === 'darbat') return { x: 0, z: 2, heading: 0 };
    if (biomeId === 'dahariz') return { x: -10, z: 4, heading: 0 };
    if (biomeId === 'circuit') return { x: 14, z: -6, heading: 0 };
    return { x: 20.6, z: -21.3, heading: Math.PI * 0.5 };
  }

  let heading = Math.PI * 0.5;
  let forwardSpeed = 0;
  let wakeTimer = 0;
  let splashTimer = 0;
  let paddlePhase = 0;
  const boatState = { heading, speedKmh: 0, rawSpeed: 0, lanternOn: false };

  function teleportToBiome(biomeId) {
    const sp = getDefaultSpawnForBiome(biomeId);
    heading = sp.heading;
    forwardSpeed = 0;
    boatGroup.position.set(sp.x, WATER_LEVEL + 0.01, sp.z);
    boatGroup.rotation.set(0, heading, 0);
  }

  teleportToBiome(worldRef.biomeId);

  function isWaterNavigable(nx, nz) {
    if (getTerrainHeight(nx, nz) >= WATER_LEVEL - 0.14) return false;
    if (worldRef.biomeId === 'valley' && nx >= -19.2 && nx <= -8.8 && nz >= 2.5 && nz <= 29.5) {
      return false;
    }
    if (worldRef.wallBoxes) {
      for (let i = 0; i < worldRef.wallBoxes.length; i++) {
        const b = worldRef.wallBoxes[i];
        if (nx > b.minX - 0.95 && nx < b.maxX + 0.95 && nz > b.minZ - 0.95 && nz < b.maxZ + 0.95) return false;
      }
    }
    return true;
  }

  function findSafeExitSpot(px, pz) {
    let best = null;
    let bestD2 = 1e9;
    for (let r = 1.6; r <= 10.5; r += 1.4) {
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

  const PADDLE_REST_POS = new THREE.Vector3(0.36, 0.40, 0.05);

  function update(dt, elapsed, input) {
    const { throttle = 0, steer = 0, brake = false, sprint = false, isOccupied = false } = input || {};

    if (isOccupied) {
      const sprintMult = sprint ? 1.42 : 1.0;
      const accel = (throttle > 0 ? 10.5 : throttle < 0 ? -6.8 : 0) * sprintMult;
      if (brake) {
        forwardSpeed *= Math.max(0, 1 - dt * 5.2);
      } else {
        forwardSpeed += accel * dt;
      }
      forwardSpeed *= Math.exp(-1.45 * dt);
      forwardSpeed = THREE.MathUtils.clamp(forwardSpeed, -4.8, 10.8 * sprintMult);

      const steerFactor = Math.min(1, Math.abs(forwardSpeed) * 0.35 + 0.42);
      const steerDir = forwardSpeed >= -0.3 ? 1 : -1;
      heading += steer * steerDir * 2.1 * steerFactor * dt;

      const fwdX = Math.sin(heading);
      const fwdZ = Math.cos(heading);
      const nx = boatGroup.position.x + fwdX * forwardSpeed * dt;
      const nz = boatGroup.position.z + fwdZ * forwardSpeed * dt;

      const bowX = nx + fwdX * 1.35;
      const bowZ = nz + fwdZ * 1.35;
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

      // Animate double-bladed paddle strokes
      const activeStroke = Math.abs(throttle) > 0 || Math.abs(steer) > 0;
      if (activeStroke) {
        paddlePhase += dt * (sprint ? 7.5 : 5.0);
        paddleGroup.position.set(0.0, 0.56, 0.05);
        paddleGroup.rotation.set(
          Math.sin(paddlePhase) * 0.42,
          Math.cos(paddlePhase) * 0.38,
          Math.sin(paddlePhase) * 0.36
        );
      } else {
        paddleGroup.position.lerp(PADDLE_REST_POS, Math.min(1, dt * 6));
        paddleGroup.rotation.x = THREE.MathUtils.lerp(paddleGroup.rotation.x, 0, Math.min(1, dt * 6));
        paddleGroup.rotation.y = THREE.MathUtils.lerp(paddleGroup.rotation.y, Math.PI * 0.5, Math.min(1, dt * 6));
        paddleGroup.rotation.z = THREE.MathUtils.lerp(paddleGroup.rotation.z, 0.08, Math.min(1, dt * 6));
      }

      if (Math.abs(forwardSpeed) > 1.0) {
        wakeTimer -= dt;
        if (wakeTimer <= 0) {
          wakeTimer = THREE.MathUtils.clamp(0.28 - Math.abs(forwardSpeed) * 0.015, 0.08, 0.25);
          spawnWake(boatGroup.position.x - fwdX * 1.65, boatGroup.position.z - fwdZ * 1.65);
        }
        splashTimer -= dt;
        if (splashTimer <= 0) {
          splashTimer = 0.08;
          spawnSplash(
            boatGroup.position.x + fwdX * 1.65,
            WATER_LEVEL,
            boatGroup.position.z + fwdZ * 1.65,
            sprint ? 3 : 2,
            1.3 + Math.abs(forwardSpeed) * 0.18
          );
        }
      }
    } else {
      forwardSpeed *= Math.exp(-2.8 * dt);
      paddleGroup.position.set(0.36, 0.40, 0.05);
      paddleGroup.rotation.set(0, Math.PI * 0.5, 0.08);
    }

    const waveY = Math.sin(elapsed * 2.1) * 0.036 + Math.cos(elapsed * 1.45) * 0.018;
    boatGroup.position.y = WATER_LEVEL + 0.01 + waveY;
    const targetPitch = -Math.min(0.11, Math.max(-0.07, forwardSpeed * 0.009)) + Math.cos(elapsed * 1.9) * 0.02;
    const targetRoll = (isOccupied ? steer * Math.min(1, Math.abs(forwardSpeed) * 0.15) * 0.12 : 0) + Math.sin(elapsed * 1.6) * 0.024;
    boatGroup.rotation.order = 'YXZ';
    boatGroup.rotation.y = heading;
    boatGroup.rotation.x = THREE.MathUtils.lerp(boatGroup.rotation.x, targetPitch, Math.min(1, dt * 6));
    boatGroup.rotation.z = THREE.MathUtils.lerp(boatGroup.rotation.z, targetRoll, Math.min(1, dt * 6));

    for (let i = 0; i < splashPool.length; i++) {
      const s = splashPool[i];
      if (s.life > 0) {
        s.life -= dt;
        s.vy -= 9.8 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        const t = Math.max(0, s.life / s.maxLife);
        s.mesh.scale.setScalar(t * 1.05);
        if (s.life <= 0 || s.mesh.position.y < WATER_LEVEL - 0.1) {
          s.life = 0;
          s.mesh.visible = false;
        }
      }
    }

    for (let i = 0; i < wakePool.length; i++) {
      const w = wakePool[i];
      if (w.life > 0) {
        w.life -= dt;
        const p = 1 - Math.max(0, w.life / w.maxLife);
        w.mesh.scale.setScalar(0.8 + p * 3.4);
        w.mat.opacity = (1 - p) * 0.42;
        if (w.life <= 0) {
          w.life = 0;
          w.mesh.visible = false;
        }
      }
    }

    if (fishState !== 'idle') {
      fishTimer -= dt;
      rodTipMarker.getWorldPosition(tmpRodTipWorld);
      let lineEndX = bobber.position.x;
      let lineEndY = bobber.position.y;
      let lineEndZ = bobber.position.z;

      if (fishState === 'waiting') {
        rodGroup.rotation.x = THREE.MathUtils.lerp(rodGroup.rotation.x, 0.55, Math.min(1, dt * 6));
        bobber.position.y = WATER_LEVEL + 0.02 + Math.sin(elapsed * 3.2) * 0.03;
        if (fishTimer <= 0) {
          fishState = 'bite';
          fishTimer = 3.2;
          spawnSplash(bobberX, WATER_LEVEL, bobberZ, 6, 2.2);
          boatState.justBit = true;
        } else {
          boatState.justBit = false;
        }
      } else if (fishState === 'bite') {
        rodGroup.rotation.x = THREE.MathUtils.lerp(rodGroup.rotation.x, 0.92 + Math.sin(elapsed * 22.0) * 0.09, Math.min(1, dt * 10));
        bobber.position.y = WATER_LEVEL - 0.08 + Math.sin(elapsed * 18.0) * 0.08;
        boatState.justBit = false;
        if (fishTimer <= 0) {
          fishState = 'idle';
          bobber.visible = false;
          rodGroup.visible = false;
          fishLine.visible = false;
        }
      } else if (fishState === 'pulling') {
        boatState.justBit = false;
        fishAnimT += dt / 0.72;
        const u = Math.min(1, fishAnimT);
        rodGroup.rotation.x = THREE.MathUtils.lerp(0.88, 0.25, u);
        tmpShowcaseWorld.set(0, 1.05, 1.35);
        boatGroup.localToWorld(tmpShowcaseWorld);
        tmpFishPos.set(
          THREE.MathUtils.lerp(bobberX, tmpShowcaseWorld.x, u),
          THREE.MathUtils.lerp(WATER_LEVEL, tmpShowcaseWorld.y, u) + Math.sin(u * Math.PI) * 1.4,
          THREE.MathUtils.lerp(bobberZ, tmpShowcaseWorld.z, u)
        );
        caughtFishGroup.position.copy(tmpFishPos);
        caughtFishGroup.rotation.set(-Math.cos(u * Math.PI) * 0.65, heading + Math.PI * 0.5, 0);
        fTailPivot.rotation.y = Math.sin(elapsed * 32.0) * 0.55;
        lineEndX = tmpFishPos.x; lineEndY = tmpFishPos.y; lineEndZ = tmpFishPos.z;
        if (u < 0.7 && Math.random() < dt * 12) spawnSplash(tmpFishPos.x, Math.max(WATER_LEVEL, tmpFishPos.y - 0.15), tmpFishPos.z, 1, 1.1);
        if (u >= 1) {
          fishState = 'showcase';
          fishAnimT = 0;
        }
      } else if (fishState === 'showcase') {
        boatState.justBit = false;
        fishAnimT += dt;
        rodGroup.rotation.x = THREE.MathUtils.lerp(rodGroup.rotation.x, 0.28, Math.min(1, dt * 6));
        tmpShowcaseWorld.set(0, 1.05 + Math.sin(elapsed * 3.0) * 0.04, 1.35);
        boatGroup.localToWorld(tmpShowcaseWorld);
        caughtFishGroup.position.copy(tmpShowcaseWorld);
        caughtFishGroup.rotation.set(0.12, heading + Math.PI * 0.5 + Math.sin(elapsed * 2.2) * 0.45, Math.sin(elapsed * 9.0) * 0.08);
        fTailPivot.rotation.y = Math.sin(elapsed * 24.0) * 0.42;
        lineEndX = tmpShowcaseWorld.x; lineEndY = tmpShowcaseWorld.y; lineEndZ = tmpShowcaseWorld.z;
        if (fishAnimT >= 2.8) {
          fishState = 'idle';
          caughtFishGroup.visible = false;
          rodGroup.visible = false;
          fishLine.visible = false;
        }
      }

      // Update curved 3D fishing line (6 points with subtle gravity sag)
      if (fishLine.visible) {
        const sag = fishState === 'waiting' ? 0.35 : 0.06;
        for (let k = 0; k < 6; k++) {
          const s = k / 5;
          linePosArr[k * 3] = THREE.MathUtils.lerp(tmpRodTipWorld.x, lineEndX, s);
          linePosArr[k * 3 + 1] = THREE.MathUtils.lerp(tmpRodTipWorld.y, lineEndY, s) - Math.sin(s * Math.PI) * sag;
          linePosArr[k * 3 + 2] = THREE.MathUtils.lerp(tmpRodTipWorld.z, lineEndZ, s);
        }
        lineGeo.attributes.position.needsUpdate = true;
      }
    } else {
      boatState.justBit = false;
    }

    boatState.heading = heading;
    boatState.rawSpeed = forwardSpeed;
    boatState.speedKmh = Math.round(Math.abs(forwardSpeed) * 3.6);
    boatState.lanternOn = lanternOn;
    boatState.fishState = fishState;
    return boatState;
  }

  return {
    boatGroup,
    get lanternOn() {
      return lanternOn;
    },
    setLantern,
    toggleFishing,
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
