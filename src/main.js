import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  BIOMES,
  createWorld,
  DAHARIZ_ROAD_POINTS,
  DARBAT_ROAD_POINTS,
  getActiveBiomeId,
  getTerrainHeight,
  MAIN_ROAD_POINTS,
  POND_CENTER,
  POND_RADIUS,
  setActiveBiomeId,
  TIME_PRESETS,
  VALLEY_ROAD_POINTS,
  WEATHER_MODES,
  WORLD_RADIUS,
} from './world.js';
import { createWildlife, SPECIES_CATALOG } from './wildlife.js';
import { createCar } from './car.js';
import { createBoat } from './boat.js';
import { createPlayer } from './player.js';
import { createAudio } from './audio.js';
import { createDrone } from './drone.js';
import { createTrailCameras } from './trailcam.js';
import { createCamoHide } from './hide.js';
import { evaluateMissions } from './missions.js';
import { buildSpeciesCard, computeGearStats, renderLaptopContent } from './laptop.js';
import { APPEARANCE_OPTIONS, createAvatar, DEFAULT_APPEARANCE } from './avatar.js';
import { createMultiplayer } from './multiplayer.js?v=wss3';
import { ico } from './icons.js';

const STORAGE_KEY = 'meadowsnap_save_v3';

// DOM Elements
const container = document.getElementById('game-container');
const startScreen = document.getElementById('start-screen');
const loadingScreen = document.getElementById('loading-screen');
const loadingFill = document.getElementById('loading-fill');
const loadingStatus = document.getElementById('loading-status');
const btnStart = document.getElementById('btn-start');
const btnInstallApp = document.getElementById('btn-install-app');
const installTip = document.getElementById('install-tip');
const pauseOverlay = document.getElementById('pause-overlay');
const btnResume = document.getElementById('btn-resume');
const btnResetSave = document.getElementById('btn-reset-save');
const pauseSpeciesEl = document.getElementById('pause-species');
const pauseCreditsEl = document.getElementById('pause-credits');
const pauseBiomeEl = document.getElementById('pause-biome');
const pauseTimeEl = document.getElementById('pause-time');
const btnPauseWeather = document.getElementById('btn-pause-weather');
const btnPauseRadar = document.getElementById('btn-pause-radar');
const btnPauseAudio = document.getElementById('btn-pause-audio');
const btnPauseQuality = document.getElementById('btn-pause-quality');
const btnPauseExport = document.getElementById('btn-pause-export');
const btnPauseImport = document.getElementById('btn-pause-import');
const btnPauseGuide = document.getElementById('btn-pause-guide');
const btnPauseCoop = document.getElementById('btn-pause-coop');
const btnStartCoop = document.getElementById('btn-start-coop');
const btnCoopHud = document.getElementById('btn-coop-hud');
const coopHudLabel = document.getElementById('coop-hud-label');
const coopModal = document.getElementById('coop-modal');
const btnCloseCoop = document.getElementById('btn-close-coop');
const coopNameInput = document.getElementById('coop-name-input');
const btnCoopHost = document.getElementById('btn-coop-host');
const coopRoomBox = document.getElementById('coop-room-box');
const coopCodeDisplay = document.getElementById('coop-code-display');
const btnCoopCopyCode = document.getElementById('btn-coop-copy-code');
const btnCoopCopyLink = document.getElementById('btn-coop-copy-link');
const btnCoopLeave = document.getElementById('btn-coop-leave');
const coopJoinInput = document.getElementById('coop-join-input');
const btnCoopJoin = document.getElementById('btn-coop-join');
const coopStatusText = document.getElementById('coop-status-text');
const coopRosterEl = document.getElementById('coop-roster');
const coopChatLogEl = document.getElementById('coop-chat-log');
const coopChatInput = document.getElementById('coop-chat-input');
const btnCoopSend = document.getElementById('btn-coop-send');
const coopFeedEl = document.getElementById('coop-feed');
const phoneModal = document.getElementById('phone-modal');
const btnPhoneHud = document.getElementById('btn-phone-hud');
const tbtnPhone = document.getElementById('tbtn-phone');
const btnMobilePause = document.getElementById('btn-mobile-pause');
const tbtnMore = document.getElementById('tbtn-more');
const touchGearDrawer = document.getElementById('touch-gear-drawer');
const touchDriveRow = document.getElementById('touch-drive-row');
const tbtnGas = document.getElementById('tbtn-gas');
const tbtnBrake = document.getElementById('tbtn-brake');
const tbtnLights = document.getElementById('tbtn-lights');
const btnClosePhone = document.getElementById('btn-close-phone');
const phoneHome = document.getElementById('phone-home');
const phoneAppView = document.getElementById('phone-app-view');
const btnPhoneBack = document.getElementById('btn-phone-back');
const phoneAppTitle = document.getElementById('phone-app-title');
const phoneAppBody = document.getElementById('phone-app-body');
const phoneTimeStr = document.getElementById('phone-time-str');
const phoneBiomeName = document.getElementById('phone-biome-name');
const phoneStatsSub = document.getElementById('phone-stats-sub');
const phoneIsland = document.getElementById('phone-island');
const phoneCompassLine = document.getElementById('phone-compass-line');
const btnPhoneTorch = document.getElementById('btn-phone-torch');

function setLoadStep(pct, txt) {
  if (loadingFill) loadingFill.style.width = `${pct}%`;
  if (loadingStatus && txt) loadingStatus.textContent = txt;
}

const hud = document.getElementById('hud');
const walkDot = document.getElementById('walk-dot');
const viewfinder = document.getElementById('viewfinder');
const vfReticle = document.getElementById('vf-reticle');
const vfTargetName = document.getElementById('vf-target-name');
const vfLens = document.getElementById('vf-lens');
const vfApertureEl = document.getElementById('vf-aperture');
const vfLevelBar = document.querySelector('#vf-level .vf-level-bar');
const vfTimeBadge = document.getElementById('vf-time-badge');
const shutterFlash = document.getElementById('shutter-flash');

const speciesCountEl = document.getElementById('species-count');
const creditsDisplay = document.getElementById('credits-display');
const stancePill = document.getElementById('stance-pill');
const stanceIndicator = document.getElementById('stance-indicator');
const staminaFill = document.getElementById('stamina-fill');
const timePillTop = document.getElementById('time-pill-top');
const timeLabel = document.getElementById('time-label');
const weatherLabel = document.getElementById('weather-label');
const biomeLabel = document.getElementById('biome-label');

const interactPrompt = document.getElementById('interact-prompt');
const interactLabel = document.getElementById('interact-label');
const drivingHud = document.getElementById('driving-hud');
const carSpeedEl = document.getElementById('car-speed');
const lightsStateEl = document.getElementById('lights-state');
const controlsHint = document.getElementById('controls-hint');
const trailCamCountEl = document.getElementById('trailcam-count');
const trailCamToast = document.getElementById('trailcam-toast');
const oobWarningEl = document.getElementById('oob-warning');
const oobTextEl = document.getElementById('oob-text');
const SOFT_BOUND_RADIUS = WORLD_RADIUS - 32;
const OOB_RETURN_DELAY = 2.0;
let oobTimer = 0;
const binocularsOverlay = document.getElementById('binoculars-overlay');
const binocTargetEl = document.getElementById('binoc-target');

// Drone FPV HUD DOM
const droneHud = document.getElementById('drone-hud');
const droneAltEl = document.getElementById('drone-alt');
const droneSpdEl = document.getElementById('drone-spd');
const droneDistEl = document.getElementById('drone-dist');
const droneBatEl = document.getElementById('drone-bat');
const droneBatBadge = document.getElementById('drone-bat-badge');
const vfFilterEl = document.getElementById('vf-filter');
const droneFilterEl = document.getElementById('drone-filter');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

// Mobile-Only Touch Controls DOM
const mobileControlsEl = document.getElementById('mobile-controls');
const touchJoystickEl = document.getElementById('touch-joystick');
const touchJoystickKnob = document.getElementById('touch-joystick-knob');
const touchDroneRow = document.getElementById('touch-drone-row');
const tbtnView = document.getElementById('tbtn-view');
const tbtnTripod = document.getElementById('tbtn-tripod');
const tbtnWhistle = document.getElementById('tbtn-whistle');
const tbtnSneak = document.getElementById('tbtn-sneak');
const tbtnHide = document.getElementById('tbtn-hide');
const tbtnTrailCam = document.getElementById('tbtn-trailcam');
const tbtnDrone = document.getElementById('tbtn-drone');
const tbtnFilter = document.getElementById('tbtn-filter');
const tbtnDroneUp = document.getElementById('tbtn-drone-up');
const tbtnDroneDown = document.getElementById('tbtn-drone-down');
const tbtnDroneReturn = document.getElementById('tbtn-drone-return');
const tbtnInteract = document.getElementById('tbtn-interact');
const tbtnCam = document.getElementById('tbtn-cam');
const tbtnSnap = document.getElementById('tbtn-snap');

function detectMobileTouch() {
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent || '');
  const onlyCoarse =
    window.matchMedia &&
    window.matchMedia('(pointer: coarse)').matches &&
    !window.matchMedia('(any-pointer: fine)').matches;
  return Boolean(uaMobile || onlyCoarse);
}
let isMobile = detectMobileTouch();
function syncMobileClass() {
  isMobile = detectMobileTouch();
  document.body.classList.toggle('is-mobile', isMobile);
  if (mobileControlsEl) {
    mobileControlsEl.classList.toggle('hidden', !isMobile || !hasStarted || !!activeModal);
  }
}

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
const mirrorModal = document.getElementById('mirror-modal');
const mirrorPreviewCanvas = document.getElementById('mirror-preview');
const btnCloseMirror = document.getElementById('btn-close-mirror');
const mirGlassesBtn = document.getElementById('mir-glasses-btn');

const photoToast = document.getElementById('photo-toast');
const toastImg = document.getElementById('toast-img');
const toastSpecies = document.getElementById('toast-species');
const toastStars = document.getElementById('toast-stars');
const toastSubtitle = document.getElementById('toast-subtitle');
const toastNew = document.getElementById('toast-new');

// Scene Setup (preserveDrawingBuffer: false for fast GPU swap-chain)
const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const initialDpr = Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.0 : 1.25);
const renderer = new THREE.WebGLRenderer({
  antialias: !isMobileDevice && (window.devicePixelRatio || 1) <= 1,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(initialDpr);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
container.appendChild(renderer.domElement);

// Offscreen Thumbnail Canvas (160x90 prevents GPU readback stalls & localStorage bloat)
const thumbCanvas = document.createElement('canvas');
thumbCanvas.width = 160;
thumbCanvas.height = 90;
const thumbCtx = thumbCanvas.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 950);
camera.layers.enable(1);

const composer = new EffectComposer(renderer);
composer.setPixelRatio(initialDpr);
const renderPass = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5))),
  0.34,
  0.52,
  0.88
);
const outputPass = new OutputPass();
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

