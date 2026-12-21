// ================= SAVED DATA (on this device) =================
const KEY = 'starquest2';
const AVATARS = ['🦸', '🥷', '🧙', '🧑‍🚀', '🧒', '🧑', '🤖', '👻', '🐯', '🦊', '🐼', '🐸', '🦄', '🐲', '⚽', '🎮', '🌸', '🚀'];
const newProfile = (name, avatar) => ({ name, avatar, stars: 0, stats: {}, dog: null, pantry: { bone: 0, meat: 0, fish: 0, carrot: 0, super: 0 }, beaten: 0, levelOverride: 0, week: null, familyWins: 0, familyPlayed: 0 });
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.profiles) return s; } catch (e) {}
  return { profiles: [newProfile('Ben', '🦸'), newProfile('Dohyun', '🥷'), newProfile('Hena', '🧙'), newProfile('Dad', '🧑‍🚀')], cur: 0, readAloud: true };
}
let store = load();
// Older saves called the 4th player "Grown-up"
store.profiles.forEach(p => { if (p.name === 'Grown-up') p.name = 'Dad'; });
const save = () => localStorage.setItem(KEY, JSON.stringify(store));
const P = () => store.profiles[store.cur];
const app = $('#app');
function level(id) {
  const p = P(); if (p.levelOverride) return p.levelOverride;
  const s = p.stats[id]; if (!s || !s.total) return 1;
  let L = s.right >= 25 ? 3 : s.right >= 10 ? 2 : 1;
  if (s.right / s.total < 0.6 && L > 1) L--;
  return L;
}
// Stars earned this week (weeks start on Monday) for the family scoreboard
function weekKey() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toISOString().slice(0, 10); }
function weekStars(p) { return p.week && p.week.id === weekKey() ? p.week.stars : 0; }
function addStar(p) { p.stars++; const k = weekKey(); if (!p.week || p.week.id !== k) p.week = { id: k, stars: 0 }; p.week.stars++; }
function record(id, ok) { const s = P().stats[id] || (P().stats[id] = { right: 0, total: 0 }); s.total++; if (ok) s.right++; save(); }
const PRAISE = ['Great job!', 'Awesome!', 'You got it!', 'Super!', 'Way to go!', 'Fantastic!', 'Nice work!', 'You are a star!'];

// ================= SPEECH, SOUND, EFFECTS =================
function speak(text) {
  if (!('speechSynthesis' in window) || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = 0.85; u.pitch = 1.1;
  const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.startsWith('en'));
  const v = vs.find(v => /Samantha|Ava|Allison|Karen/.test(v.name)) || vs.find(v => v.lang === 'en-US') || vs[0];
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
let actx;
function sound(kind) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime, notes = { good: [523, 659, 784], bad: [220, 175], yum: [392, 523], up: [523, 659, 784, 1047], hit: [160, 120] }[kind] || [440];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = t0 + i * 0.12;
      o.type = kind === 'bad' || kind === 'hit' ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.3);
    });
  } catch (e) {}
}
function confetti(chars = ['⭐', '🎉', '✨', '🌟', '🎈']) {
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('div'); s.className = 'conf'; s.textContent = pick(chars);
    s.style.left = rand(0, 95) + 'vw'; s.style.animationDelay = (Math.random() * 0.4) + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 2200);
  }
}
function modal(html) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="card">${html}<div class="row"><button class="go" onclick="this.closest('.modal').remove()">OK!</button></div></div>`;
  document.body.appendChild(m);
}
function levelUpPopup(d, up) {
  if (up.to <= up.from) return;
  const gear = GEAR.filter(([lv]) => lv > up.from && lv <= up.to).map(g => `<div style="font-size:22px;margin-top:8px">${g[1]}</div>`).join('');
  modal(`<div class="center"><div style="font-size:44px;font-weight:700;color:var(--purple)">LEVEL UP!</div><div class="dogpic huge bounce">${dogSVG(d.breed, { level: d.level, happy: true })}</div>
    <div style="font-size:26px">${esc(d.name)} is now <b>Level ${d.level}</b>!</div><div style="font-size:20px;color:#666">Stronger, faster, and full of energy!</div>${gear}</div>`);
  sound('up'); confetti(['🎉', '⭐', '🐾', '🦴']); speak(`Level up! ${d.name} is now level ${d.level}!`);
}
const bar = (v, max, col) => `<div class="meter"><div style="width:${Math.min(100, v / max * 100)}%;background:${col}"></div></div>`;
function statRows(st) {
  return `<div class="statrows"><div>⚡ Energy <b>${st.energy}</b>${bar(st.energy, 150, '#fdcb6e')}</div><div>💪 Power <b>${Math.round(st.power)}</b>${bar(st.power, 40, '#e17055')}</div><div>💨 Speed <b>${Math.round(st.speed)}</b>${bar(st.speed, 40, '#74b9ff')}</div></div>`;
}
const pantryCount = () => Object.values(P().pantry).reduce((a, b) => a + b, 0);
const topbar = (back, title) => `<div class="top"><button class="icon" onclick="${back}">${back === 'home()' ? '🏠' : '⬅️'}</button><h1 class="h">${title}</h1></div>`;

// ================= PLAYERS =================
let game = null, tmpAv = null;
function who() {
  game = null; hush();
  app.innerHTML = `<h1>⭐ Star Quest ⭐</h1><div class="sub">Who's playing?</div>
    <div class="players">${store.profiles.map((p, i) => `
      <button class="player" onclick="choosePlayer(${i})">
        <span class="edit" onclick="event.stopPropagation();editPlayer(${i})">✏️</span>
        <div class="pav">${p.avatar}</div><div class="pname">${esc(p.name)}</div>
        ${p.dog ? `<div class="pdog">${dogSVG(p.dog.breed, { level: p.dog.level })}</div><div class="psub">${esc(p.dog.name)} · Lv ${p.dog.level}</div>` : '<div class="psub" style="margin-top:20px">🐶 No dog yet</div>'}
      </button>`).join('')}</div>
    <div class="row"><button class="go battle" onclick="familySetup()">🤝 Family Battle</button></div>
    ${scoreboard()}
    <div class="row"><button class="small" onclick="backupPage('who()')">💾 Back up &amp; restore</button></div>`;
}
function editPlayer(i) {
  const p = store.profiles[i]; tmpAv = p.avatar;
  app.innerHTML = topbar('who()', 'Edit player') + `<div class="card">
    <div class="lbl">Name</div><input id="pname" class="tin" value="${esc(p.name)}" maxlength="14" autocomplete="off">
    <div class="lbl">Picture</div><div class="avatars">${AVATARS.map(a => `<button class="av ${a === tmpAv ? 'sel' : ''}" onclick="tmpAv='${a}';document.querySelectorAll('.av').forEach(b=>b.classList.toggle('sel',b===this))">${a}</button>`).join('')}</div>
    <div class="row"><button class="go" onclick="savePlayer(${i})">Save ✓</button></div></div>`;
}
function savePlayer(i) { const p = store.profiles[i]; p.name = $('#pname').value.trim().slice(0, 14) || p.name; p.avatar = tmpAv; save(); who(); }
function choosePlayer(i) { store.cur = i; save(); speak(`Hi ${P().name}!`); P().dog ? home() : chooseDog(); }

// ================= DOGS =================
function chooseDog() {
  app.innerHTML = topbar('who()', `Pick your dog, ${esc(P().name)}!`) + `<div class="breeds">${Object.entries(BREEDS).map(([id, b]) => `
    <button class="breed" onclick="nameDog('${id}')"><div class="dogpic">${dogSVG(id, { happy: true })}</div><b>${b.name}</b><small>${b.desc}</small>
      <div class="mini">⚡${bar(b.base[0], 45, '#fdcb6e')}💪${bar(b.base[1], 10, '#e17055')}💨${bar(b.base[2], 10, '#74b9ff')}</div></button>`).join('')}</div>`;
  speak('Pick your dog!');
}
function nameDog(id) {
  app.innerHTML = topbar('chooseDog()', `Your ${BREEDS[id].name}!`) + `<div class="card center">
    <div class="dogpic huge bounce">${dogSVG(id, { happy: true })}</div><div class="lbl">What is your dog's name?</div>
    <input id="dname" class="tin" value="${pick(DOGNAMES)}" maxlength="12" autocomplete="off" style="max-width:360px">
    <div class="row"><button class="go" onclick="adopt('${id}')">Let's go! 🐾</button></div></div>`;
  speak(`What is your dog's name?`);
}
function adopt(id) {
  const n = ($('#dname').value.trim() || 'Buddy').slice(0, 12);
  P().dog = { breed: id, name: n, level: 1, xp: 0, wins: 0, bonus: { energy: 0, power: 0, speed: 0 } }; save();
  home(); confetti(['🐾', '🦴', '❤️']); speak(`Hi ${n}! Answer questions to get food for ${n}!`);
}
function petDog() { const el = $('.dogpic'); if (el) { el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); } sound('yum'); speak(pick(['Woof woof!', 'Arf!', 'Bark bark!', 'I love you!'])); }

