// Giao diện: HUD, túi đồ, chi tiết đồ, cường hóa, set đồ, bản đồ, cài đặt, thông báo.
import {
  ctx, V, text, richLine, wrap, measure, panel, button, bar, slot, roundBtn, hit, glowCircle, ring, icon, fmt, closeBtn, rr, FT,
} from './gfx.js';
import {
  RAR, RARITIES, SLOTS, SLOT_NAME, SETS, SET_COLOR, SET_PIECE_ICON, SET_PIECE_NAME, SKILLS, MAPS, BOSSES, CLASSES, SET_ICONS, setWeapon,
  ENH_RATE, ENH_MAX, enhCost, EXP_NEED, BAG_SIZE, SHARD_PER_PIECE, SHARD_PER_WEAPON, SPECIALS, P, MONSTERS, COMBOS, ARMOR_SETS, JEWEL_SETS,
  setPieces, setNeed, SET_LOOKS, bossSets,
} from './data.js';
import { sfx, setSound } from './audio.js';
import {
  computeStats, itemPower, powerDelta, equip, unequip, bestEquip, sortBag, salvageValue, affixText, mainStats, canEquip,
  makeSetItem, kindOfSlot, rightCls, itemCls, clsOf,
} from './items.js';
import { drawHeroAt, heroLooks, heroAura } from './render.js';
import { gdist } from './world.js';

export class UI {
  constructor() {
    this.screen = null; this.sel = null; this.page = 0;
    this.toasts = []; this.banners = []; this.logs = [];
    this.enhSel = null; this.enhFx = null; this.useProtect = true;
    this.confirm = null; this.flash = 0;
  }
  bind(G, save) { this.G = G; this.save = save; }
  // ---------- thông báo ----------
  toast(parts) { this.toasts.push({ parts, t: 0 }); if (this.toasts.length > 6) this.toasts.shift(); }
  banner(title, color, sub = '') { this.banners = [{ title, color, sub, t: 0 }]; }
  log(parts) { this.logs.push(parts); if (this.logs.length > 4) this.logs.shift(); }
  autoEquipHint(it) {
    const G = this.G;
    equip(G.st, it); G.recalc();
    this.toast([['Đã tự mặc ', '#ccc'], [it.n, RAR[it.rar].c]]);
  }
  update(dt) {
    for (const t of this.toasts) t.t += dt;
    this.toasts = this.toasts.filter((t) => t.t < 3.2);
    for (const b of this.banners) b.t += dt;
    this.banners = this.banners.filter((b) => b.t < 2.8);
    if (this.enhFx) { this.enhFx.t += dt; if (this.enhFx.t > 1.6) this.enhFx = null; }
  }
  open(s) { this.screen = this.screen === s ? null : s; this.confirm = null; if (s === 'bag') this.sel = null; }

