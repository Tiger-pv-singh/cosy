import * as THREE from 'three';

export const WORLD_RADIUS = 142;
export const POND_CENTER = new THREE.Vector2(38, -24);
export const POND_RADIUS = 16.0;
export const WATER_LEVEL = -0.45;

export const CABIN_CENTER = { x: -44, z: 46 };
export const CABIN_FLOOR_Y = 2.05;

export const ROAD_POINTS = [
  new THREE.Vector2(-35, 46),
  new THREE.Vector2(-24, 34),
  new THREE.Vector2(-14, 16),
  new THREE.Vector2(4, 14),
  new THREE.Vector2(20, 2),
  new THREE.Vector2(26, -18),
  new THREE.Vector2(14, -36),
  new THREE.Vector2(-10, -44),
  new THREE.Vector2(-34, -42),
];

export const TIME_PRESETS = [
  {
    id: 'morning',
    label: 'Morning Mist',
    skyTop: 0x7ea8c9,
    skyHorizon: 0xdfeaf0,
    fog: 0xd9e6ed,
    fogDensity: 0.0075,
    sunColor: 0xffe2be,
    sunIntensity: 1.45,
    hemiSky: 0xdcebf7,
    hemiGround: 0x4c6b42,
    hemiIntensity: 0.85,
    sunPos: new THREE.Vector3(-70, 26, 52),
    fireflyOpacity: 0.25,
    nightFactor: 0.15,
    cloudColor: 0xfff5ea,
  },
  {
    id: 'sunny',
    label: 'Sunny Noon',
    skyTop: 0x3b86c9,
    skyHorizon: 0xb7dff0,
    fog: 0xb3dae8,
    fogDensity: 0.0038,
    sunColor: 0xfff7e4,
    sunIntensity: 1.9,
    hemiSky: 0xc2ebff,
    hemiGround: 0x52783e,
    hemiIntensity: 0.85,
    sunPos: new THREE.Vector3(52, 82, 42),
    fireflyOpacity: 0.12,
    nightFactor: 0.0,
    cloudColor: 0xffffff,
  },
  {
    id: 'golden',
    label: 'Golden Hour',
    skyTop: 0x5e6991,
    skyHorizon: 0xf7b072,
    fog: 0xefb480,
    fogDensity: 0.0055,
    sunColor: 0xffab52,
    sunIntensity: 2.0,
    hemiSky: 0xffcda0,
    hemiGround: 0x5d4b2d,
    hemiIntensity: 0.75,
    sunPos: new THREE.Vector3(-82, 20, -44),
    fireflyOpacity: 0.58,
    nightFactor: 0.35,
    cloudColor: 0xffd2a8,
  },
  {
    id: 'dusk',
    label: 'Firefly Dusk',
    skyTop: 0x111930,
    skyHorizon: 0x38466e,
    fog: 0x2b3654,
    fogDensity: 0.0072,
    sunColor: 0x99b3ff,
    sunIntensity: 0.65,
    hemiSky: 0x4a5b8c,
    hemiGround: 0x1f2b21,
    hemiIntensity: 0.52,
    sunPos: new THREE.Vector3(44, 48, -62),
    fireflyOpacity: 1.0,
    nightFactor: 1.0,
    cloudColor: 0x5d6a8a,
  },
];

