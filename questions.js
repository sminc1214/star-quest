// ================= helpers =================
const $ = s => document.querySelector(s);
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const strip = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const BOX = '<span class="box">?</span>';

// ================= MATH =================
function genAdd20(L) {
  const max = L === 1 ? 10 : 20;
  if (Math.random() < 0.5) { const a = rand(0, max), b = rand(0, max - a);
    return { type: 'num', text: 'Solve:', visual: `<div class="eq">${a} + ${b} = ${BOX}</div>`, say: `What is ${a} plus ${b}?`, answer: a + b, hint: 'Start with the bigger number and count up.' }; }
  const a = rand(1, max), b = rand(0, a);
  return { type: 'num', text: 'Solve:', visual: `<div class="eq">${a} − ${b} = ${BOX}</div>`, say: `What is ${a} minus ${b}?`, answer: a - b, hint: `Start at ${a} and count back ${b}.` };
}
function genAdd100(L) {
  let a, b;
  if (Math.random() < 0.5) {
    if (L === 1) { a = rand(10, 89); b = rand(1, Math.floor((99 - a) / 10)) * 10; }
    else if (L === 2) { const at = rand(1, 7), ao = rand(0, 8), bt = rand(1, 8 - at), bo = rand(0, 9 - ao); a = at * 10 + ao; b = bt * 10 + bo; }
    else { a = rand(10, 80); b = rand(5, 99 - a); }
    return { type: 'num', text: 'Solve:', visual: `<div class="eq">${a} + ${b} = ${BOX}</div>`, say: `What is ${a} plus ${b}?`, answer: a + b, hint: 'Add the tens, then add the ones.' };
  }
  if (L === 1) { a = rand(20, 99); b = rand(1, Math.floor(a / 10)) * 10; }
  else if (L === 2) { const at = rand(2, 9), ao = rand(0, 9), bt = rand(1, at - 1), bo = rand(0, ao); a = at * 10 + ao; b = bt * 10 + bo; }
  else { a = rand(30, 99); b = rand(5, a - 5); }
  return { type: 'num', text: 'Solve:', visual: `<div class="eq">${a} − ${b} = ${BOX}</div>`, say: `What is ${a} minus ${b}?`, answer: a - b, hint: 'Take away the tens, then take away the ones.' };
}
function blocks(t, o) { return `<div class="blocks">${'<div class="ten"></div>'.repeat(t)}<div class="ones">${'<div class="one"></div>'.repeat(o)}</div></div>`; }
function genPlace(L) {
  if (L < 3) {
    const t = rand(1, 9), o = rand(0, 9), n = t * 10 + o, k = rand(0, 2), ex = `${n} has ${t} tens and ${o} ones.`;
    if (k === 0) return { type: 'num', text: `How many <b>tens</b> are in ${n}?`, visual: `<div class="eq">${n}</div>`, answer: t, explain: ex };
    if (k === 1) return { type: 'num', text: 'What number do the blocks show? (Each tall bar is 10.)', say: 'What number do the blocks show? Each tall bar is ten.', visual: blocks(t, o), answer: n, explain: ex };
    return { type: 'num', text: `What number has <b>${t} tens</b> and <b>${o} ones</b>?`, answer: n, explain: ex };
  }
  const h = rand(1, 9), t = rand(0, 9), o = rand(0, 9), n = h * 100 + t * 10 + o, k = rand(0, 2), ex = `${n} = ${h} hundreds, ${t} tens, ${o} ones.`;
  if (k === 0) return { type: 'num', text: `How many <b>hundreds</b> are in ${n}?`, visual: `<div class="eq">${n}</div>`, answer: h, explain: ex };
  if (k === 1) return { type: 'num', text: 'What digit is in the <b>tens</b> place?', visual: `<div class="eq">${n}</div>`, answer: t, explain: ex };
  return { type: 'num', text: `What number has ${h} hundreds, ${t} tens, and ${o} ones?`, answer: n, explain: ex };
}
function genCompare(L) {
  const [lo, hi] = [[0, 20], [0, 100], [100, 999]][L - 1];
  const a = rand(lo, hi), b = Math.random() < 0.2 ? a : rand(lo, hi);
  const ans = a > b ? '>' : a < b ? '<' : '=';
  const word = { '>': 'greater than', '<': 'less than', '=': 'equal to' };
  return { type: 'mc', cols: 'three', text: 'Which sign makes this true?', say: `${a}, and ${b}. Is ${a} greater than, less than, or equal to ${b}?`,
    visual: `<div class="eq">${a} ${BOX} ${b}</div>`, choices: ['>', '<', '='],
    labels: ['<span class="sym">&gt;</span><small>greater than</small>', '<span class="sym">&lt;</span><small>less than</small>', '<span class="sym">=</span><small>equal to</small>'],
    answer: ans, sayAnswer: `${a} is ${word[ans]} ${b}`, hint: 'The open mouth eats the bigger number!' };
}
function genMissing(L) {
  const max = [10, 20, 50][L - 1], k = rand(0, 2);
  if (k === 0) { const a = rand(0, max), x = rand(0, max - a); return { type: 'num', text: 'What number goes in the box?', visual: `<div class="eq">${a} + ${BOX} = ${a + x}</div>`, say: `What number goes in the box? ${a} plus what equals ${a + x}?`, answer: x, hint: `Count up from ${a} to ${a + x}.` }; }
  if (k === 1) { const x = rand(0, max), b = rand(0, max - x); return { type: 'num', text: 'What number goes in the box?', visual: `<div class="eq">${BOX} + ${b} = ${x + b}</div>`, say: `What number goes in the box? What plus ${b} equals ${x + b}?`, answer: x, hint: `Try ${x + b} minus ${b}.` }; }
  const a = rand(1, max), x = rand(0, a);
  return { type: 'num', text: 'What number goes in the box?', visual: `<div class="eq">${a} − ${BOX} = ${a - x}</div>`, say: `What number goes in the box? ${a} minus what equals ${a - x}?`, answer: x, hint: `Count up from ${a - x} to ${a}.` };
}
const NAMES = ['Mia', 'Leo', 'Sam', 'Ava', 'Ben', 'Zoe', 'Max', 'Lily', 'Noah', 'Emma', 'Dohyun', 'Hena'];
const THINGS = [['apples', '🍎'], ['stickers', '⭐'], ['cookies', '🍪'], ['balls', '⚽'], ['fish', '🐟'], ['books', '📚'], ['toy cars', '🚗'], ['flowers', '🌸'], ['shells', '🐚'], ['crayons', '🖍️'], ['dog bones', '🦴']];
const one = (n, t) => n === 1 && t !== 'fish' ? t.slice(0, -1) : t;
function genWord(L) {
  const max = [10, 20, 50][L - 1], n = pick(NAMES); let n2 = pick(NAMES); while (n2 === n) n2 = pick(NAMES);
  const [t, e] = pick(THINGS), k = rand(0, 3); let a, b, text, ans, vis = '';
  if (k === 0) { a = rand(1, max - 1); b = rand(1, max - a); ans = a + b; text = `${n} has ${a} ${one(a, t)}. Then ${n} gets ${b} more. How many ${t} does ${n} have now?`; if (L === 1) vis = `${e.repeat(a)} ➕ ${e.repeat(b)}`; }
  else if (k === 1) { a = rand(3, max); b = rand(1, a - 1); ans = a - b; text = `There are ${a} ${one(a, t)} on the table. ${n} takes ${b} of them. How many ${t} are left?`; if (L === 1) vis = e.repeat(a); }
  else if (k === 2) { a = rand(3, max); b = rand(1, a - 1); ans = a - b; text = `${n} has ${a} ${one(a, t)}. ${n2} has ${b} ${one(b, t)}. How many more ${t} does ${n} have than ${n2}?`; }
  else { a = rand(1, max - 1); b = rand(1, max - a); ans = a + b; text = `${n} has ${a} ${one(a, t)} and ${n2} has ${b} ${one(b, t)}. How many ${t} do they have in all?`; if (L === 1) vis = `${e.repeat(a)} ➕ ${e.repeat(b)}`; }
  return { type: 'num', text, visual: vis ? `<div class="emoji-row">${vis}</div>` : `<div class="bigemoji">${e}</div>`, answer: ans,
    hint: k === 0 || k === 3 ? '"More" and "in all" mean add.' : '"Left" and "how many more" mean subtract.' };
}
function clockSVG(h, m) {
  let marks = '';
  for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; marks += `<text x="${100 + 72 * Math.cos(a)}" y="${100 + 72 * Math.sin(a) + 7}" text-anchor="middle" font-size="20" font-weight="700" font-family="sans-serif">${i}</text>`; }
  for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 88 : 84; marks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 92 * Math.sin(a)}" y2="${100 - 92 * Math.cos(a)}" stroke="#636e72" stroke-width="${i % 5 ? 1 : 3}"/>`; }
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return `<svg viewBox="0 0 200 200" class="clock"><circle cx="100" cy="100" r="95" fill="#fff" stroke="#2d3436" stroke-width="6"/>${marks}
    <line x1="100" y1="100" x2="100" y2="58" stroke="#e17055" stroke-width="9" stroke-linecap="round" transform="rotate(${ha} 100 100)"/>
    <line x1="100" y1="100" x2="100" y2="26" stroke="#0984e3" stroke-width="5" stroke-linecap="round" transform="rotate(${ma} 100 100)"/>
    <circle cx="100" cy="100" r="7" fill="#2d3436"/></svg>`;
}
function genTime(L) {
  const mins = [[0, 30], [0, 15, 30, 45], [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]][L - 1];
  const h = rand(1, 12), m = pick(mins), ans = fmtTime(h, m), s = new Set([ans]);
  s.add(fmtTime(m === 0 ? 12 : m / 5, (h * 5) % 60));
  s.add(fmtTime(h % 12 + 1, m));
  s.add(fmtTime(h, pick(mins.filter(x => x !== m))));
  let g = 0; while (s.size < 4 && g++ < 50) s.add(fmtTime(rand(1, 12), pick([0, 15, 30, 45])));
  return { type: 'mc', text: 'What time does the clock show?', visual: `<div class="visual">${clockSVG(h, m)}</div>`, choices: shuffle([...s].slice(0, 4)), answer: ans,
    hint: 'The short red hand shows the hour. The long blue hand shows the minutes.' };
}
const SHAPES = [{ n: 'triangle', s: 3 }, { n: 'square', s: 4 }, { n: 'rectangle', s: 4 }, { n: 'pentagon', s: 5 }, { n: 'hexagon', s: 6 }, { n: 'octagon', s: 8 }, { n: 'circle', s: 0 }];
function shapeSVG(sh) {
  const st = `fill="${pick(['#fd79a8', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fab1a0'])}" stroke="#2d3436" stroke-width="5"`;
  if (sh.n === 'circle') return `<svg viewBox="0 0 200 200" class="shape"><circle cx="100" cy="100" r="80" ${st}/></svg>`;
  if (sh.n === 'square') return `<svg viewBox="0 0 200 200" class="shape"><rect x="30" y="30" width="140" height="140" ${st}/></svg>`;
  if (sh.n === 'rectangle') return `<svg viewBox="0 0 200 200" class="shape"><rect x="10" y="55" width="180" height="90" ${st}/></svg>`;
  const pts = []; for (let i = 0; i < sh.s; i++) { const a = (-90 + 360 * i / sh.s + (sh.s % 2 ? 0 : 180 / sh.s)) * Math.PI / 180; pts.push(`${100 + 85 * Math.cos(a)},${108 + 85 * Math.sin(a)}`); }
  return `<svg viewBox="0 0 200 200" class="shape"><polygon points="${pts.join(' ')}" ${st}/></svg>`;
}
function genShapes(L) {
  const k = rand(0, L === 1 ? 1 : 2);
  if (k === 0) { const sh = pick(SHAPES); return { type: 'mc', text: 'What shape is this?', visual: `<div class="visual">${shapeSVG(sh)}</div>`, choices: shuffle([sh.n, ...shuffle(SHAPES.filter(x => x.n !== sh.n)).slice(0, 3).map(x => x.n)]), answer: sh.n }; }
  const sh = pick(SHAPES.filter(x => x.s)), word = k === 1 ? 'sides' : 'corners';
  const opts = shuffle([sh.s, ...shuffle([3, 4, 5, 6, 8].filter(x => x !== sh.s)).slice(0, 3)]);
  return { type: 'mc', text: `How many <b>${word}</b> does this shape have?`, visual: `<div class="visual">${shapeSVG(sh)}</div>`, choices: opts.map(String), answer: String(sh.s),
    hint: `Touch each ${word === 'sides' ? 'side' : 'corner'} and count.`, explain: `A ${sh.n} has ${sh.s} sides and ${sh.s} corners.` };
}
function genPattern(L) {
  const step = pick([[1, 2, 5, 10], [2, 3, 5, 10], [3, 4, 5, 10, 100]][L - 1]);
  const start = step === 100 ? rand(1, 5) * 100 : L === 1 ? rand(0, 10) * step : rand(0, 30);
  let seq = [0, 1, 2, 3, 4].map(i => start + i * step);
  if (L === 3 && Math.random() < 0.4) seq.reverse();
  const miss = L === 1 ? 4 : rand(1, 4), ans = seq[miss];
  const show = seq.map((v, i) => i === miss ? BOX : v).join(', ');
  return { type: 'num', text: 'What number is missing?', say: 'What number is missing? ' + seq.map((v, i) => i === miss ? 'blank' : v).join(', '),
    visual: `<div class="eq" style="font-size:48px">${show}</div>`, answer: ans, hint: 'How much does it change each time?', explain: `It counts by ${step}s.` };
}