  // ---------- HUD ----------
  drawHUD() {
    const G = this.G, st = G.st, S = G.stats, h = G.hero, W = V.W, H = V.H;
    // góc trái trên
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(14, 14, 420, 112, 14); ctx.fill(); ctx.restore();
    roundBtn(70, 70, 46, st.eq.head ? st.eq.head.icon : 29, { border: '#e0b252', lw: 4, fn: () => this.open('bag') });
    ctx.save(); rr(42, 104, 56, 22, 8); ctx.fillStyle = '#7a1d12'; ctx.fill(); ctx.strokeStyle = '#ffcf70'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    text('Lv.' + st.lv, 70, 120, { s: 14, w: 900, a: 'center', st: 3 });
    text(st.name || 'Chiến Binh', 128, 42, { s: 19, w: 800, c: '#ffe7a8' });
    bar(128, 52, 290, 20, h.hp / S.hp, '#ff5a4a', '#8e1310', fmt(h.hp) + ' / ' + fmt(S.hp));
    if (h.shield > 0) bar(128, 52, 290 * Math.min(1, h.shield / S.hp), 6, 1, '#cfe0ff', '#7da0e0');
    bar(128, 77, 290, 14, h.mp / S.mp, '#59a8ff', '#123f8e', '');
    text(Math.round(h.mp) + '/' + S.mp, 273, 89, { s: 11, a: 'center', st: 3 });
    if (S.flags.mahoa) {
      // thanh Nộ / Ma Hóa
      const full = h.mahoa > 0, maxT = S.flags.mathanReso ? 25 : 15;
      bar(290, 132, 144, 12, full ? Math.min(1, h.mahoa / maxT) : h.rage / 100, full ? '#ff2244' : '#c2185b', '#3a0612', '');
      text(full ? 'MA HÓA ' + Math.ceil(h.mahoa) + 's' : 'NỘ ' + Math.floor(h.rage) + '%', 362, 143, { s: 11, w: 900, a: 'center', c: '#ffe0e6', st: 3 });
    }
    icon(37, 128, 96, 24);
    text('LỰC CHIẾN', 156, 115, { s: 13, w: 800, c: '#d9c08a' });
    text(fmt(S.power), 238, 116, { s: 20, w: 900, grad: ['#fff2b8', '#ffb000'], st: 4, f: FT });
    // tiền tệ
    icon(88, 14, 132, 22); text(fmt(st.gold), 40, 149, { s: 14, w: 800, c: '#ffd966', st: 3 });
    icon(68, 140, 132, 22); text(String(st.stones), 166, 149, { s: 14, w: 800, c: '#4ade80', st: 3 });
    icon(71, 222, 132, 22); text(String(st.protect), 248, 149, { s: 14, w: 800, c: '#c084fc', st: 3 });
    // bản đồ nhỏ
    this.minimap(W - 120, 104);
    const m = G.mapDef;
    text(m.n, W - 120, 212, { s: 16, w: 800, a: 'center', c: '#ffe7a8', st: 4 });
    text('Lv ' + m.lv[0] + '–' + m.lv[1], W - 120, 230, { s: 12, w: 600, a: 'center', c: '#c8b894', st: 3 });
    // nút menu
    const menu = [[29, 'Nhân vật', 'bag'], [5, 'Cường hóa', 'enhance'], [43, 'Set đồ', 'sets'], [16, 'Bản đồ', 'map'], [10, 'Cài đặt', 'settings']];
    menu.forEach(([ic, lb, s], k) => roundBtn(W - 260 - k * 68, 46, 25, ic, { label: lb, lw: 2, fn: () => this.open(s), border: this.screen === s ? '#fff3b0' : undefined }));
    // trùm
    const b = G.boss;
    if (b && !b.dead) {
      // nằm giữa khung nhân vật (trái) và các nút menu (phải)
      const L = 440, R = W - 575, bw = Math.max(300, Math.min(520, R - L)), bx = (L + R) / 2 - bw / 2, by = 52;
      text(b.name.toUpperCase(), bx, by - 8, { s: 22, w: 900, f: FT, grad: ['#ffe2e2', '#ff4d4d'], st: 5 });
      text('TRÙM · Lv.' + b.lv, bx + bw, by - 10, { s: 13, w: 800, a: 'right', c: '#ffd27a', st: 3 });
      bar(bx, by, bw, 22, b.hp / b.hpMax, '#ff4040', '#7a0c0c', fmt(b.hp) + ' / ' + fmt(b.hpMax));
      const d = gdist(h.x, h.y, b.x, b.y);
      if (d > 900) text('Trùm cách ' + Math.round(d / 77) + ' bước — xem chấm tím trên bản đồ nhỏ', bx + bw / 2, by + 44, { s: 13, a: 'center', c: '#ffb4b4', st: 3 });
    } else {
      const t = Math.max(0, Math.ceil(G.bossTimer));
      text('Trùm ' + BOSSES[m.boss].n + ' xuất hiện sau ' + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'), (440 + W - 575) / 2, 30, { s: 15, w: 700, a: 'center', c: '#e8d8b0', st: 4 });
    }
    // kinh nghiệm
    bar(0, H - 10, W, 10, st.exp / EXP_NEED(st.lv), '#ffe066', '#b37b00');
    text('EXP ' + (st.exp / EXP_NEED(st.lv) * 100).toFixed(1).replace('.', ',') + '%', W / 2, H - 14, { s: 12, w: 800, a: 'center', c: '#ffe7a8', st: 3 });
    // cần điều khiển
    const J = this.joy;
    const bx0 = J && J.active ? J.ox : 150, by0 = J && J.active ? J.oy : H - 140;
    ctx.save(); ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.arc(bx0, by0, 90, 0, 7); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(220,190,120,0.5)'; ctx.stroke();
    const kx = bx0 + (J && J.active ? J.dx : 0), ky = by0 + (J && J.active ? J.dy : 0);
    const kg = ctx.createRadialGradient(kx - 6, ky - 6, 4, kx, ky, 40);
    kg.addColorStop(0, 'rgba(255,230,170,0.95)'); kg.addColorStop(1, 'rgba(120,90,40,0.95)');
    ctx.beginPath(); ctx.arc(kx, ky, 38, 0, 7); ctx.fillStyle = kg; ctx.fill(); ctx.restore();
    // nút đánh + kỹ năng
    const ax = W - 130, ay = H - 130;
    roundBtn(ax, ay, 70, st.eq.weapon ? st.eq.weapon.icon : 31, { border: '#ffd27a', lw: 4, glow: 'rgba(255,190,80,0.5)', fn: () => {}, hold: 'attack' });
    const pos = [[-150, 10], [-125, -95], [-45, -160], [55, -175]];
    G.skills.forEach((sk, k) => {
      const cd = Math.max(0, h.cds[sk.id] || 0);
      const locked = st.lv < sk.lv ? 'Lv' + sk.lv : null;
      roundBtn(ax + pos[k][0], ay + pos[k][1], 40, sk.icon, { label: sk.n, cd: cd / sk.cd, cdt: cd > 0 ? Math.ceil(cd) : '', locked, fn: () => G.useSkill(k), border: h.mp < sk.mp && !locked ? '#5577aa' : undefined });
    });
    roundBtn(ax - 250, ay + 42, 30, 64, { cnt: 'x' + st.hpPot, lw: 2, fn: () => G.usePotion('hp') });
    roundBtn(ax - 320, ay + 42, 30, 65, { cnt: 'x' + st.mpPot, lw: 2, fn: () => G.usePotion('mp') });
    // vé bí cảnh
    const bc = st.bicanh > 0;
    roundBtn(ax - 390, ay + 42, 30, 224, { cnt: 'x' + (st.tickets || 0), lw: 2, fn: () => G.useTicket(), border: bc ? '#ffd24a' : undefined, glow: bc ? 'rgba(255,210,74,0.6)' : null });
    if (bc) {
      const t = Math.ceil(st.bicanh);
      text('BÍ CẢNH ×2 ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), W - 120, 252, { s: 14, w: 900, a: 'center', c: '#ffd24a', st: 4 });
    }
    const on = st.auto;
    const paused = on && G.t < G.manualUntil;
    button(ax - 335, ay - 72, 130, 42, on ? (paused ? 'TỰ ĐÁNH: TẠM' : 'TỰ ĐÁNH: BẬT') : 'TỰ ĐÁNH: TẮT', () => { st.auto = !st.auto; }, { green: on, dark: !on, s: 14, glow: on ? 'rgba(80,255,120,0.5)' : null });
    // nhật ký
    if (this.logs.length) {
      const y0 = H - 300 - this.logs.length * 22;
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.38)'; rr(16, y0, 480, this.logs.length * 22 + 14, 8); ctx.fill(); ctx.restore();
      this.logs.forEach((ln, k) => richLine(ln, 28, y0 + 24 + k * 22, 14));
    }
    // nhặt đồ
    this.toasts.forEach((tt, k) => {
      const y = 290 + k * 30, a = Math.min(1, (3.2 - tt.t) * 2);
      ctx.save(); ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(W - 470, 0, W - 20, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.2, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = g; ctx.fillRect(W - 470, y - 19, 450, 26);
      richLine(tt.parts, W - 400, y, 14);
      ctx.restore();
    });
    this.drawBanner();
  }
  drawBanner() {
    const b = this.banners[0];
    if (!b) return;
    const W = V.W, a = Math.min(1, b.t * 4, (2.8 - b.t) * 2);
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(W / 2 - 500, 0, W / 2 + 500, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(W / 2 - 500, 150, 1000, b.sub ? 92 : 70);
    ctx.restore();
    const s = b.t < 0.15 ? 1.3 - b.t * 2 : 1;
    text(b.title, W / 2, 202, { s: 44 * s, w: 900, a: 'center', f: FT, grad: ['#ffffff', b.color], st: 6, glow: b.color, gb: 24, alpha: a, maxW: 960 });
    if (b.sub) text(b.sub, W / 2, 230, { s: 17, w: 800, a: 'center', c: '#f0e2c0', st: 4, alpha: a });
  }
  minimap(mx, my) {
    const G = this.G, h = G.hero, R = 84, k = 0.055;
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, R, 0, 7); ctx.fillStyle = 'rgba(8,10,8,0.75)'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#b8913a'; ctx.stroke(); ctx.clip();
    for (const m of G.monsters) {
      if (m.dead) continue;
      const x = mx + (m.x - h.x) * k, y = my + (m.y - h.y) * k;
      ctx.fillStyle = m.boss ? '#c084fc' : m.elite ? '#ffb000' : '#ff4d4d';
      ctx.beginPath(); ctx.arc(x, y, m.boss ? 6 : 2.6, 0, 7); ctx.fill();
    }
    for (const l of G.loot) {
      if (l.kind !== 'item' || ['thuong', 'tot'].includes(l.item.rar)) continue;
      ctx.fillStyle = l.item.set ? SET_COLOR : RAR[l.item.rar].c;
      ctx.fillRect(mx + (l.x - h.x) * k - 2, my + (l.y - h.y) * k - 2, 4, 4);
    }
    // mũi tên chỉ trùm khi ở ngoài
    const b = G.boss;
    if (b && !b.dead) {
      const dx = (b.x - h.x) * k, dy = (b.y - h.y) * k, d = Math.hypot(dx, dy);
      if (d > R - 8) { const x = mx + dx / d * (R - 10), y = my + dy / d * (R - 10); ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.moveTo(mx, my - 7); ctx.lineTo(mx + 6, my + 6); ctx.lineTo(mx - 6, my + 6); ctx.fill();
    ctx.restore();
    hit(mx - R, my - R, R * 2, R * 2, () => this.open('map'));
  }

  // ---------- Màn hình ----------
  drawScreen() {
    if (!this.screen) return;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, V.W, V.H);
    hit(0, 0, V.W, V.H, () => { this.screen = null; });
    const fn = { bag: this.bagScreen, enhance: this.enhanceScreen, sets: this.setsScreen, map: this.mapScreen, settings: this.settingsScreen }[this.screen];
    fn.call(this);
    this.drawBanner();
  }
  // Nhân vật + túi đồ + chi tiết
  bagScreen() {
    const G = this.G, st = G.st, S = G.stats;
    const ox = Math.round((V.W - 1600) / 2), oy = Math.round((V.H - 740) / 2);
    const close = () => { this.screen = null; };
    // nhân vật
    panel(ox + 24, oy + 20, 570, 700, 'NHÂN VẬT');
    const hx = ox + 309, hy = oy + 455;
    ring(hx, hy, 100, '#ffb347', 3, 0.8);
    glowCircle(hx, hy - 110, 170, 'rgba(255,170,60,0.22)');
    const looks = heroLooks(st.eq, st.gender), aura = heroAura(S, st.eq);
    drawHeroAt({ dir: 6, anim: 'stance', at: G.t }, looks, aura, hx, hy, 1.9, G.t);
    text(st.name || 'Chiến Binh', hx, oy + 90, { s: 22, w: 800, a: 'center', c: '#ffe7a8', st: 4 });
    text(clsOf(st).n + ' · Lv.' + st.lv, hx, oy + 112, { s: 14, w: 600, a: 'center', c: '#c8b894', st: 3 });
    const L = ['head', 'chest', 'hands', 'legs', 'feet'], R = ['weapon', 'offhand', 'neck', 'ring1', 'ring2'];
    const drawEq = (sl, x, y) => {
      const it = st.eq[sl];
      slot(x, y, 68, it ? it.icon : null, it ? it.rar : null, it ? it.plus : 0, {
        label: sl === 'offhand' ? clsOf(st).off : SLOT_NAME[sl], set: it && it.set, sel: this.sel && this.sel.eq === sl,
        fn: () => { this.sel = it ? { eq: sl, it } : null; this.confirm = null; },
      });
    };
    L.forEach((sl, k) => drawEq(sl, ox + 56, oy + 66 + k * 98));
    R.forEach((sl, k) => drawEq(sl, ox + 494, oy + 66 + k * 98));
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ox + 50, oy + 574, 514, 132, 8); ctx.fill(); ctx.restore();
    icon(37, ox + 64, oy + 582, 30);
    text('LỰC CHIẾN', ox + 100, oy + 604, { s: 15, w: 800, c: '#d9c08a' });
    text(fmt(S.power), ox + 200, oy + 606, { s: 26, w: 900, f: FT, grad: ['#fff2b8', '#ffb000'], st: 4 });
    const stats = [['Công', fmt(S.atk)], ['Thủ', fmt(S.def)], ['Máu', fmt(S.hp)], ['Chí mạng', Math.round(S.crit) + '%'],
      ['Tốc đánh', S.aspdTotal.toFixed(2).replace('.', ',') + '/s'], ['ST chí mạng', '×' + (1 + S.critd / 100).toFixed(1).replace('.', ',')], ['Hút máu', S.ls.toFixed(1).replace('.', ',') + '%'], ['TL rơi đồ', '+' + Math.round(S.drop) + '%']];
    stats.forEach(([a, b], k) => {
      const x = ox + 66 + (k % 4) * 126, y = oy + 640 + Math.floor(k / 4) * 28;
      text(a, x, y, { s: 13, w: 600, c: '#b9a98a', st: 0 }); text(b, x + 118, y, { s: 14, w: 800, a: 'right', c: '#fff', st: 0 });
    });
    const setLine = Object.entries(S.sets).filter(([, c]) => c.n >= 2 || c.weapon).map(([id, c]) => SETS[id].n + ' ' + c.n + '/' + setNeed(id) + (c.weapon ? ' + TB' : '')).join(' · ');
    if (setLine) text('Bộ: ' + setLine, ox + 66, oy + 696, { s: 13, w: 800, c: SET_COLOR, st: 0 });
    // túi đồ
    panel(ox + 610, oy + 20, 540, 700, 'TÚI ĐỒ');
    text(st.bag.length + ' / ' + BAG_SIZE, ox + 1130, oy + 90, { s: 14, w: 800, a: 'right', c: '#c8b894', st: 3 });
    button(ox + 632, oy + 64, 120, 32, 'Trang 1', () => { this.page = 0; }, { dark: this.page !== 0, s: 14 });
    button(ox + 760, oy + 64, 120, 32, 'Trang 2', () => { this.page = 1; }, { dark: this.page !== 1, s: 14 });
    const base = S.power;
    for (let k = 0; k < 30; k++) {
      const x = ox + 634 + (k % 6) * 84, y = oy + 110 + Math.floor(k / 6) * 84;
      const it = st.bag[this.page * 30 + k];
      if (it) {
        const up = canEquip(st, it) && powerDelta(st, it, base) > 0;
        slot(x, y, 70, it.icon, it.rar, it.plus, { up, set: it.set, sel: this.sel && this.sel.it === it, fn: () => { this.sel = { it }; this.confirm = null; } });
      } else slot(x, y, 70, null, null);
    }
    // nguyên liệu
    const mats = [[68, st.stones, 'Đá cường hóa'], [71, st.protect, 'Đá bảo hộ'], [64, st.hpPot, 'Bình máu'], [65, st.mpPot, 'Bình NL']];
    mats.forEach(([ic, n, lb], k) => { icon(ic, ox + 636 + k * 126, oy + 532, 30); text(String(n), ox + 670 + k * 126, oy + 547, { s: 14, w: 800, st: 3 }); text(lb, ox + 670 + k * 126, oy + 563, { s: 11, w: 600, c: '#b9a98a', st: 0 }); });
    button(ox + 632, oy + 584, 160, 42, 'Phân giải nhanh', () => this.quickSalvage(), { dark: true, s: 15 });
    button(ox + 802, oy + 584, 176, 42, 'Mặc đồ tốt nhất', () => { const n = bestEquip(st); G.recalc(); this.toast([[n ? 'Đã thay ' + n + ' món' : 'Đồ đang mặc đã tốt nhất', '#4ade80']]); }, { s: 15 });
    button(ox + 988, oy + 584, 140, 42, 'Sắp xếp', () => sortBag(st), { dark: true, s: 15 });
    text('Phân giải nhanh: bỏ đồ ' + RARITIES.filter((r) => st.settings.quick[r]).map((r) => RAR[r].n).join(', ') + ' không mạnh hơn đồ đang mặc', ox + 880, oy + 652, { s: 12, w: 600, a: 'center', c: '#9a8f7a', st: 0, maxW: 500 });
    text('Gợi ý: ▲ là mạnh hơn đồ đang mặc', ox + 880, oy + 676, { s: 12, w: 600, a: 'center', c: '#7dff9e', st: 0 });
    // chi tiết
    const sel = this.sel && (this.sel.eq ? st.eq[this.sel.eq] : st.bag.includes(this.sel.it) ? this.sel.it : null);
    if (sel) this.tooltip(sel, ox + 1166, oy + 20, !!this.sel.eq);
    else {
      panel(ox + 1166, oy + 20, 414, 700, 'CHI TIẾT');
      text('Chạm vào một món để xem chi tiết', ox + 1373, oy + 360, { s: 15, w: 600, a: 'center', c: '#b9a98a', st: 0 });
    }
    closeBtn(ox + 1572, oy + 28, close);
  }
  quickSalvage() {
    const G = this.G, st = G.st, base = G.stats.power;
    let n = 0, stone = 0, gold = 0, prot = 0;
    st.bag = st.bag.filter((it) => {
      if (it.set || !st.settings.quick[it.rar] || it.plus > 0) return true;
      if (canEquip(st, it) && powerDelta(st, it, base) > 0) return true;
      const v = salvageValue(it); n++; stone += v.stone; gold += v.gold; prot += v.protect; return false;
    });
    st.stones += stone; st.gold += gold; st.protect += prot;
    this.toast([[n ? 'Phân giải ' + n + ' món → +' + stone + ' Đá, +' + fmt(gold) + ' Vàng' : 'Không có món nào để phân giải', '#4ade80']]);
    this.sel = null;
  }
  tooltip(it, tx, ty, isEq) {
    const G = this.G, st = G.st;
    const tw = 414, th = 700, col = it.set ? SET_COLOR : RAR[it.rar].c;
    ctx.save(); rr(tx, ty, tw, th, 10); ctx.fillStyle = 'rgba(14,8,6,0.97)'; ctx.shadowColor = col; ctx.shadowBlur = 22; ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = 2.5; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
    hit(tx, ty, tw, th, () => {});
    const hg = ctx.createLinearGradient(tx, 0, tx + tw, 0); hg.addColorStop(0, col + '66'); hg.addColorStop(1, col + '00');
    ctx.fillStyle = hg; ctx.fillRect(tx + 3, ty + 3, tw - 6, 100);
    slot(tx + 16, ty + 16, 80, it.icon, it.rar, it.plus, { set: it.set });
    text(it.n + (it.plus ? ' +' + it.plus : ''), tx + 108, ty + 44, { s: 21, w: 900, c: col, st: 4, f: FT, maxW: tw - 120 });
    const ic = itemCls(it);
    const slotN = it.kind === 'offhand' ? (CLASSES[ic] || clsOf(st)).off : SLOT_NAME[it.kind === 'ring' ? 'ring1' : it.kind];
    text((it.set ? 'Món set · ' : '') + RAR[it.rar].n + ' · ' + slotN, tx + 108, ty + 68, { s: 14, w: 700, c: '#f0d8b8', st: 0 });
    const req = Math.max(1, it.ilvl - 5);
    text('Cấp đồ ' + it.ilvl + ' · Yêu cầu cấp ' + req + (ic ? ' · ' + CLASSES[ic].n : ''), tx + 108, ty + 90, { s: 13, w: 600, c: st.lv >= req && rightCls(st, it) ? '#b9a98a' : '#ff6b6b', st: 0, maxW: tw - 120 });
    let y = ty + 132;
    text('LỰC CHIẾN', tx + 18, y, { s: 15, w: 800, c: '#d9c08a', st: 0 });
    text(fmt(itemPower(it)), tx + 118, y + 1, { s: 21, w: 900, f: FT, grad: ['#fff2b8', '#ffb000'], st: 3 });
    if (!isEq) {
      const d = powerDelta(st, it, G.stats.power);
      text((d >= 0 ? '▲ +' : '▼ ') + fmt(d), tx + 220, y, { s: 16, w: 900, c: d > 0 ? '#4ade80' : d < 0 ? '#ff6b6b' : '#ccc', st: 3 });
    }
    const sec = (t) => { y += 32; text('[' + t + ']', tx + 18, y, { s: 15, w: 900, c: '#ffd27a', st: 3, f: FT }); };
    const line = (a, b, c = '#fff', bg) => {
      y += 24;
      if (bg) { const g = ctx.createLinearGradient(tx + 18, 0, tx + tw - 18, 0); g.addColorStop(0, bg + '55'); g.addColorStop(1, bg + '00'); ctx.fillStyle = g; ctx.fillRect(tx + 16, y - 17, tw - 32, 22); }
      text(a, tx + 24, y, { s: 14, w: 700, c, st: 3 }); if (b) text(b, tx + tw - 22, y, { s: 14, w: 800, a: 'right', c, st: 3 });
    };
    sec('THUỘC TÍNH CƠ BẢN');
    const m = mainStats(it), nm = { atk: 'Công', def: 'Thủ', hp: 'Máu' };
    for (const k in m) line(nm[k], '+' + fmt(m[k]) + (it.plus ? '  (+' + it.plus * 8 + '%)' : ''));
    if (it.aff.length) {
      sec('THUỘC TÍNH PHỤ');
      for (const [k, v] of it.aff) { const [a, b] = affixText(k, v); line(a, b, '#7dff9e', '#22c55e'); }
    }
    if (it.sp) {
      sec('HIỆU ỨNG ĐẶC BIỆT');
      const sp = SPECIALS[it.sp];
      y += 10; roundBtn(tx + 40, y + 16, 22, sp.icon, { border: RAR.huyen.c, lw: 2 });
      text(sp.n, tx + 72, y + 10, { s: 16, w: 900, c: RAR.huyen.c, st: 3 });
      wrap(sp.d, tw - 96, 13).forEach((ln, k) => text(ln, tx + 72, y + 30 + k * 18, { s: 13, w: 700, c: '#ffe08a', st: 3 }));
      y += 50;
    }
    if (it.set) {
      const S = SETS[it.set], c = G.stats.sets[it.set] || { n: 0, weapon: false };
      if (!rightCls(st, it)) { y += 24; text('Món này của ' + CLASSES[itemCls(it)].n + ' — phân giải để lấy mảnh', tx + 24, y, { s: 13, w: 800, c: '#ff6b6b', st: 0 }); }
      sec('BỘ ' + S.n.toUpperCase() + ' (' + c.n + '/' + setNeed(it.set) + (c.weapon ? ' + Thần binh' : '') + ')');
      for (const [n, d] of S.bonus) wrap('(' + n + ') ' + d, tw - 50, 13).forEach((ln, k) => { y += k ? 17 : 21; text(ln, tx + 24, y, { s: 13, w: 700, c: c.n >= n ? SET_COLOR : '#6f7a78', st: 0 }); });
      if (S.reso) wrap('(Thần binh) ' + S.reso, tw - 50, 13).forEach((ln, k) => { y += k ? 17 : 21; text(ln, tx + 24, y, { s: 13, w: 700, c: c.n >= 5 && c.weapon ? '#ff9a3c' : '#6f7a78', st: 0 }); });
    }
    // nút
    const by = ty + th - 60;
    if (isEq) {
      button(tx + 16, by, 124, 44, 'THÁO RA', () => { if (st.bag.length < BAG_SIZE) { unequip(st, this.sel.eq); G.recalc(); this.sel = null; } else this.toast([['Túi đầy', '#ff6b6b']]); }, { dark: true, s: 15 });
    } else {
      const ok = canEquip(st, it);
      button(tx + 16, by, 124, 44, rightCls(st, it) ? 'MẶC VÀO' : 'KHÁC LỚP', () => { equip(st, it); G.recalc(); this.sel = null; }, { green: ok, disabled: !ok, s: 15 });
    }
    button(tx + 146, by, 130, 44, 'CƯỜNG HÓA', () => { this.enhSel = it; this.screen = 'enhance'; }, { s: 15 });
    if (!isEq) {
      const conf = this.confirm === it;
      button(tx + 282, by, 116, 44, conf ? 'CHẮC CHƯA?' : 'PHÂN GIẢI', () => {
        if (!conf && (it.set || RARITIES.indexOf(it.rar) >= 3 || it.plus > 0)) { this.confirm = it; return; }
        const v = salvageValue(it);
        st.bag.splice(st.bag.indexOf(it), 1);
        st.stones += v.stone; st.gold += v.gold; st.protect += v.protect;
        if (v.shard) st.shards[it.set] = (st.shards[it.set] || 0) + v.shard;
        this.toast([['Phân giải → +' + v.stone + ' Đá, +' + fmt(v.gold) + ' Vàng' + (v.shard ? ', +' + v.shard + ' mảnh' : ''), '#4ade80']]);
        this.sel = null; this.confirm = null;
      }, { red: conf, dark: !conf, s: 14 });
    }
  }

  // Cường hóa
  enhanceScreen() {
    const G = this.G, st = G.st;
    const ox = Math.round((V.W - 1100) / 2), oy = Math.round((V.H - 690) / 2);
    panel(ox, oy, 1100, 690, 'CƯỜNG HÓA TRANG BỊ', { close: () => { this.screen = null; } });
    const list = SLOTS.map((s) => st.eq[s]).filter(Boolean);
    if (this.enhSel && !list.includes(this.enhSel) && st.bag.includes(this.enhSel)) list.unshift(this.enhSel);
    if (!this.enhSel || (!list.includes(this.enhSel))) this.enhSel = list[0] || null;
    // danh sách bên trái (cuộn đơn giản: tối đa 7 món)
    list.slice(0, 7).forEach((it, k) => {
      const y = oy + 66 + k * 86;
      if (it === this.enhSel) { ctx.save(); rr(ox + 20, y - 6, 244, 78, 8); ctx.fillStyle = 'rgba(255,220,140,0.12)'; ctx.fill(); ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
      slot(ox + 28, y, 64, it.icon, it.rar, it.plus, { set: it.set });
      text(it.n, ox + 102, y + 28, { s: 14, w: 800, c: it.set ? SET_COLOR : RAR[it.rar].c, st: 3, maxW: 158 });
      text('+' + it.plus + ' · ' + RAR[it.rar].n + (st.bag.includes(it) ? ' · trong túi' : ''), ox + 102, y + 50, { s: 12, w: 600, c: '#b9a98a', st: 0 });
      hit(ox + 20, y - 6, 244, 78, () => { this.enhSel = it; });
    });
    ctx.fillStyle = 'rgba(200,160,80,0.3)'; ctx.fillRect(ox + 274, oy + 64, 1, 600); ctx.fillRect(ox + 860, oy + 64, 1, 600);
    const it = this.enhSel;
    const cx = ox + 567, cy = oy + 190;
    if (!it) { text('Chưa mặc trang bị nào', cx, cy, { s: 16, a: 'center', c: '#aaa' }); }
    else {
      const col = it.set ? SET_COLOR : RAR[it.rar].c;
      glowCircle(cx, cy, 140, col + '88');
      ring(cx, cy + 66, 100, col, 3, 0.7);
      slot(cx - 64, cy - 64, 128, it.icon, it.rar, it.plus, { set: it.set });
      text(it.n, cx, cy + 104, { s: 22, w: 900, a: 'center', c: col, st: 4, f: FT, maxW: 540 });
      const maxed = it.plus >= ENH_MAX;
      text('+' + it.plus, cx - 120, cy + 12, { s: 44, w: 900, a: 'center', f: FT, grad: ['#fff', '#d8d8d8'], st: 6 });
      if (!maxed) {
        text('➜', cx + 118, cy + 12, { s: 40, w: 900, a: 'center', c: '#ffd27a', st: 5 });
        text('+' + (it.plus + 1), cx + 195, cy + 14, { s: 50, w: 900, a: 'center', f: FT, grad: ['#fff6c2', '#ffb000', '#ff6a00'], st: 6, glow: '#ff9900', gb: 20 });
      }
      const sy0 = cy + 128;
      ctx.save(); rr(cx - 230, sy0, 460, 80, 8); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); ctx.restore();
      const cur = mainStats(it), nxt = mainStats({ ...it, plus: it.plus + 1 }), nm = { atk: 'Công', def: 'Thủ', hp: 'Máu' };
      Object.keys(cur).slice(0, 2).forEach((k, i) => {
        const y = sy0 + 30 + i * 30;
        text(nm[k], cx - 210, y, { s: 15, w: 700, c: '#b9a98a', st: 0 });
        text(fmt(cur[k]), cx + 20, y, { s: 16, w: 800, a: 'right', c: '#fff', st: 0 });
        if (!maxed) { text('➜', cx + 50, y, { s: 15, a: 'center', c: '#ffd27a', st: 0 }); text(fmt(nxt[k]), cx + 200, y, { s: 16, w: 900, a: 'right', c: '#4ade80', st: 0 }); }
      });
      if (maxed) text('ĐÃ ĐẠT CẤP TỐI ĐA', cx, sy0 + 150, { s: 22, w: 900, a: 'center', c: '#ffd27a', st: 4 });
      else {
        const rate = ENH_RATE[it.plus], cost = enhCost(it);
        text('TỈ LỆ THÀNH CÔNG', cx - 130, sy0 + 112, { s: 14, w: 800, a: 'center', c: '#d9c08a', st: 3 });
        text(Math.round(rate * 100) + '%', cx - 130, sy0 + 156, { s: 42, w: 900, a: 'center', f: FT, grad: ['#fff6c2', '#ffcc00'], st: 5 });
        if (it.plus >= 9) {
          text('⚠ Thất bại: tụt về +' + (it.plus - 1), cx + 110, sy0 + 112, { s: 14, w: 800, a: 'center', c: '#ff6b6b', st: 3 });
          ctx.save(); rr(cx + 10, sy0 + 128, 22, 22, 4); ctx.fillStyle = this.useProtect ? '#1c5a2b' : '#222'; ctx.fill(); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
          if (this.useProtect) text('✔', cx + 21, sy0 + 146, { s: 17, w: 900, a: 'center', st: 0 });
          text('Dùng Đá Bảo Hộ (còn ' + st.protect + ')', cx + 42, sy0 + 145, { s: 14, w: 700, c: '#e8d6b0', st: 3 });
          hit(cx + 4, sy0 + 122, 260, 34, () => { this.useProtect = !this.useProtect; });
        } else text('Thất bại không mất cấp', cx + 110, sy0 + 130, { s: 14, w: 700, a: 'center', c: '#9fe0a8', st: 3 });
        const my = sy0 + 178;
        const okS = st.stones >= cost.stone, okG = st.gold >= cost.gold;
        [[68, 'tot', 'Đá cường hóa', st.stones + '/' + cost.stone, okS], [88, null, 'Vàng', fmt(st.gold) + '/' + fmt(cost.gold), okG]].forEach(([ic, r, n, q, ok], k) => {
          const x = cx - 220 + k * 230;
          slot(x, my, 52, ic, r);
          text(n, x + 62, my + 22, { s: 13, w: 700, c: '#e8d6b0', st: 0 });
          text(q, x + 62, my + 44, { s: 14, w: 900, c: ok ? '#4ade80' : '#ff6b6b', st: 0 });
        });
        button(cx - 140, oy + 690 - 74, 280, 54, 'CƯỜNG HÓA', () => this.doEnhance(it), { s: 22, f: FT, glow: 'rgba(255,190,60,0.8)', disabled: !(okS && okG) });
      }
      if (this.enhFx) {
        const e = this.enhFx, a = Math.min(1, (1.6 - e.t) * 2);
        glowCircle(cx, cy, 220 * Math.min(1, e.t * 3), e.ok ? 'rgba(255,200,60,0.8)' : 'rgba(255,40,40,0.6)', a);
        text(e.ok ? 'THÀNH CÔNG!' : 'THẤT BẠI!', cx, cy - 110, { s: 46, w: 900, a: 'center', f: FT, grad: e.ok ? ['#fff', '#ffcc00'] : ['#fff', '#ff4040'], st: 6, glow: e.ok ? '#ff9900' : '#ff0000', gb: 24, alpha: a });
        if (e.sub) text(e.sub, cx, cy - 76, { s: 16, w: 800, a: 'center', c: '#ffd0d0', st: 4, alpha: a });
      }
    }
    // bảng tỉ lệ
    const rx = ox + 880;
    text('BẢNG TỈ LỆ', rx + 100, oy + 88, { s: 16, w: 800, a: 'center', c: '#ffd27a', st: 3, f: FT });
    const rows = [['+1 → +5', 1]].concat([5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => ['+' + (i + 1), ENH_RATE[i]]));
    rows.forEach(([a, b], k) => {
      const y = oy + 124 + k * 40;
      const cur = it && ((k === 0 && it.plus < 5) || ('+' + (it.plus + 1)) === a);
      if (cur) { ctx.save(); rr(rx - 6, y - 24, 212, 34, 6); ctx.fillStyle = 'rgba(255,190,60,0.22)'; ctx.fill(); ctx.strokeStyle = '#ffd27a'; ctx.stroke(); ctx.restore(); }
      text(a, rx + 10, y, { s: 15, w: 800, c: k >= 5 ? '#ffb4a8' : '#e8d6b0', st: 0 });
      text(Math.round(b * 100) + '%', rx + 192, y, { s: 15, w: 900, a: 'right', c: '#fff', st: 0 });
    });
    text('Từ +10: thất bại tụt 1 cấp', rx + 100, oy + 580, { s: 12, w: 600, a: 'center', c: '#ff8a80', st: 0 });
    text('Mỗi cấp: +8% chỉ số chính', rx + 100, oy + 600, { s: 12, w: 600, a: 'center', c: '#b9a98a', st: 0 });
    text('Đá: rơi từ quái, phân giải đồ', rx + 100, oy + 620, { s: 12, w: 600, a: 'center', c: '#b9a98a', st: 0 });
  }
  doEnhance(it) {
    const G = this.G, st = G.st;
    if (it.plus >= ENH_MAX) return;
    const cost = enhCost(it);
    if (st.stones < cost.stone || st.gold < cost.gold) return;
    st.stones -= cost.stone; st.gold -= cost.gold;
    const ok = Math.random() < ENH_RATE[it.plus];
    let sub = '';
    if (ok) { it.plus++; sub = it.n + ' +' + it.plus; if (it.plus >= 10) this.log([['[Hệ thống] ', '#ffd27a'], ['Cường hóa thành công ', '#eee'], [it.n + ' +' + it.plus, '#ffd27a']]); }
    else if (it.plus >= 10) {
      if (this.useProtect && st.protect > 0) { st.protect--; sub = 'Đá Bảo Hộ đã giữ cấp +' + it.plus; }
      else { it.plus--; sub = 'Tụt về +' + it.plus; }
    } else sub = 'Giữ nguyên +' + it.plus;
    this.enhFx = { ok, t: 0, sub };
    sfx(ok ? 'enh_ok' : 'enh_fail');
    G.recalc();
  }

  // Set đồ: danh sách bên trái, chi tiết bên phải
  setsScreen() {
    const G = this.G, st = G.st;
    const ox = Math.round((V.W - 1300) / 2), oy = Math.round((V.H - 710) / 2);
    panel(ox, oy, 1300, 710, 'BỘ SƯU TẬP SET ĐỒ', { close: () => { this.screen = null; } });
    const cls = st.cls || 'chienbinh';
    const mine = (it, id, piece) => it && it.set === id && it.piece === piece && rightCls(st, it);
    const owned = (id, piece) => st.bag.find((it) => mine(it, id, piece)) || Object.values(st.eq).find((it) => mine(it, id, piece));
    const list = [...ARMOR_SETS, ...JEWEL_SETS, 'combos'];
    if (!this.setSel || !list.includes(this.setSel)) this.setSel = list.find((id) => id !== 'combos' && G.stats.sets[id]) || 'hacthiet';
    list.forEach((id, k) => {
      const x = ox + 18, y = oy + 58 + k * 53, w = 300, on = this.setSel === id;
      ctx.save(); rr(x, y, w, 48, 8); ctx.fillStyle = on ? 'rgba(255,220,140,0.14)' : 'rgba(0,0,0,0.35)'; ctx.fill();
      if (on) { ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore();
      hit(x, y, w, 48, () => { this.setSel = id; });
      if (id === 'combos') {
        icon(0, x + 6, y + 5, 38);
        const nd = Object.keys(st.combos || {}).length;
        text('Kết hợp ẩn', x + 52, y + 22, { s: 16, w: 800, c: '#ffd0e0', st: 3 });
        text('Đã khám phá ' + nd + '/' + Object.keys(COMBOS).length, x + 52, y + 40, { s: 12, w: 600, c: '#b9a98a', st: 0 });
        return;
      }
      const S = SETS[id], c = G.stats.sets[id] || { n: 0, weapon: false };
      const ps = setPieces(id), have = ps.filter((p) => owned(id, p)).length + (S.jewel ? 0 : owned(id, 'weapon') ? 1 : 0);
      icon(S.jewel ? S.jewels.neck.icon : setWeapon(id, cls).icon, x + 6, y + 5, 38);
      text(S.n, x + 52, y + 22, { s: 16, w: 800, c: S.color, st: 3 });
      text((S.jewel ? 'Trang sức' : 'Cấp ' + S.lv + '+') + ' · có ' + have + '/' + (ps.length + (S.jewel ? 0 : 1)), x + 52, y + 40, { s: 12, w: 600, c: '#b9a98a', st: 0 });
      const need = setNeed(id);
      if (c.n > 0 || c.weapon) text(c.n + '/' + need + (c.weapon ? '+TB' : ''), x + w - 10, y + 30, { s: 14, w: 900, a: 'right', c: c.n >= need ? '#7dfce0' : SET_COLOR, st: 3 });
    });
    const x = ox + 340, y = oy + 58, w = 940, h = 636;
    ctx.save(); rr(x, y, w, h, 10); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill(); ctx.restore();
    if (this.setSel === 'combos') { this.combosDetail(x, y, w, h); return; }
    const id = this.setSel, S = SETS[id], c = G.stats.sets[id] || { n: 0, weapon: false }, need = setNeed(id);
    ctx.save(); rr(x, y, w, h, 10); ctx.strokeStyle = S.color; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    text('BỘ ' + S.n.toUpperCase(), x + 24, y + 42, { s: 30, w: 900, f: FT, grad: ['#fff', S.color], st: 5 });
    const bossIds = Object.keys(BOSSES).filter((b) => bossSets(BOSSES[b]).includes(id));
    const src = S.jewel ? 'Rơi từ mọi trùm (6%) và quái tinh anh (0,5%)' : 'Cấp ' + S.lv + '+ · Rơi từ trùm ' + bossIds.map((b) => BOSSES[b].n + ' (' + (MAPS.find((m) => m.boss === b) || {}).n + ')').join(', ');
    text(src, x + 24, y + 68, { s: 14, w: 700, c: '#c8b894', st: 0, maxW: 600 });
    // xem trước nhân vật mặc đủ bộ
    if (!S.jewel) {
      const fake = {};
      for (const p of setPieces(id)) fake[p] = { look: SET_LOOKS[cls][p], set: id };
      fake.weapon = { look: setWeapon(id, cls).look, set: id };
      const px = x + w - 130, py = y + 300;
      glowCircle(px, py - 80, 140, S.color + '44');
      ring(px, py, 64, S.color, 3, 0.8);
      drawHeroAt({ dir: Math.floor(G.t / 0.9) % 8, anim: 'stance', at: G.t }, heroLooks(fake, st.gender), { maxPlus: 0, set: id, wings: true }, px, py, 1.5, G.t);
    }
    const ps = setPieces(id);
    ps.forEach((p, i) => {
      const o = owned(id, p);
      const ic = S.jewel ? S.jewels[p].icon : SET_ICONS[cls][p];
      slot(x + 24 + i * 92, y + 92, 76, ic, o ? 'suthi' : null, o ? o.plus : 0, { set: !!o, dim: !o, label: SET_PIECE_NAME[p], eq: o && Object.values(st.eq).includes(o) });
    });
    const ow = !S.jewel && owned(id, 'weapon');
    if (!S.jewel) slot(x + 24 + 5 * 92 + 24, y + 92, 76, setWeapon(id, cls).icon, ow ? 'huyen' : null, ow ? ow.plus : 0, { set: !!ow, dim: !ow, label: 'Thần binh', eq: ow && Object.values(st.eq).includes(ow) });
    let yy = y + 214;
    text('Đang mặc: ' + c.n + '/' + need + (c.weapon ? ' + ' + setWeapon(id, cls).n : ''), x + 24, yy, { s: 16, w: 800, c: SET_COLOR, st: 0 });
    const tw = S.jewel ? w - 48 : w - 300;
    for (const [n, d] of S.bonus) wrap('(' + n + ' món) ' + d, tw, 15).forEach((ln, i) => { yy += i ? 21 : 30; text(ln, x + 24, yy, { s: 15, w: 700, c: c.n >= n ? '#7dfce0' : '#8a9592', st: 0 }); });
    if (S.reso) wrap('(' + need + ' món + ' + setWeapon(id, cls).n + ') ' + S.reso, tw, 15).forEach((ln, i) => { yy += i ? 21 : 30; text(ln, x + 24, yy, { s: 15, w: 700, c: c.n >= 5 && c.weapon ? '#ffb86b' : '#8a9592', st: 0 }); });
    // kết hợp ẩn liên quan (chỉ hiện khi đã khám phá)
    for (const cid in COMBOS) {
      const C = COMBOS[cid];
      if ((C.w === id || C.s === id) && (st.combos || {})[cid]) { yy += 30; wrap('Kết hợp ẩn ' + C.n + ': ' + C.d, tw, 14).forEach((ln, i) => { yy += i ? 19 : 0; text(ln, x + 24, yy, { s: 14, w: 700, c: G.stats.combos[cid] ? C.color : '#8a7f86', st: 0 }); }); }
    }
    // nguyên liệu + ghép
    const by = y + h - 112;
    ctx.fillStyle = 'rgba(200,160,80,0.3)'; ctx.fillRect(x + 20, by - 14, w - 40, 1);
    icon(69, x + 24, by, 30); text('Mảnh ' + S.n + ': ' + (st.shards[id] || 0), x + 60, by + 21, { s: 15, w: 800, c: SET_COLOR, st: 0 });
    if (!S.jewel) { icon(70, x + 330, by, 30); text('Hồn Thần binh: ' + (st.souls[id] || 0), x + 366, by + 21, { s: 15, w: 800, c: '#ff9a3c', st: 0 }); }
    const missing = ps.find((p) => !owned(id, p));
    const canPiece = missing && (st.shards[id] || 0) >= SHARD_PER_PIECE;
    const bossLv = bossIds.length ? Math.min(...bossIds.map((b) => BOSSES[b].lv)) : 60;
    const ilvl = S.jewel ? Math.max(S.lv, st.lv) : Math.max(S.lv, Math.min(st.lv, bossLv));
    button(x + 24, by + 44, 300, 48, missing ? 'Ghép ' + SET_PIECE_NAME[missing] + ' (' + SHARD_PER_PIECE + ' mảnh)' : 'Đã đủ các món', () => {
      st.shards[id] -= SHARD_PER_PIECE;
      const it = makeSetItem(id, missing, ilvl, cls); st.bag.push(it);
      this.banner('GHÉP THÀNH CÔNG', SET_COLOR, it.n); sfx('rare');
    }, { disabled: !canPiece, green: canPiece, s: 16 });
    if (!S.jewel) {
      const canW = !ow && (st.shards[id] || 0) >= SHARD_PER_WEAPON && (st.souls[id] || 0) >= 1;
      button(x + 336, by + 44, 340, 48, ow ? 'Đã có Thần binh' : 'Rèn Thần binh (' + SHARD_PER_WEAPON + ' mảnh + 1 Hồn)', () => {
        st.shards[id] -= SHARD_PER_WEAPON; st.souls[id]--;
        const it = makeSetItem(id, 'weapon', ilvl, cls); st.bag.push(it);
        this.banner('RÈN THẦN BINH!', '#ff9a3c', it.n); sfx('rare');
      }, { disabled: !canW, s: 15 });
    }
    text('Món trùng tự đổi 10 mảnh · Trùm: 10% món set, 3% Hồn, luôn rơi mảnh', x + w - 24, by + 21, { s: 12, w: 600, a: 'right', c: '#8a8070', st: 0 });
  }
  combosDetail(x, y, w, h) {
    const G = this.G, st = G.st, cls = st.cls || 'chienbinh', found = st.combos || {};
    text('KẾT HỢP ẨN', x + 24, y + 42, { s: 30, w: 900, f: FT, grad: ['#fff', '#ffb0d0'], st: 5 });
    wrap('Mặc Thần binh của một bộ cùng ít nhất 3 món của một bộ KHÁC có thể đánh thức sức mạnh bí ẩn. Hãy tự thử để khám phá!', w - 48, 15).forEach((ln, i) => text(ln, x + 24, y + 72 + i * 21, { s: 15, w: 700, c: '#c8b894', st: 0 }));
    Object.entries(COMBOS).forEach(([id, C], k) => {
      const yy = y + 130 + k * 118, f = found[id], act = G.stats.combos[id];
      ctx.save(); rr(x + 20, yy, w - 40, 104, 10); ctx.fillStyle = act ? 'rgba(255,180,220,0.12)' : 'rgba(0,0,0,0.35)'; ctx.fill(); ctx.strokeStyle = f ? C.color : '#4a4238'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      if (!f) {
        icon(0, x + 36, yy + 26, 52);
        text('???', x + 104, yy + 46, { s: 26, w: 900, f: FT, c: '#8a7f76', st: 3 });
        text('Gợi ý: Thần binh ' + SETS[C.w].n.replace(/./g, (ch, i) => (i ? '•' : ch)) + ' + 3 món bộ ' + SETS[C.s].n.replace(/./g, (ch, i) => (i ? '•' : ch)), x + 104, yy + 76, { s: 14, w: 600, c: '#7a7060', st: 0 });
        return;
      }
      icon(setWeapon(C.w, cls).icon, x + 36, yy + 26, 52);
      text(C.n.toUpperCase() + (act ? '  · ĐANG KÍCH HOẠT' : ''), x + 104, yy + 36, { s: 22, w: 900, f: FT, grad: ['#fff', C.color], st: 4 });
      text(setWeapon(C.w, cls).n + ' + 3 món bộ ' + SETS[C.s].n, x + 104, yy + 60, { s: 14, w: 700, c: '#e8d6b0', st: 0 });
      text(C.d, x + 104, yy + 84, { s: 14, w: 700, c: act ? C.color : '#a89aa0', st: 0, maxW: w - 140 });
    });
  }

  // Bản đồ
  mapScreen() {
    const G = this.G, st = G.st;
    const ox = Math.round((V.W - 1260) / 2), oy = Math.round((V.H - 700) / 2);
    panel(ox, oy, 1260, 700, 'CHỌN BẢN ĐỒ', { close: () => { this.screen = null; } });
    MAPS.forEach((m, k) => {
      const x = ox + 22 + (k % 3) * 408, y = oy + 58 + Math.floor(k / 3) * 316, w = 396, h = 304;
      const cur = G.mapId === m.id, ok = st.lv >= m.req;
      ctx.save(); rr(x, y, w, h, 10); ctx.fillStyle = cur ? 'rgba(255,210,120,0.12)' : 'rgba(0,0,0,0.4)'; ctx.fill(); ctx.strokeStyle = cur ? '#fff3b0' : '#7a6440'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      text(m.n, x + w / 2, y + 38, { s: 23, w: 900, a: 'center', f: FT, grad: ['#fff3c4', '#e0b252'], st: 4, maxW: w - 20 });
      text('Quái cấp ' + m.lv[0] + '–' + m.lv[1] + (m.dark ? ' · Hang tối' : ''), x + w / 2, y + 64, { s: 14, w: 700, a: 'center', c: '#e8d6b0', st: 0 });
      const b = BOSSES[m.boss], bs = bossSets(b);
      text('Trùm: ' + b.n + ' (Lv.' + b.lv + ')', x + w / 2, y + 96, { s: 15, w: 800, a: 'center', c: '#ff8a80', st: 0 });
      text(bs.length ? 'Rơi set: ' + bs.map((i) => SETS[i].n).join(', ') : 'Rơi đồ Hiếm trở lên', x + w / 2, y + 120, { s: 14, w: 700, a: 'center', c: bs.length ? SET_COLOR : '#9fc4ff', st: 0 });
      wrap('Quái: ' + m.mobs.map((k2) => MONSTERS[k2].n).join(', '), w - 40, 13).forEach((ln, i) => text(ln, x + w / 2, y + 152 + i * 19, { s: 13, w: 600, a: 'center', c: '#b9a98a', st: 0 }));
      if (!ok) text('Yêu cầu cấp ' + m.req, x + w / 2, y + 214, { s: 17, w: 900, a: 'center', c: '#ff6b6b', st: 3 });
      button(x + 60, y + h - 64, w - 120, 46, cur ? 'ĐANG Ở ĐÂY' : 'DỊCH CHUYỂN', () => { G.loadMap(m.id); this.screen = null; this.banner(m.n.toUpperCase(), '#ffe7a8', 'Quái cấp ' + m.lv[0] + '–' + m.lv[1]); }, { disabled: cur || !ok, s: 17 });
    });
    text('Tự đánh sẽ tự chuyển sang bản đồ mới khi cao hơn cấp yêu cầu 2 cấp (tắt được trong Cài đặt)', ox + 630, oy + 690, { s: 12, w: 600, a: 'center', c: '#8a8070', st: 0 });
  }

  // Cài đặt
  settingsScreen() {
    const G = this.G, st = G.st, se = st.settings;
    const ox = Math.round((V.W - 900) / 2), oy = Math.round((V.H - 700) / 2);
    panel(ox, oy, 900, 700, 'CÀI ĐẶT', { close: () => { this.screen = null; } });
    let y = oy + 90;
    const toggle = (label, on, fn, x = ox + 40) => {
      ctx.save(); rr(x, y - 20, 26, 26, 5); ctx.fillStyle = on ? '#1c5a2b' : '#222'; ctx.fill(); ctx.strokeStyle = on ? '#4ade80' : '#7a6440'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      if (on) text('✔', x + 13, y, { s: 18, w: 900, a: 'center', st: 0 });
      text(label, x + 38, y, { s: 15, w: 700, c: '#e8d6b0', st: 0 });
      hit(x - 6, y - 28, measure(label, 15) + 60, 38, fn);
    };
    text('Tự phân giải khi nhặt (không áp dụng cho món set):', ox + 40, y, { s: 16, w: 800, c: '#ffd27a', st: 0 }); y += 38;
    ['thuong', 'tot', 'hiem', 'suthi'].forEach((r, k) => { const yy = y; toggle(RAR[r].n, se.salvage[r], () => { se.salvage[r] = !se.salvage[r]; }, ox + 40 + k * 200); y = yy; });
    y += 50;
    text('Phân giải nhanh trong túi sẽ bỏ các độ hiếm:', ox + 40, y, { s: 16, w: 800, c: '#ffd27a', st: 0 }); y += 38;
    ['thuong', 'tot', 'hiem', 'suthi'].forEach((r, k) => { const yy = y; toggle(RAR[r].n, se.quick[r], () => { se.quick[r] = !se.quick[r]; }, ox + 40 + k * 200); y = yy; });
    y += 50;
    text('Tự uống bình máu khi máu dưới:', ox + 40, y, { s: 16, w: 800, c: '#ffd27a', st: 0 });
    [0.3, 0.4, 0.5, 0.6].forEach((v, k) => button(ox + 330 + k * 90, y - 26, 80, 36, Math.round(v * 100) + '%', () => { se.potAt = v; }, { dark: se.potAt !== v, s: 15 }));
    y += 50;
    text('Tự đánh trùm:', ox + 40, y, { s: 16, w: 800, c: '#ffd27a', st: 0 });
    const bm = se.bossMode || 'smart';
    [['smart', 'Khi đủ mạnh'], ['always', 'Luôn đánh'], ['never', 'Không đánh']].forEach(([v, n], k) => button(ox + 200 + k * 150, y - 26, 140, 36, n, () => { se.bossMode = v; }, { dark: bm !== v, s: 14 }));
    if (G.boss && !G.boss.dead && bm === 'smart') text(G.canBossNow() ? 'Trùm hiện tại: ĐỦ SỨC' : 'Trùm hiện tại: CHƯA ĐỦ SỨC', ox + 660, y, { s: 13, w: 800, c: G.canBossNow() ? '#4ade80' : '#ff8a7a', st: 0 });
    y += 50;
    toggle('Tự mặc đồ mạnh hơn khi nhặt', se.autoEquip, () => { se.autoEquip = !se.autoEquip; });
    toggle('Âm thanh', se.sound !== false, () => { se.sound = se.sound === false; setSound(se.sound); }, ox + 470);
    y += 42;
    toggle('Tự uống bình cả khi điều khiển tay', st.autoPot, () => { st.autoPot = !st.autoPot; });
    toggle('Tự đổi sang bản đồ hợp cấp', se.autoMap !== false, () => { se.autoMap = se.autoMap === false; }, ox + 470);
    y += 54;
    button(ox + 40, y - 26, 200, 42, 'Toàn màn hình', () => { const d = document.documentElement; try { (d.requestFullscreen ? d.requestFullscreen() : Promise.resolve()).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) { /* không hỗ trợ */ } }, { s: 15 });
    button(ox + 250, y - 26, 200, 42, 'Lưu game ngay', () => { this.save(); this.toast([['Đã lưu', '#4ade80']]); }, { s: 15, dark: true });
    const conf = this.confirm === 'reset';
    button(ox + 460, y - 26, 170, 42, 'Đổi nhân vật', () => { this.screen = null; this.onSwitch && this.onSwitch(); }, { s: 15, blue: true });
    button(ox + 640, y - 26, 220, 42, conf ? 'Nhấn lần nữa để xóa!' : 'Xóa nhân vật này', () => { if (!conf) { this.confirm = 'reset'; return; } this.confirm = null; this.screen = null; this.onReset && this.onReset(); }, { red: true, s: 14 });
    y += 60;
    const pt = Math.floor((st.playTime || 0) / 60);
    text('Đã chơi: ' + Math.floor(pt / 60) + ' giờ ' + (pt % 60) + ' phút · Quái đã hạ: ' + fmt(st.kills || 0) + ' · Trùm đã hạ: ' + (st.bossKills || 0), ox + 40, y, { s: 14, w: 600, c: '#b9a98a', st: 0 });
    y += 40;
    wrap('Hình ảnh nhân vật, quái, bản đồ và biểu tượng: dự án Flare (flarerpg.org) của Clint Bellanger, Justin Jacobs và các họa sĩ khác, giấy phép CC-BY-SA 3.0. Danh sách đầy đủ trong CREDITS.md.', 820, 13, 600).forEach((ln, k) => text(ln, ox + 40, y + k * 18, { s: 13, w: 600, c: '#7a7060', st: 0 }));
    text('Phím tắt (máy tính): WASD di chuyển · J đánh · 1-4 kỹ năng · Q/E bình · T tự đánh · I túi · U cường hóa · M bản đồ', ox + 40, oy + 676, { s: 12, w: 600, c: '#6a6050', st: 0 });
  }
}