function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distToSegment(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? THREE.MathUtils.clamp((wx * vx + wz * vz) / lenSq, 0, 1) : 0;
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

export function getRoadDistance(x, z) {
  let minDist = Infinity;
  for (let i = 0; i < ROAD_POINTS.length - 1; i++) {
    const a = ROAD_POINTS[i];
    const b = ROAD_POINTS[i + 1];
    const d = distToSegment(x, z, a.x, a.y, b.x, b.y);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

export function getCreekDistance(x, z) {
  const d1 = distToSegment(x, z, -65, 28, -14, 16);
  const d2 = distToSegment(x, z, -14, 16, 12, -2);
  const d3 = distToSegment(x, z, 12, -2, 34, -20);
  return Math.min(d1, d2, d3);
}

export function getTerrainHeight(x, z) {
  let h =
    Math.sin(x * 0.032) * Math.cos(z * 0.032) * 2.2 +
    Math.sin(x * 0.08 + 1.1) * Math.sin(z * 0.075) * 0.65 +
    Math.cos(x * 0.21 + z * 0.17) * 0.12;

  // Scenic Overlook Ridge around (-36, -44)
  const distOverlook = Math.hypot(x - -36, z - -44);
  if (distOverlook < 26) {
    const t = 1 - distOverlook / 26;
    h += t * t * (3 - 2 * t) * 5.2;
  }

  // Enclosing mountain rim
  const distCenter = Math.hypot(x, z);
  if (distCenter > 88) {
    const rim = (distCenter - 88) / 48;
    h += rim * rim * 14.5;
  }

  // Cabin Clearing around (-40, 46)
  const distCabin = Math.hypot(x - -39, z - 46);
  if (distCabin < 20) {
    const t = Math.max(0, 1 - distCabin / 20);
    const smooth = t * t * (3 - 2 * t);
    h = THREE.MathUtils.lerp(h, 1.6, smooth);
  }

  // Mirror Pond basin
  const distPond = Math.hypot(x - POND_CENTER.x, z - POND_CENTER.y);
  if (distPond < POND_RADIUS + 5.5) {
    const t = Math.max(0, 1 - distPond / (POND_RADIUS + 5.5));
    const smooth = t * t * (3 - 2 * t);
    h = THREE.MathUtils.lerp(h, -1.7, smooth);
  }

  // Creek channel
  const creekDist = getCreekDistance(x, z);
  if (creekDist < 5.2) {
    const t = 1 - creekDist / 5.2;
    const smooth = t * t * (3 - 2 * t);
    h = THREE.MathUtils.lerp(h, -1.15, smooth * 0.85);
  }

  // Bridge approach ramp
  const distBridge = Math.hypot(x - -14, z - 16);
  if (distBridge < 8.5 && getRoadDistance(x, z) < 4.5 && distBridge > 3.8) {
    h = Math.max(h, 0.28);
  }

  return h;
}

export function getWalkableHeight(x, z) {
  let ground = getTerrainHeight(x, z);

  if (x >= -47.8 && x <= -37.2 && z >= 42.2 && z <= 49.8) {
    return Math.max(ground, CABIN_FLOOR_Y);
  }
  if (x > -37.2 && x <= -35.6 && z >= 44.2 && z <= 47.8) {
    const t = 1 - (x - -37.2) / 1.6;
    return Math.max(ground, THREE.MathUtils.lerp(ground, CABIN_FLOOR_Y, t));
  }
  if (x >= -17.2 && x <= -10.8 && z >= 11.2 && z <= 20.8) {
    return Math.max(ground, 0.55);
  }
  if (x >= 21.5 && x <= 26.8 && z >= -23.5 && z <= -19.2) {
    return Math.max(ground, WATER_LEVEL + 0.36);
  }
  return ground;
}

export function isDeepWater(x, z) {
  if (x >= -17.2 && x <= -10.8 && z >= 11.2 && z <= 20.8) return false;
  if (x >= 21.5 && x <= 26.8 && z >= -23.5 && z <= -19.2) return false;
  return getTerrainHeight(x, z) < WATER_LEVEL - 0.15;
}

export function getSurfaceType(x, z) {
  if (x >= -47.8 && x <= -35.6 && z >= 42.2 && z <= 49.8) return 'wood';
  if (x >= -17.2 && x <= -10.8 && z >= 11.2 && z <= 20.8) return 'wood';
  if (x >= 21.5 && x <= 26.8 && z >= -23.5 && z <= -19.2) return 'wood';
  if (getRoadDistance(x, z) < 3.4) return 'dirt';
  if (getTerrainHeight(x, z) < WATER_LEVEL + 0.35) return 'sand';
  return 'grass';
}

function createSkyDome() {
  const skyUniforms = {
    topColor: { value: new THREE.Color(0x3b86c9) },
    bottomColor: { value: new THREE.Color(0xb7dff0) },
  };
  const skyGeo = new THREE.SphereGeometry(250, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        float t = pow(max(h, 0.0), 0.55);
        gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
      }
    `,
  });
  return { mesh: new THREE.Mesh(skyGeo, skyMat), uniforms: skyUniforms };
}

function makeGroundDetailTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 205 + Math.floor(Math.random() * 50);
    ctx.fillStyle = `rgb(${v},${v + 3},${v - 4})`;
    ctx.fillRect(x, y, 2, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  return tex;
}

function makeBarkTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4c8bc';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 128;
    const v = 135 + Math.floor(Math.random() * 75);
    ctx.fillStyle = `rgba(${v},${v - 8},${v - 16},0.45)`;
    ctx.fillRect(x, 0, 1 + Math.random() * 2.5, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createWorld(scene) {
  const rand = mulberry32(9124);
  const colliders = [];
  const wallBoxes = [];
  const perches = [];
  const interactables = [];
  const nightLights = [];
  const lilyPadPositions = [];
  const logSpots = [];

  // Sky Dome & Sun Disc
  const sky = createSkyDome();
  scene.add(sky.mesh);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(7.5, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff5d6, fog: false })
  );
  scene.add(sunDisc);

  // Soft Drifting Clouds
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    transparent: true,
    opacity: 0.86,
  });
  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const cg = new THREE.Group();
    const puffs = 3 + Math.floor(rand() * 3);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(3.2 + rand() * 2.5, 12, 10), cloudMat);
      m.position.set((p - 1) * 3.8 + (rand() - 0.5) * 2, (rand() - 0.5) * 1.2, (rand() - 0.5) * 2.5);
      m.scale.set(1.4, 0.65, 1.1);
      cg.add(m);
    }
    cg.position.set((rand() - 0.5) * 240, 44 + rand() * 18, (rand() - 0.5) * 240);
    scene.add(cg);
    clouds.push({ group: cg, speed: 0.5 + rand() * 0.6 });
  }

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xc2ebff, 0x52783e, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff7e4, 1.9);
  sunLight.position.set(52, 82, 42);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 210;
  const d = 56;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Smooth High-Resolution Terrain (balanced 144x144 for silky FPS)
  const segs = 144;
  const size = WORLD_RADIUS * 2.25;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = [];
  const grassLush = new THREE.Color(0x558c42);
  const grassWarm = new THREE.Color(0x6e9d48);
  const mossCol = new THREE.Color(0x3f6e38);
  const dirtCol = new THREE.Color(0x9d7c54);
  const sandCol = new THREE.Color(0xcab68a);
  const cliffCol = new THREE.Color(0x6e6a60);

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getTerrainHeight(x, z);
    posAttr.setY(i, y);

    const roadDist = getRoadDistance(x, z);
    const creekDist = getCreekDistance(x, z);
    let c;

    if (y < WATER_LEVEL + 0.25) {
      c = sandCol.clone().lerp(dirtCol, 0.25);
    } else if (roadDist < 3.2) {
      const blend = THREE.MathUtils.clamp((roadDist - 1.6) / 1.6, 0, 1);
      c = dirtCol.clone().lerp(grassWarm, blend * 0.55);
    } else if (creekDist < 6.5) {
      c = mossCol.clone().lerp(grassLush, (creekDist - 3.0) / 3.5);
    } else if (y > 5.0) {
      c = mossCol.clone().lerp(cliffCol, THREE.MathUtils.clamp((y - 5.0) / 5.0, 0, 0.7));
    } else {
      const noise = (Math.sin(x * 0.06) + Math.cos(z * 0.06) + 2) * 0.25;
      c = grassLush.clone().lerp(grassWarm, noise);
    }
    colors.push(c.r, c.g, c.b);
  }

  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const groundDetailTex = makeGroundDetailTexture();
  groundDetailTex.colorSpace = THREE.SRGBColorSpace;
  const barkTex = makeBarkTexture();
  barkTex.colorSpace = THREE.SRGBColorSpace;

  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: groundDetailTex,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Realistic Reflective Water (fast single-pass material, no redundant shadow receive)
  const waterGeo = new THREE.PlaneGeometry(size * 0.9, size * 0.9, 12, 12);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2f7588,
    roughness: 0.1,
    metalness: 0.48,
    transparent: true,
    opacity: 0.86,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = WATER_LEVEL;
  scene.add(water);

  // ========================
  // DETAILED PINEWOOD CABIN
  // ========================
  const cabinGroup = new THREE.Group();
  const logMat = new THREE.MeshStandardMaterial({ color: 0x6f482c, map: barkTex, bumpMap: barkTex, bumpScale: 0.06, roughness: 0.86 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x452d1d, map: barkTex, bumpMap: barkTex, bumpScale: 0.05, roughness: 0.88 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x8f623d, map: barkTex, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x344437, roughness: 0.82 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6d6962, bumpMap: groundDetailTex, bumpScale: 0.15, roughness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd1a44a, roughness: 0.28, metalness: 0.75 });
  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdcf0ff,
    roughness: 0.08,
    metalness: 0.28,
    transparent: true,
    opacity: 0.3,
  });

  // Porch + Main Floor
  const deck = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.5, 7.6), floorMat);
  deck.position.set(-42.5, CABIN_FLOOR_Y - 0.25, 46);
  deck.castShadow = true;
  deck.receiveShadow = true;
  cabinGroup.add(deck);

  // Cozy Woven Interior Rug + Border
  const rugBorder = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.024, 4.4),
    new THREE.MeshStandardMaterial({ color: 0xd6c3a3, roughness: 0.95 })
  );
  rugBorder.position.set(-43.8, CABIN_FLOOR_Y + 0.015, 46);
  rugBorder.receiveShadow = true;
  cabinGroup.add(rugBorder);

  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.032, 4.0),
    new THREE.MeshStandardMaterial({ color: 0x8c3b32, roughness: 0.95 })
  );
  rug.position.set(-43.8, CABIN_FLOOR_Y + 0.02, 46);
  rug.receiveShadow = true;
  cabinGroup.add(rug);

  // Welcome Mat on Porch
  const welcomeMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.025, 1.3),
    new THREE.MeshStandardMaterial({ color: 0x9c784c, roughness: 0.95 })
  );
  welcomeMat.position.set(-39.8, CABIN_FLOOR_Y + 0.015, 46);
  cabinGroup.add(welcomeMat);

  // Porch Steps & Side Railings
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 3.6), darkWoodMat);
    step.position.set(-36.9 + s * 0.52, CABIN_FLOOR_Y - 0.12 - s * 0.15, 46);
    step.receiveShadow = true;
    cabinGroup.add(step);
  }
  for (const rz of [42.6, 49.4]) {
    const porchRail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.1), darkWoodMat);
    porchRail.position.set(-39.0, CABIN_FLOOR_Y + 0.95, rz);
    cabinGroup.add(porchRail);
    for (let p = 0; p < 4; p++) {
      const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 6), darkWoodMat);
      bal.position.set(-40.1 + p * 0.72, CABIN_FLOOR_Y + 0.46, rz);
      cabinGroup.add(bal);
    }
  }
  for (const rz of [43.3, 48.7]) {
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.5), darkWoodMat);
    frontRail.position.set(-37.6, CABIN_FLOOR_Y + 0.95, rz);
    cabinGroup.add(frontRail);
  }

  // Log Cabin Walls (stacked cylinder logs with real window opening on South wall)
  function addLogWall(cx, cz, length, axis, height = 3.2, baseOffset = 0, layers = 8) {
    const g = new THREE.Group();
    const r = height / (layers * 2);
    for (let i = 0; i < layers; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(r, r, length, 10), logMat);
      if (axis === 'x') log.rotation.z = Math.PI / 2;
      else log.rotation.x = Math.PI / 2;
      log.position.set(cx, CABIN_FLOOR_Y + baseOffset + r + i * r * 2, cz);
      log.castShadow = true;
      log.receiveShadow = true;
      g.add(log);
    }
    cabinGroup.add(g);
  }

  // Back wall (-X)
  addLogWall(-47.5, 46, 7.2, 'z');
  wallBoxes.push({ minX: -47.85, maxX: -47.15, minZ: 42.3, maxZ: 49.7 });

  // North wall (-Z)
  addLogWall(-44, 42.5, 7.2, 'x');
  wallBoxes.push({ minX: -47.7, maxX: -40.3, minZ: 42.15, maxZ: 42.85 });

  // South wall (+Z) with REAL open window looking out over the forest! (x: -45.2 to -42.8)
  addLogWall(-46.4, 49.5, 2.5, 'x'); // West of window
  addLogWall(-41.6, 49.5, 2.5, 'x'); // East of window
  addLogWall(-44.0, 49.5, 2.4, 'x', 1.05, 0, 3); // Below window
  addLogWall(-44.0, 49.5, 2.4, 'x', 0.9, 2.3, 3); // Above window
  wallBoxes.push({ minX: -47.7, maxX: -40.3, minZ: 49.15, maxZ: 49.85 });

  // Framed Window with Wooden Sill & Muntins
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 0.04), windowGlassMat);
  winGlass.position.set(-44.0, CABIN_FLOOR_Y + 1.68, 49.5);
  cabinGroup.add(winGlass);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.08, 0.42), darkWoodMat);
  winSill.position.set(-44.0, CABIN_FLOOR_Y + 1.06, 49.45);
  cabinGroup.add(winSill);
  const winMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.25, 0.08), darkWoodMat);
  winMullionV.position.set(-44.0, CABIN_FLOOR_Y + 1.68, 49.5);
  cabinGroup.add(winMullionV);
  const winMullionH = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.08), darkWoodMat);
  winMullionH.position.set(-44.0, CABIN_FLOOR_Y + 1.68, 49.5);
  cabinGroup.add(winMullionH);

  // Front Wall split for Doorway + Door Frame Trim
  addLogWall(-40.5, 43.65, 2.4, 'z');
  wallBoxes.push({ minX: -40.85, maxX: -40.15, minZ: 42.3, maxZ: 44.8 });

  addLogWall(-40.5, 48.35, 2.4, 'z');
  wallBoxes.push({ minX: -40.85, maxX: -40.15, minZ: 47.2, maxZ: 49.7 });

  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, 2.4), logMat);
  doorHeader.position.set(-40.5, CABIN_FLOOR_Y + 2.82, 46);
  cabinGroup.add(doorHeader);

  for (const dz of [44.85, 47.15]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.45, 0.1), darkWoodMat);
    jamb.position.set(-40.5, CABIN_FLOOR_Y + 1.22, dz);
    cabinGroup.add(jamb);
  }

  // Porch Pillars & Exposed Interior Roof Rafters + Ceiling Pendant Lamp
  for (const pz of [42.6, 49.4]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 12), darkWoodMat);
    pillar.position.set(-37.6, CABIN_FLOOR_Y + 1.6, pz);
    pillar.castShadow = true;
    cabinGroup.add(pillar);
    colliders.push({ x: -37.6, z: pz, r: 0.3 });
  }
  for (const rx of [-46.0, -44.0, -42.0]) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 6.8), darkWoodMat);
    rafter.position.set(rx, CABIN_FLOOR_Y + 3.22, 46);
    cabinGroup.add(rafter);
  }

  // Hanging Cabin Pendant Lamp
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6), darkWoodMat);
  lampCord.position.set(-44.0, CABIN_FLOOR_Y + 3.6, 46);
  cabinGroup.add(lampCord);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 14, 1, true), brassMat);
  lampShade.position.set(-44.0, CABIN_FLOOR_Y + 3.12, 46);
  cabinGroup.add(lampShade);
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffc66b, emissiveIntensity: 1.8 })
  );
  lampBulb.position.set(-44.0, CABIN_FLOOR_Y + 3.04, 46);
  cabinGroup.add(lampBulb);

  // Two-sided pitched roof panels + warm wood interior ceiling lining
  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 4.9), roofMat);
  roofLeft.position.set(-42.5, CABIN_FLOOR_Y + 3.88, 43.8);
  roofLeft.rotation.x = -0.45;
  roofLeft.castShadow = true;
  roofLeft.receiveShadow = true;
  cabinGroup.add(roofLeft);

  const ceilingLeft = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.06, 4.75), floorMat);
  ceilingLeft.position.set(-42.5, CABIN_FLOOR_Y + 3.74, 43.85);
  ceilingLeft.rotation.x = -0.45;
  cabinGroup.add(ceilingLeft);

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 4.9), roofMat);
  roofRight.position.set(-42.5, CABIN_FLOOR_Y + 3.88, 48.2);
  roofRight.rotation.x = 0.45;
  roofRight.castShadow = true;
  roofRight.receiveShadow = true;
  cabinGroup.add(roofRight);

  const ceilingRight = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.06, 4.75), floorMat);
  ceilingRight.position.set(-42.5, CABIN_FLOOR_Y + 3.74, 48.15);
  ceilingRight.rotation.x = 0.45;
  cabinGroup.add(ceilingRight);

  // Ridge Beam, Porch Crossbeam & Gable End Triangles (back, front wall, and porch!)
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.26, 0.26), darkWoodMat);
  ridgeBeam.position.set(-42.5, CABIN_FLOOR_Y + 4.92, 46);
  cabinGroup.add(ridgeBeam);

  const porchBeam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 7.2), darkWoodMat);
  porchBeam.position.set(-37.6, CABIN_FLOOR_Y + 3.15, 46);
  cabinGroup.add(porchBeam);

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.6, 0);
  gableShape.lineTo(3.6, 0);
  gableShape.lineTo(0, 1.75);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.3, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  for (const gx of [-47.65, -40.65, -37.75]) {
    const gable = new THREE.Mesh(gableGeo, logMat);
    gable.position.set(gx, CABIN_FLOOR_Y + 3.2, 46);
    gable.castShadow = true;
    cabinGroup.add(gable);
  }

  // Stone Chimney, Fireplace Surround, Mantel & Firewood Logs
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.0, 5.4, 1.3), stoneMat);
  chimney.position.set(-47.1, CABIN_FLOOR_Y + 2.7, 46);
  chimney.castShadow = true;
  cabinGroup.add(chimney);

  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 1.9), stoneMat);
  hearthBase.position.set(-46.65, CABIN_FLOOR_Y + 0.07, 46);
  cabinGroup.add(hearthBase);

  for (const fz of [45.28, 46.72]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.25, 0.35), stoneMat);
    pillar.position.set(-46.85, CABIN_FLOOR_Y + 0.65, fz);
    cabinGroup.add(pillar);
  }
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 2.05), darkWoodMat);
  mantel.position.set(-46.8, CABIN_FLOOR_Y + 1.32, 46);
  cabinGroup.add(mantel);

  // Brass Lantern on Mantel
  const mantelLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.26, 8), brassMat);
  mantelLantern.position.set(-46.72, CABIN_FLOOR_Y + 1.5, 45.45);
  cabinGroup.add(mantelLantern);

  // Stacked Firewood Logs + Glowing Ember
  for (let l = 0; l < 2; l++) {
    const fLog = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.72, 8), darkWoodMat);
    fLog.rotation.x = Math.PI / 2;
    fLog.rotation.z = l === 0 ? 0.15 : -0.18;
    fLog.position.set(-46.7, CABIN_FLOOR_Y + 0.22, 46 + (l - 0.5) * 0.18);
    cabinGroup.add(fLog);
  }
  const ember = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xff8029, emissive: 0xff5a1f, emissiveIntensity: 1.7 })
  );
  ember.position.set(-46.7, CABIN_FLOOR_Y + 0.34, 46);
  cabinGroup.add(ember);

  const cabinLight = new THREE.PointLight(0xffb469, 2.6, 15);
  cabinLight.position.set(-44.0, CABIN_FLOOR_Y + 2.85, 46);
  cabinGroup.add(cabinLight);

  const porchLight = new THREE.PointLight(0xffcb80, 1.9, 14);
  porchLight.position.set(-38.0, CABIN_FLOOR_Y + 2.5, 46);
  cabinGroup.add(porchLight);
  nightLights.push(cabinLight, porchLight);

  // Hanging Porch Lantern attached cleanly to porch beam with chain rod
  const porchCord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.65, 6), darkWoodMat);
  porchCord.position.set(-37.6, CABIN_FLOOR_Y + 2.9, 46);
  cabinGroup.add(porchCord);
  const porchLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.28, 8), brassMat);
  porchLantern.position.set(-37.6, CABIN_FLOOR_Y + 2.52, 46);
  cabinGroup.add(porchLantern);
  porchLight.position.set(-37.6, CABIN_FLOOR_Y + 2.35, 46);

  // Bed + Folded Blanket + Bedside Nightstand
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 1.4), darkWoodMat);
  bedFrame.position.set(-45.7, CABIN_FLOOR_Y + 0.21, 43.8);
  bedFrame.castShadow = true;
  cabinGroup.add(bedFrame);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 1.42), darkWoodMat);
  headboard.position.set(-46.82, CABIN_FLOOR_Y + 0.48, 43.8);
  cabinGroup.add(headboard);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.26, 1.25),
    new THREE.MeshStandardMaterial({ color: 0x4d7352, roughness: 0.9 })
  );
  mattress.position.set(-45.7, CABIN_FLOOR_Y + 0.48, 43.8);
  cabinGroup.add(mattress);

  const quilt = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.28, 1.28),
    new THREE.MeshStandardMaterial({ color: 0xa64b3b, roughness: 0.92 })
  );
  quilt.position.set(-45.18, CABIN_FLOOR_Y + 0.49, 43.8);
  cabinGroup.add(quilt);

  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.16, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.85 })
  );
  pillow.position.set(-46.45, CABIN_FLOOR_Y + 0.64, 43.8);
  cabinGroup.add(pillow);

  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.56, 0.6), darkWoodMat);
  nightstand.position.set(-46.7, CABIN_FLOOR_Y + 0.28, 44.85);
  cabinGroup.add(nightstand);

  interactables.push({
    id: 'bed',
    label: 'Take Rest (Change Time / Restore Stamina)',
    pos: new THREE.Vector3(-45.3, CABIN_FLOOR_Y + 0.8, 44.3),
    radius: 2.6,
  });

  // Bookshelf with Field Guide Books against North Wall
  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.85, 0.45), darkWoodMat);
  shelfFrame.position.set(-42.3, CABIN_FLOOR_Y + 0.92, 42.95);
  shelfFrame.castShadow = true;
  cabinGroup.add(shelfFrame);
  const bookCols = [0xc94a38, 0x3b6e8c, 0x528246, 0xd99b38, 0x73527d];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 5; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.28 + (b % 2) * 0.05, 0.28),
        new THREE.MeshStandardMaterial({ color: bookCols[(row + b) % bookCols.length], roughness: 0.8 })
      );
      book.position.set(-42.78 + b * 0.22, CABIN_FLOOR_Y + 0.35 + row * 0.55, 43.02);
      cabinGroup.add(book);
    }
  }

  // Framed Wildlife Wall Art on North Wall
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.05), darkWoodMat);
  artFrame.position.set(-44.6, CABIN_FLOOR_Y + 1.85, 42.72);
  cabinGroup.add(artFrame);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x7ca67d, roughness: 0.7 })
  );
  artCanvas.position.set(-44.6, CABIN_FLOOR_Y + 1.85, 42.76);
  cabinGroup.add(artCanvas);

  // Camera Tripod Standing in Corner
  const tripodMat = new THREE.MeshStandardMaterial({ color: 0x24262b, metalness: 0.7, roughness: 0.35 });
  for (let t = 0; t < 3; t++) {
    const a = (t / 3) * Math.PI * 2;
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 1.35, 6), tripodMat);
    tLeg.position.set(-41.35 + Math.cos(a) * 0.18, CABIN_FLOOR_Y + 0.64, 48.75 + Math.sin(a) * 0.18);
    tLeg.rotation.z = -Math.cos(a) * 0.24;
    tLeg.rotation.x = Math.sin(a) * 0.24;
    cabinGroup.add(tLeg);
  }
  const tripodHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.18), tripodMat);
  tripodHead.position.set(-41.35, CABIN_FLOOR_Y + 1.32, 48.75);
  cabinGroup.add(tripodHead);

  // Desk, Chair, Coffee Mug, Desk Lamp & Hinged Laptop
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 0.95), darkWoodMat);
  desk.position.set(-44.2, CABIN_FLOOR_Y + 0.39, 48.5);
  desk.castShadow = true;
  cabinGroup.add(desk);

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.05, 0.12, 12),
    new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.25 })
  );
  mug.position.set(-43.6, CABIN_FLOOR_Y + 0.84, 48.45);
  cabinGroup.add(mug);

  const deskLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 10), brassMat);
  deskLampBase.position.set(-44.85, CABIN_FLOOR_Y + 0.8, 48.62);
  cabinGroup.add(deskLampBase);
  const deskLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 8), brassMat);
  deskLampStem.position.set(-44.85, CABIN_FLOOR_Y + 0.98, 48.62);
  cabinGroup.add(deskLampStem);
  const deskLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.12, 12), brassMat);
  deskLampShade.position.set(-44.8, CABIN_FLOOR_Y + 1.15, 48.55);
  deskLampShade.rotation.z = -0.35;
  cabinGroup.add(deskLampShade);

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), logMat);
  chairSeat.position.set(-44.2, CABIN_FLOOR_Y + 0.48, 47.65);
  chairSeat.castShadow = true;
  cabinGroup.add(chairSeat);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.08), logMat);
  chairBack.position.set(-44.2, CABIN_FLOOR_Y + 0.78, 47.4);
  cabinGroup.add(chairBack);

  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.035, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.35, metalness: 0.6 })
  );
  laptopBase.position.set(-44.2, CABIN_FLOOR_Y + 0.8, 48.5);
  cabinGroup.add(laptopBase);

  // Hinged Laptop Lid Pivot (folds forward onto keyboard at -PI*0.48, opens to +0.22 facing player)
  const laptopLidPivot = new THREE.Group();
  laptopLidPivot.position.set(-44.2, CABIN_FLOOR_Y + 0.82, 48.69);

  const lidShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.38, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.35, metalness: 0.65 })
  );
  lidShell.position.set(0, 0.19, 0);
  laptopLidPivot.add(lidShell);

  const laptopScreenMat = new THREE.MeshStandardMaterial({
    color: 0x8ad6ff,
    emissive: 0x3b96e0,
    emissiveIntensity: 0.1,
  });
  const laptopScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), laptopScreenMat);
  laptopScreen.position.set(0, 0.19, -0.015);
  laptopScreen.rotation.y = Math.PI;
  laptopLidPivot.add(laptopScreen);

  laptopLidPivot.rotation.x = -Math.PI * 0.48; // Closed forward flat over keyboard initially
  cabinGroup.add(laptopLidPivot);

  interactables.push({
    id: 'laptop',
    label: 'Sit & Open Laptop (Windows FieldOS)',
    pos: new THREE.Vector3(-44.2, CABIN_FLOOR_Y + 1.0, 48.2),
    radius: 2.3,
  });

  // Interior Furniture Colliders (prevent walking through bed, desk, shelf, hearth)
  wallBoxes.push(
    { minX: -46.9, maxX: -44.5, minZ: 43.05, maxZ: 44.55 }, // Bed
    { minX: -45.2, maxX: -43.2, minZ: 48.0, maxZ: 49.05 }, // Desk
    { minX: -43.05, maxX: -41.55, minZ: 42.65, maxZ: 43.25 }, // Bookshelf
    { minX: -47.2, maxX: -46.2, minZ: 45.0, maxZ: 47.0 } // Hearth
  );

  scene.add(cabinGroup);

  // Outdoor Campfire Ring & Log Benches beside Cabin
  const campX = -34.5;
  const campZ = 54.0;
  const campY = getTerrainHeight(campX, campZ);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), stoneMat);
    st.scale.set(1.2, 0.7, 1.0);
    st.position.set(campX + Math.cos(a) * 0.75, campY + 0.08, campZ + Math.sin(a) * 0.75);
    scene.add(st);
  }
  const campEmber = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xff8529, emissive: 0xff5a1f, emissiveIntensity: 1.6 })
  );
  campEmber.position.set(campX, campY + 0.14, campZ);
  scene.add(campEmber);
  const campLight = new THREE.PointLight(0xff9e4a, 1.5, 11);
  campLight.position.set(campX, campY + 0.65, campZ);
  scene.add(campLight);
  nightLights.push(campLight);

  for (const angle of [0.3, 2.5]) {
    const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 2.0, 10), logMat);
    bench.rotation.z = Math.PI / 2;
    bench.rotation.y = angle;
    bench.position.set(campX + Math.cos(angle + 1.5) * 2.1, campY + 0.2, campZ + Math.sin(angle + 1.5) * 2.1);
    bench.castShadow = true;
    scene.add(bench);
    colliders.push({ x: bench.position.x, z: bench.position.z, r: 0.7 });
  }

  // Wooden Fence Posts along Cabin Driveway
  for (let i = 0; i < 6; i++) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.0, 10), darkWoodMat);
    const fx = -36 + i * 2.4;
    const fz = 40.5;
    post.position.set(fx, getTerrainHeight(fx, fz) + 0.5, fz);
    post.castShadow = true;
    scene.add(post);
    if (i === 2) {
      perches.push({ pos: new THREE.Vector3(fx, getTerrainHeight(fx, fz) + 1.0, fz), type: 'fence' });
    }
  }

  // Wooden Bridge over Creek
  const bridgeGroup = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.18, 0.66), floorMat);
    plank.position.set(-14, 0.48, 11.4 + i * 0.72);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }
  for (const bx of [-16.8, -11.2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 9.8), darkWoodMat);
    rail.position.set(bx, 1.28, 16.0);
    rail.castShadow = true;
    bridgeGroup.add(rail);
    for (let p = 0; p < 4; p++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), darkWoodMat);
      post.position.set(bx, 0.8, 11.6 + p * 2.9);
      post.castShadow = true;
      bridgeGroup.add(post);
      colliders.push({ x: bx, z: 11.6 + p * 2.9, r: 0.35 });
    }
  }
  perches.push({ pos: new THREE.Vector3(-11.2, 1.38, 16.0), type: 'fence' });
  // Solid Bridge Railing Colliders so neither car nor player can slip between posts
  wallBoxes.push(
    { minX: -16.95, maxX: -16.65, minZ: 11.1, maxZ: 20.9 },
    { minX: -11.35, maxX: -11.05, minZ: 11.1, maxZ: 20.9 }
  );
  scene.add(bridgeGroup);

  // Pond Wooden Dock
  const dockGroup = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 3.6), floorMat);
    plank.position.set(22.0 + i * 0.72, WATER_LEVEL + 0.29, -21.3);
    plank.castShadow = true;
    plank.receiveShadow = true;
    dockGroup.add(plank);
  }
  scene.add(dockGroup);

  // Smooth Organic Boulder Builder (with surface bump texture)
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x7c7970,
    bumpMap: groundDetailTex,
    bumpScale: 0.2,
    roughness: 0.92,
  });
  function makeSmoothRock(radius) {
    const geo = new THREE.IcosahedronGeometry(radius, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n = 1 + 0.14 * Math.sin(vx * 3.1 + vy * 2.3) * Math.cos(vz * 2.7);
      pos.setXYZ(i, vx * n, vy * n, vz * n);
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, rockMat);
  }

  // Sunbathing Rock in Pond
  const turtleRockPos = new THREE.Vector3(POND_CENTER.x - 2.5, WATER_LEVEL - 0.08, POND_CENTER.y + 3.2);
  const turtleRock = makeSmoothRock(1.35);
  turtleRock.scale.set(1.3, 0.45, 1.1);
  turtleRock.position.copy(turtleRockPos);
  turtleRock.castShadow = true;
  turtleRock.receiveShadow = true;
  scene.add(turtleRock);

  // Lily Pads
  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x438240, roughness: 0.65 });
  for (let i = 0; i < 18; i++) {
    const angle = rand() * Math.PI * 2;
    const rad = 3.2 + rand() * (POND_RADIUS - 5);
    const lx = POND_CENTER.x + Math.cos(angle) * rad;
    const lz = POND_CENTER.y + Math.sin(angle) * rad;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55 + rand() * 0.28, 0.55, 0.04, 16), lilyMat);
    pad.position.set(lx, WATER_LEVEL + 0.02, lz);
    scene.add(pad);
    lilyPadPositions.push(new THREE.Vector3(lx, WATER_LEVEL + 0.04, lz));
  }

  // Cattails / Reeds around Pond & Creek
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x4c7838, roughness: 0.8 });
  const cattailHeadMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  for (let i = 0; i < 36; i++) {
    const a = rand() * Math.PI * 2;
    const r = POND_RADIUS - 1.5 + rand() * 2.2;
    const rx = POND_CENTER.x + Math.cos(a) * r;
    const rz = POND_CENTER.y + Math.sin(a) * r;
    const rg = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.25, 8), reedMat);
    stalk.position.y = 0.62;
    rg.add(stalk);
    if (rand() > 0.35) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 8), cattailHeadMat);
      tip.position.y = 1.08;
      rg.add(tip);
    }
    rg.position.set(rx, getTerrainHeight(rx, rz), rz);
    rg.rotation.z = (rand() - 0.5) * 0.15;
    scene.add(rg);
  }

  // Smooth Organic Trees (higher segment count, textured bark)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x593d2b, map: barkTex, roughness: 0.9 });
  const birchMat = new THREE.MeshStandardMaterial({ color: 0xdfd8c7, map: barkTex, roughness: 0.85 });
  const pineMats = [
    new THREE.MeshStandardMaterial({ color: 0x2a5432, roughness: 0.82 }),
    new THREE.MeshStandardMaterial({ color: 0x33623a, roughness: 0.82 }),
  ];
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x4c853c, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0x629642, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0xc98436, roughness: 0.78 }),
  ];

  function addPineTree(x, z, scale = 1) {
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 2.8, 12), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    g.add(trunk);

    const mat = pineMats[Math.floor(rand() * pineMats.length)];
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.05 - i * 0.36, 2.4 - i * 0.22, 16), mat);
      cone.position.y = 2.5 + i * 1.25;
      cone.castShadow = true;
      cone.receiveShadow = true;
      g.add(cone);
    }
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    scene.add(g);
    colliders.push({ x, z, r: 0.85 * scale });

    if (scale > 1.1) {
      perches.push({
        pos: new THREE.Vector3(x + 0.65 * scale, y + 4.4 * scale, z + 0.45 * scale),
        type: 'tree',
      });
    }
  }

  function addLeafTree(x, z, scale = 1) {
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    const isBirch = rand() > 0.45;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.3, 3.0, 12),
      isBirch ? birchMat : trunkMat
    );
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    g.add(trunk);

    const lMat = leafMats[Math.floor(rand() * leafMats.length)];
    const offsets = [
      [0, 3.6, 0, 1.55],
      [0.85, 3.1, 0.45, 1.1],
      [-0.75, 3.2, -0.35, 1.15],
      [0.2, 4.1, -0.4, 1.05],
    ];
    for (const [ox, oy, oz, r] of offsets) {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), lMat);
      crown.position.set(ox, oy, oz);
      crown.castShadow = true;
      crown.receiveShadow = true;
      g.add(crown);
    }

    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    scene.add(g);
    colliders.push({ x, z, r: 0.8 * scale });
  }

  for (let i = 0; i < 250; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 12 + rand() * 108;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;

    if (getRoadDistance(x, z) < 5.8) continue;
    if (getCreekDistance(x, z) < 5.5) continue;
    if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.y) < POND_RADIUS + 3) continue;
    if (Math.hypot(x - -39, z - 46) < 16.5) continue;

    const scale = 0.9 + rand() * 0.72;
    if (rand() > 0.38) addPineTree(x, z, scale);
    else addLeafTree(x, z, scale);
  }

  // Smooth Boulders
  for (let i = 0; i < 65; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 8 + rand() * 98;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    if (getRoadDistance(x, z) < 4.6) continue;
    if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.y) < POND_RADIUS + 1.5) continue;
    if (Math.hypot(x - -39, z - 46) < 15) continue;

    const y = getTerrainHeight(x, z);
    const s = 0.65 + rand() * 1.1;
    const rock = makeSmoothRock(s);
    rock.scale.set(1.25, 0.75, 1.05);
    rock.position.set(x, y + s * 0.3, z);
    rock.rotation.y = rand() * Math.PI;
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
    colliders.push({ x, z, r: s * 0.95 });

    if (s > 0.95) {
      perches.push({ pos: new THREE.Vector3(x, y + s * 0.9, z), type: 'rock' });
    }
  }

  // Overlook Cliff Boulder (hawk sits cleanly on top at +2.08)
  const hawkRockPos = new THREE.Vector3(-36, getTerrainHeight(-36, -44) + 2.08, -44);
  const hawkRock = makeSmoothRock(1.75);
  hawkRock.scale.set(1.3, 0.95, 1.1);
  hawkRock.position.set(-36, getTerrainHeight(-36, -44) + 0.6, -44);
  hawkRock.castShadow = true;
  scene.add(hawkRock);
  colliders.push({ x: -36, z: -44, r: 1.7 });

  // Fallen Logs (squirrel & mushroom spots!)
  const capMat = new THREE.MeshStandardMaterial({ color: 0xc94238, roughness: 0.6 });
  for (let i = 0; i < 12; i++) {
    const lx = (rand() - 0.5) * 140;
    const lz = (rand() - 0.5) * 140;
    if (getRoadDistance(lx, lz) < 6 || isDeepWater(lx, lz)) continue;
    if (Math.hypot(lx - -39, lz - 46) < 16) continue;
    const ly = getTerrainHeight(lx, lz);
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.2, 12), trunkMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = rand() * Math.PI;
    log.position.set(lx, ly + 0.24, lz);
    log.castShadow = true;
    scene.add(log);
    logSpots.push(new THREE.Vector3(lx, ly + 0.54, lz));

    // Tiny mushrooms beside log
    for (let m = 0; m < 2; m++) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), capMat);
      cap.scale.y = 0.6;
      cap.position.set(lx + (rand() - 0.5) * 1.4, ly + 0.14, lz + (rand() - 0.5) * 1.4);
      scene.add(cap);
    }
  }

  // Bushes & Wildflowers
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3e7539, roughness: 0.85 });
  for (let i = 0; i < 85; i++) {
    const x = (rand() - 0.5) * 180;
    const z = (rand() - 0.5) * 180;
    if (getRoadDistance(x, z) < 4.5 || isDeepWater(x, z)) continue;
    if (Math.hypot(x - -39, z - 46) < 13) continue;
    const y = getTerrainHeight(x, z);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.65 + rand() * 0.35, 12, 10), bushMat);
    bush.scale.y = 0.78;
    bush.position.set(x, y + 0.35, z);
    bush.castShadow = true;
    scene.add(bush);
  }

  const flowerColors = [0xf7d046, 0xf27d9d, 0xfff7e6, 0x9b8bf4];
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x457d38 });
  for (let i = 0; i < 200; i++) {
    const x = (rand() - 0.5) * 150;
    const z = (rand() - 0.5) * 150;
    if (getRoadDistance(x, z) < 3.6 || isDeepWater(x, z)) continue;
    const y = getTerrainHeight(x, z);
    const fg = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), stemMat);
    stem.position.y = 0.14;
    fg.add(stem);
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 6),
      new THREE.MeshStandardMaterial({ color: flowerColors[Math.floor(rand() * flowerColors.length)] })
    );
    petal.scale.y = 0.55;
    petal.position.y = 0.29;
    fg.add(petal);
    fg.position.set(x, y, z);
    scene.add(fg);
  }

  // Instanced Swaying Meadow Grass (single GPU draw call!)
  const grassCount = 1800;
  const bladeGeo = new THREE.ConeGeometry(0.06, 0.45, 4);
  bladeGeo.translate(0, 0.225, 0);
  const grassUniforms = { uTime: { value: 0 } };
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x5e9443,
    roughness: 0.85,
  });
  bladeMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float hFactor = clamp(position.y / 0.45, 0.0, 1.0);
         vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
         transformed.x += sin(uTime * 1.8 + instPos.x * 0.35 + instPos.z * 0.25) * 0.09 * hFactor;`
      );
  };
  const grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
  grassMesh.receiveShadow = false;
  const dummy = new THREE.Object3D();
  let placedGrass = 0;
  for (let i = 0; i < 4200 && placedGrass < grassCount; i++) {
    const gx = (rand() - 0.5) * 145;
    const gz = (rand() - 0.5) * 145;
    if (getRoadDistance(gx, gz) < 3.6 || isDeepWater(gx, gz)) continue;
    if (Math.hypot(gx - -39, gz - 46) < 12) continue;
    const gy = getTerrainHeight(gx, gz);
    if (gy < WATER_LEVEL + 0.2) continue;
    dummy.position.set(gx, gy, gz);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.scale.set(0.8 + rand() * 0.6, 0.7 + rand() * 0.8, 0.8 + rand() * 0.6);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(placedGrass++, dummy.matrix);
  }
  grassMesh.count = placedGrass;
  grassMesh.instanceMatrix.needsUpdate = true;
  scene.add(grassMesh);

  // Wooden Trail Signposts
  function addSignpost(x, z, rotY) {
    const sy = getTerrainHeight(x, z);
    const sg = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.8, 8), darkWoodMat);
    post.position.y = 0.9;
    post.castShadow = true;
    sg.add(post);
    const board1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.06), floorMat);
    board1.position.set(0.2, 1.55, 0);
    board1.castShadow = true;
    sg.add(board1);
    const board2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.06), floorMat);
    board2.position.set(-0.18, 1.25, 0.04);
    board2.rotation.y = 0.4;
    board2.castShadow = true;
    sg.add(board2);
    sg.position.set(x, sy, z);
    sg.rotation.y = rotY;
    scene.add(sg);
    colliders.push({ x, z, r: 0.25 });
  }
  addSignpost(-25, 38, 0.6);
  addSignpost(20, -14, -0.4);

  // Ambient Fluttering Butterflies
  const butterflies = [];
  const bfColors = [0xf5c542, 0xf28599, 0x8bd3f7];
  for (let i = 0; i < 24; i++) {
    const bf = new THREE.Group();
    const wingMat = new THREE.MeshBasicMaterial({
      color: bfColors[i % bfColors.length],
      side: THREE.DoubleSide,
    });
    const lw = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.1), wingMat);
    lw.position.x = -0.07;
    const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.1), wingMat);
    rw.position.x = 0.07;
    bf.add(lw, rw);

    const bx = (rand() - 0.5) * 90;
    const bz = (rand() - 0.5) * 90;
    const by = Math.max(WATER_LEVEL + 0.5, getTerrainHeight(bx, bz)) + 1.1;
    bf.position.set(bx, by, bz);
    scene.add(bf);
    butterflies.push({ group: bf, lw, rw, origin: new THREE.Vector3(bx, by, bz), phase: rand() * 10 });
  }

  // Fireflies (GPU vertex shader oscillation — zero CPU loop or GPU buffer upload)
  const fireflyCount = 240;
  const ffGeo = new THREE.BufferGeometry();
  const ffPositions = new Float32Array(fireflyCount * 3);
  const ffPhases = new Float32Array(fireflyCount);
  for (let i = 0; i < fireflyCount; i++) {
    const x = (rand() - 0.5) * 170;
    const z = (rand() - 0.5) * 170;
    ffPositions[i * 3] = x;
    ffPositions[i * 3 + 1] = Math.max(WATER_LEVEL + 0.5, getTerrainHeight(x, z)) + 0.6 + rand() * 3.8;
    ffPositions[i * 3 + 2] = z;
    ffPhases[i] = rand() * Math.PI * 2;
  }
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
  ffGeo.setAttribute('aPhase', new THREE.BufferAttribute(ffPhases, 1));
  const ffMat = new THREE.PointsMaterial({ color: 0xffe885, size: 0.22, transparent: true, opacity: 0.2 });
  ffMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aPhase;\nuniform float uTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += sin(uTime * 1.5 + aPhase) * 0.35;');
  };
  scene.add(new THREE.Points(ffGeo, ffMat));

  let baseCabinLightIntensity = 1.6;
  let currentSunDir = new THREE.Vector3(52, 82, 42);

  function applyTimePreset(preset) {
    sky.uniforms.topColor.value.setHex(preset.skyTop);
    sky.uniforms.bottomColor.value.setHex(preset.skyHorizon);
    scene.fog = new THREE.FogExp2(preset.fog, preset.fogDensity);
    sunLight.color.setHex(preset.sunColor);
    sunLight.intensity = preset.sunIntensity;
    currentSunDir.copy(preset.sunPos);
    sunLight.position.copy(currentSunDir);
    sunDisc.position.copy(preset.sunPos).normalize().multiplyScalar(220);
    sunDisc.material.color.setHex(preset.sunColor);
    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;
    ffMat.opacity = preset.fireflyOpacity;
    cloudMat.color.setHex(preset.cloudColor);
    baseCabinLightIntensity = 1.6 + preset.nightFactor * 2.4;
    for (const nl of nightLights) {
      nl.intensity = baseCabinLightIntensity;
    }
  }

  function update(dt, elapsed, focusPos) {
    grassUniforms.uTime.value = elapsed;
    water.position.y = WATER_LEVEL + Math.sin(elapsed * 1.4) * 0.02;
    cabinLight.intensity = baseCabinLightIntensity + Math.sin(elapsed * 7.5) * 0.16;

    // Keep sky dome & shadow frustum centered near the camera/player so sky never clips
    if (focusPos) {
      sky.mesh.position.set(focusPos.x, 0, focusPos.z);
      sunDisc.position.copy(currentSunDir).normalize().multiplyScalar(220).add(sky.mesh.position);
      sunLight.target.position.set(focusPos.x, 0, focusPos.z);
      sunLight.position.set(
        focusPos.x + currentSunDir.x,
        currentSunDir.y,
        focusPos.z + currentSunDir.z
      );
    }

    for (const c of clouds) {
      c.group.position.x += c.speed * 1.1 * dt;
      if (c.group.position.x > 140) c.group.position.x = -140;
    }

    for (const b of butterflies) {
      const t = elapsed + b.phase;
      b.group.position.x = b.origin.x + Math.sin(t * 0.7) * 2.5;
      b.group.position.z = b.origin.z + Math.cos(t * 0.55) * 2.5;
      b.group.position.y = b.origin.y + Math.sin(t * 2.3) * 0.35;
      const flap = Math.sin(t * 16) * 0.75;
      b.lw.rotation.y = flap;
      b.rw.rotation.y = -flap;
    }
  }

  applyTimePreset(TIME_PRESETS[1]);

  return {
    colliders,
    wallBoxes,
    perches,
    interactables,
    turtleRockPos,
    hawkRockPos,
    lilyPadPositions,
    logSpots,
    laptopLidPivot,
    laptopScreenMat,
    applyTimePreset,
    update,
  };
}