// ================= HOME =================
function home() {
  game = null; hush();
  const p = P(), d = p.dog; if (!d) return chooseDog();
  const st = dogStats(d), need = xpNeed(d.level);
  app.innerHTML = `
    <div class="top"><button class="pbtn" onclick="who()"><span>${p.avatar}</span> ${esc(p.name)} <small>👥 switch</small></button><div style="flex:1"></div><div class="pill">⭐ ${p.stars}</div></div>
    <div class="card dogcard">
      <div class="dogpic bounce" onclick="petDog()">${dogSVG(d.breed, { level: d.level, happy: true })}</div>
      <div class="doginfo">
        <div class="dogname">${esc(d.name)} <small>${BREEDS[d.breed].name}</small></div>
        <div class="lvl">Level ${d.level} ${d.wins ? `· 🏆 ${d.wins} wins` : ''}</div>
        <div class="xpbar"><div style="width:${d.xp / need * 100}%"></div></div><div class="xptxt">${d.xp} / ${need} XP to next level</div>
        ${statRows(st)}
        <div class="row left">
          <button class="go feed" onclick="feedScreen()">🍖 Feed ${esc(d.name)} (${pantryCount()})</button>
          ${d.level >= 2 ? `<button class="go battle" onclick="dogPark()">⚔️ Dog Park</button>` : `<button class="small" onclick="speak('Get to level 2 to open the Dog Park!')">🔒 Dog Park at Level 2</button>`}
        </div>
      </div>
    </div>
    <div class="big-btns">
      <button class="big math" onclick="topics('math')"><span>🔢</span>Math</button>
      <button class="big words" onclick="topics('words')"><span>📚</span>Reading &amp; Writing</button>
    </div>
    <div class="row">
      <button class="small" onclick="start('all','mix')">🎲 Mix of Everything</button>
      <button class="small" onclick="familySetup()">🤝 Family Battle</button>
      <button class="small" onclick="grownups()">📊 Grown-ups</button>
      <button class="small" onclick="store.readAloud=!store.readAloud;save();home()">🔊 Read to me: ${store.readAloud ? 'ON' : 'OFF'}</button>
    </div>`;
}
function topics(subj) {
  const S = TOPICS[subj];
  app.innerHTML = topbar('home()', `${S.icon} ${S.name}`) + `<div class="topics">
    <button class="topic mix" onclick="start('${subj}','mix')">🎲 Mix it up!</button>
    ${S.list.map(t => `<button class="topic" onclick="start('${subj}','${t.id}')"><span class="ti">${t.icon}</span><span>${t.name}<small>Level ${level(t.id)} ${'⭐'.repeat(level(t.id))}</small></span></button>`).join('')}</div>`;
}