// ---- money ----
const COINS = { q: { v: 25, name: 'quarter', r: 30, c: '#dfe6e9', s: '#7f8c8d' }, d: { v: 10, name: 'dime', r: 21, c: '#e4e9ec', s: '#7f8c8d' },
  n: { v: 5, name: 'nickel', r: 26, c: '#cfd6da', s: '#7f8c8d' }, p: { v: 1, name: 'penny', r: 23, c: '#e0a96d', s: '#a0522d' } };
function coinSVG(k, L) {
  const c = COINS[k], d = c.r * 2 + 6, m = d / 2;
  return `<svg width="${d * 1.3}" height="${d * 1.3}" viewBox="0 0 ${d} ${d}"><circle cx="${m}" cy="${m}" r="${c.r}" fill="${c.c}" stroke="${c.s}" stroke-width="3"/>
    <circle cx="${m}" cy="${m}" r="${c.r - 5}" fill="none" stroke="${c.s}" stroke-width="1" stroke-dasharray="2 2"/>
    <text x="${m}" y="${m + (L === 1 ? 2 : 4)}" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="${L === 1 ? 12 : 9}" fill="#2d3436">${L === 1 ? c.v + '¢' : c.name.toUpperCase()}</text>
    ${L === 1 ? `<text x="${m}" y="${m + 13}" text-anchor="middle" font-family="sans-serif" font-size="7" fill="#2d3436">${c.name}</text>` : ''}</svg>`;
}
function genMoney(L) {
  const allowed = L === 1 ? pick([['d', 'p'], ['n', 'p'], ['d', 'n']]) : ['q', 'd', 'n', 'p'];
  const cap = L === 1 ? 50 : 100;
  if (L === 3 && Math.random() < 0.4) {
    const item = pick([['pencil', '✏️'], ['sticker', '⭐'], ['apple', '🍎'], ['toy car', '🚗'], ['bouncy ball', '🏀'], ['dog treat', '🦴']]);
    const have = rand(4, 10) * 10, cost = rand(1, have / 5 - 1) * 5;
    return { type: 'num', text: `You have ${have}¢. You buy a ${item[0]} for ${cost}¢. How much money do you have left?`, visual: `<div class="bigemoji">${item[1]}</div>`,
      answer: have - cost, hint: 'Take away the cost from what you have.', unit: '¢' };
  }
  const coins = []; let total = 0; const count = rand(2, L === 1 ? 6 : 7);
  for (let i = 0; i < 30 && coins.length < count; i++) { const k = pick(allowed); if (total + COINS[k].v <= cap) { coins.push(k); total += COINS[k].v; } }
  coins.sort((a, b) => COINS[b].v - COINS[a].v);
  return { type: 'num', text: 'How much money is this? (in cents ¢)', say: 'How much money is this, in cents?', unit: '¢',
    visual: `<div class="coins">${coins.map(k => coinSVG(k, L)).join('')}</div>`, answer: total,
    hint: 'Quarter = 25¢, dime = 10¢, nickel = 5¢, penny = 1¢. Count the biggest coins first.',
    explain: coins.map(k => COINS[k].v + '¢').join(' + ') + ` = ${total}¢` };
}

