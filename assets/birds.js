(() => {
  'use strict';

  const rand = (a, b) => a + Math.random() * (b - a);

  // Deterministic lightweight hash so each species always gets consistent minor variations
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Family defaults covering Telebirding's 102 Indian bird families
  const FAMILY_RULES = [
    { match: /dipper/i, habitat: 'rock', body: '#573b26', belly: '#432818', throat: '#6b4423', wing: '#3f2a1d', wingTip: '#271a11', beak: '#1c1917', legs: '#64748b', legLen: 8, bobRate: 4.6, rarity: 'Rare', points: 150, weight: 8, chirp: [2100, 2650] },
    { match: /flamingo/i, habitat: 'wader', body: '#fda4af', belly: '#fecdd3', throat: '#fb7185', wing: '#f43f5e', wingTip: '#0f172a', beak: '#ffe4e6', legs: '#f43f5e', legLen: 42, bobRate: 1.8, scale: [1.15, 1.35], rarity: 'Rare', points: 185, weight: 6, chirp: [520, 680] },
    { match: /stilt|avocet/i, habitat: 'wader', body: '#f8fafc', belly: '#ffffff', throat: '#f1f5f9', wing: '#0f172a', wingTip: '#020617', beak: '#1e293b', legs: '#fb7185', legLen: 34, bobRate: 2.8, rarity: 'Uncommon', points: 85, weight: 10, chirp: [1500, 1850] },
    { match: /cormorant|shag|darter|grebe/i, habitat: 'water-peek', body: '#1e293b', belly: '#334155', throat: '#475569', wing: '#0f172a', wingTip: '#020617', beak: '#fbbf24', legs: '#334155', legLen: 0, bobRate: 2.2, rarity: 'Uncommon', points: 95, weight: 9, chirp: [700, 1000] },
    { match: /duck|goose|geese|swan|waterfowl|pelican|coot|moorhen|swamphen/i, habitat: 'swimmer', body: '#92400e', belly: '#d6d3d1', throat: '#0f766e', wing: '#57534e', wingTip: '#292524', beak: '#f97316', legs: '#f97316', legLen: 0, bobRate: 2.0, speed: [16, 30], rarity: 'Common', points: 55, weight: 12, chirp: [650, 1050] },
    { match: /sandpiper|snipe|curlew|godwit|shank|stint|phalarope|jacana|painted-snipe|thick-knee|pratincol|ibis|spoonbill|stork|crane|heron|egret|bittern|rail|gallinule|crake/i, habitat: 'wader', body: '#cbd5e1', belly: '#f1f5f9', throat: '#e2e8f0', wing: '#64748b', wingTip: '#334155', beak: '#fbbf24', legs: '#64748b', legLen: 28, bobRate: 2.6, tail: 'legs', neckLen: 8, beakLen: 12, wingSpan: 32, scale: [1.0, 1.25], rarity: 'Common', points: 65, weight: 10, chirp: [900, 1450] },
    { match: /plover|lapwing|hoopoe|pheasant|grouse|quail|partridge|francolin|spurfowl|junglefowl|peafowl|bustard|pitta|buttonquail|courser|sandgrouse/i, habitat: 'ground', body: '#78716c', belly: '#f5f5f4', throat: '#1e293b', wing: '#57534e', wingTip: '#292524', beak: '#ef4444', legs: '#eab308', legLen: 16, bobRate: 4.5, rarity: 'Uncommon', points: 80, weight: 10, chirp: [1200, 1750] },
    { match: /wagtail|pipit/i, habitat: 'sky', body: '#e2e8f0', belly: '#f8fafc', throat: '#1e293b', wing: '#475569', wingTip: '#0f172a', beak: '#cbd5e1', tail: 'long', waveAmp: [18, 32], waveFreq: [1.8, 2.5], speed: [86, 122], wingSpan: 20, rarity: 'Common', points: 45, weight: 12, chirp: [1900, 2500] },
    { match: /swallow|martin|swift|treeswift/i, habitat: 'sky', body: '#1e3a5f', belly: '#f1f5f9', throat: '#ea580c', wing: '#334155', wingTip: '#0f172a', beak: '#94a3b8', tail: 'forked', flapSpeed: [9, 12], speed: [125, 178], waveAmp: [10, 24], wingSpan: 25, rarity: 'Common', points: 40, weight: 13, chirp: [1600, 2200] },
    { match: /kingfisher/i, habitat: 'sky', body: '#06b6d4', belly: '#f97316', throat: '#fef3c7', wing: '#0284c7', wingTip: '#075985', beak: '#f59e0b', tail: 'short', beakLen: 14, flapSpeed: [11, 14.5], speed: [150, 210], waveAmp: [3, 7], wingSpan: 21, rarity: 'Uncommon', points: 90, weight: 10, chirp: [2500, 3100] },
    { match: /parrot|parakeet|lorikeet/i, habitat: 'sky', body: '#22c55e', belly: '#86efac', throat: '#ec4899', wing: '#16a34a', wingTip: '#14532d', beak: '#ef4444', tail: 'pointed', flapSpeed: [9.5, 13], speed: [130, 180], waveAmp: [6, 12], wingSpan: 23, rarity: 'Common', points: 50, weight: 12, chirp: [1400, 2350] },
    { match: /roller|bee-eater/i, habitat: 'sky', body: '#0ea5e9', belly: '#38bdf8', throat: '#f97316', wing: '#2563eb', wingTip: '#1e3a8a', beak: '#334155', tail: 'medium', wingSpan: 27, speed: [110, 155], rarity: 'Rare', points: 135, weight: 8, chirp: [1000, 1450] },
    { match: /oriole|minivet|iora|sunbird|spiderhunter|flowerpecker|white-eye|leafbird|fairies|weaver|munia|waxbill|bunting|finch|canary|grosbeak/i, habitat: 'sky', body: '#facc15', belly: '#fef08a', throat: '#eab308', wing: '#374151', wingTip: '#111827', beak: '#fb7185', tail: 'medium', wingSpan: 21, speed: [95, 135], waveAmp: [12, 22], rarity: 'Uncommon', points: 95, weight: 10, chirp: [1800, 2700] },
    { match: /hawk|eagle|kite|falcon|caracara|osprey|harrier|vulture|owl|buzzard/i, habitat: 'sky', body: '#78350f', belly: '#d6d3d1', throat: '#92400e', wing: '#57534e', wingTip: '#1c1917', beak: '#fbbf24', tail: 'medium', wingSpan: 36, flapSpeed: [3.2, 4.8], speed: [76, 112], waveAmp: [3, 8], scale: [1.1, 1.4], rarity: 'Rare', points: 145, weight: 7, chirp: [750, 1200] },
    { match: /drongo/i, habitat: 'sky', body: '#0f172a', belly: '#1e293b', throat: '#334155', wing: '#1e293b', wingTip: '#020617', beak: '#475569', tail: 'forked', wingSpan: 24, speed: [105, 145], rarity: 'Common', points: 55, weight: 11, chirp: [1600, 2300] },
    { match: /duck|goose|geese|swan|waterfowl|pelican|cormorant|darter|grebe|gull|tern|skimmer/i, habitat: 'sky', body: '#cbd5e1', belly: '#f8fafc', throat: '#e2e8f0', wing: '#64748b', wingTip: '#1e293b', beak: '#f97316', tail: 'short', neckLen: 6, beakLen: 10, wingSpan: 31, flapSpeed: [5.5, 7.5], speed: [92, 130], rarity: 'Common', points: 60, weight: 10, chirp: [650, 1050] },
    { match: /owl|woodpecker|barbet|nuthatch|treecreeper|hornbill|trogon|nightjar/i, habitat: 'tree-peek', body: '#78350f', belly: '#fde68a', throat: '#fef3c7', wing: '#573b26', wingTip: '#271a11', beak: '#fbbf24', tail: 'medium', wingSpan: 22, speed: [0, 0], rarity: 'Uncommon', points: 105, weight: 9, chirp: [900, 1500] },
    { match: /pigeon|dove|cuckoo|crow|jay|magpie|treepie|starling|myna|bulbul|toucan|thrush|shrike|lark|babbler|warbler|flycatcher|tit|chickadee|wren|cisticola|broadbill/i, habitat: 'sky', body: '#64748b', belly: '#cbd5e1', throat: '#94a3b8', wing: '#475569', wingTip: '#1e293b', beak: '#fbbf24', tail: 'medium', wingSpan: 22, speed: [90, 135], rarity: 'Common', points: 50, weight: 11, chirp: [1400, 2200] },
  ];

  // Subtle color cues from common bird names
  const NAME_COLORS = [
    [/golden|yellow|amber|citrine|saffron|sulphur/i, { body: '#facc15', belly: '#fef08a', throat: '#eab308' }],
    [/crimson|scarlet|red-wattled|vermilion|flame|ruby|redstart|rosy|rosefinch/i, { body: '#dc2626', belly: '#fca5a5', throat: '#ef4444' }],
    [/blue|azure|indigo|cobalt|cerulean|ultramarine|verditer|sapphire/i, { body: '#2563eb', belly: '#93c5fd', throat: '#38bdf8', wing: '#1d4ed8' }],
    [/green|emerald|olive|chloropsis|emerald|jade/i, { body: '#16a34a', belly: '#86efac', throat: '#22c55e', wing: '#15803d' }],
    [/white|snow|ivory|pale|silver|egret|spoonbill/i, { body: '#f8fafc', belly: '#ffffff', throat: '#e2e8f0', wing: '#cbd5e1' }],
    [/black|ebony|raven|crow|koel|sooty/i, { body: '#1e293b', belly: '#334155', throat: '#0f172a', wing: '#0f172a', wingTip: '#020617' }],
    [/orange|rufous|cinnamon|chestnut|rusty|ferruginous|copper|hoopoe/i, { body: '#ea580c', belly: '#fed7aa', throat: '#f97316', wing: '#9a3412' }],
    [/pink|rose|flamingo/i, { body: '#fb7185', belly: '#ffe4e6', throat: '#fda4af', wing: '#f43f5e' }],
    [/purple|violet|lilac|plum/i, { body: '#7c3aed', belly: '#c4b5fd', throat: '#8b5cf6', wing: '#5b21b6' }],
    [/brown|tawny|dusky|buff|ochre|earth|chocolate/i, { body: '#92400e', belly: '#d6d3d1', throat: '#b45309', wing: '#573b26' }],
    [/grey|gray|ashy|slate|ash/i, { body: '#64748b', belly: '#e2e8f0', throat: '#94a3b8', wing: '#475569' }],
  ];

  function enrichSpecies(raw) {
    const name = raw.name || raw.key || 'Bird';
    const family = raw.family || '';
    const hay = `${name} ${family} ${(raw.tags || []).join(' ')}`;
    const rule = FAMILY_RULES.find((r) => r.match.test(hay)) || FAMILY_RULES[FAMILY_RULES.length - 1];
    const h = hashStr(raw.key || name);

    let body = rule.body;
    let belly = rule.belly;
    let throat = rule.throat;
    let wing = rule.wing;
    let wingTip = rule.wingTip;

    // Apply name-based plumage hint while keeping species recognizable
    for (const [rx, pal] of NAME_COLORS) {
      if (rx.test(name)) {
        if (pal.body) body = pal.body;
        if (pal.belly) belly = pal.belly;
        if (pal.throat) throat = pal.throat;
        if (pal.wing) wing = pal.wing;
        if (pal.wingTip) wingTip = pal.wingTip;
        break;
      }
    }

    // Specific iconic overrides for beloved Indian species
    let id = raw.key;
    let tail = rule.tail || 'medium';
    let habitat = rule.habitat || 'sky';
    let rarity = rule.rarity || 'Common';
    let points = rule.points || 50;
    let weight = rule.weight || 10;
    let legLen = rule.legLen || 14;
    let legs = rule.legs || '#64748b';
    let neckLen = rule.neckLen || 1;
    let beakLen = rule.beakLen || 7;
    let wingSpan = rule.wingSpan || 22;
    let beak = rule.beak || '#fbbf24';

    if (/peafowl/i.test(name)) {
      habitat = 'sky'; tail = 'peacock'; body = '#0f766e'; belly = '#14b8a6'; throat = '#2563eb'; wing = '#92400e'; wingTip = '#451a03'; neckLen = 11; wingSpan = 36; rarity = 'Epic'; points = 250; weight = 4;
    } else if (/indian-roller/i.test(id)) {
      body = '#9a3412'; belly = '#0ea5e9'; throat = '#c2410c'; wing = '#2563eb'; wingTip = '#1e3a8a'; rarity = 'Rare'; points = 160; weight = 8;
    } else if (/hoopoe/i.test(name)) {
      habitat = 'ground'; body = '#ea580c'; belly = '#fed7aa'; wing = '#1e293b'; wingTip = '#f8fafc'; beak = '#475569'; legs = '#94a3b8'; legLen = 11; rarity = 'Uncommon'; points = 95;
    } else if (/red-wattled-lapwing/i.test(id)) {
      habitat = 'ground'; body = '#78716c'; belly = '#f8fafc'; throat = '#0f172a'; wing = '#57534e'; beak = '#ef4444'; legs = '#facc15'; legLen = 18;
    } else if (/white-capped-redstart/i.test(id)) {
      habitat = 'rock'; body = '#0f172a'; belly = '#b91c1c'; throat = '#f8fafc'; wing = '#1e293b'; legLen = 9; rarity = 'Uncommon'; points = 110;
    } else if (/dipper/i.test(name)) {
      habitat = 'rock'; rarity = 'Rare'; points = 150;
    } else if (/flamingo/i.test(name)) {
      habitat = 'wader'; rarity = 'Rare'; points = 185; legLen = 42; legs = '#f43f5e';
    } else if (/black-winged-stilt/i.test(id)) {
      habitat = 'wader'; legLen = 34; legs = '#fb7185';
    }

    const minorScale = 0.92 + ((h % 17) / 100);
    const scaleBase = rule.scale || [0.88, 1.15];

    const isMurmuration = /starling|myna|munia|waxbill|swallow|martin|swift/i.test(name + ' ' + family);
    const isLargeFlock = /\b(?:duck|goose|geese|swan|waterfowl|crane|stork|ibis|spoonbill|pelican|gull|tern|flamingo|cormorant|egret)\b/i.test(name + ' ' + family);
    const isSmallFlock = /parakeet|parrot|bee-eater|pigeon|dove|babbler|weaver|finch|bunting|sparrow|bulbul|coot|moorhen|swamphen/i.test(name + ' ' + family);

    let flockType = 'pair';
    let flockChance = 0.12;
    let flockSize = [1, 2];
    if (/owl/i.test(name + ' ' + family)) {
      flockType = 'solo';
      flockChance = 0;
      flockSize = [1, 1];
    } else if (isMurmuration && habitat === 'sky') {
      flockType = 'murmuration';
      flockChance = 0.06;
      flockSize = [28, 48];
    } else if (isLargeFlock) {
      flockType = habitat === 'swimmer' ? 'raft' : 'v';
      flockChance = 0.72;
      flockSize = habitat === 'swimmer' ? [2, 5] : [5, 9];
    } else if (isSmallFlock) {
      flockType = habitat === 'swimmer' ? 'raft' : 'line';
      flockChance = 0.52;
      flockSize = [2, 4];
    }

    return {
      id,
      name,
      family,
      nocturnal: (raw.tags || []).some((tag) => /nocturnal/i.test(tag)),
      latinName: raw.latin_name || '',
      ebirdCode: raw.ebird_code || '',
      habitat,
      rarity,
      points,
      weight,
      scale: [scaleBase[0] * minorScale, scaleBase[1] * minorScale],
      speed: rule.speed || (habitat === 'ground' ? [26, 44] : habitat === 'wader' ? [15, 28] : [92, 136]),
      flapSpeed: rule.flapSpeed || [6.5, 9.5],
      waveAmp: rule.waveAmp || [8, 20],
      waveFreq: rule.waveFreq || [1.1, 1.8],
      bobRate: rule.bobRate || 3.8,
      body,
      belly,
      throat,
      wing,
      wingTip,
      beak,
      legs,
      legLen,
      tail,
      neckLen,
      beakLen,
      wingSpan,
      hitR: habitat === 'wader' ? 38 : wingSpan > 30 ? 40 : 32,
      chirp: rule.chirp || [1200 + (h % 900), 1700 + (h % 1100)],
      flockType,
      flockChance,
      flockSize,
    };
  }

  let _promise = null;
  function load(customUrl) {
    if (_promise) return _promise;
    const candidates = customUrl
      ? [customUrl]
      : ['assets/bird-species.json', '/assets/bird-species.json', '../../assets/bird-species.json'];

    _promise = (async () => {
      let json = null;
      for (const url of candidates) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            json = await res.json();
            break;
          }
        } catch {}
      }
      if (!json || !json.species) return [];
      return Object.values(json.species).map(enrichSpecies);
    })();
    return _promise;
  }

  function pickWeighted(list) {
    if (!list.length) return null;
    // Slight weighting toward common birds while letting all 853 species appear
    const total = list.reduce((s, x) => s + (x.weight || 10), 0);
    let r = Math.random() * total;
    for (const item of list) {
      r -= (item.weight || 10);
      if (r <= 0) return item;
    }
    return list[Math.floor(Math.random() * list.length)];
  }

  function drawBackground(ctx, W, H, t, clouds, rocks, isNight = false) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, isNight ? '#050b1b' : '#1e3a5f');
    sky.addColorStop(0.45, isNight ? '#101c3a' : '#3b82b8');
    sky.addColorStop(0.75, isNight ? '#1b2b4a' : '#93c5fd');
    sky.addColorStop(0.9, isNight ? '#27334b' : '#fde68a');
    sky.addColorStop(1, isNight ? '#354052' : '#fbbf24');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    if (isNight) {
      const moonX = W * 0.78, moonY = H * 0.2;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, Math.min(W, H) * 0.22);
      moonGlow.addColorStop(0, 'rgba(219, 234, 254, 0.24)');
      moonGlow.addColorStop(1, 'rgba(219, 234, 254, 0)');
      ctx.fillStyle = moonGlow;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(moonX, moonY, Math.max(10, Math.min(W, H) * 0.018), 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sunX = W * 0.78, sunY = H * 0.76;
      const sun = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.min(W, H) * 0.34);
      sun.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
      sun.addColorStop(0.22, 'rgba(254, 240, 138, 0.45)');
      sun.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);
    }

    if (clouds && !isNight) {
      for (const c of clouds) {
        ctx.fillStyle = `rgba(255, 255, 255, ${c.alpha})`;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w * 0.5, c.h * 0.48, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x - c.w * 0.24, c.y + c.h * 0.08, c.w * 0.28, c.h * 0.34, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.w * 0.24, c.y + c.h * 0.1, c.w * 0.3, c.h * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (isNight) {
      for (let i = 0; i < 72; i++) {
        const x = ((i * 137.5 + t * 0.22) % W + W) % W;
        const y = (i * 71.9) % (H * 0.7);
        ctx.globalAlpha = 0.38 + 0.35 * Math.sin(t * 0.8 + i);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(x, y, 1.4, 1.4);
      }
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = isNight ? '#18263c' : '#335c7d';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.76);
    ctx.quadraticCurveTo(W * 0.2, H * 0.68, W * 0.42, H * 0.75);
    ctx.quadraticCurveTo(W * 0.68, H * 0.82, W * 0.85, H * 0.72);
    ctx.quadraticCurveTo(W * 0.95, H * 0.69, W, H * 0.74);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isNight ? '#10251f' : '#1b4332';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.83);
    ctx.quadraticCurveTo(W * 0.18, H * 0.77, W * 0.36, H * 0.83);
    ctx.quadraticCurveTo(W * 0.58, H * 0.89, W * 0.78, H * 0.81);
    ctx.quadraticCurveTo(W * 0.92, H * 0.78, W, H * 0.83);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isNight ? '#0a1915' : '#123124';
    const sway = Math.sin(t * 0.9) * 2;
    const treeCount = Math.max(10, Math.floor(W / 90));
    for (let i = 0; i < treeCount; i++) {
      const tx = (i + 0.5) * (W / treeCount);
      const ty = H * 0.84 + Math.sin(i * 1.9) * 8;
      const th = 28 + (i % 3) * 14;
      ctx.beginPath();
      ctx.moveTo(tx + sway, ty - th);
      ctx.lineTo(tx - 16, ty + 16);
      ctx.lineTo(tx + 16, ty + 16);
      ctx.closePath();
      ctx.fill();
    }

    const bankY = H * 0.892;
    ctx.fillStyle = isNight ? '#101e1a' : '#1e3a2f';
    ctx.fillRect(0, bankY - 8, W, 14);
    ctx.fillStyle = isNight ? '#0c2118' : '#14532d';
    ctx.fillRect(0, bankY - 4, W, 6);

    const water = ctx.createLinearGradient(0, H * 0.9, 0, H);
    water.addColorStop(0, isNight ? '#071c35' : '#0c4a6e');
    water.addColorStop(1, isNight ? '#040f20' : '#082f49');
    ctx.fillStyle = water;
    ctx.fillRect(0, H * 0.9, W, H * 0.1);

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.16)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const sy = H * (0.915 + i * 0.013);
      const sx = ((t * (10 + i * 3) + i * 210) % (W + 120)) - 60;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 48 + i * 6, sy);
      ctx.stroke();
    }

    if (rocks) {
      for (const rk of rocks) {
        const rx = W * rk.fx;
        const ry = H * 0.905;
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.ellipse(rx, ry, rk.rx, rk.ry, 0, Math.PI, Math.PI * 2);
        ctx.lineTo(rx + rk.rx, ry + 5);
        ctx.lineTo(rx - rk.rx, ry + 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.ellipse(rx - rk.rx * 0.2, ry - rk.ry * 0.35, rk.rx * 0.55, rk.ry * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawCampfire(ctx, W, H, t, isNight);
  }

  function getCampfirePosition(W, H) {
    const treeSpacing = W / Math.max(10, Math.floor(W / 90));
    return {
      x: treeSpacing,
      y: H * 0.86,
      scale: Math.max(0.42, Math.min(0.58, treeSpacing / 160)),
    };
  }

  function drawCampfire(ctx, W, H, t, isNight) {
    const { x, y, scale } = getCampfirePosition(W, H);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (isNight) {
      const glow = ctx.createRadialGradient(0, -20, 2, 0, -20, 76);
      glow.addColorStop(0, 'rgba(255, 145, 54, 0.26)');
      glow.addColorStop(0.45, 'rgba(249, 115, 22, 0.09)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-76, -96, 152, 152);
    }

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#5b3827';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-15, -4);
    ctx.lineTo(13, -12);
    ctx.moveTo(-13, -12);
    ctx.lineTo(15, -4);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      ctx.fillStyle = i % 2 ? '#64748b' : '#475569';
      ctx.beginPath();
      ctx.ellipse(Math.cos(angle) * 20, -2 + Math.sin(angle) * 6, 4.5, 3, angle, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isNight) {
      ctx.save();
      ctx.translate(0, -10);
      ctx.scale(1, 0.92 + Math.sin(t * 8.5) * 0.08);
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.quadraticCurveTo(-25, -13, -10, -31);
      ctx.quadraticCurveTo(-9, -21, -4, -19);
      ctx.quadraticCurveTo(-2, -39, 8, -51);
      ctx.quadraticCurveTo(9, -35, 18, -27);
      ctx.quadraticCurveTo(27, -11, 13, 4);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8, 3);
      ctx.quadraticCurveTo(-17, -10, -5, -23);
      ctx.quadraticCurveTo(-3, -15, 2, -14);
      ctx.quadraticCurveTo(5, -27, 9, -31);
      ctx.quadraticCurveTo(19, -12, 8, 3);
      ctx.closePath();
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.quadraticCurveTo(-6, -7, 3, -16);
      ctx.quadraticCurveTo(11, -7, 6, 2);
      ctx.closePath();
      ctx.fillStyle = '#fff7ad';
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 3; i++) {
        const sparkX = Math.sin(t * 1.7 + i * 2.2) * (8 + i * 3);
        const sparkY = -29 - ((t * 12 + i * 13) % 28);
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 5 + i);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(sparkX, sparkY, 2, 2);
      }
    }
    ctx.restore();
  }

  function drawFlyingBird(ctx, b, t) {
    const sp = b.sp;
    const flap = Math.sin(t * b.flapSpeed + b.phase);
    const wingY = flap * sp.wingSpan * 0.62;
    const wingTipY = flap * sp.wingSpan * 0.94;
    const tilt = Math.cos(t * b.waveFreq + b.wavePhase) * Math.min(b.waveAmp * 0.008, 0.18);

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.dir * b.scale, b.scale);
    ctx.rotate(tilt);
    ctx.globalAlpha = b.opacity != null ? b.opacity : (b.captureAlpha != null ? b.captureAlpha : 1);

    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(-sp.wingSpan * 0.25, -wingY * 0.72 - 3, -sp.wingSpan * 0.56, -wingTipY * 0.8 - 2);
    ctx.quadraticCurveTo(-sp.wingSpan * 0.2, -wingY * 0.25 + 2, 4, 0);
    ctx.closePath();
    ctx.fillStyle = sp.wingTip;
    ctx.fill();

    ctx.fillStyle = sp.wing;
    if (sp.tail === 'forked') {
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-26, -7);
      ctx.lineTo(-16, 0);
      ctx.lineTo(-26, 7);
      ctx.closePath();
      ctx.fill();
    } else if (sp.tail === 'long') {
      ctx.beginPath();
      ctx.moveTo(-9, -1.6);
      ctx.lineTo(-28, -0.5);
      ctx.lineTo(-28, 2.3);
      ctx.lineTo(-9, 2);
      ctx.closePath();
      ctx.fill();
    } else if (sp.tail === 'pointed') {
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.lineTo(-30, 1);
      ctx.lineTo(-9, 2.6);
      ctx.closePath();
      ctx.fill();
    } else if (sp.tail === 'legs') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, 1);
      ctx.lineTo(-29, 3);
      ctx.moveTo(-9, 2.4);
      ctx.lineTo(-27, 5.5);
      ctx.stroke();
    } else if (sp.tail === 'peacock') {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(-9, -2.5);
      ctx.lineTo(-42, -5);
      ctx.lineTo(-44, 2);
      ctx.lineTo(-40, 6);
      ctx.lineTo(-9, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-36, -1.5, 2.2, 0, Math.PI * 2);
      ctx.arc(-30, 1.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(-36, -1.5, 0.9, 0, Math.PI * 2);
      ctx.arc(-30, 1.5, 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-9, -2.5);
      ctx.lineTo(-18, -1.5);
      ctx.lineTo(-18, 2.5);
      ctx.lineTo(-9, 2.5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.beginPath();
    ctx.ellipse(0, 0.5, 11.5, 4.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = sp.body;
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(1, 2, 8.8, 2.6, 0, 0, Math.PI);
    ctx.fillStyle = sp.belly;
    ctx.fill();

    const hx = 10 + sp.neckLen;
    const hy = sp.neckLen > 4 ? -2.2 : -0.5;
    if (sp.neckLen > 4) {
      ctx.strokeStyle = sp.id === 'peafowl' || /peafowl/i.test(sp.name) ? '#2563eb' : sp.body;
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.quadraticCurveTo(11, -3.5, hx, hy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(hx, hy, sp.neckLen > 4 ? 3.4 : 3.8, 0, Math.PI * 2);
    ctx.fillStyle = sp.throat;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx, hy - 0.7, sp.neckLen > 4 ? 3.4 : 3.8, Math.PI, Math.PI * 2);
    ctx.fillStyle = /peafowl/i.test(sp.name) ? '#2563eb' : sp.body;
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(hx + 1.3, hy - 0.8, 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(hx + 2.6, hy - 1.2);
    ctx.lineTo(hx + 2.6 + sp.beakLen, hy + 0.3);
    ctx.lineTo(hx + 2.6, hy + 1.6);
    ctx.closePath();
    ctx.fillStyle = sp.beak;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.quadraticCurveTo(-sp.wingSpan * 0.15, -wingY, -sp.wingSpan * 0.58, -wingTipY);
    ctx.quadraticCurveTo(-sp.wingSpan * 0.3, -wingY * 0.2 + 3, -5, 1.5);
    ctx.closePath();
    ctx.fillStyle = sp.wing;
    ctx.fill();

    ctx.restore();
  }

  function drawSplash(ctx, sx, sy, p, scale) {
    if (p <= 0 || p >= 1) return;
    const alpha = (1 - p) * 0.72;
    ctx.save();
    // Expanding ring
    ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(sx, sy, (6 + p * 22) * scale, (2 + p * 5) * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Arcing splash droplets
    ctx.fillStyle = `rgba(240, 249, 255, ${alpha})`;
    const drops = [-1, -0.5, 0.5, 1];
    for (let i = 0; i < drops.length; i++) {
      const dx = drops[i] * (4 + p * 18) * scale;
      const dy = -(Math.sin(p * Math.PI) * (10 + (i % 2) * 5)) * scale;
      ctx.beginPath();
      ctx.arc(sx + dx, sy + dy, (1.8 - p * 0.9) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGroundBird(ctx, b, t) {
    const sp = b.sp;
    const isDipping = sp.habitat === 'rock';
    const isDipper = /dipper/i.test(sp.name);
    // Periodic quick plunge-dive cycle for Brown Dipper off its stream rock
    const divePhase = isDipper ? ((t * 0.16 + b.phase) % 1) : 0;
    const isDiving = isDipper && divePhase > 0.72 && divePhase < 0.94;
    const diveProg = isDiving ? (divePhase - 0.72) / 0.22 : 0;
    const diveArcX = isDiving ? Math.sin(diveProg * Math.PI) * 26 : 0;
    const diveArcY = isDiving ? Math.sin(diveProg * Math.PI) * 20 : 0;
    const submerged = isDiving && diveProg > 0.28 && diveProg < 0.72;

    const bob = isDipping
      ? Math.pow(Math.max(0, Math.sin(t * sp.bobRate + b.phase)), 2) * (isDipper ? 6 : 3.5)
      : Math.abs(Math.sin(t * sp.bobRate + b.phase)) * 2.5;
    const legSwing = isDipping ? 0 : Math.sin(t * sp.bobRate * 1.4 + b.phase) * 5;
    const bodyY = -sp.legLen - 6 + bob;
    const isFlamingo = /flamingo/i.test(sp.name);
    const isHoopoe = /hoopoe/i.test(sp.name);
    const isRedstart = /white-capped-redstart/i.test(sp.id);
    const isLapwing = /red-wattled-lapwing/i.test(sp.id);
    const isStilt = /black-winged-stilt/i.test(sp.id);

    // Draw splash when dipper hits or exits the water
    if (isDiving && diveProg > 0.16 && diveProg < 0.88) {
      const spP = diveProg < 0.5 ? (diveProg - 0.16) / 0.34 : (diveProg - 0.5) / 0.38;
      drawSplash(ctx, b.x + b.dir * 26 * b.scale, b.y + 12 * b.scale, Math.min(1, Math.max(0, spP)), b.scale);
    }
    if (submerged) return;

    ctx.save();
    ctx.translate(b.x + b.dir * diveArcX * b.scale, b.y + diveArcY * b.scale);
    ctx.scale(b.dir * b.scale, b.scale);
    if (isDiving) ctx.rotate(diveProg < 0.5 ? 0.65 : -0.45);
    ctx.globalAlpha = b.opacity != null ? b.opacity : (b.captureAlpha != null ? b.captureAlpha : 1);

    if (sp.habitat === 'wader') {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.28)';
      ctx.lineWidth = 1.2;
      const rip = 10 + ((t * 14 + b.phase * 5) % 10);
      ctx.beginPath();
      ctx.ellipse(0, 1, rip, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = sp.legs;
    ctx.lineWidth = isFlamingo || isStilt ? 2.1 : 1.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, bodyY + 5);
    ctx.lineTo(-2 - legSwing, 0);
    ctx.moveTo(2, bodyY + 5);
    ctx.lineTo(2 + legSwing, 0);
    ctx.stroke();

    ctx.fillStyle = isRedstart ? '#b91c1c' : sp.wing;
    if (isRedstart) {
      const cock = Math.sin(t * 6 + b.phase) * 0.14;
      ctx.save();
      ctx.translate(-9, bodyY + 1);
      ctx.rotate(-0.45 + cock);
      ctx.fillRect(-13, -2, 14, 4.5);
      ctx.restore();
    } else if (isFlamingo) {
      ctx.beginPath();
      ctx.moveTo(-10, bodyY);
      ctx.lineTo(-19, bodyY + 6);
      ctx.lineTo(-9, bodyY + 5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-9, bodyY - 2);
      ctx.lineTo(-20, bodyY - 3);
      ctx.lineTo(-18, bodyY + 3);
      ctx.lineTo(-9, bodyY + 4);
      ctx.closePath();
      ctx.fill();
    }

    ctx.beginPath();
    ctx.ellipse(0, bodyY + 1, isFlamingo ? 14 : 11.5, isFlamingo ? 7.5 : 6.2, -0.08, 0, Math.PI * 2);
    ctx.fillStyle = sp.body;
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(1, bodyY + 3.2, isFlamingo ? 10.5 : 8.5, 3.6, -0.05, 0, Math.PI);
    ctx.fillStyle = sp.belly;
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-2, bodyY + 0.5, isFlamingo ? 10 : 8.5, 3.8, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = sp.wing;
    ctx.fill();
    if (isHoopoe) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, bodyY - 1);
      ctx.lineTo(3, bodyY - 1);
      ctx.moveTo(-8, bodyY + 2);
      ctx.lineTo(2, bodyY + 2);
      ctx.stroke();
    }

    let hx = 10, hy = bodyY - 6;
    if (isFlamingo) {
      hx = 15; hy = bodyY - 22;
      ctx.strokeStyle = sp.body;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(9, bodyY - 2);
      ctx.bezierCurveTo(22, bodyY - 8, 6, bodyY - 18, hx, hy);
      ctx.stroke();
    } else if (isStilt) {
      hx = 12; hy = bodyY - 13;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(8, bodyY - 1);
      ctx.lineTo(hx, hy);
      ctx.stroke();
    }

    if (isHoopoe) {
      ctx.fillStyle = '#ea580c';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(hx - 1 - i * 1.5, hy - 3);
        ctx.lineTo(hx - 6 - i * 2.6, hy - 11 + i * 1.2);
        ctx.lineTo(hx + 1 - i * 1.4, hy - 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(hx - 6, hy - 10, 1.3, 0, Math.PI * 2);
      ctx.arc(hx - 8, hy - 8.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(hx, hy, isFlamingo ? 4.4 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = isRedstart || isLapwing ? '#0f172a' : sp.body;
    ctx.fill();

    if (isRedstart) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(hx - 0.5, hy - 1.5, 3.8, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (isLapwing) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(hx - 1, hy + 1.2, 2.8, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(hx + 3.2, hy - 0.8, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isRedstart || isLapwing ? '#fde047' : '#0f172a';
    ctx.beginPath();
    ctx.arc(hx + 1.6, hy - 0.8, 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = sp.beak;
    if (isHoopoe) {
      ctx.strokeStyle = sp.beak;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx + 3, hy);
      ctx.quadraticCurveTo(hx + 12, hy + 1, hx + 17, hy + 6);
      ctx.stroke();
    } else if (isFlamingo) {
      ctx.beginPath();
      ctx.moveTo(hx + 3.2, hy - 1.5);
      ctx.lineTo(hx + 9, hy);
      ctx.lineTo(hx + 10.5, hy + 5.5);
      ctx.lineTo(hx + 6.5, hy + 5.5);
      ctx.lineTo(hx + 3, hy + 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(hx + 7, hy + 3.2);
      ctx.lineTo(hx + 10.5, hy + 5.5);
      ctx.lineTo(hx + 6.5, hy + 5.5);
      ctx.closePath();
      ctx.fill();
    } else {
      const bLen = isStilt ? 14 : isLapwing ? 7 : 6;
      ctx.beginPath();
      ctx.moveTo(hx + 3, hy - 1.2);
      ctx.lineTo(hx + 3 + bLen, hy + 0.3);
      ctx.lineTo(hx + 3, hy + 1.6);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSwimmer(ctx, b, t) {
    const sp = b.sp;
    // Periodically dip/dabble head into water
    const dipCycle = (t * 0.45 + b.phase) % 1;
    const isDipping = dipCycle > 0.72 && dipCycle < 0.92;
    const dipAmt = isDipping ? Math.sin(((dipCycle - 0.72) / 0.2) * Math.PI) : 0;
    const bob = Math.sin(t * 2.1 + b.phase) * 1.4;

    ctx.save();
    ctx.translate(b.x, b.y + bob);
    ctx.scale(b.dir * b.scale, b.scale);
    ctx.globalAlpha = b.opacity != null ? b.opacity : (b.captureAlpha != null ? b.captureAlpha : 1);

    // Wake ripples trailing behind
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(-26 - Math.sin(t * 4 + b.phase) * 4, 3);
    ctx.moveTo(-10, 4.5);
    ctx.lineTo(-21, 5.5);
    ctx.stroke();

    // Expanding dabble ring when dipping
    if (dipAmt > 0.15) {
      ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - dipAmt) * 0.55})`;
      ctx.beginPath();
      ctx.ellipse(12, 3, 6 + dipAmt * 14, 2.2 + dipAmt * 2.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Floating body (tilts forward when dabbling)
    ctx.save();
    ctx.rotate(dipAmt * 0.52);

    // Tail tip
    ctx.fillStyle = sp.wingTip;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(-19, -7);
    ctx.lineTo(-13, 2);
    ctx.closePath();
    ctx.fill();

    // Body above waterline
    ctx.beginPath();
    ctx.ellipse(0, -1, 13.5, 6.2, 0, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(13, 3);
    ctx.lineTo(-13, 3);
    ctx.closePath();
    ctx.fillStyle = sp.body;
    ctx.fill();

    // Wing highlight
    ctx.beginPath();
    ctx.ellipse(-2, -1.5, 8.5, 3.6, -0.05, Math.PI, Math.PI * 2);
    ctx.fillStyle = sp.wing;
    ctx.fill();

    // Neck & head
    const hx = 10 + dipAmt * 3;
    const hy = -9 + dipAmt * 10;
    ctx.strokeStyle = sp.throat;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -1);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(hx, hy, 4.3, 0, Math.PI * 2);
    ctx.fillStyle = sp.throat;
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(hx + 1.5, hy - 0.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Flat duck/goose bill
    ctx.fillStyle = sp.beak;
    ctx.beginPath();
    ctx.moveTo(hx + 3.2, hy - 1.2);
    ctx.lineTo(hx + 10, hy + 0.2);
    ctx.lineTo(hx + 3.2, hy + 1.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Waterline clip sheen covering lower edge
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, 3);
    ctx.lineTo(16, 3);
    ctx.stroke();

    ctx.restore();
  }

  function drawWaterPeeker(ctx, b, t) {
    const sp = b.sp;
    // 4-phase diving cycle: emerge -> look around -> arc dive plunge -> underwater bubbles
    const prog = Math.max(0, Math.min(1, b.peekProgress != null ? b.peekProgress : 0.4));
    const look = Math.sin(t * 2.2 + b.phase) * 0.2;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.dir * b.scale, b.scale);
    ctx.globalAlpha = b.opacity != null ? b.opacity : (b.captureAlpha != null ? b.captureAlpha : 1);

    let rise = 0;
    let diveTilt = 0;
    let diveX = 0;
    let submerged = false;

    if (prog < 0.2) {
      // Smooth emerge from water
      rise = Math.sin((prog / 0.2) * (Math.PI / 2));
    } else if (prog < 0.56) {
      // Calmly perched/floating head scanning
      rise = 1;
    } else if (prog < 0.74) {
      // Graceful forward dive plunge!
      const dp = (prog - 0.56) / 0.18;
      rise = Math.max(0, Math.cos(dp * (Math.PI / 2)));
      diveTilt = dp * 1.15;
      diveX = dp * 12;
      drawSplash(ctx, 8, 1, dp, 1);
    } else {
      submerged = true;
      // Subtle rising underwater bubble trail
      const bp = (prog - 0.74) / 0.26;
      ctx.fillStyle = `rgba(224, 242, 254, ${(1 - bp) * 0.45})`;
      ctx.beginPath();
      ctx.arc(10 + Math.sin(t * 6 + b.phase) * 3, -bp * 4, 1.8, 0, Math.PI * 2);
      ctx.arc(4 - Math.cos(t * 5 + b.phase) * 2, -bp * 2.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!submerged) {
      // Expanding surface ripple
      ctx.strokeStyle = `rgba(224, 242, 254, ${0.42 * rise})`;
      ctx.lineWidth = 1.4;
      const r = 10 + (1 - rise) * 8 + Math.sin(t * 3 + b.phase) * 2;
      ctx.beginPath();
      ctx.ellipse(0, 1, r, 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Snake-like neck & head peeking out / plunging down
      const neckH = 22 * rise;
      if (neckH > 2) {
        ctx.save();
        ctx.translate(diveX, 1);
        ctx.rotate(diveTilt || look * 0.45);
        ctx.strokeStyle = sp.body;
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(3, -neckH * 0.5, 1, -neckH);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(1, -neckH, 4.1, 0, Math.PI * 2);
        ctx.fillStyle = sp.body;
        ctx.fill();

        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(2.5, -neckH - 0.8, 0.95, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = sp.beak;
        ctx.beginPath();
        ctx.moveTo(4.2, -neckH - 1.3);
        ctx.lineTo(13, -neckH + 0.1);
        ctx.lineTo(4.2, -neckH + 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawTreePeeker(ctx, b, t) {
    const sp = b.sp;
    const prog = Math.max(0, Math.min(1, b.peekProgress != null ? b.peekProgress : 1));
    const pop = Math.sin(prog * Math.PI);
    const tilt = Math.sin(t * 2.4 + b.phase) * 0.18;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.dir * b.scale, b.scale);
    ctx.globalAlpha = b.opacity != null ? b.opacity : (b.captureAlpha != null ? b.captureAlpha : 1);

    // Peek head & upper chest out from behind canopy leaves
    const py = -12 * pop;
    ctx.save();
    ctx.translate(0, py);
    ctx.rotate(tilt);

    ctx.beginPath();
    ctx.ellipse(0, 6, 7.5, 8.5, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = sp.belly;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
    ctx.fillStyle = sp.body;
    ctx.fill();

    // Cute ear tufts for owls
    if (/owl/i.test(sp.name)) {
      ctx.fillStyle = sp.wing;
      ctx.beginPath();
      ctx.moveTo(-5, -3);
      ctx.lineTo(-7, -10);
      ctx.lineTo(-1, -5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5, -3);
      ctx.lineTo(7, -10);
      ctx.lineTo(1, -5);
      ctx.closePath();
      ctx.fill();
    }

    // Expressive eyes facing viewer
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-2.1, -0.6, 1.8, 0, Math.PI * 2);
    ctx.arc(2.1, -0.6, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-2.1, -0.6, 0.9, 0, Math.PI * 2);
    ctx.arc(2.1, -0.6, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Tiny beak
    ctx.fillStyle = sp.beak;
    ctx.beginPath();
    ctx.moveTo(-1.3, 1.4);
    ctx.lineTo(1.3, 1.4);
    ctx.lineTo(0, 4.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Foreground leaf edge so it truly looks like peeking out
    ctx.fillStyle = '#123124';
    ctx.beginPath();
    ctx.ellipse(-6, 4, 8, 5, -0.25, 0, Math.PI * 2);
    ctx.ellipse(6, 4, 8, 5, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSceneBird(ctx, b, t) {
    const h = b.sp.habitat;
    if (h === 'swimmer') return drawSwimmer(ctx, b, t);
    if (h === 'water-peek') return drawWaterPeeker(ctx, b, t);
    if (h === 'tree-peek') return drawTreePeeker(ctx, b, t);
    return drawGroundBird(ctx, b, t);
  }

  // Shared flock & murmuration spawner so home page & game stay 100% consistent
  function spawnSkyGroup(skyList, birds, W, H, initial = false) {
    if (!skyList.length) return;
    const sp = pickWeighted(skyList);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const baseY = rand(H * 0.12, H * 0.66);
    const useFlock = Math.random() < sp.flockChance;
    const count = useFlock
      ? Math.round(rand(sp.flockSize[0], sp.flockSize[1]))
      : 1;

    if (sp.flockType === 'murmuration' && useFlock) {
      const mId = Math.random().toString(36).slice(2);
      const cx0 = initial ? rand(W * 0.2, W * 0.8) : (dir === 1 ? -140 : W + 140);
      const grpSpeed = rand(sp.speed[0] * 0.82, sp.speed[1] * 0.95);
      const swirlR = rand(56, 98);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.4, 0.4);
        const rad = rand(swirlR * 0.18, swirlR);
        birds.push({
          sp, dir,
          x: cx0 + Math.cos(angle) * rad,
          y: baseY + Math.sin(angle) * rad * 0.55,
          baseY,
          speed: grpSpeed,
          scale: rand(sp.scale[0] * 0.42, sp.scale[1] * 0.56),
          flapSpeed: rand(sp.flapSpeed[0] * 1.15, sp.flapSpeed[1] * 1.38),
          phase: Math.random() * Math.PI * 2,
          waveAmp: rand(16, 36),
          waveFreq: rand(0.9, 1.4),
          wavePhase: mId.charCodeAt(0) * 0.1,
          murm: {
            cx: cx0,
            cy: baseY,
            angle,
            rad,
            orbitSpeed: rand(1.1, 2.2) * (Math.random() < 0.5 ? 1 : -1),
            verticalRatio: rand(0.38, 0.65),
            pulseFreq: rand(0.8, 1.6),
            pulsePhase: i * 0.35 + Math.random(),
          },
          opacity: rand(0.55, 0.82),
          delay: 0,
          captured: false,
          captureAlpha: 1,
        });
      }
      return;
    }

    const baseSpeed = rand(sp.speed[0], sp.speed[1]);
    const anchorX = initial ? rand(W * 0.18, W * 0.82) : (dir === 1 ? -90 : W + 90);
    for (let i = 0; i < count; i++) {
      let ox = 0, oy = 0;
      if (sp.flockType === 'v' && count > 1) {
        const rank = Math.ceil(i / 2);
        const side = i % 2 === 1 ? 1 : -1;
        ox = -dir * rank * rand(28, 38);
        oy = side * rank * rand(16, 24);
      } else if (count > 1) {
        ox = -dir * i * rand(30, 48);
        oy = rand(-22, 22);
      }
      const y = baseY + oy;
      birds.push({
        sp, dir,
        x: anchorX + ox,
        y,
        baseY: y,
        speed: baseSpeed * rand(0.96, 1.04),
        scale: rand(sp.scale[0], sp.scale[1]),
        flapSpeed: rand(sp.flapSpeed[0], sp.flapSpeed[1]),
        phase: Math.random() * Math.PI * 2,
        waveAmp: rand(sp.waveAmp[0], sp.waveAmp[1]),
        waveFreq: rand(sp.waveFreq[0], sp.waveFreq[1]),
        wavePhase: Math.random() * Math.PI * 2,
        opacity: rand(0.56, 0.84),
        delay: initial ? 0 : Math.max(0, i * 0.06),
        captured: false,
        captureAlpha: 1,
      });
    }
  }

  function spawnGroundGroup(groundList, groundBirds, rocks, W, H, initial = false) {
    if (!groundList.length) return;
    const sp = pickWeighted(groundList);
    const dir = Math.random() < 0.5 ? 1 : -1;

    if (sp.habitat === 'rock') {
      const used = new Set(groundBirds.map((g) => g.rockIdx).filter((i) => i >= 0));
      const free = rocks.map((_, i) => i).filter((i) => !used.has(i));
      if (!free.length) return;
      const rockIdx = free[Math.floor(Math.random() * free.length)];
      const duration = rand(9, 16);
      groundBirds.push({
        sp, dir,
        x: W * rocks[rockIdx].fx,
        y: H * 0.905 - rocks[rockIdx].ry * 0.7,
        rockIdx, scale: rand(sp.scale[0], sp.scale[1]), speed: 0,
        phase: Math.random() * Math.PI * 2, life: duration, duration,
        peekProgress: 0.5, opacity: 0.82, captured: false, captureAlpha: 1,
      });
      return;
    }

    if (sp.habitat === 'water-peek' || sp.habitat === 'tree-peek') {
      let x, y;
      if (sp.habitat === 'water-peek') {
        x = rand(W * 0.12, W * 0.88);
        y = H * rand(0.952, 0.982);
      } else {
        const treeCount = Math.max(10, Math.floor(W / 90));
        const ti = Math.floor(Math.random() * treeCount);
        x = (ti + 0.5) * (W / treeCount);
        y = H * 0.84 + Math.sin(ti * 1.9) * 8 - 10;
      }
      const duration = rand(5.5, 9.2);
      groundBirds.push({
        sp, dir, x, y, rockIdx: -1, scale: rand(sp.scale[0], sp.scale[1]), speed: 0,
        phase: Math.random() * Math.PI * 2, life: duration, duration,
        peekProgress: 0.5, opacity: 0.82, captured: false, captureAlpha: 1,
      });
      return;
    }

    // Swimmers & waders can appear in small/large rafts or pairs
    const isFlock = Math.random() < sp.flockChance;
    const count = isFlock ? Math.round(rand(sp.flockSize[0], Math.min(sp.flockSize[1], 5))) : 1;
    const baseSpeed = rand(sp.speed[0], sp.speed[1]);
    const anchorX = initial ? rand(W * 0.14, W * 0.86) : (dir === 1 ? -65 : W + 65);
    const mobileScale = W < 640 ? 0.72 : 1;
    let baseY, minY, maxY;
    if (sp.habitat === 'swimmer') {
      baseY = H * rand(0.945, 0.978);
      minY = H * 0.935;
      maxY = H * 0.985;
    } else if (sp.habitat === 'wader') {
      baseY = H * rand(0.952, 0.982);
      minY = H * 0.94;
      maxY = H * 0.988;
    } else {
      baseY = H * 0.896;
      minY = baseY;
      maxY = baseY;
    }

    for (let i = 0; i < count; i++) {
      groundBirds.push({
        sp, dir,
        x: anchorX - dir * i * rand(34, 52),
        y: Math.min(maxY, Math.max(minY, baseY + (sp.habitat === 'ground' ? 0 : rand(-6, 6)))),
        rockIdx: -1,
        scale: rand(sp.scale[0], sp.scale[1]) * mobileScale,
        speed: baseSpeed * rand(0.94, 1.06),
        phase: Math.random() * Math.PI * 2,
        life: 999,
        duration: 999,
        peekProgress: 0.5,
        opacity: 0.82,
        captured: false,
        captureAlpha: 1,
      });
    }
  }

  function stepFlyingBird(b, dt, elapsed) {
    if (b.murm) {
      const m = b.murm;
      m.cx += b.dir * b.speed * dt;
      m.angle += m.orbitSpeed * dt;
      const pulse = 0.72 + 0.35 * Math.sin(elapsed * m.pulseFreq + m.pulsePhase);
      const driftY = Math.sin(elapsed * b.waveFreq + b.wavePhase) * b.waveAmp;
      b.x = m.cx + Math.cos(m.angle) * m.rad * pulse;
      b.y = m.cy + driftY + Math.sin(m.angle) * m.rad * m.verticalRatio * pulse;
    } else {
      b.x += b.dir * b.speed * dt;
      b.y = b.baseY + Math.sin(elapsed * b.waveFreq + b.wavePhase) * b.waveAmp;
    }
  }

  function drawBinoculars(ctx, W, H, pointer, zoom, elapsed, drawWorld) {
    const r = Math.min(W, H) * 0.16;
    const sep = r * 2;
    const lx = pointer.x - sep * 0.5;
    const rx = pointer.x + sep * 0.5;
    const cy = pointer.y;

    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, cy, r, 0, Math.PI * 2);
    ctx.arc(rx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(pointer.x, pointer.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-pointer.x, -pointer.y);
    drawWorld(elapsed);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.moveTo(lx + r, cy);
    ctx.arc(lx, cy, r, 0, Math.PI * 2, true);
    ctx.moveTo(rx + r, cy);
    ctx.arc(rx, cy, r, 0, Math.PI * 2, true);
    ctx.fill('evenodd');

    const rim = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    rim.addColorStop(0, '#dbeafe');
    rim.addColorStop(0.28, '#38bdf8');
    rim.addColorStop(0.62, '#0f766e');
    rim.addColorStop(1, '#a5f3fc');
    ctx.lineWidth = r * 0.12;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
    ctx.beginPath();
    ctx.arc(lx, cy, r - r * 0.025, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, cy, r - r * 0.025, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = r * 0.075;
    ctx.strokeStyle = rim;
    ctx.beginPath();
    ctx.arc(lx, cy, r - r * 0.055, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, cy, r - r * 0.055, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)';
    ctx.lineWidth = Math.max(1, r * 0.018);
    ctx.beginPath();
    ctx.arc(lx, cy, r * 0.82, -Math.PI * 0.82, -Math.PI * 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, cy, r * 0.82, -Math.PI * 0.82, -Math.PI * 0.35);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.lineWidth = Math.max(1, r * 0.012);
    ctx.beginPath();
    ctx.moveTo(pointer.x - 10, cy);
    ctx.lineTo(pointer.x + 10, cy);
    ctx.moveTo(pointer.x, cy - 10);
    ctx.lineTo(pointer.x, cy + 10);
    ctx.stroke();

    ctx.font = '600 12px ui-rounded, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.fillText(`${zoom.toFixed(1)}×`, pointer.x, cy + r + 18);
    ctx.restore();
  }

  window.BirdCatalog = {
    load,
    pickWeighted,
    drawBackground,
    getCampfirePosition,
    drawFlyingBird,
    drawGroundBird,
    drawSwimmer,
    drawWaterPeeker,
    drawTreePeeker,
    drawSceneBird,
    spawnSkyGroup,
    spawnGroundGroup,
    stepFlyingBird,
    drawBinoculars,
    rand,
  };
})();
