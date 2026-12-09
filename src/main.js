import * as THREE from 'three';
import {
  BIOMES,
  createWorld,
  getActiveBiomeId,
  setActiveBiomeId,
  TIME_PRESETS,
} from './world.js';
import { createWildlife, SPECIES_CATALOG } from './wildlife.js';
import { createCar } from './car.js';
import { createPlayer } from './player.js';
import { createAudio } from './audio.js';
import { buildSpeciesCard, computeGearStats, renderLaptopContent } from './laptop.js';

const STORAGE_KEY = 'meadowsnap_save_v3';

// DOM Elements
const container = document.getElementById('game-container');
const startScreen = document.getElementById('start-screen');
const btnStart = document.getElementById('btn-start');
const pauseOverlay = document.getElementById('pause-overlay');
const btnResume = document.getElementById('btn-resume');
const btnResetSave = document.getElementById('btn-reset-save');

const hud = document.getElementById('hud');
const walkDot = document.getElementById('walk-dot');
const viewfinder = document.getElementById('viewfinder');
const vfReticle = document.getElementById('vf-reticle');
const vfTargetName = document.getElementById('vf-target-name');
const vfLens = document.getElementById('vf-lens');
const vfTimeBadge = document.getElementById('vf-time-badge');
const shutterFlash = document.getElementById('shutter-flash');

const speciesCountEl = document.getElementById('species-count');
const creditsDisplay = document.getElementById('credits-display');
const stancePill = document.getElementById('stance-pill');
const stanceIndicator = document.getElementById('stance-indicator');
const staminaFill = document.getElementById('stamina-fill');
const timePillTop = document.getElementById('time-pill-top');
const timeLabel = document.getElementById('time-label');
const biomeLabel = document.getElementById('biome-label');

const interactPrompt = document.getElementById('interact-prompt');
const interactLabel = document.getElementById('interact-label');
const drivingHud = document.getElementById('driving-hud');
const carSpeedEl = document.getElementById('car-speed');
const lightsStateEl = document.getElementById('lights-state');
const controlsHint = document.getElementById('controls-hint');

// Mobile Touch Controls DOM
const isTouchDevice =
  window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const mobileControls = document.getElementById('mobile-controls');
const touchLookZone = document.getElementById('touch-look-zone');
const touchJoyZone = document.getElementById('touch-joy-zone');
const touchJoyStick = document.getElementById('touch-joy-stick');
const mBtnInteract = document.getElementById('m-btn-interact');
const mZoomRow = document.getElementById('m-zoom-row');
const mCarRow = document.getElementById('m-car-row');
const mBtnZoomIn = document.getElementById('m-btn-zoom-in');
const mBtnZoomOut = document.getElementById('m-btn-zoom-out');
const mBtnLights = document.getElementById('m-btn-lights');
const mBtnCam = document.getElementById('m-btn-cam');
const mBtnSneak = document.getElementById('m-btn-sneak');
const mBtnJump = document.getElementById('m-btn-jump');
const mBtnAim = document.getElementById('m-btn-aim');
const mBtnSnap = document.getElementById('m-btn-snap');

const btnGuide = document.getElementById('btn-guide');
const pocketGuide = document.getElementById('pocket-guide');
const pocketTravelBar = document.getElementById('pocket-travel-bar');
const pocketGrid = document.getElementById('pocket-grid');
const btnClosePocket = document.getElementById('btn-close-pocket');

// Windows-Like Laptop DOM
const laptopModal = document.getElementById('laptop-modal');
const winWindow = document.getElementById('win-window');
const winTitle = document.getElementById('win-title');
const winMin = document.getElementById('win-min');
const winMax = document.getElementById('win-max');
const winCloseApp = document.getElementById('win-close-app');
const winStartMenu = document.getElementById('win-start-menu');
const btnWinStart = document.getElementById('btn-win-start');
const btnCloseLaptop = document.getElementById('btn-close-laptop');
const btnStandupTb = document.getElementById('btn-standup-tb');
const tbTime = document.getElementById('tb-time');
const laptopGallery = document.getElementById('laptop-gallery');
const laptopLocations = document.getElementById('laptop-locations');
const laptopShop = document.getElementById('laptop-shop');
const laptopStats = document.getElementById('laptop-stats');
const laptopCredits = document.getElementById('laptop-credits');
const laptopDiscovered = document.getElementById('laptop-discovered');

