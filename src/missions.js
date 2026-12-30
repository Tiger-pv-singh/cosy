export const PHOTOGRAPHER_RANKS = [
  { level: 1, title: 'Apprentice', minXp: 0 },
  { level: 2, title: 'Trail Scout', minXp: 180 },
  { level: 3, title: 'Field Shooter', minXp: 450 },
  { level: 4, title: 'Wildlife Pro', minXp: 850 },
  { level: 5, title: 'Master Naturalist', minXp: 1400 },
  { level: 6, title: 'National Feature', minXp: 2200 },
  { level: 7, title: 'Wildlife Legend', minXp: 3200 },
  { level: 8, title: 'National Archivist', minXp: 4600 },
];

export function getRankInfo(xp = 0) {
  let current = PHOTOGRAPHER_RANKS[0];
  let next = PHOTOGRAPHER_RANKS[1];
  for (let i = 0; i < PHOTOGRAPHER_RANKS.length; i++) {
    if (xp >= PHOTOGRAPHER_RANKS[i].minXp) {
      current = PHOTOGRAPHER_RANKS[i];
      next = PHOTOGRAPHER_RANKS[i + 1] || null;
    }
  }
  const progress = next
    ? Math.max(0, Math.min(1, (xp - current.minXp) / (next.minXp - current.minXp)))
    : 1;
  return { current, next, progress };
}