function createEnvMap() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, '#3a76b8');
  g.addColorStop(0.36, '#8ac0e6');
  g.addColorStop(0.49, '#dfeef5');
  g.addColorStop(0.52, '#5e7f48');
  g.addColorStop(0.75, '#3b5732');
  g.addColorStop(1.0, '#1e2c1b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  // Subtle solar highlight lobe for realistic water/wet-stone/metal IBL reflections
  const sg = ctx.createRadialGradient(178, 36, 2, 178, 36, 44);
  sg.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
  sg.addColorStop(0.35, 'rgba(255, 226, 165, 0.35)');
  sg.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(120, 0, 116, 80);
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

setLoadStep(42, 'Sculpting Pinewood Valley & sky shaders…');
let world = createWorld(scene, 'valley');
setLoadStep(72, 'Spawning 39 living wildlife species…');
let wildlife = createWildlife(scene, world);
setLoadStep(92, 'Preparing 4x4, roof drone & FieldOS 11…');
const car = createCar(scene, world);
const boat = createBoat(scene, world);
const drone = createDrone(scene, car);
const trailCams = createTrailCameras(scene);
const camoHide = createCamoHide(scene);
const player = createPlayer(camera, world, wildlife, car, boat);
const audio = createAudio();
let multiplayer = null;

// Handheld Phone Flashlight (SpotLight attached to camera)
let phoneTorchOn = false;
const phoneTorchLight = new THREE.SpotLight(0xfff1d0, 0, 48, Math.PI / 5, 0.45, 1.35);
const phoneTorchTarget = new THREE.Object3D();
phoneTorchLight.position.set(0.22, -0.18, -0.2);
phoneTorchTarget.position.set(0, -0.1, -10);
camera.add(phoneTorchLight);
camera.add(phoneTorchTarget);
phoneTorchLight.target = phoneTorchTarget;
scene.add(camera);
let trailCamToastTimer = null;
let isBinoculars = false;
let showMinimap = true;
let tripodActive = false;
let whistleCooldown = 0;

// Film Filters (live viewfinder preview + baked onto polaroid JPEG)
const FILM_FILTERS = [
  { id: 'natural', label: 'Natural', css: 'none' },
  { id: 'vintage', label: 'Vintage Film', css: 'sepia(0.32) contrast(1.08) saturate(0.86) brightness(0.98)' },
  { id: 'golden', label: 'Warm Golden', css: 'sepia(0.22) saturate(1.24) brightness(1.04) hue-rotate(-6deg)' },
  { id: 'bw', label: 'Black & White', css: 'grayscale(1) contrast(1.22) brightness(1.02)' },
];
let filmFilterIndex = 0;

function applyFilmFilterVisuals() {
  const f = FILM_FILTERS[filmFilterIndex];
  const label = `🎨 ${f.label}`;
  if (vfFilterEl) vfFilterEl.textContent = label;
  if (droneFilterEl) droneFilterEl.textContent = label;
}

function cycleFilmFilter() {
  filmFilterIndex = (filmFilterIndex + 1) % FILM_FILTERS.length;
  applyFilmFilterVisuals();
  showTrailCamToast(`🎨 Film Filter: ${FILM_FILTERS[filmFilterIndex].label}`);
}

// Frame-synced Photo Capture & Burst state (zero double-render or setInterval stalls!)
let burstActive = false;
let burstCooldown = 0;
let burstCount = 0;
let pendingPhotoCapture = false;

function stopBurst() {
  burstActive = false;
  burstCooldown = 0;
  burstCount = 0;
}

function startBurst() {
  if ((!isAiming && !drone.piloting) || activeModal) return;
  pendingPhotoCapture = true;
  burstActive = true;
  burstCount = 1;
  burstCooldown = 0.24;
}

function updateTrailCamCountLabel() {
  if (trailCamCountEl) {
    trailCamCountEl.textContent = `${trailCams.count}/${cachedGear.tcMaxCams}`;
  }
}

const BIOME_LANDMARKS = {
  valley: [
    { name: 'Base Cabin', tag: 'CB', x: -39, z: 46 },
    { name: 'Mirror Pond', tag: 'MP', x: 38, z: -24 },
    { name: 'Backwoods Lake', tag: 'BL', x: 110, z: 92 },
    { name: 'N Lookout', tag: 'NL', x: 28, z: -208 },
    { name: 'E Wildflower Ridge', tag: 'ER', x: 202, z: 52 },
    { name: 'S Ranger Outpost', tag: 'SO', x: -42, z: 218 },
    { name: 'W Mossy Canyon', tag: 'WC', x: -195, z: -55 },
  ],
  dahariz: [
    { name: 'Base Dunes', tag: 'BD', x: -35, z: 38 },
    { name: 'Khawr Lagoon', tag: 'KL', x: 0, z: 0 },
    { name: 'Coastal Sandbar', tag: 'SB', x: 10, z: 38 },
    { name: 'Outer Reef', tag: 'OR', x: 92, z: -58 },
  ],
  darbat: [
    { name: 'Overlook Deck', tag: 'OD', x: 0, z: 34 },
    { name: 'Emerald Falls', tag: 'EF', x: 0, z: -32 },
    { name: 'High Cliffs', tag: 'HC', x: -68, z: -58 },
    { name: 'Khareef Plateau', tag: 'KP', x: 82, z: 24 },
  ],
};
let activeWaypoint = null;

if (minimapCanvas) {
  minimapCanvas.style.cursor = 'pointer';
  minimapCanvas.title = 'Click to cycle Waypoint';
  minimapCanvas.addEventListener('click', (e) => {
    e.stopPropagation();
    const list = BIOME_LANDMARKS[getActiveBiomeId()] || [];
    if (!list.length) return;
    if (!activeWaypoint) {
      activeWaypoint = list[0];
    } else {
      const idx = list.findIndex((l) => l.name === activeWaypoint.name);
      activeWaypoint = idx >= 0 && idx + 1 < list.length ? list[idx + 1] : null;
    }
    showTrailCamToast(activeWaypoint ? `📍 Waypoint: ${activeWaypoint.name}` : '📍 Waypoint cleared');
  });
}

function drawMinimap() {
  if (!minimapCtx || !minimapCanvas) return;
  const hidden = !showMinimap || !hasStarted || !!activeModal;
  minimapCanvas.classList.toggle('hidden', hidden);
  if (hidden) return;

  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(cx, cy) - 2;
  const biomeId = getActiveBiomeId();
  const scale = 0.42; // wider open-world radar view (~175m radius)

  minimapCtx.clearRect(0, 0, w, h);
  minimapCtx.save();
  minimapCtx.beginPath();
  minimapCtx.arc(cx, cy, r, 0, Math.PI * 2);
  minimapCtx.clip();

  // Base terrain fill
  minimapCtx.fillStyle = biomeId === 'dahariz' ? '#2c3d2d' : '#1e3123';
  minimapCtx.fillRect(0, 0, w, h);

  // Subtle radar rings
  minimapCtx.strokeStyle = 'rgba(251, 246, 236, 0.14)';
  minimapCtx.lineWidth = 1;
  for (const ringR of [r * 0.35, r * 0.68]) {
    minimapCtx.beginPath();
    minimapCtx.arc(cx, cy, ringR, 0, Math.PI * 2);
    minimapCtx.stroke();
  }

  const px = player.playerPos.x;
  const pz = player.playerPos.z;
  const toMap = (wx, wz) => [cx + (wx - px) * scale, cy + (wz - pz) * scale];

  // Biome landmark water (pond, khawr lagoon, or Wadi Darbat emerald pool)
  if (biomeId === 'darbat') {
    const [lx, lz] = toMap(0, -10);
    minimapCtx.fillStyle = 'rgba(30, 155, 143, 0.62)';
    minimapCtx.beginPath();
    minimapCtx.ellipse(lx, lz, 23 * scale, 22 * scale, 0, 0, Math.PI * 2);
    minimapCtx.fill();
    minimapCtx.strokeStyle = 'rgba(223, 248, 251, 0.7)';
    minimapCtx.lineWidth = 2.0;
    minimapCtx.beginPath();
    const [wx1, wz1] = toMap(-10, -32);
    const [wx2, wz2] = toMap(10, -32);
    minimapCtx.moveTo(wx1, wz1);
    minimapCtx.lineTo(wx2, wz2);
    minimapCtx.stroke();
  } else if (biomeId === 'dahariz') {
    const [lx, lz] = toMap(0, 0);
    minimapCtx.fillStyle = 'rgba(72, 165, 168, 0.52)';
    minimapCtx.beginPath();
    minimapCtx.ellipse(lx, lz, 58 * scale, 46 * scale, -0.15, 0, Math.PI * 2);
    minimapCtx.fill();
  } else {
    const [lx, lz] = toMap(POND_CENTER.x, POND_CENTER.y);
    minimapCtx.fillStyle = 'rgba(76, 152, 198, 0.58)';
    minimapCtx.beginPath();
    minimapCtx.ellipse(lx, lz, POND_RADIUS * scale, POND_RADIUS * scale, 0, 0, Math.PI * 2);
    minimapCtx.fill();
    const [blx, blz] = toMap(110, 92);
    minimapCtx.beginPath();
    minimapCtx.ellipse(blx, blz, 22 * scale, 22 * scale, 0, 0, Math.PI * 2);
    minimapCtx.fill();
  }

  // Dirt Trails + Main Highway Network
  const trailPts =
    biomeId === 'dahariz'
      ? DAHARIZ_ROAD_POINTS
      : biomeId === 'darbat'
      ? DARBAT_ROAD_POINTS
      : VALLEY_ROAD_POINTS;
  if (trailPts.length > 1) {
    minimapCtx.strokeStyle = 'rgba(210, 178, 126, 0.55)';
    minimapCtx.lineWidth = 2.2;
    minimapCtx.beginPath();
    trailPts.forEach((pt, idx) => {
      const [rx, rz] = toMap(pt.x, pt.y);
      if (idx === 0) minimapCtx.moveTo(rx, rz);
      else minimapCtx.lineTo(rx, rz);
    });
    minimapCtx.stroke();
  }
  if (biomeId === 'valley' && MAIN_ROAD_POINTS.length > 1) {
    minimapCtx.strokeStyle = 'rgba(235, 232, 220, 0.72)';
    minimapCtx.lineWidth = 3.2;
    minimapCtx.beginPath();
    MAIN_ROAD_POINTS.forEach((pt, idx) => {
      const [rx, rz] = toMap(pt.x, pt.y);
      if (idx === 0) minimapCtx.moveTo(rx, rz);
      else minimapCtx.lineTo(rx, rz);
    });
    minimapCtx.stroke();
  }

  // Landmarks (gold diamonds)
  const lmList = BIOME_LANDMARKS[biomeId] || [];
  for (const lm of lmList) {
    const [lx, lz] = toMap(lm.x, lm.z);
    if (Math.hypot(lx - cx, lz - cy) <= r - 4) {
      minimapCtx.fillStyle = lm.tag === 'CB' ? '#f59f45' : '#ffe28a';
      minimapCtx.beginPath();
      minimapCtx.moveTo(lx, lz - 3.8);
      minimapCtx.lineTo(lx + 3.8, lz);
      minimapCtx.lineTo(lx, lz + 3.8);
      minimapCtx.lineTo(lx - 3.8, lz);
      minimapCtx.closePath();
      minimapCtx.fill();
    }
  }

  // Active Waypoint Marker + Edge Compass Chevron
  if (activeWaypoint) {
    const [wx, wz] = toMap(activeWaypoint.x, activeWaypoint.z);
    const dx = wx - cx;
    const dz = wz - cy;
    const distPx = Math.hypot(dx, dz);
    const pulse = 5.5 + Math.sin(performance.now() * 0.008) * 1.6;
    if (distPx <= r - 5) {
      minimapCtx.strokeStyle = '#ff6b6b';
      minimapCtx.lineWidth = 2;
      minimapCtx.beginPath();
      minimapCtx.arc(wx, wz, pulse, 0, Math.PI * 2);
      minimapCtx.stroke();
    } else {
      const ang = Math.atan2(dz, dx);
      const ex = cx + Math.cos(ang) * (r - 7);
      const ey = cy + Math.sin(ang) * (r - 7);
      minimapCtx.save();
      minimapCtx.translate(ex, ey);
      minimapCtx.rotate(ang);
      minimapCtx.fillStyle = '#ff6b6b';
      minimapCtx.beginPath();
      minimapCtx.moveTo(5, 0);
      minimapCtx.lineTo(-4, -3.5);
      minimapCtx.lineTo(-4, 3.5);
      minimapCtx.closePath();
      minimapCtx.fill();
      minimapCtx.restore();
    }
  }

  // Deployed Trail Cameras (mint green dots)
  minimapCtx.fillStyle = '#72f0b2';
  for (const c of trailCams.cameras) {
    const [tx, tz] = toMap(c.x, c.z);
    minimapCtx.beginPath();
    minimapCtx.arc(tx, tz, 3.5, 0, Math.PI * 2);
    minimapCtx.fill();
  }

  // Camo Hide Tent (olive diamond)
  if (camoHide.active) {
    const [hx, hz] = toMap(camoHide.position.x, camoHide.position.z);
    minimapCtx.fillStyle = '#d6c26b';
    minimapCtx.beginPath();
    minimapCtx.moveTo(hx, hz - 4.5);
    minimapCtx.lineTo(hx + 4.5, hz);
    minimapCtx.lineTo(hx, hz + 4.5);
    minimapCtx.lineTo(hx - 4.5, hz);
    minimapCtx.closePath();
    minimapCtx.fill();
  }

  // Vehicle / 4x4 (amber square)
  const [vx, vz] = toMap(car.carGroup.position.x, car.carGroup.position.z);
  minimapCtx.fillStyle = '#f2b705';
  minimapCtx.fillRect(vx - 4, vz - 4, 8, 8);
  minimapCtx.strokeStyle = '#1b1d21';
  minimapCtx.lineWidth = 1;
  minimapCtx.strokeRect(vx - 4, vz - 4, 8, 8);

  // Airborne Drone (cyan triangle)
  if (drone.mode !== 'docked') {
    const [dx, dz] = toMap(drone.pos.x, drone.pos.z);
    minimapCtx.fillStyle = '#5ce1e6';
    minimapCtx.beginPath();
    minimapCtx.moveTo(dx, dz - 5);
    minimapCtx.lineTo(dx + 4.5, dz + 4);
    minimapCtx.lineTo(dx - 4.5, dz + 4);
    minimapCtx.closePath();
    minimapCtx.fill();
  }

  // Oriented Player Arrow at center
  const yaw = player.getYaw();
  minimapCtx.save();
  minimapCtx.translate(cx, cy);
  minimapCtx.rotate(-yaw);
  minimapCtx.fillStyle = '#fffdf8';
  minimapCtx.strokeStyle = '#1d241c';
  minimapCtx.lineWidth = 1.4;
  minimapCtx.beginPath();
  minimapCtx.moveTo(0, -7);
  minimapCtx.lineTo(5, 5);
  minimapCtx.lineTo(0, 2.5);
  minimapCtx.lineTo(-5, 5);
  minimapCtx.closePath();
  minimapCtx.fill();
  minimapCtx.stroke();
  minimapCtx.restore();

  // North indicator
  minimapCtx.fillStyle = 'rgba(255, 226, 138, 0.9)';
  minimapCtx.font = '800 10px Nunito, sans-serif';
  minimapCtx.textAlign = 'center';
  minimapCtx.fillText('N', cx, 13);

  minimapCtx.restore();
}

function showTrailCamToast(text) {
  if (!trailCamToast) return;
  trailCamToast.textContent = text;
  trailCamToast.classList.remove('hidden');
  clearTimeout(trailCamToastTimer);
  trailCamToastTimer = setTimeout(() => trailCamToast.classList.add('hidden'), 3800);
}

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
        ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : ['ranger'],
        equippedVehicle: typeof parsed.equippedVehicle === 'string' ? parsed.equippedVehicle : 'ranger',
        xp: Math.max(0, Math.round(Number(parsed.xp) || 0)),
        completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
        trailCamLog: Array.isArray(parsed.trailCamLog) ? parsed.trailCamLog.slice(0, 30) : [],
        vehicleColor: typeof parsed.vehicleColor === 'string' ? parsed.vehicleColor : '#3f5e45',
        records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
        appearance: parsed.appearance && typeof parsed.appearance === 'object' ? { ...DEFAULT_APPEARANCE, ...parsed.appearance } : { ...DEFAULT_APPEARANCE },
        discoveredLandmarks: Array.isArray(parsed.discoveredLandmarks) ? parsed.discoveredLandmarks.filter((k) => typeof k === 'string') : [],
        graphicsQuality: typeof parsed.graphicsQuality === 'string' ? parsed.graphicsQuality : (isMobileDevice ? 'balanced' : 'high'),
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
    ownedVehicles: ['ranger'],
    equippedVehicle: 'ranger',
    xp: 0,
    completedMissions: [],
    trailCamLog: [],
    discoveredLandmarks: [],
    graphicsQuality: isMobileDevice ? 'balanced' : 'high',
    album: {},
  };
}

let saveState = loadSave();
if (!saveState.appearance || typeof saveState.appearance !== 'object') {
  saveState.appearance = { ...DEFAULT_APPEARANCE };
} else {
  saveState.appearance = { ...DEFAULT_APPEARANCE, ...saveState.appearance };
}
let cachedGear = computeGearStats(saveState);
car.setVehicle(saveState.equippedVehicle || 'ranger');
car.setVehicleColor(saveState.vehicleColor || '#3f5e45');

// 3D Player Avatar (visible in Third-Person, Wide Orbit, and seated inside vehicles!)
const playerAvatar = createAvatar(saveState.appearance);
playerAvatar.setCameraRig(cachedGear);
scene.add(playerAvatar.group);
playerAvatar.group.visible = false;

