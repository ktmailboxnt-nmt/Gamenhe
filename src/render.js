// Vẽ thế giới: nền, vật trang trí, nhân vật, quái, đồ rơi, hiệu ứng, số sát thương.
import { frameAt, drawFrameRaw, drawFrameTint, drawTile, tileDef, drawIcon, animDur } from './assets.js';
import { ctx, V, text, beam, ring, glowCircle, slashArc, bolt, shadowEllipse, FT } from './gfx.js';
import { RAR, SETS, DEFAULT_LOOK, LAYER_OF, SLOTS, SET_COLOR, BASE } from './data.js';
import { gdist } from './world.js';

// Thứ tự lớp hình theo hướng nhìn (lấy từ hero_layers của Flare)
const ORDER = [
  ['main', 'feet', 'legs', 'hands', 'chest', 'off', 'head'],
  ['main', 'feet', 'legs', 'hands', 'chest', 'off', 'head'],
  ['main', 'feet', 'legs', 'hands', 'chest', 'off', 'head'],
  ['feet', 'legs', 'hands', 'chest', 'off', 'head', 'main'],
  ['feet', 'legs', 'hands', 'chest', 'off', 'head', 'main'],
  ['feet', 'legs', 'hands', 'chest', 'off', 'head', 'main'],
  ['feet', 'legs', 'hands', 'main', 'chest', 'head', 'off'],
  ['main', 'feet', 'legs', 'hands', 'chest', 'head', 'off'],
];
const ONCE = { swing: 1, die: 1, hit: 1, shoot: 1, cast: 1 };
export const ZOOM = 1.3; // phóng to thế giới cho dễ nhìn trên điện thoại

