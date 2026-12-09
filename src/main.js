// Khởi động: canvas, tỉ lệ màn hình, tải hình, điều khiển, lưu game, vòng lặp.
import { loadMeta, need, groupsFor } from './assets.js';
import { setCtx, ctx, V, clearHits, findHit, hit as addHit, text, bar, FT, button, wrap, rr, glowCircle, ring, icon } from './gfx.js';
import { SLOTS, MAPS, MONSTERS, BOSSES, CLASSES, CLASS_IDS, CLASS_SKILLS, SET_LOOKS } from './data.js';
import { makeItem, setNextId, computeStats } from './items.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { render, heroLooks, heroAura, drawHeroAt } from './render.js';
import { unlockAudio, setSound, sfx } from './audio.js';

// Mỗi lớp nhân vật lưu riêng một ô
const OLD_KEY = 'gamenhe_save_v1';
const KEY = (cls) => 'gamenhe_cls_' + cls;
const LAST_KEY = 'gamenhe_last';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bộ nhớ không cho lưu */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* bỏ qua */ } },
};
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
function newState(cls = 'chienbinh', name = '', gender = 'm') {
  const st = {
    v: 3, cls, gender, name: name || CLASSES[cls].n, lv: 1, exp: 0, gold: 0, stones: 5, protect: 0, hpPot: 20, mpPot: 10,
    bag: [], eq: Object.fromEntries(SLOTS.map((s) => [s, null])), shards: {}, souls: {}, setSeen: {},
    settings: { salvage: { thuong: true, tot: true, hiem: false, suthi: false }, quick: { thuong: true, tot: true, hiem: true, suthi: false }, potAt: 0.4, autoEquip: true, sound: true, autoMap: true },
    auto: true, autoPot: true, map: 'rung', kills: 0, bossKills: 0, playTime: 0, tickets: 0, bicanh: 0, combos: {},
  };
  st.eq.weapon = makeItem(1, 'thuong', 'weapon', cls);
  st.eq.chest = makeItem(1, 'thuong', 'chest', cls);
  return st;
}
// Bản 1 lưu một nhân vật Chiến Binh: chuyển sang ô Chiến Binh
function migrate() {
  const old = store.get(OLD_KEY);
  if (!old) return;
  if (!store.get(KEY('chienbinh'))) {
    try { const st = JSON.parse(old); st.cls = 'chienbinh'; st.v = 2; store.set(KEY('chienbinh'), JSON.stringify(st)); store.set(LAST_KEY, 'chienbinh'); } catch (e) { /* hỏng thì bỏ */ }
  }
  store.del(OLD_KEY);
}
function loadState(cls) {
  try {
    const raw = store.get(KEY(cls));
    if (raw) {
      const st = JSON.parse(raw);
      st.cls = st.cls || cls;
      const def = newState(st.cls, '', st.gender || 'm');
      for (const k in def) if (st[k] === undefined) st[k] = def[k];
      for (const k in def.settings) if (st.settings[k] === undefined) st.settings[k] = def.settings[k];
      for (const s of SLOTS) if (st.eq[s] === undefined) st.eq[s] = null;
      let mx = 0;
      for (const it of [...st.bag, ...Object.values(st.eq)]) if (it && it.id > mx) mx = it.id;
      setNextId(mx + 1);
      return st;
    }
  } catch (e) { console.warn('Không đọc được dữ liệu lưu', e); }
  return null;
}
let G = null, ui = null;
function save() {
  if (!G || G.st.temp) return;
  store.set(KEY(G.st.cls), JSON.stringify(G.st));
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
  unlockAudio();
  if (phase === 'title') { toSelect(); return; }
  if (phase === 'select') { const hz = findHit(p.x, p.y); if (hz) hz.fn(); return; }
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
  if (phase === 'title') { toSelect(); return; }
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
  if (k === 'v') G.useTicket();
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
let progress = 0, loadErr = null, loadMsg = '';
// Tải hình cho nhân vật + bản đồ của một ô lưu
async function loadFor(st, p0 = 0) {
  const C = CLASSES[st.cls];
  const looks = Object.values(heroLooks(st.eq, st.gender).L).filter(Boolean);
  const m = MAPS.find((x) => x.id === st.map) || MAPS[0];
  const groups = new Set(groupsFor(looks, [C.attack]));
  for (const k of [...m.mobs.map((k) => MONSTERS[k].spr), BOSSES[m.boss].spr]) groupsFor([k], ['stance']).forEach((g) => groups.add(g));
  groups.add('tiles_' + m.tiles);
  let done = 0;
  const total = groups.size;
  await Promise.all([...groups].map((g) => need(g).then(() => { done++; progress = p0 + (1 - p0) * done / total; })));
  // tải sẵn ở nền: các bộ giáp / vũ khí khác của lớp này
  const extra = { chienbinh: ['leather_chest', 'chain_cuirass', 'plate_cuirass', 'shortsword', 'buckler'], phapsu: ['mage_vest', 'wand'], cungthu: ['leather_chest', 'shortbow'] }[st.cls];
  const pre = (k) => (st.gender === 'f' ? 'f_' + k : k);
  groupsFor([...extra, ...Object.values(SET_LOOKS[st.cls])].map(pre), [C.attack]).forEach((g) => need(g));
}
async function boot() {
  try {
    await loadMeta();
    progress = 0.15;
    migrate();
    const last = store.get(LAST_KEY);
    let st = last && CLASSES[last] ? loadState(last) : null;
    if (!st) { st = newState('chienbinh'); st.temp = true; } // nền cho màn tiêu đề, không lưu
    await loadFor(st, 0.15);
    ui = new UI();
    ui.joy = joy;
    ui.onSwitch = () => { save(); toSelect(); };
    ui.onReset = () => { store.del(KEY(G.st.cls)); if (store.get(LAST_KEY) === G.st.cls) store.del(LAST_KEY); G.st.temp = true; toSelect(); };
    G = new Game(st, ui);
    ui.bind(G, save);
    phase = 'title';
  } catch (e) { loadErr = e.message || String(e); console.error(e); }
}

// ---------- Chọn lớp nhân vật ----------
const SURNAMES = ['Lãnh', 'Hàn', 'Tiêu', 'Mộ Dung', 'Đông Phương', 'Độc Cô', 'Lăng', 'Vân', 'Thượng Quan', 'Bạch', 'Hắc', 'Dạ'];
const GIVEN = ['Phong', 'Vũ', 'Kiếm', 'Thiên', 'Hàn', 'Nguyệt', 'Hạo', 'Tuyết', 'Ưng', 'Long', 'Ảnh', 'Lôi'];
const randName = () => SURNAMES[Math.floor(Math.random() * SURNAMES.length)] + ' ' + GIVEN[Math.floor(Math.random() * GIVEN.length)];
const sel = { cls: 'chienbinh', names: {}, slots: {}, preview: {}, t0: 0, gender: {} };
function toSelect() {
  if (phase === 'title') {
    const d = document.documentElement;
    if (d.requestFullscreen && !document.fullscreenElement && matchMedia('(pointer:coarse)').matches) {
      try { d.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) { /* không hỗ trợ */ }
    }
  }
  for (const c of CLASS_IDS) {
    sel.slots[c] = loadState(c);
    sel.gender[c] = sel.gender[c] || 'm';
    sel.preview[c] = sel.slots[c] || newState(c, '', sel.gender[c]);
    sel.preview[c].stats = computeStats(sel.preview[c]);
    if (!sel.names[c]) sel.names[c] = randName();
  }
  sel.cls = G && !G.st.temp ? G.st.cls : store.get(LAST_KEY) || 'chienbinh';
  sel.t0 = performance.now();
  if (G) { G.input.attack = false; G.input.moving = false; }
  phase = 'select';
}
// Nhập tên: dùng ô nhập của trình duyệt đặt đè lên canvas
let nameInput = null;
function editName(cls) {
  if (nameInput) return;
  const el = document.createElement('input');
  el.value = sel.names[cls]; el.maxLength = 16;
  el.setAttribute('aria-label', 'Tên nhân vật');
  Object.assign(el.style, { position: 'fixed', left: '50%', top: '18%', transform: 'translateX(-50%)', width: 'min(70vw, 360px)', font: '18px system-ui, sans-serif', padding: '10px 14px', borderRadius: '10px', border: '2px solid #e0b252', background: '#1c1410', color: '#ffe7a8', zIndex: 10, textAlign: 'center' });
  const done = () => { const v = el.value.trim(); if (v) sel.names[cls] = v.slice(0, 16); el.remove(); nameInput = null; };
  el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') el.blur(); });
  el.addEventListener('blur', done);
  document.body.appendChild(el);
  nameInput = el;
  el.focus(); el.select();
}
async function enter(cls) {
  if (nameInput) nameInput.blur();
  save();
  let st = loadState(cls);
  if (!st) { st = newState(cls, sel.names[cls], sel.gender[cls] || 'm'); store.set(KEY(cls), JSON.stringify(st)); }
  store.set(LAST_KEY, cls);
  phase = 'loading'; progress = 0; loadMsg = 'Đang chuẩn bị ' + CLASSES[cls].n + '...';
  try { await loadFor(st, 0); } catch (e) { loadErr = e.message || String(e); return; }
  G = new Game(st, ui);
  ui.bind(G, save);
  setSound(st.settings.sound !== false);
  ui.screen = null;
  phase = 'play';
  loadMsg = '';
  if (!G.st.started) {
    G.st.started = true;
    ui.banner(G.st.name.toUpperCase(), '#ffcf70', CLASSES[cls].n + ' · Kéo bên trái để đi · Giữ nút đánh · Tự đánh đang BẬT');
  }
  save();
}
function drawSelect() {
  const W = V.W, H = V.H, t = (performance.now() - sel.t0) / 1000;
  ctx.fillStyle = 'rgba(6,4,3,0.8)'; ctx.fillRect(0, 0, W, H);
  text('CHỌN NHÂN VẬT', W / 2, 58, { s: 40, w: 900, a: 'center', f: FT, grad: ['#fff3c4', '#e0b252', '#a6741f'], st: 6 });
  text('Mỗi lớp là một nhân vật riêng, lưu tiến trình riêng · chạm vào thẻ để xem động tác đánh', W / 2, 88, { s: 15, w: 700, a: 'center', c: '#b9a98a', st: 0 });
  const cw = 480, gap = 24, x0 = W / 2 - (cw * 3 + gap * 2) / 2, y0 = 108, ch = Math.min(610, H - 120);
  CLASS_IDS.forEach((cid, k) => {
    const C = CLASSES[cid], x = x0 + k * (cw + gap), on = sel.cls === cid, slot = sel.slots[cid];
    addHit(x, y0, cw, ch - 80, () => { sel.cls = cid; sel.t0 = performance.now() - 1500; });
    ctx.save(); rr(x, y0, cw, ch, 14);
    const g = ctx.createLinearGradient(0, y0, 0, y0 + ch); g.addColorStop(0, on ? 'rgba(62,42,22,0.96)' : 'rgba(30,22,16,0.92)'); g.addColorStop(1, 'rgba(10,7,5,0.96)');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = on ? 3 : 1.5; ctx.strokeStyle = on ? C.color : '#6a5434'; if (on) { ctx.shadowColor = C.color; ctx.shadowBlur = 24; } ctx.stroke(); ctx.restore();
    // nhân vật xoay tròn, thẻ đang chọn thì múa động tác đánh
    const st = sel.preview[cid], hx = x + 125, hy = y0 + 255;
    glowCircle(hx, hy - 80, 130, C.color + '33');
    ring(hx, hy, 70, C.color, 2, 0.7);
    const cyc = t % 3, attacking = on && cyc > 2;
    const dir = attacking ? 5 : Math.floor((t + k) / 0.9) % 8;
    drawHeroAt({ dir, anim: attacking ? C.attack : 'stance', at: attacking ? cyc - 2 : t }, heroLooks(st.eq, st.gender), heroAura(st.stats, st.eq), hx, hy, 1.45, t);
    text(C.n.toUpperCase(), x + 245, y0 + 50, { s: 30, w: 900, f: FT, grad: ['#fff', C.color], st: 5 });
    text(C.role, x + 245, y0 + 76, { s: 14, w: 700, c: '#e8d6b0', st: 0 });
    const stats = [['Công', C.atk / 1.3], ['Thủ', C.def / 1.5], ['Máu', C.hp / 1.4], ['Tầm đánh', C.range / 540], ['Tốc đánh', (1 + C.aspd / 100) / 1.2]];
    stats.forEach(([n, v], i) => {
      const yy = y0 + 98 + i * 28;
      text(n, x + 245, yy + 13, { s: 13, w: 700, c: '#c8b894', st: 0 });
      bar(x + 325, yy, cw - 345, 15, v, C.color, '#3a2a18');
    });
    wrap(C.d, cw - 265, 13).slice(0, 4).forEach((ln, i) => text(ln, x + 245, y0 + 254 + i * 18, { s: 13, w: 600, c: '#b9a98a', st: 0 }));
    // kỹ năng
    const yy = y0 + 336;
    text('Kỹ năng', x + 24, yy, { s: 15, w: 800, c: '#ffd27a', st: 0 });
    CLASS_SKILLS[cid].forEach((sk, i) => {
      const sx = x + 24 + (i % 2) * 220, sy = yy + 12 + Math.floor(i / 2) * 46;
      icon(sk.icon, sx, sy, 36);
      text(sk.n, sx + 44, sy + 16, { s: 14, w: 800, c: '#fff', st: 3 });
      text('Mở ở cấp ' + sk.lv, sx + 44, sy + 33, { s: 12, w: 600, c: '#9a8f7a', st: 0 });
    });
    // ô lưu có sẵn / tạo mới
    const by = y0 + ch - 66;
    if (slot) {
      text(slot.name, x + 24, by - 30, { s: 18, w: 800, c: '#ffe7a8', st: 3 });
      text('Cấp ' + slot.lv + ' · ' + ((MAPS.find((m) => m.id === slot.map) || MAPS[0]).n), x + 24, by - 9, { s: 13, w: 600, c: '#c8b894', st: 0 });
      button(x + 24, by, cw - 48, 50, 'VÀO GAME', () => enter(cid), { green: true, s: 20 });
    } else {
      // chọn giới tính (tải thêm hình nhân vật nữ khi cần)
      ['m', 'f'].forEach((g, i) => button(x + 24 + i * 96, by - 96, 88, 32, g === 'm' ? 'Nam' : 'Nữ', () => {
        sel.cls = cid; sel.gender[cid] = g;
        const p = newState(cid, '', g); p.stats = computeStats(p); sel.preview[cid] = p;
        groupsFor(Object.values(heroLooks(p.eq, g).L).filter(Boolean), ['stance', C.attack]).forEach((gr) => need(gr));
      }, { dark: sel.gender[cid] !== g, s: 14 }));
      text('Giới tính', x + 222, by - 74, { s: 13, w: 700, c: '#9a8f7a', st: 0 });
      const nw = cw - 112;
      ctx.save(); rr(x + 24, by - 52, nw, 42, 8); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill(); ctx.strokeStyle = '#7a6440'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
      text(sel.names[cid] + '  ✎', x + 24 + nw / 2, by - 25, { s: 17, w: 800, a: 'center', c: '#ffe7a8', st: 0 });
      addHit(x + 24, by - 52, nw, 42, () => { sel.cls = cid; editName(cid); });
      button(x + cw - 80, by - 52, 56, 42, 'Đổi', () => { sel.names[cid] = randName(); }, { dark: true, s: 14 });
      button(x + 24, by, cw - 48, 50, 'TẠO NHÂN VẬT', () => enter(cid), { s: 20 });
    }
  });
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
  else if (phase === 'loading' || !G) drawLoading();
  else {
    if (phase === 'play') { keyMove(); G.update(dt); ui.update(dt); }
    render(G, ui);
    if (phase === 'title') drawTitle();
    else if (phase === 'select') drawSelect();
    else { ui.drawHUD(); ui.drawScreen(); }
  }
  requestAnimationFrame(frame);
}
function drawLoading() {
  ctx.fillStyle = '#0b0907'; ctx.fillRect(0, 0, V.W, V.H);
  text('HUYẾT CHIẾN GIANG HỒ', V.W / 2, V.H / 2 - 60, { s: 52, w: 900, a: 'center', f: FT, grad: ['#fff3c4', '#e0b252', '#a6741f'], st: 6 });
  if (loadErr) { text('Lỗi tải: ' + loadErr, V.W / 2, V.H / 2 + 30, { s: 18, a: 'center', c: '#ff6b6b' }); return; }
  bar(V.W / 2 - 300, V.H / 2 + 10, 600, 22, progress, '#ffd27a', '#a6741f', (loadMsg || 'Đang tải') + ' ' + Math.round(progress * 100) + '%');
  text('Lần đầu tải hơi lâu, các lần sau sẽ nhanh', V.W / 2, V.H / 2 + 70, { s: 15, a: 'center', c: '#9a8f7a', st: 0 });
}
function drawTitle() {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, V.W, V.H);
  text('HUYẾT CHIẾN GIANG HỒ', V.W / 2, V.H / 2 - 50, { s: 64, w: 900, a: 'center', f: FT, grad: ['#fff3c4', '#e0b252', '#a6741f'], st: 7, glow: '#ff9900', gb: 20 });
  text('Bản thử nghiệm 3', V.W / 2, V.H / 2 - 10, { s: 18, w: 700, a: 'center', c: '#d9c08a', st: 3 });
  const a = 0.6 + 0.4 * Math.sin(performance.now() / 300);
  text('CHẠM ĐỂ BẮT ĐẦU', V.W / 2, V.H / 2 + 80, { s: 28, w: 900, a: 'center', c: '#fff', st: 5, alpha: a });
  if (!G.st.temp) text('Tiếp tục: ' + G.st.name + ' · ' + CLASSES[G.st.cls].n + ' cấp ' + G.st.lv, V.W / 2, V.H / 2 + 120, { s: 16, w: 700, a: 'center', c: '#c8b894', st: 3 });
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
window.__enter = (c) => enter(c);
