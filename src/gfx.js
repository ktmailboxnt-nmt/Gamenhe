// Công cụ vẽ giao diện + hiệu ứng (phong cách viền vàng tối)
import { drawIcon } from './assets.js';
import { RAR } from './data.js';

export let ctx = null;
export const V = { W: 1600, H: 740 }; // kích thước logic hiện tại
export function setCtx(c) { ctx = c; }

export const FUI = 'system-ui, Roboto, "Segoe UI", Inter, "DejaVu Sans", sans-serif';
export const FT = 'Georgia, "Noto Serif", "DejaVu Serif", serif';

// ---------- Vùng bấm ----------
let hits = [];
export function clearHits() { hits = []; }
export function hit(x, y, w, h, fn, opt = {}) { hits.push({ x, y, w, h, fn, ...opt }); }
export function findHit(px, py) {
  for (let k = hits.length - 1; k >= 0; k--) {
    const r = hits[k];
    if (r.circle ? (px - r.x) ** 2 + (py - r.y) ** 2 <= r.w * r.w : px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return r;
  }
  return null;
}

// ---------- Chữ ----------
export function text(t, x, y, o = {}) {
  ctx.save();
  const s = o.s || 16;
  ctx.font = `${o.w || 700} ${s}px ${o.f || FUI}`;
  ctx.textAlign = o.a || 'left';
  ctx.textBaseline = 'alphabetic';
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.maxW) {
    const m = ctx.measureText(t).width;
    if (m > o.maxW) ctx.font = `${o.w || 700} ${Math.floor(s * o.maxW / m)}px ${o.f || FUI}`;
  }
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.gb || 14; }
  if (o.st !== 0) {
    ctx.lineJoin = 'round'; ctx.strokeStyle = o.sc || 'rgba(0,0,0,0.9)'; ctx.lineWidth = o.st || 4;
    ctx.strokeText(t, x, y);
  }
  ctx.shadowBlur = 0;
  if (o.grad) {
    const g = ctx.createLinearGradient(0, y - s, 0, y);
    o.grad.forEach((c, i) => g.addColorStop(i / (o.grad.length - 1), c));
    ctx.fillStyle = g;
  } else ctx.fillStyle = o.c || '#fff';
  ctx.fillText(t, x, y);
  ctx.restore();
}
export function measure(t, s = 16, w = 700, f = FUI) { ctx.save(); ctx.font = `${w} ${s}px ${f}`; const m = ctx.measureText(t).width; ctx.restore(); return m; }
// Viết nhiều đoạn màu trên một dòng: parts = [[chữ, màu], ...]
export function richLine(parts, x, y, s = 14) {
  let cx = x;
  for (const [t, c] of parts) { text(t, cx, y, { s, c, st: 3 }); cx += measure(t, s); }
}
// Ngắt dòng theo độ rộng
export function wrap(t, maxW, s = 14, w = 700) {
  const words = t.split(' '), lines = [];
  let cur = '';
  for (const wd of words) {
    const nx = cur ? cur + ' ' + wd : wd;
    if (measure(nx, s, w) > maxW && cur) { lines.push(cur); cur = wd; } else cur = nx;
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------- Khối giao diện ----------
export function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function panel(x, y, w, h, title, o = {}) {
  ctx.save();
  rr(x, y, w, h, 10);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(28,22,16,0.97)'); g.addColorStop(1, 'rgba(10,8,7,0.97)');
  ctx.fillStyle = g; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 24; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 2.5; ctx.strokeStyle = o.border || '#a8833a'; ctx.stroke();
  rr(x + 6, y + 6, w - 12, h - 12, 7); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(200,160,80,0.35)'; ctx.stroke();
  ctx.fillStyle = '#d4a84a';
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx - 8, cy); ctx.fill();
  }
  if (title) {
    const tg = ctx.createLinearGradient(x, 0, x + w, 0);
    tg.addColorStop(0, 'rgba(120,80,20,0)'); tg.addColorStop(0.5, 'rgba(150,100,30,0.55)'); tg.addColorStop(1, 'rgba(120,80,20,0)');
    ctx.fillStyle = tg; ctx.fillRect(x + 10, y + 10, w - 20, 36);
    text(title, x + w / 2, y + 36, { s: 21, a: 'center', f: FT, grad: ['#fff3c4', '#e0b252', '#a6741f'], st: 4 });
  }
  ctx.restore();
  // chặn bấm xuyên qua bảng
  hit(x, y, w, h, () => {});
  if (o.close) {
    closeBtn(x + w - 22, y + 22, o.close);
  }
}
export function closeBtn(x, y, fn) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fillStyle = '#5a1a12'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffcf70'; ctx.stroke(); ctx.restore();
  text('✕', x, y + 6, { s: 17, w: 900, a: 'center', st: 0 });
  hit(x, y, 26, 0, fn, { circle: true });
}
export function button(x, y, w, h, label, fn, o = {}) {
  ctx.save(); rr(x, y, w, h, Math.min(14, h / 2.6));
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  const cs = o.disabled ? ['#4a4a4a', '#262626'] : o.red ? ['#c0392b', '#6e1a12'] : o.green ? ['#3fae5a', '#1c5a2b'] : o.dark ? ['#3a3226', '#1c1712'] : o.blue ? ['#3b7bd1', '#173a6b'] : ['#e2b04f', '#8a5a14'];
  g.addColorStop(0, cs[0]); g.addColorStop(1, cs[1]); ctx.fillStyle = g;
  if (o.glow && !o.disabled) { ctx.shadowColor = o.glow; ctx.shadowBlur = 22; }
  ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = o.active ? 3 : 2;
  ctx.strokeStyle = o.active ? '#fff3b0' : o.dark || o.disabled ? '#7a6440' : '#ffe3a0'; ctx.stroke(); ctx.restore();
  const s = o.s || 17;
  text(label, x + w / 2, y + h / 2 + s * 0.36, { s, w: 800, a: 'center', c: o.disabled ? '#999' : o.dark ? '#e8d6b0' : '#fff', st: 3, f: o.f, maxW: w - 10 });
  if (fn && !o.disabled) hit(x, y, w, h, fn);
}
export function bar(x, y, w, h, pct, c1, c2, label, o = {}) {
  pct = Math.max(0, Math.min(1, pct));
  ctx.save(); rr(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = o.border || '#7a6440'; ctx.stroke();
  if (pct > 0) {
    rr(x + 2, y + 2, Math.max(h - 4, (w - 4) * pct), h - 4, (h - 4) / 2);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fill();
  }
  ctx.restore();
  if (label) text(label, x + w / 2, y + h / 2 + 5, { s: o.s || 13, w: 700, a: 'center', st: 3 });
}
export function slot(x, y, sz, idx, rar, plus, opt = {}) {
  ctx.save();
  const col = opt.border || (rar ? RAR[rar].c : '#5b5040');
  rr(x, y, sz, sz, 6);
  const g = ctx.createRadialGradient(x + sz / 2, y + sz / 2, 2, x + sz / 2, y + sz / 2, sz * 0.75);
  g.addColorStop(0, rar ? col + '55' : 'rgba(40,34,26,0.9)'); g.addColorStop(1, 'rgba(10,8,6,0.95)');
  ctx.fillStyle = g; ctx.fill();
  if (rar === 'huyen' || rar === 'toi' || rar === 'suthi' || opt.set) { ctx.shadowColor = col; ctx.shadowBlur = 12; }
  ctx.lineWidth = opt.sel ? 3 : 2; ctx.strokeStyle = opt.sel ? '#fff3b0' : col; ctx.stroke();
  if (opt.set) { rr(x + 3, y + 3, sz - 6, sz - 6, 4); ctx.shadowBlur = 0; ctx.lineWidth = 1.5; ctx.strokeStyle = '#2dd4bf'; ctx.stroke(); }
  ctx.restore();
  if (idx != null) {
    if (opt.dim) ctx.globalAlpha = 0.3;
    drawIcon(ctx, idx, x + sz * 0.1, y + sz * 0.1, sz * 0.8);
    ctx.globalAlpha = 1;
  }
  if (plus) text('+' + plus, x + sz - 4, y + 15, { s: 13, w: 900, a: 'right', c: '#ffe066', st: 3 });
  if (opt.up) text('▲', x + 4, y + sz - 5, { s: 14, c: '#4ade80', st: 3 });
  if (opt.eq) text('E', x + 5, y + 15, { s: 12, w: 900, c: '#ffd27a', st: 3 });
  if (opt.cnt != null) text(String(opt.cnt), x + sz - 4, y + sz - 5, { s: 12, a: 'right', c: '#fff', st: 3 });
  if (opt.label) text(opt.label, x + sz / 2, y + sz + 14, { s: 11, w: 600, a: 'center', c: '#bfb39a', st: 3 });
  if (opt.fn) hit(x, y, sz, sz, opt.fn);
}
export function roundBtn(x, y, r, idx, o = {}) {
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  const g = ctx.createRadialGradient(x, y - r * 0.3, 2, x, y, r);
  g.addColorStop(0, o.bg1 || 'rgba(70,58,40,0.95)'); g.addColorStop(1, 'rgba(15,12,9,0.95)');
  ctx.fillStyle = g; if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 20; } ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = o.lw || 3; ctx.strokeStyle = o.border || '#c9a04a'; ctx.stroke();
  if (idx != null) { ctx.beginPath(); ctx.arc(x, y, r - 4, 0, 7); ctx.clip(); drawIcon(ctx, idx, x - r * 0.78, y - r * 0.78, r * 1.56); }
  ctx.restore();
  if (o.locked) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.beginPath(); ctx.arc(x, y, r - 3, 0, 7); ctx.fill(); ctx.restore();
    text(o.locked, x, y + 6, { s: 14, w: 800, a: 'center', c: '#ccc', st: 3 });
  } else if (o.cd > 0) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 3, -1.5708, -1.5708 + 6.2832 * o.cd); ctx.fill(); ctx.restore();
    if (o.cdt) text(o.cdt, x, y + 8, { s: 22, w: 900, a: 'center', st: 4 });
  }
  if (o.label) text(o.label, x, y + r + 15, { s: 12, w: 700, a: 'center', c: '#f1e2bd', st: 3 });
  if (o.cnt != null) text(String(o.cnt), x + r - 2, y + r - 2, { s: 13, w: 800, a: 'right', st: 3 });
  if (o.fn) hit(x, y, r + 6, 0, o.fn, { circle: true, hold: o.hold });
}