const restModal = document.getElementById('rest-modal');
const btnCancelRest = document.getElementById('btn-cancel-rest');

const photoToast = document.getElementById('photo-toast');
const toastImg = document.getElementById('toast-img');
const toastSpecies = document.getElementById('toast-species');
const toastStars = document.getElementById('toast-stars');
const toastSubtitle = document.getElementById('toast-subtitle');
const toastNew = document.getElementById('toast-new');

// Scene Setup (preserveDrawingBuffer: false for fast GPU swap-chain)
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

// Offscreen Thumbnail Canvas (prevents full-res readPixels stalls & localStorage quota overflow)
const thumbCanvas = document.createElement('canvas');
thumbCanvas.width = 480;
thumbCanvas.height = 270;
const thumbCtx = thumbCanvas.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 650);

function createEnvMap() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0.0, '#4c8bc9');
  g.addColorStop(0.45, '#cbe6f5');
  g.addColorStop(0.52, '#628a4f');
  g.addColorStop(1.0, '#2b4228');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(tex);
  tex.dispose();
  pmrem.dispose();
  return envRT.texture;
}
scene.environment = createEnvMap();
scene.environmentIntensity = 0.65;

let world = createWorld(scene, 'valley');
let wildlife = createWildlife(scene, world);
const car = createCar(scene, world);
const player = createPlayer(camera, world, wildlife, car);
const audio = createAudio();

function sanitizeAlbum(rawAlbum) {
  const clean = {};
  if (!rawAlbum || typeof rawAlbum !== 'object') return clean;
  for (const s of SPECIES_CATALOG) {
    const entry = rawAlbum[s.id];
    if (entry && typeof entry === 'object' && typeof entry.photo === 'string' && entry.photo.startsWith('data:image/')) {
      clean[s.id] = {
        photo: entry.photo,
        points: Math.max(0, Math.round(Number(entry.points) || 0)),
        stars: Math.max(0, Math.min(3, Math.round(Number(entry.stars) || 0))),
        payout: Math.max(0, Math.round(Number(entry.payout) || 0)),
        behavior: String(entry.behavior || ''),
      };
    }
  }
  return clean;
}

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const ownedGear = Array.isArray(parsed.ownedGear) ? parsed.ownedGear.filter((g) => typeof g === 'string') : [];
      const ownedBodies = Array.isArray(parsed.ownedBodies) ? parsed.ownedBodies : ['canmon_r70'];
      const ownedLenses = Array.isArray(parsed.ownedLenses) ? parsed.ownedLenses : ['canmon_24_105'];
      if (ownedGear.includes('fullFrame') && !ownedBodies.includes('somy_a7c')) ownedBodies.push('somy_a7c');
      if (ownedGear.includes('lens200') && !ownedLenses.includes('nikom_70_200')) ownedLenses.push('nikom_70_200');
      if (ownedGear.includes('lens400') && !ownedLenses.includes('somy_100_400')) ownedLenses.push('somy_100_400');

      return {
        credits: Math.max(0, Math.round(Number(parsed.credits) || 0)),
        ownedGear,
        ownedBodies,
        ownedLenses,
        equippedBody: typeof parsed.equippedBody === 'string' ? parsed.equippedBody : 'canmon_r70',
        equippedLens: typeof parsed.equippedLens === 'string' ? parsed.equippedLens : 'canmon_24_105',
        cameraFinish: typeof parsed.cameraFinish === 'string' ? parsed.cameraFinish : 'canmon_black',
        album: sanitizeAlbum(parsed.album),
      };
    }
  } catch {
    // ignore
  }
  return {
    credits: 0,
    ownedGear: [],
    ownedBodies: ['canmon_r70'],
    ownedLenses: ['canmon_24_105'],
    equippedBody: 'canmon_r70',
    equippedLens: 'canmon_24_105',
    cameraFinish: 'canmon_black',
    album: {},
  };
}

let saveState = loadSave();
let cachedGear = computeGearStats(saveState);

function persistSave() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveState));
  } catch {
    // ignore
  }
}

