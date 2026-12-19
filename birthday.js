/* =========================================================
   MERI JAAN — ABDUL REHMAN ❤️  |  script.js
   ========================================================= */
(() => {
'use strict';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => Math.random() * (b - a) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   SOUND EFFECTS (WebAudio, no files needed)
--------------------------------------------------------- */
let ac;
function tone(freq, dur = .18, type = 'sine', vol = .07, delay = 0) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    o.connect(g); g.connect(ac.destination);
    const t = ac.currentTime + delay;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.start(t); o.stop(t + dur + .02);
  } catch (e) {}
}
const sfx = {
  tap:   () => tone(660, .08, 'triangle', .05),
  chime: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .35, 'sine', .06, i * .09)),
  heart: () => { tone(523, .14, 'sine', .07); tone(659, .2, 'sine', .07, .12); },
  pop:   () => tone(880, .1, 'square', .03),
  win:   () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .4, 'triangle', .07, i * .11)),
  whoosh:() => tone(300, .3, 'sawtooth', .02)
};

/* ---------------------------------------------------------
   CONFETTI / FIREWORKS CANVAS
--------------------------------------------------------- */
const cv = $('#confetti'), cx = cv.getContext('2d');
let parts = [], raf = null, W = 0, H = 0, DPR = 1;
function resizeCanvases() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  [cv, bg].forEach(c => { c.width = W * DPR; c.height = H * DPR; c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0); });
}
const COLORS = ['#f6e3a8', '#d9b66a', '#ffffff', '#c1121f', '#7a1230', '#1d3a8a', '#ff4d6a'];

function burst(x, y, n = 90, power = 9) {
  if (reduceMotion) n = Math.floor(n / 3);
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), s = rand(2, power);
    parts.push({ k: Math.random() < .25 ? 'heart' : 'conf', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - rand(2, 6),
      g: .16, r: rand(0, 6), vr: rand(-.3, .3), w: rand(6, 12), h: rand(4, 8), life: rand(90, 160), c: pick(COLORS), sz: rand(12, 22) });
  }
  loop();
}
function firework(x, y) {
  const c = pick(['#f6e3a8', '#ff4d6a', '#7fa6ff', '#ffd166']);
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2, s = rand(2, 6.5);
    parts.push({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .05, life: rand(50, 90), c, sz: rand(1.5, 3) });
  }
  sfx.pop(); loop();
}
function rain(ms = 3000) {
  const end = performance.now() + ms;
  (function drop() {
    if (performance.now() > end) return;
    for (let i = 0; i < 4; i++) parts.push({ k: 'conf', x: rand(0, W), y: -10, vx: rand(-1, 1), vy: rand(2, 5), g: .02,
      r: rand(0, 6), vr: rand(-.2, .2), w: rand(6, 11), h: rand(4, 7), life: rand(150, 260), c: pick(COLORS), sz: 14 });
    loop(); requestAnimationFrame(drop);
  })();
}
function loop() { if (!raf) raf = requestAnimationFrame(tick); }
function tick() {
  cx.clearRect(0, 0, W, H);
  parts = parts.filter(p => p.life > 0 && p.y < H + 40);
  for (const p of parts) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life--;
    const alpha = Math.min(1, p.life / 40);
    cx.globalAlpha = alpha;
    if (p.k === 'conf') {
      p.r += p.vr; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
    } else if (p.k === 'heart') {
      cx.font = p.sz + 'px serif'; cx.fillStyle = '#ff4d6a'; cx.fillText('❤', p.x, p.y);
    } else {
      cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 8;
      cx.beginPath(); cx.arc(p.x, p.y, p.sz, 0, 7); cx.fill(); cx.shadowBlur = 0;
    }
  }
  cx.globalAlpha = 1;
  raf = parts.length ? requestAnimationFrame(tick) : null;
  if (!parts.length) cx.clearRect(0, 0, W, H);
}
function celebrate() {
  burst(W / 2, H / 2, 140, 12);
  burst(W * .2, H * .6, 70, 9);
  burst(W * .8, H * .6, 70, 9);
  rain(2600);
}