const perfBadgeEl = document.getElementById('perf-badge');
let showPerfOverlay = false;
let perfFrames = 0;
let perfLastSample = performance.now();
const tmpBinocVec = new THREE.Vector3();
const tmpTeleportVec = new THREE.Vector3();

// Graphics Quality helper (High / Balanced / Low)
const QUALITY_MODES = ['high', 'balanced', 'low'];
let shadowFrameCounter = 0;
function applyGraphicsQuality(mode) {
  const m = QUALITY_MODES.includes(mode) ? mode : 'high';
  saveState.graphicsQuality = m;
  const maxDpr = m === 'high' ? (isMobileDevice ? 1.0 : 1.25) : m === 'balanced' ? 1.0 : 0.78;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);
  composer.setPixelRatio(dpr);
  bloomPass.strength = m === 'high' ? 0.34 : 0.0;
  renderer.shadowMap.enabled = m !== 'low';
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  document.body.classList.toggle('perf-low', m !== 'high');
  world?.setGraphicsQuality?.(m);
}
applyGraphicsQuality(saveState.graphicsQuality || 'high');

// Camera Aperture / DoF toggle (Z key) & AF lock-on audio beep
const APERTURE_MODES = [
  { label: 'f/1.8 Soft', soft: true },
  { label: 'f/4 Balanced', soft: false },
  { label: 'f/8 Sharp', soft: false },
];
let apertureIdx = 1;
let lastAfLockedId = null;
let afAudioCtx = null;
function playAfBeep() {
  if (audio.isMuted) return;
  try {
    if (!afAudioCtx) afAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = afAudioCtx.createOscillator();
    const gain = afAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1480, afAudioCtx.currentTime);
    osc.frequency.setValueAtTime(1760, afAudioCtx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.055, afAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, afAudioCtx.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(afAudioCtx.destination);
    osc.start();
    osc.stop(afAudioCtx.currentTime + 0.12);
  } catch { /* ignore */ }
}

let onFirewatchDeck = false;
let lastTowerGroundPos = null;

// Lazy-initialized Live 3D Mirror Preview Renderer
let mirrorRenderer = null;
let mirrorScene = null;
let mirrorCamera = null;
let mirrorAvatar = null;
let mirrorRotY = 0;
let mirrorDragX = null;

function ensureMirrorPreview() {
  if (mirrorRenderer || !mirrorPreviewCanvas) return;
  mirrorRenderer = new THREE.WebGLRenderer({ canvas: mirrorPreviewCanvas, antialias: true, alpha: true });
  mirrorRenderer.setSize(380, 460, false);
  mirrorScene = new THREE.Scene();
  mirrorCamera = new THREE.PerspectiveCamera(36, 380 / 460, 0.1, 20);
  mirrorCamera.position.set(0, 1.18, 3.65);
  mirrorCamera.lookAt(0, 1.0, 0);
  mirrorScene.add(new THREE.HemisphereLight(0xfff8eb, 0x3b4d3f, 1.15));
  const keyL = new THREE.DirectionalLight(0xfff1d6, 1.5);
  keyL.position.set(2.5, 4, 3);
  mirrorScene.add(keyL);
  mirrorAvatar = createAvatar(saveState.appearance);
  mirrorAvatar.setCameraRig(cachedGear);
  mirrorScene.add(mirrorAvatar.group);

  mirrorPreviewCanvas.addEventListener('pointerdown', (e) => { mirrorDragX = e.clientX; });
  window.addEventListener('pointermove', (e) => {
    if (mirrorDragX === null || activeModal !== 'mirror') return;
    mirrorRotY += (e.clientX - mirrorDragX) * 0.012;
    mirrorDragX = e.clientX;
  });
  window.addEventListener('pointerup', () => { mirrorDragX = null; });
}

function applyLookEverywhere() {
  playerAvatar.applyAppearance(saveState.appearance);
  mirrorAvatar?.applyAppearance(saveState.appearance);
  multiplayer?.setLocalIdentity({
    appearance: saveState.appearance,
    gear: cachedGear,
    vehicleId: saveState.equippedVehicle || 'ranger',
    vehicleColor: saveState.vehicleColor || '#3f5e45',
  });
  persistSave();
}

function buildMirrorUI() {
  const renderSwatches = (id, colors, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '';
    for (const hex of colors) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `mir-swatch ${saveState.appearance[key] === hex ? 'active' : ''}`;
      b.style.background = hex;
      b.addEventListener('click', () => {
        saveState.appearance[key] = hex;
        applyLookEverywhere();
        buildMirrorUI();
      });
      el.appendChild(b);
    }
  };
  const renderPills = (id, items, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '';
    for (const item of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `mir-pill ${saveState.appearance[key] === item.id ? 'active' : ''}`;
      b.textContent = item.label;
      b.addEventListener('click', () => {
        saveState.appearance[key] = item.id;
        applyLookEverywhere();
        buildMirrorUI();
      });
      el.appendChild(b);
    }
  };
  renderSwatches('mir-skin', APPEARANCE_OPTIONS.skinTones, 'skin');
  renderPills('mir-hair-style', APPEARANCE_OPTIONS.hairStyles, 'hairStyle');
  renderSwatches('mir-hair-color', APPEARANCE_OPTIONS.hairColors, 'hairColor');
  renderPills('mir-hat', APPEARANCE_OPTIONS.hatStyles, 'hatStyle');
  renderSwatches('mir-turban-color', APPEARANCE_OPTIONS.turbanColors, 'turbanColor');
  renderPills('mir-beard', APPEARANCE_OPTIONS.beardStyles, 'beardStyle');
  renderSwatches('mir-jacket', APPEARANCE_OPTIONS.jacketColors, 'jacket');
  renderSwatches('mir-pants', APPEARANCE_OPTIONS.pantsColors, 'pants');
  renderSwatches('mir-pack', APPEARANCE_OPTIONS.packColors, 'packColor');
  if (mirGlassesBtn) {
    mirGlassesBtn.textContent = saveState.appearance.glasses ? 'On' : 'Off';
    mirGlassesBtn.className = saveState.appearance.glasses ? 'btn-primary' : 'btn-secondary';
  }
}

mirGlassesBtn?.addEventListener('click', () => {
  saveState.appearance.glasses = !saveState.appearance.glasses;
  applyLookEverywhere();
  buildMirrorUI();
});

let saveTimer = null;
function flushSaveNow() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveState));
  } catch {
    // ignore
  }
}
function persistSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSaveNow, 350);
}
window.addEventListener('pagehide', flushSaveNow);

let hasStarted = false;
let renderedOnce = false;
let timeIndex = 1;
let weatherIndex = 0;

function setWeather(idx) {
  weatherIndex = idx % WEATHER_MODES.length;
  const w = WEATHER_MODES[weatherIndex];
  world.applyWeather?.(w.id);
  if (weatherLabel) weatherLabel.textContent = w.label;
  multiplayer?.setLocalWorldMeta({ weatherIndex });
}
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
  multiplayer?.setLocalWorldMeta({ timeIndex });
}

function updateHudStats() {
  speciesCountEl.textContent = String(Object.keys(saveState.album).length);
  creditsDisplay.textContent = `$${saveState.credits}`;
}

function refreshPauseUI() {
  if (pauseSpeciesEl) pauseSpeciesEl.textContent = `${Object.keys(saveState.album).length} / ${SPECIES_CATALOG.length}`;
  if (pauseCreditsEl) pauseCreditsEl.textContent = `$${saveState.credits}`;
  const bObj = BIOMES.find((b) => b.id === getActiveBiomeId()) || BIOMES[0];
  if (pauseBiomeEl) pauseBiomeEl.textContent = bObj.name;
  if (pauseTimeEl) pauseTimeEl.textContent = TIME_PRESETS[timeIndex].label;
  if (btnPauseWeather) btnPauseWeather.innerHTML = `${ico('cloudRain', 14)}Weather: ${WEATHER_MODES[weatherIndex].label.replace(/^[^\s]+\s/, '')}`;
  if (btnPauseRadar) btnPauseRadar.innerHTML = `${ico('map', 14)}Radar: ${showMinimap ? 'ON' : 'OFF'}`;
  if (btnPauseAudio) btnPauseAudio.innerHTML = `${ico(audio.isMuted ? 'mute' : 'volume', 14)}Sound: ${audio.isMuted ? 'MUTED' : 'ON'}`;
  if (btnPauseQuality) {
    const q = saveState.graphicsQuality || 'high';
    btnPauseQuality.textContent = `Quality: ${q.charAt(0).toUpperCase() + q.slice(1)}`;
  }
}

function lockCursor() {
  if (isMobile) {
    pauseOverlay.classList.add('hidden');
    return;
  }
  try {
    const p = renderer.domElement.requestPointerLock?.();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (hasStarted && !activeModal && !isMobile) {
          refreshPauseUI();
          pauseOverlay.classList.remove('hidden');
        }
      });
    }
  } catch {
    if (hasStarted && !activeModal && !isMobile) {
      refreshPauseUI();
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
  stopBurst();
  activeModal = name;
  player.keys.clear();
  audio.silenceEngine();
  if (isAiming) toggleAim(false);
  if (isBinoculars) {
    isBinoculars = false;
    binocularsOverlay?.classList.add('hidden');
    camera.fov = 68;
    camera.updateProjectionMatrix();
  }
  if (drone.piloting) drone.stopPiloting();
  droneHud?.classList.add('hidden');
  applyFilmFilterVisuals();
  unlockCursor();

  pauseOverlay.classList.add('hidden');
  laptopModal.classList.add('hidden');
  restModal.classList.add('hidden');
  mirrorModal?.classList.add('hidden');
  pocketGuide.classList.add('hidden');
  coopModal?.classList.add('hidden');
  phoneModal?.classList.add('hidden');

  if (name === 'laptop') {
    selectWinApp(activeWinApp);
    laptopModal.classList.remove('hidden');
  } else if (name === 'rest') {
    restModal.classList.remove('hidden');
  } else if (name === 'mirror') {
    ensureMirrorPreview();
    buildMirrorUI();
    mirrorModal?.classList.remove('hidden');
  } else if (name === 'pocket') {
    renderPocketGuide();
    pocketGuide.classList.remove('hidden');
  } else if (name === 'coop') {
    if (!hasStarted) startScreen?.classList.add('hidden');
    coopModal?.classList.remove('hidden');
  } else if (name === 'phone') {
    renderPhoneHome();
    phoneModal?.classList.remove('hidden');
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
  const wasCoopPreStart = activeModal === 'coop' && !hasStarted;
  activeModal = null;
  restModal.classList.add('hidden');
  mirrorModal?.classList.add('hidden');
  pocketGuide.classList.add('hidden');
  coopModal?.classList.add('hidden');
  phoneModal?.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  if (wasCoopPreStart) {
    startScreen?.classList.remove('hidden');
  } else if (hasStarted) {
    lockCursor();
  }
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
  multiplayer?.setLocalWorldMeta({ biomeId: biome.id });
  wildlife.dispose();
  world.dispose();

  world = createWorld(scene, biome.id);
  world.applyTimePreset(TIME_PRESETS[timeIndex]);
  world.applyWeather?.(WEATHER_MODES[weatherIndex].id);
  world.setGraphicsQuality?.(saveState.graphicsQuality || 'high');
  wildlife = createWildlife(scene, world);

  car.setWorld(world);
  car.teleportTo(biome.carPos, biome.carHeading);
  boat.setWorld(world);
  try { renderer.compile(scene, camera); } catch { /* ignore */ }
  drone.snapToDock();
  trailCams.clearAll();
  camoHide.clear();
  updateTrailCamCountLabel();

  player.setWorldRefs(world, wildlife);
  player.teleportTo(biome.spawnPos, biome.spawnYaw);

  biomeLabel.textContent = biome.name;
  world.updateGalleryFrames?.(saveState.album);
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
    activeTrailCams: trailCams.count,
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
        playerAvatar.setCameraRig(cachedGear);
        mirrorAvatar?.setCameraRig(cachedGear);
        updateTrailCamCountLabel();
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
        playerAvatar.setCameraRig(cachedGear);
        mirrorAvatar?.setCameraRig(cachedGear);
        updateTrailCamCountLabel();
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
        playerAvatar.setCameraRig(cachedGear);
        mirrorAvatar?.setCameraRig(cachedGear);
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
        playerAvatar.setCameraRig(cachedGear);
        mirrorAvatar?.setCameraRig(cachedGear);
        updateTrailCamCountLabel();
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
        playerAvatar.setCameraRig(cachedGear);
        mirrorAvatar?.setCameraRig(cachedGear);
        persistSave();
        refreshLaptopUI();
      }
    },
    onSelectFinish: (finishId) => {
      saveState.cameraFinish = finishId;
      cachedGear = computeGearStats(saveState);
      playerAvatar.setCameraRig(cachedGear);
      mirrorAvatar?.setCameraRig(cachedGear);
      persistSave();
      refreshLaptopUI();
    },
    onSelectVehicleColor: (hex) => {
      saveState.vehicleColor = hex;
      car.setVehicleColor(hex);
      persistSave();
      refreshLaptopUI();
    },
    onBuyVehicle: (v) => {
      if (saveState.credits >= v.price && !saveState.ownedVehicles.includes(v.id)) {
        saveState.credits -= v.price;
        saveState.ownedVehicles.push(v.id);
        saveState.equippedVehicle = v.id;
        car.setVehicle(v.id);
        persistSave();
        updateHudStats();
        audio.playPurchaseChime();
        refreshLaptopUI();
      }
    },
    onEquipVehicle: (vehicleId) => {
      if (saveState.ownedVehicles.includes(vehicleId)) {
        saveState.equippedVehicle = vehicleId;
        car.setVehicle(vehicleId);
        persistSave();
        refreshLaptopUI();
      }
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
      ? 'Khor Al Dahariz (Salalah, Oman)'
      : biome.id === 'darbat'
      ? 'Wadi Darbat (Waterfall, Oman)'
      : biome.id === 'circuit'
      ? 'Redrock Ridge Loop (Driving Circuit)'
      : 'Return to Pinewood Cabin';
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

  const wSep = document.createElement('span');
  wSep.className = 'pocket-travel-label';
  wSep.style.marginLeft = '10px';
  wSep.textContent = '🌦️ Weather:';
  pocketTravelBar.appendChild(wSep);
  WEATHER_MODES.forEach((wm, idx) => {
    const wBtn = document.createElement('button');
    const active = idx === weatherIndex;
    wBtn.className = active ? 'btn-owned' : 'btn-secondary';
    wBtn.disabled = active;
    wBtn.textContent = wm.label;
    if (!active) {
      wBtn.addEventListener('click', () => {
        setWeather(idx);
        renderPocketGuide();
      });
    }
    pocketTravelBar.appendChild(wBtn);
  });

  pocketGrid.innerHTML = '';
  for (const species of SPECIES_CATALOG) {
    pocketGrid.appendChild(buildSpeciesCard(species, saveState.album[species.id]));
  }
}

function toggleAim(force) {
  if (activeModal) {
    stopBurst();
    isAiming = false;
    player.setAiming(false);
    viewfinder.classList.add('hidden');
    timePillTop.classList.remove('hidden');
    applyFilmFilterVisuals();
    return;
  }
  isAiming = typeof force === 'boolean' ? force : !isAiming;
  if (isAiming && isBinoculars) {
    isBinoculars = false;
    binocularsOverlay?.classList.add('hidden');
  }
  if (!isAiming) stopBurst();
  player.setAiming(isAiming);
  viewfinder.classList.toggle('hidden', !isAiming);
  timePillTop.classList.toggle('hidden', isAiming);
  walkDot.classList.toggle('hidden', isAiming || player.isDriving);
  applyFilmFilterVisuals();
  if (isAiming && !isMobile && !activeModal && document.pointerLockElement !== renderer.domElement) {
    lockCursor();
  }
}

function showToast({ photo, title, stars, subtitle, isNew }) {
  toastImg.src = photo;
  toastSpecies.textContent = title;
  toastStars.textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  toastSubtitle.textContent = subtitle;
  toastNew.classList.toggle('hidden', !isNew);

  // Restart pop-in animation without forced synchronous layout reflow
  photoToast.classList.add('hidden');
  requestAnimationFrame(() => photoToast.classList.remove('hidden'));

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    photoToast.classList.add('hidden');
  }, 4200);
}