let hasStarted = false;
let renderedOnce = false;
let timeIndex = 1;
let isAiming = false;
let activeModal = null; // 'laptop' | 'rest' | 'pocket' | 'sitting' | null
let activeWinApp = 'photos';
let toastTimer = null;
let flashTimer = null;
let currentNearby = null;

// HUD Dirty-Check Cache
let lastStamina = -1;
let lastStance = '';
let lastSpeed = -1;
let lastLights = '';
let lastNearbyText = '';
let lastLensText = '';
let lastTargetText = '';

function setTimeOfDay(idx) {
  timeIndex = idx;
  const preset = TIME_PRESETS[timeIndex];
  world.applyTimePreset(preset);
  timeLabel.textContent = preset.label;
  vfTimeBadge.textContent = preset.label;
  tbTime.textContent = preset.label;
}

function updateHudStats() {
  speciesCountEl.textContent = String(Object.keys(saveState.album).length);
  creditsDisplay.textContent = `$${saveState.credits}`;
}

function lockCursor() {
  if (isTouchDevice) {
    pauseOverlay.classList.add('hidden');
    return;
  }
  try {
    const p = renderer.domElement.requestPointerLock?.();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (hasStarted && !activeModal) {
          pauseOverlay.classList.remove('hidden');
        }
      });
    }
  } catch {
    if (hasStarted && !activeModal) {
      pauseOverlay.classList.remove('hidden');
    }
  }
}

function unlockCursor() {
  if (document.pointerLockElement) {
    document.exitPointerLock?.();
  }
}

function openModal(name) {
  activeModal = name;
  player.keys.clear();
  player.setTouchMove(0, 0);
  joyTouchId = null;
  lookTouchId = null;
  if (touchJoyStick) touchJoyStick.style.transform = 'translate(0px, 0px)';
  audio.silenceEngine();
  if (isAiming) toggleAim(false);
  unlockCursor();

  pauseOverlay.classList.add('hidden');
  laptopModal.classList.add('hidden');
  restModal.classList.add('hidden');
  pocketGuide.classList.add('hidden');

  if (name === 'laptop') {
    selectWinApp(activeWinApp);
    laptopModal.classList.remove('hidden');
  } else if (name === 'rest') {
    restModal.classList.remove('hidden');
  } else if (name === 'pocket') {
    renderPocketGuide();
    pocketGuide.classList.remove('hidden');
  }
}

function closeModalsAndResume() {
  player.keys.clear();
  if (activeModal === 'laptop') {
    laptopModal.classList.add('hidden');
    activeModal = 'sitting';
    // Attempt synchronous lock during button click gesture; if browser blocks, show pause on stand complete
    lockCursor();
    player.standUpFromLaptop(() => {
      activeModal = null;
      if (document.pointerLockElement !== renderer.domElement) {
        pauseOverlay.classList.remove('hidden');
      }
    });
    return;
  }
  activeModal = null;
  restModal.classList.add('hidden');
  pocketGuide.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  lockCursor();
}

function selectWinApp(appId) {
  activeWinApp = appId;
  winWindow.classList.remove('hidden');
  winStartMenu.classList.add('hidden');
  document.querySelectorAll('.tb-btn.app-pin').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.app === appId);
  });
  refreshLaptopUI();
}

function switchBiome(biomeId) {
  if (biomeId === getActiveBiomeId()) return;
  const biome = BIOMES.find((b) => b.id === biomeId) || BIOMES[0];

  if (isAiming) toggleAim(false);
  setActiveBiomeId(biome.id);
  wildlife.dispose();
  world.dispose();

  world = createWorld(scene, biome.id);
  world.applyTimePreset(TIME_PRESETS[timeIndex]);
  wildlife = createWildlife(scene, world);

  car.setWorld(world);
  car.teleportTo(biome.carPos, biome.carHeading);

  player.setWorldRefs(world, wildlife);
  player.teleportTo(biome.spawnPos, biome.spawnYaw);

  biomeLabel.textContent = biome.name;
  lastNearbyText = '';
  lastTargetText = '';
  lastSpeed = -1;
  renderedOnce = false;

  activeModal = null;
  player.keys.clear();
  laptopModal.classList.add('hidden');
  pocketGuide.classList.add('hidden');
  restModal.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  audio.playRestChime();
  lockCursor();
}

