// ================= DOG BREEDS =================
// base / grow = [energy, power, speed]
const BREEDS = {
  bulldog:   { name: 'Bulldog', desc: 'Strong and sturdy', fur: '#d9a873', fur2: '#fff5e9', ear: 'rose', earColor: '#b5814f', headW: 64, headH: 50, jowls: true, base: [42, 8, 3], grow: [6, 1.6, 0.6], move: 'Big Belly Bump' },
  maltipoo:  { name: 'Maltipoo', desc: 'Fluffy and quick', fur: '#f6e3c8', fur2: '#fffaf2', ear: 'curly', earColor: '#e8c9a0', curly: true, base: [30, 6, 9], grow: [4, 1.2, 1.6], move: 'Fluffy Cuddle Storm' },
  shepherd:  { name: 'German Shepherd', desc: 'Smart and brave', fur: '#c98a4b', fur2: '#ebc28c', ear: 'pointy', earColor: '#3b2b20', mask: '#3b2b20', base: [35, 8, 6], grow: [5, 1.5, 1], move: 'Super Sniff Pounce' },
  dalmatian: { name: 'Dalmatian', desc: 'Fast and spotty', fur: '#ffffff', fur2: '#ffffff', ear: 'floppy', earColor: '#2d3436', spots: true, base: [32, 7, 8], grow: [4.5, 1.3, 1.5], move: 'Spotty Dash' },
  golden:    { name: 'Golden Retriever', desc: 'Kind and strong', fur: '#e3a54a', fur2: '#f6d398', ear: 'floppy', earColor: '#c98a35', base: [37, 7, 6], grow: [5.5, 1.4, 1], move: 'Golden Fetch' },
  corgi:     { name: 'Corgi', desc: 'Short legs, big heart', fur: '#e8913a', fur2: '#ffffff', ear: 'pointy', earColor: '#e8913a', bigEars: true, cheeks: true, base: [35, 7, 6], grow: [5, 1.4, 1.1], move: 'Corgi Wiggle Wave' },
  husky:     { name: 'Husky', desc: 'Loves to run', fur: '#ffffff', fur2: '#ffffff', ear: 'pointy', earColor: '#7f8c99', mask: '#7f8c99', eye: '#4aa3df', brows: true, base: [34, 7, 8], grow: [5, 1.4, 1.3], move: 'Howl-a-Lot' },
  poodle:    { name: 'Poodle', desc: 'Fancy and clever', fur: '#5a5a5a', fur2: '#6e6e6e', ear: 'curly', earColor: '#4a4a4a', curly: true, pom: true, base: [32, 6, 8], grow: [4.5, 1.3, 1.4], move: 'Fancy Twirl' },
  beagle:    { name: 'Beagle', desc: 'Super sniffer', fur: '#c7843f', fur2: '#ffffff', ear: 'floppy', earColor: '#7a4b22', blaze: true, base: [34, 7, 6], grow: [5, 1.3, 1.2], move: 'Sniffer Zoom' },
  jindo:     { name: 'Jindo', desc: 'Korea\'s brave hero · STRONGEST!', fur: '#fbf3e4', fur2: '#ffffff', ear: 'pointy', earColor: '#f1e2c6', cheeks: true, eye: '#5a3b1e', headW: 58, base: [46, 10, 10], grow: [6.5, 1.8, 1.7], move: 'Jindo Lightning Leap' },
  shiba:     { name: 'Shiba Inu', desc: 'Brave little fox', fur: '#e39b4f', fur2: '#fff7ec', ear: 'pointy', earColor: '#e39b4f', cheeks: true, base: [32, 7, 8], grow: [4.5, 1.4, 1.4], move: 'Fox Hop' },
};
const DOGNAMES = ['Buddy', 'Lucky', 'Coco', 'Max', 'Bella', 'Mochi', 'Bori', 'Choco', 'Toto', 'Sunny', 'Kongi', 'Dubu', 'Hodu', 'Bingo', 'Ruby'];
const MOVES = ['Zoomies', 'Big Bark', 'Tail Spin', 'Happy Pounce', 'Paw Pat', 'Wiggle Wobble', 'Sneaky Sniff', 'Puppy Eyes'];