function processPendingPhotoCapture() {
  pendingPhotoCapture = false;
  if (activeModal) return;

  audio.playShutter();
  shutterFlash.classList.add('flash');
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => shutterFlash.classList.remove('flash'), 75);

  let photoDataUrl = '';
  try {
    thumbCtx.drawImage(renderer.domElement, 0, 0, thumbCanvas.width, thumbCanvas.height);
    photoDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.68);
  } catch {
    photoDataUrl = '';
  }

  const preset = TIME_PRESETS[timeIndex];
  const result = player.evaluateShot(preset, cachedGear);

  if (!result) {
    showToast({
      photo: photoDataUrl,
      title: 'Scenic Snapshot',
      stars: 0,
      subtitle: `${preset.label} • ${FILM_FILTERS[filmFilterIndex].label} • No wildlife in frame`,
      isNew: false,
    });
    return;
  }

  let { animal, points, stars, payout, behavior } = result;
  if (animal.variant) {
    points += 35;
    payout = Math.round(payout * 1.45);
    stars = Math.min(3, stars + 1);
  }
  if (drone.piloting && cachedGear.droneGimbal) {
    points += 28;
    payout += 14;
    if (points >= 180) stars = Math.min(3, Math.max(stars, 3));
  }
  const existing = saveState.album[animal.speciesId];
  const isNew = !existing;

  // Moody Weather (+30%) & Rebalanced economy (0.72x base payout)
  const wMode = WEATHER_MODES[weatherIndex];
  const weatherMult = wMode.id === 'mist' || wMode.id === 'rain' ? 1.3 : 1.0;
  const balancedPayout = Math.max(8, Math.round(payout * 0.72 * weatherMult));
  const earned = isNew || points > existing.points ? balancedPayout : Math.max(3, Math.round(balancedPayout * 0.15));
  saveState.credits += earned;
  saveState.xp = (saveState.xp || 0) + (isNew ? 45 + stars * 15 : points > existing.points ? 25 : 8);

  const shotDist = Math.round(camera.position.distanceTo(animal.group.position));
  if (!saveState.records || typeof saveState.records !== 'object') saveState.records = {};
  if (points > (saveState.records.bestScore || 0)) {
    saveState.records.bestScore = points;
    saveState.records.bestSpecies = animal.name;
  }
  if (shotDist > (saveState.records.longestDist || 0)) {
    saveState.records.longestDist = shotDist;
    saveState.records.longestSpecies = animal.name;
  }
  if (!saveState.records.closestDist || shotDist < saveState.records.closestDist) {
    saveState.records.closestDist = shotDist;
    saveState.records.closestSpecies = animal.name;
  }

  if (isNew || points > existing.points) {
    saveState.album[animal.speciesId] = {
      photo: photoDataUrl,
      points,
      stars,
      payout: balancedPayout,
      behavior,
      variant: animal.variant || null,
      lens: cachedGear.lens.shortName,
      dist: shotDist,
    };
    setTimeout(() => world.updateGalleryFrames?.(saveState.album), 150);
  }

  const completed = evaluateMissions(saveState, result, preset.id);
  persistSave();
  updateHudStats();
  if (isNew || completed.length > 0) audio.playDiscoveryChime();

  showToast({
    photo: photoDataUrl,
    title: animal.variant ? `${animal.name} (${animal.variant}!)` : animal.name,
    stars,
    subtitle: `${behavior} • +$${earned}`,
    isNew,
  });
  multiplayer?.broadcastPhoto({
    speciesName: animal.name,
    stars,
    payout: earned,
    isNew,
  });
  if (completed.length > 0) {
    const m = completed[0];
    showTrailCamToast(`📰 Commission Complete: ${m.title}! +$${m.reward} (+${m.xp} XP)`);
  }
}

function handleInteract() {
  if (!currentNearby || activeModal) return;

  if (currentNearby.id === 'pickup_trailcam') {
    trailCams.pickupCamera(currentNearby.camId);
    updateTrailCamCountLabel();
    audio.playDoorThud();
    showTrailCamToast(`📡 Picked up Trail Cam #${currentNearby.camId}`);
  } else if (currentNearby.id === 'laptop') {
    activeModal = 'sitting';
    player.keys.clear();
    if (isAiming) toggleAim(false);
    interactPrompt.classList.add('hidden');
    player.startSitAtLaptop(() => {
      openModal('laptop');
    });
  } else if (currentNearby.id === 'bed' || currentNearby.id === 'campfire_rest') {
    if (currentNearby.id === 'campfire_rest') player.restoreStamina();
    openModal('rest');
  } else if (currentNearby.id === 'mirror') {
    openModal('mirror');
  } else if (currentNearby.id === 'climb_tower') {
    if (!onFirewatchDeck) {
      lastTowerGroundPos = currentNearby.groundPos.clone();
      player.playerPos.copy(currentNearby.deckPos);
      onFirewatchDeck = true;
      showTrailCamToast('🗼 North Firewatch Perch — Press E near rail to descend');
    } else {
      player.playerPos.copy(lastTowerGroundPos || currentNearby.groundPos);
      onFirewatchDeck = false;
      showTrailCamToast('Descended Firewatch Tower');
    }
    audio.playDoorThud();
  } else if (currentNearby.id === 'enter_car') {
    if (isAiming) toggleAim(false);
    player.setDriving(true);
    audio.playDoorThud();
  } else if (currentNearby.id === 'exit_car') {
    if (isAiming) toggleAim(false);
    player.setDriving(false);
    audio.playDoorThud();
  } else if (currentNearby.id === 'enter_boat') {
    if (isAiming) toggleAim(false);
    player.setBoating(true);
    audio.playDoorThud();
  } else if (currentNearby.id === 'exit_boat') {
    if (isAiming) toggleAim(false);
    player.setBoating(false);
    audio.playDoorThud();
  }
}

// Pointer Lock Handling (Desktop only; mobile uses direct touch-drag)
document.addEventListener('pointerlockchange', () => {
  if (isMobile) return;
  const locked = document.pointerLockElement === renderer.domElement;
  if (!locked && hasStarted && !activeModal) {
    player.keys.clear();
    audio.silenceEngine();
    refreshPauseUI();
    pauseOverlay.classList.remove('hidden');
  } else if (locked) {
    pauseOverlay.classList.add('hidden');
  }
});

document.addEventListener('pointerlockerror', () => {
  if (isMobile) return;
  if (hasStarted && !activeModal) {
    player.keys.clear();
    refreshPauseUI();
    pauseOverlay.classList.remove('hidden');
  }
});

window.addEventListener('blur', () => {
  stopBurst();
  player.keys.clear();
  audio.silenceEngine();
});

btnStart.addEventListener('click', () => {
  hasStarted = true;
  startScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  syncMobileClass();
  audio.startAmbience();
  lockCursor();
});

// PWA / "Add to Home Screen" Installer
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

let deferredInstallPrompt = null;
const isStandalone =
  window.matchMedia?.('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;
const isIosSafari =
  /iphone|ipad|ipod/i.test(window.navigator.userAgent) &&
  !/crios|fxios|edgios/i.test(window.navigator.userAgent);

if (btnInstallApp && !isStandalone) {
  if (isIosSafari) {
    btnInstallApp.classList.remove('hidden');
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    btnInstallApp.classList.remove('hidden');
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    btnInstallApp.classList.add('hidden');
    installTip?.classList.add('hidden');
  });
  btnInstallApp.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch {}
      deferredInstallPrompt = null;
      btnInstallApp.classList.add('hidden');
    } else if (installTip) {
      installTip.textContent = isIosSafari
        ? 'On iPhone/iPad: tap Share (⬆️) in Safari, then choose "Add to Home Screen".'
        : 'Open your browser menu and choose "Add to Home Screen" / "Install App".';
      installTip.classList.remove('hidden');
    }
  });
}

btnResume.addEventListener('click', () => lockCursor());
pauseOverlay.addEventListener('click', (e) => {
  if (e.target === pauseOverlay) lockCursor();
});

btnPauseWeather?.addEventListener('click', () => {
  setWeather(weatherIndex + 1);
  refreshPauseUI();
});
btnPauseRadar?.addEventListener('click', () => {
  showMinimap = !showMinimap;
  refreshPauseUI();
});
btnPauseAudio?.addEventListener('click', () => {
  audio.setMuted(!audio.isMuted);
  refreshPauseUI();
});
btnPauseQuality?.addEventListener('click', () => {
  const curIdx = QUALITY_MODES.indexOf(saveState.graphicsQuality || 'high');
  const nextMode = QUALITY_MODES[(curIdx + 1) % QUALITY_MODES.length];
  applyGraphicsQuality(nextMode);
  persistSave();
  refreshPauseUI();
  showTrailCamToast(`Graphics Quality: ${nextMode.toUpperCase()}`);
});
btnPauseExport?.addEventListener('click', () => {
  try {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(saveState))));
    navigator.clipboard?.writeText(code).catch(() => {});
    window.prompt('Copy your MeadowSnap Save Code:', code);
    showTrailCamToast('Save code generated!');
  } catch {
    showTrailCamToast('Could not export save');
  }
});
btnPauseImport?.addEventListener('click', () => {
  const code = window.prompt('Paste your MeadowSnap Save Code:');
  if (!code || !code.trim()) return;
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (parsed && typeof parsed === 'object') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      showTrailCamToast('Save imported! Reloading...');
      setTimeout(() => window.location.reload(), 650);
    }
  } catch {
    showTrailCamToast('Invalid save code!');
  }
});
btnPauseGuide?.addEventListener('click', () => {
  pauseOverlay.classList.add('hidden');
  openModal('pocket');
});
btnPauseCoop?.addEventListener('click', () => {
  pauseOverlay.classList.add('hidden');
  openModal('coop');
});
btnStartCoop?.addEventListener('click', () => openModal('coop'));
btnCoopHud?.addEventListener('click', () => openModal('coop'));
btnCloseCoop?.addEventListener('click', closeModalsAndResume);
btnPhoneHud?.addEventListener('click', () => openModal('phone'));
btnClosePhone?.addEventListener('click', closeModalsAndResume);
btnMobilePause?.addEventListener('click', () => {
  if (!hasStarted || activeModal) return;
  refreshPauseUI();
  pauseOverlay?.classList.remove('hidden');
});

tbtnMore?.addEventListener('touchstart', (e) => {
  if (!isMobile || !hasStarted || activeModal) return;
  e.preventDefault();
  e.stopPropagation();
  touchGearDrawer?.classList.toggle('hidden');
  tbtnMore.classList.toggle('active', !touchGearDrawer?.classList.contains('hidden'));
}, { passive: false });

tbtnLights?.addEventListener('touchstart', (e) => {
  if (!isMobile || !hasStarted || activeModal || !player.isDriving) return;
  e.preventDefault();
  e.stopPropagation();
  car.setHeadlights(!car.headlightsOn);
  tbtnLights.classList.toggle('active', car.headlightsOn);
}, { passive: false });

tbtnPhone?.addEventListener('touchstart', (e) => {
  if (!isMobile || !hasStarted || activeModal) return;
  e.preventDefault();
  e.stopPropagation();
  openModal('phone');
}, { passive: false });