// ---- measurement ----
function rulerSVG(bars, unitLabel, maxU = 12) {
  const u = 36, x0 = 22, W = x0 * 2 + maxU * u; let s = '', y = 8;
  bars.forEach(b => {
    const x1 = x0 + b.start * u, x2 = x0 + (b.start + b.len) * u;
    s += `<rect x="${x1}" y="${y}" width="${x2 - x1 - 16}" height="28" rx="5" fill="${b.color}" stroke="#2d3436" stroke-width="2"/>
      <polygon points="${x2 - 16},${y} ${x2},${y + 14} ${x2 - 16},${y + 28}" fill="#ffeaa7" stroke="#2d3436" stroke-width="2"/>`;
    y += 40;
  });
  s += `<rect x="${x0 - 14}" y="${y}" width="${maxU * u + 28}" height="54" rx="4" fill="#ffeaa7" stroke="#b38a2e" stroke-width="2"/>`;
  for (let i = 0; i <= maxU * 2; i++) { const x = x0 + i * u / 2, major = i % 2 === 0;
    s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + (major ? 22 : 12)}" stroke="#2d3436" stroke-width="2"/>`;
    if (major) s += `<text x="${x}" y="${y + 42}" text-anchor="middle" font-size="16" font-family="sans-serif" font-weight="700">${i / 2}</text>`; }
  s += `<text x="${x0 + maxU * u - 4}" y="${y + 52}" text-anchor="end" font-size="10" font-family="sans-serif">${unitLabel}</text>`;
  return `<svg viewBox="0 0 ${W} ${y + 60}" style="width:100%;max-width:560px">${s}</svg>`;
}
const ESTIMATE = [['A crayon', 4, 'inches', 'long'], ['A pencil', 7, 'inches', 'long'], ['A spoon', 6, 'inches', 'long'], ['A door', 7, 'feet', 'tall'], ['A bed', 6, 'feet', 'long'],
  ['A school bus', 40, 'feet', 'long'], ['A football field', 100, 'yards', 'long'], ['The road to the next town', 10, 'miles', 'long'], ['A grown-up', 5, 'feet', 'tall']];
function genMeasure(L) {
  const unit = L === 1 ? 'inches' : pick(['inches', 'centimeters']), ul = unit === 'inches' ? 'inches' : 'cm';
  const k = pick([[0, 0, 1], [0, 1, 2], [0, 0, 2, 3]][L - 1]);
  if (k === 0) {
    const start = L === 3 ? rand(1, 4) : 0, len = rand(2, L === 1 ? 7 : 12 - start);
    return { type: 'num', text: `How many <b>${unit}</b> long is the crayon?`, visual: `<div class="visual">${rulerSVG([{ start, len, color: pick(['#e17055', '#0984e3', '#00b894', '#6c5ce7']) }], ul)}</div>`,
      answer: len, hint: start ? 'The crayon does not start at 0! Count the spaces from where it starts to where it ends.' : 'Look at the number where the crayon ends.', explain: start ? `It goes from ${start} to ${start + len}. ${start + len} − ${start} = ${len}.` : '' };
  }
  if (k === 2) {
    const [thing, n, u, adj] = pick(ESTIMATE);
    return { type: 'mc', text: `${thing} is about ${n} ____ ${adj}.`, say: `${thing} is about ${n}, blank, ${adj}. Which word fits?`, choices: ['inches', 'feet', 'yards', 'miles'], answer: u,
      hint: 'Inches are small, feet are bigger, yards are bigger still, and miles are very, very long.' };
  }
  let a = rand(2, 11), b = rand(2, 11); while (b === a) b = rand(2, 11);
  if (k === 3) { if (a < b) [a, b] = [b, a];
    return { type: 'num', text: `How much longer is the <b style="color:#e17055">red</b> crayon than the <b style="color:#0984e3">blue</b> crayon? (in ${unit})`, visual: `<div class="visual">${rulerSVG([{ start: 0, len: a, color: '#e17055' }, { start: 0, len: b, color: '#0984e3' }], ul)}</div>`,
      answer: a - b, hint: 'Find how long each one is. Then subtract.', explain: `${a} − ${b} = ${a - b}` }; }
  const longer = Math.random() < 0.5;
  return { type: 'mc', text: `Which crayon is <b>${longer ? 'longer' : 'shorter'}</b>?`, visual: `<div class="visual">${rulerSVG([{ start: 0, len: a, color: '#e17055' }, { start: 0, len: b, color: '#0984e3' }], ul)}</div>`,
    choices: ['red', 'blue'], labels: ['🟥 Red', '🟦 Blue'], answer: (a > b) === longer ? 'red' : 'blue' };
}