function dogSVG(id, o = {}) {
  const b = BREEDS[id], L = o.level || 1, W = b.headW || 56, H = b.headH || 52, cx = 100, cy = 108;
  const uid = 'c' + Math.random().toString(36).slice(2, 8), ink = '#2d3436';
  let s = '';
  // ears behind the head
  if (b.ear === 'pointy') {
    const big = b.bigEars ? 1.3 : 1;
    for (const sd of [-1, 1]) {
      const p = [[cx + sd * 14, cy - H + 12], [cx + sd * (W - 2), cy - H * 0.3], [cx + sd * (W * 0.72), cy - H - 36 * big]];
      const c = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
      const inner = p.map(([x, y]) => [c[0] + (x - c[0]) * 0.55, c[1] + (y - c[1]) * 0.55 + 4]);
      s += `<polygon points="${p.map(q => q.join(',')).join(' ')}" fill="${b.earColor}" stroke="rgba(0,0,0,.25)" stroke-width="3" stroke-linejoin="round"/>
            <polygon points="${inner.map(q => q.join(',')).join(' ')}" fill="#f8a5c2"/>`;
    }
  }
  if (b.pom) for (const [dx, dy, r] of [[0, -H - 4, 26], [-20, -H + 4, 20], [20, -H + 4, 20]]) s += `<circle cx="${cx + dx}" cy="${cy + dy}" r="${r}" fill="${b.fur}"/>`;
  // head
  if (b.curly) for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; s += `<circle cx="${cx + W * Math.cos(r)}" cy="${cy + H * Math.sin(r)}" r="14" fill="${b.fur}"/>`; }
  s += `<clipPath id="${uid}"><ellipse cx="${cx}" cy="${cy}" rx="${W}" ry="${H}"/></clipPath>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${W}" ry="${H}" fill="${b.fur}" stroke="${b.curly ? 'none' : 'rgba(0,0,0,.25)'}" stroke-width="3"/>`;
  s += `<g clip-path="url(#${uid})">`;
  if (b.mask) s += `<ellipse cx="${cx}" cy="${cy - H * 0.62}" rx="${W * 1.15}" ry="${H * 0.78}" fill="${b.mask}"/>`;
  if (b.brows) s += `<ellipse cx="${cx - 22}" cy="${cy - 24}" rx="9" ry="5" fill="#fff"/><ellipse cx="${cx + 22}" cy="${cy - 24}" rx="9" ry="5" fill="#fff"/><path d="M${cx - 10} ${cy - H} L${cx} ${cy - 6} L${cx + 10} ${cy - H}Z" fill="#fff"/>`;
  if (b.blaze) s += `<rect x="${cx - 8}" y="${cy - H}" width="16" height="${H}" rx="8" fill="${b.fur2}"/>`;
  if (b.cheeks) s += `<ellipse cx="${cx}" cy="${cy + 30}" rx="${W * 0.82}" ry="${H * 0.55}" fill="${b.fur2}"/>`;
  if (b.spots) for (const [dx, dy, r] of [[-36, -26, 8], [30, -36, 6], [42, 4, 8], [-46, 12, 6], [-8, -44, 5], [16, -18, 4], [-24, 30, 5]]) s += `<circle cx="${cx + dx}" cy="${cy + dy}" r="${r}" fill="${ink}"/>`;
  s += `</g>`;
  // ears in front
  if (b.ear === 'floppy') for (const sd of [-1, 1]) { const x = cx + sd * (W - 4), y = cy - 4;
    s += `<ellipse cx="${x}" cy="${y}" rx="17" ry="38" fill="${b.earColor}" transform="rotate(${-sd * 16} ${x} ${y - 30})"/>`; }
  if (b.ear === 'curly') for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) s += `<circle cx="${cx + sd * (W - 4 + (k % 2) * 6)}" cy="${cy - 14 + k * 15}" r="15" fill="${b.earColor}"/>`;
  if (b.ear === 'rose') for (const sd of [-1, 1]) s += `<path d="M${cx + sd * W * 0.42} ${cy - H + 6} L${cx + sd * (W + 8)} ${cy - H + 2} L${cx + sd * (W * 0.82)} ${cy - H + 30}Z" fill="${b.earColor}" stroke-linejoin="round" stroke="${b.earColor}" stroke-width="6"/>`;
  // muzzle
  s += `<ellipse cx="${cx}" cy="${cy + 24}" rx="${b.jowls ? 42 : 30}" ry="${b.jowls ? 24 : 21}" fill="${b.fur2}" stroke="rgba(0,0,0,.08)" stroke-width="2"/>`;
  if (b.jowls) s += `<ellipse cx="${cx - 20}" cy="${cy + 34}" rx="22" ry="15" fill="${b.fur2}" stroke="rgba(0,0,0,.12)" stroke-width="2"/><ellipse cx="${cx + 20}" cy="${cy + 34}" rx="22" ry="15" fill="${b.fur2}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`;
  // eyes
  for (const sd of [-1, 1]) { const x = cx + sd * 22, y = cy - 8;
    if (o.sleep) s += `<path d="M${x - 9} ${y} Q${x} ${y + 8} ${x + 9} ${y}" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    else s += `<circle cx="${x}" cy="${y}" r="10" fill="#fff"/><circle cx="${x}" cy="${y + 1}" r="7" fill="${b.eye || ink}"/>${b.eye ? `<circle cx="${x}" cy="${y + 1}" r="3.5" fill="${ink}"/>` : ''}<circle cx="${x + 2.5}" cy="${y - 2}" r="2.5" fill="#fff"/>`; }
  // nose + mouth
  s += `<ellipse cx="${cx}" cy="${cy + 14}" rx="13" ry="9" fill="${ink}"/><ellipse cx="${cx - 4}" cy="${cy + 11}" rx="4" ry="2" fill="#fff" opacity=".6"/>`;
  if (o.happy && !o.sleep) s += `<path d="M${cx - 7} ${cy + 31} Q${cx} ${cy + 52} ${cx + 7} ${cy + 31}Z" fill="#ff7675" stroke="#d63031" stroke-width="1.5"/>`;
  s += `<path d="M${cx} ${cy + 23} L${cx} ${cy + 29} M${cx - 13} ${cy + 28} Q${cx - 6} ${cy + 36} ${cx} ${cy + 29} Q${cx + 6} ${cy + 36} ${cx + 13} ${cy + 28}" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${cx - 40}" cy="${cy + 16}" rx="9" ry="5" fill="#ff7675" opacity=".35"/><ellipse cx="${cx + 40}" cy="${cy + 16}" rx="9" ry="5" fill="#ff7675" opacity=".35"/>`;
  // level-up gear
  const by = cy + H;
  if (L >= 6) s += `<path d="M${cx - 44} ${by - 10} L${cx + 44} ${by - 10} L${cx} ${by + 26}Z" fill="#0984e3" stroke="#065a9e" stroke-width="2" stroke-linejoin="round"/><circle cx="${cx - 14}" cy="${by - 2}" r="3" fill="#fff"/><circle cx="${cx + 12}" cy="${by}" r="3" fill="#fff"/><circle cx="${cx}" cy="${by + 12}" r="3" fill="#fff"/>`;
  else if (L >= 3) s += `<rect x="${cx - 42}" y="${by - 10}" width="84" height="13" rx="6" fill="#e17055"/><circle cx="${cx}" cy="${by + 10}" r="9" fill="#fdcb6e" stroke="#e1a32b" stroke-width="2"/>`;
  if (L >= 10) { const ty = cy - H - (b.pom ? 26 : 6); s += `<path d="M${cx - 26} ${ty} L${cx - 30} ${ty - 26} L${cx - 13} ${ty - 12} L${cx} ${ty - 32} L${cx + 13} ${ty - 12} L${cx + 30} ${ty - 26} L${cx + 26} ${ty}Z" fill="#fdcb6e" stroke="#e1a32b" stroke-width="3" stroke-linejoin="round"/><circle cx="${cx}" cy="${ty - 8}" r="4" fill="#e84393"/>`; }
  if (L >= 15) s += `<text x="22" y="40" font-size="26">✨</text><text x="160" y="60" font-size="22">✨</text><text x="166" y="180" font-size="20">⭐</text>`;
  if (o.sleep) s += `<text x="150" y="44" font-size="26" font-weight="700" fill="#6c5ce7" font-family="sans-serif">z z</text>`;
  return `<svg viewBox="0 0 200 200" class="dog">${s}</svg>`;
}