function refreshLaptopUI() {
  renderLaptopContent({
    state: saveState,
    activeApp: activeWinApp,
    activeBiomeId: getActiveBiomeId(),
    galleryEl: laptopGallery,
    locationsEl: laptopLocations,
    shopEl: laptopShop,
    statsEl: laptopStats,
    creditsEl: laptopCredits,
    discoveredEl: laptopDiscovered,
    windowTitleEl: winTitle,
    onSelectBiome: (id) => switchBiome(id),
    onBuy: (item) => {
      if (saveState.credits >= item.price && !saveState.ownedGear.includes(item.id)) {
        saveState.credits -= item.price;
        saveState.ownedGear.push(item.id);
        cachedGear = computeGearStats(saveState);
        persistSave();
        updateHudStats();
        audio.playPurchaseChime();
        refreshLaptopUI();
      }
    },
    onBuyBody: (body) => {
      if (saveState.credits >= body.price && !saveState.ownedBodies.includes(body.id)) {
        saveState.credits -= body.price;
        saveState.ownedBodies.push(body.id);
        saveState.equippedBody = body.id;
        cachedGear = computeGearStats(saveState);
        persistSave();
        updateHudStats();
        audio.playPurchaseChime();
        refreshLaptopUI();
      }
    },
    onEquipBody: (bodyId) => {
      if (saveState.ownedBodies.includes(bodyId)) {
        saveState.equippedBody = bodyId;
        cachedGear = computeGearStats(saveState);
        persistSave();
        refreshLaptopUI();
      }
    },
    onBuyLens: (lens) => {
      if (saveState.credits >= lens.price && !saveState.ownedLenses.includes(lens.id)) {
        saveState.credits -= lens.price;
        saveState.ownedLenses.push(lens.id);
        saveState.equippedLens = lens.id;
        cachedGear = computeGearStats(saveState);
        persistSave();
        updateHudStats();
        audio.playPurchaseChime();
        refreshLaptopUI();
      }
    },
    onEquipLens: (lensId) => {
      if (saveState.ownedLenses.includes(lensId)) {
        saveState.equippedLens = lensId;
        cachedGear = computeGearStats(saveState);
        persistSave();
        refreshLaptopUI();
      }
    },
    onSelectFinish: (finishId) => {
      saveState.cameraFinish = finishId;
      cachedGear = computeGearStats(saveState);
      persistSave();
      refreshLaptopUI();
    },
  });
}

function renderPocketGuide() {
  pocketTravelBar.innerHTML = '';
  const lbl = document.createElement('span');
  lbl.className = 'pocket-travel-label';
  lbl.textContent = '✈️ Fast Travel Reserve:';
  pocketTravelBar.appendChild(lbl);
  const curBiome = getActiveBiomeId();
  for (const biome of BIOMES) {
    const isHere = biome.id === curBiome;
    const btn = document.createElement('button');
    btn.className = isHere ? 'btn-owned' : 'btn-primary';
    btn.disabled = isHere;
    btn.textContent = isHere
      ? `✓ ${biome.name}`
      : biome.id === 'dahariz'
      ? '🌴 Travel to Khor Al Dahariz (Salalah, Oman)'
      : '🌲 Return to Pinewood Cabin';
    if (!isHere) {
      btn.addEventListener('click', () => switchBiome(biome.id));
    }
    pocketTravelBar.appendChild(btn);
  }

  const timeSep = document.createElement('span');
  timeSep.className = 'pocket-travel-label';
  timeSep.style.marginLeft = '10px';
  timeSep.textContent = '🌅 Time:';
  pocketTravelBar.appendChild(timeSep);
  TIME_PRESETS.forEach((tp, idx) => {
    const tBtn = document.createElement('button');
    const active = idx === timeIndex;
    tBtn.className = active ? 'btn-owned' : 'btn-secondary';
    tBtn.disabled = active;
    tBtn.textContent = tp.label;
    if (!active) {
      tBtn.addEventListener('click', () => {
        setTimeOfDay(idx);
        audio.playRestChime();
        renderPocketGuide();
      });
    }
    pocketTravelBar.appendChild(tBtn);
  });

  pocketGrid.innerHTML = '';
  for (const species of SPECIES_CATALOG) {
    pocketGrid.appendChild(buildSpeciesCard(species, saveState.album[species.id]));
  }
}

