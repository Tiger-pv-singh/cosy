import { SPECIES_CATALOG } from './wildlife.js';
import { BIOMES } from './world.js';
import { getRankInfo, MISSIONS } from './missions.js';

export const VEHICLES = [
  {
    id: 'ranger',
    name: 'Ranger 4x4',
    category: 'SUV • Starter',
    price: 0,
    desc: 'Dependable forest & coastal SUV with roof drone helipad and balanced suspension.',
  },
  {
    id: 'buggy',
    name: 'Dune Buggy',
    category: 'Off-Road • Fast',
    price: 680,
    desc: 'Open roll-cage desert buggy (+24% top speed, +32% acceleration). Built for Khor Al Dahariz sandbars!',
  },
  {
    id: 'van',
    name: 'Field Camper Van',
    category: 'Expedition • Mobile Base',
    price: 1250,
    desc: 'Cozy camper van with awning & mobile base comfort — press R near it to rest or check FieldOS anytime!',
  },
];

export const CAMERA_BODIES = [
  {
    id: 'canmon_r70',
    name: 'Canmon EOS R70',
    brand: 'Canmon',
    sensor: '24MP APS-C',
    price: 0,
    payoutMult: 1.0,
    swayMult: 1.0,
    afBonus: 0.0,
    desc: 'Reliable starter mirrorless body with crisp Dual-Pixel autofocus.',
  },
  {
    id: 'somy_a7c',
    name: 'Somy Alpha A7C II',
    brand: 'Somy',
    sensor: '33MP Full-Frame',
    price: 260,
    payoutMult: 1.18,
    swayMult: 0.72,
    afBonus: 0.04,
    desc: 'Full-frame mirrorless with 5-axis IBIS (+18% photo pay, steadier aim).',
  },
  {
    id: 'nikom_z8',
    name: 'Nikom Z8 Pro',
    brand: 'Nikom',
    sensor: '45MP Stacked CMOS',
    price: 480,
    payoutMult: 1.34,
    swayMult: 0.52,
    afBonus: 0.08,
    desc: 'Pro stacked-sensor wildlife body with wide AF lock (+34% photo pay).',
  },
  {
    id: 'canmon_r1',
    name: 'Canmon EOS R1 Mark II',
    brand: 'Canmon',
    sensor: 'Flagship Full-Frame',
    price: 750,
    payoutMult: 1.52,
    swayMult: 0.32,
    afBonus: 0.12,
    desc: 'Flagship field body with rock-solid stabilization & instant subject tracking (+52% pay).',
  },
];

export const CAMERA_LENSES = [
  {
    id: 'canmon_24_105',
    name: 'Canmon RF 24-105mm f/4L',
    shortName: '24-105mm f/4L',
    brand: 'Canmon',
    minMm: 24,
    maxMm: 105,
    aperture: 'f/4',
    price: 0,
    sharpnessBonus: 0,
    ringColor: '#c92a2a',
    barrelHex: '#1f2226',
    desc: 'Versatile weather-sealed kit zoom for cabin scenes & tame trail wildlife.',
  },
  {
    id: 'nikom_70_200',
    name: 'Nikom Z 70-200mm f/2.8 VR',
    shortName: '70-200mm f/2.8',
    brand: 'Nikom',
    minMm: 70,
    maxMm: 200,
    aperture: 'f/2.8',
    price: 240,
    sharpnessBonus: 18,
    ringColor: '#d4a72c',
    barrelHex: '#25282e',
    desc: 'Fast f/2.8 telephoto zoom for crisp portraits & creamy background separation (+18 pts).',
  },
  {
    id: 'somy_100_400',
    name: 'Somy FE 100-400mm f/4.5 GM',
    shortName: '100-400mm GM',
    brand: 'Somy',
    minMm: 100,
    maxMm: 400,
    aperture: 'f/4.5',
    price: 520,
    sharpnessBonus: 32,
    ringColor: '#e06d24',
    barrelHex: '#d9d5cc',
    desc: 'G-Master wildlife telephoto reaching wary flamingos, wolves & hawks (+32 pts).',
  },
  {
    id: 'canmon_600',
    name: 'Canmon RF 600mm f/4L IS',
    shortName: '600mm f/4L IS',
    brand: 'Canmon',
    minMm: 200,
    maxMm: 600,
    aperture: 'f/4',
    price: 880,
    sharpnessBonus: 48,
    ringColor: '#c92a2a',
    barrelHex: '#ebe7de',
    desc: 'Iconic white-barrel super-telephoto prime for soaring ospreys & distant khawr birds (+48 pts).',
  },
];