// ---- graphs ----
const GSETS = [
  { title: 'Favorite Fruit', noun: 'fruit', verb: 'like', items: [['🍎', 'apples'], ['🍌', 'bananas'], ['🍇', 'grapes'], ['🍓', 'strawberries']] },
  { title: 'Our Pets', noun: 'pet', verb: 'have', items: [['🐶', 'dogs'], ['🐱', 'cats'], ['🐟', 'fish'], ['🐰', 'bunnies']] },
  { title: 'Favorite Sport', noun: 'sport', verb: 'like', items: [['⚽', 'soccer'], ['🏀', 'basketball'], ['⚾', 'baseball'], ['🏊', 'swimming']] },
  { title: 'Favorite Snack', noun: 'snack', verb: 'like', items: [['🍕', 'pizza'], ['🍪', 'cookies'], ['🍿', 'popcorn'], ['🍦', 'ice cream']] }];
const BARCOL = ['#e17055', '#fdcb6e', '#6c5ce7', '#00b894'];
function barSVG(items, counts, title) {
  const M = 10, step = 20, x0 = 40, y0 = 220, bw = 56, gap = 28, W = x0 + items.length * (bw + gap) + gap; let s = '';
  for (let v = 0; v <= M; v++) { const y = y0 - v * step; s += `<line x1="${x0}" y1="${y}" x2="${W}" y2="${y}" stroke="#dfe6e9"/><text x="${x0 - 8}" y="${y + 5}" text-anchor="end" font-size="13" font-family="sans-serif">${v}</text>`; }
  items.forEach(([e, n], i) => { const x = x0 + gap + i * (bw + gap), h = counts[i] * step;
    s += `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${h}" fill="${BARCOL[i]}" stroke="#2d3436" stroke-width="2"/><text x="${x + bw / 2}" y="${y0 + 26}" text-anchor="middle" font-size="22">${e}</text><text x="${x + bw / 2}" y="${y0 + 44}" text-anchor="middle" font-size="12" font-family="sans-serif">${n}</text>`; });
  return `<div class="gtitle">${title}</div><svg viewBox="0 0 ${W + 10} 272" style="width:100%;max-width:470px">${s}<line x1="${x0}" y1="${y0}" x2="${W}" y2="${y0}" stroke="#2d3436" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - M * step}" stroke="#2d3436" stroke-width="2"/></svg>`;
}
function picGraph(items, counts, title) {
  return `<div class="pgraph"><div class="gtitle">${title}</div>${items.map(([e, n], i) => `<div class="prow"><span class="plabel">${n}</span><span class="pics">${e.repeat(counts[i])}</span></div>`).join('')}<div class="gkey">Each picture = 1 kid</div></div>`;
}
function genGraph(L) {
  const set = pick(GSETS), items = shuffle(set.items).slice(0, L === 1 ? 3 : 4);
  const counts = shuffle(Array.from({ length: L === 1 ? 5 : 9 }, (_, i) => i + 1)).slice(0, items.length);
  const visual = `<div class="visual">${L === 1 ? picGraph(items, counts, set.title) : barSVG(items, counts, set.title)}</div>`;
  const k = pick([['count', 'most', 'least'], ['count', 'most', 'more', 'more'], ['more', 'total', 'least', 'more']][L - 1]);
  const names = items.map(i => i[1]), labels = items.map(([e, n]) => `${e} ${n}`), base = { visual, hint: 'Look carefully at the graph.' };
  if (k === 'count') { const i = rand(0, items.length - 1); return { ...base, type: 'num', text: `How many kids ${set.verb} <b>${names[i]}</b>?`, answer: counts[i] }; }
  if (k === 'most' || k === 'least') { const v = k === 'most' ? Math.max(...counts) : Math.min(...counts);
    return { ...base, type: 'mc', text: `Which ${set.noun} do the <b>${k === 'most' ? 'most' : 'fewest'}</b> kids ${set.verb}?`, choices: names, labels, answer: names[counts.indexOf(v)] }; }
  if (k === 'total') return { ...base, type: 'num', text: 'How many kids are in the graph <b>in all</b>?', answer: counts.reduce((a, b) => a + b, 0), hint: 'Add up all the groups.' };
  let [i, j] = shuffle([...items.keys()]).slice(0, 2); if (counts[i] < counts[j]) [i, j] = [j, i];
  return { ...base, type: 'num', text: `How many <b>more</b> kids ${set.verb} ${names[i]} than ${names[j]}?`, answer: counts[i] - counts[j], hint: 'Find both numbers, then subtract.', explain: `${counts[i]} − ${counts[j]} = ${counts[i] - counts[j]}` };
}

// ---- fractions ----
const UNEQ = { 2: [0.3, 0.7], 3: [0.2, 0.3, 0.5], 4: [0.15, 0.2, 0.3, 0.35] };
function fracSVG(n, k, equal = true, shape = 'rect') {
  const col = '#74b9ff', st = 'stroke="#2d3436" stroke-width="4"';
  if (shape === 'circle') { let s = '';
    for (let i = 0; i < n; i++) { const a0 = i / n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / n * 2 * Math.PI - Math.PI / 2;
      s += `<path d="M100 100 L${100 + 80 * Math.cos(a0)} ${100 + 80 * Math.sin(a0)} A80 80 0 0 1 ${100 + 80 * Math.cos(a1)} ${100 + 80 * Math.sin(a1)} Z" fill="${i < k ? col : '#fff'}" ${st}/>`; }
    return `<svg viewBox="0 0 200 200" class="shape">${s}</svg>`; }
  const ws = equal ? Array(n).fill(1 / n) : shuffle(UNEQ[n]); let x = 10, s = '';
  ws.forEach((w, i) => { s += `<rect x="${x}" y="10" width="${w * 260}" height="140" fill="${i < k ? col : '#fff'}" ${st}/>`; x += w * 260; });
  return `<svg viewBox="0 0 280 160" style="width:280px">${s}</svg>`;
}
const NUMW = ['zero', 'one', 'two', 'three', 'four'], PART1 = { 2: 'half', 3: 'third', 4: 'fourth' }, PARTS = { 2: 'halves', 3: 'thirds', 4: 'fourths' };
const fracName = (k, n) => `${NUMW[k]} ${k === 1 ? PART1[n] : PARTS[n]}`;
function genFrac(L) {
  const n = rand(2, 4), shape = Math.random() < 0.5 ? 'circle' : 'rect';
  if (L === 1) {
    if (Math.random() < 0.5) { const eq = Math.random() < 0.5;
      return { type: 'mc', text: 'Is this shape cut into <b>equal</b> parts?', visual: `<div class="visual">${fracSVG(n, 0, eq, 'rect')}</div>`, choices: ['yes', 'no'], labels: ['✅ Yes, equal', '❌ No, not equal'],
        answer: eq ? 'yes' : 'no', hint: 'Equal parts are all the same size.' }; }
    return { type: 'mc', cols: 'three', text: 'How many <b>equal parts</b> is this shape cut into?', visual: `<div class="visual">${fracSVG(n, 0, true, shape)}</div>`, choices: ['2', '3', '4'], answer: String(n) };
  }
  if (L === 2) return { type: 'mc', cols: 'three', text: 'What part of the shape is shaded <b>blue</b>?', visual: `<div class="visual">${fracSVG(n, 1, true, shape)}</div>`,
    choices: ['one half', 'one third', 'one fourth'], answer: fracName(1, n), hint: '2 equal parts = halves, 3 = thirds, 4 = fourths.' };
  const k = rand(1, n), ans = fracName(k, n), s = new Set([ans]);
  let g = 0; while (s.size < 4 && g++ < 50) { const n2 = rand(2, 4); s.add(fracName(rand(1, n2), n2)); }
  return { type: 'mc', text: 'How much of the shape is shaded <b>blue</b>?', visual: `<div class="visual">${fracSVG(n, k, true, shape)}</div>`, choices: shuffle([...s]), answer: ans,
    hint: 'Count all the equal parts. Then count the blue parts.', explain: `${k} of ${n} equal parts are blue: ${ans}.` };
}