function getCompassInfo() {
  const deg = (((-player.getYaw() * 180) / Math.PI) % 360 + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const card = dirs[Math.round(deg / 45) % 8];
  const carDist = Math.round(player.playerPos.distanceTo(car.carGroup.position));
  return { deg: Math.round(deg), card, carDist };
}

function updatePhoneIsland() {
  if (!phoneIsland) return;
  if (phoneTorchOn) {
    phoneIsland.textContent = 'Torch ON';
  } else if (multiplayer && multiplayer.role !== 'offline') {
    phoneIsland.textContent = `Room ${multiplayer.roomCode} (${multiplayer.playerCount})`;
  } else {
    const bObj = BIOMES.find((b) => b.id === getActiveBiomeId()) || BIOMES[0];
    phoneIsland.textContent = bObj.name.split(' ')[0];
  }
}

btnPhoneTorch?.addEventListener('click', () => {
  phoneTorchOn = !phoneTorchOn;
  phoneTorchLight.intensity = phoneTorchOn ? 4.4 : 0;
  btnPhoneTorch.classList.toggle('active', phoneTorchOn);
  updatePhoneIsland();
  showTrailCamToast(phoneTorchOn ? 'Flashlight ON' : 'Flashlight OFF');
});

function renderPhoneHome() {
  phoneHome?.classList.remove('hidden');
  phoneAppView?.classList.add('hidden');
  const bObj = BIOMES.find((b) => b.id === getActiveBiomeId()) || BIOMES[0];
  if (phoneTimeStr) phoneTimeStr.textContent = TIME_PRESETS[timeIndex].label.split(' ')[0];
  if (phoneBiomeName) phoneBiomeName.textContent = bObj.name;
  if (phoneStatsSub) {
    phoneStatsSub.textContent = `${Object.keys(saveState.album).length} / ${SPECIES_CATALOG.length} Species • $${saveState.credits}`;
  }
  if (phoneCompassLine) {
    const c = getCompassInfo();
    phoneCompassLine.textContent = `${c.card} (${c.deg}°) • 4x4: ${c.carDist}m`;
  }
  updatePhoneIsland();
}

function openPhoneApp(appId) {
  if (appId === 'coop') {
    openModal('coop');
    return;
  }
  phoneHome?.classList.add('hidden');
  phoneAppView?.classList.remove('hidden');
  if (!phoneAppBody) return;
  phoneAppBody.innerHTML = '';

  if (appId === 'maps') {
    phoneAppTitle.textContent = 'Reserve Maps';
    const cur = getActiveBiomeId();
    for (const b of BIOMES) {
      const card = document.createElement('div');
      card.className = 'phone-card-item';
      const title = document.createElement('div');
      title.innerHTML = `<strong>${b.name}</strong><br><small style="opacity:0.75">${b.subtitle}</small>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b.id === cur ? 'btn-owned' : 'btn-primary';
      btn.disabled = b.id === cur;
      btn.textContent = b.id === cur ? '✓ Current Location' : 'Fast Travel Here';
      btn.addEventListener('click', () => switchBiome(b.id));
      card.append(title, btn);
      phoneAppBody.appendChild(card);
    }
  } else if (appId === 'gallery') {
    phoneAppTitle.textContent = 'Field Gallery';
    const entries = Object.entries(saveState.album || {});
    if (!entries.length) {
      phoneAppBody.innerHTML = '<div class="phone-card-item">No photos snapped yet — aim with Right-Click / F.</div>';
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'phone-gal-grid';
    for (const [id, entry] of entries) {
      if (!entry?.photo) continue;
      const sp = SPECIES_CATALOG.find((s) => s.id === id);
      const card = document.createElement('div');
      card.className = 'phone-gal-card';
      const img = document.createElement('img');
      img.src = entry.photo;
      const lbl = document.createElement('div');
      lbl.textContent = `${entry.variant ? `[${entry.variant}] ` : ''}${sp?.name || id}`;
      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'phone-gal-dl';
      dlBtn.textContent = 'Download PNG';
      dlBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const a = document.createElement('a');
        a.href = entry.photo;
        a.download = `meadowsnap-${id}.png`;
        a.click();
      });
      card.append(img, lbl, dlBtn);
      grid.appendChild(card);
    }
    phoneAppBody.appendChild(grid);
  } else if (appId === 'weather') {
    phoneAppTitle.textContent = 'Time & Weather';
    TIME_PRESETS.forEach((tp, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === timeIndex ? 'btn-owned' : 'btn-secondary';
      btn.textContent = idx === timeIndex ? `✓ ${tp.label}` : `Set ${tp.label}`;
      btn.addEventListener('click', () => {
        setTimeOfDay(idx);
        audio.playRestChime();
        openPhoneApp('weather');
        if (phoneTimeStr) phoneTimeStr.textContent = tp.label;
      });
      phoneAppBody.appendChild(btn);
    });
    WEATHER_MODES.forEach((wm, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === weatherIndex ? 'btn-owned' : 'btn-secondary';
      btn.textContent = idx === weatherIndex ? `✓ ${wm.label.replace(/^[^\s]+\s/, '')}` : `Weather: ${wm.label.replace(/^[^\s]+\s/, '')}`;
      btn.addEventListener('click', () => {
        setWeather(idx);
        openPhoneApp('weather');
      });
      phoneAppBody.appendChild(btn);
    });
  } else if (appId === 'compass') {
    phoneAppTitle.textContent = 'GPS & 4x4 Finder';
    const c = getCompassInfo();
    const card = document.createElement('div');
    card.className = 'phone-card-item';
    card.innerHTML = `<strong>Heading: ${c.card} (${c.deg}°)</strong><br>
      <small>Position: X ${Math.round(player.playerPos.x)}m, Z ${Math.round(player.playerPos.z)}m</small><br>
      <small>4x4 Distance: <b>${c.carDist}m</b> away</small>`;
    const callCarBtn = document.createElement('button');
    callCarBtn.type = 'button';
    callCarBtn.className = 'btn-primary';
    callCarBtn.textContent = 'Summon 4x4 Nearby';
    callCarBtn.addEventListener('click', () => {
      if (player.isDriving) return;
      const yaw = player.getYaw();
      const tx = player.playerPos.x - Math.sin(yaw) * 7.5;
      const tz = player.playerPos.z - Math.cos(yaw) * 7.5;
      car.teleportTo(new THREE.Vector3(tx, 0, tz), yaw + Math.PI * 0.5);
      showTrailCamToast('4x4 delivered nearby');
      openPhoneApp('compass');
    });
    card.appendChild(callCarBtn);
    phoneAppBody.appendChild(card);

    // Waypoint selector for Reserve Landmarks
    const wpCard = document.createElement('div');
    wpCard.className = 'phone-card-item';
    wpCard.innerHTML = `<strong>Landmarks &amp; Waypoints</strong><br><small style="opacity:0.8">Pin a destination on your radar:</small>`;
    const lms = BIOME_LANDMARKS[getActiveBiomeId()] || [];
    const discovered = saveState.discoveredLandmarks || [];
    for (const lm of lms) {
      const lmKey = `${getActiveBiomeId()}:${lm.name}`;
      const isDisc = discovered.includes(lmKey);
      const dist = Math.round(Math.hypot(lm.x - player.playerPos.x, lm.z - player.playerPos.z));
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '4px';
      row.style.marginTop = '4px';
      const wBtn = document.createElement('button');
      wBtn.type = 'button';
      const isActive = activeWaypoint?.name === lm.name;
      wBtn.className = isActive ? 'btn-owned' : 'btn-secondary';
      wBtn.style.flex = '1';
      wBtn.textContent = `${isDisc ? '✓ ' : isActive ? '● ' : '📍 '}${lm.name} (${dist}m)`;
      wBtn.addEventListener('click', () => {
        activeWaypoint = isActive ? null : lm;
        showTrailCamToast(activeWaypoint ? `📍 Waypoint: ${lm.name}` : '📍 Waypoint cleared');
        openPhoneApp('compass');
      });
      row.appendChild(wBtn);
      if (isDisc && !player.isDriving) {
        const ftBtn = document.createElement('button');
        ftBtn.type = 'button';
        ftBtn.className = 'btn-primary';
        ftBtn.textContent = 'Go';
        ftBtn.style.padding = '4px 8px';
        ftBtn.addEventListener('click', () => {
          player.playerPos.set(lm.x, getTerrainHeight(lm.x, lm.z) + 1.72, lm.z + 2.5);
          onFirewatchDeck = false;
          closeModalsAndResume();
          showTrailCamToast(`Fast traveled to ${lm.name}`);
        });
        row.appendChild(ftBtn);
      }
      wpCard.appendChild(row);
    }
    phoneAppBody.appendChild(wpCard);
  } else if (appId === 'audio') {
    phoneAppTitle.textContent = 'Field Audio';
    const card = document.createElement('div');
    card.className = 'phone-card-item';
    card.innerHTML = `<strong>Soundscape &amp; Effects</strong><br><small>Status: ${audio.isMuted ? 'Muted' : 'Active'}</small>`;
    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = audio.isMuted ? 'btn-primary' : 'btn-secondary';
    muteBtn.textContent = audio.isMuted ? 'Unmute Game Audio' : 'Mute Game Audio';
    muteBtn.addEventListener('click', () => {
      audio.setMuted(!audio.isMuted);
      refreshPauseUI();
      openPhoneApp('audio');
    });
    card.appendChild(muteBtn);
    phoneAppBody.appendChild(card);
  } else if (appId === 'calls') {
    phoneAppTitle.textContent = 'Wildlife Calls';
    const card = document.createElement('div');
    card.className = 'phone-card-item';
    card.innerHTML = '<strong>Field Whistle &amp; Bird Call</strong><br><small style="opacity:0.78">Plays a gentle lure call to attract nearby wildlife within 32m.</small>';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary';
    btn.textContent = 'Play Wildlife Call';
    btn.addEventListener('click', () => {
      audio.playWhistle?.();
      const n = wildlife.attractNearby?.(player.playerPos, 32) || 0;
      btn.textContent = n > 0 ? `✓ Called ${n} nearby` : 'Call echoed…';
      setTimeout(() => { btn.textContent = 'Play Wildlife Call'; }, 2000);
    });
    card.appendChild(btn);
    phoneAppBody.appendChild(card);
  } else if (appId === 'cams') {
    phoneAppTitle.textContent = 'Trail Cam Feed';
    const log = saveState.trailCamLog || [];
    if (!log.length) {
      phoneAppBody.innerHTML = '<div class="phone-card-item">No trail cam triggers yet. Press <b>T</b> in the field to place a trail camera!</div>';
      return;
    }
    for (const item of log.slice(0, 12)) {
      const card = document.createElement('div');
      card.className = 'phone-card-item';
      card.innerHTML = `<strong>Cam #${item.camId}: ${item.speciesName}</strong> (${'★'.repeat(item.stars || 1)})<br><small>${item.behavior} • +$${item.payout}</small>`;
      phoneAppBody.appendChild(card);
    }
  }
}

document.querySelectorAll('.phone-app-icon, .phone-dock-btn[data-phone-app]').forEach((btn) => {
  btn.addEventListener('click', () => openPhoneApp(btn.dataset.phoneApp));
});
btnPhoneBack?.addEventListener('click', renderPhoneHome);

// Online Co-op (4-Digit Room Code via PeerJS)
function pushCoopFeed(text) {
  if (!coopFeedEl || !text) return;
  const item = document.createElement('div');
  item.className = 'coop-feed-item';
  item.textContent = text;
  coopFeedEl.appendChild(item);
  while (coopFeedEl.children.length > 4) coopFeedEl.firstChild.remove();
  setTimeout(() => item.remove(), 6100);
}

function appendCoopChat(kind, who, text) {
  if (!coopChatLogEl) return;
  const row = document.createElement('div');
  row.className = `coop-chat-msg ${kind === 'system' ? 'sys' : ''}`;
  if (kind === 'chat') {
    const b = document.createElement('b');
    b.textContent = `${who}: `;
    row.appendChild(b);
    row.appendChild(document.createTextNode(text));
  } else {
    row.textContent = text;
  }
  coopChatLogEl.appendChild(row);
  coopChatLogEl.scrollTop = coopChatLogEl.scrollHeight;
}

const defaultRangerName = saveState.rangerName || `Ranger${Math.floor(10 + Math.random() * 89)}`;
if (!saveState.rangerName) {
  saveState.rangerName = defaultRangerName;
  persistSave();
}
if (coopNameInput) coopNameInput.value = saveState.rangerName;

multiplayer = createMultiplayer({
  scene,
  worldRefGetter: () => world,
  onStatusChange: ({ role, roomCode, state, message }) => {
    if (coopStatusText) {
      coopStatusText.textContent = message || 'Offline (Solo)';
      coopStatusText.className = `coop-status ${state === 'hosting' || state === 'connected' ? 'ok' : state === 'error' ? 'err' : ''}`;
    }
    if (coopRoomBox && coopCodeDisplay) {
      const showBox = role !== 'offline' && !!roomCode;
      coopRoomBox.classList.toggle('hidden', !showBox);
      if (showBox) coopCodeDisplay.textContent = roomCode;
    }
    if (coopHudLabel) {
      coopHudLabel.textContent = role === 'offline' ? 'Solo' : `${roomCode} (${multiplayer?.playerCount || 1})`;
    }
  },
  onPlayersChange: (players) => {
    if (coopHudLabel && multiplayer) {
      coopHudLabel.textContent = multiplayer.role === 'offline' ? 'Solo' : `${multiplayer.roomCode} (${players.length})`;
    }
    if (!coopRosterEl) return;
    if (!players.length) {
      coopRosterEl.innerHTML = '<div class="coop-empty">Not in an online room yet</div>';
      return;
    }
    coopRosterEl.innerHTML = '';
    for (const p of players) {
      const row = document.createElement('div');
      row.className = 'coop-player-item';
      const bObj = BIOMES.find((b) => b.id === p.biomeId);
      const nameSpan = document.createElement('span');
      nameSpan.textContent = `${p.isHost ? '👑 ' : '🌿 '}${p.name}${p.isSelf ? ' (You)' : ''}`;
      const biomeSpan = document.createElement('small');
      biomeSpan.textContent = bObj ? bObj.name : p.biomeId;
      row.append(nameSpan, biomeSpan);
      coopRosterEl.appendChild(row);
    }
  },
  onWorldSync: ({ biomeId, timeIndex: tIdx, weatherIndex: wIdx }) => {
    if (biomeId && biomeId !== getActiveBiomeId()) switchBiome(biomeId);
    if (typeof tIdx === 'number' && tIdx !== timeIndex) setTimeOfDay(tIdx);
    if (typeof wIdx === 'number' && wIdx !== weatherIndex) setWeather(wIdx);
  },
  onFeedEvent: (ev) => {
    if (!ev) return;
    if (ev.kind === 'photo') {
      const msg = `📷 ${ev.name} snapped ${ev.speciesName} (${'★'.repeat(ev.stars || 1)})`;
      pushCoopFeed(msg);
      appendCoopChat('system', '', msg);
    } else if (ev.kind === 'chat') {
      pushCoopFeed(`💬 ${ev.name}: ${ev.text}`);
      appendCoopChat('chat', ev.name, ev.text);
    } else if (ev.kind === 'system') {
      pushCoopFeed(`🌐 ${ev.text}`);
      appendCoopChat('system', '', ev.text);
    }
  },
});

multiplayer.setLocalIdentity({
  name: saveState.rangerName,
  appearance: saveState.appearance,
  gear: cachedGear,
  vehicleId: saveState.equippedVehicle || 'ranger',
  vehicleColor: saveState.vehicleColor || '#3f5e45',
});
multiplayer.setLocalWorldMeta({
  biomeId: getActiveBiomeId(),
  timeIndex,
  weatherIndex,
});

coopNameInput?.addEventListener('input', () => {
  const clean = coopNameInput.value.trim().slice(0, 18) || 'Ranger';
  saveState.rangerName = clean;
  persistSave();
  multiplayer.setLocalIdentity({ name: clean });
});

btnCoopHost?.addEventListener('click', () => {
  multiplayer.setLocalIdentity({ name: coopNameInput?.value || saveState.rangerName });
  multiplayer.hostRoom();
});

btnCoopJoin?.addEventListener('click', () => {
  multiplayer.setLocalIdentity({ name: coopNameInput?.value || saveState.rangerName });
  multiplayer.joinRoom(coopJoinInput?.value);
});

coopJoinInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') btnCoopJoin?.click();
});