// ================= FEEDING =================
function feedScreen(ate) {
  const p = P(), d = p.dog, need = xpNeed(d.level);
  app.innerHTML = topbar('home()', `🍖 Feed ${esc(d.name)}`) + `<div class="card center">
    <div class="dogpic huge ${ate ? 'bounce' : ''}" onclick="petDog()">${dogSVG(d.breed, { level: d.level, happy: true })}${ate ? `<div class="float">${FOODS[ate].e} Yum!</div>` : ''}</div>
    <div class="lvl">Level ${d.level}</div><div class="xpbar" style="max-width:420px;margin:6px auto"><div style="width:${d.xp / need * 100}%"></div></div><div class="xptxt">${d.xp} / ${need} XP</div>
    ${statRows(dogStats(d))}
    <div class="pantry">${Object.entries(FOODS).map(([k, f]) => `<button class="food" ${p.pantry[k] ? '' : 'disabled'} onclick="feed('${k}')"><span class="fe">${f.e}</span><b>× ${p.pantry[k]}</b><small>${f.name}<br>${f.txt}</small></button>`).join('')}</div>
    ${pantryCount() ? `<div class="row"><button class="small" onclick="feedAll()">🍽️ Feed everything</button></div>` : `<p style="font-size:20px">No food left! Answer questions to earn more. 🧠</p><div class="row"><button class="go" onclick="home()">Let's learn!</button></div>`}
  </div>`;
}
function eat(k) { const p = P(), d = p.dog, f = FOODS[k]; p.pantry[k]--; if (f.stat) d.bonus[f.stat] += f.amt; return addXP(d, f.xp); }
function feed(k) {
  if (!P().pantry[k]) return;
  const from = P().dog.level, up = eat(k); save(); feedScreen(k); sound('yum'); speak(pick(['Yum!', 'Yummy!', 'Crunch crunch!', 'Thank you!', 'Delicious!']));
  levelUpPopup(P().dog, { from, to: up.to });
}
function feedAll() {
  const p = P(), from = p.dog.level; let last;
  for (const k of Object.keys(FOODS)) while (p.pantry[k] > 0) { eat(k); last = k; }
  save(); feedScreen(last); sound('yum'); speak('Wow, that was a big meal!');
  levelUpPopup(p.dog, { from, to: p.dog.level });
}

// ================= PRACTICE ROUNDS =================
function start(subj, topicId) { game = { mode: 'practice', subj, topicId, i: 0, n: 10, score: 0, foods: [] }; nextQ(); }
function nextQ() {
  if (game.i >= game.n) return results();
  const list = game.subj === 'all' ? ALL : TOPICS[game.subj].list;
  const t = game.topicId === 'mix' ? pick(list) : list.find(x => x.id === game.topicId);
  Object.assign(game, { t, q: t.gen(level(t.id)), tries: 0, input: '', order: [], locked: false });
  renderQ();
}
function answerArea(q) {
  if (q.type === 'mc') return `<div class="mc ${q.long ? 'long' : ''} ${q.cols || ''}">${q.choices.map((c, i) => `<button class="choice" id="c${i}" onclick="answer(${i})">${q.labels ? q.labels[i] : c}</button>`).join('')}</div>`;
  if (q.type === 'num') return `<div class="numbox"><span id="numval">&nbsp;</span>${q.unit ? `<span class="unit">${q.unit}</span>` : ''}</div><div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button onclick="key('${d}')">${d}</button>`).join('')}<button class="k-del" onclick="key('del')">⌫</button><button onclick="key('0')">0</button><button class="k-ok" onclick="key('ok')">✓</button></div>`;
  if (q.type === 'text') return `<div class="textrow"><input id="txt" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" onkeydown="if(event.key==='Enter')submitText()"><button class="go" onclick="submitText()">Check ✓</button></div>`;
  return `<div class="line" id="line"></div><div class="pool" id="pool"></div><div class="row"><button class="small" onclick="game.order=[];drawOrder()">↩️ Start over</button><button class="go" onclick="checkOrder()">Check ✓</button></div>`;
}
function renderQ() {
  const q = game.q, t = game.t, battle = game.mode === 'battle' || game.mode === 'family';
  const head = battle
    ? `<div class="top"><button class="icon" onclick="leave()">🏃</button>${game.mode === 'family' ? `<div class="pill turnpill" style="flex:1;text-align:center">${game.f[game.turn].avatar} ${esc(game.f[game.turn].owner)}'s turn!</div>` : `<div class="pill" style="flex:1;text-align:center">⚔️ ${esc(game.me.name)} vs ${esc(game.opp.name)}</div>`}</div><div id="arena" class="arena"></div>`
    : `<div class="top"><button class="icon" onclick="leave()">🏠</button><div class="bar"><div style="width:${game.i / game.n * 100}%"></div></div><div class="pill">${game.i + 1}/${game.n} · ⭐ ${game.score}</div></div>`;
  app.innerHTML = `${head}<div class="card" id="card"><div class="tag">${t.icon} ${t.name} · Level ${level(t.id)}</div>${q.pre || ''}
    <div class="qrow"><button class="icon speak" onclick="sayQ()">🔊</button><div class="qtext">${q.text}</div></div>${q.visual || ''}${answerArea(q)}<div id="fb" class="fb"></div></div>`;
  if (battle) drawArena();
  if (q.type === 'order') drawOrder();
  if (q.type === 'text') setTimeout(() => { const el = $('#txt'); el && el.focus(); }, 50);
  const turnSay = game.mode === 'family' ? `${game.f[game.turn].owner}'s turn! ` : '';
  if (store.readAloud || q.alwaysSay) speak(turnSay + (q.say || strip(q.text))); else if (turnSay) speak(turnSay);
}
function sayQ() { if (game && game.q) speak(game.q.say || strip(game.q.text)); }
function leave() {
  if (game && game.mode === 'battle') { if (confirm('Leave the battle?')) dogPark(); return; }
  if (game && game.mode === 'family') { if (confirm('Stop the Family Battle?')) { store.cur = game.home; save(); who(); } return; }
  if (game && game.i > 0 && !confirm('Stop and go home? You keep the food you earned.')) return;
  home();
}
function fb(html, cls) { const el = $('#fb'); if (el) { el.className = 'fb ' + cls; el.innerHTML = html; } }
function answer(i) { if (!game.locked) check(game.q.choices[i], $('#c' + i)); }
function key(k) {
  if (!game || game.locked) return;
  if (k === 'del') game.input = game.input.slice(0, -1);
  else if (k === 'ok') { if (game.input !== '') check(game.input); return; }
  else if (game.input.length < 4) game.input = (game.input === '0' ? '' : game.input) + k;
  $('#numval').innerHTML = game.input || '&nbsp;';
}
function submitText() { const v = $('#txt').value; if (v.trim()) check(v); }
function drawOrder() {
  const q = game.q;
  $('#line').innerHTML = game.order.length ? game.order.map((ti, j) => `<button class="tile" onclick="untile(${j})">${q.tiles[ti]}</button>`).join('') : '<span class="ph">Tap the words in order…</span>';
  $('#pool').innerHTML = q.tiles.map((w, i) => game.order.includes(i) ? `<button class="tile used" disabled>${w}</button>` : `<button class="tile" onclick="tile(${i})">${w}</button>`).join('');
}
function tile(i) { if (game.locked) return; game.order.push(i); drawOrder(); speak(game.q.tiles[i].replace(/[.?!]/g, '')); }
function untile(j) { if (game.locked) return; game.order.splice(j, 1); drawOrder(); }
function checkOrder() { if (game.order.length < game.q.tiles.length) { fb('Use all the words!', 'bad'); return; } check(game.order.map(i => game.q.tiles[i]).join(' ')); }
function resetInput() {
  game.input = ''; const nb = $('#numval'); if (nb) nb.innerHTML = '&nbsp;';
  const tx = $('#txt'); if (tx) { tx.value = ''; tx.focus(); }
  if (game.q.type === 'order') { game.order = []; drawOrder(); }
}
function isRight(q, val) {
  return q.type === 'text' ? val.trim().toLowerCase() === q.answer.toLowerCase() : q.type === 'num' ? Number(val) === q.answer : String(val) === String(q.answer);
}
function revealAnswer(q) {
  if (q.type === 'mc') { const r = $('#c' + q.choices.indexOf(q.answer)); if (r) r.classList.add('right'); }
  if (q.type === 'num') $('#numval').textContent = q.answer;
  if (q.type === 'text') $('#txt').value = q.answer;
  return q.type === 'mc' && q.labels ? strip(q.labels[q.choices.indexOf(q.answer)]) : q.answer + (q.unit || '');
}
function check(val, el) {
  if (game.mode === 'battle') return battleAnswer(val, el);
  if (game.mode === 'family') return familyAnswer(val, el);
  const q = game.q, ok = isRight(q, val);
  if (game.tries === 0) record(game.t.id, ok);
  if (ok) {
    game.locked = true; if (el) el.classList.add('right');
    let extra = '👍';
    if (game.tries === 0) { game.score++; addStar(P()); const f = rollFood(); P().pantry[f]++; game.foods.push(f); extra = `⭐ +${FOODS[f].e}`; save(); }
    const p = pick(PRAISE); fb(`${p} ${extra}`, 'good'); sound('good'); speak(p); confetti();
    const qNow = q; setTimeout(() => { if (game && game.mode === 'practice' && game.q === qNow) { game.i++; nextQ(); } }, 1700);
    return;
  }
  game.tries++; sound('bad');
  if (el) { el.classList.add('wrong'); el.disabled = true; }
  const card = $('#card'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  if (game.tries < 2) {
    fb(`Not quite. Try again! 💪${q.hint ? '<br><small>' + q.hint + '</small>' : ''}`, 'bad');
    speak('Not quite. Try again!' + (q.hint ? ' ' + q.hint.replace(/"/g, '') : ''));
    resetInput();
  } else {
    game.locked = true; const shown = revealAnswer(q);
    fb(`The answer is <b>${shown}</b>.${q.explain ? '<br><small>' + q.explain + '</small>' : ''}<br><button class="go" onclick="game.i++;nextQ()">Next ➡️</button>`, 'show');
    speak(`The answer is ${q.sayAnswer || shown}. ${q.explain || ''}`);
  }
}
function results() {
  const g = game, s = g.score, n = g.n, d = P().dog;
  if (g.done) return; g.done = true;
  if (s === n) { P().pantry.super++; g.foods.push('super'); save(); }
  const msg = s >= 9 ? 'Amazing!' : s >= 7 ? 'Great work!' : s >= 5 ? 'Good job!' : 'Nice try! Keep practicing!';
  const counts = {}; g.foods.forEach(f => counts[f] = (counts[f] || 0) + 1);
  app.innerHTML = `<div class="card result" style="margin-top:30px"><h2>${msg}</h2>
    <div class="stars">${'⭐'.repeat(s)}${'☆'.repeat(n - s)}</div>
    <div style="font-size:26px">You got <b>${s}</b> out of ${n} on the first try!</div>
    ${g.foods.length ? `<div style="font-size:24px;margin-top:18px">You earned food for ${esc(d.name)}:</div><div class="earned">${Object.entries(counts).map(([k, c]) => `<span>${FOODS[k].e}×${c}</span>`).join('')}</div>${s === n ? '<div style="font-size:20px">Perfect score! 🌟 Bonus Super Treat!</div>' : ''}` : ''}
    <div class="dogpic bounce" style="width:150px;margin:10px auto">${dogSVG(d.breed, { level: d.level, happy: true })}</div>
    <div class="row"><button class="go feed" onclick="feedScreen()">🍖 Feed ${esc(d.name)}</button><button class="go" onclick="start('${g.subj}','${g.topicId}')">🔁 Play again</button><button class="small" onclick="home()">🏠 Home</button></div></div>`;
  speak(`${msg} You got ${s} out of ${n}. ${g.foods.length ? `You earned food for ${d.name}!` : ''}`);
  if (s >= 7) confetti();
}

// ================= DOG PARK BATTLES =================
function dogPark() {
  game = null; hush();
  const p = P(), d = p.dog;
  app.innerHTML = topbar('home()', '⚔️ Dog Park') + `<div class="card"><p style="font-size:20px;margin-top:0">Answer questions to help <b>${esc(d.name)}</b> play! Right answers = your dog's move. Wrong answers = the other dog's move. The first dog to run out of ⚡ energy takes a nap. Get 3 right in a row for a <b>SUPER MOVE!</b></p>
    <div class="rivals">${RIVALS.map((r, i) => { const locked = i > p.beaten, won = i < p.beaten;
      return `<button class="rival ${locked ? 'locked' : ''}" ${locked ? 'disabled' : `onclick="startBattle(${i})"`}>
        <div class="dogpic">${dogSVG(r.breed, { level: r.level })}</div><div><b>${r.name}</b>${r.boss ? ' 👑 Champion' : ''}<small>${BREEDS[r.breed].name} · Lv ${r.level}</small></div>
        <span class="rbadge">${locked ? '🔒' : won ? '🏆' : '⚔️'}</span></button>`; }).join('')}</div></div>`;
}
function startBattle(i) {
  const d = P().dog, st = dogStats(d);
  game = { mode: 'battle', rival: i, streak: 0, turns: 0,
    me: { name: d.name, breed: d.breed, level: d.level, max: st.energy, hp: st.energy, power: st.power, speed: st.speed },
    opp: (() => { const o = rivalStats(RIVALS[i]); o.hp = o.max; return o; })() };
  speak(`${RIVALS[i].name} wants to play! Let's go, ${d.name}!`);
  nextBattleQ();
}
function nextBattleQ() {
  const t = pick(BATTLE_TOPICS);
  Object.assign(game, { t, q: t.gen(level(t.id)), tries: 0, input: '', order: [], locked: false });
  renderQ();
}
function drawArena(anim = {}) {
  const side = (d, who) => `<div class="fighter ${anim[who] || ''} ${game.mode === 'family' && (who === 'me') === (game.turn === 0) ? 'turn' : ''}">${d.owner ? `<div class="owner">${d.avatar} ${esc(d.owner)}</div>` : ''}<div class="fname">${esc(d.name)} <small>Lv ${d.level}</small></div>
    <div class="dogpic">${dogSVG(d.breed, { level: d.level, happy: anim[who] === (who === 'me' ? 'lunge-r' : 'lunge-l'), sleep: d.hp <= 0 })}</div>
    <div class="hp"><div style="width:${Math.max(0, d.hp) / d.max * 100}%;background:${d.hp / d.max > 0.5 ? '#00b894' : d.hp / d.max > 0.25 ? '#fdcb6e' : '#e17055'}"></div></div>
    <div class="hptxt">⚡ ${Math.max(0, Math.round(d.hp))} / ${d.max}</div>${anim[who + 'Float'] ? `<div class="float">${anim[who + 'Float']}</div>` : ''}</div>`;
  const a = $('#arena'); if (a) a.innerHTML = side(game.me, 'me') + `<div class="vs">VS${game.streak ? `<small>🔥${game.streak}</small>` : ''}</div>` + side(game.opp, 'opp');
}
function battleAnswer(val, el) {
  const q = game.q, ok = isRight(q, val), me = game.me, opp = game.opp;
  record(game.t.id, ok); game.locked = true; game.turns++;
  if (ok) {
    if (el) el.classList.add('right');
    game.streak++; addStar(P()); save();
    const sup = game.streak % 3 === 0, move = sup ? BREEDS[me.breed].move : pick(MOVES);
    const dmg = Math.max(1, Math.round(me.power * (0.85 + Math.random() * 0.3) * (sup ? 1.6 : 1)));
    opp.hp -= dmg;
    fb(`${sup ? '💥 SUPER MOVE! ' : '✅ '}${esc(me.name)} used <b>${move}</b>!`, 'good');
    sound(sup ? 'up' : 'good'); speak(`${pick(PRAISE)} ${me.name} used ${move}!`); if (sup) confetti(['💥', '⭐', '🐾']);
    drawArena({ me: 'lunge-r', opp: 'hit', oppFloat: `−${dmg} ⚡` });
    const qNow = q; setTimeout(() => { if (game && game.mode === 'battle' && game.q === qNow) opp.hp <= 0 ? battleEnd(true) : nextBattleQ(); }, 1800);
    return;
  }
  game.streak = 0; if (el) el.classList.add('wrong'); sound('hit');
  const shown = revealAnswer(q), move = pick(MOVES);
  let msg = `The answer is <b>${shown}</b>.<br>${esc(opp.name)} used <b>${move}</b>!`;
  if (Math.random() < dodgeChance(me.speed, opp.speed)) { msg += ` But ${esc(me.name)} dodged it! 💨`; drawArena({ opp: 'lunge-l', me: 'dodge', meFloat: 'Missed!' }); }
  else { const dmg = Math.max(1, Math.round(opp.power * (0.85 + Math.random() * 0.3))); me.hp -= dmg; drawArena({ opp: 'lunge-l', me: 'hit', meFloat: `−${dmg} ⚡` }); }
  fb(`${msg}${q.explain ? '<br><small>' + q.explain + '</small>' : ''}<br><button class="go" onclick="${me.hp <= 0 ? 'battleEnd(false)' : 'nextBattleQ()'}">Next ➡️</button>`, 'bad');
  speak(`The answer is ${q.sayAnswer || shown}.`);
}
function battleEnd(win) {
  if (!game || game.mode !== 'battle') return;
  const p = P(), d = p.dog, i = game.rival, r = RIVALS[i], opp = game.opp, from = d.level;
  const xp = win ? 25 + 8 * r.level : 10, foods = win ? [rollFood(), rollFood()] : [];
  foods.forEach(f => p.pantry[f]++);
  const first = win && i === p.beaten; if (first) p.beaten++;
  if (win) d.wins = (d.wins || 0) + 1;
  addXP(d, xp); save(); game = null;
  const next = first && RIVALS[i + 1];
  app.innerHTML = `<div class="card result" style="margin-top:20px">
    <h2>${win ? '🏆 You win!' : '😴 Good try!'}</h2>
    <div class="arena" style="margin:0 auto 10px;max-width:520px">
      <div class="fighter"><div class="dogpic">${dogSVG(d.breed, { level: d.level, happy: win, sleep: !win })}</div><div class="fname">${esc(d.name)}</div></div>
      <div class="vs">${win ? '🎉' : '💤'}</div>
      <div class="fighter"><div class="dogpic">${dogSVG(opp.breed, { level: opp.level, happy: !win, sleep: win })}</div><div class="fname">${esc(opp.name)}</div></div></div>
    <div style="font-size:24px">${win ? `${esc(opp.name)} is too tired to play and is taking a nap!` : `${esc(d.name)} got sleepy. Feed ${esc(d.name)} and practice to get stronger!`}</div>
    <div style="font-size:24px;margin-top:10px">+${xp} XP ${foods.map(f => FOODS[f].e).join(' ')}</div>
    ${next ? `<div style="font-size:22px;margin-top:10px">🔓 New rival unlocked: <b>${next.name}</b> the ${BREEDS[next.breed].name}!</div>` : ''}
    ${first && !RIVALS[i + 1] ? `<div style="font-size:24px;margin-top:10px">👑 You beat the Champion! ${esc(d.name)} is the top dog!</div>` : ''}
    <div class="row"><button class="go battle" onclick="startBattle(${i})">⚔️ Battle again</button><button class="go" onclick="dogPark()">🐾 Dog Park</button><button class="small" onclick="home()">🏠 Home</button></div></div>`;
  if (win) { sound('up'); confetti(['🏆', '⭐', '🐾', '🎉']); speak(`You win! ${opp.name} is taking a nap. ${d.name} got ${xp} experience points!`); }
  else speak(`Good try! ${d.name} got sleepy. Practice and feed ${d.name} to get stronger!`);
  setTimeout(() => levelUpPopup(d, { from, to: d.level }), 900);
}

// ================= GROWN-UPS =================
function grownups() {
  const p = P();
  const row = t => { const s = p.stats[t.id] || { right: 0, total: 0 }, pct = s.total ? Math.round(100 * s.right / s.total) : 0;
    const col = !s.total ? '#dfe6e9' : pct >= 80 ? '#00b894' : pct >= 60 ? '#fdcb6e' : '#e17055';
    return `<tr><td>${t.icon} ${t.name}</td><td>${s.total}</td><td>${s.total ? pct + '%' : '–'}</td><td>${bar(s.total ? pct : 0, 100, col)}</td><td>${level(t.id)}</td></tr>`; };
  const weak = ALL.filter(t => (p.stats[t.id] || {}).total >= 5).sort((a, b) => { const A = p.stats[a.id], B = p.stats[b.id]; return A.right / A.total - B.right / B.total; }).slice(0, 3);
  app.innerHTML = topbar('home()', `📊 Grown-ups: ${esc(p.name)}`) + `<div class="card">
    <p style="font-size:18px;margin-top:0">Accuracy counts first tries only (battle answers count too). Levels go up automatically as ${esc(p.name)} gets more right. Level 3 is about end-of-2nd-grade work.
    ${weak.length ? `<br><b>Good to practice next:</b> ${weak.map(t => t.icon + ' ' + t.name).join(', ')}` : ''}</p>
    <p style="font-size:18px"><b>Question level:</b> <select class="sel" onchange="P().levelOverride=+this.value;save();grownups()">
      ${[[0, 'Automatic'], [1, 'Always Level 1'], [2, 'Always Level 2'], [3, 'Always Level 3']].map(([v, l]) => `<option value="${v}" ${p.levelOverride === v ? 'selected' : ''}>${l}</option>`).join('')}</select></p>
    <table><tr><th>Math</th><th>Done</th><th>Right</th><th></th><th>Lvl</th></tr>${TOPICS.math.list.map(row).join('')}
    <tr><th style="padding-top:22px">Reading &amp; Writing</th><th></th><th></th><th></th><th></th></tr>${TOPICS.words.list.map(row).join('')}</table>
    <div class="row">
      <button class="small" onclick="backupPage('grownups()')">💾 Back up &amp; restore</button>
      <button class="small" onclick="if(confirm('Pick a new dog? Your current dog and its levels will be gone.')){P().dog=null;P().beaten=0;save();chooseDog();}">🐶 Choose a new dog</button>
      <button class="small" onclick="if(confirm('Erase ALL progress for this player (stars, dog, food, scores)?')){const n=P().name,a=P().avatar;store.profiles[store.cur]=newProfile(n,a);save();chooseDog();}">🗑️ Reset this player</button>
    </div></div>`;
}

// ================= BACK UP & RESTORE =================
// A backup code is "SQ1.<base64url JSON>.<checksum>". Codes are pasted in from outside, so everything
// in them is checked and rebuilt field by field before it touches the saved data.
const UNDO_KEY = KEY + '-undo';
let backupFrom = 'who()', incoming = null;
const checksum = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
function makeCode() {
  const bytes = new TextEncoder().encode(JSON.stringify({ at: Date.now(), profiles: store.profiles }));
  const b = btoa(Array.from(bytes, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `SQ1.${b}.${checksum(b)}`;
}
function readCode(text) {
  const m = /^SQ1\.([\w-]+)\.([a-z0-9]+)$/.exec(text.replace(/\s+/g, ''));
  if (!m || checksum(m[1]) !== m[2]) return null;
  try {
    const bin = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (!Array.isArray(d.profiles) || !d.profiles.length) return null;
    return { at: cleanNum(d.at, 8e15), profiles: store.profiles.map((_, i) => d.profiles[i] ? cleanProfile(d.profiles[i]) : null) };
  } catch (e) { return null; }
}
const cleanNum = (v, max = 1e6, min = 0) => Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
const cleanInt = (v, max, min) => Math.floor(cleanNum(v, max, min));
const cleanName = (v, other) => (typeof v === 'string' && v.trim().slice(0, 14)) || other;
function cleanProfile(o) {
  const p = newProfile(cleanName(o.name, 'Player'), AVATARS.includes(o.avatar) ? o.avatar : AVATARS[0]);
  if (p.name === 'Grown-up') p.name = 'Dad';
  ['stars', 'familyWins', 'familyPlayed'].forEach(k => p[k] = cleanInt(o[k]));
  p.beaten = cleanInt(o.beaten, RIVALS.length); p.levelOverride = cleanInt(o.levelOverride, 3);
  Object.keys(p.pantry).forEach(k => p.pantry[k] = cleanInt((o.pantry || {})[k]));
  ALL.forEach(t => { const s = (o.stats || {})[t.id]; if (s) { const total = cleanInt(s.total); p.stats[t.id] = { right: cleanInt(s.right, total), total }; } });
  if (o.week && /^\d{4}-\d\d-\d\d$/.test(o.week.id)) p.week = { id: o.week.id, stars: cleanInt(o.week.stars) };
  const d = o.dog;
  if (d && Object.keys(BREEDS).includes(d.breed)) {
    const b = d.bonus || {};
    p.dog = { breed: d.breed, name: cleanName(d.name, BREEDS[d.breed].name), level: cleanInt(d.level, MAX_LEVEL, 1), xp: cleanInt(d.xp), wins: cleanInt(d.wins),
      bonus: { energy: cleanNum(b.energy), power: cleanNum(b.power), speed: cleanNum(b.speed) } };
  }
  return p;
}
const hasProgress = p => !!(p.stars || p.dog || Object.keys(p.stats).length);
const progressText = p => hasProgress(p) ? `⭐ ${p.stars}${p.dog ? ` · 🐶 ${esc(p.dog.name)} Lv ${p.dog.level}` : ''}` : 'Nothing yet';
function backupPage(from) {
  if (from) backupFrom = from;
  hush(); incoming = null;
  app.innerHTML = topbar(backupFrom, '💾 Back up & restore') + `<div class="card">
    <div class="lbl" style="margin-top:0">Back up</div>
    <p class="btext">This code holds every player's progress on this device. Copy it and keep it somewhere safe, like Notes or a message to yourself. It includes the players' names.</p>
    <textarea id="bcode" class="code" readonly onclick="this.select()" aria-label="Backup code">${makeCode()}</textarea>
    <div class="row"><button class="go" onclick="copyCode(this)">📋 Copy code</button>${navigator.share ? '<button class="small" onclick="navigator.share({text:$(\'#bcode\').value}).catch(()=>{})">📤 Share</button>' : ''}</div></div>
    <div class="card"><div class="lbl" style="margin-top:0">Restore</div>
    <p class="btext">Paste a backup code here. You can check it before anything changes.</p>
    <textarea id="rcode" class="code" placeholder="SQ1..." autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Code to restore"></textarea>
    <div id="rmsg" class="btext" role="alert" style="color:#c0392b;font-weight:700"></div>
    <div class="row"><button class="go" onclick="checkCode()">Check code</button>${localStorage.getItem(UNDO_KEY) ? '<button class="small" onclick="undoRestore()">↩️ Undo last restore</button>' : ''}</div></div>`;
}
async function copyCode(btn) {
  const t = $('#bcode'); let ok = false;
  try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch (e2) {} }
  btn.textContent = ok ? '✅ Copied!' : 'Select the code and copy it';
}
function checkCode() {
  const c = readCode($('#rcode').value);
  if (!c) { $('#rmsg').textContent = "That code doesn't work. Make sure you copied all of it."; return; }
  incoming = c;
  app.innerHTML = topbar('backupPage()', 'Check the backup') + `<div class="card">
    <p class="btext" style="margin-top:0">${c.at ? `Saved on <b>${new Date(c.at).toLocaleString()}</b>. ` : ''}Pick who to restore. Their progress on this device will be <b>replaced</b>. Everyone else stays the same.</p>
    ${c.profiles.map((p, i) => p ? `<label class="rrow"><input type="checkbox" value="${i}" ${hasProgress(p) ? 'checked' : ''} onchange="restoreReady()"><span><b>${p.avatar} ${esc(p.name)}</b><br>
      Backup: ${progressText(p)}<br><small>On this device: ${esc(store.profiles[i].name)}, ${progressText(store.profiles[i])}</small></span></label>` : '').join('')}
    <div class="row"><button class="go" id="rgo" onclick="restore()">Restore</button><button class="small" onclick="backupPage()">Cancel</button></div></div>`;
  restoreReady();
}
const restorePicks = () => [...document.querySelectorAll('.rrow input:checked')].map(x => +x.value);
function restoreReady() { $('#rgo').disabled = !restorePicks().length; }
function restore() {
  const picks = restorePicks(); if (!incoming || !picks.length) return;
  localStorage.setItem(UNDO_KEY, JSON.stringify(store.profiles));
  picks.forEach(i => store.profiles[i] = incoming.profiles[i]);
  incoming = null; save(); who();
  modal('<div class="center" style="font-size:26px"><b>✅ Progress restored!</b><br><small>To go back, open Back up &amp; restore and tap Undo.</small></div>');
}
function undoRestore() {
  if (!confirm('Go back to the progress from before the last restore? Anything earned since then will be lost.')) return;
  store.profiles = JSON.parse(localStorage.getItem(UNDO_KEY)); save(); localStorage.removeItem(UNDO_KEY); who();
}

// ================= FAMILY BATTLE (2 players, 1 iPad, take turns) =================
const FAM_HP = 50;
let famSel = [];
function familySetup() {
  game = null; hush();
  const ready = store.profiles.map((p, i) => ({ p, i })).filter(x => x.p.dog);
  famSel = famSel.filter(i => store.profiles[i] && store.profiles[i].dog);
  if (ready.length < 2) {
    app.innerHTML = topbar('who()', '🤝 Family Battle') + `<div class="card center"><p style="font-size:24px">At least two players need a dog first!<br>Each player can pick a dog from the "Who's playing?" screen.</p><div class="row"><button class="go" onclick="who()">OK</button></div></div>`;
    return;
  }
  app.innerHTML = topbar('who()', '🤝 Family Battle') + `<div class="card">
    <p style="font-size:21px;margin-top:0">Pick <b>two players</b>. You take turns answering, and everyone gets questions at their own level. A right answer means your dog makes a move. A wrong answer just passes the turn. The first dog to run out of ⚡ takes a nap!</p>
    <div class="players">${ready.map(({ p, i }) => { const k = famSel.indexOf(i);
      return `<button class="player ${k >= 0 ? 'picked' : ''}" onclick="famPick(${i})">${k >= 0 ? `<span class="pickno">${k + 1}</span>` : ''}
        <div class="pav">${p.avatar}</div><div class="pname">${esc(p.name)}</div><div class="pdog">${dogSVG(p.dog.breed, { level: p.dog.level })}</div><div class="psub">${esc(p.dog.name)} · Lv ${p.dog.level}</div></button>`; }).join('')}</div>
    <div class="row"><button class="go battle" ${famSel.length === 2 ? '' : 'disabled style="opacity:.4"'} onclick="startFamily()">⚔️ Start Family Battle!</button></div></div>`;
}
function famPick(i) { const k = famSel.indexOf(i); if (k >= 0) famSel.splice(k, 1); else if (famSel.length < 2) famSel.push(i); familySetup(); }
function startFamily() {
  if (famSel.length !== 2) return;
  const mk = i => { const p = store.profiles[i], d = p.dog, st = dogStats(d);
    return { pi: i, name: d.name, owner: p.name, avatar: p.avatar, breed: d.breed, level: d.level, max: FAM_HP, hp: FAM_HP, power: st.power, streak: 0 }; };
  const f = [mk(famSel[0]), mk(famSel[1])];
  game = { mode: 'family', home: store.cur, f, me: f[0], opp: f[1], turn: rand(0, 1), streak: 0 };
  nextFamilyQ();
}
function nextFamilyQ() {
  store.cur = game.f[game.turn].pi;   // questions, levels and rewards use whoever's turn it is
  const t = pick(BATTLE_TOPICS);
  Object.assign(game, { t, q: t.gen(level(t.id)), tries: 0, input: '', order: [], locked: false, streak: game.f[game.turn].streak });
  renderQ();
}
function famNext() { if (!game || game.mode !== 'family' || !game.locked) return; game.turn = 1 - game.turn; nextFamilyQ(); }
const famDmg = (f, sup) => Math.max(3, Math.round((7 + f.power * 0.15) * (0.85 + Math.random() * 0.3) * (sup ? 1.6 : 1)));
function familyAnswer(val, el) {
  const q = game.q, ok = isRight(q, val), A = game.f[game.turn], B = game.f[1 - game.turn], p = P();
  const aKey = game.turn === 0 ? 'me' : 'opp', bKey = game.turn === 0 ? 'opp' : 'me';
  record(game.t.id, ok); game.locked = true;
  if (ok) {
    if (el) el.classList.add('right');
    A.streak++; game.streak = A.streak; addStar(p); const fd = rollFood(); p.pantry[fd]++; save();
    const sup = A.streak % 3 === 0, move = sup ? BREEDS[A.breed].move : pick(MOVES), dmg = famDmg(A, sup);
    B.hp -= dmg;
    fb(`${sup ? '💥 SUPER MOVE! ' : '✅ '}${esc(A.name)} used <b>${move}</b>! <span style="font-weight:400">+${FOODS[fd].e} for ${esc(A.owner)}</span>`, 'good');
    sound(sup ? 'up' : 'good'); speak(`${pick(PRAISE)} ${A.name} used ${move}!`); if (sup) confetti(['💥', '⭐', '🐾']);
    drawArena({ [aKey]: aKey === 'me' ? 'lunge-r' : 'lunge-l', [bKey]: 'hit', [bKey + 'Float']: `−${dmg} ⚡` });
    const qNow = q;
    setTimeout(() => { if (game && game.mode === 'family' && game.q === qNow) { if (B.hp <= 0) familyEnd(game.turn); else famNext(); } }, 1800);
    return;
  }
  A.streak = 0; game.streak = 0; if (el) el.classList.add('wrong'); sound('bad');
  const shown = revealAnswer(q);
  fb(`The answer is <b>${shown}</b>.${q.explain ? '<br><small>' + q.explain + '</small>' : ''}<br>Now it's ${B.avatar} ${esc(B.owner)}'s turn!<br><button class="go" onclick="famNext()">Next ➡️</button>`, 'bad');
  speak(`The answer is ${q.sayAnswer || shown}.`);
}
function familyEnd(wi) {
  if (!game || game.mode !== 'family') return;
  const W = game.f[wi], L = game.f[1 - wi], pw = store.profiles[W.pi], pl = store.profiles[L.pi];
  const ups = [[pw.dog, pw.dog.level], [pl.dog, pl.dog.level]];
  pw.familyWins = (pw.familyWins || 0) + 1;
  pw.familyPlayed = (pw.familyPlayed || 0) + 1; pl.familyPlayed = (pl.familyPlayed || 0) + 1;
  addXP(pw.dog, 30); addXP(pl.dog, 15);
  store.cur = game.home; save(); game = null;
  app.innerHTML = `<div class="card result" style="margin-top:20px"><h2>🏆 ${W.avatar} ${esc(W.owner)} wins!</h2>
    <div class="arena" style="margin:0 auto 10px;max-width:520px">
      <div class="fighter"><div class="owner">${W.avatar} ${esc(W.owner)}</div><div class="dogpic">${dogSVG(W.breed, { level: pw.dog.level, happy: true })}</div><div class="fname">${esc(W.name)}</div></div>
      <div class="vs">🎉</div>
      <div class="fighter"><div class="owner">${L.avatar} ${esc(L.owner)}</div><div class="dogpic">${dogSVG(L.breed, { level: pl.dog.level, sleep: true })}</div><div class="fname">${esc(L.name)}</div></div></div>
    <div style="font-size:24px">${esc(L.name)} is taking a happy nap. Great game, everyone!</div>
    <div style="font-size:22px;margin-top:10px">${esc(W.name)} +30 XP · ${esc(L.name)} +15 XP</div>
    <div class="row"><button class="go battle" onclick="startFamily()">🔁 Rematch</button><button class="go" onclick="familySetup()">🤝 New match</button><button class="small" onclick="who()">🏠 Players</button></div></div>`;
  sound('up'); confetti(['🏆', '⭐', '🐾', '🎉']); speak(`${W.owner} and ${W.name} win! Great game, everyone!`);
  setTimeout(() => ups.forEach(([d, from]) => levelUpPopup(d, { from, to: d.level })), 900);
}

// ================= FAMILY SCOREBOARD =================
function scoreboard() {
  const ps = store.profiles.map(p => ({ p, w: weekStars(p) }));
  if (!ps.some(x => x.p.stars || x.p.dog)) return '';
  const top = Math.max(...ps.map(x => x.w));
  const rows = [...ps].sort((a, b) => b.w - a.w || b.p.stars - a.p.stars).map(({ p, w }) => `<tr>
    <td>${w && w === top ? '👑 ' : ''}${p.avatar} ${esc(p.name)}</td><td><b>${w}</b></td><td>${p.stars}</td>
    <td>${p.dog ? `Lv ${p.dog.level}` : '–'}</td><td>${p.familyWins || 0}</td><td>${p.beaten || 0} / ${RIVALS.length}</td></tr>`).join('');
  return `<div class="card scoreboard"><div class="gtitle" style="font-size:26px">🏆 Family Scoreboard</div>
    <table><tr><th>Player</th><th>⭐ This week</th><th>⭐ All time</th><th>🐶 Dog</th><th>🤝 Family wins</th><th>🏞️ Dog Park</th></tr>${rows}</table>
    <div class="gkey" style="text-align:center">The weekly stars start over every Monday.</div></div>`;
}

document.addEventListener('keydown', e => {
  if (!game || !game.q || game.q.type !== 'num' || !$('#numval')) return;
  if (/^\d$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter') key('ok');
});
if ('speechSynthesis' in window) speechSynthesis.getVoices();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
who();
