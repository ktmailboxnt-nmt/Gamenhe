// Khởi động: canvas, tỉ lệ màn hình, tải hình, điều khiển, lưu game, vòng lặp.
import { loadMeta, needKeys, need } from './assets.js';
import { setCtx, ctx, V, clearHits, findHit, text, bar, FT } from './gfx.js';
import { SLOTS, MAPS, MONSTERS, BOSSES, SKILLS } from './data.js';
import { makeItem, setNextId, getNextId, computeStats } from './items.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { render, heroLooks } from './render.js';

const SAVE_KEY = 'gamenhe_save_v1';
const canvas = document.getElementById('game');
setCtx(canvas.getContext('2d'));
let scale = 1, dpr = 1;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  scale = Math.min(w / 1600, h / 740);
  V.W = w / scale; V.H = h / scale;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
}
window.addEventListener('resize', resize);
resize();

// ---------- Lưu / tải ----------
function newState() {
  const st = {
    v: 1, name: 'Chiến Binh', lv: 1, exp: 0, gold: 0, stones: 5, protect: 0, hpPot: 20, mpPot: 10,
    bag: [], eq: Object.fromEntries(SLOTS.map((s) => [s, null])), shards: {}, souls: {}, setSeen: {},
    settings: { salvage: { thuong: true, tot: true, hiem: false, suthi: false }, quick: { thuong: true, tot: true, hiem: true, suthi: false }, potAt: 0.4, autoEquip: true },
    auto: true, autoPot: true, map: 'rung', kills: 0, bossKills: 0, playTime: 0,
  };
  st.eq.weapon = makeItem(1, 'thuong', 'weapon');
  st.eq.chest = makeItem(1, 'thuong', 'chest');
  return st;
}
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const st = JSON.parse(raw);
      const def = newState();
      for (const k in def) if (st[k] === undefined) st[k] = def[k];
      for (const k in def.settings) if (st.settings[k] === undefined) st.settings[k] = def.settings[k];
      for (const s of SLOTS) if (st.eq[s] === undefined) st.eq[s] = null;
      let mx = 0;
      for (const it of [...st.bag, ...Object.values(st.eq)]) if (it && it.id > mx) mx = it.id;
      setNextId(mx + 1);
      return st;
    }
  } catch (e) { console.warn('Không đọc được dữ liệu lưu', e); }
  return newState();
}
let G = null, ui = null;
function save() {
  if (!G) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.st)); } catch (e) { /* bộ nhớ không cho lưu */ }
}
setInterval(save, 8000);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
window.addEventListener('pagehide', save);

// ---------- Điều khiển ----------
const pointers = new Map(); // id -> vai trò
const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
function toLogical(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; }
let phase = 'loading';
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  const p = toLogical(e);
  if (phase === 'title') { startGame(); return; }
  if (phase !== 'play') return;
  const hz = findHit(p.x, p.y);
  if (hz) {
    if (hz.hold === 'attack') { G.input.attack = true; pointers.set(e.pointerId, 'attack'); }
    else { hz.fn(); pointers.set(e.pointerId, 'ui'); }
    return;
  }
  if (!ui.screen && p.x < V.W * 0.5 && !joy.active) {
    Object.assign(joy, { active: true, id: e.pointerId, ox: p.x, oy: p.y, dx: 0, dy: 0 });
    pointers.set(e.pointerId, 'joy');
  }
}, { passive: false });
canvas.addEventListener('pointermove', (e) => {
  if (pointers.get(e.pointerId) !== 'joy') return;
  const p = toLogical(e);
  let dx = p.x - joy.ox, dy = p.y - joy.oy;
  const d = Math.hypot(dx, dy), max = 80;
  if (d > max) { dx = dx / d * max; dy = dy / d * max; }
  joy.dx = dx; joy.dy = dy;
  if (d > 12) { G.input.moving = true; G.input.mx = dx / Math.max(d, 1); G.input.my = dy / Math.max(d, 1); }
  else G.input.moving = false;
});
function release(e) {
  const role = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (role === 'joy') { joy.active = false; G.input.moving = false; }
  if (role === 'attack') G.input.attack = false;
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (phase === 'title') { startGame(); return; }
  if (phase !== 'play') return;
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === 'j' || k === ' ') G.input.attack = true;
  if ('1234'.includes(k)) G.useSkill(+k - 1);
  if (k === 'q') G.usePotion('hp');
  if (k === 'e') G.usePotion('mp');
  if (k === 't') G.st.auto = !G.st.auto;
  if (k === 'i' || k === 'b') ui.open('bag');
  if (k === 'u') ui.open('enhance');
  if (k === 'm') ui.open('map');
  if (k === 'escape') ui.screen = null;
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase(); keys.delete(k);
  if (k === 'j' || k === ' ') G.input.attack = false;
});
function keyMove() {
  if (joy.active) return;
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  G.input.moving = !!(x || y);
  if (x || y) { const d = Math.hypot(x, y); G.input.mx = x / d; G.input.my = y / d; }
}