// ================= READING =================
const PASSAGES = [
  { kind: 'story', L: 1, title: 'The Red Kite', text: 'Ben and Dohyun have a red kite. They take it to the park. The wind is strong. The kite goes up, up, up! Ben and Dohyun smile and cheer.',
    qs: [['What color is the kite?', 'red', 'blue', 'green', 'yellow'], ['Where do Ben and Dohyun go?', 'to the park', 'to school', 'to the store', 'to the beach'],
      ['How do Ben and Dohyun feel?', 'happy', 'sad', 'angry', 'sleepy'], ['Why does the kite go up?', 'The wind is strong.', 'It is raining.', 'The kite is red.', 'It is night.']] },
  { kind: 'story', L: 1, title: 'Spot Wants to Play', text: "Spot is a little dog. Spot has a blue ball. Spot drops the ball at Hena's feet. Hena throws the ball far. Spot runs fast to get it!",
    qs: [['What does Spot have?', 'a blue ball', 'a red bone', 'a big hat', 'a stick'], ['Who throws the ball?', 'Hena', 'Spot', 'Ben', 'a cat'],
      ['What does Spot do after Hena throws the ball?', 'runs to get it', 'goes to sleep', 'eats lunch', 'takes a bath'], ['What kind of animal is Spot?', 'a dog', 'a cat', 'a bird', 'a fish']] },
  { kind: 'story', L: 1, title: 'A Rainy Day', text: 'It is raining. Mia cannot go outside. She makes a fort with pillows and blankets. Then she reads a book in her fort. "This is a fun rainy day!" says Mia.',
    qs: [["Why can't Mia go outside?", 'It is raining.', 'It is night.', 'She is sick.', 'It is too hot.'], ['What does Mia make?', 'a fort', 'a snowman', 'a cake', 'a boat'],
      ['What does Mia do in her fort?', 'reads a book', 'eats soup', 'takes a bath', 'paints a picture'], ['How does Mia feel about the day?', 'She thinks it is fun.', 'She is bored.', 'She is scared.', 'She is mad.']] },
  { kind: 'story', L: 2, title: 'The Lost Mitten', text: 'Leo lost one green mitten on the way home from school. His hand was cold. He walked back the way he came. He looked under the slide and by the big tree. At last, he found the mitten next to the gate. Leo put it on and smiled.',
    qs: [['What did Leo lose?', 'a green mitten', 'a red hat', 'his backpack', 'a blue shoe'], ['Where did Leo find the mitten?', 'next to the gate', 'under the slide', 'by the big tree', 'in his pocket'],
      ["Why was Leo's hand cold?", 'He lost his mitten.', 'He ate ice cream.', 'He touched snow.', 'He washed his hands.'], ['What did Leo do right after he found the mitten?', 'put it on and smiled', 'went back to school', 'lost it again', 'cried']] },
  { kind: 'story', L: 2, title: "Ava's Big Race", text: 'Ava ran in a race at school. At the start, she tripped and fell. Her knee hurt, but she got up and kept running. Ava did not come in first, but she finished the race. Everyone clapped for her. Her teacher said, "You never gave up!"',
    qs: [['What happened at the start of the race?', 'Ava fell down.', 'Ava won.', 'It started to rain.', 'Ava lost her shoe.'], ['Why did everyone clap?', 'Ava finished the race.', 'Ava came in first.', 'Ava sang a song.', 'The race was over early.'],
      ['What is the lesson of this story?', 'Never give up.', 'Always win.', 'Running is boring.', 'Stay home.'], ['How do you think Ava felt at the end?', 'proud', 'bored', 'angry', 'sleepy']] },
  { kind: 'story', L: 2, title: 'The Shared Snack', text: 'Sam had two cookies at lunch. His friend Zoe had no snack. Zoe looked sad. Sam gave one of his cookies to Zoe. Zoe smiled and said, "Thank you!" Sam felt warm and happy inside.',
    qs: [['Why was Zoe sad?', 'She had no snack.', 'She lost her dog.', 'She fell down.', 'It was raining.'], ['What did Sam do?', 'gave Zoe a cookie', 'ate both cookies', 'went home', 'hid his cookies'],
      ['How did Sam feel at the end?', 'happy', 'sad', 'scared', 'mad'], ['What is this story mostly about?', 'sharing with a friend', 'baking cookies', 'a rainy day', 'a lost dog']] },
  { kind: 'story', L: 3, title: 'The Bulldog Who Could Not Jump', text: 'Tank was a strong bulldog, but his legs were short. All the other dogs could jump over the little fence at the park. Tank tried and tried, but he always bumped into it. One day, a ball rolled under the fence. The tall dogs could not reach it. Tank wiggled under the fence on his belly and got the ball! The other dogs barked a happy cheer. Tank learned that being different can be special.',
    qs: [["What was Tank's problem?", 'He could not jump over the fence.', 'He could not bark.', 'He was too tall.', 'He did not like balls.'], ['How did Tank get the ball?', 'He wiggled under the fence.', 'He jumped over the fence.', 'He asked a person.', 'He dug a big hole.'],
      ['In the story, what does "wiggled" mean?', 'moved by twisting side to side', 'jumped up high', 'ran very fast', 'fell asleep'], ['What lesson did Tank learn?', 'Being different can be special.', 'Big dogs always win.', 'Never play at the park.', 'Balls are bad.']] },
  { kind: 'story', L: 3, title: "Hena's Garden", text: 'Hena planted some seeds in a small garden. Every day, Hena gave the seeds water. For a long time, nothing happened. Then one morning, tiny green sprouts poked out of the dirt! A few weeks later, the sprouts had grown into tall, yellow sunflowers. Hena felt very proud.',
    qs: [['What did Hena do every day?', 'gave the seeds water', 'picked flowers', 'dug new holes', 'read a book'], ['What happened FIRST in the story?', 'Hena planted seeds.', 'Sunflowers grew.', 'Sprouts poked out.', 'Hena felt proud.'],
      ['What are "sprouts"?', 'new little plants', 'big rocks', 'small bugs', 'rain drops'], ['Why did Hena feel proud?', 'The seeds grew into sunflowers.', 'Hena won a race.', 'It rained all day.', 'The garden was empty.']] },
  { kind: 'facts', L: 1, title: 'Dogs', text: 'Dogs make great pets. Dogs like to run and play. A dog uses its nose to smell things. A dog wags its tail when it is happy.',
    qs: [['What does a dog use to smell?', 'its nose', 'its tail', 'its ears', 'its paws'], ['What does a dog do when it is happy?', 'wags its tail', 'goes to sleep', 'hides', 'eats grass'], ['What is this mostly about?', 'dogs', 'cats', 'fish', 'birds']] },
  { kind: 'facts', L: 1, title: 'Bees', text: 'Bees are small insects. Bees fly from flower to flower. They drink a sweet juice from flowers called nectar. Bees use nectar to make honey.',
    qs: [['What do bees make?', 'honey', 'milk', 'bread', 'juice boxes'], ['Where do bees fly?', 'from flower to flower', 'to the moon', 'under the sea', 'into caves'],
      ['What is nectar?', 'a sweet juice in flowers', 'a kind of bug', "a bee's house", 'a honey jar'], ['What is this mostly about?', 'bees', 'flowers', 'birds', 'ants']] },
  { kind: 'facts', L: 1, title: 'From Egg to Frog', text: 'A frog starts as a tiny egg in the water. The egg hatches into a tadpole. A tadpole has a tail and swims. Then it grows legs. At last, it becomes a frog that can hop!',
    qs: [['What does a frog start as?', 'an egg', 'a fish', 'a bird', 'a bug'], ['What comes after the egg?', 'a tadpole', 'a frog', 'a rock', 'a flower'], ['What can a frog do at the end?', 'hop', 'fly', 'bark', 'read']] },
  { kind: 'facts', L: 2, title: 'The Moon', text: 'The moon moves around Earth. The moon does not make its own light. It shines because light from the sun bounces off it. The moon can look like a full circle or a thin smile. People first walked on the moon in 1969.',
    qs: [['Why does the moon shine?', 'Light from the sun bounces off it.', 'It makes its own light.', 'It has lamps on it.', 'It is on fire.'], ['What does the moon move around?', 'Earth', 'Mars', 'a star', 'a cloud'],
      ['When did people first walk on the moon?', '1969', '1492', '2020', '1800'], ['What is this mostly about?', 'facts about the moon', 'how to build a rocket', 'the ocean', 'a story about a cat']] },
  { kind: 'facts', L: 2, title: 'Dalmatians', text: 'Dalmatians are dogs with black or brown spots. But Dalmatian puppies are born all white! Their spots start to show when they are about two weeks old. Long ago, Dalmatians ran beside fire wagons to help clear the way.',
    qs: [['What color are Dalmatian puppies when they are born?', 'all white', 'all black', 'brown', 'spotted'], ['When do the spots start to show?', 'at about two weeks old', 'on the first day', 'at one year old', 'never'],
      ['What job did Dalmatians do long ago?', 'ran beside fire wagons', 'delivered mail', 'flew planes', 'drove buses']] },
  { kind: 'facts', L: 2, title: 'Recycling', text: 'Recycling means using old things to make new things. Old paper can be made into new paper. Plastic bottles can be made into toys, bags, and even coats! When we recycle, we make less trash. That helps keep our Earth clean.',
    qs: [['What does recycling mean?', 'using old things to make new things', 'throwing everything away', 'buying new toys', 'hiding trash'], ['What can old plastic bottles be made into?', 'coats', 'apples', 'rocks', 'water'],
      ['Why is recycling good?', 'It makes less trash.', 'It makes more trash.', 'It makes things dirty.', 'It uses more plastic.']] },
  { kind: 'facts', L: 3, title: 'Penguins', text: 'Penguins are birds, but they cannot fly. Instead, they are great swimmers. Their wings work like flippers in the water. Most penguins live in cold places near the South Pole. A thick layer of fat and tight feathers keep them warm.',
    qs: [['How do penguins use their wings?', 'like flippers to swim', 'to fly high', 'to dig holes', 'to climb trees'], ['What keeps penguins warm?', 'fat and tight feathers', 'hot water', 'warm hats', 'sunshine'],
      ['Why did the author write this?', 'to teach facts about penguins', 'to tell a funny story', 'to sell penguins', 'to explain how to bake'], ['Where do most penguins live?', 'in cold places near the South Pole', 'in hot deserts', 'in big cities', 'in tall trees']] },
  { kind: 'facts', L: 3, title: 'German Shepherds at Work', text: "German Shepherds are smart, strong dogs. Many of them have important jobs. Some help police officers find lost people by sniffing. Others guide people who cannot see. A German Shepherd's nose has about 225 million smell sensors. A person's nose has only about 5 million! These dogs need lots of exercise and training to do their jobs well.",
    qs: [['What is one job a German Shepherd can do?', 'help police find lost people', 'fly airplanes', 'teach school', 'cook dinner'], ['What do these dogs need to do their jobs well?', 'exercise and training', 'lots of naps', 'candy', 'a big bed'],
      ['Whose nose has more smell sensors?', "a German Shepherd's", "a person's", 'They are the same.', "a fish's"], ['What is the main idea?', 'German Shepherds are smart dogs that do important jobs.', 'German Shepherds are tiny.', 'Dogs do not like to work.', 'People have the best noses.']] },
];
function genPassage(kind, L) {
  const pool = PASSAGES.filter(p => p.kind === kind && p.L <= L), exact = pool.filter(p => p.L === L);
  const p = (exact.length && Math.random() < 0.6) ? pick(exact) : pick(pool);
  const [q, a, ...d] = pick(p.qs);
  return { type: 'mc', long: true, pre: `<div class="passage"><div class="ptitle">${p.title}</div>${p.text}</div>`, text: q,
    say: `${p.title}. ${p.text} ... ${q}`, sayShort: q, choices: shuffle([a, ...d]), answer: a, hint: 'Look back at the story to find the answer.' };
}
const genStory = L => genPassage('story', L);
const genFacts = L => genPassage('facts', L);
const VOCAB = [
  ['The puppy was so <b>tiny</b> that it fit in my hand.', 'tiny', 'very small', 'very big', 'very loud', 'very fast'],
  ['Dohyun was <b>exhausted</b> after the long hike and fell asleep right away.', 'exhausted', 'very tired', 'very hungry', 'very happy', 'very cold'],
  ['The soup was <b>scorching</b>, so I waited for it to cool.', 'scorching', 'very hot', 'very cold', 'very salty', 'very sweet'],
  ['Ben was <b>furious</b> when the tower got knocked down.', 'furious', 'very angry', 'very sleepy', 'very proud', 'very calm'],
  ['The <b>timid</b> kitten hid under the bed.', 'timid', 'shy and scared', 'brave', 'loud', 'hungry'],
  ['We had a big <b>feast</b> with turkey, corn, and pie.', 'feast', 'a big meal', 'a long nap', 'a game', 'a song'],
  ['The path was <b>narrow</b>, so we walked one at a time.', 'narrow', 'not wide', 'very long', 'very wet', 'very bumpy'],
  ['Hena was <b>delighted</b> to get a new puppy.', 'delighted', 'very happy', 'very sad', 'very scared', 'very tired'],
  ['Please <b>gather</b> your toys and put them in the box.', 'gather', 'pick up and collect', 'break', 'hide', 'throw away'],
  ['The blue whale is <b>enormous</b>. It is the biggest animal on Earth.', 'enormous', 'very big', 'very small', 'very fast', 'very pretty'],
  ['The rabbit <b>dashed</b> into its hole when it saw the fox.', 'dashed', 'ran fast', 'walked slowly', 'jumped up', 'fell down'],
  ['The baby began to <b>sob</b> when the balloon flew away.', 'sob', 'cry hard', 'laugh', 'sing', 'yell'],
  ['After the rain, the grass was <b>damp</b>.', 'damp', 'a little wet', 'on fire', 'very dry', 'very tall'],
  ['The dog was <b>eager</b> to go for a walk and ran to the door.', 'eager', 'excited and ready', 'afraid', 'bored', 'sleepy'],
];
function genVocab() {
  const [s, w, a, ...d] = pick(VOCAB);
  return { type: 'mc', long: true, pre: `<div class="passage">${s}</div>`, text: `What does <b>${w}</b> mean?`, say: `${strip(s)} What does ${w} mean?`, sayShort: `What does ${w} mean?`,
    choices: shuffle([a, ...d]), answer: a, hint: 'Read the whole sentence. The other words give you a clue.' };
}