btnCoopLeave?.addEventListener('click', () => multiplayer.leaveRoom());

btnCoopCopyCode?.addEventListener('click', async () => {
  if (!multiplayer.roomCode) return;
  try {
    await navigator.clipboard.writeText(multiplayer.roomCode);
    btnCoopCopyCode.textContent = 'Copied!';
    setTimeout(() => { btnCoopCopyCode.textContent = 'Copy Code'; }, 1500);
  } catch {}
});

btnCoopCopyLink?.addEventListener('click', async () => {
  if (!multiplayer.roomCode) return;
  const u = new URL(window.location.href);
  u.searchParams.set('room', multiplayer.roomCode);
  try {
    await navigator.clipboard.writeText(u.toString());
    btnCoopCopyLink.textContent = 'Link Copied!';
    setTimeout(() => { btnCoopCopyLink.textContent = 'Copy Link'; }, 1500);
  } catch {}
});

btnCoopSend?.addEventListener('click', () => {
  if (!coopChatInput) return;
  const msg = coopChatInput.value.trim();
  if (!msg) return;
  multiplayer.sendChat(msg);
  coopChatInput.value = '';
});

coopChatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') btnCoopSend?.click();
});

const urlRoom = new URLSearchParams(window.location.search).get('room');
if (urlRoom && /^\d{4}$/.test(urlRoom) && coopJoinInput) {
  coopJoinInput.value = urlRoom;
  openModal('coop');
}

let resetArmed = false;
let resetArmedTimer = null;
btnResetSave.addEventListener('click', () => {
  if (!resetArmed) {
    resetArmed = true;
    btnResetSave.textContent = 'Click Again to Confirm Reset!';
    clearTimeout(resetArmedTimer);
    resetArmedTimer = setTimeout(() => {
      resetArmed = false;
      btnResetSave.textContent = 'Reset Progress';
    }, 3500);
    return;
  }
  resetArmed = false;
  clearTimeout(resetArmedTimer);
  btnResetSave.textContent = 'Reset Progress';
  saveState = {
    credits: 0,
    ownedGear: [],
    ownedBodies: ['canmon_r70'],
    ownedLenses: ['canmon_24_105'],
    equippedBody: 'canmon_r70',
    equippedLens: 'canmon_24_105',
    cameraFinish: 'canmon_black',
    ownedVehicles: ['ranger'],
    equippedVehicle: 'ranger',
    xp: 0,
    completedMissions: [],
    trailCamLog: [],
    discoveredLandmarks: [],
    graphicsQuality: isMobileDevice ? 'balanced' : 'high',
    album: {},
  };
  car.setVehicle('ranger');
  camoHide.clear();
  trailCams.clearAll();
  cachedGear = computeGearStats(saveState);
  updateTrailCamCountLabel();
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
btnCloseMirror?.addEventListener('click', closeModalsAndResume);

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
  if (!hasStarted || activeModal) return;

  if (document.pointerLockElement !== renderer.domElement) {
    if (e.target.closest('button')) return;
    lockCursor();
    return;
  }

  if (e.button === 2) {
    if (drone.piloting) {
      stopBurst();
      drone.stopPiloting();
      droneHud.classList.add('hidden');
      applyFilmFilterVisuals();
    } else {
      toggleAim();
    }
  } else if (e.button === 0 && (isAiming || drone.piloting)) {
    startBurst();
  }
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) stopBurst();
});

let fallbackMouseX = null;
let fallbackMouseY = null;
window.addEventListener('mousemove', (e) => {
  if (!hasStarted || activeModal) {
    fallbackMouseX = null;
    fallbackMouseY = null;
    return;
  }
  if (document.pointerLockElement === renderer.domElement) {
    fallbackMouseX = null;
    fallbackMouseY = null;
    if (drone.piloting) drone.onMouseMove(e.movementX, e.movementY);
    else player.onMouseMove(e.movementX, e.movementY);
  } else if (!isMobile && pauseOverlay.classList.contains('hidden') && (e.buttons & 1 || isAiming)) {
    if (fallbackMouseX !== null && fallbackMouseY !== null) {
      const dx = THREE.MathUtils.clamp(e.clientX - fallbackMouseX, -45, 45);
      const dy = THREE.MathUtils.clamp(e.clientY - fallbackMouseY, -45, 45);
      if (drone.piloting) drone.onMouseMove(dx, dy);
      else player.onMouseMove(dx, dy);
    }
    fallbackMouseX = e.clientX;
    fallbackMouseY = e.clientY;
  } else {
    fallbackMouseX = null;
    fallbackMouseY = null;
  }
});

window.addEventListener(
  'wheel',
  (e) => {
    if (activeModal) return;
    if (drone.piloting) {
      drone.adjustZoom(e.deltaY < 0 ? 1 : -1, cachedGear.droneGimbal);
    } else if (isAiming) {
      player.adjustZoom(e.deltaY < 0 ? 1 : -1, cachedGear);
    }
  },
  { passive: true }
);

window.addEventListener('keydown', (e) => {
  if (e.code === 'F3' || e.code === 'Backquote') {
    e.preventDefault();
    showPerfOverlay = !showPerfOverlay;
    perfBadgeEl?.classList.toggle('hidden', !showPerfOverlay);
    return;
  }
  if (!hasStarted) return;

  if (e.code === 'Tab') {
    e.preventDefault();
    if (e.repeat) return;
    if (activeModal === 'pocket') closeModalsAndResume();
    else if (!activeModal) openModal('pocket');
    return;
  }
  if (e.code === 'KeyM') {
    e.preventDefault();
    if (e.repeat) return;
    if (activeModal === 'phone') closeModalsAndResume();
    else if (!activeModal) openModal('phone');
    return;
  }

  if (activeModal) return;
  if (!pauseOverlay.classList.contains('hidden')) return;

  player.keys.add(e.code);

  if (e.repeat) return;

  if (e.code === 'KeyE') {
    if (!drone.piloting) handleInteract();
  } else if (e.code === 'KeyF') {
    if (!drone.piloting) {
      if (isBinoculars) {
        isBinoculars = false;
        binocularsOverlay?.classList.add('hidden');
      }
      toggleAim();
    }
  } else if (e.code === 'KeyB' && !drone.piloting) {
    if (isAiming) toggleAim(false);
    isBinoculars = !isBinoculars;
    binocularsOverlay?.classList.toggle('hidden', !isBinoculars);
    if (!isBinoculars) {
      camera.fov = 68;
      camera.updateProjectionMatrix();
    }
  } else if (e.code === 'KeyH' && !player.isDriving && !drone.piloting) {
    const res = camoHide.toggle(player.playerPos, player.getYaw());
    audio.playDoorThud();
    showTrailCamToast(`🏕 ${res.msg}`);
  } else if (e.code === 'KeyG') {
    if (drone.piloting) {
      stopBurst();
      drone.stopPiloting();
      droneHud.classList.add('hidden');
      camera.fov = 68;
      camera.updateProjectionMatrix();
      applyFilmFilterVisuals();
    } else {
      const distToCar = player.playerPos.distanceTo(car.carGroup.position);
      if (player.isDriving || distToCar < 14 || drone.mode !== 'docked') {
        if (isAiming) toggleAim(false);
        player.keys.delete('ShiftLeft');
        const ok = drone.deploy();
        if (!ok) showTrailCamToast('🔋 Drone battery low! Recharge on 4x4 roof.');
        else applyFilmFilterVisuals();
      } else {
        showTrailCamToast('🚁 Move closer to your 4x4 roof to deploy drone.');
      }
    }
  } else if (e.code === 'KeyR' && drone.mode !== 'docked') {
    stopBurst();
    drone.recallToRoof();
    droneHud.classList.add('hidden');
    camera.fov = 68;
    camera.updateProjectionMatrix();
    applyFilmFilterVisuals();
    showTrailCamToast('🚁 Drone returning to 4x4 roof...');
  } else if (e.code === 'KeyQ' && (isAiming || drone.piloting)) {
    cycleFilmFilter();
  } else if (e.code === 'KeyZ' && isAiming && !drone.piloting) {
    apertureIdx = (apertureIdx + 1) % APERTURE_MODES.length;
    const ap = APERTURE_MODES[apertureIdx];
    if (vfApertureEl) vfApertureEl.textContent = ap.label.split(' ')[0];
    viewfinder?.classList.toggle('vf-soft-dof', ap.soft);
    showTrailCamToast(`Aperture: ${ap.label}`);
  } else if (e.code === 'KeyP' && !player.isDriving && !drone.piloting) {
    tripodActive = !tripodActive;
    showTrailCamToast(tripodActive ? '📷 Tripod Deployed (0% Camera Sway)' : '📷 Tripod Packed');
  } else if (e.code === 'KeyK' && !player.isDriving && !drone.piloting) {
    if (whistleCooldown <= 0) {
      whistleCooldown = 6.0;
      if (player.isBoating) {
        const h = boat.boatGroup.rotation.y;
        const lx = boat.boatGroup.position.x + Math.sin(h) * 4.2;
        const lz = boat.boatGroup.position.z + Math.cos(h) * 4.2;
        boat.spawnSplash(lx, -0.45, lz, 7, 2.4);
        const n = wildlife.attractWaterWildlife?.(new THREE.Vector3(lx, -0.45, lz), 48) || 0;
        showTrailCamToast(n > 0 ? `🎣 Toss Water Lure: ${n} water ${n === 1 ? 'animal' : 'animals'} approaching!` : '🎣 Water lure splashed into the pond...');
      } else {
        audio.playWhistle?.();
        const n = wildlife.attractNearby?.(player.playerPos, 28) || 0;
        showTrailCamToast(n > 0 ? `🎵 Whistle called ${n} curious ${n === 1 ? 'animal' : 'animals'}!` : '🎵 Whistle echoed across the reserve...');
      }
    }
  } else if (e.code === 'KeyN') {
    showMinimap = !showMinimap;
    showTrailCamToast(showMinimap ? '🗺️ GPS Radar ON' : '🗺️ GPS Radar OFF');
  } else if (e.code === 'KeyT' && !player.isDriving && !drone.piloting) {
    const res = trailCams.placeCamera(player.playerPos, player.getYaw(), cachedGear.tcMaxCams);
    if (!res.ok) {
      showTrailCamToast(`📡 ${res.reason}`);
    } else {
      updateTrailCamCountLabel();
      audio.playDoorThud();
      showTrailCamToast(`📡 Trail Cam #${res.cam.id} deployed (${res.count}/${cachedGear.tcMaxCams})`);
    }
  } else if (e.code === 'KeyL' && (player.isDriving || player.isBoating) && !drone.piloting) {
    if (player.isDriving) {
      car.setHeadlights(!car.headlightsOn);
      lightsStateEl.textContent = car.headlightsOn ? 'ON' : 'OFF';
    } else if (player.isBoating) {
      boat.setLantern(!boat.lanternOn);
      lightsStateEl.textContent = boat.lanternOn ? 'ON' : 'OFF';
    }
  } else if (e.code === 'KeyR' && player.isBoating && !drone.piloting) {
    const res = boat.toggleFishing?.();
    if (res?.action === 'cast') {
      audio.playFishSplash?.();
      showTrailCamToast('🎣 Cast fishing line! Wait for a bite, then press R to reel in.');
    } else if (res?.action === 'caught' && res.fish) {
      audio.playDiscoveryChime?.();
      audio.playFishSplash?.();
      saveState.credits += res.fish.reward;
      saveState.xp = (saveState.xp || 0) + res.fish.xp;
      persistSave();
      updateHudStats();
      showTrailCamToast(`🐟 Caught ${res.fish.name}! +$${res.fish.reward} (+${res.fish.xp} XP)`);
    } else if (res?.action === 'retract') {
      showTrailCamToast('🎣 Reeled in line.');
    }
  } else if (e.code === 'KeyV' && !drone.piloting) {
    if (player.isDriving || player.isBoating) {
      player.toggleCarCam();
    } else {
      const m = player.cycleViewMode();
      const label = m === 'third' ? 'Third-Person View' : m === 'wide' ? 'Wide Orbit View' : 'First-Person View';
      showTrailCamToast(`👁 ${label}`);
    }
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
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5)));
  syncMobileClass();
  renderedOnce = false;
});

// =========================================================
// Mobile-Only Touch Input Wiring (no-op on desktop mice)
// =========================================================
let mobileSneakOn = false;
let joyTouchId = null;
let lookTouchId = null;
let lastLookX = 0;
let lastLookY = 0;

function resetJoystick() {
  joyTouchId = null;
  if (touchJoystickKnob) touchJoystickKnob.style.transform = 'translate(0px, 0px)';
  if (!player.isDriving && !player.isBoating) {
    player.keys.delete('KeyW');
    player.keys.delete('KeyS');
  }
  player.keys.delete('KeyA');
  player.keys.delete('KeyD');
  player.keys.delete('ShiftLeft');
}