/* ---------------------------------------------------------
   BACKGROUND SPARKLES + SNOW
--------------------------------------------------------- */
const bg = $('#bgfx'), bx = bg.getContext('2d');
let dust = [];
function initDust() {
  dust = Array.from({ length: window.innerWidth < 600 ? 45 : 85 }, () => ({
    x: rand(0, W), y: rand(0, H), r: rand(.6, 2.4), vy: rand(.15, .6), vx: rand(-.2, .2),
    tw: rand(0, 6), gold: Math.random() < .6 }));
}
function bgTick() {
  bx.clearRect(0, 0, W, H);
  for (const d of dust) {
    d.y += d.vy; d.x += d.vx + Math.sin(d.tw) * .15; d.tw += .03;
    if (d.y > H + 5) { d.y = -5; d.x = rand(0, W); }
    const a = .35 + Math.sin(d.tw * 2) * .35;
    bx.globalAlpha = Math.max(.1, a);
    bx.fillStyle = d.gold ? '#f6e3a8' : '#ffffff';
    bx.shadowColor = d.gold ? '#d9b66a' : '#fff'; bx.shadowBlur = d.gold ? 8 : 3;
    bx.beginPath(); bx.arc(d.x, d.y, d.r, 0, 7); bx.fill();
  }
  bx.globalAlpha = 1; bx.shadowBlur = 0;
  requestAnimationFrame(bgTick);
}

/* ---------------------------------------------------------
   FLOATING HEARTS & BALLOONS
--------------------------------------------------------- */
const floaters = $('#floaters'), balloonsEl = $('#balloons');
const HEART_COLORS = ['#c1121f', '#ff4d6a', '#7a1230', '#d9b66a', '#e0425c'];
function spawnHeart(x) {
  if (floaters.childElementCount > 26) return;
  const el = document.createElement('div');
  const s = rand(12, 30);
  el.className = 'float-heart';
  el.style.cssText = `left:${x ?? rand(0, 100)}${x == null ? '%' : 'px'};width:${s}px;height:${s}px;--c:${pick(HEART_COLORS)};--d:${rand(7, 12)}s;--x:${rand(-60, 60)}px`;
  el.innerHTML = '<svg><use href="#heartfill"/></svg>';
  floaters.appendChild(el);
  setTimeout(() => el.remove(), 13000);
}
setInterval(() => { if (!document.hidden) spawnHeart(); }, 900);
function heartsBurst(n = 24) { for (let i = 0; i < n; i++) setTimeout(() => spawnHeart(), i * 70); }
function launchBalloons(n = 14) {
  const cols = ['#7a1230', '#1d3a8a', '#d9b66a', '#c1121f', '#0b1740', '#a3173f'];
  for (let i = 0; i < n; i++) setTimeout(() => {
    const b = document.createElement('div');
    b.className = 'balloon';
    b.style.cssText = `left:${rand(2, 92)}%;--w:${rand(40, 70)}px;--bc:${pick(cols)};--d:${rand(9, 15)}s;--sway:${rand(-40, 40)}px`;
    balloonsEl.appendChild(b);
    setTimeout(() => b.remove(), 16000);
  }, i * 220);
}

