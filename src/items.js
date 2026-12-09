// Tạo đồ, tính chỉ số nhân vật, lực chiến, phân giải, mặc đồ tốt nhất.
import {
  P, RAR, RARITIES, BASES, BASE, AFFIXES, AFFIX_KEYS, SPECIALS, SPECIAL_KEYS, SETS, SET_PIECE_NAME, SET_PIECE_ICON,
  EPITHETS, SLOTS, ENH_BONUS, SHARD_PER_DUP, CLASSES, CLASS_IDS, SET_LOOKS, SET_ICONS, setWeapon, COMBOS,
} from './data.js';

export const rnd = Math.random;
export const pick = (a) => a[Math.floor(rnd() * a.length)];
export function weighted(w) {
  let t = 0; for (const k in w) t += w[k];
  let r = rnd() * t;
  for (const k in w) { r -= w[k]; if (r <= 0) return k; }
  return Object.keys(w)[0];
}
export const kindOfSlot = (s) => (s === 'ring1' || s === 'ring2' ? 'ring' : s);

let nextId = 1;
export function setNextId(n) { nextId = Math.max(nextId, n); }
export function getNextId() { return nextId; }

function rollAffixes(n, rar, exclude = []) {
  const keys = AFFIX_KEYS.filter((k) => !exclude.includes(k));
  const out = [];
  const ri = RARITIES.indexOf(rar);
  for (let i = 0; i < n && keys.length; i++) {
    const k = keys.splice(Math.floor(rnd() * keys.length), 1)[0];
    const v = AFFIXES[k].v * (1 + ri * 0.15) * (0.7 + rnd() * 0.3);
    out.push([k, Math.round(v * 10) / 10]);
  }
  return out;
}
function nameFor(base, rar) {
  if (RARITIES.indexOf(rar) >= 3) return base.n + ' ' + pick(EPITHETS);
  return base.n;
}

// Lớp nhân vật dùng được món này (null = lớp nào cũng dùng được). Đồ cũ chưa có cls là đồ Chiến Binh.
export function itemCls(it) {
  if (it.cls !== undefined) return it.cls;
  if (it.b) return BASE[it.b] ? BASE[it.b].cls || null : null;
  return it.set ? 'chienbinh' : null;
}
// Lớp rơi đồ: 70% đúng lớp đang chơi, 30% lớp khác
export function dropCls(cls) {
  if (rnd() < 0.7) return cls;
  return pick(CLASS_IDS.filter((c) => c !== cls));
}

// Tạo một món thường theo cấp vật phẩm và độ hiếm
export function makeItem(ilvl, rar, kind = null, cls = 'chienbinh') {
  const okCls = (b) => !b.cls || b.cls === cls;
  let pool = BASES.filter((b) => b.lv <= ilvl && okCls(b) && (!kind || b.kind === kind));
  if (!pool.length) pool = BASES.filter((b) => okCls(b) && (!kind || b.kind === kind));
  if (!kind) {
    // chọn loại ô trước cho đều, rồi ưu tiên mẫu cao cấp nhất
    const kinds = [...new Set(pool.map((b) => b.kind))];
    const k = pick(kinds);
    pool = pool.filter((b) => b.kind === k);
  }
  pool.sort((a, b) => b.lv - a.lv);
  const base = rnd() < 0.6 ? pool[0] : pick(pool);
  const it = {
    id: nextId++, b: base.id, kind: base.kind, ilvl, rar, plus: 0,
    aff: rollAffixes(RAR[rar].affix, rar), sp: null, set: null, piece: null,
    n: nameFor(base, rar), icon: base.icon, look: base.look || null, cls: base.cls || null,
  };
  if (rar === 'huyen' || rar === 'toi') it.sp = pick(SPECIAL_KEYS);
  return it;
}
// Món set: piece = head/chest/hands/legs/feet hoặc weapon (Thần binh); trang sức: neck/ring1/ring2
export function makeSetItem(setId, piece, ilvl, cls = 'chienbinh') {
  const S = SETS[setId];
  if (S.jewel) {
    const J = S.jewels[piece], kind = piece === 'neck' ? 'neck' : 'ring';
    return {
      id: nextId++, b: kind === 'neck' ? 'neck3' : 'ring4', kind, ilvl: Math.max(ilvl, S.lv), rar: 'suthi', plus: 0,
      aff: rollAffixes(3, 'suthi'), sp: null, set: setId, piece, n: J.n, icon: J.icon, look: null, cls: null,
    };
  }
  const isW = piece === 'weapon';
  const Wp = setWeapon(setId, cls);
  const rar = isW ? 'huyen' : 'suthi';
  return {
    id: nextId++, b: null, kind: isW ? 'weapon' : piece, ilvl: Math.max(ilvl, S.lv), rar, plus: 0,
    aff: rollAffixes(isW ? 4 : 3, rar), sp: null, set: setId, piece,
    n: isW ? Wp.n : SET_PIECE_NAME[piece] + ' ' + S.n,
    icon: isW ? Wp.icon : SET_ICONS[cls][piece], look: isW ? Wp.look : SET_LOOKS[cls][piece], cls,
  };
}

