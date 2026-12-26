import * as THREE from 'three';
import {
  CABIN_FLOOR_Y,
  getSurfaceType,
  getWalkableHeight,
  WATER_LEVEL,
  WORLD_RADIUS,
} from './world.js';

export function createPlayer(camera, world, wildlife, car, boat = null) {
  let worldRef = world;
  let wildlifeRef = wildlife;
  const playerPos = new THREE.Vector3(-43.2, CABIN_FLOOR_Y + 1.7, 46.0);
  let yaw = -Math.PI * 0.5; // Looking East (+X) out the front doorway
  let pitch = -0.04;

  let velY = 0;
  let grounded = true;
  let stamina = 100;
  let sprintExhausted = false;
  let bobPhase = 0;

  let isAiming = false;
  let isDriving = false;
  let isBoating = false;
  let carFirstPerson = false;
  let wadeSplashTimer = 0;
  let viewMode = 'first'; // 'first' | 'third' | 'wide'
  let zoomLevel = 1;
  const baseFov = 68;

  // Sitting at Laptop Animation State
  let sitState = 'standing'; // 'standing' | 'sitting_down' | 'seated' | 'standing_up'
  let sitProgress = 0;
  let onSitCompleteCb = null;
  let onStandCompleteCb = null;
  const preSitPos = new THREE.Vector3();
  let preSitYaw = 0;
  let preSitPitch = 0;
  const sitStartQuat = new THREE.Quaternion();
  const preSitQuat = new THREE.Quaternion();
  const preSitEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  const sitSeatPos = new THREE.Vector3(-44.2, CABIN_FLOOR_Y + 1.24, 47.75);
  const laptopLookTarget = new THREE.Vector3(-44.2, CABIN_FLOOR_Y + 0.96, 48.66);

  const keys = new Set();
  const chaseCamPos = new THREE.Vector3(-36, 5, 46);
  const chaseLookAt = new THREE.Vector3(-32, 2.5, 46);

  // Reusable scratch objects (zero GC)
  const tmpCenter = new THREE.Vector3();
  const tmpFwd = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpMove = new THREE.Vector3();
  const tmpTargetCam = new THREE.Vector3();
  const tmpTargetLook = new THREE.Vector3();
  const tmpToItem = new THREE.Vector3();
  const tmpCamFwd = new THREE.Vector3();
  const tmpLocalPt = new THREE.Vector3();

  const playerState = {
    isDriving: false,
    isBoating: false,
    isSittingAnim: false,
    carState: null,
    boatState: null,
    isSneaking: false,
    isSprinting: false,
    isAiming: false,
    isMovingOnFoot: false,
    stamina: 100,
    surface: 'wood',
    nearby: null,
    focalMm: 35,
    targetAnimal: null,
  };

  function setFovSmooth(targetFov, dt, rate = 10) {
    if (Math.abs(camera.fov - targetFov) > 0.01) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * rate));
      camera.updateProjectionMatrix();
    } else if (camera.fov !== targetFov) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }

  function setAiming(aim) {
    isAiming = aim;
    if (!aim) {
      zoomLevel = 1;
    } else if (isDriving) {
      yaw = car.carGroup.rotation.y + Math.PI * 0.5;
      pitch = -0.02;
    } else if (isBoating && boat) {
      yaw = boat.boatGroup.rotation.y;
      pitch = -0.04;
    }
  }

  function setBoating(boating) {
    if (!boat) return;
    isBoating = boating;
    isAiming = false;
    zoomLevel = 1;
    if (boating) {
      const h = boat.boatGroup.rotation.y;
      const fx = Math.sin(h);
      const fz = Math.cos(h);
      chaseCamPos.set(
        boat.boatGroup.position.x - fx * 6.8,
        boat.boatGroup.position.y + 3.2,
        boat.boatGroup.position.z - fz * 6.8
      );
      chaseLookAt.set(
        boat.boatGroup.position.x + fx * 4.5,
        boat.boatGroup.position.y + 0.9,
        boat.boatGroup.position.z + fz * 4.5
      );
    } else {
      const exitPos = boat.findSafeExitSpot(boat.boatGroup.position.x, boat.boatGroup.position.z);
      playerPos.set(exitPos.x, exitPos.y, exitPos.z);
      velY = 0;
    }
  }

  function setDriving(driving) {
    isDriving = driving;
    if (driving) {
      isAiming = false;
      zoomLevel = 1;
      const h = car.carGroup.rotation.y;
      const fx = Math.sin(h);
      const fz = Math.cos(h);
      chaseCamPos.set(
        car.carGroup.position.x - fx * 7.2,
        car.carGroup.position.y + 3.6,
        car.carGroup.position.z - fz * 7.2
      );
      chaseLookAt.set(
        car.carGroup.position.x + fx * 4.0,
        car.carGroup.position.y + 1.35,
        car.carGroup.position.z + fz * 4.0
      );
    } else {
      isAiming = false;
      zoomLevel = 1;
      const exitPos = car.getExitPosition((x, z) => isBlocked(x, z, true));
      playerPos.set(exitPos.x, exitPos.y + 1.7, exitPos.z);
      velY = 0;
    }
  }

  function toggleCarCam() {
    carFirstPerson = !carFirstPerson;
  }

  function adjustZoom(delta, gearOrMaxZoom) {
    if (!isAiming) return;
    const minMm = gearOrMaxZoom?.minMm || 24;
    const maxMm = gearOrMaxZoom?.maxMm || 105;
    const maxZ = maxMm / minMm;
    zoomLevel = THREE.MathUtils.clamp(zoomLevel + delta * (maxZ - 1) * 0.22, 1, maxZ);
  }

  function getFocalLengthMm(gear) {
    const minMm = gear?.minMm || 24;
    const maxMm = gear?.maxMm || 105;
    return Math.round(THREE.MathUtils.clamp(minMm * zoomLevel, minMm, maxMm));
  }

  function getAimFov(focalMm) {
    return THREE.MathUtils.clamp(baseFov * (42 / Math.max(24, focalMm)), 4.8, 76);
  }

  function onMouseMove(dx, dy) {
    if (sitState !== 'standing') return;
    if (isDriving && !isAiming) return;
    if (isBoating && !isAiming) return;
    const sens = isAiming ? 0.0012 / Math.sqrt(zoomLevel) : 0.0021;
    yaw -= dx * sens;
    pitch = THREE.MathUtils.clamp(pitch - dy * sens, -1.28, 1.28);
  }

  function restoreStamina() {
    stamina = 100;
    sprintExhausted = false;
  }

  function startSitAtLaptop(onComplete) {
    if (sitState !== 'standing') return;
    isAiming = false;
    zoomLevel = 1;
    preSitPos.copy(playerPos);
    preSitPos.y = Math.max(preSitPos.y, getWalkableHeight(preSitPos.x, preSitPos.z) + 1.72);
    preSitYaw = yaw;
    preSitPitch = pitch;
    sitState = 'sitting_down';
    sitProgress = 0;
    onSitCompleteCb = onComplete;
  }

  function standUpFromLaptop(onComplete) {
    if (sitState !== 'seated' && sitState !== 'sitting_down') return;
    standStartQuat.copy(camera.quaternion);
    preSitEuler.set(preSitPitch, preSitYaw, 0, 'YXZ');
    preSitQuat.setFromEuler(preSitEuler);
    sitState = 'standing_up';
    sitProgress = 0;
    onStandCompleteCb = onComplete;
  }

  const standStartQuat = new THREE.Quaternion();

  function isBlocked(nx, nz, ignoreCar = false) {
    if (Math.hypot(nx, nz) > WORLD_RADIUS - 10) return true;
    if (getWalkableHeight(nx, nz) < WATER_LEVEL - 0.18) return true;

    const cols = worldRef.queryColliders ? worldRef.queryColliders(nx, nz, 2.5, tmpPlayerCols) : worldRef.colliders;
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      const dx = nx - c.x;
      const dz = nz - c.z;
      const r = c.r + 0.42;
      if (dx * dx + dz * dz < r * r) return true;
    }
    for (const box of worldRef.wallBoxes) {
      if (nx > box.minX - 0.35 && nx < box.maxX + 0.35 && nz > box.minZ - 0.35 && nz < box.maxZ + 0.35) {
        return true;
      }
    }
    if (!ignoreCar) {
      const cp = car.carGroup.position;
      if (Math.hypot(nx - cp.x, nz - cp.z) < 2.0) return true;
    }
    return false;
  }

  const tmpPlayerCols = [];
  const EXIT_CAR_ITEM = { id: 'exit_car', label: 'Exit Ranger 4x4' };
  const ENTER_CAR_ITEM = { id: 'enter_car', label: 'Drive Ranger 4x4' };
  const EXIT_BOAT_ITEM = { id: 'exit_boat', label: 'Exit Canoe' };
  const ENTER_BOAT_ITEM = { id: 'enter_boat', label: 'Paddle River Canoe' };

  function getNearbyInteractable() {
    if (sitState !== 'standing') return null;
    if (isDriving) {
      return EXIT_CAR_ITEM;
    }
    if (isBoating) {
      return EXIT_BOAT_ITEM;
    }
    if (boat && playerPos.distanceTo(boat.boatGroup.position) < 5.0) {
      return ENTER_BOAT_ITEM;
    }
    if (playerPos.distanceTo(car.carGroup.position) < 4.2) {
      return ENTER_CAR_ITEM;
    }

    // Cabin interior bounds check so bed/laptop cannot be triggered through outside walls
    if (worldRef.biomeId === 'valley') {
      const insideCabin =
        playerPos.x >= -47.5 &&
        playerPos.x <= -40.3 &&
        playerPos.z >= 42.3 &&
        playerPos.z <= 49.7;
      if (!insideCabin) {
        // Still allow outdoor world interactables like Firewatch Tower & Campfire
        for (const item of worldRef.interactables) {
          if ((item.id === 'climb_tower' || item.id === 'campfire_rest') && playerPos.distanceTo(item.pos) < item.radius) return item;
        }
        return null;
      }
    }

    camera.getWorldDirection(tmpCamFwd);

    let best = null;
    let bestDist = Infinity;
    for (const item of worldRef.interactables) {
      const d = playerPos.distanceTo(item.pos);
      if (d < item.radius && d < bestDist) {
        tmpToItem.copy(item.pos).sub(playerPos).normalize();
        // Must be looking generally toward the bed or laptop
        if (tmpCamFwd.dot(tmpToItem) > 0.32) {
          bestDist = d;
          best = item;
        }
      }
    }
    return best;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function update(dt, elapsed, gear, skipFov = false) {
    if (sitState === 'sitting_down' || sitState === 'seated' || sitState === 'standing_up') {
      if (sitState === 'sitting_down') {
        sitProgress = Math.min(1, sitProgress + dt / 0.85);
        const e = easeInOutCubic(sitProgress);

        camera.position.lerpVectors(preSitPos, sitSeatPos, e);
        tmpTargetLook.copy(laptopLookTarget);
        camera.lookAt(tmpTargetLook);

        const lidT = THREE.MathUtils.clamp((sitProgress - 0.35) / 0.65, 0, 1);
        const lidEase = easeInOutCubic(lidT);
        if (worldRef.laptopLidPivot) worldRef.laptopLidPivot.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.48, 0.22, lidEase);
        if (worldRef.laptopScreenMat) worldRef.laptopScreenMat.emissiveIntensity = THREE.MathUtils.lerp(0.1, 1.15, lidEase);
        setFovSmooth(54, dt, 6);

        if (sitProgress >= 1) {
          sitState = 'seated';
          onSitCompleteCb?.();
          onSitCompleteCb = null;
        }
      } else if (sitState === 'seated') {
        camera.position.copy(sitSeatPos);
        camera.lookAt(laptopLookTarget);
      } else if (sitState === 'standing_up') {
        sitProgress = Math.min(1, sitProgress + dt / 0.55);
        const e = easeInOutCubic(sitProgress);
        camera.position.lerpVectors(sitSeatPos, preSitPos, e);
        camera.quaternion.slerpQuaternions(standStartQuat, preSitQuat, e);

        if (worldRef.laptopLidPivot) worldRef.laptopLidPivot.rotation.x = THREE.MathUtils.lerp(0.22, -Math.PI * 0.48, e);
        if (worldRef.laptopScreenMat) worldRef.laptopScreenMat.emissiveIntensity = THREE.MathUtils.lerp(1.15, 0.1, e);
        setFovSmooth(baseFov, dt, 8);

        if (sitProgress >= 1) {
          sitState = 'standing';
          playerPos.copy(preSitPos);
          yaw = preSitYaw;
          pitch = preSitPitch;
          camera.rotation.order = 'YXZ';
          camera.rotation.set(pitch, yaw, 0);
          onStandCompleteCb?.();
          onStandCompleteCb = null;
        }
      }

      playerState.isDriving = false;
      playerState.isSittingAnim = true;
      playerState.carState = null;
      playerState.isSneaking = false;
      playerState.isSprinting = false;
      playerState.isAiming = false;
      playerState.isMovingOnFoot = false;
      playerState.stamina = stamina;
      playerState.surface = 'wood';
      playerState.nearby = null;
      playerState.focalMm = 35;
      playerState.targetAnimal = null;
      return playerState;
    }

    if (isDriving) {
      const throttle = isAiming
        ? 0
        : (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
          (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const steer = isAiming
        ? 0
        : (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) -
          (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
      const handbrake = keys.has('Space') || isAiming;

      const carState = car.update(dt, { throttle, steer, handbrake, isOccupied: true }, gear.turboTires);
      playerPos.set(carState.pos.x, carState.pos.y + 1.5, carState.pos.z);

      if (isAiming) {
        // Lean cleanly outside the driver's side window (transformed by car matrixWorld)
        tmpLocalPt.set(1.16, 1.52, 0.18);
        car.carGroup.localToWorld(tmpLocalPt);
        camera.position.copy(tmpLocalPt);
        camera.rotation.order = 'YXZ';
        camera.rotation.set(pitch, yaw, 0);
        const fMm = getFocalLengthMm(gear);
        setFovSmooth(getAimFov(fMm), dt, 10);
      } else if (carFirstPerson) {
        tmpLocalPt.set(0, 1.72, 0.35);
        car.carGroup.localToWorld(tmpLocalPt);
        camera.position.copy(tmpLocalPt);
        tmpTargetLook.set(0, 1.4, 14);
        car.carGroup.localToWorld(tmpTargetLook);
        camera.lookAt(tmpTargetLook);
        setFovSmooth(72 + Math.min(carState.rawSpeed * 0.45, 10), dt, 6);
      } else {
        const fwdX = Math.sin(carState.heading);
        const fwdZ = Math.cos(carState.heading);
        tmpTargetCam.set(
          carState.pos.x - fwdX * 7.2,
          carState.pos.y + 3.6,
          carState.pos.z - fwdZ * 7.2
        );
        const groundAtCam = getWalkableHeight(tmpTargetCam.x, tmpTargetCam.z) + 1.0;
        tmpTargetCam.y = Math.max(tmpTargetCam.y, groundAtCam);
        chaseCamPos.lerp(tmpTargetCam, Math.min(1, dt * 6.5));

        tmpTargetLook.set(
          carState.pos.x + fwdX * 4.0,
          carState.pos.y + 1.35,
          carState.pos.z + fwdZ * 4.0
        );
        chaseLookAt.lerp(tmpTargetLook, Math.min(1, dt * 8.5));

        camera.position.copy(chaseCamPos);
        camera.lookAt(chaseLookAt);
        setFovSmooth(72 + Math.min(carState.rawSpeed * 0.45, 10), dt, 6);
      }

      camera.updateMatrixWorld();
      stamina = Math.min(100, stamina + dt * 16);

      playerState.isDriving = true;
      playerState.isBoating = false;
      playerState.isSittingAnim = false;
      playerState.carState = carState;
      playerState.boatState = null;
      playerState.isSneaking = false;
      playerState.isSprinting = false;
      playerState.isAiming = isAiming;
      playerState.isMovingOnFoot = false;
      playerState.stamina = stamina;
      playerState.surface = getSurfaceType(carState.pos.x, carState.pos.z);
      playerState.nearby = getNearbyInteractable();
      playerState.focalMm = getFocalLengthMm(gear);
      playerState.targetAnimal = isAiming ? findCenteredAnimal(gear.afBonus || 0) : null;
      return playerState;
    }

    // Idle car settling
    car.update(dt, { throttle: 0, steer: 0, handbrake: false, isOccupied: false }, gear.turboTires);

    if (isBoating && boat) {
      const throttle = isAiming
        ? 0
        : (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
          (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const steer = isAiming
        ? 0
        : (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) -
          (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
      const brake = keys.has('Space') || isAiming;
      const sprint = !isAiming && (keys.has('ShiftLeft') || keys.has('ShiftRight'));
      const bState = boat.update(dt, elapsed, { throttle, steer, brake, sprint, isOccupied: true });
      const bp = boat.boatGroup.position;
      playerPos.set(bp.x, bp.y + 1.05, bp.z);

      if (isAiming) {
        tmpLocalPt.set(0, 1.28, 0.25);
        boat.boatGroup.localToWorld(tmpLocalPt);
        camera.position.copy(tmpLocalPt);
        camera.rotation.order = 'YXZ';
        camera.rotation.set(pitch, yaw, 0);
        const fMm = getFocalLengthMm(gear);
        setFovSmooth(getAimFov(fMm), dt, 10);
      } else if (carFirstPerson) {
        tmpLocalPt.set(0, 1.32, 0.05);
        boat.boatGroup.localToWorld(tmpLocalPt);
        camera.position.copy(tmpLocalPt);
        tmpTargetLook.set(0, 1.05, 14);
        boat.boatGroup.localToWorld(tmpTargetLook);
        camera.lookAt(tmpTargetLook);
        setFovSmooth(72 + Math.min(bState.rawSpeed * 0.45, 8), dt, 6);
      } else {
        const fwdX = Math.sin(bState.heading);
        const fwdZ = Math.cos(bState.heading);
        tmpTargetCam.set(bp.x - fwdX * 5.2, bp.y + 2.4, bp.z - fwdZ * 5.2);
        const groundAtCam = getWalkableHeight(tmpTargetCam.x, tmpTargetCam.z) + 1.0;
        tmpTargetCam.y = Math.max(tmpTargetCam.y, groundAtCam);
        chaseCamPos.lerp(tmpTargetCam, Math.min(1, dt * 6.5));
        tmpTargetLook.set(bp.x + fwdX * 4.5, bp.y + 0.9, bp.z + fwdZ * 4.5);
        chaseLookAt.lerp(tmpTargetLook, Math.min(1, dt * 8.5));
        camera.position.copy(chaseCamPos);
        camera.lookAt(chaseLookAt);
        setFovSmooth(72 + Math.min(bState.rawSpeed * 0.45, 8), dt, 6);
      }

      camera.updateMatrixWorld();
      stamina = Math.min(100, stamina + dt * 16);
      playerState.isDriving = false;
      playerState.isBoating = true;
      playerState.isSittingAnim = false;
      playerState.carState = null;
      playerState.boatState = bState;
      playerState.isSneaking = false;
      playerState.isSprinting = false;
      playerState.isAiming = isAiming;
      playerState.isMovingOnFoot = false;
      playerState.stamina = stamina;
      playerState.surface = 'water';
      playerState.nearby = getNearbyInteractable();
      playerState.focalMm = getFocalLengthMm(gear);
      playerState.targetAnimal = isAiming ? findCenteredAnimal(gear.afBonus || 0) : null;
      return playerState;
    }

    boat?.update(dt, elapsed, { isOccupied: false });

    const isSneaking = keys.has('KeyC') || keys.has('ControlLeft');
    const shiftHeld = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (!shiftHeld && stamina > 18) sprintExhausted = false;
    if (stamina <= 3) sprintExhausted = true;
    if (sprintExhausted && stamina > 18) sprintExhausted = false;

    const isSprinting = shiftHeld && !isAiming && !isSneaking && !sprintExhausted;

    tmpFwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    tmpRight.set(Math.cos(yaw), 0, -Math.sin(yaw));
    tmpMove.set(0, 0, 0);

    if (keys.has('KeyW') || keys.has('ArrowUp')) tmpMove.add(tmpFwd);
    if (keys.has('KeyS') || keys.has('ArrowDown')) tmpMove.sub(tmpFwd);
    if (keys.has('KeyD') || keys.has('ArrowRight')) tmpMove.add(tmpRight);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) tmpMove.sub(tmpRight);

    const isMoving = tmpMove.lengthSq() > 0;
    if (isSprinting && isMoving) stamina = Math.max(0, stamina - dt * 22);
    else stamina = Math.min(100, stamina + dt * 14);

    const moveSpeed = isSneaking ? 2.5 : isAiming ? 2.8 : isSprinting ? 8.2 : 4.9;
    if (isMoving) {
      tmpMove.normalize().multiplyScalar(moveSpeed * dt);
      if (!isBlocked(playerPos.x + tmpMove.x, playerPos.z)) playerPos.x += tmpMove.x;
      if (!isBlocked(playerPos.x, playerPos.z + tmpMove.z)) playerPos.z += tmpMove.z;
      bobPhase += dt * (isSprinting ? 14 : isSneaking ? 6 : 9.5);
    }

    const eyeHeight = isSneaking ? 1.12 : 1.72;
    const groundY = getWalkableHeight(playerPos.x, playerPos.z);

    if (grounded && keys.has('Space')) {
      velY = 7.4;
      grounded = false;
    }

    velY -= 21.0 * dt;
    playerPos.y += velY * dt;

    if (playerPos.y <= groundY + eyeHeight) {
      playerPos.y = groundY + eyeHeight;
      velY = 0;
      grounded = true;
      if (isMoving && groundY < WATER_LEVEL + 0.08) {
        wadeSplashTimer -= dt;
        if (wadeSplashTimer <= 0) {
          wadeSplashTimer = 0.26;
          boat?.spawnSplash(playerPos.x, WATER_LEVEL, playerPos.z, 2, 1.3);
        }
      }
    } else {
      grounded = false;
    }

    const fMm = getFocalLengthMm(gear);
    const bobOffset = isMoving && grounded && !isAiming ? Math.sin(bobPhase) * (isSprinting ? 0.065 : 0.035) : 0;
    const swayAmt = isAiming ? Math.max(0, fMm / 120 - 0.35) * 0.0014 * (gear.swayMult || 1.0) : 0;
    const swayYaw = Math.sin(elapsed * 1.9) * swayAmt;
    const swayPitch = Math.cos(elapsed * 1.4) * swayAmt;

    if (!isAiming && (viewMode === 'third' || viewMode === 'wide')) {
      const distBack = viewMode === 'wide' ? 6.4 : 3.6;
      const heightUp = viewMode === 'wide' ? 2.4 : 1.05;
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);
      const camX = playerPos.x - fx * distBack;
      const camZ = playerPos.z - fz * distBack;
      const minY = getWalkableHeight(camX, camZ) + 0.55;
      const camY = Math.max(minY, playerPos.y + heightUp - Math.sin(pitch) * 1.6);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(playerPos.x + fx * 1.2, playerPos.y - 0.15, playerPos.z + fz * 1.2);
    } else {
      camera.position.set(playerPos.x, playerPos.y + bobOffset, playerPos.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.set(pitch + swayPitch, yaw + swayYaw, 0);
    }

    if (!skipFov) {
      const targetFov = isAiming ? getAimFov(fMm) : isSprinting && isMoving ? 74 : baseFov;
      setFovSmooth(targetFov, dt, 10);
    }
    camera.updateMatrixWorld();

    playerState.isDriving = false;
    playerState.isBoating = false;
    playerState.isSittingAnim = false;
    playerState.carState = null;
    playerState.boatState = null;
    playerState.isSneaking = isSneaking;
    playerState.isSprinting = isSprinting && isMoving;
    playerState.isAiming = isAiming;
    playerState.isMovingOnFoot = isMoving && grounded;
    playerState.stamina = stamina;
    playerState.surface = getSurfaceType(playerPos.x, playerPos.z);
    playerState.nearby = getNearbyInteractable();
    playerState.focalMm = fMm;
    playerState.targetAnimal = isAiming ? findCenteredAnimal(gear.afBonus || 0) : null;
    return playerState;
  }

  function findCenteredAnimal(afBonus = 0) {
    let best = null;
    let bestScore = Infinity;

    for (const a of wildlifeRef.animals) {
      if (!a.group.visible) continue;
      tmpCenter.copy(a.group.position);
      tmpCenter.y += a.centerOffset;
      const dist = camera.position.distanceTo(tmpCenter);
      if (dist > 140) continue;

      const ndc = tmpCenter.project(camera);
      if (!Number.isFinite(ndc.z) || ndc.z > 1 || ndc.z < -1) continue;
      const screenDist = Math.hypot(ndc.x, ndc.y);

      if (screenDist < 0.24 + afBonus && screenDist < bestScore) {
        bestScore = screenDist;
        best = { animal: a, dist, screenDist };
      }
    }
    return best;
  }

  function evaluateShot(timePreset, gear) {
    camera.updateMatrixWorld();
    let best = null;
    let bestPoints = 0;

    for (const a of wildlifeRef.animals) {
      if (!a.group.visible) continue;
      tmpCenter.copy(a.group.position);
      tmpCenter.y += a.centerOffset;
      const dist = camera.position.distanceTo(tmpCenter);
      if (dist > 125) continue;

      const ndc = tmpCenter.project(camera);
      if (!Number.isFinite(ndc.z) || ndc.z > 1 || ndc.z < -1) continue;
      const screenDist = Math.hypot(ndc.x, ndc.y);
      if (Math.abs(ndc.x) > 0.72 || Math.abs(ndc.y) > 0.72) continue;

      const centerScore = Math.max(0, 1 - screenDist / 0.7) * 120;
      const fMm = getFocalLengthMm(gear);
      const apparentDist = dist / Math.max(0.6, fMm / 42);
      let sizeScore = 0;
      if (apparentDist < 3.5) sizeScore = 95;
      else if (apparentDist < 10) sizeScore = 135;
      else if (apparentDist < 20) sizeScore = 85;
      else sizeScore = 40;

      let bonus = 30 + (gear.sharpnessBonus || 0);
      if (
        a.behaviorLabel.includes('Looking') ||
        a.behaviorLabel.includes('Dipping') ||
        a.behaviorLabel.includes('Singing') ||
        a.behaviorLabel.includes('Surveying') ||
        a.behaviorLabel.includes('Soaring') ||
        a.behaviorLabel.includes('Peering') ||
        a.behaviorLabel.includes('Filtering') ||
        a.behaviorLabel.includes('Sweeping') ||
        a.behaviorLabel.includes('Flight') ||
        a.behaviorLabel.includes('Stalking') ||
        a.behaviorLabel.includes('Chasing') ||
        a.behaviorLabel.includes('Feeding') ||
        a.behaviorLabel.includes('Diving') ||
        a.behaviorLabel.includes('Catching') ||
        a.behaviorLabel.includes('Hunting') ||
        a.behaviorLabel.includes('Calling')
      ) {
        bonus += 55;
      }
      if (timePreset.id === 'golden' || timePreset.id === 'dusk') bonus += 35;
      if (a.rarity === 'Rare') bonus += 60;
      else if (a.rarity === 'Uncommon') bonus += 25;

      const total = Math.round(centerScore + sizeScore + bonus);
      if (total > bestPoints) {
        bestPoints = total;
        const stars = total >= 275 ? 3 : total >= 180 ? 2 : 1;
        const starMult = stars === 3 ? 1.85 : stars === 2 ? 1.35 : 1.0;
        const sensorMult = gear.payoutMult || (gear.fullFrame ? 1.3 : 1.0);
        const payout = Math.round(a.basePay * starMult * sensorMult);

        best = {
          animal: a,
          points: total,
          stars,
          payout,
          behavior: a.behaviorLabel,
        };
      }
    }

    return best;
  }

  function setWorldRefs(newWorld, newWildlife) {
    worldRef = newWorld;
    wildlifeRef = newWildlife;
  }

  function teleportTo(pos, newYaw = 0) {
    isDriving = false;
    isBoating = false;
    isAiming = false;
    zoomLevel = 1;
    sitState = 'standing';
    velY = 0;
    grounded = true;
    playerPos.copy(pos);
    yaw = newYaw;
    pitch = -0.04;
    camera.fov = baseFov;
    camera.updateProjectionMatrix();
    camera.position.copy(playerPos);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(pitch, yaw, 0);
  }

  function cycleViewMode() {
    if (viewMode === 'first') viewMode = 'third';
    else if (viewMode === 'third') viewMode = 'wide';
    else viewMode = 'first';
    return viewMode;
  }

  return {
    playerPos,
    keys,
    get isDriving() {
      return isDriving;
    },
    get isBoating() {
      return isBoating;
    },
    get viewMode() {
      return viewMode;
    },
    getYaw: () => yaw,
    setWorldRefs,
    teleportTo,
    setAiming,
    setDriving,
    setBoating,
    toggleCarCam,
    cycleViewMode,
    adjustZoom,
    onMouseMove,
    restoreStamina,
    startSitAtLaptop,
    standUpFromLaptop,
    update,
    evaluateShot,
  };
}