function toggleAim(force) {
  if (activeModal) {
    isAiming = false;
    player.setAiming(false);
    viewfinder.classList.add('hidden');
    timePillTop.classList.remove('hidden');
    return;
  }
  isAiming = typeof force === 'boolean' ? force : !isAiming;
  player.setAiming(isAiming);
  viewfinder.classList.toggle('hidden', !isAiming);
  timePillTop.classList.toggle('hidden', isAiming);
  walkDot.classList.toggle('hidden', isAiming || player.isDriving);
}

function showToast({ photo, title, stars, subtitle, isNew }) {
  toastImg.src = photo;
  toastSpecies.textContent = title;
  toastStars.textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  toastSubtitle.textContent = subtitle;
  toastNew.classList.toggle('hidden', !isNew);

  // Restart pop-in animation cleanly
  photoToast.classList.add('hidden');
  void photoToast.offsetWidth;
  photoToast.classList.remove('hidden');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    photoToast.classList.add('hidden');
  }, 4200);
}

function takePhoto() {
  if (!isAiming || activeModal) return;

  audio.playShutter();
  shutterFlash.classList.add('flash');
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => shutterFlash.classList.remove('flash'), 75);

  // Render synchronously right before blitting so backbuffer is guaranteed valid without preserveDrawingBuffer
  renderer.render(scene, camera);
  thumbCtx.drawImage(renderer.domElement, 0, 0, thumbCanvas.width, thumbCanvas.height);
  const photoDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.76);

  const preset = TIME_PRESETS[timeIndex];
  const result = player.evaluateShot(preset, cachedGear);

  if (!result) {
    showToast({
      photo: photoDataUrl,
      title: 'Scenic Snapshot',
      stars: 0,
      subtitle: `${preset.label} • No wildlife in frame`,
      isNew: false,
    });
    return;
  }

  const { animal, points, stars, payout, behavior } = result;
  const existing = saveState.album[animal.speciesId];
  const isNew = !existing;

  const earned = isNew || points > existing.points ? payout : Math.max(4, Math.round(payout * 0.2));
  saveState.credits += earned;

  if (isNew || points > existing.points) {
    saveState.album[animal.speciesId] = {
      photo: photoDataUrl,
      points,
      stars,
      payout,
      behavior,
    };
  }

  persistSave();
  updateHudStats();
  if (isNew) audio.playDiscoveryChime();

  showToast({
    photo: photoDataUrl,
    title: animal.name,
    stars,
    subtitle: `${behavior} • +$${earned}`,
    isNew,
  });
}

function handleInteract() {
  if (!currentNearby || activeModal) return;

  if (currentNearby.id === 'laptop') {
    activeModal = 'sitting';
    player.keys.clear();
    if (isAiming) toggleAim(false);
    interactPrompt.classList.add('hidden');
    player.startSitAtLaptop(() => {
      openModal('laptop');
    });
  } else if (currentNearby.id === 'bed') {
    openModal('rest');
  } else if (currentNearby.id === 'enter_car') {
    if (isAiming) toggleAim(false);
    player.setDriving(true);
    audio.playDoorThud();
  } else if (currentNearby.id === 'exit_car') {
    if (isAiming) toggleAim(false);
    player.setDriving(false);
    audio.playDoorThud();
  }
}

// Pointer Lock Handling
document.addEventListener('pointerlockchange', () => {
  if (isTouchDevice) return;
  const locked = document.pointerLockElement === renderer.domElement;
  if (!locked && hasStarted && !activeModal) {
    player.keys.clear();
    audio.silenceEngine();
    pauseOverlay.classList.remove('hidden');
  } else if (locked) {
    pauseOverlay.classList.add('hidden');
  }
});

document.addEventListener('pointerlockerror', () => {
  if (isTouchDevice) return;
  if (hasStarted && !activeModal) {
    player.keys.clear();
    pauseOverlay.classList.remove('hidden');
  }
});

// Multi-Touch Mobile Joystick, Look Pad & Action Buttons
if (isTouchDevice) {
  mobileControls.classList.remove('hidden');
}

let joyTouchId = null;
let lookTouchId = null;
let lastLookX = 0;
let lastLookY = 0;
let mobileSneakActive = false;

