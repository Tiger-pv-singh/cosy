import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getWalkableHeight, WATER_LEVEL, WORLD_RADIUS } from './world.js';

const droneLoader = new GLTFLoader();

export function createDrone(scene, car) {
  const droneGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe8e3d6, roughness: 0.35, metalness: 0.25 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.45, metalness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.4, metalness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e4e6e, roughness: 0.1, metalness: 0.8 });
  const rotorDiscMat = new THREE.MeshBasicMaterial({
    color: 0xd8e4ed,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Main aerodynamic quadcopter fuselage
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.48), bodyMat);
  hull.castShadow = true;
  droneGroup.add(hull);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), bodyMat);
  canopy.scale.set(1.0, 0.46, 1.45);
  canopy.position.set(0, 0.055, 0.02);
  droneGroup.add(canopy);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.36), accentMat);
  stripe.position.set(0, 0.105, -0.02);
  droneGroup.add(stripe);

  // Upgrade fuselage with Sculta-sculpted watertight drone.glb
  droneLoader.load(
    './models/drone.glb',
    (gltf) => {
      const m = gltf.scene;
      m.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      droneGroup.remove(hull, canopy, stripe);
      droneGroup.add(m);
    },
    undefined,
    () => {}
  );

  // Rear battery pack
  const batPack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.16), carbonMat);
  batPack.position.set(0, 0.04, -0.2);
  droneGroup.add(batPack);

  // 2-axis stabilized gimbal camera mounted beneath nose
  const gimbalPivot = new THREE.Group();
  gimbalPivot.position.set(0, -0.085, 0.19);
  const gimbalArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.05), carbonMat);
  gimbalArm.position.y = 0.02;
  const camPod = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), carbonMat);
  camPod.scale.set(1.0, 0.85, 1.15);
  const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.05, 12), glassMat);
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.set(0, 0, 0.05);
  gimbalPivot.add(gimbalArm, camPod, lensBarrel);
  droneGroup.add(gimbalPivot);

  // Landing skids
  for (const sx of [-0.17, 0.17]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), carbonMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, -0.15, 0);
    droneGroup.add(skid);
    for (const sz of [-0.11, 0.11]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), carbonMat);
      strut.position.set(sx * 0.88, -0.08, sz);
      strut.rotation.z = sx > 0 ? 0.25 : -0.25;
      droneGroup.add(strut);
    }
  }

  // 4 Carbon Arms, Motor Pods, Spinning Blades & Translucent Rotor Discs + Nav LEDs
  const rotors = [];
  const ledMats = [];
  const armConfigs = [
    { x: -0.34, z: 0.28, front: true },
    { x: 0.34, z: 0.28, front: true },
    { x: -0.34, z: -0.28, front: false },
    { x: 0.34, z: -0.28, front: false },
  ];

  for (const ac of armConfigs) {
    const len = Math.hypot(ac.x, ac.z);
    const ang = Math.atan2(ac.x, ac.z);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, len, 8), carbonMat);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = ang - Math.PI / 2;
    arm.position.set(ac.x * 0.5, 0.015, ac.z * 0.5);
    arm.castShadow = true;
    droneGroup.add(arm);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.065, 10), carbonMat);
    motor.position.set(ac.x, 0.03, ac.z);
    droneGroup.add(motor);

    const propGroup = new THREE.Group();
    propGroup.position.set(ac.x, 0.072, ac.z);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.008, 0.032), carbonMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.008, 0.36), carbonMat);
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.19, 18), rotorDiscMat);
    disc.rotation.x = -Math.PI / 2;
    disc.visible = false;
    propGroup.add(blade1, blade2, disc);
    droneGroup.add(propGroup);
    rotors.push({ group: propGroup, disc, dir: ac.x * ac.z > 0 ? 1 : -1 });

    // Navigation LED (red front, green rear)
    const ledMat = new THREE.MeshBasicMaterial({ color: ac.front ? 0xff3b30 : 0x34c759 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), ledMat);
    led.position.set(ac.x, -0.005, ac.z);
    droneGroup.add(led);
    ledMats.push({ mat: ledMat, front: ac.front });
  }

  scene.add(droneGroup);

  // Physics State
  let mode = 'docked'; // 'docked' | 'flying' | 'rth'
  let piloting = false;
  let battery = 100;
  let rotorRpm = 0; // 0..1
  let yaw = 0;
  let gimbalPitch = -0.22;
  let zoom = 1;
  const maxZoom = 4;

  const pos = new THREE.Vector3();
  const vel = new THREE.Vector3();
  let tiltPitch = 0;
  let tiltRoll = 0;

  // Scratch vectors (zero GC)
  const dockWorldPos = new THREE.Vector3();
  const dockLocalPos = new THREE.Vector3(0, 2.08, -0.36);
  const tmpFwd = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpAccel = new THREE.Vector3();
  const tmpToDock = new THREE.Vector3();

  function syncToRoof() {
    dockWorldPos.copy(dockLocalPos);
    car.carGroup.localToWorld(dockWorldPos);
    pos.copy(dockWorldPos);
    droneGroup.position.copy(dockWorldPos);
    droneGroup.rotation.copy(car.carGroup.rotation);
    yaw = car.carGroup.rotation.y + Math.PI;
  }

  function deploy() {
    if (mode === 'docked') {
      if (battery < 18) return false;
      syncToRoof();
      vel.set(0, 4.2, 0); // Crisp vertical lift-off impulse
      mode = 'flying';
      piloting = true;
      gimbalPitch = -0.2;
      zoom = 1;
      return true;
    }
    if (mode === 'rth') {
      mode = 'flying';
      piloting = true;
      return true;
    }
    piloting = true;
    return true;
  }

  function recallToRoof() {
    if (mode === 'docked') return;
    mode = 'rth';
    piloting = false;
  }

  function stopPiloting() {
    piloting = false;
  }

  function snapToDock() {
    mode = 'docked';
    piloting = false;
    vel.set(0, 0, 0);
    tiltPitch = 0;
    tiltRoll = 0;
    rotorRpm = 0;
    zoom = 1;
    syncToRoof();
  }

  function onMouseMove(dx, dy) {
    if (!piloting) return;
    const sens = 0.0021 / Math.sqrt(zoom);
    yaw -= dx * sens;
    gimbalPitch = THREE.MathUtils.clamp(gimbalPitch - dy * sens, -1.35, 0.32);
  }

  function adjustZoom(delta, hasGimbal = false) {
    const cap = hasGimbal ? 8 : maxZoom;
    zoom = THREE.MathUtils.clamp(zoom + delta * 0.55, 1, cap);
  }

  function update(dt, elapsed, keys, camera, upgrades = {}) {
    dockWorldPos.copy(dockLocalPos);
    car.carGroup.localToWorld(dockWorldPos);

    // Subtle navigation strobe blink
    const strobeOn = Math.sin(elapsed * 8) > 0.25;
    for (const l of ledMats) {
      l.mat.color.setHex(
        mode === 'docked' ? 0x5c6670 : l.front ? (strobeOn ? 0xff453a : 0x7a1c17) : strobeOn ? 0x30d158 : 0x165928
      );
    }

    if (mode === 'docked') {
      battery = Math.min(100, battery + dt * (upgrades.droneBattery ? 34 : 20));
      rotorRpm = THREE.MathUtils.lerp(rotorRpm, 0, Math.min(1, dt * 4));
      syncToRoof();
      for (const r of rotors) {
        r.group.rotation.y += dt * rotorRpm * 45 * r.dir;
        r.disc.visible = rotorRpm > 0.35;
      }
      return setDroneState(mode, false, Math.round(battery), 0, 0, 0, zoom);
    }

    // Active flight rotor spin-up & battery drain
    rotorRpm = THREE.MathUtils.lerp(rotorRpm, 1.0, Math.min(1, dt * 7));
    const speedMag = vel.length();
    const drainMult = upgrades.droneBattery ? 0.48 : 1.0;
    const drainRate = (1.1 + speedMag * 0.09) * drainMult;
    battery = Math.max(0, battery - drainRate * dt);
    if (battery <= 8 && mode !== 'rth') {
      mode = 'rth';
      piloting = false;
    }

    tmpAccel.set(0, 0, 0);

    if (mode === 'flying' && piloting) {
      tmpFwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      tmpRight.set(Math.cos(yaw), 0, -Math.sin(yaw));

      let inputFwd = 0;
      let inputRight = 0;
      let inputUp = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputFwd += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputFwd -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputRight += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputRight -= 1;
      if (keys.has('Space') || keys.has('KeyQ')) inputUp += 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyC')) inputUp -= 1;

      const accelH = 26.0;
      tmpAccel.addScaledVector(tmpFwd, inputFwd * accelH);
      tmpAccel.addScaledVector(tmpRight, inputRight * accelH);
      tmpAccel.y += inputUp * 18.0;

      // Smooth quadcopter tilt-into-thrust physics
      tiltPitch = THREE.MathUtils.lerp(tiltPitch, -inputFwd * 0.28, Math.min(1, dt * 6));
      tiltRoll = THREE.MathUtils.lerp(tiltRoll, -inputRight * 0.28, Math.min(1, dt * 6));
    } else if (mode === 'rth') {
      // Autonomous Return-to-Car Roof trajectory: climb clear -> fly above roof -> descend smoothly
      tmpToDock.subVectors(dockWorldPos, pos);
      const horizDist = Math.hypot(tmpToDock.x, tmpToDock.z);
      const targetY = horizDist > 3.0 ? Math.max(dockWorldPos.y + 10.0, pos.y) : dockWorldPos.y;
      tmpToDock.y = targetY - pos.y;

      const dist3d = tmpToDock.length();
      if (horizDist < 0.7 && Math.abs(pos.y - dockWorldPos.y) < 0.55) {
        snapToDock();
        return setDroneState('docked', false, Math.round(battery), 0, 0, 0, 1);
      }

      const desiredSpeed = horizDist > 3.5 ? 14.0 : Math.min(6.0, dist3d * 2.2);
      tmpToDock.normalize().multiplyScalar(desiredSpeed);
      tmpAccel.subVectors(tmpToDock, vel).multiplyScalar(3.5);
      yaw = THREE.MathUtils.lerp(yaw, Math.atan2(-tmpToDock.x, -tmpToDock.z), Math.min(1, dt * 3));
      tiltPitch = THREE.MathUtils.lerp(tiltPitch, -0.14, Math.min(1, dt * 4));
      tiltRoll = THREE.MathUtils.lerp(tiltRoll, 0, Math.min(1, dt * 4));
    } else {
      // Hover stabilization when not actively piloted
      tiltPitch = THREE.MathUtils.lerp(tiltPitch, 0, Math.min(1, dt * 6));
      tiltRoll = THREE.MathUtils.lerp(tiltRoll, 0, Math.min(1, dt * 6));
    }

    // Apply aerodynamic drag + integrate velocity & position
    vel.addScaledVector(tmpAccel, dt);
    const drag = Math.exp(-3.4 * dt);
    vel.x *= drag;
    vel.z *= drag;
    vel.y *= Math.exp(-4.2 * dt);

    // Subtle organic hover bob
    pos.addScaledVector(vel, dt);
    const bob = Math.sin(elapsed * 2.6) * 0.015;

    // World bounds & floor/water clearance
    const rDist = Math.hypot(pos.x, pos.z);
    if (rDist > WORLD_RADIUS - 14) {
      const pull = (WORLD_RADIUS - 14) / rDist;
      pos.x *= pull;
      pos.z *= pull;
      vel.x *= -0.25;
      vel.z *= -0.25;
    }

    const groundFloor = Math.max(getWalkableHeight(pos.x, pos.z), WATER_LEVEL) + 0.72;
    if (pos.y < groundFloor) {
      pos.y = groundFloor;
      if (vel.y < 0) vel.y = 0;
    }
    if (pos.y > 46) {
      pos.y = 46;
      if (vel.y > 0) vel.y = 0;
    }

    droneGroup.position.set(pos.x, pos.y + bob, pos.z);
    droneGroup.rotation.order = 'YXZ';
    droneGroup.rotation.y = yaw;
    droneGroup.rotation.x = tiltPitch;
    droneGroup.rotation.z = tiltRoll;
    gimbalPivot.rotation.x = gimbalPitch;

    for (const r of rotors) {
      r.group.rotation.y += dt * (38 + speedMag * 2.5) * r.dir;
      r.disc.visible = true;
    }

    // Drive FPV gimbal camera when piloting drone
    if (piloting && camera) {
      tmpFwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      camera.position.set(pos.x + tmpFwd.x * 0.24, pos.y - 0.08 + bob, pos.z + tmpFwd.z * 0.24);
      camera.rotation.order = 'YXZ';
      camera.rotation.set(gimbalPitch, yaw, tiltRoll * 0.12);
      const targetFov = THREE.MathUtils.clamp(68 / Math.sqrt(zoom), 24, 68);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 10));
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
    }

    return setDroneState(
      mode,
      piloting,
      Math.round(battery),
      Math.max(0, Math.round(pos.y - Math.max(getWalkableHeight(pos.x, pos.z), WATER_LEVEL))),
      Math.round(vel.length() * 3.6),
      Math.round(pos.distanceTo(dockWorldPos)),
      zoom
    );
  }

  const droneStateOut = { mode: 'docked', piloting: false, battery: 100, altitude: 0, speedKmh: 0, distToCar: 0, zoom: 1 };
  function setDroneState(m, p, b, alt, spd, dist, z) {
    droneStateOut.mode = m;
    droneStateOut.piloting = p;
    droneStateOut.battery = b;
    droneStateOut.altitude = alt;
    droneStateOut.speedKmh = spd;
    droneStateOut.distToCar = dist;
    droneStateOut.zoom = z;
    return droneStateOut;
  }

  return {
    droneGroup,
    pos,
    get mode() {
      return mode;
    },
    get piloting() {
      return piloting;
    },
    get battery() {
      return battery;
    },
    get yaw() {
      return yaw;
    },
    deploy,
    recallToRoof,
    stopPiloting,
    snapToDock,
    onMouseMove,
    adjustZoom,
    update,
  };
}
