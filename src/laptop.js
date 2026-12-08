import { SPECIES_CATALOG } from './wildlife.js';

export const GEAR_SHOP_ITEMS = [
  {
    id: 'lens200',
    name: '200mm Telephoto Lens',
    category: 'Optics',
    price: 240,
    desc: 'Reach shy pond & forest animals cleanly from afar (up to 215mm zoom).',
  },
  {
    id: 'lens400',
    name: '400mm Wildlife Prime',
    category: 'Optics',
    price: 580,
    desc: 'Pro-grade telephoto reach for high pine Owls, Hawks & Eagles (up to 400mm).',
  },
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
    desc: 'Blends into brush & timber, reducing spook distance by 55%.',
  },
  {
    id: 'fullFrame',
    name: 'Full-Frame Camera Body',
    category: 'Camera',
    price: 360,
    desc: 'Steadies telephoto breathing sway and boosts photo payouts by +30%.',
  },
  {
    id: 'turboTires',
    name: '4x4 All-Terrain Kit',
    category: 'Vehicle',
    price: 420,
    desc: 'Upgrades your Ranger 4x4 with higher top speed, torque, and gravel grip.',
  },
];

export function computeGearStats(ownedIds) {
  const owned = new Set(ownedIds);
  let maxZoom = 2.2;
  if (owned.has('lens400')) maxZoom = 9.5;
  else if (owned.has('lens200')) maxZoom = 5.2;

  let stealthMult = 1.0;
  if (owned.has('ghillie')) stealthMult = 0.45;
  else if (owned.has('softBoots')) stealthMult = 0.7;

  return {
    maxZoom,
    stealthMult,
    fullFrame: owned.has('fullFrame'),
    turboTires: owned.has('turboTires'),
    lensLabel: owned.has('lens400') ? '400mm Prime' : owned.has('lens200') ? '200mm Telephoto' : '85mm Kit Lens',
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

  const footEl = document.createElement('div');
  footEl.className = 'guide-card-footer';
  footEl.textContent = entry
    ? `Best: ${Math.round(Number(entry.points) || 0)} pts ($${Math.round(Number(entry.payout) || 0)}) • ${String(entry.behavior || '')}`
    : `Rarity: ${species.rarity} • Base $${species.basePay}`;

  card.append(thumb, titleRow, descEl, footEl);
  return card;
}

export function renderLaptopContent({
  state,
  activeApp,
  galleryEl,
  shopEl,
  statsEl,
  creditsEl,
  discoveredEl,
  windowTitleEl,
  onBuy,
}) {
  const stats = computeGearStats(state.ownedGear);
  creditsEl.textContent = `$${state.credits}`;
  discoveredEl.textContent = `${Object.keys(state.album).length} / ${SPECIES_CATALOG.length}`;

  galleryEl.classList.add('hidden');
  shopEl.classList.add('hidden');
  statsEl.classList.add('hidden');

  if (activeApp === 'photos') {
    windowTitleEl.textContent = '🖼️ Photos — MeadowSnap Field Guide';
    galleryEl.classList.remove('hidden');
    galleryEl.innerHTML = '';
    for (const species of SPECIES_CATALOG) {
      galleryEl.appendChild(buildSpeciesCard(species, state.album[species.id]));
    }
  } else if (activeApp === 'shop') {
    windowTitleEl.textContent = '🛒 TrailGear Store — Camera & 4x4 Upgrades';
    shopEl.classList.remove('hidden');
    shopEl.innerHTML = '';

    const ownedSet = new Set(state.ownedGear);

    for (const item of GEAR_SHOP_ITEMS) {
      const owned = ownedSet.has(item.id);
      const superseded =
        (item.id === 'lens200' && ownedSet.has('lens400')) ||
        (item.id === 'softBoots' && ownedSet.has('ghillie'));
      const isUnlocked = owned || superseded;
      const canAfford = state.credits >= item.price;

      const card = document.createElement('div');
      card.className = `shop-card ${isUnlocked ? 'owned' : ''}`;

      const cat = document.createElement('div');
      cat.className = 'shop-cat';
      cat.textContent = item.category;

      const title = document.createElement('div');
      title.className = 'shop-title';
      title.textContent = item.name;

      const desc = document.createElement('div');
      desc.className = 'shop-desc';
      desc.textContent = item.desc;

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
      card.append(cat, title, desc, footer);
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
      ['Active Optics', stats.lensLabel],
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