function updateJoystickFromTouch(touch) {
  const rect = touchJoyZone.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxR = 42;
  let dx = touch.clientX - cx;
  let dy = touch.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  touchJoyStick.style.transform = `translate(${dx}px, ${dy}px)`;
  player.setTouchMove(dx / maxR, -dy / maxR);
}

touchJoyZone?.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (joyTouchId !== null) return;
  const t = e.changedTouches[0];
  joyTouchId = t.identifier;
  updateJoystickFromTouch(t);
}, { passive: false });

touchJoyZone?.addEventListener('touchmove', (e) => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      updateJoystickFromTouch(t);
      break;
    }
  }
}, { passive: false });

const resetJoystick = (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      joyTouchId = null;
      touchJoyStick.style.transform = 'translate(0px, 0px)';
      player.setTouchMove(0, 0);
      break;
    }
  }
};
touchJoyZone?.addEventListener('touchend', resetJoystick);
touchJoyZone?.addEventListener('touchcancel', resetJoystick);

touchLookZone?.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (lookTouchId !== null) return;
  const t = e.changedTouches[0];
  lookTouchId = t.identifier;
  lastLookX = t.clientX;
  lastLookY = t.clientY;
}, { passive: false });

touchLookZone?.addEventListener('touchmove', (e) => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      const dx = t.clientX - lastLookX;
      const dy = t.clientY - lastLookY;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
      if (!activeModal) player.onMouseMove(dx * 1.45, dy * 1.45);
      break;
    }
  }
}, { passive: false });

const resetLook = (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      lookTouchId = null;
      break;
    }
  }
};
touchLookZone?.addEventListener('touchend', resetLook);
touchLookZone?.addEventListener('touchcancel', resetLook);

mBtnAim?.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleAim();
});
mBtnSnap?.addEventListener('click', (e) => {
  e.stopPropagation();
  takePhoto();
});
mBtnZoomIn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (isAiming) player.adjustZoom(1, cachedGear);
});
mBtnZoomOut?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (isAiming) player.adjustZoom(-1, cachedGear);
});
mBtnSneak?.addEventListener('click', (e) => {
  e.stopPropagation();
  mobileSneakActive = !mobileSneakActive;
  player.setTouchSneak(mobileSneakActive);
  mBtnSneak.classList.toggle('active', mobileSneakActive);
});
mBtnInteract?.addEventListener('click', (e) => {
  e.stopPropagation();
  handleInteract();
});
mBtnLights?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (player.isDriving) {
    car.setHeadlights(!car.headlightsOn);
    lightsStateEl.textContent = car.headlightsOn ? 'ON' : 'OFF';
  }
});
mBtnCam?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (player.isDriving) player.toggleCarCam();
});
mBtnJump?.addEventListener('touchstart', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (player.isDriving) player.keys.add('MobileBrake');
  else player.keys.add('Space');
}, { passive: false });
mBtnJump?.addEventListener('touchend', (e) => {
  e.preventDefault();
  player.keys.delete('Space');
  player.keys.delete('MobileBrake');
}, { passive: false });
mBtnJump?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!player.isDriving) {
    player.keys.add('Space');
    setTimeout(() => player.keys.delete('Space'), 120);
  }
});

window.addEventListener('blur', () => {
  player.keys.clear();
  audio.silenceEngine();
});

btnStart.addEventListener('click', () => {
  hasStarted = true;
  startScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  audio.startAmbience();
  lockCursor();
});

btnResume.addEventListener('click', () => lockCursor());
pauseOverlay.addEventListener('click', (e) => {
  if (e.target === pauseOverlay) lockCursor();
});

btnResetSave.addEventListener('click', () => {
  saveState = {
    credits: 0,
    ownedGear: [],
    ownedBodies: ['canmon_r70'],
    ownedLenses: ['canmon_24_105'],
    equippedBody: 'canmon_r70',
    equippedLens: 'canmon_24_105',
    cameraFinish: 'canmon_black',
    album: {},
  };
  cachedGear = computeGearStats(saveState);
  persistSave();
  updateHudStats();
  lockCursor();
});

btnGuide.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!hasStarted || activeModal) return;
  openModal('pocket');
});