export const CAMERA_FINISHES = [
  { id: 'canmon_black', name: 'Canmon Black', bodyHex: '#1b1d21', accentHex: '#c92a2a' },
  { id: 'safari_tan', name: 'Dhofar Tan', bodyHex: '#bfa982', accentHex: '#4f3f2c' },
  { id: 'forest_olive', name: 'Pinewood Olive', bodyHex: '#425940', accentHex: '#c29b48' },
  { id: 'silver_retro', name: 'Silver Classic', bodyHex: '#c9cfd6', accentHex: '#20242a' },
];

export const VEHICLE_FINISHES = [
  { id: 'sage', name: 'Forest Sage', hex: '#3f5e45' },
  { id: 'tan', name: 'Desert Tan', hex: '#c8a974' },
  { id: 'amber', name: 'Sunset Amber', hex: '#d97c28' },
  { id: 'slate', name: 'Midnight Slate', hex: '#354352' },
  { id: 'alpine', name: 'Alpine White', hex: '#d7ddd8' },
];

export const GEAR_SHOP_ITEMS = [
  {
    id: 'softBoots',
    name: 'Moss-Soft Trail Boots',
    category: 'Stealth',
    price: 210,
    desc: 'Reduces animal spook distance by 30% when walking or sneaking.',
  },
  {
    id: 'ghillie',
    name: 'Woodland Ghillie Cloak',
    category: 'Stealth',
    price: 480,
    desc: 'Blends into reeds & timber, reducing spook distance by 55%.',
  },
  {
    id: 'turboTires',
    name: '4x4 All-Terrain Kit',
    category: 'Vehicle',
    price: 420,
    desc: 'Upgrades your Ranger 4x4 with higher top speed, torque, and sand/gravel grip.',
  },
  {
    id: 'drone_battery',
    name: 'Extended LiPo Battery',
    category: 'Drone',
    price: 340,
    desc: 'More than doubles flight time (0.48× drain) and boosts roof dock recharge speed.',
  },
  {
    id: 'drone_stealth',
    name: 'Stealth Carbon Props',
    category: 'Drone',
    price: 420,
    desc: 'Low-noise shrouded blades let you fly down to 5m altitude without spooking wildlife.',
  },
  {
    id: 'drone_gimbal',
    name: '4K Telephoto Gimbal',
    category: 'Drone',
    price: 560,
    desc: 'Unlocks 8× aerial zoom in Drone FPV and adds +28 pts sharpness to aerial shots.',
  },
  {
    id: 'trailcam_pro',
    name: 'Pro PIR Trail Cam Mk II',
    category: 'Trail Cam',
    price: 300,
    desc: 'Deploy up to 5 cams with 24m trigger range, 9s cooldown, and +30% auto-capture payouts.',
  },
  {
    id: 'trailcam_4k',
    name: '4K Cellular Trail Cam',
    category: 'Trail Cam',
    price: 620,
    desc: 'Deploy up to 6 cams with 30m trigger range, 6s cooldown, and +60% auto-capture payouts.',
  },
];

export function computeGearStats(stateOrIds) {
  const isObj = stateOrIds && !Array.isArray(stateOrIds);
  const ownedGear = new Set(isObj ? stateOrIds.ownedGear || [] : stateOrIds || []);

  const bodyId = isObj && stateOrIds.equippedBody ? stateOrIds.equippedBody : 'canmon_r70';
  const lensId = isObj && stateOrIds.equippedLens ? stateOrIds.equippedLens : 'canmon_24_105';
  const finishId = isObj && stateOrIds.cameraFinish ? stateOrIds.cameraFinish : 'canmon_black';

  const body = CAMERA_BODIES.find((b) => b.id === bodyId) || CAMERA_BODIES[0];
  const lens = CAMERA_LENSES.find((l) => l.id === lensId) || CAMERA_LENSES[0];
  const finish = CAMERA_FINISHES.find((f) => f.id === finishId) || CAMERA_FINISHES[0];

  let stealthMult = 1.0;
  if (ownedGear.has('ghillie')) stealthMult = 0.45;
  else if (ownedGear.has('softBoots')) stealthMult = 0.7;

  const hasTc4k = ownedGear.has('trailcam_4k');
  const hasTcPro = ownedGear.has('trailcam_pro');

  return {
    body,
    lens,
    finish,
    minMm: lens.minMm,
    maxMm: lens.maxMm,
    aperture: lens.aperture,
    payoutMult: body.payoutMult,
    swayMult: body.swayMult,
    afBonus: body.afBonus,
    sharpnessBonus: lens.sharpnessBonus,
    stealthMult,
    fullFrame: body.payoutMult > 1.0,
    turboTires: ownedGear.has('turboTires'),
    droneBattery: ownedGear.has('drone_battery'),
    droneStealth: ownedGear.has('drone_stealth'),
    droneGimbal: ownedGear.has('drone_gimbal'),
    tcMaxCams: hasTc4k ? 6 : hasTcPro ? 5 : 3,
    tcRange: hasTc4k ? 30 : hasTcPro ? 24 : 18,
    tcCooldown: hasTc4k ? 6 : hasTcPro ? 9 : 14,
    tcPayMult: hasTc4k ? 1.6 : hasTcPro ? 1.3 : 1.0,
    lensLabel: `${body.name} • ${lens.shortName}`,
  };
}