/* ---------------------------------------------------------
   MUSIC
--------------------------------------------------------- */
const bgm = $('#bgm'), musicBox = $('#music'), musicToggle = $('#musicToggle'), muteBtn = $('#muteBtn');
let musicStarted = false;
bgm.volume = .65;
function startMusic() {
  if (musicStarted) return;
  musicStarted = true;
  const p = bgm.play();
  if (p && p.catch) p.catch(() => { musicStarted = false; });
}
['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, startMusic, { once: true, passive: true }));
bgm.addEventListener('play', () => musicBox.classList.add('playing'));
bgm.addEventListener('pause', () => musicBox.classList.remove('playing'));
musicToggle.addEventListener('click', e => {
  e.stopPropagation(); musicStarted = true;
  if (bgm.paused) bgm.play().catch(() => {}); else bgm.pause();
});
muteBtn.addEventListener('click', e => {
  e.stopPropagation();
  bgm.muted = !bgm.muted;
  muteBtn.textContent = bgm.muted ? '🔇' : '🔊';
});

/* ---------------------------------------------------------
   PAGE NAVIGATION
--------------------------------------------------------- */
const pages = $$('.page'), dotsEl = $('#dots'), backBtn = $('#backBtn'), nextBtn = $('#nextBtn');
let cur = 0, navLock = false;
pages.forEach((_, i) => {
  const d = document.createElement('i');
  d.addEventListener('click', () => go(i));
  dotsEl.appendChild(d);
});
function go(n) {
  if (n < 0 || n >= pages.length || n === cur || navLock) return;
  navLock = true;
  const old = pages[cur];
  old.classList.remove('active');
  old.classList.toggle('exit-left', n > cur);
  cur = n;
  const pg = pages[cur];
  pg.scrollTop = 0;
  pg.classList.remove('exit-left');
  pg.classList.add('active');
  $$('i', dotsEl).forEach((d, i) => d.classList.toggle('on', i === cur));
  backBtn.disabled = cur === 0;
  nextBtn.disabled = cur === pages.length - 1;
  sfx.whoosh();
  onEnter(cur);
  setTimeout(() => { navLock = false; }, 600);
}
const next = () => go(cur + 1), prev = () => go(cur - 1);
backBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', next);
$$('[data-next]').forEach(b => b.addEventListener('click', () => { sfx.heart(); next(); }));
window.addEventListener('keydown', e => {
  if (!$('#lightbox').classList.contains('hidden')) return;
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft') prev();
});
function onEnter(i) {
  heartsBurst(10);
  if (i === 1) { setTimeout(() => launchBalloons(8), 400); }
  if (i === 2 && !quizState.started) startQuiz();
  if (i === 3 && !puz.inited) initPuzzle();
}

/* ---------------------------------------------------------
   PAGE 1 — CALENDAR
--------------------------------------------------------- */
(function buildCalendar() {
  const year = new Date().getFullYear();
  $('#calTitle').textContent = 'December ' + year;
  const grid = $('#calGrid');
  const first = new Date(year, 11, 1).getDay();
  for (let i = 0; i < first; i++) grid.insertAdjacentHTML('beforeend', '<span class="empty"></span>');
  for (let d = 1; d <= 31; d++) {
    const s = document.createElement('span');
    s.textContent = d;
    const dow = new Date(year, 11, d).getDay();
    if (dow === 0) s.classList.add('sun');
    if (d === 15) {
      s.classList.add('special');
      s.innerHTML = `${d}<em class="special-ribbon">THE SPECIAL DAY</em>`;
      for (let k = 0; k < 6; k++) {
        const h = document.createElement('i');
        h.className = 'mini-heart'; h.textContent = '❤';
        h.style.cssText = `left:${rand(-30, 90)}%;top:${rand(-60, 100)}%;animation-delay:${rand(0, 2)}s;font-style:normal`;
        s.appendChild(h);
      }
    }
    grid.appendChild(s);
  }
})();
$('#openSurprise').addEventListener('click', () => {
  sfx.chime();
  burst(W / 2, H * .6, 80, 9);
  setTimeout(next, 700);
});

/* ---------------------------------------------------------
   PAGE 2 — CAKE
--------------------------------------------------------- */
let blown = false;
async function blowCandles() {
  if (blown) return;
  blown = true;
  const cs = $$('.candle');
  for (const c of cs) { c.classList.add('out'); sfx.pop(); await wait(160); }
  $('#cakeHint').textContent = 'Wooohooo! Wish maang li na? 🥹✨';
  $('#blowBtn').style.display = 'none';
  sfx.win();
  const cr = $('#cake').getBoundingClientRect();
  for (let i = 0; i < 7; i++) setTimeout(() => firework(rand(W * .1, W * .9), rand(H * .1, H * .45)), i * 380);
  burst(cr.left + cr.width / 2, cr.top, 120, 11);
  rain(3500); launchBalloons(12); heartsBurst(22);
  setTimeout(() => {
    const m = $('#cakeMsg'); m.classList.add('show');
    m.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 1400);
}
$('#blowBtn').addEventListener('click', blowCandles);
$('#candles').addEventListener('click', blowCandles);

/* ---------------------------------------------------------
   PAGE 3 — QUIZ
--------------------------------------------------------- */
const QUIZ = [
  { q: 'Agar aap ki Mikku aap se naraz ho jaye, toh usay sab se pehle kya chahiye hota hai?',
    a: ['Aap ka pyaar aur attention ❤️', 'Aap ki ek cute si hug 🥹', 'Aap ka manana aur sorry', 'Teeno cheezein! 😂'], fav: 3 },
  { q: 'Aap ki Mikku ki favourite feeling kya hai?',
    a: ['Aap ke saath baat karna', 'Aap ki awaaz sunna', 'Aap ke saath waqt guzarna', 'Aap ke kareeb hona ❤️'], fav: 3 },
  { q: 'Agar aap ki Mikku kahe "Mujhe aap se baat nahi karni", toh aap kya karein ge?',
    a: ['Theek hai keh kar chale jayein 😂', 'Pyaar se manayein', 'Ek cute sa message karein', 'Jab tak na maanay, manatay rahein 🥺'], fav: 3 },
  { q: 'Aap ki Mikku ko aap se sab se zyada kya chahiye?',
    a: ['Expensive gifts', 'Time, attention aur loyalty', 'Sirf shopping 😂', 'Aap ka endless pyaar ❤️'], fav: 1 },
  { q: 'Agar aap ki Mikku ko aap ki yaad aaye toh?',
    a: ['Aap ko message kare', 'Aap ko call kare', 'Aap ki pictures dekhe', 'Yeh sab kare aur phir bhi kahe ke miss nahi kar rahi 😂'], fav: 3 },
  { q: 'Hamari larai ke baad sab se pehle kisay manana chahiye?',
    a: ['Aap ko apni Mikku ko', 'Mikku ko aap ko', 'Dono ko ek doosray ko', 'Ego ko side par rakh kar dono ko ❤️'], fav: 3 },
  { q: 'Agar aap ki Mikku ko ek wish milay, toh woh kya maangay gi?',
    a: ['Bohat saaray gifts', 'Aap ke saath bohat saara waqt', 'Hamesha aap ki khushi', 'A lifetime of love with you ❤️'], fav: 3 },
  { q: 'Aap ki Mikku ko aap ki kaunsi baat sab se zyada pasand hai?',
    a: ['Aap ki smile', 'Aap ki awaaz', 'Aap ka care karna', 'Aap ka usay special feel karwana 🥹'], fav: 3 },
  { q: 'Agar aap ki Mikku aap ko kahe "Aaj mujhe bohat pyaar chahiye", toh?',
    a: ['Busy hoon 😂', 'Baad mein', 'Jitna chahiye utna pyaar ❤️', 'Endless hugs and kisses!'], fav: 2 },
  { q: 'Aap ki Mikku ki life mein aap ki jagah kya hai?',
    a: ['Just a normal person', 'A very special person', 'Meri jaan, mera sukoon aur meri favourite person ❤️', 'Iska jawab sirf dil jaanta hai!'], fav: 2 }
];
const REACT_MATCH = ['Aww! Aap toh mujhe bohat acha jaante hain 🥹❤️', 'Bilkul sahi, meri jaan! 💖', 'Dil jeet liya aap ne! ✨', 'Yehi toh main sochti thi! 🥰'];
const REACT_OTHER = ['Hehe cute answer! 😂❤️', 'Chalo, aap ka answer bhi pyara hai 🥹', 'Hmm, interesting! Phir bhi aap meri jaan hain ❤️', 'Mikku muskura rahi hai 😊'];
const quizState = { i: 0, score: 0, started: false, lock: false };
function startQuiz() {
  Object.assign(quizState, { i: 0, score: 0, started: true, lock: false });
  $('#quiz').classList.remove('hidden'); $('#quizEnd').classList.add('hidden');
  renderQ();
}
function renderQ() {
  const { i } = quizState, item = QUIZ[i];
  $('#qCount').textContent = `Question ${i + 1} / ${QUIZ.length}`;
  $('#quizBar').style.width = (i / QUIZ.length * 100) + '%';
  const qt = $('#qText'); qt.textContent = item.q; qt.style.animation = 'none'; void qt.offsetWidth; qt.style.animation = '';
  const box = $('#answers'); box.innerHTML = ''; box.classList.remove('locked');
  const r = $('#reaction'); r.classList.remove('show'); r.textContent = '';
  item.a.forEach((txt, idx) => {
    const b = document.createElement('button');
    b.className = 'ans'; b.textContent = txt;
    b.addEventListener('click', () => answer(idx, b));
    box.appendChild(b);
  });
  quizState.lock = false;
}
async function answer(idx, btn) {
  if (quizState.lock) return;
  quizState.lock = true;
  const item = QUIZ[quizState.i];
  const match = idx === item.fav;
  if (match) quizState.score++;
  btn.classList.add('picked');
  $$('.ans', $('#answers'))[item.fav].classList.add('fav');
  $('#answers').classList.add('locked');
  const r = $('#reaction'); r.textContent = pick(match ? REACT_MATCH : REACT_OTHER); r.classList.add('show');
  sfx.heart();
  const rc = btn.getBoundingClientRect();
  if (match) burst(rc.left + rc.width / 2, rc.top, 35, 7);
  heartsBurst(6);
  await wait(1700);
  quizState.i++;
  if (quizState.i >= QUIZ.length) return endQuiz();
  renderQ();
}
function endQuiz() {
  $('#quizBar').style.width = '100%';
  $('#quiz').classList.add('hidden'); $('#quizEnd').classList.remove('hidden');
  const s = quizState.score;
  $('#score').textContent = `${s}/${QUIZ.length}`;
  $('#scoreMsg').textContent = s >= 8 ? 'Wow! Aap toh apni Mikku ko bohat acha jaante hain! 🥹❤️'
    : s >= 5 ? 'Bohat acha! Thora aur jaan lein ge toh perfect ho jayein ge 😘'
    : 'Koi baat nahi, aap ki Mikku aap ko roz naye tareeqe se sikha de gi 😂❤️';
  sfx.win(); celebrate();
}
$('#quizRetry').addEventListener('click', startQuiz);

/* ---------------------------------------------------------
   PAGE 4 — SLIDING PUZZLE
--------------------------------------------------------- */
const HEART_IMG = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#1d3a8a"/><stop offset=".6" stop-color="#0b1740"/><stop offset="1" stop-color="#2a0712"/></radialGradient>
    <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a76"/><stop offset=".55" stop-color="#c1121f"/><stop offset="1" stop-color="#6e0d25"/></linearGradient>
    <linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#b8923f"/></linearGradient>
  </defs>
  <rect width="300" height="300" fill="url(#bg)"/>
  <g fill="#f6e3a8">
    <circle cx="30" cy="40" r="2"/><circle cx="255" cy="30" r="2.6"/><circle cx="270" cy="120" r="1.8"/><circle cx="25" cy="140" r="2.2"/>
    <circle cx="60" cy="260" r="2.4"/><circle cx="240" cy="270" r="2"/><circle cx="150" cy="22" r="1.8"/><circle cx="285" cy="230" r="1.6"/>
    <circle cx="14" cy="220" r="1.7"/><circle cx="100" cy="285" r="1.8"/><circle cx="200" cy="14" r="1.6"/>
  </g>
  <path d="M150 262 C60 190 52 128 82 98 C110 70 140 84 150 108 C160 84 190 70 218 98 C248 128 240 190 150 262Z" fill="url(#hg)" stroke="url(#gd)" stroke-width="7"/>
  <path d="M104 112 C118 100 134 106 138 120" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>
  <text x="150" y="168" text-anchor="middle" font-family="Georgia,serif" font-size="34" font-style="italic" fill="url(#gd)">A &amp; M</text>
  <text x="150" y="196" text-anchor="middle" font-family="Georgia,serif" font-size="13" letter-spacing="3" fill="#f6e3a8">FOREVER</text>
  <path d="M40 70 C30 60 36 50 44 54 C52 50 58 60 48 70Z" fill="#c1121f" transform="translate(-2 0)"/>
  <path d="M250 190 C240 180 246 170 254 174 C262 170 268 180 258 190Z" fill="#d9b66a"/>
  <path d="M236 70 C230 64 234 58 239 60 C244 58 248 64 242 70Z" fill="#ff4d6a"/>
  <path d="M52 200 C46 194 50 188 55 190 C60 188 64 194 58 200Z" fill="#ff4d6a"/>
  <rect x="3" y="3" width="294" height="294" rx="6" fill="none" stroke="url(#gd)" stroke-width="3"/>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();
const puz = { inited: false, board: [], moves: 0, solved: false };
const puzEl = $('#puzzle');
const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8];
function initPuzzle() {
  puz.inited = true;
  $('#preview').style.backgroundImage = HEART_IMG;
  shufflePuzzle();
}
function neighbors(i) {
  const r = Math.floor(i / 3), c = i % 3, n = [];
  if (r > 0) n.push(i - 3); if (r < 2) n.push(i + 3);
  if (c > 0) n.push(i - 1); if (c < 2) n.push(i + 1);
  return n;
}
function shufflePuzzle() {
  // random walk from the solved state => always solvable
  let b = SOLVED.slice(), blank = 8, last = -1;
  for (let k = 0; k < 160; k++) {
    const opts = neighbors(blank).filter(n => n !== last);
    const t = pick(opts);
    b[blank] = b[t]; b[t] = 8; last = blank; blank = t;
  }
  if (b.every((v, i) => v === i)) return shufflePuzzle();
  puz.board = b; puz.moves = 0; puz.solved = false;
  $('#puzWin').classList.add('hidden');
  renderPuzzle();
}
function restartPuzzle() { shufflePuzzle(); }
function renderPuzzle() {
  puzEl.innerHTML = '';
  puzEl.classList.toggle('solved', puz.solved);
  puz.board.forEach((v, i) => {
    const t = document.createElement('button');
    t.className = 'tile';
    t.setAttribute('aria-label', v === 8 ? 'empty' : 'piece ' + (v + 1));
    if (v === 8 && !puz.solved) { t.classList.add('blank'); }
    else {
      t.style.backgroundImage = HEART_IMG;
      t.style.backgroundPosition = `${(v % 3) * 50}% ${Math.floor(v / 3) * 50}%`;
      t.dataset.n = v + 1;
    }
    t.addEventListener('click', () => moveTile(i));
    puzEl.appendChild(t);
  });
  const placed = puz.board.filter((v, i) => v !== 8 && v === i).length;
  const pct = puz.solved ? 100 : Math.round(placed / 8 * 100);
  $('#moves').textContent = puz.moves;
  $('#prog').textContent = pct + '%';
  $('#puzBar').style.width = pct + '%';
}
function moveTile(i) {
  if (puz.solved) return;
  const blank = puz.board.indexOf(8);
  if (!neighbors(blank).includes(i)) return;
  puz.board[blank] = puz.board[i]; puz.board[i] = 8;
  puz.moves++; sfx.tap();
  puz.solved = puz.board.every((v, k) => v === k);
  renderPuzzle();
  if (puz.solved) {
    sfx.win(); celebrate(); heartsBurst(30);
    setTimeout(() => { const w = $('#puzWin'); w.classList.remove('hidden'); w.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 900);
  }
}
$('#shuffleBtn').addEventListener('click', shufflePuzzle);
$('#restartBtn').addEventListener('click', restartPuzzle);

/* ---------------------------------------------------------
   PAGE 5 — GALLERY + LIGHTBOX
--------------------------------------------------------- */
const CAPTIONS = ['A beautiful moment ❤️', 'My favourite memories', 'Little moments, big feelings', 'Forever special', 'My favourite person',
  'A beautiful moment ❤️', 'Little moments, big feelings', 'Forever special', 'My favourite memories', 'My favourite person'];
const PHOTOS = Array.from({ length: 10 }, (_, i) => `${i + 1}.jpg`);
const PH_FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#0b1740"/><text x="200" y="215" text-anchor="middle" font-size="90">❤️</text></svg>`);
let lbIndex = 0;
(function buildGallery() {
  const g = $('#gallery');
  PHOTOS.forEach((src, i) => {
    const f = document.createElement('figure');
    f.className = 'shot'; f.style.animationDelay = (i * .08) + 's';
    f.innerHTML = `<div class="ph"></div><div class="cap">${CAPTIONS[i]}</div>`;
    const ph = $('.ph', f);
    const probe = new Image();
    probe.onload = () => { ph.style.backgroundImage = `url("${src}")`; };
    probe.onerror = () => { f.classList.add('missing'); ph.textContent = '❤️'; };
    probe.src = src;
    f.addEventListener('click', () => openLB(i));
    g.appendChild(f);
  });
})();
const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
function showLB() {
  lbImg.style.opacity = 0;
  setTimeout(() => {
    lbImg.onerror = () => { lbImg.onerror = null; lbImg.src = PH_FALLBACK; };
    lbImg.src = PHOTOS[lbIndex]; lbImg.alt = 'Memory ' + (lbIndex + 1);
    lbCap.textContent = CAPTIONS[lbIndex] + `  (${lbIndex + 1}/10)`;
    lbImg.style.opacity = 1;
  }, 180);
}
function openLB(i) { lbIndex = i; lb.classList.remove('hidden'); showLB(); sfx.tap(); }
const lbNext = () => { lbIndex = (lbIndex + 1) % PHOTOS.length; showLB(); };
const lbPrev = () => { lbIndex = (lbIndex - 1 + PHOTOS.length) % PHOTOS.length; showLB(); };
$('#lbNext').addEventListener('click', lbNext);
$('#lbPrev').addEventListener('click', lbPrev);
$('#lbClose').addEventListener('click', () => lb.classList.add('hidden'));
lb.addEventListener('click', e => { if (e.target === lb) lb.classList.add('hidden'); });
window.addEventListener('keydown', e => {
  if (lb.classList.contains('hidden')) return;
  if (e.key === 'Escape') lb.classList.add('hidden');
  if (e.key === 'ArrowRight') lbNext();
  if (e.key === 'ArrowLeft') lbPrev();
});
let tx = 0;
lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 50) dx < 0 ? lbNext() : lbPrev();
}, { passive: true });