// ================= WRITING & PHONICS =================
const SPELL = [
  ['cat', 'dog', 'sun', 'red', 'big', 'run', 'hop', 'sit', 'bed', 'cup', 'fish', 'ship', 'frog', 'jump', 'hand', 'milk', 'the', 'and', 'see', 'you'],
  ['play', 'rain', 'tree', 'green', 'boat', 'home', 'bike', 'cake', 'said', 'they', 'what', 'when', 'where', 'there', 'little', 'friend', 'look', 'came', 'make', 'ride'],
  ['because', 'house', 'school', 'water', 'happy', 'mother', 'after', 'again', 'could', 'would', 'people', 'every', 'night', 'light', 'first', 'girl', 'before', 'around', 'always', 'birthday']];
function genSpell(L) {
  const w = pick(SPELL[L - 1]);
  const blanks = w.split('').map((c, i) => (L === 1 && i === 0) ? c : '_').join(' ');
  return { type: 'text', text: 'Listen, then type the word. Tap 🔊 to hear it again.', say: `Spell the word: ${w}. ... ${w}.`, alwaysSay: true,
    visual: `<div class="blank-word" style="font-size:54px">${blanks}</div>`, answer: w, hint: `The word has ${w.length} letters.` };
}
const SIGHT = [['was', 'saw', 'wax', 'has'], ['they', 'then', 'them', 'the'], ['where', 'were', 'when', 'what'], ['said', 'sad', 'sand', 'side'], ['come', 'came', 'cone', 'some'], ['want', 'went', 'what', 'wait'], ['from', 'form', 'for', 'fun'], ['there', 'three', 'their', 'these'], ['every', 'very', 'even', 'ever'], ['could', 'cold', 'cloud', 'would'], ['because', 'became', 'beside', 'begin'], ['of', 'off', 'or', 'on'], ['who', 'how', 'why', 'two'], ['does', 'dose', 'goes', 'done'], ['friend', 'fried', 'find', 'front'], ['again', 'agree', 'about', 'along']];
function genSight() { const g = pick(SIGHT); return { type: 'mc', text: 'Tap the word you hear. 🔊', say: `Find the word: ${g[0]}.`, alwaysSay: true, choices: shuffle(g), answer: g[0] }; }
const RHYME = [['cat', 'hat', 'bat', 'mat', 'sat'], ['man', 'can', 'fan', 'pan', 'van'], ['pig', 'big', 'dig', 'wig'], ['hop', 'top', 'mop', 'stop'], ['bug', 'rug', 'hug', 'mug'], ['cake', 'lake', 'make', 'bake', 'snake'], ['night', 'light', 'right', 'bright'], ['ring', 'sing', 'king', 'wing'], ['bell', 'well', 'shell', 'tell'], ['hot', 'pot', 'dot', 'not'], ['bee', 'tree', 'see', 'three'], ['sun', 'fun', 'run', 'bun'], ['goat', 'boat', 'coat', 'float'], ['dog', 'log', 'frog', 'fog']];
function genRhyme() {
  const fi = rand(0, RHYME.length - 1), [target, ans] = shuffle(RHYME[fi]).slice(0, 2);
  const others = shuffle(RHYME.filter((_, i) => i !== fi)).slice(0, 3).map(f => pick(f));
  return { type: 'mc', text: `Which word rhymes with <b>"${target}"</b>?`, say: `Which word rhymes with ${target}?`, choices: shuffle([ans, ...others]), answer: ans, hint: 'Rhyming words have the same ending sound.' };
}
const FIX = ['I like to play with my dog.', 'We went to the park on Sunday.', 'My friend Sam has a red bike.', 'Can you help me find my hat?', 'Mom and I baked a big cake.', 'Where did you put the blue ball?', 'We will visit Grandma in July.', 'Did you see the bird in the tree?', 'Ben and I like to read books.', 'The zoo opens on Monday.', 'My dog Max likes to run.', 'Is it going to rain today?'];
function genFix() {
  const s = pick(FIX), lowerFirst = x => x[0].toLowerCase() + x.slice(1), noEnd = s.slice(0, -1);
  const wrong = new Set([lowerFirst(s), noEnd, noEnd + (s.endsWith('?') ? '.' : '?')]);
  const words = s.split(' '), idx = words.findIndex((w, i) => i > 0 && /^[A-Z]/.test(w));
  if (idx > 0) { const w2 = [...words]; w2[idx] = w2[idx].toLowerCase(); wrong.add(w2.join(' ')); }
  wrong.add(lowerFirst(noEnd));
  return { type: 'mc', long: true, text: 'Which sentence is written correctly?', choices: shuffle([s, ...[...wrong].slice(0, 3)]), answer: s,
    hint: 'Check for a capital letter at the start, names, the word "I", and the end mark.', explain: 'Sentences start with a capital letter. Names and "I" are capital too. End with . ? or !' };
}
const BUILD = [
  ['I see a cat.', 'The dog can run.', 'We like to play.', 'My hat is red.', 'I can jump high.', 'The sun is hot.'],
  ['The frog sat on a log.', 'We went to the park.', 'My mom has a blue car.', 'Can you see the moon?', 'The cat is on the bed.', 'I like to eat apples.'],
  ['I like to read books at night.', 'We will go to the beach today.', 'Do you want to play with me?', 'The big dog ran up the hill.', 'My friend and I ate some pizza.', 'She put her coat on the chair.']];