export function buildSpeciesCard(species, entry) {
  const starsCount = entry ? Math.max(0, Math.min(3, Math.round(Number(entry.stars) || 0))) : 0;
  const starsStr = '★'.repeat(starsCount) + '☆'.repeat(3 - starsCount);

  const card = document.createElement('div');
  card.className = `guide-card ${entry ? '' : 'undiscovered'}`;

  const thumb = document.createElement('div');
  thumb.className = 'guide-thumb';
  if (entry && typeof entry.photo === 'string' && entry.photo.startsWith('data:image/')) {
    const img = document.createElement('img');
    img.src = entry.photo;
    img.alt = species.name;
    thumb.appendChild(img);
  } else {
    const ph = document.createElement('span');
    ph.textContent = '? ? ?';
    thumb.appendChild(ph);
  }

  const titleRow = document.createElement('div');
  titleRow.className = 'guide-card-title';
  const nameEl = document.createElement('span');
  nameEl.textContent = entry ? species.name : 'Undiscovered';
  const starEl = document.createElement('span');
  starEl.className = 'stars';
  starEl.textContent = starsStr;
  titleRow.append(nameEl, starEl);

  const descEl = document.createElement('div');
  descEl.className = 'guide-card-desc';
  descEl.textContent = species.description;

  const chipEl = document.createElement('span');
  chipEl.className = `biome-chip ${species.biome === 'dahariz' || species.biome === 'darbat' ? 'dahariz' : ''}`;
  chipEl.textContent =
    species.biome === 'darbat'
      ? '💧 Wadi Darbat'
      : species.biome === 'dahariz'
      ? '🌴 Khor Al Dahariz'
      : species.biome === 'circuit'
      ? '🏎️ Redrock Ridge'
      : '🌲 Pinewood Valley';

  const footEl = document.createElement('div');
  footEl.className = 'guide-card-footer';
  if (entry) {
    const lensInfo = entry.lens ? ` • ${entry.lens}` : '';
    const distInfo = entry.dist ? ` • ${entry.dist}m` : '';
    const varInfo = entry.variant ? ` • ✨ ${entry.variant}` : '';
    footEl.textContent = `Best: ${Math.round(Number(entry.points) || 0)} pts ($${Math.round(Number(entry.payout) || 0)}) • ${String(entry.behavior || '')}${varInfo}${lensInfo}${distInfo}`;
  } else {
    footEl.textContent = `Rarity: ${species.rarity} • Base $${species.basePay}`;
  }

  card.append(thumb, titleRow, chipEl, descEl, footEl);
  return card;
}