// Hình nhân vật theo đồ đang mặc
export function heroLooks(eq, gender = 'm') {
  const L = { ...DEFAULT_LOOK };
  const tint = {};
  for (const sl of SLOTS) {
    const it = eq[sl], layer = LAYER_OF[sl];
    if (!it || !layer || !it.look) continue;
    L[layer] = it.look;
    if (it.set) tint[layer] = SETS[it.set];
    else if (it.b && BASE[it.b] && BASE[it.b].tint) tint[layer] = { tint: BASE[it.b].tint, dark: BASE[it.b].dark || 1 };
  }
  // nhân vật nữ: dùng bộ hình f_ (tóc dài thay tóc ngắn)
  if (gender === 'f') for (const k in L) if (L[k]) L[k] = 'f_' + (L[k] === 'head_short' ? 'head_long' : L[k]);
  return { L, tint };
}
export function heroAura(stats, eq) {
  let maxPlus = 0;
  for (const sl of SLOTS) if (eq[sl]) maxPlus = Math.max(maxPlus, eq[sl].plus);
  let set = null, wings = false;
  for (const id in stats.sets) {
    const c = stats.sets[id];
    if (c.n >= 5 && !SETS[id].jewel) { set = id; if (c.weapon) wings = true; }
  }
  return { maxPlus, set, wings };
}
export function drawHeroAt(h, looks, aura, x, y, sc = 1, t = 0) {
  const dir = h.dir;
  if (h.mahoa > 0) {
    sc *= 1.22;
    glowCircle(x, y - 60 * sc, 150 * sc, 'rgba(255,20,50,0.45)', 0.9 + 0.1 * Math.sin(t * 8));
    ring(x, y, 70 * sc + Math.sin(t * 6) * 6, '#ff2244', 4, 0.9);
  }
  // hào quang + cánh phía sau
  if (aura.set) {
    const col = SETS[aura.set].color;
    glowCircle(x, y - 50 * sc, 110 * sc, col + '55', 0.8);
    ring(x, y, 60 * sc + Math.sin(t * 3) * 4, col, 3, 0.7);
  }
  if (aura.maxPlus >= 10) glowCircle(x, y - 55 * sc, 90 * sc, aura.maxPlus >= 13 ? 'rgba(255,120,40,0.55)' : 'rgba(255,200,80,0.45)', 0.9);
  if (aura.wings) drawWings(x, y - 70 * sc, sc, SETS[aura.set].color, t, dir);
  shadowEllipse(x, y, 30 * sc);
  const an = h.anim || 'stance';
  let at = h.at || 0;
  if ((an === 'swing' || an === 'cast' || an === 'shoot') && h.swingDur) at = at * (animDur('default_chest', an) / h.swingDur);
  for (const layer of ORDER[(dir + 1) % 8]) {
    const key = looks.L[layer];
    if (!key) continue;
    const fr = frameAt(key, an, dir, at, !!ONCE[an]);
    if (!fr) continue;
    const st = h.shadow ? { tint: '#5b3fa8', dark: 0.45 } : h.mahoa > 0 && layer !== 'main' ? { tint: '#8a0a1e', dark: 0.75 } : looks.tint[layer];
    if (st) drawFrameTint(ctx, fr, x, y, sc, st.tint, st.dark);
    else drawFrameRaw(ctx, fr, x, y, sc);
  }
}
function drawWings(x, y, sc, color, t, dir) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const flap = Math.sin(t * 4) * 0.12;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side * sc, sc);
    ctx.rotate(-0.25 + flap);
    const g = ctx.createLinearGradient(0, 0, 140, -60);
    g.addColorStop(0, color + 'ee'); g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(60 + k * 10, -70 + k * 22, 150 - k * 18, -40 + k * 30);
      ctx.quadraticCurveTo(70, -10 + k * 12, 6, 8);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function render(G, ui) {
  const W = V.W, H = V.H;
  const cam = G.cam;
  ctx.fillStyle = G.mapDef.dark ? '#07070a' : '#10140c';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  const sx = (Math.random() - 0.5) * G.shake, sy = (Math.random() - 0.5) * G.shake;
  const Z = ZOOM;
  ctx.translate(Math.round(W / 2 + sx), Math.round(H / 2 + sy));
  ctx.scale(Z, Z);
  ctx.translate(-cam.x, -cam.y);
  G.world.drawFloor(ctx, cam.x, cam.y, W / Z, H / Z);
  const vis = (x, y, m = 300) => Math.abs(x - cam.x) < W / 2 / Z + m && Math.abs(y - cam.y) < H / 2 / Z + m;

  // hiệu ứng trên mặt đất
  for (const f of G.fx) {
    const k = f.t / f.dur;
    if (f.type === 'warn') {
      ctx.save(); ctx.fillStyle = `rgba(255,30,30,${0.16 + 0.1 * Math.sin(f.t * 12)})`;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore();
      ring(f.x, f.y, f.r, '#ff3030', 4, 0.9);
      ring(f.x, f.y, f.r * k, '#ff6060', 3, 0.9);
    } else if (f.type === 'ice') {
      ctx.save(); ctx.fillStyle = `rgba(120,200,255,${0.28 * (1 - k)})`;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore();
      ring(f.x, f.y, f.r * (0.5 + k * 0.5), '#bfe6ff', 5, 1 - k);
      for (let n = 0; n < 8; n++) { const a = n * 0.785 + 0.3; glowCircle(f.x + Math.cos(a) * f.r * 0.6, f.y + Math.sin(a) * f.r * 0.3 - 20 * (1 - k), 22, 'rgba(170,225,255,0.85)', 1 - k); }
    } else if (f.type === 'trap') {
      ring(f.x, f.y, 40 + 10 * Math.sin(f.t * 20), '#ffb347', 4, 0.9);
      ring(f.x, f.y, f.r * k, '#ff7a3a', 2, 0.6);
    } else if (f.type === 'rain') {
      ctx.save(); ctx.fillStyle = 'rgba(255,230,160,0.10)'; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore();
      ring(f.x, f.y, f.r, '#ffe08a', 2, 0.6);
    } else if (f.type === 'quake') {
      ring(f.x, f.y, f.r * (0.3 + k * 0.8), f.color || '#ffcf70', 8 * (1 - k), 1 - k);
      ring(f.x, f.y, f.r * (0.1 + k * 0.6), f.color || '#ffcf70', 4, 0.8 - k);
    }
  }
  if (G.hero.shield > 0) ring(G.hero.x, G.hero.y, 55, '#8fb3ff', 4, 0.9);
  // vệt lửa Hỏa Ngục
  if (G.patches.length) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of G.patches) {
      if (!vis(p.x, p.y)) continue;
      const a = Math.min(1, p.t / 0.8);
      glowCircle(p.x, p.y - 6, 46, 'rgba(255,110,20,0.55)', a);
      glowCircle(p.x + Math.sin(G.t * 9 + p.x) * 8, p.y - 18 - (G.t * 40 + p.x) % 20, 16, 'rgba(255,220,120,0.8)', a);
    }
    ctx.restore();
  }

  // đồ rơi
  for (const l of G.loot) {
    if (!vis(l.x, l.y)) continue;
    drawLoot(l, G.t);
  }

  // vật thể sắp theo chiều sâu
  const list = [];
  const h = G.hero;
  for (const d of G.world.decor) if (vis(d.x, d.y, 400)) list.push({ y: d.y, d });
  for (const m of G.monsters) if (vis(m.x, m.y)) list.push({ y: m.y, m });
  for (const c of G.clones) list.push({ y: c.y, clone: c });
  list.push({ y: h.y, hero: true });
  list.sort((a, b) => a.y - b.y);
  const looks = heroLooks(G.st.eq, G.st.gender), aura = heroAura(G.stats, G.st.eq);
  let occluded = false;
  for (const o of list) {
    if (o.d) {
      const d = o.d;
      let a = 1;
      if (d.tall && d.y > h.y && d.y - h.y < 300 && Math.abs(d.x - h.x) < 170) { a = 0.45; occluded = true; }
      ctx.globalAlpha = a;
      drawTile(ctx, G.world.set, d.id, d.x, d.y);
      ctx.globalAlpha = 1;
    } else if (o.m) drawMonster(o.m, G);
    else if (o.clone) {
      const c = o.clone;
      ctx.globalAlpha = Math.min(0.75, c.t * 2);
      drawHeroAt({ dir: c.dir, anim: c.anim, at: c.at, swingDur: 0.5, shadow: true }, looks, { maxPlus: 0, set: null, wings: false }, c.x, c.y, 1, G.t);
      ctx.globalAlpha = 1;
    } else {
      if (h.invul > 0 && Math.floor(G.t * 10) % 2) ctx.globalAlpha = 0.5;
      drawHeroAt(h, looks, aura, h.x, h.y, 1, G.t);
      ctx.globalAlpha = 1;
    }
  }

  // nhân vật bị cây che: vẽ lại mờ phía trên để luôn thấy
  if (occluded) { ctx.globalAlpha = 0.55; drawHeroAt(h, looks, { maxPlus: 0, set: null, wings: false }, h.x, h.y, 1, G.t); ctx.globalAlpha = 1; }

  // đạn
  for (const p of G.proj) {
    if (p.kind === 'arrow') {
      ctx.save(); ctx.strokeStyle = p.color || '#e8d6b0'; ctx.lineWidth = 3; ctx.beginPath();
      const a = Math.atan2(p.vy, p.vx); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - Math.cos(a) * 26, p.y - Math.sin(a) * 26); ctx.stroke(); ctx.restore();
    } else { glowCircle(p.x, p.y, 26, p.color ? p.color + 'e6' : 'rgba(185,140,255,0.9)'); glowCircle(p.x, p.y, 10, 'rgba(255,255,255,0.9)'); }
  }

  // đạn của nhân vật (vẽ cao hơn mặt đất 45)
  for (const p of G.hproj) {
    const y = p.y - 45;
    if (p.kind === 'arrow') {
      ctx.save(); ctx.strokeStyle = p.color || '#fff2c8'; ctx.lineWidth = 3; ctx.shadowColor = p.color || '#ffd27a'; ctx.shadowBlur = 8; ctx.beginPath();
      ctx.moveTo(p.x, y); ctx.lineTo(p.x - Math.cos(p.ang) * 34, y - Math.sin(p.ang) * 17); ctx.stroke(); ctx.restore();
    } else if (p.kind === 'fireball') {
      glowCircle(p.x, y, 44, 'rgba(255,120,30,0.9)'); glowCircle(p.x, y, 16, 'rgba(255,240,180,1)');
    } else { glowCircle(p.x, y, 30, p.color ? 'rgba(255,60,90,0.9)' : 'rgba(110,170,255,0.95)'); glowCircle(p.x, y, 10, 'rgba(255,255,255,0.95)'); }
  }

  // hiệu ứng trên không
  for (const f of G.fx) {
    const k = f.t / f.dur;
    if (f.type === 'slash') {
      const a = (f.dir - 4) * Math.PI / 4;
      slashArc(f.x + Math.cos(a) * 30, f.y + Math.sin(a) * 15, 80, a - 1.3 + k * 0.5, a + 0.9, f.color, 1 - k);
    } else if (f.type === 'spin') {
      slashArc(f.x, f.y, f.r * (0.6 + k * 0.4), k * 8, k * 8 + 4.5, f.color, 1 - k);
      ring(f.x, f.y + 30, f.r * (0.5 + k * 0.5), f.color, 5, 1 - k);
    } else if (f.type === 'bolt') bolt(f.x1, f.y1, f.x2, f.y2, f.color, f.seed + Math.floor(f.t * 30), 1 - k);
    else if (f.type === 'fire') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let n = 0; n < 14; n++) {
        const d = f.r * k * (0.4 + (n % 5) * 0.15), sp = (n / 13 - 0.5) * 1.3;
        const x = f.x + Math.cos(f.ang + sp) * d, y = f.y + Math.sin(f.ang + sp) * d * 0.5;
        glowCircle(x, y, 40 * (1 - k * 0.5), 'rgba(255,140,40,0.85)', 1 - k);
      }
      ctx.restore();
    } else if (f.type === 'burst') {
      glowCircle(f.x, f.y - 40, f.r * (0.4 + k), 'rgba(255,40,60,0.8)', 1 - k);
      ring(f.x, f.y, f.r * (0.3 + k), '#ff3a4a', 6, 1 - k);
    } else if (f.type === 'meteor') {
      const yy = f.y - 520 * (1 - k), xx = f.x + 160 * (1 - k);
      glowCircle(xx, yy - 40, 60, 'rgba(255,110,20,0.9)'); glowCircle(xx, yy - 40, 22, 'rgba(255,240,190,1)');
      ring(f.x, f.y, 120 * k, '#ff6a1a', 3, 0.8);
    } else if (f.type === 'rain') {
      ctx.save(); ctx.strokeStyle = 'rgba(255,236,180,0.9)'; ctx.lineWidth = 2;
      for (let n = 0; n < 14; n++) {
        const ph = (f.t * 3 + n * 0.37) % 1, a = n * 2.4, r = f.r * ((n * 0.61) % 1);
        const x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * 0.5 - 260 * (1 - ph);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y - 30); ctx.stroke();
      }
      ctx.restore();
    } else if (f.type === 'line') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const [w, c] of [[22, 'rgba(255,200,80,0.35)'], [8, 'rgba(255,240,190,0.9)']]) {
        ctx.globalAlpha = 1 - k; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke();
      }
      ctx.restore();
    } else if (f.type === 'pot') {
      for (let n = 0; n < 6; n++) glowCircle(f.x + Math.sin(n * 2 + f.t * 6) * 26, f.y - 30 - k * 90 - n * 8, 10, f.color, 1 - k);
    } else if (f.type === 'pillar') {
      const a = k < 0.2 ? k * 5 : 1 - (k - 0.2) / 0.8;
      beam(f.x, f.y, '#fff1b0', 620, 90 * (1 - k * 0.5), a);
      ring(f.x, f.y, 60 + k * 120, '#fff6c8', 6, a);
      glowCircle(f.x, f.y - 30, 120, 'rgba(255,245,200,0.7)', a);
    } else if (f.type === 'levelup') {
      beam(f.x, f.y, '#ffd84a', 360 * Math.min(1, k * 3), 70, 1 - k);
      ring(f.x, f.y, 60 + k * 90, '#ffe066', 5, 1 - k);
    }
  }

  // số sát thương
  for (const tx of G.texts) {
    const a = Math.max(0, 1 - tx.t);
    const sc = tx.t < 0.12 ? 1.4 - tx.t * 3 : 1;
    const v = typeof tx.v === 'number' ? tx.v.toLocaleString('vi-VN') : tx.v;
    if (tx.kind === 'crit') text(v, tx.x, tx.y, { s: 36 * sc, w: 900, a: 'center', f: FT, grad: ['#fff1a8', '#ffb000', '#ff6a00'], st: 5, alpha: a });
    else if (tx.kind === 'skill') text(v, tx.x, tx.y, { s: 28 * sc, w: 900, a: 'center', f: FT, grad: ['#e0f2ff', '#7cc4ff'], st: 5, alpha: a });
    else if (tx.kind === 'hurt') text(v, tx.x, tx.y, { s: 22, w: 800, a: 'center', c: '#ff4d4d', st: 4, alpha: a });
    else if (tx.kind === 'heal') text(v, tx.x, tx.y, { s: 20, w: 800, a: 'center', c: '#4ade80', st: 4, alpha: a });
    else if (tx.kind === 'dot') text(v, tx.x, tx.y, { s: 17, w: 800, a: 'center', c: '#ffb070', st: 3, alpha: a });
    else if (tx.kind === 'status') text(v, tx.x, tx.y, { s: 20, w: 900, a: 'center', f: FT, grad: ['#fff', '#9fd4ff'], st: 4, alpha: a });
    else text(v, tx.x, tx.y, { s: 24 * sc, w: 800, a: 'center', c: '#fff', st: 4, alpha: a });
  }
  ctx.restore();

  // tông màu riêng của bản đồ
  if (G.mapDef.mood) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = G.mapDef.mood; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (G.mapDef.snow) {
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let n = 0; n < 70; n++) {
      const x = ((n * 137.5 + G.t * (20 + n % 7 * 6) - cam.x * 0.3) % W + W) % W, y = ((n * 91.3 + G.t * (50 + n % 5 * 12)) % H + H) % H;
      ctx.beginPath(); ctx.arc(x, y, 1.2 + (n % 3), 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  // bóng tối cho ngục + viền tối
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${G.mapDef.dark ? 0.72 : 0.45})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function drawMonster(m, G) {
  let a = 1;
  if (m.dead > 2.5) a = Math.max(0, 1 - (m.dead - 2.5) / 1.5);
  ctx.globalAlpha = a;
  const sc = m.s || 1;
  if (!m.dead) shadowEllipse(m.x, m.y, 26 * sc);
  if (m.boss && !m.dead) glowCircle(m.x, m.y - 60 * sc, 140 * sc, 'rgba(255,40,40,0.25)', 1);
  const fr = frameAt(m.d.spr, m.anim, m.dir, m.at, !!ONCE[m.anim]);
  if (fr) {
    if (m.tint) drawFrameTint(ctx, fr, m.x, m.y, sc, m.tint, 1);
    else drawFrameRaw(ctx, fr, m.x, m.y, sc);
    if (m.hurt > 0) { ctx.globalAlpha = 0.35 * a; ctx.globalCompositeOperation = 'lighter'; drawFrameRaw(ctx, fr, m.x, m.y, sc); ctx.globalCompositeOperation = 'source-over'; }
  }
  ctx.globalAlpha = 1;
  if (m.dead) return;
  if (m.frozen > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowCircle(m.x, m.y - 45 * sc, 60 * sc, 'rgba(140,210,255,0.55)', 1); ctx.restore(); ring(m.x, m.y, 34 * sc, '#bfe6ff', 3, 0.9); }
  else if (m.slow > 0) ring(m.x, m.y, 28 * sc, '#7fd8ff', 2, 0.6);
  if (m.para > 0) bolt(m.x - 20, m.y - 110 * sc, m.x + 20, m.y - 60 * sc, '#a8dcff', Math.floor(G.t * 20), 0.9);
  if (m.stun > 0) text('✦ ✦', m.x, m.y - 115 * sc, { s: 16, a: 'center', c: '#ffe066', st: 3 });
  if (!m.boss && (m.hp < m.hpMax || m.elite)) {
    const w = m.elite ? 80 : 56, y = m.y - 105 * sc;
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(m.x - w / 2, y, w, 7);
    ctx.fillStyle = m.elite ? '#ffb000' : '#e53935'; ctx.fillRect(m.x - w / 2 + 1, y + 1, (w - 2) * Math.max(0, m.hp / m.hpMax), 5);
    if (m.elite) text(m.name, m.x, y - 6, { s: 13, w: 800, a: 'center', c: '#ffd27a', st: 3 });
  }
}

function drawLoot(l, t) {
  const bob = Math.sin(t * 3 + l.x) * 3;
  if (l.kind === 'item') {
    const it = l.item, col = it.set ? SET_COLOR : RAR[it.rar].c;
    const big = it.set || ['hiem', 'suthi', 'huyen', 'toi'].includes(it.rar);
    if (big) beam(l.x, l.y, col, it.rar === 'toi' ? 320 : it.rar === 'huyen' || it.set ? 260 : it.rar === 'suthi' ? 210 : 160, 22);
    ctx.save(); ctx.translate(l.x, l.y - 12 + bob); ctx.rotate(-0.35);
    drawIcon(ctx, it.icon, -18, -18, 36); ctx.restore();
    if (big || it.rar === 'tot') {
      ctx.save(); ctx.font = `800 13px system-ui, Roboto, sans-serif`;
      const w = ctx.measureText(it.n).width + 14;
      ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.roundRect(l.x - w / 2, l.y - 52, w, 21, 5); ctx.fill();
      ctx.strokeStyle = col + '99'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      text(it.n, l.x, l.y - 37, { s: 13, w: 800, a: 'center', c: col, st: 0 });
    }
  } else {
    const ic = { gold: 88, stone: 68, protect: 71, hp: 64, mp: 65, shard: 69, soul: 70, ticket: 224 }[l.kind];
    if (l.kind === 'ticket') beam(l.x, l.y, '#ffd24a', 200, 18);
    if (l.kind === 'soul') beam(l.x, l.y, '#ff9a3c', 240, 22);
    if (l.kind === 'shard') beam(l.x, l.y, SET_COLOR, 130, 14, 0.7);
    drawIcon(ctx, ic, l.x - 15, l.y - 26 + bob, 30);
  }
}
