import { SPECIES_CATALOG } from './wildlife.js';
import { BIOMES } from './world.js';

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
  chipEl.className = `biome-chip ${species.biome === 'dahariz' ? 'dahariz' : ''}`;
  chipEl.textContent = species.biome === 'dahariz' ? '🌴 Khor Al Dahariz' : '🌲 Pinewood Valley';

  const footEl = document.createElement('div');
  footEl.className = 'guide-card-footer';
  footEl.textContent = entry
    ? `Best: ${Math.round(Number(entry.points) || 0)} pts ($${Math.round(Number(entry.payout) || 0)}) • ${String(entry.behavior || '')}`
    : `Rarity: ${species.rarity} • Base $${species.basePay}`;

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

    addSectionTitle('🥾 Stealth & 4x4 Upgrades');
    for (const item of GEAR_SHOP_ITEMS) {
      const owned = ownedGear.has(item.id);
      const superseded = item.id === 'softBoots' && ownedGear.has('ghillie');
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
    const rows = [
      ['Operating System', 'FieldOS 11 Pro (Cabin Edition)'],
      ['Camera Body', `${stats.body.name} (${stats.body.sensor})`],
      ['Mounted Lens', `${stats.lens.name} (${stats.lens.minMm}–${stats.lens.maxMm}mm)`],
      ['Stealth Rating', `${Math.round((1 - stats.stealthMult) * 100)}% Noise Reduction`],
      ['Species Logged', `${discovered} / ${SPECIES_CATALOG.length} Species`],
      ['Total Score', `${totalPts} pts`],
      ['4x4 Drivetrain', stats.turboTires ? 'All-Terrain Turbo Kit' : 'Stock Ranger 4x4'],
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