function genBuild(L) {
  const s = pick(BUILD[L - 1]), tiles = s.split(' ');
  let order = shuffle(tiles); let g = 0; while (order.join(' ') === s && g++ < 20) order = shuffle(tiles);
  return { type: 'order', text: 'Put the words in order to make a sentence.', tiles: order, answer: s, hint: 'The word with a capital letter goes first. The word with the end mark goes last.' };
}
const POS = { noun: ['dog', 'ball', 'school', 'apple', 'teacher', 'park', 'car', 'book', 'tree', 'house', 'bird', 'cookie'], verb: ['run', 'jump', 'eat', 'sing', 'swim', 'read', 'throw', 'climb', 'write', 'sleep', 'kick', 'dance'], adjective: ['happy', 'big', 'red', 'soft', 'tall', 'cold', 'funny', 'tiny', 'loud', 'fast'] };
const POSNAME = { noun: 'naming word (noun)', verb: 'action word (verb)', adjective: 'describing word (adjective)' };
function genPOS(L) {
  const cats = L === 1 ? ['noun', 'verb'] : ['noun', 'verb', 'adjective'], c = pick(cats), ans = pick(POS[c]);
  const pool = cats.filter(x => x !== c).flatMap(x => POS[x]);
  return { type: 'mc', text: `Which word is a <b>${POSNAME[c]}</b>?`, say: `Which word is a ${POSNAME[c].replace(/[()]/g, '')}?`, choices: shuffle([ans, ...shuffle(pool).slice(0, 3)]), answer: ans,
    hint: { noun: 'A noun is a person, place, or thing.', verb: 'A verb is something you can do.', adjective: 'An adjective tells what something is like.' }[c] };
}
const VOWELW = [
  [['cat', '🐱'], ['dog', '🐶'], ['pig', '🐷'], ['sun', '☀️'], ['bed', '🛏️'], ['hat', '🎩'], ['bus', '🚌'], ['fox', '🦊'], ['bug', '🐛'], ['box', '📦'], ['web', '🕸️'], ['map', '🗺️'], ['bat', '🦇'], ['pen', '🖊️']],
  [['frog', '🐸'], ['duck', '🦆'], ['drum', '🥁'], ['crab', '🦀'], ['milk', '🥛'], ['sock', '🧦'], ['bell', '🔔'], ['ship', '🚢'], ['tent', '⛺'], ['fish', '🐟'], ['flag', '🚩'], ['clock', '🕐']]];