// Chỉ số chính của món
export function mainStats(it) {
  const m = RAR[it.rar].mult * (1 + ENH_BONUS * it.plus);
  const p = P(it.ilvl);
  const b = it.b ? BASE[it.b] : null;
  const o = {};
  if (it.kind === 'weapon') o.atk = 14 * p * (b ? b.atk : 1.45) * m;
  else if (it.kind === 'offhand' && b.atk) { o.atk = 14 * p * b.atk * m; o.hp = 20 * p * b.hp * m; }
  else if (it.kind === 'offhand') { o.def = 2.0 * p * b.def * m; o.hp = 6 * p * m; }
  else if (it.kind === 'neck') { o.atk = 14 * p * b.atk * m; o.hp = 20 * p * b.hp * m; }
  else if (it.kind === 'ring') o.atk = 14 * p * b.atk * m;
  else { const f = b ? b.def : 1.5; o.def = 1.2 * p * f * m; o.hp = 12 * p * f * m; }
  return o;
}
export function weaponSpeed(it) { return it && it.b ? BASE[it.b].spd : 0.95; }
export const clsOf = (st) => CLASSES[st.cls] || CLASSES.chienbinh;

// Tính toàn bộ chỉ số nhân vật từ cấp + đồ đang mặc
export function computeStats(st, eqOverride = null) {
  const eq = eqOverride || st.eq;
  const lv = st.lv, p = P(lv);
  const s = {
    atk: 8 * p, hp: 80 * p, def: 2 * p, crit: 5, critd: 100, aspd: 0, ls: 0, drop: 0, gold: 0, regen: 0.3, move: 0, skill: 0,
    atkp: 0, hpp: 0, defp: 0, sp: {}, sets: {}, mp: 100 + 2 * lv, dodge: 0, para: 0, dr: 0,
  };
  const C = clsOf(st);
  s.mp += C.mp; s.aspd += C.aspd; s.move += C.move || 0;
  for (const sl of SLOTS) {
    const it = eq[sl];
    if (!it) continue;
    const m = mainStats(it);
    for (const k in m) s[k] += m[k];
    for (const [k, v] of it.aff) s[k] = (s[k] || 0) + v;
    if (it.sp) s.sp[it.sp] = true;
    if (it.set) {
      const c = s.sets[it.set] || (s.sets[it.set] = { n: 0, weapon: false });
      if (it.piece === 'weapon') c.weapon = true; else c.n++;
    }
  }
  // thưởng bộ
  s.flags = {}; s.combos = {};
  const F = s.flags, n = (id) => (s.sets[id] ? s.sets[id].n : 0), w = (id) => !!(s.sets[id] && s.sets[id].weapon);
  const full = (id) => n(id) >= 5 && w(id);
  if (n('hacthiet') >= 2) s.defp += 10;
  if (n('hacthiet') >= 3) s.hpp += 15;
  if (n('hacthiet') >= 5) F.thanhluy = true;
  if (full('hacthiet')) F.hacthietReso = true;
  if (n('huyetlong') >= 2) s.atkp += 8;
  if (n('huyetlong') >= 3) s.ls += 4;
  if (n('huyetlong') >= 5) F.longhuyet = true;
  if (full('huyetlong')) F.huyetlongReso = true;
  if (n('loithan') >= 2) s.aspd += 8;
  if (n('loithan') >= 3) s.para += 6;
  if (n('loithan') >= 5) F.loidinh = true;
  if (full('loithan')) F.loithanReso = true;
  if (n('banghon') >= 2) s.hpp += 10;
  if (n('banghon') >= 3) F.bangSlow = true;
  if (n('banghon') >= 5) F.hanbang = true;
  if (full('banghon')) F.banghonReso = true;
  if (n('hoanguc') >= 2) s.skill += 8;
  if (n('hoanguc') >= 3) F.burnHit = true;
  if (n('hoanguc') >= 5) F.hoalo = true;
  if (full('hoanguc')) F.hoangucReso = true;
  if (n('bongdem') >= 2) s.crit += 5;
  if (n('bongdem') >= 3) s.dodge += 8;
  if (n('bongdem') >= 5) F.amsat = true;
  if (full('bongdem')) F.bongdemReso = true;
  if (n('thanhquang') >= 2) F.thanhRegen = true;
  if (n('thanhquang') >= 3) s.dr += 10;
  if (n('thanhquang') >= 5) F.phucsinh = true;
  if (full('thanhquang')) F.thanhquangReso = true;
  if (n('mathan') >= 2) s.atkp += 15;
  if (n('mathan') >= 3) s.hpp += 15;
  if (n('mathan') >= 5) F.mahoa = true;
  if (full('mathan')) F.mathanReso = true;
  if (n('taiphu') >= 2) s.gold += 20;
  if (n('taiphu') >= 3) { s.drop += 15; F.taiphu = true; }
  if (n('chienthan') >= 2) s.crit += 5;
  if (n('chienthan') >= 3) s.critd += 40;
  if (n('truongsinh') >= 2) s.hpp += 8;
  if (n('truongsinh') >= 3) F.truongsinh = true;
  // kết hợp ẩn: Thần binh của set này + ít nhất 3 món set kia
  for (const id in COMBOS) { const C = COMBOS[id]; if (w(C.w) && n(C.s) >= 3) s.combos[id] = true; }
  if (s.combos.thienma) F.mahoa = true;
  if (s.combos.huyetanh) F.clone = true;
  if (F.bongdemReso) F.clone = true;
  if (s.sp.hutmau) s.ls += 6;
  if (s.sp.chimang) s.critd += 100;
  s.atk *= (1 + s.atkp / 100) * C.atk;
  s.hp *= (1 + s.hpp / 100) * C.hp;
  s.def *= (1 + s.defp / 100) * C.def;
  s.range = C.range;
  s.aspdTotal = 1.25 * weaponSpeed(eq.weapon) * (1 + s.aspd / 100);
  s.moveSpeed = 230 * (1 + s.move / 100);
  s.crit = Math.min(75, s.crit);
  s.power = powerOf(s, lv);
  return s;
}
export function powerOf(s, lv) {
  const p = P(lv);
  const dps = s.atk * s.aspdTotal * (1 + (s.crit / 100) * (s.critd / 100)) * (1 + s.skill / 200);
  let v = dps * 3 + s.hp * 0.5 + s.def * 4 + (s.ls + s.drop / 2 + s.regen * 4) * p * 4;
  v += Object.keys(s.sp).length * 250 * p;
  v += (s.dodge * 2 + s.dr * 3 + s.para * 2) * p * 4;
  const FV = { thanhluy: 400, longhuyet: 500, hacthietReso: 600, huyetlongReso: 700, loidinh: 550, loithanReso: 750, bangSlow: 200, hanbang: 550,
    banghonReso: 750, burnHit: 200, hoalo: 550, hoangucReso: 800, amsat: 600, bongdemReso: 800, thanhRegen: 200, phucsinh: 700, thanhquangReso: 850,
    mahoa: 800, mathanReso: 900, taiphu: 150, truongsinh: 250 };
  for (const k in s.flags) v += (FV[k] || 0) * p;
  v += Object.keys(s.combos).length * 600 * p;
  return Math.round(v);
}
// Lực chiến riêng của một món (để hiển thị)
export function itemPower(it) {
  const m = mainStats(it), p = P(it.ilvl);
  let v = (m.atk || 0) * 4 + (m.def || 0) * 4 + (m.hp || 0) * 0.5;
  for (const [, val] of it.aff) v += val * p * 3;
  if (it.sp) v += 250 * p;
  if (it.set) v += 150 * p;
  return Math.round(v);
}
// Ô sẽ thay khi mặc món này (nhẫn: ô trống hoặc nhẫn yếu hơn)
export function targetSlot(st, it) {
  if (it.kind !== 'ring') return it.kind;
  if (!st.eq.ring1) return 'ring1';
  if (!st.eq.ring2) return 'ring2';
  return itemPower(st.eq.ring1) <= itemPower(st.eq.ring2) ? 'ring1' : 'ring2';
}
// So sánh: lực chiến tăng/giảm nếu mặc món này
export function powerDelta(st, it, base = null) {
  const cur = base || computeStats(st).power;
  const sl = targetSlot(st, it);
  const eq = { ...st.eq, [sl]: it };
  return computeStats(st, eq).power - cur;
}
export function rightCls(st, it) { const c = itemCls(it); return !c || c === (st.cls || 'chienbinh'); }
export function canEquip(st, it) { return rightCls(st, it) && st.lv >= Math.max(1, it.ilvl - 5); }