// ================= FOOD, LEVELS, STATS =================
const FOODS = {
  bone:   { e: '🦴', name: 'Bone', xp: 10, txt: '+10 XP' },
  meat:   { e: '🍖', name: 'Meat', xp: 8, stat: 'power', amt: 0.3, txt: '+8 XP, more 💪' },
  fish:   { e: '🐟', name: 'Fish', xp: 8, stat: 'speed', amt: 0.3, txt: '+8 XP, more 💨' },
  carrot: { e: '🥕', name: 'Carrot', xp: 8, stat: 'energy', amt: 1, txt: '+8 XP, more ⚡' },
  super:  { e: '🌟', name: 'Super Treat', xp: 40, txt: '+40 XP!' },
};
function rollFood() { const r = Math.random(); return r < 0.4 ? 'bone' : r < 0.6 ? 'meat' : r < 0.8 ? 'fish' : 'carrot'; }
const MAX_LEVEL = 30;
const xpNeed = L => 30 + 20 * L;
function dogStats(d) {
  const b = BREEDS[d.breed], bo = d.bonus || { energy: 0, power: 0, speed: 0 }, n = d.level - 1;
  return { energy: Math.round(b.base[0] + b.grow[0] * n + bo.energy), power: b.base[1] + b.grow[1] * n + bo.power, speed: b.base[2] + b.grow[2] * n + bo.speed };
}
function addXP(d, n) {
  const from = d.level; d.xp += n;
  while (d.level < MAX_LEVEL && d.xp >= xpNeed(d.level)) { d.xp -= xpNeed(d.level); d.level++; }
  if (d.level >= MAX_LEVEL) d.xp = Math.min(d.xp, xpNeed(d.level));
  return { from, to: d.level };
}
const GEAR = [[2, '⚔️ The Dog Park is open! You can battle now.'], [3, '🔴 A shiny new collar!'], [6, '🔵 A cool bandana!'], [10, '👑 A royal crown!'], [15, '✨ Super sparkles!']];