function updateJoystickFromPoint(clientX, clientY) {
  if (!touchJoystickEl || !touchJoystickKnob) return;
  const rect = touchJoystickEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = 40;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  touchJoystickKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  const dead = 10;
  if ((player.isDriving || player.isBoating) && !drone.piloting) {
    // When driving, left stick steers only; Gas/Brake pedals control KeyW/KeyS
    if (dx < -dead) player.keys.add('KeyA'); else player.keys.delete('KeyA');
    if (dx > dead) player.keys.add('KeyD'); else player.keys.delete('KeyD');
    player.keys.delete('ShiftLeft');
  } else {
    if (dy < -dead) player.keys.add('KeyW'); else player.keys.delete('KeyW');
    if (dy > dead) player.keys.add('KeyS'); else player.keys.delete('KeyS');
    if (dx < -dead) player.keys.add('KeyA'); else player.keys.delete('KeyA');
    if (dx > dead) player.keys.add('KeyD'); else player.keys.delete('KeyD');
    // Auto-sprint only on foot (never while piloting drone, where ShiftLeft = descend)
    if (!drone.piloting && dist > 34) player.keys.add('ShiftLeft');
    else player.keys.delete('ShiftLeft');
  }
}

if (touchJoystickEl) {
  touchJoystickEl.addEventListener('touchstart', (e) => {
    if (!isMobile || !hasStarted || activeModal) return;
    e.preventDefault();
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    updateJoystickFromPoint(t.clientX, t.clientY);
  }, { passive: false });
  touchJoystickEl.addEventListener('touchmove', (e) => {
    if (joyTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        e.preventDefault();
        updateJoystickFromPoint(t.clientX, t.clientY);
        break;
      }
    }
  }, { passive: false });
  const endJoy = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        resetJoystick();
        break;
      }
    }
  };
  touchJoystickEl.addEventListener('touchend', endJoy, { passive: true });
  touchJoystickEl.addEventListener('touchcancel', endJoy, { passive: true });
}

// Open-canvas touch drag to look around + 2-finger pinch-to-zoom (independent from joystick!)
let pinchActive = false;
let lastPinchDist = 0;
let pinchAccum = 0;

function getTouchDist(t1, t2) {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

renderer.domElement.addEventListener('touchstart', (e) => {
  if (!isMobile || !hasStarted || activeModal) return;
  if (e.touches.length === 2 && (isAiming || drone.piloting)) {
    e.preventDefault();
    pinchActive = true;
    lookTouchId = null;
    lastPinchDist = getTouchDist(e.touches[0], e.touches[1]);
    pinchAccum = 0;
    return;
  }
  if (lookTouchId !== null || pinchActive) return;
  const t = e.changedTouches[0];
  lookTouchId = t.identifier;
  lastLookX = t.clientX;
  lastLookY = t.clientY;
}, { passive: false });

renderer.domElement.addEventListener('touchmove', (e) => {
  if (!isMobile || activeModal) return;
  if (pinchActive && e.touches.length >= 2 && (isAiming || drone.piloting)) {
    e.preventDefault();
    const dist = getTouchDist(e.touches[0], e.touches[1]);
    pinchAccum += dist - lastPinchDist;
    lastPinchDist = dist;
    const stepPx = 18;
    while (Math.abs(pinchAccum) >= stepPx) {
      const dir = pinchAccum > 0 ? 1 : -1;
      pinchAccum -= dir * stepPx;
      if (drone.piloting) drone.adjustZoom(dir, cachedGear.droneGimbal);
      else if (isAiming) player.adjustZoom(dir, cachedGear);
    }
    return;
  }
  if (lookTouchId === null) return;
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      const dx = (t.clientX - lastLookX) * 1.45;
      const dy = (t.clientY - lastLookY) * 1.45;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
      if (drone.piloting) drone.onMouseMove(dx, dy);
      else player.onMouseMove(dx, dy);
      break;
    }
  }
}, { passive: false });

const endLook = (e) => {
  if (e.touches.length < 2) {
    pinchActive = false;
    pinchAccum = 0;
  }
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      lookTouchId = null;
      break;
    }
  }
};
renderer.domElement.addEventListener('touchend', endLook, { passive: true });
renderer.domElement.addEventListener('touchcancel', endLook, { passive: true });

// Action button helpers
const bindTap = (el, fn) => {
  if (!el) return;
  el.addEventListener('touchstart', (e) => {
    if (!isMobile || !hasStarted || activeModal) return;
    e.preventDefault();
    e.stopPropagation();
    fn();
  }, { passive: false });
  el.addEventListener('click', (e) => {
    if (!isMobile || !hasStarted || activeModal) return;
    e.preventDefault();
    e.stopPropagation();
  });
};

bindTap(tbtnInteract, () => {
  if (!drone.piloting) handleInteract();
});

bindTap(tbtnCam, () => {
  if (drone.piloting) {
    stopBurst();
    drone.stopPiloting();
    droneHud.classList.add('hidden');
    camera.fov = 68;
    camera.updateProjectionMatrix();
    applyFilmFilterVisuals();
  } else {
    if (isBinoculars) {
      isBinoculars = false;
      binocularsOverlay?.classList.add('hidden');
    }
    toggleAim();
  }
});

if (tbtnSnap) {
  tbtnSnap.addEventListener('touchstart', (e) => {
    if (!isMobile || !hasStarted || activeModal) return;
    e.preventDefault();
    e.stopPropagation();
    startBurst();
  }, { passive: false });
  const endSnap = () => stopBurst();
  tbtnSnap.addEventListener('touchend', endSnap, { passive: true });
  tbtnSnap.addEventListener('touchcancel', endSnap, { passive: true });
}

bindTap(tbtnView, () => {
  if (drone.piloting) return;
  if (player.isDriving) {
    player.toggleCarCam();
  } else {
    const m = player.cycleViewMode();
    const label = m === 'third' ? 'Third-Person View' : m === 'wide' ? 'Wide Orbit View' : 'First-Person View';
    showTrailCamToast(`👁 ${label}`);
  }
});

bindTap(tbtnTripod, () => {
  if (!player.isDriving && !drone.piloting) {
    tripodActive = !tripodActive;
    tbtnTripod?.classList.toggle('active', tripodActive);
    showTrailCamToast(tripodActive ? '📷 Tripod Deployed (0% Sway)' : '📷 Tripod Packed');
  }
});

bindTap(tbtnWhistle, () => {
  if (!player.isDriving && !drone.piloting && whistleCooldown <= 0) {
    whistleCooldown = 6.0;
    audio.playWhistle?.();
    const n = wildlife.attractNearby?.(player.playerPos, 28) || 0;
    showTrailCamToast(n > 0 ? `🎵 Whistle called ${n} curious ${n === 1 ? 'animal' : 'animals'}!` : '🎵 Whistle echoed across the reserve...');
  }
});

bindTap(tbtnSneak, () => {
  mobileSneakOn = !mobileSneakOn;
  if (mobileSneakOn) player.keys.add('KeyC');
  else player.keys.delete('KeyC');
  tbtnSneak.classList.toggle('active', mobileSneakOn);
});

bindTap(tbtnHide, () => {
  if (!player.isDriving && !drone.piloting) {
    const res = camoHide.toggle(player.playerPos, player.getYaw());
    audio.playDoorThud();
    showTrailCamToast(`🏕 ${res.msg}`);
  }
});

bindTap(tbtnTrailCam, () => {
  if (!player.isDriving && !drone.piloting) {
    const res = trailCams.placeCamera(player.playerPos, player.getYaw(), cachedGear.tcMaxCams);
    if (!res.ok) showTrailCamToast(`📡 ${res.reason}`);
    else {
      updateTrailCamCountLabel();
      audio.playDoorThud();
      showTrailCamToast(`📡 Trail Cam #${res.cam.id} deployed (${res.count}/${cachedGear.tcMaxCams})`);
    }
  }
});

bindTap(tbtnDrone, () => {
  if (drone.piloting) {
    stopBurst();
    drone.stopPiloting();
    droneHud.classList.add('hidden');
    camera.fov = 68;
    camera.updateProjectionMatrix();
    applyFilmFilterVisuals();
  } else {
    const distToCar = player.playerPos.distanceTo(car.carGroup.position);
    if (player.isDriving || distToCar < 14 || drone.mode !== 'docked') {
      if (isAiming) toggleAim(false);
      player.keys.delete('ShiftLeft');
      const ok = drone.deploy();
      if (!ok) showTrailCamToast('🔋 Drone battery low! Recharge on 4x4 roof.');
      else applyFilmFilterVisuals();
    } else {
      showTrailCamToast('🚁 Move closer to your 4x4 roof to deploy drone.');
    }
  }
});

bindTap(tbtnFilter, () => {
  cycleFilmFilter();
});

const bindHoldKey = (el, keyCode) => {
  if (!el) return;
  el.addEventListener('touchstart', (e) => {
    if (!isMobile || !hasStarted || activeModal) return;
    e.preventDefault();
    player.keys.add(keyCode);
  }, { passive: false });
  const rel = () => player.keys.delete(keyCode);
  el.addEventListener('touchend', rel, { passive: true });
  el.addEventListener('touchcancel', rel, { passive: true });
};
bindHoldKey(tbtnDroneUp, 'Space');
bindHoldKey(tbtnDroneDown, 'ShiftLeft');
bindHoldKey(tbtnGas, 'KeyW');
bindHoldKey(tbtnBrake, 'KeyS');

bindTap(tbtnDroneReturn, () => {
  if (drone.mode !== 'docked') {
    stopBurst();
    drone.recallToRoof();
    droneHud.classList.add('hidden');
    camera.fov = 68;
    camera.updateProjectionMatrix();
    applyFilmFilterVisuals();
    showTrailCamToast('🚁 Drone returning to 4x4 roof...');
  }
});

syncMobileClass();
updateHudStats();
updateTrailCamCountLabel();
applyFilmFilterVisuals();
world.updateGalleryFrames?.(saveState.album);
setTimeOfDay(1);
setWeather(0);
// Pre-compile all outdoor/foliage/water shaders during boot so stepping out of the cabin never hitches
try { renderer.compile(scene, camera); } catch { /* ignore */ }
setLoadStep(100, 'Welcome to Pinewood Valley!');
if (loadingScreen) {
  setTimeout(() => {
    loadingScreen.classList.add('fade-out');
    setTimeout(() => loadingScreen.classList.add('hidden'), 480);
  }, 420);
}