export function renderLaptopContent({
  state,
  activeApp,
  activeBiomeId,
  galleryEl,
  locationsEl,
  shopEl,
  statsEl,
  creditsEl,
  discoveredEl,
  windowTitleEl,
  onBuy,
  onSelectBiome,
  onBuyBody,
  onEquipBody,
  onBuyLens,
  onEquipLens,
  onSelectFinish,
  onBuyVehicle,
  onEquipVehicle,
  onSelectVehicleColor,
  activeTrailCams = 0,
}) {
  const stats = computeGearStats(state);
  creditsEl.textContent = `$${state.credits}`;
  discoveredEl.textContent = `${Object.keys(state.album).length} / ${SPECIES_CATALOG.length}`;

  galleryEl.classList.add('hidden');
  locationsEl.classList.add('hidden');
  shopEl.classList.add('hidden');
  statsEl.classList.add('hidden');

  if (activeApp === 'photos') {
    windowTitleEl.textContent = '🖼️ Photos — MeadowSnap Field Guide';
    galleryEl.classList.remove('hidden');
    galleryEl.innerHTML = '';
    for (const species of SPECIES_CATALOG) {
      galleryEl.appendChild(buildSpeciesCard(species, state.album[species.id]));
    }
  } else if (activeApp === 'studio') {
    windowTitleEl.textContent = '🎨 Photo Studio — Postcard & Polaroid Editor';
    statsEl.classList.remove('hidden');
    statsEl.innerHTML = '';

    const entries = Object.entries(state.album || {}).filter(
      ([, v]) => v && typeof v.photo === 'string' && v.photo.startsWith('data:image/')
    );

    if (entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'stat-box';
      empty.innerHTML =
        '<h3>No Photos Yet</h3><p>Head out with your camera or drone and snap a wildlife photo first — then come back to edit &amp; export postcards!</p>';
      statsEl.appendChild(empty);
      return;
    }

    let selectedId = entries[0][0];
    const controls = { brightness: 105, contrast: 105, warmth: 10, saturate: 110, vignette: 25 };

    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid;grid-template-columns:1fr 270px;gap:16px;align-items:start;';

    const leftPane = document.createElement('div');
    leftPane.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;';
    const canvas = document.createElement('canvas');
    canvas.width = 460;
    canvas.height = 420;
    canvas.style.cssText = 'width:100%;max-width:460px;border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,0.22);background:#f5f2e9;';
    leftPane.appendChild(canvas);

    const thumbStrip = document.createElement('div');
    thumbStrip.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-height:110px;overflow-y:auto;';
    leftPane.appendChild(thumbStrip);

    const rightPane = document.createElement('div');
    rightPane.className = 'stat-box';
    rightPane.style.cssText = 'display:flex;flex-direction:column;gap:10px;';

    const capInput = document.createElement('input');
    capInput.type = 'text';
    capInput.maxLength = 42;
    capInput.placeholder = 'Polaroid caption…';
    capInput.style.cssText = 'padding:8px 10px;border-radius:8px;border:1px solid rgba(0,0,0,0.18);font:inherit;font-size:13px;';

    const drawPostcard = () => {
      const ctx = canvas.getContext('2d');
      const entry = state.album[selectedId];
      const sp = SPECIES_CATALOG.find((s) => s.id === selectedId);
      if (!entry) return;
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#f8f5ec';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.filter = `brightness(${controls.brightness}%) contrast(${controls.contrast}%) sepia(${controls.warmth}%) saturate(${controls.saturate}%)`;
        ctx.drawImage(img, 20, 20, 420, 315);
        ctx.restore();

        if (controls.vignette > 0) {
          const grad = ctx.createRadialGradient(230, 177, 100, 230, 177, 250);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(1, `rgba(10,14,12,${(controls.vignette / 100) * 0.75})`);
          ctx.fillStyle = grad;
          ctx.fillRect(20, 20, 420, 315);
        }

        ctx.fillStyle = '#2b241d';
        ctx.font = '700 20px Georgia, serif';
        ctx.fillText(capInput.value || sp?.name || selectedId, 24, 372);
        ctx.fillStyle = '#6f6559';
        ctx.font = '600 13px sans-serif';
        const stars = '★'.repeat(entry.stars || 1);
        ctx.fillText(`${stars}  •  ${entry.behavior || 'Wildlife'}  •  MeadowSnap`, 24, 398);
      };
      img.src = entry.photo;
    };

    const syncCaption = () => {
      const sp = SPECIES_CATALOG.find((s) => s.id === selectedId);
      const entry = state.album[selectedId];
      capInput.value = `${entry?.variant ? `${entry.variant} ` : ''}${sp?.name || selectedId}`;
    };

    for (const [id, entry] of entries) {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'padding:2px;border-radius:8px;border:2px solid transparent;cursor:pointer;background:#fff;';
      const im = document.createElement('img');
      im.src = entry.photo;
      im.style.cssText = 'width:54px;height:40px;object-fit:cover;border-radius:6px;display:block;';
      b.appendChild(im);
      b.addEventListener('click', () => {
        selectedId = id;
        syncCaption();
        drawPostcard();
      });
      thumbStrip.appendChild(b);
    }

    const addSlider = (label, key, min, max) => {
      const row = document.createElement('label');
      row.style.cssText = 'display:flex;flex-direction:column;font-size:12px;font-weight:700;gap:3px;';
      row.textContent = `${label}: ${controls[key]}%`;
      const sl = document.createElement('input');
      sl.type = 'range';
      sl.min = String(min);
      sl.max = String(max);
      sl.value = String(controls[key]);
      sl.addEventListener('input', () => {
        controls[key] = Number(sl.value);
        row.firstChild.textContent = `${label}: ${controls[key]}%`;
        drawPostcard();
      });
      row.appendChild(sl);
      rightPane.appendChild(row);
    };

    const capLbl = document.createElement('div');
    capLbl.style.cssText = 'font-size:12px;font-weight:700;';
    capLbl.textContent = 'Postcard Caption';
    rightPane.append(capLbl, capInput);
    capInput.addEventListener('input', drawPostcard);

    addSlider('Brightness', 'brightness', 70, 145);
    addSlider('Contrast', 'contrast', 80, 150);
    addSlider('Warmth', 'warmth', 0, 60);
    addSlider('Saturation', 'saturate', 50, 160);
    addSlider('Vignette', 'vignette', 0, 75);

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'btn-primary';
    dlBtn.textContent = '⬇️ Download Postcard PNG';
    dlBtn.addEventListener('click', () => {
      const a = document.createElement('a');
      a.download = `meadowsnap-${selectedId}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    });
    rightPane.appendChild(dlBtn);

    wrap.append(leftPane, rightPane);
    statsEl.appendChild(wrap);
    syncCaption();
    drawPostcard();
  } else if (activeApp === 'missions') {
    const rank = getRankInfo(state.xp || 0);
    windowTitleEl.textContent = `📰 Commissions — Rank ${rank.current.level}: ${rank.current.title}`;
    statsEl.classList.remove('hidden');
    statsEl.innerHTML = '';

    const rankBox = document.createElement('div');
    rankBox.className = 'rank-banner';
    const pct = Math.round(rank.progress * 100);
    const nextTxt = rank.next ? `${state.xp || 0} / ${rank.next.minXp} XP to ${rank.next.title}` : `${state.xp || 0} XP (Max Rank!)`;
    rankBox.innerHTML = `
      <div class="rank-row"><strong>🏅 ${rank.current.title} (Lv ${rank.current.level})</strong><span>${nextTxt}</span></div>
      <div class="rank-bar"><div class="rank-bar-fill" style="width:${pct}%"></div></div>
    `;
    statsEl.appendChild(rankBox);

    const doneSet = new Set(state.completedMissions || []);
    const grid = document.createElement('div');
    grid.className = 'tc-list';
    for (const m of MISSIONS) {
      const done = doneSet.has(m.id);
      const card = document.createElement('div');
      card.className = `tc-card ${done ? 'mission-done' : ''}`;
      card.innerHTML = `
        <div class="tc-head"><span>${done ? '✓ ' : ''}${m.title}</span><span class="tc-pay">+$${m.reward}</span></div>
        <div class="tc-meta">${m.client} • +${m.xp} XP</div>
        <div class="shop-desc">${m.desc}</div>
        <div class="tc-pay">${done ? 'Completed' : 'Active Commission'}</div>
      `;
      grid.appendChild(card);
    }
    statsEl.appendChild(grid);
  } else if (activeApp === 'trailcams') {
    windowTitleEl.textContent = `📡 Trail Cams — ${activeTrailCams} / 3 Deployed`;
    statsEl.classList.remove('hidden');
    statsEl.innerHTML = '';

    const log = Array.isArray(state.trailCamLog) ? state.trailCamLog : [];
    const header = document.createElement('p');
    header.style.cssText = 'font-size:13px;color:var(--muted);margin-bottom:12px;';
    header.textContent =
      'Press T anywhere in the field to deploy up to 3 motion-triggered Trail Cameras (press E near one to pick it up). Captures pay out automatically!';
    statsEl.appendChild(header);

    if (log.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'sys-card';
      empty.textContent = 'No motion captures yet. Place a Trail Camera near trails, creeks, or lagoon shoals!';
      statsEl.appendChild(empty);
    } else {
      const grid = document.createElement('div');
      grid.className = 'tc-list';
      for (const entry of log) {
        const card = document.createElement('div');
        card.className = 'tc-card';
        const head = document.createElement('div');
        head.className = 'tc-head';
        const name = document.createElement('span');
        name.textContent = entry.speciesName;
        const stars = document.createElement('span');
        stars.className = 'stars';
        stars.textContent = '★'.repeat(entry.stars) + '☆'.repeat(3 - entry.stars);
        head.append(name, stars);

        const meta = document.createElement('div');
        meta.className = 'tc-meta';
        meta.textContent = `Cam #${entry.camId} • ${entry.behavior} • ${entry.timeLabel} • ${entry.dist}m`;
        const pay = document.createElement('div');
        pay.className = 'tc-pay';
        pay.textContent = `Auto-Captured • +$${entry.payout}`;
        card.append(head, meta, pay);
        grid.appendChild(card);
      }
      statsEl.appendChild(grid);
    }
  } else if (activeApp === 'locations') {
    windowTitleEl.textContent = '🗺️ Expeditions — Field Travel & Locations';
    locationsEl.classList.remove('hidden');
    locationsEl.innerHTML = '';

    for (const biome of BIOMES) {
      const isHere = biome.id === activeBiomeId;
      const biomeSpecies = SPECIES_CATALOG.filter((s) => s.biome === biome.id);
      const foundCount = biomeSpecies.filter((s) => !!state.album[s.id]).length;

      const card = document.createElement('div');
      card.className = `loc-card ${isHere ? 'active-loc' : ''}`;

      const banner = document.createElement('div');
      banner.className = `loc-banner ${biome.id}`;
      const bLeft = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.textContent = biome.id === 'dahariz' ? `🌴 ${biome.name}` : `🌲 ${biome.name}`;
      const sub = document.createElement('div');
      sub.className = 'loc-sub';
      sub.textContent = biome.location;
      bLeft.append(h3, sub);

      const badge = document.createElement('span');
      badge.className = 'loc-badge';
      badge.textContent = isHere ? 'Current Location' : 'Available';
      banner.append(bLeft, badge);

      const body = document.createElement('div');
      body.className = 'loc-body';
      const subTitle = document.createElement('strong');
      subTitle.textContent = biome.subtitle;
      const desc = document.createElement('div');
      desc.className = 'loc-desc';
      desc.textContent = biome.description;

      const meta = document.createElement('div');
      meta.className = 'loc-meta';
      const countSpan = document.createElement('span');
      countSpan.textContent = `Species Photographed: ${foundCount} / ${biomeSpecies.length}`;

      const btn = document.createElement('button');
      btn.className = isHere ? 'btn-owned' : 'btn-primary';
      btn.disabled = isHere;
      btn.textContent = isHere ? 'Currently Here' : 'Travel Here';
      if (!isHere && onSelectBiome) {
        btn.addEventListener('click', () => onSelectBiome(biome.id));
      }

      meta.append(countSpan, btn);
      body.append(subTitle, desc, meta);
      card.append(banner, body);
      locationsEl.appendChild(card);
    }
  } else if (activeApp === 'shop') {
    windowTitleEl.textContent = '📷 TrailGear Studio — Cameras, Lenses & Custom Rig';
    shopEl.classList.remove('hidden');
    shopEl.innerHTML = '';

    // 1. Live Camera Rig Preview & Finish Customizer
    const rigPanel = document.createElement('div');
    rigPanel.className = 'rig-panel';

    const rigVisual = document.createElement('div');
    rigVisual.className = 'rig-visual';
    rigVisual.innerHTML = `
      <div class="rig-cam-body" style="background:${stats.finish.bodyHex}; border-bottom: 4px solid ${stats.finish.accentHex}">
        <div class="rig-viewfinder" style="background:${stats.finish.bodyHex}"></div>
        <div class="rig-shutter" style="background:${stats.finish.accentHex}"></div>
      </div>
      <div class="rig-cam-lens" style="background:${stats.lens.barrelHex}; border-left: 5px solid ${stats.lens.ringColor}">
        <div class="rig-glass"></div>
      </div>
    `;

    const rigInfo = document.createElement('div');
    rigInfo.className = 'rig-info';
    rigInfo.innerHTML = `
      <div class="rig-kicker">Active Camera Rig</div>
      <div class="rig-title">${stats.body.name} + ${stats.lens.shortName}</div>
      <div class="rig-specs">${stats.body.sensor} • ${stats.lens.minMm}–${stats.lens.maxMm}mm ${stats.lens.aperture} • Payout ${Math.round(stats.payoutMult * 100)}% • Sway ${Math.round(stats.swayMult * 100)}%</div>
    `;

    const finishRow = document.createElement('div');
    finishRow.className = 'rig-finishes';
    const finLabel = document.createElement('span');
    finLabel.textContent = 'Finish:';
    finishRow.appendChild(finLabel);
    for (const fin of CAMERA_FINISHES) {
      const sw = document.createElement('button');
      sw.className = `finish-swatch ${fin.id === stats.finish.id ? 'active' : ''}`;
      sw.title = fin.name;
      sw.style.background = `linear-gradient(135deg, ${fin.bodyHex} 60%, ${fin.accentHex} 60%)`;
      sw.addEventListener('click', () => onSelectFinish?.(fin.id));
      finishRow.appendChild(sw);
    }
    rigInfo.appendChild(finishRow);
    rigPanel.append(rigVisual, rigInfo);
    shopEl.appendChild(rigPanel);

    const addSectionTitle = (txt) => {
      const h = document.createElement('div');
      h.className = 'shop-section-title';
      h.textContent = txt;
      shopEl.appendChild(h);
    };

    const ownedBodies = new Set(state.ownedBodies || ['canmon_r70']);
    const ownedLenses = new Set(state.ownedLenses || ['canmon_24_105']);
    const ownedGear = new Set(state.ownedGear || []);

    const makeRigCard = ({ cat, title, desc, price, owned, equipped, canAfford, onBuyClick, onEquipClick }) => {
      const card = document.createElement('div');
      card.className = `shop-card ${equipped ? 'equipped-card' : owned ? 'owned' : ''}`;

      const cEl = document.createElement('div');
      cEl.className = 'shop-cat';
      cEl.textContent = cat;

      const tEl = document.createElement('div');
      tEl.className = 'shop-title';
      tEl.textContent = title;

      const dEl = document.createElement('div');
      dEl.className = 'shop-desc';
      dEl.textContent = desc;

      const footer = document.createElement('div');
      footer.className = 'shop-footer';

      const pEl = document.createElement('span');
      pEl.className = 'shop-price';
      pEl.textContent = equipped ? 'Equipped' : owned ? 'Owned' : `$${price}`;

      const btn = document.createElement('button');
      if (equipped) {
        btn.className = 'btn-owned';
        btn.disabled = true;
        btn.textContent = '✓ Active';
      } else if (owned) {
        btn.className = 'btn-secondary';
        btn.textContent = 'Equip';
        btn.addEventListener('click', onEquipClick);
      } else {
        btn.className = 'btn-primary';
        btn.disabled = !canAfford;
        btn.textContent = canAfford ? 'Buy' : 'Need $';
        if (canAfford) btn.addEventListener('click', onBuyClick);
      }

      footer.append(pEl, btn);
      card.append(cEl, tEl, dEl, footer);
      shopEl.appendChild(card);
    };

    addSectionTitle('📸 Camera Bodies');
    for (const b of CAMERA_BODIES) {
      makeRigCard({
        cat: `${b.brand} • ${b.sensor}`,
        title: b.name,
        desc: b.desc,
        price: b.price,
        owned: ownedBodies.has(b.id),
        equipped: state.equippedBody === b.id,
        canAfford: state.credits >= b.price,
        onBuyClick: () => onBuyBody?.(b),
        onEquipClick: () => onEquipBody?.(b.id),
      });
    }

    addSectionTitle('🔭 Wildlife Lenses');
    for (const l of CAMERA_LENSES) {
      makeRigCard({
        cat: `${l.brand} • ${l.minMm}–${l.maxMm}mm ${l.aperture}`,
        title: l.name,
        desc: l.desc,
        price: l.price,
        owned: ownedLenses.has(l.id),
        equipped: state.equippedLens === l.id,
        canAfford: state.credits >= l.price,
        onBuyClick: () => onBuyLens?.(l),
        onEquipClick: () => onEquipLens?.(l.id),
      });
    }

    addSectionTitle('🚙 Vehicles & Paint Garage');
    const paintRow = document.createElement('div');
    paintRow.className = 'rig-finishes';
    paintRow.style.gridColumn = '1 / -1';
    paintRow.style.background = '#fffdf8';
    paintRow.style.padding = '10px 14px';
    paintRow.style.borderRadius = '10px';
    paintRow.style.border = '1.5px solid rgba(110, 95, 79, 0.16)';
    const pLbl = document.createElement('span');
    pLbl.textContent = 'Garage Paint:';
    paintRow.appendChild(pLbl);
    const activeVehColor = state.vehicleColor || '#3f5e45';
    for (const vf of VEHICLE_FINISHES) {
      const sw = document.createElement('button');
      sw.className = `finish-swatch ${vf.hex === activeVehColor ? 'active' : ''}`;
      sw.title = vf.name;
      sw.style.background = vf.hex;
      sw.addEventListener('click', () => onSelectVehicleColor?.(vf.hex));
      paintRow.appendChild(sw);
    }
    shopEl.appendChild(paintRow);

    const ownedVehicles = new Set(state.ownedVehicles || ['ranger']);
    for (const v of VEHICLES) {
      makeRigCard({
        cat: v.category,
        title: v.name,
        desc: v.desc,
        price: v.price,
        owned: ownedVehicles.has(v.id),
        equipped: (state.equippedVehicle || 'ranger') === v.id,
        canAfford: state.credits >= v.price,
        onBuyClick: () => onBuyVehicle?.(v),
        onEquipClick: () => onEquipVehicle?.(v.id),
      });
    }

    addSectionTitle('🥾 Field, Drone & Trail Cam Upgrades');
    for (const item of GEAR_SHOP_ITEMS) {
      const owned = ownedGear.has(item.id);
      const superseded =
        (item.id === 'softBoots' && ownedGear.has('ghillie')) ||
        (item.id === 'trailcam_pro' && ownedGear.has('trailcam_4k'));
      const isUnlocked = owned || superseded;
      const canAfford = state.credits >= item.price;

      const card = document.createElement('div');
      card.className = `shop-card ${isUnlocked ? 'owned' : ''}`;
      card.innerHTML = `
        <div class="shop-cat">${item.category}</div>
        <div class="shop-title">${item.name}</div>
        <div class="shop-desc">${item.desc}</div>
      `;
      const footer = document.createElement('div');
      footer.className = 'shop-footer';
      const price = document.createElement('span');
      price.className = 'shop-price';
      price.textContent = owned ? 'Owned' : superseded ? 'Superseded' : `$${item.price}`;
      const btn = document.createElement('button');
      btn.className = isUnlocked ? 'btn-owned' : 'btn-primary';
      btn.disabled = isUnlocked || !canAfford;
      btn.textContent = owned ? 'Equipped' : superseded ? 'Higher Tier Active' : canAfford ? 'Buy Upgrade' : 'Need $';
      if (!isUnlocked && canAfford) {
        btn.addEventListener('click', () => onBuy(item));
      }
      footer.append(price, btn);
      card.appendChild(footer);
      shopEl.appendChild(card);
    }
  } else if (activeApp === 'info') {
    windowTitleEl.textContent = '💻 System & Field Summary';
    statsEl.classList.remove('hidden');
    statsEl.innerHTML = '';
    const discovered = Object.keys(state.album).length;
    const totalPts = Object.values(state.album).reduce((s, e) => s + (Number(e.points) || 0), 0);

    const grid = document.createElement('div');
    grid.className = 'sys-grid';
    const rank = getRankInfo(state.xp || 0);
    const vehicleObj = VEHICLES.find((v) => v.id === (state.equippedVehicle || 'ranger')) || VEHICLES[0];
    const rec = state.records || {};
    const rows = [
      ['Operating System', 'FieldOS 11 Pro (Cabin Edition)'],
      ['Photographer Rank', `Lv ${rank.current.level} ${rank.current.title} (${state.xp || 0} XP)`],
      ['Commissions Done', `${(state.completedMissions || []).length} / ${MISSIONS.length}`],
      ['Active Vehicle', vehicleObj.name],
      ['Camera Body', `${stats.body.name} (${stats.body.sensor})`],
      ['Mounted Lens', `${stats.lens.name} (${stats.lens.minMm}–${stats.lens.maxMm}mm)`],
      ['Stealth Rating', `${Math.round((1 - stats.stealthMult) * 100)}% Noise Reduction`],
      ['Species Logged', `${discovered} / ${SPECIES_CATALOG.length} Species`],
      ['Total Score', `${totalPts} pts`],
      ['4x4 Drivetrain', stats.turboTires ? 'All-Terrain Turbo Kit' : 'Stock Drivetrain'],
      ['🏆 Highest Single Shot', rec.bestScore ? `${rec.bestScore} pts (${rec.bestSpecies || 'Wildlife'})` : '—'],
      ['🔭 Longest Snipe', rec.longestDist ? `${rec.longestDist}m (${rec.longestSpecies || 'Wildlife'})` : '—'],
      ['🐾 Closest Approach', rec.closestDist ? `${rec.closestDist}m (${rec.closestSpecies || 'Wildlife'})` : '—'],
      ['⭐ 3-Star Photos', `${Object.values(state.album).filter((e) => e && e.stars === 3).length} Species`],
    ];
    for (const [lbl, val] of rows) {
      const c = document.createElement('div');
      c.className = 'sys-card';
      const l = document.createElement('div');
      l.className = 'sys-label';
      l.textContent = lbl;
      const v = document.createElement('div');
      v.className = 'sys-val';
      v.textContent = val;
      c.append(l, v);
      grid.appendChild(c);
    }
    statsEl.appendChild(grid);
  }
}