btnClosePocket.addEventListener('click', closeModalsAndResume);
btnCloseLaptop.addEventListener('click', closeModalsAndResume);
btnStandupTb.addEventListener('click', closeModalsAndResume);
btnCancelRest.addEventListener('click', closeModalsAndResume);

// Windows Desktop Events
document.querySelectorAll('.win-icon-btn, .start-app, .tb-btn.app-pin').forEach((el) => {
  el.addEventListener('click', () => selectWinApp(el.dataset.app));
});

btnWinStart.addEventListener('click', (e) => {
  e.stopPropagation();
  winStartMenu.classList.toggle('hidden');
});

winCloseApp.addEventListener('click', () => {
  winWindow.classList.add('hidden');
  document.querySelectorAll('.tb-btn.app-pin').forEach((b) => b.classList.remove('active'));
});

winMin.addEventListener('click', () => {
  winWindow.classList.add('hidden');
});

winMax.addEventListener('click', () => {
  winWindow.classList.toggle('maximized');
});

laptopModal.addEventListener('click', (e) => {
  if (!e.target.closest('#win-start-menu') && !e.target.closest('#btn-win-start')) {
    winStartMenu.classList.add('hidden');
  }
});

restModal.querySelectorAll('.rest-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    setTimeOfDay(Number(btn.dataset.time));
    player.restoreStamina();
    audio.playRestChime();
    closeModalsAndResume();
  });
});

window.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('mousedown', (e) => {
  if (!hasStarted || activeModal || isTouchDevice) return;

  if (document.pointerLockElement !== renderer.domElement) {
    if (e.target.closest('button')) return;
    lockCursor();
    return;
  }

  if (e.button === 2) {
    toggleAim();
  } else if (e.button === 0 && isAiming) {
    takePhoto();
  }
});

window.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === renderer.domElement && !activeModal) {
    player.onMouseMove(e.movementX, e.movementY);
  }
});

window.addEventListener(
  'wheel',
  (e) => {
    if (isAiming && !activeModal) {
      player.adjustZoom(e.deltaY < 0 ? 1 : -1, cachedGear);
    }
  },
  { passive: true }
);

window.addEventListener('keydown', (e) => {
  if (!hasStarted) return;

  if (e.code === 'Tab') {
    e.preventDefault();
    if (e.repeat) return;
    if (activeModal === 'pocket') closeModalsAndResume();
    else if (!activeModal) openModal('pocket');
    return;
  }

  if (activeModal) return;
  if (!pauseOverlay.classList.contains('hidden')) return;

  player.keys.add(e.code);

  if (e.repeat) return;

  if (e.code === 'KeyE') {
    handleInteract();
  } else if (e.code === 'KeyF') {
    toggleAim();
  } else if (e.code === 'KeyL' && player.isDriving) {
    car.setHeadlights(!car.headlightsOn);
    lightsStateEl.textContent = car.headlightsOn ? 'ON' : 'OFF';
  } else if (e.code === 'KeyV' && player.isDriving) {
    player.toggleCarCam();
  } else if ((e.code === 'Equal' || e.code === 'NumpadAdd') && isAiming) {
    player.adjustZoom(1, cachedGear);
  } else if ((e.code === 'Minus' || e.code === 'NumpadSubtract') && isAiming) {
    player.adjustZoom(-1, cachedGear);
  }
});

window.addEventListener('keyup', (e) => {
  player.keys.delete(e.code);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderedOnce = false;
});