const clock = new THREE.Clock();
let lastMinimapDraw = -1;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const isPaused = !hasStarted || !pauseOverlay.classList.contains('hidden');
  const isModalBlocking = activeModal === 'laptop' || activeModal === 'rest' || activeModal === 'pocket' || activeModal === 'phone' || activeModal === 'coop';

  // Keep live 3D mirror preview animating smoothly while mirror modal is open
  if (activeModal === 'mirror' && mirrorRenderer && mirrorScene && mirrorCamera && mirrorAvatar) {
    if (mirrorDragX === null) mirrorRotY += dt * 0.45;
    mirrorAvatar.group.rotation.y = mirrorRotY;
    mirrorAvatar.animate(dt, elapsed, { moving: false });
    mirrorRenderer.render(mirrorScene, mirrorCamera);
    return;
  }

  // Skip heavy world/wildlife/GPU render behind static full-screen modals after initial frame
  if ((isPaused || isModalBlocking) && renderedOnce) {
    return;
  }
  renderedOnce = true;

  if (whistleCooldown > 0) whistleCooldown = Math.max(0, whistleCooldown - dt);
  const gearForPlayer = tripodActive ? { ...cachedGear, swayMult: 0 } : cachedGear;
  const pState = drone.piloting
    ? {
        isDriving: player.isDriving,
        isSittingAnim: false,
        carState: { speedKmh: 0, rpm: 0, headlightsOn: car.headlightsOn },
        isSneaking: false,
        isSprinting: false,
        isAiming: false,
        isMovingOnFoot: false,
        stamina: 100,
        surface: 'grass',
        nearby: null,
        focalMm: 24,
        targetAnimal: null,
      }
    : player.update(dt, elapsed, gearForPlayer, isBinoculars);
  if (drone.piloting) {
    car.update(dt, { throttle: 0, steer: 0, handbrake: true, isOccupied: false }, cachedGear.turboTires);
  }
  const droneState = drone.update(dt, elapsed, player.keys, camera, cachedGear);
  const carSpeed = pState.carState ? pState.carState.speedKmh / 3.6 : 0;
  const focusPos = drone.piloting ? drone.pos : player.playerPos;

  const inHide = !drone.piloting && !pState.isDriving && camoHide.isPlayerInside(player.playerPos);
  const effectiveStealth = inHide ? cachedGear.stealthMult * 0.28 : cachedGear.stealthMult;
  const droneStealthAlt = cachedGear.droneStealth ? 5 : 14;

  wildlife.update(
    dt,
    elapsed,
    focusPos,
    drone.piloting ? drone.pos.y > droneStealthAlt : pState.isSneaking || inHide,
    effectiveStealth,
    car.carGroup.position,
    carSpeed,
    TIME_PRESETS[timeIndex].id,
    camera
  );
  trailCams.update(dt, elapsed, wildlife.animals, TIME_PRESETS[timeIndex], (cap) => {
    saveState.credits += cap.payout;
    if (!Array.isArray(saveState.trailCamLog)) saveState.trailCamLog = [];
    saveState.trailCamLog.unshift({
      camId: cap.camId,
      speciesId: cap.animal.speciesId,
      speciesName: cap.animal.name,
      behavior: cap.behavior,
      stars: cap.stars,
      payout: cap.payout,
      dist: cap.dist,
      timeLabel: cap.timeLabel,
    });
    if (saveState.trailCamLog.length > 30) saveState.trailCamLog.length = 30;
    persistSave();
    updateHudStats();
    audio.playShutter();
    showTrailCamToast(`📡 Trail Cam #${cap.camId}: ${cap.animal.name} (${'★'.repeat(cap.stars)}) • +$${cap.payout}`);
  }, cachedGear);
  world.update(dt, elapsed, focusPos);
  audio.update(dt, {
    isDriving: pState.isDriving,
    carSpeed,
    carRpm: pState.carState ? pState.carState.rpm : 0,
    isMovingOnFoot: pState.isMovingOnFoot,
    isSprinting: pState.isSprinting,
    isSneaking: pState.isSneaking,
    surface: pState.surface,
    biomeId: getActiveBiomeId(),
    timeId: TIME_PRESETS[timeIndex].id,
    playerPos: player.playerPos,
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
    nextStance = drone.piloting ? 'Piloting Drone' : pState.isAiming ? 'Shooting from 4x4' : 'Driving 4x4';
    drivingHud.classList.toggle('hidden', pState.isAiming || drone.piloting);
    controlsHint.classList.add('hidden');
    walkDot.classList.add('hidden');
    if (pState.carState && pState.carState.speedKmh !== lastSpeed) {
      lastSpeed = pState.carState.speedKmh;
      carSpeedEl.textContent = String(lastSpeed);
    }
    const nextLights = pState.carState?.headlightsOn ? 'ON' : 'OFF';
    if (nextLights !== lastLights) {
      lastLights = nextLights;
      lightsStateEl.textContent = nextLights;
    }
  } else if (pState.isBoating) {
    nextStance = drone.piloting ? 'Piloting Drone' : pState.isAiming ? 'Shooting from Canoe' : 'Paddling Canoe';
    drivingHud.classList.toggle('hidden', pState.isAiming || drone.piloting);
    controlsHint.classList.add('hidden');
    walkDot.classList.add('hidden');
    if (pState.boatState && pState.boatState.speedKmh !== lastSpeed) {
      lastSpeed = pState.boatState.speedKmh;
      carSpeedEl.textContent = String(lastSpeed);
    }
    const nextLights = pState.boatState?.lanternOn ? 'ON' : 'OFF';
    if (nextLights !== lastLights) {
      lastLights = nextLights;
      lightsStateEl.textContent = nextLights;
    }
    if (pState.boatState?.justBit) {
      audio.playFishSplash?.();
      showTrailCamToast('🐟 TROUT BITE! Press R NOW to reel it in!');
    }
    if (pState.boatState && Math.abs(pState.boatState.rawSpeed) > 2.2 && Math.random() < dt * 2.2) {
      audio.playPaddleSplash?.(Math.min(1, Math.abs(pState.boatState.rawSpeed) / 10));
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

  const nearCam = !pState.isDriving && !drone.piloting ? trailCams.getNearestCamera(player.playerPos) : null;
  currentNearby = nearCam
    ? { id: 'pickup_trailcam', camId: nearCam.id, label: `Pick Up Trail Cam #${nearCam.id}` }
    : pState.nearby;
  if (currentNearby && !pState.isDriving && !pState.isAiming && !drone.piloting && !activeModal) {
    interactPrompt.classList.remove('hidden');
    if (currentNearby.label !== lastNearbyText) {
      lastNearbyText = currentNearby.label;
      interactLabel.textContent = lastNearbyText;
    }
  } else {
    interactPrompt.classList.add('hidden');
  }

  droneHud.classList.toggle('hidden', !drone.piloting || !!activeModal);
  if (drone.piloting) {
    controlsHint.classList.add('hidden');
    drivingHud.classList.add('hidden');
    walkDot.classList.add('hidden');
    droneAltEl.textContent = String(droneState.altitude);
    droneSpdEl.textContent = String(droneState.speedKmh);
    droneDistEl.textContent = String(droneState.distToCar);
    droneBatEl.textContent = String(droneState.battery);
    droneBatBadge.classList.toggle('low-bat', droneState.battery < 25);
    stanceIndicator.textContent = '🚁 Piloting Drone';
  }

  if (isBinoculars && !drone.piloting && !activeModal) {
    if (Math.abs(camera.fov - 16) > 0.05) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, 16, Math.min(1, dt * 10));
      if (Math.abs(camera.fov - 16) <= 0.05) camera.fov = 16;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    let bestAnimal = null;
    let bestScreen = 0.22;
    for (const a of wildlife.animals) {
      if (!a.group.visible) continue;
      tmpBinocVec.copy(a.group.position);
      tmpBinocVec.y += a.centerOffset;
      const d = camera.position.distanceTo(tmpBinocVec);
      if (d > 160) continue;
      tmpBinocVec.project(camera);
      const sd = Math.hypot(tmpBinocVec.x, tmpBinocVec.y);
      if (tmpBinocVec.z >= -1 && tmpBinocVec.z <= 1 && sd < bestScreen) {
        bestScreen = sd;
        bestAnimal = { a, d: Math.round(d) };
      }
    }
    let binocTxt = bestAnimal
      ? `${bestAnimal.a.name} • ${bestAnimal.d}m • ${bestAnimal.a.behaviorLabel}`
      : 'Scanning...';
    if (!bestAnimal) {
      let nearestRare = null;
      let rareDist = 9999;
      for (const a of wildlife.animals) {
        if (!a.group.visible) continue;
        if (a.rarity !== 'Rare' && a.rarity !== 'Legendary') continue;
        const d = Math.hypot(a.group.position.x - player.playerPos.x, a.group.position.z - player.playerPos.z);
        if (d < rareDist) { rareDist = d; nearestRare = a; }
      }
      if (nearestRare) {
        const dx = nearestRare.group.position.x - player.playerPos.x;
        const dz = nearestRare.group.position.z - player.playerPos.z;
        const deg = (Math.round((Math.atan2(dx, -dz) * 180) / Math.PI) + 360) % 360;
        const card = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
        binocTxt = `Tracking Ping: Rare ${nearestRare.name} • ${Math.round(rareDist)}m ${card}`;
      }
    }
    binocTargetEl.textContent = binocTxt;
  }

  // Interactive Landmark Discovery (+60 XP, +$40)
  if (hasStarted && !activeModal) {
    const bId = getActiveBiomeId();
    const lmsNow = BIOME_LANDMARKS[bId] || [];
    for (const lm of lmsNow) {
      const lmKey = `${bId}:${lm.name}`;
      if ((saveState.discoveredLandmarks || []).includes(lmKey)) continue;
      if (Math.hypot(player.playerPos.x - lm.x, player.playerPos.z - lm.z) < 18) {
        if (!Array.isArray(saveState.discoveredLandmarks)) saveState.discoveredLandmarks = [];
        saveState.discoveredLandmarks.push(lmKey);
        saveState.xp = (saveState.xp || 0) + 60;
        saveState.credits += 40;
        persistSave();
        updateHudStats();
        showTrailCamToast(`Landmark Discovered: ${lm.name} (+60 XP, +$40)`);
      }
    }
  }

  if (inHide) {
    stanceIndicator.textContent = '🏕 Inside Camo Hide';
  }

  if (pState.isAiming) {
    const lensStr = `${cachedGear.body.name} • ${pState.focalMm}mm ${cachedGear.aperture}`;
    if (lensStr !== lastLensText) {
      lastLensText = lensStr;
      vfLens.textContent = lensStr;
    }
    const nextTarget = pState.targetAnimal
      ? `${pState.targetAnimal.animal.variant ? `✨ ${pState.targetAnimal.animal.variant} ` : ''}${pState.targetAnimal.animal.name} • ${pState.targetAnimal.animal.behaviorLabel} • ${Math.round(pState.targetAnimal.dist)}m`
      : '';
    const curLockId = pState.targetAnimal ? pState.targetAnimal.animal.group : null;
    if (curLockId && curLockId !== lastAfLockedId) playAfBeep();
    lastAfLockedId = curLockId;
    if (vfLevelBar) {
      const tilt = THREE.MathUtils.clamp(camera.rotation.z * 28 + Math.sin(elapsed * 1.2) * (tripodActive ? 0 : 1.1), -6, 6);
      vfLevelBar.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
    }
    vfReticle.classList.toggle('locked', !!pState.targetAnimal);
    if (nextTarget !== lastTargetText) {
      lastTargetText = nextTarget;
      vfTargetName.textContent = nextTarget;
    }
  }

  if (mobileControlsEl) {
    mobileControlsEl.classList.toggle('hidden', !isMobile || !hasStarted || !!activeModal);
  }
  if (isMobile) {
    tbtnInteract?.classList.toggle('ready', !!currentNearby || player.isDriving || player.isBoating);
    tbtnSnap?.classList.toggle('hidden', !isAiming && !drone.piloting);
    touchDroneRow?.classList.toggle('hidden', !drone.piloting);
    touchDriveRow?.classList.toggle('hidden', (!player.isDriving && !player.isBoating) || drone.piloting);
    tbtnDrone?.classList.toggle('active', drone.piloting);
    tbtnCam?.classList.toggle('active', isAiming);
  }

  // Keep player 3D avatar synced & visible in Third-Person, Wide Orbit, and inside vehicles!
  if (pState.isDriving) {
    if (playerAvatar.group.parent !== car.carGroup) car.carGroup.add(playerAvatar.group);
    const vId = saveState.equippedVehicle || 'ranger';
    const seatZ = vId === 'van' ? 1.35 : vId === 'buggy' ? -0.18 : 0.14;
    const seatY = vId === 'buggy' ? 0.16 : vId === 'van' ? 0.12 : 0.04;
    const seatX = vId === 'buggy' ? -0.38 : -0.44;
    playerAvatar.group.scale.setScalar(0.84);
    playerAvatar.group.position.set(seatX, seatY, seatZ);
    playerAvatar.group.rotation.set(0, 0, 0);
    playerAvatar.group.visible = !pState.isAiming;
    playerAvatar.animate(dt, elapsed, { seated: true });
  } else if (pState.isBoating) {
    if (playerAvatar.group.parent !== boat.boatGroup) boat.boatGroup.add(playerAvatar.group);
    playerAvatar.group.scale.setScalar(0.86);
    playerAvatar.group.position.set(0, 0.28, -0.35);
    playerAvatar.group.rotation.set(0, 0, 0);
    playerAvatar.group.visible = !pState.isAiming;
    playerAvatar.animate(dt, elapsed, { seated: true });
  } else {
    if (playerAvatar.group.parent !== scene) scene.add(playerAvatar.group);
    playerAvatar.group.scale.setScalar(1.0);
    const showBody = !isAiming && !drone.piloting && !pState.isSittingAnim && (player.viewMode === 'third' || player.viewMode === 'wide');
    playerAvatar.group.visible = showBody;
    if (showBody) {
      playerAvatar.group.position.set(player.playerPos.x, player.playerPos.y - 1.7, player.playerPos.z);
      playerAvatar.group.rotation.set(0, player.getYaw() + Math.PI, 0);
      playerAvatar.animate(dt, elapsed, {
        moving: pState.isMovingOnFoot,
        sprinting: pState.isSprinting,
        sneaking: pState.isSneaking,
        seated: false,
      });
    }
  }

  multiplayer?.update(dt, elapsed, {
    biomeId: getActiveBiomeId(),
    x: player.playerPos.x,
    y: player.playerPos.y - 1.7,
    z: player.playerPos.z,
    yaw: player.getYaw() + Math.PI,
    moving: !!pState.isMovingOnFoot,
    sprinting: !!pState.isSprinting,
    sneaking: !!pState.isSneaking,
    driving: !!pState.isDriving,
    carX: car.carGroup.position.x,
    carY: car.carGroup.position.y,
    carZ: car.carGroup.position.z,
    carYaw: car.carGroup.rotation.y,
    carLights: !!car.headlightsOn,
    droneActive: drone.mode !== 'docked',
    droneX: drone.pos.x,
    droneY: drone.pos.y,
    droneZ: drone.pos.z,
    droneYaw: drone.yaw || 0,
  });

  if (elapsed - lastMinimapDraw >= 0.08) {
    lastMinimapDraw = elapsed;
    drawMinimap();
  }

  // Soft Out-of-Bounds Warning + 2.0s Forced Return to Playable Reserve
  if (hasStarted && !activeModal) {
    const activePos = drone.piloting ? drone.pos : player.isDriving ? car.carGroup.position : player.playerPos;
    const distFromCenter = Math.hypot(activePos.x, activePos.z);
    if (distFromCenter > SOFT_BOUND_RADIUS) {
      oobTimer += dt;
      const remain = Math.max(0, OOB_RETURN_DELAY - oobTimer);
      oobWarningEl?.classList.remove('hidden');
      if (oobTextEl) {
        oobTextEl.textContent = `Turn back! Returning to reserve in ${remain.toFixed(1)}s…`;
      }
      if (oobTimer >= OOB_RETURN_DELAY || distFromCenter > SOFT_BOUND_RADIUS + 26) {
        oobTimer = 0;
        oobWarningEl?.classList.add('hidden');
        const ang = Math.atan2(activePos.z, activePos.x);
        const safeR = SOFT_BOUND_RADIUS - 16;
        const safeX = Math.cos(ang) * safeR;
        const safeZ = Math.sin(ang) * safeR;
        const backYaw = Math.atan2(-safeX, -safeZ);
        if (drone.piloting) {
          drone.recallToRoof();
          droneHud.classList.add('hidden');
          applyFilmFilterVisuals();
          showTrailCamToast('🚁 Signal limit reached — drone returning to 4x4 roof!');
        } else if (player.isDriving) {
          tmpTeleportVec.set(safeX, 0, safeZ);
          car.teleportTo(tmpTeleportVec, backYaw);
          showTrailCamToast('⚠️ Returned inside reserve boundary.');
        } else {
          tmpTeleportVec.set(safeX, 2.2, safeZ);
          player.teleportTo(tmpTeleportVec, backYaw);
          showTrailCamToast('⚠️ Returned inside reserve boundary.');
        }
      }
    } else if (oobTimer > 0) {
      oobTimer = 0;
      oobWarningEl?.classList.add('hidden');
    }
  } else {
    oobTimer = 0;
    oobWarningEl?.classList.add('hidden');
  }

  if (burstActive) {
    if ((!isAiming && !drone.piloting) || activeModal || burstCount >= 5) {
      stopBurst();
    } else {
      burstCooldown -= dt;
      if (burstCooldown <= 0) {
        burstCooldown = 0.24;
        burstCount += 1;
        pendingPhotoCapture = true;
      }
    }
  }

  if (renderer.shadowMap.enabled && (++shadowFrameCounter % 5) === 0) {
    renderer.shadowMap.needsUpdate = true;
  }
  if (saveState.graphicsQuality === 'high') {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }

  if (showPerfOverlay && perfBadgeEl) {
    perfFrames++;
    const now = performance.now();
    if (now - perfLastSample >= 400) {
      const fps = Math.round((perfFrames * 1000) / (now - perfLastSample));
      const info = renderer.info.render;
      perfBadgeEl.textContent = `${fps} FPS • ${info.calls} calls • ${Math.round(info.triangles / 1000)}k tris`;
      perfFrames = 0;
      perfLastSample = now;
    }
  }

  if (pendingPhotoCapture) {
    processPendingPhotoCapture();
  }
}

animate();