// ---------- Tải ----------
let progress = 0, loadErr = null;
async function boot() {
  try {
    await loadMeta();
    progress = 0.15;
    const st = loadState();
    const looks = heroLooks(st.eq).L;
    const m = MAPS.find((x) => x.id === st.map) || MAPS[0];
    const keysNeeded = [...Object.values(looks).filter(Boolean), ...m.mobs.map((k) => MONSTERS[k].spr), BOSSES[m.boss].spr];
    const groups = [...new Set(keysNeeded)];
    let done = 0;
    const total = groups.length + 1;
    await Promise.all([
      ...groups.map((k) => needKeys([k]).then(() => { done++; progress = 0.15 + 0.85 * done / total; })),
      need('tiles_' + m.tiles).then(() => { done++; progress = 0.15 + 0.85 * done / total; }),
    ]);
    // tải sẵn nhóm hình giáp khác ở nền
    ['h_leather', 'h_chain', 'h_plate', 'h_weapon', 'h_shield'].forEach((g) => need(g));
    ui = new UI();
    G = new Game(st, ui);
    ui.bind(G, save);
    ui.joy = joy;
    phase = 'title';
  } catch (e) { loadErr = e.message || String(e); console.error(e); }
}

function startGame() {
  phase = 'play';
  const d = document.documentElement;
  if (d.requestFullscreen && !document.fullscreenElement && matchMedia('(pointer:coarse)').matches) {
    try { d.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) { /* không hỗ trợ */ }
  }
  if (!G.st.started) {
    G.st.started = true;
    ui.banner('HUYẾT CHIẾN GIANG HỒ', '#ffcf70', 'Kéo bên trái để đi · Giữ nút kiếm để đánh · Tự đánh đang BẬT');
  }
}

// ---------- Vòng lặp ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  clearHits();
  if (window.innerHeight > window.innerWidth * 1.05) drawRotate();
  else if (phase === 'loading') drawLoading();
  else {
    if (phase === 'play') { keyMove(); G.update(dt); ui.update(dt); }
    render(G, ui);
    if (phase === 'title') drawTitle();
    else { ui.drawHUD(); ui.drawScreen(); }
  }
  requestAnimationFrame(frame);
}
function drawLoading() {
  ctx.fillStyle = '#0b0907'; ctx.fillRect(0, 0, V.W, V.H);
  text('HUYẾT CHIẾN GIANG HỒ', V.W / 2, V.H / 2 - 60, { s: 52, w: 900, a: 'center', f: FT, grad: ['#fff3c4', '#e0b252', '#a6741f'], st: 6 });
  if (loadErr) { text('Lỗi tải: ' + loadErr, V.W / 2, V.H / 2 + 30, { s: 18, a: 'center', c: '#ff6b6b' }); return; }
  bar(V.W / 2 - 300, V.H / 2 + 10, 600, 22, progress, '#ffd27a', '#a6741f', 'Đang tải ' + Math.round(progress * 100) + '%');
  text('Lần đầu tải hơi lâu, các lần sau sẽ nhanh', V.W / 2, V.H / 2 + 70, { s: 15, a: 'center', c: '#9a8f7a', st: 0 });
}
function drawTitle() {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, V.W, V.H);
  text('HUYẾT CHIẾN GIANG HỒ', V.W / 2, V.H / 2 - 50, { s: 64, w: 900, a: 'center', f: FT, grad: ['#fff3c4', '#e0b252', '#a6741f'], st: 7, glow: '#ff9900', gb: 20 });
  text('Bản thử nghiệm 1', V.W / 2, V.H / 2 - 10, { s: 18, w: 700, a: 'center', c: '#d9c08a', st: 3 });
  const a = 0.6 + 0.4 * Math.sin(performance.now() / 300);
  text('CHẠM ĐỂ BẮT ĐẦU', V.W / 2, V.H / 2 + 80, { s: 28, w: 900, a: 'center', c: '#fff', st: 5, alpha: a });
  if (G.st.lv > 1) text('Tiếp tục: Cấp ' + G.st.lv + ' · ' + G.mapDef.n, V.W / 2, V.H / 2 + 120, { s: 16, w: 700, a: 'center', c: '#c8b894', st: 3 });
}
function drawRotate() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = window.innerWidth, h = window.innerHeight;
  ctx.fillStyle = '#0b0907'; ctx.fillRect(0, 0, w, h);
  text('⟳', w / 2, h / 2 - 20, { s: 64, a: 'center', c: '#ffd27a', st: 0 });
  text('Hãy xoay ngang điện thoại', w / 2, h / 2 + 40, { s: 20, w: 800, a: 'center', c: '#fff', st: 0 });
}
requestAnimationFrame(frame);
boot();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* khung nhúng không cho dùng */ }
}
// để thử nghiệm
window.__game = () => G;