// ---------- Hiệu ứng ----------
export function glowCircle(x, y, r, color, a = 0.8) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
}
export function ring(x, y, rx, color, lw = 6, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, a);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.shadowColor = color; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.5, 0, 0, 7); ctx.stroke(); ctx.restore();
}
export function beam(x, y, color, h = 230, w = 24, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.6, color + '55'); g.addColorStop(1, color + 'dd');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h, w, h);
  const g2 = ctx.createLinearGradient(0, y - h * 0.8, 0, y);
  g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(255,255,255,0.7)');
  ctx.fillStyle = g2; ctx.fillRect(x - w / 7, y - h * 0.8, w / 3.5, h * 0.8);
  const r = ctx.createRadialGradient(x, y, 0, x, y, w * 2.4);
  r.addColorStop(0, color + 'cc'); r.addColorStop(1, color + '00');
  ctx.fillStyle = r; ctx.beginPath(); ctx.ellipse(x, y, w * 2.4, w * 1.1, 0, 0, 7); ctx.fill();
  ctx.restore();
}
export function slashArc(x, y, r, a0, a1, color, alpha = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 5; k++) {
    ctx.strokeStyle = color; ctx.globalAlpha = alpha * (0.2 + k * 0.15); ctx.lineWidth = 14 - k * 2.5;
    ctx.beginPath(); ctx.ellipse(x, y, r - k * 3, (r - k * 3) * 0.55, 0, a0 + k * 0.06, a1); ctx.stroke();
  }
  ctx.restore();
}
export function bolt(x1, y1, x2, y2, color, seed = 3, alpha = 1) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280) - 0.5;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [lw, al] of [[8, 0.35], [3, 1]]) {
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.globalAlpha = al * alpha; ctx.shadowColor = color; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(x1, y1); s = seed;
    const n = 8; for (let k = 1; k < n; k++) ctx.lineTo(x1 + (x2 - x1) * k / n + rnd() * 30, y1 + (y2 - y1) * k / n + rnd() * 18);
    ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
}
export function shadowEllipse(x, y, r) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, 7); ctx.fill();
}
export function icon(idx, x, y, sz) { drawIcon(ctx, idx, x, y, sz); }

// Định dạng số kiểu Việt Nam
export function fmt(n) {
  n = Math.round(n);
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(2).replace('.', ',') + 'B';
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2).replace('.', ',') + 'M';
  return n.toLocaleString('vi-VN');
}
export function pct(v, d = 0) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toString().replace('.', ',') + '%'; }