/* ---------------------------------------------------------
   PAGE 6 — ENVELOPE + LETTER
--------------------------------------------------------- */
let envOpened = false;
$('#seal').addEventListener('click', openEnvelope);
$('#envelope').addEventListener('click', openEnvelope);
async function openEnvelope() {
  if (envOpened) return;
  envOpened = true;
  $('#envelope').classList.add('open');
  $('#envHint').style.opacity = 0;
  sfx.chime();
  const r = $('#envelope').getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 60, 6);
  await wait(2100);
  const scene = $('#envScene'); scene.classList.add('gone');
  await wait(700);
  scene.style.display = 'none';
  const letter = $('#letter'); letter.classList.remove('hidden');
  $$('#letterBody > *').forEach((el, i) => { el.style.animationDelay = (1 + i * .55) + 's'; });
  $('#letter').closest('.page').scrollTop = 0;
  heartsBurst(20);
}
$('#acceptBtn').addEventListener('click', () => {
  const r = $('#reply'); r.classList.remove('hidden');
  r.innerHTML = '<span class="script" style="font-size:clamp(26px,7vw,34px);color:var(--gold-light)">YAYYYYY! Aap ki Mikku ki smile wapas aa gayi! ❤️</span>';
  sfx.win(); celebrate(); heartsBurst(30); launchBalloons(8);
  r.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
$('#hugBtn').addEventListener('click', () => {
  $('#hugOverlay').classList.remove('hidden');
  sfx.heart(); heartsBurst(24);
});
$('#hugClose').addEventListener('click', () => $('#hugOverlay').classList.add('hidden'));
$('#hugOverlay').addEventListener('click', e => { if (e.target.id === 'hugOverlay') e.currentTarget.classList.add('hidden'); });

/* ---------------------------------------------------------
   PAGE 7 — GIFT + FINALE
--------------------------------------------------------- */
let giftOpened = false;
async function openGift() {
  if (giftOpened) return;
  giftOpened = true;
  const gift = $('#gift');
  gift.classList.add('opened');
  $('#giftBtn').style.display = 'none';
  sfx.chime();
  const r = gift.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 160, 14);
  launchBalloons(16); heartsBurst(36);
  await wait(900);
  for (let i = 0; i < 6; i++) setTimeout(() => firework(rand(W * .1, W * .9), rand(H * .1, H * .5)), i * 300);
  rain(4000);
  await wait(1100);
  $('#giftStage').classList.add('gone');
  await wait(600);
  $('#giftStage').style.display = 'none';
  $('#finale').classList.remove('hidden');
  $('#finale').closest('.page').scrollTop = 0;
  sfx.win();
}
$('#giftBtn').addEventListener('click', openGift);
$('#gift').addEventListener('click', openGift);
$('#againBtn').addEventListener('click', () => { celebrate(); launchBalloons(14); heartsBurst(30); sfx.win(); });
$('#startBtn').addEventListener('click', () => go(0));

/* ---------------------------------------------------------
   INIT
--------------------------------------------------------- */
window.addEventListener('resize', () => { resizeCanvases(); });
resizeCanvases(); initDust(); bgTick();
$$('i', dotsEl)[0].classList.add('on');
backBtn.disabled = true;
heartsBurst(8);
})();