// Phân giải
export function salvageValue(it) {
  const r = RAR[it.rar].salvage;
  const o = { stone: r.stone + Math.floor(it.plus / 2), gold: Math.round(r.gold * 20 * P(it.ilvl)), protect: 0, shard: 0 };
  if (r.protect && rnd() < r.protect) o.protect = 1;
  if (it.set) o.shard = it.piece === 'weapon' ? SHARD_PER_DUP * 3 : SHARD_PER_DUP;
  return o;
}

// Mặc đồ tốt nhất (tham lam, lặp 2 lượt để tính cả thưởng bộ)
export function bestEquip(st) {
  let changed = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (const sl of SLOTS) {
      const kind = kindOfSlot(sl);
      let best = null, bestP = computeStats(st).power;
      for (const it of st.bag) {
        if (it.kind !== kind || !canEquip(st, it)) continue;
        const eq = { ...st.eq, [sl]: it };
        const pw = computeStats(st, eq).power;
        if (pw > bestP + 0.5) { bestP = pw; best = it; }
      }
      if (best) { equip(st, best, sl); changed++; }
    }
  }
  return changed;
}
export function equip(st, it, sl = null) {
  sl = sl || targetSlot(st, it);
  const i = st.bag.indexOf(it);
  if (i >= 0) st.bag.splice(i, 1);
  const old = st.eq[sl];
  st.eq[sl] = it;
  if (old) st.bag.push(old);
}
export function unequip(st, sl) {
  const it = st.eq[sl];
  if (!it) return;
  st.eq[sl] = null;
  st.bag.push(it);
}
export function sortBag(st) {
  const ri = (r) => RARITIES.indexOf(r);
  st.bag.sort((a, b) => (b.set ? 1 : 0) - (a.set ? 1 : 0) || ri(b.rar) - ri(a.rar) || itemPower(b) - itemPower(a));
}
export function affixText(k, v) {
  const A = AFFIXES[k];
  return [A.n, '+' + String(v).replace('.', ',') + (A.pct ? '%' : '')];
}
export { SPECIALS };