function genVowel(L) {
  const [w, e] = pick(VOWELW[Math.min(L, 2) - 1]), vi = w.search(/[aeiou]/), v = w[vi];
  const shown = w.split('').map((c, i) => i === vi ? '<span class="gap">_</span>' : c).join('');
  return { type: 'mc', cols: 'five', text: 'Which vowel is missing?', say: `Which vowel is missing? ${w}.`, alwaysSay: true,
    visual: `<div class="bigemoji">${e}</div><div class="blank-word">${shown}</div>`, choices: ['a', 'e', 'i', 'o', 'u'], answer: v, hint: `Say "${w}" slowly and listen to the middle sound.`, sayAnswer: `${v}. ${w}` };
}
const OPP = [['hot', 'cold'], ['big', 'small'], ['up', 'down'], ['happy', 'sad'], ['fast', 'slow'], ['day', 'night'], ['open', 'closed'], ['wet', 'dry'], ['tall', 'short'], ['full', 'empty'], ['in', 'out'], ['old', 'new'], ['loud', 'quiet'], ['hard', 'soft'], ['first', 'last']];
function genOpp() {
  const pi = rand(0, OPP.length - 1), flip = Math.random() < 0.5, w = OPP[pi][flip ? 1 : 0], ans = OPP[pi][flip ? 0 : 1];
  const others = shuffle(OPP.filter((_, i) => i !== pi).flat()).slice(0, 3);
  return { type: 'mc', text: `What is the <b>opposite</b> of "${w}"?`, say: `What is the opposite of ${w}?`, choices: shuffle([ans, ...others]), answer: ans };
}
const ENDS = [['What time is it', '?'], ['I have a red hat', '.'], ['Wow, look at that huge dog', '!'], ['Watch out', '!'], ['Can we go outside', '?'], ['The sun is hot today', '.'], ['Do you have a pet', '?'], ['Ouch, that hurts', '!'], ['My sister is six years old', '.'], ['Where is my shoe', '?'], ['Yay, we won the game', '!'], ['We ate lunch at noon', '.'], ['Who is at the door', '?'], ['Oh no, the cup fell', '!']];
function genEnd() {
  const [s, m] = pick(ENDS);
  return { type: 'mc', cols: 'three', text: 'Which end mark goes at the end?', say: `Which end mark goes at the end of this sentence? ${s}.`,
    visual: `<div class="qtext" style="text-align:center;font-size:36px;margin:18px 0">${s}${BOX}</div>`, choices: ['.', '?', '!'],
    labels: ['<span class="sym">.</span><small>telling</small>', '<span class="sym">?</span><small>asking</small>', '<span class="sym">!</span><small>strong feeling</small>'],
    answer: m, sayAnswer: { '.': 'a period', '?': 'a question mark', '!': 'an exclamation mark' }[m], hint: 'Is it telling, asking, or showing a big feeling?' };
}

const TOPICS = {
  math: { name: 'Math', icon: '🔢', list: [
    { id: 'add20', name: 'Add & Subtract to 20', icon: '➕', gen: genAdd20 },
    { id: 'add100', name: 'Add & Subtract to 100', icon: '💯', gen: genAdd100 },
    { id: 'missing', name: 'Missing Number', icon: '❓', gen: genMissing },
    { id: 'word', name: 'Word Problems', icon: '📖', gen: genWord },
    { id: 'place', name: 'Tens & Ones', icon: '🧱', gen: genPlace },
    { id: 'compare', name: 'Greater or Less', icon: '🐊', gen: genCompare },
    { id: 'pattern', name: 'Skip Counting', icon: '🔁', gen: genPattern },
    { id: 'money', name: 'Money', icon: '🪙', gen: genMoney },
    { id: 'measure', name: 'Measuring', icon: '📏', gen: genMeasure },
    { id: 'graph', name: 'Graphs', icon: '📊', gen: genGraph },
    { id: 'frac', name: 'Halves & Fourths', icon: '🍕', gen: genFrac },
    { id: 'time', name: 'Tell Time', icon: '🕒', gen: genTime },
    { id: 'shapes', name: 'Shapes', icon: '🔺', gen: genShapes } ] },
  words: { name: 'Reading & Writing', icon: '📚', list: [
    { id: 'story', name: 'Read a Story', icon: '📕', gen: genStory },
    { id: 'facts', name: 'Read for Facts', icon: '🔎', gen: genFacts },
    { id: 'vocab', name: 'Word Meanings', icon: '💡', gen: genVocab },
    { id: 'sight', name: 'Sight Words', icon: '👀', gen: genSight },
    { id: 'vowel', name: 'Missing Vowel', icon: '🅰️', gen: genVowel },
    { id: 'rhyme', name: 'Rhyming Words', icon: '🎵', gen: genRhyme },
    { id: 'spell', name: 'Spelling', icon: '🔤', gen: genSpell },
    { id: 'build', name: 'Build a Sentence', icon: '🧩', gen: genBuild },
    { id: 'fix', name: 'Fix the Sentence', icon: '🛠️', gen: genFix },
    { id: 'end', name: 'End Marks . ? !', icon: '❗', gen: genEnd },
    { id: 'pos', name: 'Nouns & Verbs', icon: '🏃', gen: genPOS },
    { id: 'opp', name: 'Opposites', icon: '↔️', gen: genOpp } ] }
};
const ALL = [...TOPICS.math.list, ...TOPICS.words.list];
const BATTLE_TOPICS = ALL.filter(t => !['story', 'facts'].includes(t.id));