export const MISSIONS = [
  {
    id: 'first_shot',
    title: 'First Field Frame',
    client: 'MeadowSnap Journal',
    reward: 65,
    xp: 60,
    desc: 'Photograph any wild animal or bird in either reserve.',
    check: (shot) => !!shot,
  },
  {
    id: 'discover_5',
    title: 'Weekend Naturalist',
    client: 'Forest & Trail Mag',
    reward: 140,
    xp: 120,
    desc: 'Discover 5 different species in your Field Guide.',
    check: (_, state) => Object.keys(state.album || {}).length >= 5,
  },
  {
    id: 'fox_portrait',
    title: 'Russet Hunter',
    client: 'Pinewood Press',
    reward: 160,
    xp: 130,
    desc: 'Capture a 2★+ photo of a Red Fox or Arabian Red Fox.',
    check: (shot) =>
      shot &&
      (shot.animal.speciesId === 'fox' || shot.animal.speciesId === 'arabianfox') &&
      shot.stars >= 2,
  },
  {
    id: 'action_predator',
    title: 'Wild Action',
    client: 'GeoField Weekly',
    reward: 220,
    xp: 180,
    desc: 'Capture an animal Stalking, Chasing, Feeding, Diving, or Catching Fish!',
    check: (shot) =>
      shot &&
      /Stalking|Chasing|Feeding|Diving|Catching/i.test(shot.behavior || ''),
  },
  {
    id: 'flamingo_khawr',
    title: 'Pink on the Khawr',
    client: 'Oman Nature Digest',
    reward: 210,
    xp: 170,
    desc: 'Photograph a Greater Flamingo in Khor Al Dahariz.',
    check: (shot) => shot && shot.animal.speciesId === 'flamingo',
  },
  {
    id: 'golden_3star',
    title: 'Golden Hour Cover',
    client: 'Aperture Monthly',
    reward: 260,
    xp: 210,
    desc: 'Snap a 3★ wildlife photo during Golden Hour.',
    check: (shot, _, timeId) => shot && shot.stars === 3 && timeId === 'golden',
  },
  {
    id: 'dusk_nocturnal',
    title: 'After Sunset',
    client: 'Night Watch Field',
    reward: 240,
    xp: 190,
    desc: 'Photograph an Owl, Wolf, Badger, Raccoon, or Fox at Firefly Dusk.',
    check: (shot, _, timeId) =>
      shot &&
      timeId === 'dusk' &&
      ['owl', 'wolf', 'badger', 'raccoon', 'fox', 'arabianfox'].includes(shot.animal.speciesId),
  },
  {
    id: 'discover_12',
    title: 'Regional Biologist',
    client: 'EcoAtlas International',
    reward: 360,
    xp: 280,
    desc: 'Discover 12 different species across both reserves.',
    check: (_, state) => Object.keys(state.album || {}).length >= 12,
  },
  {
    id: 'rare_raptor',
    title: 'Wings Over Water',
    client: 'Raptor Review',
    reward: 320,
    xp: 250,
    desc: 'Photograph a Bald Eagle, Osprey, or Red-tailed Hawk.',
    check: (shot) =>
      shot && ['eagle', 'osprey', 'hawk'].includes(shot.animal.speciesId),
  },
  {
    id: 'discover_20',
    title: 'National Feature',
    client: 'World Wildlife Annual',
    reward: 650,
    xp: 450,
    desc: 'Discover 20 different species in your Field Guide.',
    check: (_, state) => Object.keys(state.album || {}).length >= 20,
  },
  // Extended Story Arc — Chapters III & IV (Oman Expedition & Complete Atlas)
  {
    id: 'darbat_camel',
    title: 'Ship of the Khareef',
    client: 'Oman Heritage Monthly',
    reward: 230,
    xp: 185,
    desc: 'Photograph a Dromedary Camel wandering Wadi Darbat or Amazing Beach.',
    check: (shot) => shot && shot.animal.speciesId === 'camel',
  },
  {
    id: 'darbat_ibex',
    title: 'Horns of Dhofar',
    client: 'Arabian Highlands Press',
    reward: 340,
    xp: 260,
    desc: 'Capture a Nubian Ibex perched or grazing along the Wadi Darbat ridges.',
    check: (shot) => shot && shot.animal.speciesId === 'ibex',
  },
  {
    id: 'dahariz_turtle',
    title: 'Tidepool Voyager',
    client: 'Indian Ocean Marine',
    reward: 310,
    xp: 240,
    desc: 'Photograph a Green Sea Turtle along the Khor Al Dahariz shoreline.',
    check: (shot) => shot && shot.animal.speciesId === 'seaturtle',
  },
  {
    id: 'darbat_leopard',
    title: 'Ghost of the Cliffs',
    client: 'GeoField Cover Story',
    reward: 780,
    xp: 560,
    desc: 'Find and photograph the ultra-rare Arabian Leopard above Wadi Darbat!',
    check: (shot) => shot && shot.animal.speciesId === 'leopard',
  },
  {
    id: 'gear_collector',
    title: 'Field Outfitter',
    client: 'TrailGear Studio',
    reward: 290,
    xp: 220,
    desc: 'Own at least 4 field, drone, or trail camera upgrades in TrailGear.',
    check: (_, state) => (state.ownedGear || []).length >= 4,
  },
  {
    id: 'five_3stars',
    title: 'Exhibition Portfolio',
    client: 'Salalah Art Gallery',
    reward: 480,
    xp: 360,
    desc: 'Collect 5 different 3★ wildlife shots in your Field Guide.',
    check: (_, state) =>
      Object.values(state.album || {}).filter((e) => e && e.stars === 3).length >= 5,
  },
  {
    id: 'discover_30',
    title: 'Continental Archivist',
    client: 'Global Biosphere Trust',
    reward: 900,
    xp: 650,
    desc: 'Discover 30 different species across all 3 reserves.',
    check: (_, state) => Object.keys(state.album || {}).length >= 30,
  },
  {
    id: 'discover_all_39',
    title: 'The Complete Atlas',
    client: 'MeadowSnap Museum',
    reward: 1500,
    xp: 1200,
    desc: 'Log all 39 species across Pinewood Valley, Khor Al Dahariz & Wadi Darbat!',
    check: (_, state) => Object.keys(state.album || {}).length >= 39,
  },
  // Daily Rotating Photo Bounties & Contests
  {
    id: 'bounty_heron_trout',
    title: 'Daily Bounty: Water Hunter',
    client: 'River & Stream Contest',
    reward: 250,
    xp: 200,
    desc: 'Photograph a Heron, Egret, Osprey, or Kingfisher near water.',
    check: (shot) =>
      shot && ['heron', 'greyheron', 'egret', 'reefheron', 'kingfisher', 'omanikingfisher', 'osprey'].includes(shot.animal.speciesId),
  },
  {
    id: 'bounty_golden_wildlife',
    title: 'Daily Bounty: Golden Glow',
    client: 'Outdoor Photo Awards',
    reward: 220,
    xp: 180,
    desc: 'Capture any 2★+ wildlife shot during Golden Hour or Morning Mist.',
    check: (shot, _, timeId) => shot && shot.stars >= 2 && (timeId === 'golden' || timeId === 'morning'),
  },
  {
    id: 'bounty_predator_close',
    title: 'Daily Bounty: Apex Predator',
    client: 'Wild Frontier Mag',
    reward: 300,
    xp: 240,
    desc: 'Snap a Wolf, Bear, Lynx, Leopard, or Caracal.',
    check: (shot) =>
      shot && ['wolf', 'bear', 'lynx', 'leopard', 'caracal'].includes(shot.animal.speciesId),
  },
  {
    id: 'bounty_waterfowl',
    title: 'Daily Bounty: Calm Waters',
    client: 'Lake & Canoe Digest',
    reward: 180,
    xp: 150,
    desc: 'Photograph a Duck, Swan, Otter, Turtle, or Frog.',
    check: (shot) =>
      shot && ['duck', 'swan', 'otter', 'turtle', 'frog', 'shoveler'].includes(shot.animal.speciesId),
  },
];

export function evaluateMissions(saveState, shot, timeId) {
  if (!Array.isArray(saveState.completedMissions)) saveState.completedMissions = [];
  const doneSet = new Set(saveState.completedMissions);
  const newlyCompleted = [];

  for (const m of MISSIONS) {
    if (doneSet.has(m.id)) continue;
    if (m.check(shot, saveState, timeId)) {
      doneSet.add(m.id);
      saveState.completedMissions.push(m.id);
      saveState.credits += m.reward;
      saveState.xp = (saveState.xp || 0) + m.xp;
      newlyCompleted.push(m);
    }
  }
  return newlyCompleted;
}