// ================= DOG PARK RIVALS =================
const RIVALS = [
  { name: 'Peanut', breed: 'beagle', level: 1 }, { name: 'Biscuit', breed: 'corgi', level: 2 }, { name: 'Coco', breed: 'poodle', level: 3 },
  { name: 'Rocky', breed: 'bulldog', level: 4 }, { name: 'Luna', breed: 'husky', level: 5 }, { name: 'Sunny', breed: 'golden', level: 7 },
  { name: 'Dot', breed: 'dalmatian', level: 9 }, { name: 'Kuma', breed: 'shiba', level: 11 }, { name: 'Duke', breed: 'shepherd', level: 13 },
  { name: 'Cloud', breed: 'maltipoo', level: 15 }, { name: 'Champ', breed: 'bulldog', level: 18, boss: true }];
function rivalStats(r) {
  const b = BREEDS[r.breed], n = r.level - 1, k = r.boss ? 1.15 : 1;
  return { name: r.name, breed: r.breed, level: r.level, max: Math.round((b.base[0] + b.grow[0] * n + n * 1.5) * k),
    power: (b.base[1] + b.grow[1] * n + n * 0.3) * k, speed: b.base[2] + b.grow[2] * n + n * 0.3 };
}
const dodgeChance = (mine, theirs) => Math.min(0.35, Math.max(0.05, 0.1 + (mine - theirs) * 0.03));
