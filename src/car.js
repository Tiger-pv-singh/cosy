import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getSurfaceType, getWalkableHeight, WATER_LEVEL, WORLD_RADIUS } from './world.js';

const gltfLoader = new GLTFLoader();

export function createCar(scene, world) {
  let worldRef = world;
  const carGroup = new THREE.Group();
  const chassisGroup = new THREE.Group();
  carGroup.add(chassisGroup);
  const suvBodyGroup = new THREE.Group();
  const buggyBodyGroup = new THREE.Group();
  const vanBodyGroup = new THREE.Group();
  chassisGroup.add(suvBodyGroup, buggyBodyGroup, vanBodyGroup);
  let activeVehicleId = 'ranger';

  const sageMat = new THREE.MeshStandardMaterial({ color: 0x3f5e45, roughness: 0.28, metalness: 0.35 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xede3cf, roughness: 0.42, metalness: 0.1 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.12 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dfe6, roughness: 0.18, metalness: 0.9 });
  const springMat = new THREE.MeshStandardMaterial({ color: 0xd97228, roughness: 0.35, metalness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x8cc2d9,
    roughness: 0.08,
    metalness: 0.32,
    transparent: true,
    opacity: 0.65,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff6cf,
    emissive: 0xffe49e,
    emissiveIntensity: 1.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xb82525,
    emissive: 0x991111,
    emissiveIntensity: 0.6,
  });

  // Soft Ground Contact Shadow beneath Chassis
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 64;
  shadowCanvas.height = 64;
  const sctx = shadowCanvas.getContext('2d');
  const grad = sctx.createRadialGradient(32, 32, 8, 32, 32, 30);
  grad.addColorStop(0, 'rgba(10, 12, 10, 0.52)');
  grad.addColorStop(1, 'rgba(10, 12, 10, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 64, 64);
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 4.7),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.04;
  carGroup.add(contactShadow);

  // Sculpted Lower Chassis & Hood (Ranger 4x4)
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.68, 4.18), sageMat);
  lowerBody.position.y = 0.84;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  suvBodyGroup.add(lowerBody);

  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.02, 1.45, 14), sageMat);
  hood.rotation.x = Math.PI / 2;
  hood.scale.set(1.04, 1.0, 0.28);
  hood.position.set(0, 1.14, 1.25);
  hood.castShadow = true;
  suvBodyGroup.add(hood);

  // Wheel Fenders
  for (const fx of [-1.02, 1.02]) {
    for (const fz of [1.32, -1.32]) {
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.2, 16, 1, false, 0, Math.PI), darkMat);
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = Math.PI / 2;
      arch.position.set(fx * 0.96, 0.62, fz);
      suvBodyGroup.add(arch);
    }
  }

  // Front Bumper & Grille
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.24, 0.28), darkMat);
  bumper.position.set(0, 0.54, 2.12);
  suvBodyGroup.add(bumper);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.08), chromeMat);
  grille.position.set(0, 0.9, 2.1);
  suvBodyGroup.add(grille);

  // Cabin Top & Windows
  const cabinTop = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.68, 2.38), creamMat);
  cabinTop.position.set(0, 1.52, -0.36);
  cabinTop.castShadow = true;
  suvBodyGroup.add(cabinTop);

  for (const mx of [-1.06, 1.06]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), darkMat);
    mirror.position.set(mx, 1.34, 0.66);
    suvBodyGroup.add(mirror);
  }

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.54, 0.12), glassMat);
  windshield.position.set(0, 1.5, 0.84);
  windshield.rotation.x = -0.22;
  suvBodyGroup.add(windshield);

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.44, 1.88), glassMat);
  sideWin.position.set(0, 1.52, -0.36);
  suvBodyGroup.add(sideWin);

  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.07, 1.84), darkMat);
  rack.position.set(0, 1.9, -0.36);
  suvBodyGroup.add(rack);

  // Ranger 4x4 Extra Details: Bull-bar, winch, roof light-bar, door handles, side steps, wipers, tow hitch
  const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.34, 0.1), chromeMat);
  bullBar.position.set(0, 0.84, 2.26);
  suvBodyGroup.add(bullBar);
  for (const bx of [-0.68, 0.68]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 8), darkMat);
    post.position.set(bx, 0.72, 2.22);
    suvBodyGroup.add(post);
    const fogLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10), headlightMat);
    fogLamp.rotation.x = Math.PI / 2;
    fogLamp.position.set(bx * 0.75, 0.92, 2.28);
    suvBodyGroup.add(fogLamp);
  }
  const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 10), darkMat);
  winch.rotation.z = Math.PI / 2;
  winch.position.set(0, 0.62, 2.25);
  suvBodyGroup.add(winch);

  const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.09, 0.12), headlightMat);
  ledBar.position.set(0, 1.92, 0.62);
  suvBodyGroup.add(ledBar);

  for (const sx of [-1.05, 1.05]) {
    const stepRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 1.85), chromeMat);
    stepRail.position.set(sx, 0.44, -0.05);
    suvBodyGroup.add(stepRail);
    for (const hz of [0.25, -0.7]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.18), chromeMat);
      handle.position.set(sx * 0.99, 1.04, hz);
      suvBodyGroup.add(handle);
    }
  }
  const hitch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.24), darkMat);
  hitch.position.set(0, 0.48, -2.18);
  suvBodyGroup.add(hitch);
  for (const wx of [-0.36, 0.34]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.025), darkMat);
    wiper.position.set(wx, 1.28, 0.92);
    wiper.rotation.z = 0.18;
    suvBodyGroup.add(wiper);
  }
  const suvMudFlapMat = darkMat;
  for (const fx of [-0.88, 0.88]) {
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.04), suvMudFlapMat);
    flap.position.set(fx, 0.36, -1.78);
    suvBodyGroup.add(flap);
  }

  // Vehicle 2: Desert Dune Buggy (open roll-cage frame, fast & nimble on sandbars)
  const buggyMat = new THREE.MeshStandardMaterial({ color: 0xd98a2b, roughness: 0.34, metalness: 0.32 });
  const buggyFloor = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.28, 3.55), darkMat);
  buggyFloor.position.set(0, 0.68, 0);
  buggyFloor.castShadow = true;
  buggyBodyGroup.add(buggyFloor);
  const buggyNose = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.38, 1.35), buggyMat);
  buggyNose.position.set(0, 0.94, 1.08);
  buggyNose.rotation.x = 0.14;
  buggyBodyGroup.add(buggyNose);
  const buggyRear = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.46, 0.95), buggyMat);
  buggyRear.position.set(0, 1.02, -1.25);
  buggyBodyGroup.add(buggyRear);
  for (const rx of [-0.72, 0.72]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 8), darkMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(rx, 1.86, -0.32);
    buggyBodyGroup.add(rail);
    for (const [rz, tilt] of [[0.72, -0.25], [-1.35, 0.2]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 8), darkMat);
      post.position.set(rx, 1.32, rz);
      post.rotation.x = tilt;
      buggyBodyGroup.add(post);
    }
  }
  // Dune Buggy Extra Details: Bucket seats, steering wheel, skid bumper, rally light-bar, dual exhausts
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x26282e, roughness: 0.82 });
  for (const sx of [-0.38, 0.38]) {
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.5), seatMat);
    seatBase.position.set(sx, 0.88, -0.2);
    buggyBodyGroup.add(seatBase);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.12), seatMat);
    seatBack.position.set(sx, 1.18, -0.44);
    seatBack.rotation.x = -0.18;
    buggyBodyGroup.add(seatBack);
  }
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 14), chromeMat);
  steerWheel.position.set(-0.38, 1.24, 0.42);
  steerWheel.rotation.x = -0.45;
  buggyBodyGroup.add(steerWheel);
  const buggySkid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 0.24), chromeMat);
  buggySkid.position.set(0, 0.72, 1.82);
  buggySkid.rotation.x = -0.35;
  buggyBodyGroup.add(buggySkid);
  const buggyLed = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.1, 0.1), headlightMat);
  buggyLed.position.set(0, 1.92, 0.74);
  buggyBodyGroup.add(buggyLed);
  for (const ex of [-0.42, 0.42]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.52, 8), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.82, -1.86);
    buggyBodyGroup.add(pipe);
  }
  buggyBodyGroup.visible = false;

  // Vehicle 3: Field Camper Van (expedition van with awning & wide cabin windows)
  const vanMat = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.42, metalness: 0.1 });
  const vanStripeMat = new THREE.MeshStandardMaterial({ color: 0x3b6e6c, roughness: 0.45 });
  const vanBody = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.38, 4.4), vanMat);
  vanBody.position.set(0, 1.24, -0.08);
  vanBody.castShadow = true;
  vanBody.receiveShadow = true;
  vanBodyGroup.add(vanBody);
  const vanStripe = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.26, 4.42), vanStripeMat);
  vanStripe.position.set(0, 0.92, -0.08);
  vanBodyGroup.add(vanStripe);
  const vanWindshield = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.56, 0.12), glassMat);
  vanWindshield.position.set(0, 1.48, 2.1);
  vanBodyGroup.add(vanWindshield);
  const vanSideWin = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.46, 2.85), glassMat);
  vanSideWin.position.set(0, 1.5, -0.15);
  vanBodyGroup.add(vanSideWin);
  const vanAwning = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 2.8), new THREE.MeshStandardMaterial({ color: 0xc97b38, roughness: 0.7 }));
  vanAwning.position.set(1.08, 1.92, -0.25);
  vanBodyGroup.add(vanAwning);

  // Field Camper Van Extra Details: Chrome bumpers, mirrors, roof solar panel, skylight vent, rear ladder
  for (const bz of [2.16, -2.32]) {
    const vBumper = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.22, 0.18), chromeMat);
    vBumper.position.set(0, 0.56, bz);
    vanBodyGroup.add(vBumper);
  }
  for (const mx of [-1.14, 1.14]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.1), darkMat);
    mirror.position.set(mx, 1.42, 1.72);
    vanBodyGroup.add(mirror);
  }
  const solarPanel = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.06, 1.6), new THREE.MeshStandardMaterial({ color: 0x1e334a, roughness: 0.22, metalness: 0.65 }));
  solarPanel.position.set(-0.22, 1.98, 0.85);
  vanBodyGroup.add(solarPanel);
  const skylight = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), creamMat);
  skylight.position.set(0, 1.98, -1.25);
  vanBodyGroup.add(skylight);
  for (const lx of [-0.62, -0.28]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.42, 6), chromeMat);
    rail.position.set(lx, 1.24, -2.32);
    vanBodyGroup.add(rail);
  }
  for (let r = 0; r < 5; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 6), chromeMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(-0.45, 0.68 + r * 0.28, -2.32);
    vanBodyGroup.add(rung);
  }
  vanBodyGroup.visible = false;

  // Roof Drone Helipad (with painted orange/white landing circle & H)
  const padBase = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 1.02), darkMat);
  padBase.position.set(0, 1.955, -0.36);
  chassisGroup.add(padBase);

  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.38, 24),
    new THREE.MeshBasicMaterial({ color: 0xe67e22, side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(0, 1.978, -0.36);
  chassisGroup.add(padRing);

  const hMat = new THREE.MeshBasicMaterial({ color: 0xf4f1ea, side: THREE.DoubleSide });
  for (const hx of [-0.11, 0.11]) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.3), hMat);
    bar.rotation.x = -Math.PI / 2;
    bar.position.set(hx, 1.979, -0.36);
    chassisGroup.add(bar);
  }
  const hCross = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.055), hMat);
  hCross.rotation.x = -Math.PI / 2;
  hCross.position.set(0, 1.979, -0.36);
  chassisGroup.add(hCross);

  const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 20), darkMat);
  spare.rotation.x = Math.PI / 2;
  spare.position.set(0, 1.0, -2.18);
  chassisGroup.add(spare);

  const spareHub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 16), chromeMat);
  spareHub.rotation.x = Math.PI / 2;
  spareHub.position.set(0, 1.0, -2.18);
  chassisGroup.add(spareHub);

  // Headlights & Taillights
  const spotLights = [];
  const hlMeshes = [];
  const tlMeshes = [];
  for (const sx of [-0.74, 0.74]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(sx, 0.9, 2.06);
    hl.userData.side = Math.sign(sx);
    chassisGroup.add(hl);
    hlMeshes.push(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.08), taillightMat);
    tl.position.set(sx, 0.92, -2.08);
    tl.userData.side = Math.sign(sx);
    chassisGroup.add(tl);
    tlMeshes.push(tl);

    const spot = new THREE.SpotLight(0xfff0c2, 3.6, 48, Math.PI / 5, 0.45, 1.2);
    spot.position.set(sx, 0.96, 2.1);
    spot.target.position.set(sx, 0.2, 16);
    chassisGroup.add(spot);
    chassisGroup.add(spot.target);
    spotLights.push(spot);
  }

  // 4-Corner Independent Suspension: Unsteered Carrier (vertical travel + coilover strut) -> Steer Pivot -> Tire
  const wheelGeo = new THREE.CylinderGeometry(0.43, 0.43, 0.34, 24);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 18);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelCoords = [
    { x: -1.04, z: 1.32, front: true },
    { x: 1.04, z: 1.32, front: true },
    { x: -1.04, z: -1.32, front: false },
    { x: 1.04, z: -1.32, front: false },
  ];

  const wheelNodes = [];
  for (const wc of wheelCoords) {
    const carrier = new THREE.Group();
    carrier.position.set(wc.x, 0.43, wc.z);

    // Strut stays attached to unsteered carrier inside the fender!
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.48, 8), springMat);
    strut.position.set(wc.x > 0 ? -0.22 : 0.22, 0.24, 0);
    carrier.add(strut);

    const steerPivot = new THREE.Group();
    carrier.add(steerPivot);

    const wheelMesh = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, darkMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    wheelMesh.add(tire, rim);
    steerPivot.add(wheelMesh);

    carGroup.add(carrier);
    wheelNodes.push({
      carrier,
      steerPivot,
      mesh: wheelMesh,
      strut,
      localX: wc.x,
      localZ: wc.z,
      front: wc.front,
      offsetY: 0,
    });
  }

  // Tire Dust Puff Pool
  const dustPool = [];
  const dustMat = new THREE.MeshBasicMaterial({ color: 0xc2ab88, transparent: true, opacity: 0.45 });
  const dustGeo = new THREE.SphereGeometry(0.22, 7, 6);
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(dustGeo, dustMat);
    m.visible = false;
    scene.add(m);
    dustPool.push({ mesh: m, life: 0, vx: 0, vy: 0, vz: 0 });
  }
  let dustTimer = 0;

  const startX = -32;
  const startZ = 46;
  carGroup.position.set(startX, getWalkableHeight(startX, startZ), startZ);
  let heading = Math.PI * 0.5;
  carGroup.rotation.y = heading;
  scene.add(carGroup);

  let vx = 0;
  let vz = 0;
  let steerAngle = 0;
  let heave = 0;
  let heaveVel = 0;
  let suspPitch = 0;
  let suspPitchVel = 0;
  let suspRoll = 0;
  let suspRollVel = 0;
  let prevForwardSpeed = 0;
  let headlightsOn = true;

  const wheelHeights = new Float32Array(4);
  const carState = {
    pos: carGroup.position,
    heading: 0,
    speedKmh: 0,
    rawSpeed: 0,
    rpm: 0.12,
    headlightsOn: true,
  };

  function setHeadlights(on) {
    headlightsOn = on;
    headlightMat.emissiveIntensity = on ? 1.3 : 0.05;
    for (const sp of spotLights) {
      sp.visible = on;
      sp.intensity = on ? 3.6 : 0;
    }
  }

  const tmpCarCols = [];

  function isCarBlocked(nx, nz) {
    if (Math.hypot(nx, nz) > WORLD_RADIUS - 12 || getWalkableHeight(nx, nz) < WATER_LEVEL - 0.18) return true;
    // Keep SUV off the narrow pedestrian Pond Dock
    if (worldRef.biomeId === 'valley' && nx >= 13.0 && nx <= 19.2 && nz >= -24.5 && nz <= -18.5) return true;

    const cols = worldRef.queryColliders ? worldRef.queryColliders(nx, nz, 3.0, tmpCarCols) : worldRef.colliders;
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      const dx = nx - c.x;
      const dz = nz - c.z;
      const r = c.r + 1.25;
      if (dx * dx + dz * dz < r * r) return true;
    }
    for (const box of worldRef.wallBoxes) {
      if (nx > box.minX - 1.05 && nx < box.maxX + 1.05 && nz > box.minZ - 1.05 && nz < box.maxZ + 1.05) {
        return true;
      }
    }
    return false;
  }

  function spawnDust(x, y, z) {
    for (const d of dustPool) {
      if (d.life <= 0) {
        d.life = 0.55;
        d.mesh.position.set(x, y + 0.15, z);
        d.mesh.scale.setScalar(0.6);
        d.mesh.visible = true;
        d.vx = (Math.random() - 0.5) * 0.8;
        d.vy = 0.7 + Math.random() * 0.6;
        d.vz = (Math.random() - 0.5) * 0.8;
        break;
      }
    }
  }

  function update(dt, input, hasTurboUpgrade) {
    const { throttle, steer, handbrake, isOccupied } = input;

    // Sleep fast-path when parked and suspension + dust have settled
    let hasDust = false;
    for (let i = 0; i < dustPool.length; i++) {
      if (dustPool[i].life > 0) { hasDust = true; break; }
    }
    if (
      !isOccupied &&
      Math.abs(vx) < 0.02 &&
      Math.abs(vz) < 0.02 &&
      Math.abs(heave) < 0.002 &&
      Math.abs(suspPitch) < 0.002 &&
      Math.abs(suspRoll) < 0.002 &&
      !hasDust
    ) {
      taillightMat.emissiveIntensity = 0.45;
      carState.heading = heading;
      carState.speedKmh = 0;
      carState.rawSpeed = 0;
      carState.rpm = 0.12;
      carState.headlightsOn = headlightsOn;
      return carState;
    }

    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const rightX = Math.cos(heading);
    const rightZ = -Math.sin(heading);

    let forwardSpeed = vx * fwdX + vz * fwdZ;
    let lateralSpeed = vx * rightX + vz * rightZ;

    const speedMult = activeVehicleId === 'buggy' ? 1.24 : activeVehicleId === 'van' ? 0.92 : 1.0;
    const accelMult = activeVehicleId === 'buggy' ? 1.32 : activeVehicleId === 'van' ? 0.86 : 1.0;
    const maxSpeed = (hasTurboUpgrade ? 25.0 : 18.5) * speedMult;
    const baseAccel = (hasTurboUpgrade ? 20.5 : 14.5) * accelMult;
    const brakeDecel = 25;

    const speedRatio = THREE.MathUtils.clamp(Math.abs(forwardSpeed) / maxSpeed, 0, 1);
    const torqueCurve = 1.15 - speedRatio * 0.55;

    let accelInput = 0;
    if (isOccupied) {
      if (throttle > 0) accelInput = baseAccel * torqueCurve * throttle;
      else if (throttle < 0) {
        accelInput = forwardSpeed > 0.8 ? -brakeDecel : baseAccel * 0.6 * throttle;
      }
    }

    const isBraking = isOccupied && ((throttle < 0 && forwardSpeed > 0.5) || handbrake);
    taillightMat.emissiveIntensity = isBraking ? 2.5 : 0.45;

    const cx = carGroup.position.x;
    const cz = carGroup.position.z;
    for (let i = 0; i < 4; i++) {
      const wn = wheelNodes[i];
      const wx = cx + fwdX * wn.localZ + rightX * wn.localX;
      const wz = cz + fwdZ * wn.localZ + rightZ * wn.localX;
      wheelHeights[i] = getWalkableHeight(wx, wz);
    }

    const avgY = (wheelHeights[0] + wheelHeights[1] + wheelHeights[2] + wheelHeights[3]) * 0.25;
    const terrainPitch = THREE.MathUtils.clamp(
      Math.atan2(
        (wheelHeights[2] + wheelHeights[3]) * 0.5 - (wheelHeights[0] + wheelHeights[1]) * 0.5,
        2.64
      ),
      -0.38,
      0.38
    );
    // Positive roll tilts +X down, -X up; so roll = atan2(posX_Y - negX_Y, trackWidth)
    const terrainRoll = THREE.MathUtils.clamp(
      Math.atan2(
        (wheelHeights[1] + wheelHeights[3]) * 0.5 - (wheelHeights[0] + wheelHeights[2]) * 0.5,
        2.08
      ),
      -0.32,
      0.32
    );

    const slopeAccel = Math.sin(terrainPitch) * 7.5;
    if (!handbrake) forwardSpeed += (accelInput + slopeAccel) * dt;
    else forwardSpeed += accelInput * 0.25 * dt;

    const surface = getSurfaceType(cx, cz);
    const surfaceDrag = surface === 'dirt' ? 0.55 : surface === 'grass' ? 0.85 : 0.45;
    const drag = handbrake ? 7.2 : throttle === 0 || !isOccupied ? 1.85 + surfaceDrag : surfaceDrag;
    forwardSpeed -= forwardSpeed * Math.min(1, drag * dt);
    if (Math.abs(forwardSpeed) < 0.06 && throttle === 0 && Math.abs(slopeAccel) < 0.6) forwardSpeed = 0;

    const maxSteerAtSpeed = THREE.MathUtils.lerp(0.62, 0.34, speedRatio);
    const targetSteer = isOccupied ? steer * maxSteerAtSpeed : 0;
    steerAngle = THREE.MathUtils.lerp(steerAngle, targetSteer, Math.min(1, dt * 8.5));

    const speedFactor = THREE.MathUtils.clamp(Math.abs(forwardSpeed) / 3.2, 0, 1);
    const dirSign = forwardSpeed >= -0.05 ? 1 : -1;
    const turnRate = steerAngle * 2.5 * speedFactor * dirSign;
    heading += turnRate * dt;

    const baseGrip = surface === 'grass' ? 6.2 : surface === 'dirt' ? 7.2 : 8.8;
    const grip = handbrake ? 2.2 : hasTurboUpgrade ? baseGrip + 2.0 : baseGrip;
    lateralSpeed -= lateralSpeed * Math.min(1, grip * dt);

    const newFwdX = Math.sin(heading);
    const newFwdZ = Math.cos(heading);
    const newRightX = Math.cos(heading);
    const newRightZ = -Math.sin(heading);

    vx = newFwdX * forwardSpeed + newRightX * lateralSpeed;
    vz = newFwdZ * forwardSpeed + newRightZ * lateralSpeed;

    // Axis-separated collision sliding
    const nextX = cx + vx * dt;
    const nextZ = cz + vz * dt;
    let hitWall = false;

    if (!isCarBlocked(nextX, cz)) {
      carGroup.position.x = nextX;
    } else {
      vx *= -0.15;
      hitWall = true;
    }
    if (!isCarBlocked(carGroup.position.x, nextZ)) {
      carGroup.position.z = nextZ;
    } else {
      vz *= -0.15;
      hitWall = true;
    }
    if (hitWall && Math.abs(forwardSpeed) > 2.2) {
      suspPitchVel += Math.sign(forwardSpeed) * 0.9;
    }

    // Spring-Damper Chassis Suspension
    const roadBumpVel = (avgY - carGroup.position.y) / Math.max(dt, 0.001);
    const longAccel = (forwardSpeed - prevForwardSpeed) / Math.max(dt, 0.001);
    prevForwardSpeed = forwardSpeed;

    heaveVel += (-75.0 * heave - 11.5 * heaveVel - roadBumpVel * 0.25) * dt;
    heave = THREE.MathUtils.clamp(heave + heaveVel * dt, -0.18, 0.18);

    const targetPitchForce = -THREE.MathUtils.clamp(longAccel * 0.0065, -0.09, 0.09);
    suspPitchVel += (62.0 * (targetPitchForce - suspPitch) - 9.5 * suspPitchVel) * dt;
    suspPitch = THREE.MathUtils.clamp(suspPitch + suspPitchVel * dt, -0.12, 0.12);

    const targetRoll = THREE.MathUtils.clamp(turnRate * Math.abs(forwardSpeed) * 0.0045, -0.11, 0.11);
    suspRollVel += (68.0 * (targetRoll - suspRoll) - 10.0 * suspRollVel) * dt;
    suspRoll = THREE.MathUtils.clamp(suspRoll + suspRollVel * dt, -0.14, 0.14);

    carGroup.position.y = THREE.MathUtils.lerp(carGroup.position.y, avgY, Math.min(1, dt * 18));
    carGroup.rotation.order = 'YXZ';
    carGroup.rotation.y = heading;
    carGroup.rotation.x = THREE.MathUtils.lerp(carGroup.rotation.x, terrainPitch, Math.min(1, dt * 12));
    carGroup.rotation.z = THREE.MathUtils.lerp(carGroup.rotation.z, terrainRoll, Math.min(1, dt * 12));

    chassisGroup.position.y = heave;
    chassisGroup.rotation.x = suspPitch;
    chassisGroup.rotation.z = suspRoll;

    const wheelSpin = (forwardSpeed * dt) / 0.43;
    for (let i = 0; i < 4; i++) {
      const wn = wheelNodes[i];
      const deltaGround = THREE.MathUtils.clamp(wheelHeights[i] - avgY, -0.22, 0.22);
      wn.offsetY = THREE.MathUtils.lerp(wn.offsetY, deltaGround, Math.min(1, dt * 20));
      wn.carrier.position.y = 0.43 + wn.offsetY;
      wn.mesh.rotation.x += wheelSpin;
      if (wn.front) wn.steerPivot.rotation.y = steerAngle;

      const chassisCornerY = 0.85 + heave - wn.localZ * suspPitch + wn.localX * suspRoll;
      const strutLen = Math.max(0.2, chassisCornerY - (0.43 + wn.offsetY));
      wn.strut.scale.y = strutLen / 0.48;
      wn.strut.position.y = strutLen * 0.5;
    }

    if (isOccupied && (Math.abs(forwardSpeed) > 5.5 || Math.abs(lateralSpeed) > 1.8) && (surface === 'dirt' || surface === 'grass')) {
      dustTimer -= dt;
      if (dustTimer <= 0) {
        dustTimer = 0.06;
        for (const i of [2, 3]) {
          const wn = wheelNodes[i];
          const dx = carGroup.position.x + newFwdX * wn.localZ + newRightX * wn.localX;
          const dz = carGroup.position.z + newFwdZ * wn.localZ + newRightZ * wn.localX;
          spawnDust(dx, wheelHeights[i], dz);
        }
      }
    }

    for (const d of dustPool) {
      if (d.life > 0) {
        d.life -= dt;
        d.mesh.position.x += d.vx * dt;
        d.mesh.position.y += d.vy * dt;
        d.mesh.position.z += d.vz * dt;
        d.mesh.scale.addScalar(dt * 1.4);
        if (d.life <= 0) d.mesh.visible = false;
      }
    }

    const gearBand = (Math.abs(forwardSpeed) / maxSpeed) * 2.8;
    const rpm = THREE.MathUtils.clamp((gearBand % 1) * 0.75 + 0.25, 0.15, 1.0);

    carState.heading = heading;
    carState.speedKmh = Math.round(Math.abs(forwardSpeed) * 3.6);
    carState.rawSpeed = Math.abs(forwardSpeed);
    carState.rpm = Math.abs(forwardSpeed) < 0.4 ? 0.12 : rpm;
    carState.headlightsOn = headlightsOn;
    return carState;
  }

  function getExitPosition(isBlockedFn) {
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const leftX = Math.cos(heading);
    const leftZ = -Math.sin(heading);

    // Check left/right doors, rear/front, and wider radial fallback offsets
    const candidates = [
      [leftX * 2.35, leftZ * 2.35],
      [-leftX * 2.35, -leftZ * 2.35],
      [-fwdX * 3.1, -fwdZ * 3.1],
      [fwdX * 3.1, fwdZ * 3.1],
    ];
    for (let r = 2.6; r <= 4.2; r += 0.8) {
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        candidates.push([Math.cos(ang) * r, Math.sin(ang) * r]);
      }
    }

    for (const [ox, oz] of candidates) {
      const ex = carGroup.position.x + ox;
      const ez = carGroup.position.z + oz;
      if (!isBlockedFn || !isBlockedFn(ex, ez)) {
        return new THREE.Vector3(ex, getWalkableHeight(ex, ez), ez);
      }
    }
    return new THREE.Vector3(carGroup.position.x, getWalkableHeight(carGroup.position.x, carGroup.position.z), carGroup.position.z);
  }

  function setWorld(newWorld) {
    worldRef = newWorld;
  }

  function teleportTo(pos, newHeading) {
    const gy = getWalkableHeight(pos.x, pos.z);
    carGroup.position.set(pos.x, gy, pos.z);
    heading = newHeading;
    vx = 0;
    vz = 0;
    steerAngle = 0;
    heave = 0;
    heaveVel = 0;
    suspPitch = 0;
    suspPitchVel = 0;
    suspRoll = 0;
    suspRollVel = 0;
    prevForwardSpeed = 0;
    carGroup.rotation.set(0, heading, 0);
    chassisGroup.position.y = 0;
    chassisGroup.rotation.set(0, 0, 0);
    carState.heading = heading;
    carState.speedKmh = 0;
    carState.rawSpeed = 0;
  }

  function setVehicle(id) {
    activeVehicleId = id === 'buggy' || id === 'van' ? id : 'ranger';
    suvBodyGroup.visible = activeVehicleId === 'ranger';
    buggyBodyGroup.visible = activeVehicleId === 'buggy';
    vanBodyGroup.visible = activeVehicleId === 'van';

    // Align headlight/taillight circles flush with each Sculta vehicle's nose and tail
    const hlX = activeVehicleId === 'buggy' ? 0.44 : activeVehicleId === 'van' ? 0.76 : 0.72;
    const hlY = activeVehicleId === 'buggy' ? 0.88 : activeVehicleId === 'van' ? 0.88 : 0.90;
    const hlZ = activeVehicleId === 'buggy' ? 1.83 : activeVehicleId === 'van' ? 2.18 : 2.06;
    const tlX = activeVehicleId === 'buggy' ? 0.62 : 0.76;
    const tlY = activeVehicleId === 'buggy' ? 0.72 : 0.92;
    const tlZ = activeVehicleId === 'buggy' ? -1.78 : activeVehicleId === 'van' ? -2.20 : -2.08;
    for (const hl of hlMeshes) hl.position.set(hl.userData.side * hlX, hlY, hlZ);
    for (const tl of tlMeshes) tl.position.set(tl.userData.side * tlX, tlY, tlZ);
  }

  function setVehicleColor(hex) {
    if (!hex) return;
    sageMat.color.set(hex);
    buggyMat.color.set(hex);
    vanStripeMat.color.set(hex);
  }

  // Upgrade vehicle bodies with Sculta-sculpted watertight GLB models (keeps dynamic paint + wheels + lights!)
  function attachScultaBody(file, targetGroup, paintMat) {
    gltfLoader.load(
      `./models/${file}`,
      (gltf) => {
        const model = gltf.scene;
        model.traverse((obj) => {
          if (!obj.isMesh) return;
          obj.castShadow = true;
          obj.receiveShadow = true;
          if (obj.material?.name === 'paint') {
            obj.material = paintMat;
          }
        });
        while (targetGroup.children.length > 0) {
          const old = targetGroup.children[0];
          targetGroup.remove(old);
          old.traverse?.((ch) => { if (ch.geometry) ch.geometry.dispose(); });
        }
        targetGroup.add(model);
      },
      undefined,
      () => {
        // Keep procedural fallback if offline/missing
      }
    );
  }

  attachScultaBody('ranger.glb', suvBodyGroup, sageMat);
  attachScultaBody('buggy.glb', buggyBodyGroup, buggyMat);
  attachScultaBody('van.glb', vanBodyGroup, vanStripeMat);

  // Expedition Mods (Snorkel Intake, Roof LED Light Bar, Jerrycans & Recovery Boards)
  const expModsGroup = new THREE.Group();
  const trimBlackMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.55, metalness: 0.35 });
  const jerryRedMat = new THREE.MeshStandardMaterial({ color: 0xb8352a, roughness: 0.45 });
  const recoveryOrangeMat = new THREE.MeshStandardMaterial({ color: 0xd96b22, roughness: 0.65 });
  const lightBarLensMat = new THREE.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffde8a, emissiveIntensity: 0.2 });

  // Snorkel intake (right A-pillar)
  const snorkelVert = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.92, 8), trimBlackMat);
  snorkelVert.position.set(-1.02, 1.38, 0.68);
  snorkelVert.rotation.x = -0.22;
  const snorkelHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.18), trimBlackMat);
  snorkelHead.position.set(-1.02, 1.82, 0.55);
  expModsGroup.add(snorkelVert, snorkelHead);

  // Roof LED Light Bar (syncs with headlights L key)
  const barHousing = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.09, 0.14), trimBlackMat);
  barHousing.position.set(0, 1.98, 0.62);
  const barLens = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.055, 0.04), lightBarLensMat);
  barLens.position.set(0, 1.98, 0.69);
  expModsGroup.add(barHousing, barLens);

  // Spare Jerrycans & Recovery Boards on Roof Rack
  const jerryCan = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.18), jerryRedMat);
  jerryCan.position.set(0.54, 2.02, -0.58);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 1.05), recoveryOrangeMat);
  board.position.set(-0.52, 1.96, -0.45);
  expModsGroup.add(jerryCan, board);
  suvBodyGroup.add(expModsGroup);

  const origSetHeadlights = setHeadlights;
  function setHeadlightsWithBar(on) {
    origSetHeadlights(on);
    lightBarLensMat.emissiveIntensity = on ? 2.1 : 0.2;
  }

  return {
    carGroup,
    update,
    setWorld,
    setVehicle,
    setVehicleColor,
    teleportTo,
    setHeadlights: setHeadlightsWithBar,
    getExitPosition,
    get headlightsOn() {
      return headlightsOn;
    },
  };
}