updateHudStats();
setTimeOfDay(1);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const isPaused = !hasStarted || !pauseOverlay.classList.contains('hidden');
  const isModalBlocking = activeModal === 'laptop' || activeModal === 'rest' || activeModal === 'pocket';

  // Skip heavy world/wildlife/GPU render behind static full-screen modals after initial frame
  if ((isPaused || isModalBlocking) && renderedOnce) {
    return;
  }
  renderedOnce = true;

  const pState = player.update(dt, elapsed, cachedGear);
  const carSpeed = pState.carState ? pState.carState.speedKmh / 3.6 : 0;

  wildlife.update(
    dt,
    elapsed,
    player.playerPos,
    pState.isSneaking,
    cachedGear.stealthMult,
    car.carGroup.position,
    carSpeed,
    TIME_PRESETS[timeIndex].id
  );
  world.update(dt, elapsed, player.playerPos);
  audio.update(dt, {
    isDriving: pState.isDriving,
    carSpeed,
    carRpm: pState.carState ? pState.carState.rpm : 0,
    isMovingOnFoot: pState.isMovingOnFoot,
    isSprinting: pState.isSprinting,
    isSneaking: pState.isSneaking,
    surface: pState.surface,
  });

  // Dirty-checked HUD Updates (GPU transform for stamina, minimal DOM writes)
  const staminaRounded = Math.round(pState.stamina * 2) / 2;
  if (staminaRounded !== lastStamina) {
    lastStamina = staminaRounded;
    staminaFill.style.transform = `scaleX(${staminaRounded / 100})`;
  }

  stancePill.classList.toggle('sneaking', pState.isSneaking);
  stancePill.classList.toggle('sprinting', pState.isSprinting);

  let nextStance = 'Standing';
  if (pState.isDriving) {
    nextStance = pState.isAiming ? '📷 Shooting from 4x4' : '🚙 Driving 4x4';
    drivingHud.classList.toggle('hidden', pState.isAiming);
    controlsHint.classList.add('hidden');
    walkDot.classList.add('hidden');
    if (pState.carState.speedKmh !== lastSpeed) {
      lastSpeed = pState.carState.speedKmh;
      carSpeedEl.textContent = String(lastSpeed);
    }
    const nextLights = pState.carState.headlightsOn ? 'ON' : 'OFF';
    if (nextLights !== lastLights) {
      lastLights = nextLights;
      lightsStateEl.textContent = nextLights;
    }
  } else {
    drivingHud.classList.add('hidden');
    controlsHint.classList.toggle('hidden', pState.isSittingAnim || pState.isAiming);
    walkDot.classList.toggle('hidden', pState.isAiming || pState.isSittingAnim);
    nextStance = pState.isSittingAnim
      ? '💺 Sitting at Desk'
      : pState.isSneaking
      ? '🐾 Sneaking'
      : pState.isSprinting
      ? '🏃 Sprinting'
      : 'Standing';
  }
  if (nextStance !== lastStance) {
    lastStance = nextStance;
    stanceIndicator.textContent = nextStance;
  }

  currentNearby = pState.nearby;
  if (currentNearby && !pState.isDriving && !pState.isAiming && !activeModal) {
    interactPrompt.classList.remove('hidden');
    if (currentNearby.label !== lastNearbyText) {
      lastNearbyText = currentNearby.label;
      interactLabel.textContent = lastNearbyText;
    }
  } else {
    interactPrompt.classList.add('hidden');
  }

  if (isTouchDevice) {
    const showTouch = hasStarted && !activeModal && !pState.isSittingAnim;
    mobileControls.classList.toggle('hidden', !showTouch);
    mBtnSnap.classList.toggle('hidden', !pState.isAiming);
    mZoomRow.classList.toggle('hidden', !pState.isAiming);
    mCarRow.classList.toggle('hidden', !pState.isDriving || pState.isAiming);
    mBtnSneak.classList.toggle('hidden', pState.isDriving);
    mBtnJump.textContent = pState.isDriving ? '🛑 Brake' : '⬆ Jump';
    mBtnAim.textContent = pState.isAiming ? '✕ Lower' : '📷 Aim';
    if (currentNearby && !activeModal) {
      mBtnInteract.classList.remove('hidden');
      mBtnInteract.textContent = currentNearby.label;
    } else {
      mBtnInteract.classList.add('hidden');
    }
  }

  if (pState.isAiming) {
    const lensStr = `${cachedGear.body.name} • ${pState.focalMm}mm ${cachedGear.aperture}`;
    if (lensStr !== lastLensText) {
      lastLensText = lensStr;
      vfLens.textContent = lensStr;
    }
    const nextTarget = pState.targetAnimal
      ? `${pState.targetAnimal.animal.name} • ${pState.targetAnimal.animal.behaviorLabel}`
      : '';
    vfReticle.classList.toggle('locked', !!pState.targetAnimal);
    if (nextTarget !== lastTargetText) {
      lastTargetText = nextTarget;
      vfTargetName.textContent = nextTarget;
    }
  }

  renderer.render(scene, camera);
}

animate();
