// Lõi game: nhân vật, quái, trùm, đánh nhau, kỹ năng, rơi đồ, tự đánh, lên cấp.
import {
  P, MAPS, MONSTERS, BOSSES, SKILLS, DROP_W, BOSS_DROP_W, RAR, RARITIES, SETS, EXP_NEED, MAX_LV, BAG_SIZE,
  BOSS_RESPAWN, BOSS_FIRST, SHARD_PER_DUP, CLASS_SKILLS, setWeapon, bossSets, ARMOR_PIECES, JEWEL_SETS, JEWEL_PIECES, COMBOS, TICKET_TIME,
} from './data.js';
import { sfx } from './audio.js';
import { World, gdist } from './world.js';
import { needKeys, animDur, need } from './assets.js';
import { computeStats, makeItem, makeSetItem, weighted, pick, rnd, salvageValue, canEquip, powerDelta, clsOf, dropCls, rightCls, itemCls } from './items.js';

export const DIRS = (dx, dy) => (4 + Math.round(Math.atan2(dy * 2, dx) / (Math.PI / 4)) + 8) % 8;

export class Game {
  constructor(state, ui) {
    this.st = state;
    this.ui = ui;
    this.t = 0;
    this.monsters = []; this.loot = []; this.proj = []; this.fx = []; this.texts = [];
    this.hproj = []; this.delayed = [];
    this.shake = 0;
    this.cls = clsOf(state);
    this.skills = CLASS_SKILLS[state.cls] || CLASS_SKILLS.chienbinh;
    this.input = { mx: 0, my: 0, attack: false, moving: false };
    this.manualUntil = 0;
    this.hero = { x: 0, y: 0, dir: 6, anim: 'stance', at: 0, hp: 1, mp: 1, atkCd: 0, swing: 0, swingHit: false, target: null, cds: {}, shield: 0, shieldT: 0, invul: 0, stun: 0, dead: 0, hitN: 0, thanhluyCd: 0, battuCd: 0, regenAcc: 0, potCd: 0,
      rage: 0, mahoa: 0, nextCrit: false, phucsinhCd: 0, pillarT: 6, meteorT: 4, thanhT: 5, trail: 0, cloneCd: 0, loiCd: 0 };
    this.clones = []; this.patches = []; this.mapCheck = 0;
    this.recalc();
    this.hero.hp = this.stats.hp; this.hero.mp = this.stats.mp;
    this.loadMap(state.map || 'rung');
  }
  recalc() {
    this.stats = computeStats(this.st);
    this.hero.hp = Math.min(this.hero.hp, this.stats.hp);
    // khám phá kết hợp ẩn
    const st = this.st; st.combos = st.combos || {};
    for (const id in this.stats.combos) {
      if (st.combos[id]) continue;
      st.combos[id] = true;
      this.ui.banner('KHÁM PHÁ KẾT HỢP ẨN: ' + COMBOS[id].n.toUpperCase(), COMBOS[id].color, COMBOS[id].d);
      this.ui.log([['[Kết hợp ẩn] ', COMBOS[id].color], [COMBOS[id].n + ' đã được kích hoạt!', '#eee']]);
      sfx('rare');
    }
    // thông báo khi vừa mặc đủ bộ
    const act = new Set(Object.keys(this.stats.sets).filter((id) => this.stats.sets[id].n >= (SETS[id].jewel ? 3 : 5)));
    if (this.setActive) for (const id of act) if (!this.setActive.has(id)) {
      const S = SETS[id], k = S.jewel ? 3 : 5;
      this.ui.banner('KÍCH HOẠT BỘ ' + S.n.toUpperCase() + ' (' + k + '/' + k + ')', S.color, S.bonus[S.bonus.length - 1][1]);
      sfx('rare');
    }
    this.setActive = act;
  }
  get mapDef() { return MAPS.find((m) => m.id === this.mapId); }

  // ---------- Bản đồ ----------
  loadMap(id) {
    const m = MAPS.find((x) => x.id === id) || MAPS[0];
    this.mapId = m.id; this.st.map = m.id;
    this.world = new World(m, 11);
    this.monsters = []; this.loot = []; this.proj = []; this.fx = []; this.hproj = []; this.delayed = []; this.clones = []; this.patches = [];
    const c = this.world.center;
    this.hero.x = c.x; this.hero.y = c.y + 40;
    this.cam = { x: this.hero.x, y: this.hero.y };
    this.bossTimer = BOSS_FIRST; this.boss = null;
    this.spawnAcc = 0;
    const boss = BOSSES[m.boss];
    this.mapReady = Promise.all([needKeys([...m.mobs.map((k) => MONSTERS[k].spr), boss.spr]), need('tiles_' + m.tiles)]);
    for (let k = 0; k < 9; k++) this.spawnPack(true);
  }
  monsterLevel() {
    const [a, b] = this.mapDef.lv;
    return Math.max(a, Math.min(b, this.st.lv + Math.floor(rnd() * 3) - 1));
  }
  spawnPack(initial = false) {
    const m = this.mapDef;
    const r = rnd;
    let p = null;
    for (let k = 0; k < 30 && !p; k++) {
      const a = rnd() * Math.PI * 2, d = (initial ? 350 : 650) + rnd() * 500;
      const x = this.hero.x + Math.cos(a) * d, y = this.hero.y + Math.sin(a) * d * 0.5;
      if (!this.world.blocked(x, y, 30)) p = { x, y };
    }
    if (!p) p = this.world.randomSpot(r, this.hero.x, this.hero.y, 600);
    const kind = pick(m.mobs);
    const n = 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const x = p.x + (rnd() - 0.5) * 160, y = p.y + (rnd() - 0.5) * 80;
      if (this.world.blocked(x, y, 20)) continue;
      this.addMonster(kind, x, y, this.monsterLevel(), rnd() < 0.07);
    }
  }
  addMonster(kind, x, y, lv, elite = false) {
    const d = MONSTERS[kind], p = P(lv);
    const mul = elite ? 4 : 1;
    const mo = {
      kind, d, x, y, lv, elite, boss: false, name: (elite ? 'Tinh anh ' : '') + d.n,
      hpMax: 45 * p * d.hp * mul, atk: 8 * p * d.atk * (elite ? 1.5 : 1), def: 2 * p * d.def,
      spd: d.spd, range: d.range, cd: d.cd, atkCd: rnd() * d.cd, dir: Math.floor(rnd() * 8),
      anim: 'stance', at: rnd() * 2, swing: 0, swingHit: false, stun: 0, para: 0, dots: [], dead: 0,
      home: { x, y }, wander: 0, wx: x, wy: y, s: (d.s || 1) * (elite ? 1.2 : 1), tint: elite ? '#d4a017' : d.tint || null, hurt: 0, slowHits: 0, frozen: 0,
    };
    mo.hp = mo.hpMax;
    this.monsters.push(mo);
    return mo;
  }
  spawnBoss() {
    const m = this.mapDef, b = BOSSES[m.boss];
    const p = this.world.randomSpot(rnd, this.hero.x, this.hero.y, 500);
    const P0 = P(b.lv);
    const mo = {
      kind: m.boss, d: b, x: p.x, y: p.y, lv: b.lv, elite: false, boss: true, name: b.n,
      hpMax: 45 * P0 * b.hp, atk: 8 * P0 * b.atk, def: 2 * P0 * b.def, spd: b.spd, range: b.range, cd: b.cd, atkCd: 1,
      dir: 6, anim: 'stance', at: 0, swing: 0, swingHit: false, stun: 0, para: 0, dots: [], dead: 0, s: b.s, tint: b.tint,
      home: { ...p }, wander: 0, wx: p.x, wy: p.y, slamCd: b.slam, slam: 0, hurt: 0, slowHits: 0, frozen: 0,
    };
    mo.hp = mo.hpMax;
    this.monsters.push(mo);
    this.boss = mo;
    this.ui.banner('TRÙM ' + b.n.toUpperCase() + ' XUẤT HIỆN!', '#ff6b6b', 'Xem chấm tím trên bản đồ nhỏ');
    sfx('boss');
    this.ui.log([['[Hệ thống] ', '#ffd27a'], ['Trùm ', '#eee'], [b.n, '#ff7070'], [' đã xuất hiện!', '#eee']]);
  }

  // ---------- Vòng lặp ----------
  update(dt) {
    this.t += dt;
    this.st.playTime = (this.st.playTime || 0) + dt;
    const h = this.hero, S = this.stats;
    this.shake = Math.max(0, this.shake - dt * 30);
    // thời gian hồi
    h.atkCd -= dt; h.potCd -= dt; h.thanhluyCd -= dt; h.battuCd -= dt; h.phucsinhCd -= dt; h.cloneCd -= dt; h.loiCd -= dt;
    if (this.st.bicanh > 0) { this.st.bicanh -= dt; if (this.st.bicanh <= 0) { this.st.bicanh = 0; this.ui.toast([['Vé bí cảnh đã hết giờ', '#ffb4a8']]); } }
    if (!h.dead) this.updateSetFx(dt);
    for (const k in h.cds) h.cds[k] -= dt;
    if (h.invul > 0) h.invul -= dt;
    if (h.shieldT > 0) { h.shieldT -= dt; if (h.shieldT <= 0) h.shield = 0; }
    // hồi máu / năng lượng
    if (!h.dead) {
      h.hp = Math.min(S.hp, h.hp + S.hp * (S.regen / 100) * dt);
      h.mp = Math.min(S.mp, h.mp + 4 * dt);
    }
    // trùm
    if (!this.boss) {
      this.bossTimer -= dt;
      if (this.bossTimer <= 0) this.spawnBoss();
    }
    // sinh quái
    this.spawnAcc += dt;
    const alive = this.monsters.filter((m) => !m.dead && !m.boss).length;
    if (this.spawnAcc > 1.5 && alive < 30) { this.spawnAcc = 0; this.spawnPack(); }

    if (h.dead) {
      h.dead -= dt;
      h.at += dt;
      if (h.dead <= 0) this.revive();
    } else {
      this.updateHero(dt);
    }
    for (const m of this.monsters) this.updateMonster(m, dt);
    this.monsters = this.monsters.filter((m) => !(m.dead && m.dead > 4) && (m.boss || m.dead || m.aggro || gdist(m.x, m.y, h.x, h.y) < 2400));
    this.updateProj(dt);
    this.updateHeroProj(dt);
    for (const d of this.delayed) { d.t -= dt; if (d.t <= 0) d.fn(); }
    this.delayed = this.delayed.filter((d) => d.t > 0);
    this.updateLoot(dt);
    this.updateClones(dt);
    for (const f of this.fx) f.t += dt;
    this.fx = this.fx.filter((f) => f.t < f.dur);
    for (const tx of this.texts) { tx.t += dt; tx.y -= dt * (tx.kind === 'crit' ? 30 : 45); }
    this.texts = this.texts.filter((tx) => tx.t < 1.1);
    // camera
    this.cam.x += (h.x - this.cam.x) * Math.min(1, dt * 8);
    this.cam.y += (h.y - 40 - this.cam.y) * Math.min(1, dt * 8);
    // tự đổi sang bản đồ hợp cấp
    this.mapCheck -= dt;
    if (this.mapCheck <= 0) { this.mapCheck = 3; this.autoMap(); }
  }
  autoMap() {
    const st = this.st;
    if (!st.auto || st.settings.autoMap === false || this.hero.dead || st.temp) return;
    const B = this.boss;
    if (B && !B.dead && B.hp < B.hpMax && gdist(this.hero.x, this.hero.y, B.x, B.y) < 1200) return; // đang đánh trùm dở
    const cur = MAPS.findIndex((m) => m.id === this.mapId);
    let best = cur;
    MAPS.forEach((m, i) => { if (i > best && st.lv >= m.req + 2) best = i; });
    if (best > cur) {
      const m = MAPS[best];
      this.loadMap(m.id);
      this.ui.banner(m.n.toUpperCase(), '#ffe7a8', 'Tự đổi bản đồ hợp cấp · Quái cấp ' + m.lv[0] + '–' + m.lv[1]);
      this.ui.log([['[Hệ thống] ', '#ffd27a'], ['Tự đánh chuyển sang ', '#eee'], [m.n, '#8fd0ff']]);
    }
  }
  // hiệu ứng set chạy theo thời gian: hồi máu Thánh Quang, vệt lửa, mưa thiên thạch, cột sáng, Ma Hóa
  updateSetFx(dt) {
    const h = this.hero, S = this.stats, F = S.flags;
    if (F.thanhRegen) { h.thanhT -= dt; if (h.thanhT <= 0) { h.thanhT = 5; this.heal(S.hp * 0.02); } }
    if (h.mahoa > 0) {
      h.mahoa -= dt;
      if (this.stats.combos.thienma) { h.pillarT -= dt * 3; }
      if (h.mahoa <= 0) { h.mahoa = 0; this.ui.toast([['Ma Hóa kết thúc', '#ff8a9a']]); }
    }
    if (F.hoalo && h.anim === 'run') {
      h.trail += S.moveSpeed * dt;
      if (h.trail > 55) { h.trail = 0; this.patches.push({ x: h.x, y: h.y, t: 2.5, tick: 0 }); if (this.patches.length > 40) this.patches.shift(); }
    }
    for (const p of this.patches) {
      p.t -= dt; p.tick -= dt;
      if (p.tick <= 0) {
        p.tick = 0.5;
        for (const m of this.monsters) if (!m.dead && gdist(p.x, p.y, m.x, m.y) < 60 + (m.boss ? 40 : 0)) { this.damage(m, 0.3, { dot: true, noCrit: true, skill: true }); this.burn(m, 1.5); }
      }
    }
    this.patches = this.patches.filter((p) => p.t > 0);
    if (F.hoangucReso) {
      h.meteorT -= dt;
      if (h.meteorT <= 0) {
        const near = this.monsters.filter((m) => !m.dead && gdist(h.x, h.y, m.x, m.y) < 480 && (!m.boss || this.canBossNow() || !this.st.auto));
        if (near.length) {
          h.meteorT = 8;
          for (let k = 0; k < 3; k++) {
            const t = near[k % near.length];
            this.delayed.push({ t: k * 0.25, fn: () => this.meteor(t.x + (rnd() - 0.5) * 60, t.y + (rnd() - 0.5) * 30, 2.2, 150) });
          }
        } else h.meteorT = 1;
      }
    }
    if (F.thanhquangReso || (this.stats.combos.thienma && h.mahoa > 0)) {
      h.pillarT -= dt;
      if (h.pillarT <= 0) {
        let t = this.boss && !this.boss.dead && gdist(h.x, h.y, this.boss.x, this.boss.y) < 700 ? this.boss : null;
        if (!t) for (const m of this.monsters) if (!m.dead && !m.boss && gdist(h.x, h.y, m.x, m.y) < 600 && (!t || m.hp > t.hp)) t = m;
        if (t) {
          h.pillarT = 20;
          this.fx.push({ type: 'pillar', x: t.x, y: t.y, t: 0, dur: 0.9 });
          this.delayed.push({ t: 0.25, fn: () => { if (!t.dead) this.damage(t, 5, { skill: true }); this.shake = Math.max(this.shake, 8); } });
          sfx('skill');
        } else h.pillarT = 1;
      }
    }
  }
  meteor(x, y, mult, r) {
    this.fx.push({ type: 'meteor', x, y, t: 0, dur: 0.4 });
    this.delayed.push({ t: 0.4, fn: () => {
      this.fx.push({ type: 'burst', x, y, t: 0, dur: 0.5, color: '#ff6a1a', r });
      this.fx.push({ type: 'quake', x, y, t: 0, dur: 0.5, r, color: '#ff9a3c' });
      this.shake = Math.max(this.shake, 7);
      this.areaHit(x, y, r, mult, {}, (m) => this.burn(m, 2));
      sfx('boom');
    } });
  }
  burn(m, t) {
    const d = m.dots.find((x) => x.fire);
    if (d) d.t = Math.max(d.t, t); else m.dots.push({ t, tick: 0.5, dmg: 0.3, color: '#ff9a3c', fire: true });
  }
  // phân thân bóng tối
  spawnClone() {
    const h = this.hero;
    if (h.cloneCd > 0 || this.clones.length >= 2) return;
    h.cloneCd = 5;
    const side = this.clones.length ? -1 : 1;
    this.clones.push({ x: h.x + 60 * side, y: h.y + 20, side, t: 5, cd: 0.2, dir: h.dir, anim: 'stance', at: 0, swingDur: 0.4 });
    this.fx.push({ type: 'burst', x: h.x + 60 * side, y: h.y + 20, t: 0, dur: 0.4, color: '#a07cff', r: 70 });
  }
  updateClones(dt) {
    const h = this.hero;
    for (const c of this.clones) {
      c.t -= dt; c.cd -= dt; c.at += dt;
      const tx = h.x + 60 * c.side, ty = h.y + 20;
      c.x += (tx - c.x) * Math.min(1, dt * 6); c.y += (ty - c.y) * Math.min(1, dt * 6);
      if (c.cd <= 0) {
        const m = this.nearestMonster(c.x, c.y, Math.max(260, this.stats.range), (o) => !o.boss || this.canBossNow() || !this.st.auto);
        if (m) {
          c.cd = 0.6; c.dir = DIRS(m.x - c.x, m.y - c.y); c.anim = this.cls.attack; c.at = 0;
          this.fx.push({ type: 'bolt', x1: c.x, y1: c.y - 50, x2: m.x, y2: m.y - 50, t: 0, dur: 0.2, seed: Math.floor(rnd() * 999), color: '#b89cff' });
          const d = this.damage(m, 0.6, { clone: true });
          if (this.stats.combos.huyetanh) this.heal(d * 0.3, false);
        } else { c.cd = 0.3; if (c.anim !== 'stance' && c.at > 0.4) { c.anim = 'stance'; c.at = 0; } }
      }
    }
    this.clones = this.clones.filter((c) => c.t > 0 && !h.dead);
  }
  gainRage(v) {
    const h = this.hero, S = this.stats;
    if (!S.flags.mahoa || h.mahoa > 0) return;
    h.rage = Math.min(100, h.rage + v * (S.combos.thienma ? 2 : 1));
    if (h.rage >= 100) {
      h.rage = 0; h.mahoa = S.flags.mathanReso ? 25 : 15; h.mahoaExt = 0;
      this.ui.banner('MA THẦN GIÁNG THẾ!', '#ff2244', 'Công +60% · kỹ năng +30% trong ' + h.mahoa + ' giây');
      this.fx.push({ type: 'burst', x: h.x, y: h.y, t: 0, dur: 0.7, color: '#ff2244', r: 220 });
      this.shake = 12; sfx('boss');
    }
  }
  useTicket() {
    const st = this.st;
    if (!st.tickets) { this.ui.toast([['Chưa có Vé bí cảnh (trùm rơi 50%, tinh anh 3%)', '#ffb4a8']]); return; }
    st.tickets--; st.bicanh = (st.bicanh || 0) + TICKET_TIME;
    this.ui.banner('BÍ CẢNH MỞ RA!', '#ffd24a', 'Tỉ lệ rơi đồ ×2 trong ' + Math.round(st.bicanh / 60) + ' phút');
    sfx('rare');
  }

  // ---------- Nhân vật ----------
  updateHero(dt) {
    const h = this.hero, S = this.stats, inp = this.input;
    h.at += dt;
    if (h.stun > 0) { h.stun -= dt; h.anim = 'hit'; return; }
    // đang chém
    if (h.swing > 0) {
      h.swing -= dt;
      if (!h.swingHit && h.swing <= h.swingDur * 0.5) { h.swingHit = true; this.heroHit(); }
      if (h.swing <= 0) { h.anim = 'stance'; h.at = 0; }
    }
    const auto = this.st.auto && this.t > this.manualUntil;
    let mx = 0, my = 0, wantAttack = inp.attack;
    if (inp.moving) { mx = inp.mx; my = inp.my; this.manualUntil = this.t + 1.5; }
    else if (auto) {
      const a = this.autoPlan();
      if (a) { mx = a.mx; my = a.my; wantAttack = wantAttack || a.attack; }
    }
    // tự uống thuốc
    if ((auto || this.st.autoPot) && h.hp < S.hp * (this.st.settings.potAt || 0.4)) this.usePotion('hp');
    if (auto && h.mp < 15) this.usePotion('mp');

    // đánh
    if (wantAttack && h.swing <= 0) {
      const tgt = this.nearestMonster(h.x, h.y, S.range, auto ? (m) => !m.boss || this.canBossNow() : null);
      if (tgt && h.atkCd <= 0) this.startSwing(tgt);
      else if (!tgt && !inp.moving && !(mx || my)) {
        const far = this.nearestMonster(h.x, h.y, S.range + 250);
        if (far) { const d = gdist(h.x, h.y, far.x, far.y); mx = (far.x - h.x) / d; my = (far.y - h.y) / d; }
      }
    }
    if ((mx || my) && h.swing <= 0) {
      const len = Math.hypot(mx, my) || 1;
      const sp = S.moveSpeed * dt;
      let ux = mx / len, uy = my / len;
      // lách vật cản: thử lệch góc dần nếu bị chặn
      if (h.detourT > 0) { h.detourT -= dt; const c = Math.cos(h.detour), s2 = Math.sin(h.detour); [ux, uy] = [ux * c - uy * s2, ux * s2 + uy * c]; }
      if (!this.world.move(h, ux * sp, uy * sp * 0.62, 18)) {
        for (const a of [0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) {
          const c = Math.cos(a), s2 = Math.sin(a), vx = ux * c - uy * s2, vy = ux * s2 + uy * c;
          if (this.world.move(h, vx * sp, vy * sp * 0.62, 18)) { h.detour = a; h.detourT = 0.6; ux = vx; uy = vy; break; }
        }
      }
      h.dir = DIRS(ux, uy * 0.62);
      if (h.anim !== 'run') { h.anim = 'run'; h.at = 0; }
    } else if (h.swing <= 0 && h.anim !== 'stance') { h.anim = 'stance'; h.at = 0; }
  }
  nearestMonster(x, y, maxD, filter = null) {
    let best = null, bd = maxD;
    for (const m of this.monsters) {
      if (m.dead || (filter && !filter(m))) continue;
      const d = gdist(x, y, m.x, m.y) - (m.boss ? 40 : 0);
      if (d < bd) { bd = d; best = m; }
    }
    return best;
  }
  startSwing(tgt) {
    const h = this.hero, S = this.stats;
    h.target = tgt;
    h.dir = DIRS(tgt.x - h.x, tgt.y - h.y);
    const an = this.cls.attack;
    const dur = Math.min(animDur('default_chest', an), 1 / S.aspdTotal);
    h.swing = h.swingDur = Math.max(0.28, dur);
    h.swingHit = false; h.anim = an; h.at = 0;
    h.atkCd = 1 / S.aspdTotal;
  }
  heroHit() {
    const h = this.hero;
    const t = h.target;
    if (this.cls.proj) {
      // đánh xa: bắn tên / cầu phép bay tới mục tiêu
      if (!t || t.dead) return;
      const orb = this.cls.proj === 'orb';
      this.shoot({ kind: orb ? 'orb' : 'arrow', tgt: t, sp: orb ? 760 : 980, color: this.stats.flags.huyetlongReso ? '#ff4d6d' : null, onHit: (x, y) => {
        if (!t.dead) this.damage(t, 1, { basic: true });
        if (orb) {
          // cầu phép nổ lan nhẹ
          this.fx.push({ type: 'burst', x, y, t: 0, dur: 0.3, color: '#7cb8ff', r: 70 });
          for (const o of this.monsters) if (o !== t && !o.dead && gdist(x, y, o.x, o.y) < 85) this.damage(o, 0.35, { noCrit: true });
        }
      } });
      return;
    }
    if (!t || t.dead || gdist(h.x, h.y, t.x, t.y) > 150) return;
    this.fx.push({ type: 'slash', x: h.x, y: h.y - 40, dir: h.dir, t: 0, dur: 0.22, color: this.stats.flags.huyetlongReso ? '#ff4d6d' : '#ffd27a' });
    this.damage(t, 1, { basic: true });
  }
  // gây sát thương lên quái
  damage(m, mult, o = {}) {
    if (m.dead) return 0;
    const h = this.hero, S = this.stats;
    let atk = S.atk;
    const F = S.flags;
    if (F.huyetlongReso && h.hp >= S.hp * 0.9) atk *= 1.25;
    if (h.mahoa > 0) atk *= 1.6;
    let dmg = atk * mult * (0.9 + rnd() * 0.2);
    if (o.skill) dmg *= (1 + S.skill / 100) * (h.mahoa > 0 ? 1.3 : 1);
    let crit = !o.noCrit && rnd() * 100 < S.crit + (o.critBonus || 0);
    let triple = false;
    if (h.nextCrit && !o.noCrit && !o.dot && !o.clone) { crit = true; triple = true; h.nextCrit = false; }
    if (crit) dmg *= triple ? 3 : 1 + S.critd / 100;
    if (m.para > 0 && S.sp.telet) dmg *= 1.5;
    if (m.frozen > 0) { if (F.hanbang) dmg *= 1.4; if (o.bolt && S.combos.loibang) { dmg *= 2; if (rnd() < 0.3) this.addText(m.x, m.y - 130 * (m.s || 1), 'VỠ BĂNG', 'status'); } }
    if (S.combos.banghoa && (m.slow > 0 || m.frozen > 0) && m.dots.some((d) => d.fire)) dmg *= 1.8;
    dmg = Math.max(1, dmg - m.def * 0.5);
    m.hp -= dmg; m.hurt = 0.12;
    this.addText(m.x + (rnd() - 0.5) * 30, m.y - 90 * (m.s || 1), Math.round(dmg), crit ? 'crit' : o.skill ? 'skill' : o.dot ? 'dot' : 'n');
    if (crit) { this.shake = Math.max(this.shake, 4); sfx('crit'); } else if (!o.dot) sfx(o.skill ? 'hit2' : 'hit');
    // hút máu
    if (S.ls > 0 && !o.dot) this.heal(dmg * S.ls / 100, false);
    if (crit && S.flags.longhuyet) this.heal(S.hp * 0.02, false);
    if (crit && !o.clone && F.clone && rnd() < (F.bongdemReso ? 0.2 : 0.12)) this.spawnClone();
    // hiệu ứng đặc biệt từ đòn thường
    if (o.basic) {
      this.gainRage(2);
      if (F.loidinh && m.para > 0 && h.loiCd <= 0) { h.loiCd = 0.8; this.chainLightning(m, 3, 1.5, 0); }
      if ((S.sp.telet && rnd() < 0.12) || (S.para > 0 && rnd() * 100 < S.para)) this.paralyze(m, 1);
      if (F.burnHit) this.burn(m, 3);
      if (S.sp.setlan && rnd() < 0.12) this.chainLightning(m, 3, 1.2, 0);
      if (S.flags.longhuyet) {
        h.hitN++;
        if (h.hitN >= 10) {
          h.hitN = 0;
          this.fx.push({ type: 'burst', x: m.x, y: m.y, t: 0, dur: 0.6, color: '#ff2a3a', r: 200 });
          for (const o2 of this.monsters) if (!o2.dead && gdist(m.x, m.y, o2.x, o2.y) < 200) this.damage(o2, 3, { skill: true, noCrit: true });
          this.shake = 8;
        }
      }
    }
    // Băng Hồn: đòn đánh và kỹ năng làm chậm; trúng 3 lần thì đóng băng
    if (F.bangSlow && (o.basic || (o.skill && !o.dot)) && !o.clone && m.hp > 0) {
      if (F.hanbang && m.frozen <= 0 && ++m.slowHits >= 3) { m.slowHits = 0; this.freeze(m, 2); }
      m.slow = Math.max(m.slow || 0, 2);
    }
    if (!m.boss && !o.dot && m.swing <= 0 && m.stun <= 0) { m.anim = 'hit'; m.at = 0; m.hitT = 0.22; }
    if (m.hp <= 0) this.kill(m);
    return dmg;
  }
  freeze(m, t) {
    const tt = m.boss ? t * 0.35 : t;
    m.frozen = Math.max(m.frozen, tt); m.stun = Math.max(m.stun, tt);
    this.addText(m.x, m.y - 120 * (m.s || 1), 'ĐÓNG BĂNG', 'status');
  }
  paralyze(m, t) { const tt = m.boss ? t * 0.5 : t; m.para = Math.max(m.para, tt); this.addText(m.x, m.y - 120 * (m.s || 1), 'TÊ LIỆT', 'status'); }
  stunM(m, t) { m.stun = Math.max(m.stun, m.boss ? t * 0.35 : t); }
  chainLightning(first, n, mult, para) {
    let cur = first; const hitSet = new Set();
    const boost = this.stats.flags.loithanReso;
    if (boost) n += 3;
    let px = this.hero.x, py = this.hero.y - 60;
    for (let k = 0; k <= n && cur; k++) {
      hitSet.add(cur);
      this.fx.push({ type: 'bolt', x1: px, y1: py, x2: cur.x, y2: cur.y - 50, t: 0, dur: 0.3, seed: Math.floor(rnd() * 1000), color: '#a8dcff' });
      this.damage(cur, boost ? mult * (1 + 0.2 * k) : mult, { skill: true, bolt: true });
      if (para) this.paralyze(cur, para);
      px = cur.x; py = cur.y - 50;
      cur = this.nearestMonster(cur.x, cur.y, 260, (m) => !hitSet.has(m));
    }
  }
  // đạn của nhân vật: bay theo mục tiêu (tọa độ mặt đất), chạm thì gọi onHit(x, y)
  shoot(o) {
    const h = this.hero;
    const p = { x: h.x, y: h.y, t: 0, ...o };
    if (o.tgt) { p.tx = o.tgt.x; p.ty = o.tgt.y; }
    this.hproj.push(p);
  }
  updateHeroProj(dt) {
    for (const p of this.hproj) {
      p.t += dt;
      if (p.tgt && !p.tgt.dead) { p.tx = p.tgt.x; p.ty = p.tgt.y; }
      const dx = p.tx - p.x, dy = (p.ty - p.y) * 2, d = Math.hypot(dx, dy);
      const step = p.sp * dt;
      p.ang = Math.atan2(p.ty - p.y, dx);
      if (d <= step + 12 || p.t > 2) { p.x = p.tx; p.y = p.ty; p.done = true; p.onHit && p.onHit(p.x, p.y); continue; }
      p.x += dx / d * step; p.y += dy / d * step / 2;
    }
    this.hproj = this.hproj.filter((p) => !p.done);
  }
  areaHit(x, y, r, mult, o = {}, each = null) {
    for (const m of this.monsters) {
      if (m.dead || gdist(x, y, m.x, m.y) > r + (m.boss ? 40 : 0)) continue;
      this.damage(m, mult, { skill: true, ...o });
      if (each && !m.dead) each(m);
    }
  }
  heal(v, show = true) {
    const h = this.hero; const before = h.hp;
    h.hp = Math.min(this.stats.hp, h.hp + v);
    if (show && h.hp - before > 1) this.addText(h.x, h.y - 110, '+' + Math.round(h.hp - before), 'heal');
  }
  useSkill(i) {
    const sk = this.skills[i], h = this.hero, S = this.stats;
    if (!sk || h.dead || h.stun > 0) return false;
    if (this.st.lv < sk.lv) { this.ui.toast([['Mở khóa ở cấp ' + sk.lv, '#ffb4a8']]); return false; }
    if ((h.cds[sk.id] || 0) > 0 || h.mp < sk.mp) return false;
    // kỹ năng đánh xa cần có mục tiêu trong tầm
    const ranged = this.cls.proj;
    const tgt = ranged ? this.nearestMonster(h.x, h.y, 620) : null;
    if (ranged && !tgt) { this.ui.toast([['Không có mục tiêu trong tầm', '#ffb4a8']]); return false; }
    h.mp -= sk.mp; h.cds[sk.id] = sk.cd * (S.flags.loithanReso ? 0.7 : 1);
    sfx('skill');
    h.swing = h.swingDur = 0.35; h.swingHit = true; h.anim = this.cls.attack; h.at = 0;
    if (tgt) h.dir = DIRS(tgt.x - h.x, tgt.y - h.y);
    const red = S.flags.huyetlongReso;
    const bleed = (m) => { if (red) m.dots.push({ t: 3, tick: 0, dmg: 0.25, color: '#ff4d6d' }); };
    if (ranged) { this.rangedSkill(sk, tgt, bleed); return true; }
    const inR = (r) => this.monsters.filter((m) => !m.dead && gdist(h.x, h.y, m.x, m.y) < r + (m.boss ? 40 : 0));
    if (sk.id === 'tramnguyet') {
      const red = S.flags.huyetlongReso;
      this.fx.push({ type: 'spin', x: h.x, y: h.y - 30, t: 0, dur: 0.4, r: sk.r, color: red ? '#ff4d6d' : '#ffe08a' });
      for (const m of inR(sk.r)) {
        this.damage(m, sk.mult, { skill: true });
        if (red && !m.dead) m.dots.push({ t: 3, tick: 0, dmg: 0.25, color: '#ff4d6d' });
      }
    } else if (sk.id === 'diachan') {
      this.fx.push({ type: 'quake', x: h.x, y: h.y, t: 0, dur: 0.6, r: sk.r });
      this.shake = 10;
      for (const m of inR(sk.r)) { this.damage(m, sk.mult, { skill: true }); this.stunM(m, sk.stun); }
    } else if (sk.id === 'loikich') {
      const t = this.nearestMonster(h.x, h.y, 450);
      if (t) { h.dir = DIRS(t.x - h.x, t.y - h.y); this.chainLightning(t, sk.chain, sk.mult, sk.para); }
      else this.fx.push({ type: 'bolt', x1: h.x, y1: h.y - 300, x2: h.x, y2: h.y - 40, t: 0, dur: 0.3, seed: 5, color: '#a8dcff' });
    } else if (sk.id === 'hoaquyen') {
      const t = this.nearestMonster(h.x, h.y, 400);
      if (t) h.dir = DIRS(t.x - h.x, t.y - h.y);
      const ang = (h.dir - 4) * Math.PI / 4;
      const fx = Math.cos(ang), fy = Math.sin(ang) * 0.5;
      this.fx.push({ type: 'fire', x: h.x, y: h.y - 20, ang, t: 0, dur: 0.55, r: sk.r });
      for (const m of this.monsters) {
        if (m.dead) continue;
        const dx = m.x - h.x, dy = (m.y - h.y) * 2, d = Math.hypot(dx, dy);
        if (d > sk.r + (m.boss ? 40 : 0)) continue;
        const dot = d < 1 ? 1 : (dx * fx + dy * fy * 2) / d;
        if (dot < 0.6) continue;
        this.damage(m, sk.mult, { skill: true });
        if (!m.dead) m.dots.push({ t: sk.burn, tick: 0, dmg: 0.3, color: '#ff9a3c' });
      }
    }
    return true;
  }
  rangedSkill(sk, t, bleed) {
    const h = this.hero;
    if (sk.id === 'hoacau') {
      this.shoot({ kind: 'fireball', tgt: t, sp: 720, onHit: (x, y) => {
        this.fx.push({ type: 'burst', x, y, t: 0, dur: 0.45, color: '#ff8a2a', r: sk.r });
        this.shake = Math.max(this.shake, 5);
        this.areaHit(x, y, sk.r, sk.mult, {}, (m) => { m.dots.push({ t: sk.burn, tick: 0, dmg: 0.3, color: '#ff9a3c' }); bleed(m); });
      } });
    } else if (sk.id === 'bangtran') {
      const x = t.x, y = t.y;
      this.fx.push({ type: 'ice', x, y, t: 0, dur: 0.8, r: sk.r });
      this.areaHit(x, y, sk.r, sk.mult, {}, (m) => { m.slow = Math.max(m.slow || 0, sk.slow); });
    } else if (sk.id === 'loivu') {
      this.chainLightning(t, sk.chain, sk.mult, sk.para);
    } else if (sk.id === 'thienthach') {
      const cx = t.x, cy = t.y;
      for (let k = 0; k < sk.n3; k++) {
        this.delayed.push({ t: k * 0.3, fn: () => {
          const a = rnd() * 6.28, r = k ? 40 + rnd() * 70 : 0;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.5;
          this.fx.push({ type: 'meteor', x, y, t: 0, dur: 0.4 });
          this.delayed.push({ t: 0.4, fn: () => {
            this.fx.push({ type: 'burst', x, y, t: 0, dur: 0.5, color: '#ff6a1a', r: sk.r });
            this.fx.push({ type: 'quake', x, y, t: 0, dur: 0.5, r: sk.r, color: '#ff9a3c' });
            this.shake = Math.max(this.shake, 9);
            this.areaHit(x, y, sk.r, sk.mult);
          } });
        } });
      }
    } else if (sk.id === 'lientien') {
      const list = this.monsters.filter((m) => !m.dead && gdist(h.x, h.y, m.x, m.y) < 640)
        .sort((a, b) => gdist(h.x, h.y, a.x, a.y) - gdist(h.x, h.y, b.x, b.y)).slice(0, sk.n5);
      for (let k = 0; k < sk.n5; k++) {
        const m = list[k % list.length];
        this.delayed.push({ t: k * 0.05, fn: () => this.shoot({ kind: 'arrow', tgt: m, sp: 1100, color: '#ffe08a', onHit: () => { if (!m.dead) { this.damage(m, sk.mult, { skill: true }); if (!m.dead) bleed(m); } } }) });
      }
    } else if (sk.id === 'muaten') {
      const x = t.x, y = t.y;
      this.fx.push({ type: 'rain', x, y, t: 0, dur: sk.ticks * 0.25 + 0.2, r: sk.r });
      for (let k = 0; k < sk.ticks; k++) this.delayed.push({ t: 0.2 + k * 0.25, fn: () => this.areaHit(x, y, sk.r, sk.mult) });
    } else if (sk.id === 'xuyentam') {
      const dx = t.x - h.x, dy = (t.y - h.y) * 2, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      const x2 = h.x + ux * sk.len, y2 = h.y + uy * sk.len / 2;
      this.fx.push({ type: 'line', x1: h.x, y1: h.y - 45, x2, y2: y2 - 45, t: 0, dur: 0.35 });
      for (const m of this.monsters) {
        if (m.dead) continue;
        const mx = m.x - h.x, my = (m.y - h.y) * 2, along = mx * ux + my * uy, perp = Math.abs(mx * uy - my * ux);
        if (along > -20 && along < sk.len && perp < 55 + (m.boss ? 40 : 0)) this.damage(m, sk.mult, { skill: true, critBonus: 30 });
      }
      this.shake = Math.max(this.shake, 5);
    } else if (sk.id === 'baino') {
      const x = t.x, y = t.y;
      this.fx.push({ type: 'trap', x, y, t: 0, dur: 0.6, r: sk.r });
      this.delayed.push({ t: 0.6, fn: () => {
        this.fx.push({ type: 'burst', x, y, t: 0, dur: 0.5, color: '#ff5a2a', r: sk.r });
        this.shake = Math.max(this.shake, 10);
        this.areaHit(x, y, sk.r, sk.mult, {}, (m) => this.stunM(m, sk.stun));
      } });
    }
  }
  usePotion(kind) {
    const h = this.hero, S = this.stats, st = this.st;
    if (h.potCd > 0 || h.dead) return;
    const key = kind === 'hp' ? 'hpPot' : 'mpPot';
    if (st[key] <= 0) {
      // tự mua nếu đủ vàng
      const cost = Math.round(40 * P(st.lv));
      if (st.gold >= cost * 10) { st.gold -= cost * 10; st[key] += 10; this.ui.toast([['Mua 10 bình ' + (kind === 'hp' ? 'máu' : 'năng lượng') + ' (-' + cost * 10 + ' vàng)', '#ffd966']]); }
      else return;
    }
    if (kind === 'hp' && h.hp >= S.hp) return;
    if (kind === 'mp' && h.mp >= S.mp) return;
    st[key]--; h.potCd = 1.2;
    if (kind === 'hp') { this.heal(S.hp * 0.4); this.fx.push({ type: 'pot', x: h.x, y: h.y, t: 0, dur: 0.6, color: '#ff5a4a' }); }
    else { h.mp = Math.min(S.mp, h.mp + S.mp * 0.5); this.fx.push({ type: 'pot', x: h.x, y: h.y, t: 0, dur: 0.6, color: '#59a8ff' }); }
  }
  hurtHero(dmg, src = null) {
    const h = this.hero, S = this.stats;
    if (h.dead || h.invul > 0) return;
    if (S.dodge > 0 && rnd() * 100 < S.dodge) {
      this.addText(h.x, h.y - 110, 'NÉ', 'status');
      if (S.flags.amsat) h.nextCrit = true;
      return;
    }
    dmg = Math.max(dmg * 0.1, dmg - S.def * 0.5) * (0.9 + rnd() * 0.2) * (1 - S.dr / 100);
    this.gainRage(3);
    if (S.flags.hacthietReso && src && !src.dead) { const back = dmg * 0.2; src.hp -= back; if (src.hp <= 0) this.kill(src); }
    if (h.shield > 0) { const a = Math.min(h.shield, dmg); h.shield -= a; dmg -= a; }
    if (dmg <= 0) return;
    h.hp -= dmg;
    this.addText(h.x + (rnd() - 0.5) * 20, h.y - 105, '-' + Math.round(dmg), 'hurt');
    if (S.flags.thanhluy && h.thanhluyCd <= 0 && h.hp > 0 && h.hp < S.hp * 0.3) {
      h.thanhluyCd = 60; h.shield = S.hp * 0.3; h.shieldT = 10;
      this.ui.banner('THÀNH LŨY!', '#8fb3ff', 'Khiên Hắc Thiết bảo vệ bạn');
      if (S.flags.hacthietReso) for (const m of this.monsters) if (!m.dead && gdist(h.x, h.y, m.x, m.y) < 240) this.stunM(m, 2);
    }
    if (h.hp <= 0) {
      if (S.sp.batTu && h.battuCd <= 0) { h.hp = 1; h.invul = 2; h.battuCd = 90; this.ui.banner('BẤT TỬ!', '#ffd27a'); return; }
      if (S.flags.phucsinh && h.phucsinhCd <= 0) {
        h.hp = S.hp * 0.5; h.invul = 2; h.phucsinhCd = 180;
        this.ui.banner('PHỤC SINH!', '#fff1b0', 'Thánh Quang hồi sinh bạn (hồi 3 phút)');
        this.fx.push({ type: 'pillar', x: h.x, y: h.y, t: 0, dur: 1.0 });
        if (S.flags.thanhquangReso) this.areaHit(h.x, h.y, 250, 3, { noCrit: true });
        sfx('level');
        return;
      }
      this.die();
    }
  }
  die() {
    this.deaths = (this.deaths || 0) + 1; this.lastDeathT = this.t;
    const h = this.hero;
    h.hp = 0; h.dead = 4; h.anim = 'die'; h.at = 0; h.swing = 0; h.mahoa = 0; h.rage = 0;
    sfx('die');
    const loss = Math.round(EXP_NEED(this.st.lv) * 0.05);
    this.st.exp = Math.max(0, this.st.exp - loss);
    this.ui.banner('BẠN ĐÃ GỤC NGÃ', '#ff4d4d', 'Hồi sinh sau 4 giây · mất ' + loss + ' EXP');
  }
  revive() {
    const h = this.hero, c = this.world.center;
    h.dead = 0; h.hp = this.stats.hp; h.mp = this.stats.mp; h.x = c.x; h.y = c.y + 40; h.anim = 'stance'; h.invul = 3;
    for (const m of this.monsters) if (!m.dead && !m.boss && gdist(h.x, h.y, m.x, m.y) < 400) { m.x = m.home.x; m.y = m.home.y; }
  }

  // ---------- Tự đánh ----------
  autoPlan() {
    const h = this.hero, S = this.stats;
    // nhặt đồ gần
    let lb = null, ld = 520;
    if (this.st.bag.length >= BAG_SIZE) this.autoClean();
    // phát hiện kẹt: không nhúc nhích khi đang muốn đi tới đồ
    if (this.lastPlanLoot) {
      const moved = Math.hypot(h.x - (this.stuckX || 0), h.y - (this.stuckY || 0));
      if (moved > 6) { this.stuckX = h.x; this.stuckY = h.y; this.stuckT = 0; }
      else if ((this.stuckT = (this.stuckT || 0) + 1) > 90) { this.lastPlanLoot.ignore = this.t + 30; this.stuckT = 0; }
    }
    this.lastPlanLoot = null;
    for (const l of this.loot) {
      if (l.ignore && l.ignore > this.t) continue;
      if (l.kind === 'item' && this.st.bag.length >= BAG_SIZE && !this.willSalvage(l.item)) continue;
      const d = gdist(h.x, h.y, l.x, l.y);
      if (d < ld) { ld = d; lb = l; }
    }
    // dùng kỹ năng
    const ranged = !!this.cls.proj;
    const near = this.monsters.filter((m) => !m.dead && gdist(h.x, h.y, m.x, m.y) < 200);
    const inReach = ranged ? this.monsters.filter((m) => !m.dead && gdist(h.x, h.y, m.x, m.y) < S.range + 40 && !(m.boss && !this.canBossNow())) : near;
    const hasBig = inReach.some((m) => m.boss || m.elite);
    for (let i = 0; i < this.skills.length; i++) {
      const sk = this.skills[i];
      if (this.st.lv < sk.lv || (h.cds[sk.id] || 0) > 0 || h.mp < sk.mp + 5) continue;
      if (ranged) {
        if (!inReach.length) break;
        // tê liệt, tên liên hoàn, xuyên tâm: đánh ngay; kỹ năng vùng: khi có đám hoặc quái to
        const single = ['hoacau', 'loivu', 'lientien', 'xuyentam'].includes(sk.id);
        if (single || inReach.length >= 3 || hasBig) { this.useSkill(i); break; }
        continue;
      }
      if (sk.id === 'loikich' && this.nearestMonster(h.x, h.y, 420) && (near.length >= 2 || hasBig)) { this.useSkill(i); break; }
      if (sk.id !== 'loikich' && (near.length >= 2 || (hasBig && near.length >= 1))) { this.useSkill(i); break; }
    }
    if (lb && (!near.length || ld < 120) && !this.bossRetreat) {
      const d = Math.max(1, ld);
      this.lastPlanLoot = lb;
      return { mx: (lb.x - h.x) / d, my: (lb.y - h.y) / d, attack: false };
    }
    // trùm đang sống thì ưu tiên nếu đủ mạnh
    let tgt = null;
    const B = this.boss && !this.boss.dead ? this.boss : null;
    const canBoss = B && this.canBossNow();
    const away = (o, far = 520) => {
      const bd = gdist(h.x, h.y, o.x, o.y);
      return bd < far ? { mx: (h.x - o.x) / Math.max(1, bd), my: (h.y - o.y) / Math.max(1, bd), attack: false } : null;
    };
    // đang đánh trùm mà sắp chết, hết bình máu: rút ra hồi máu rồi quay lại
    if (B && canBoss) {
      const noPot = this.st.hpPot <= 0 && this.st.gold < 400 * P(this.st.lv);
      if (h.hp < S.hp * 0.3 && noPot) this.bossRetreat = true;
      if (this.bossRetreat && h.hp > S.hp * 0.8) this.bossRetreat = false;
      if (this.bossRetreat) return away(B, 900) || { mx: 0, my: 0, attack: false };
    } else this.bossRetreat = false;
    if (B && !canBoss) {
      // chưa đủ mạnh: tránh xa trùm
      const a = away(B);
      if (a) return a;
    }
    if (canBoss && gdist(h.x, h.y, B.x, B.y) < 2600 && (h.hp > S.hp * 0.5 || this.st.hpPot > 0)) tgt = B;
    if (!tgt || near.some((m) => !m.boss)) tgt = this.nearestMonster(h.x, h.y, 2600, (m) => (!m.boss || canBoss) && !(m.unreach > this.t)) || tgt;
    if (!tgt) return null;
    // tránh vùng đỏ của trùm
    if (this.boss && this.boss.slam > 0 && gdist(h.x, h.y, this.boss.x, this.boss.y) < 260) {
      const d = Math.max(1, gdist(h.x, h.y, this.boss.x, this.boss.y));
      return { mx: (h.x - this.boss.x) / d, my: (h.y - this.boss.y) / d, attack: false };
    }
    const d = gdist(h.x, h.y, tgt.x, tgt.y) - (tgt.boss ? 40 : 0);
    // đánh xa: thả diều trùm (lùi lại khi trùm áp sát, nhân vật chạy nhanh hơn trùm)
    if (ranged && B && canBoss && h.swing <= 0 && gdist(h.x, h.y, B.x, B.y) < 170) {
      const a = away(B, 170);
      if (a) { const c = Math.cos(0.5), s2 = Math.sin(0.5); return { mx: a.mx * c - a.my * s2, my: a.mx * s2 + a.my * c, attack: false }; }
    }
    if (d < (ranged ? S.range - 20 : 105)) return { mx: 0, my: 0, attack: true };
    // không tới được mục tiêu một lúc thì đổi mục tiêu khác
    if (this.chase === tgt) {
      if (Math.hypot(h.x - this.chaseX, h.y - this.chaseY) > 30) { this.chaseX = h.x; this.chaseY = h.y; this.chaseT = this.t; }
      else if (this.t - this.chaseT > 2) { tgt.unreach = this.t + 15; this.chase = null; }
    } else { this.chase = tgt; this.chaseX = h.x; this.chaseY = h.y; this.chaseT = this.t; }
    return { mx: (tgt.x - h.x) / Math.max(1, d), my: (tgt.y - h.y) / Math.max(1, d), attack: true };
  }

  // Ước tính đánh trùm: thời gian trùm hạ mình / thời gian mình hạ trùm (>1,5 là đánh được)
  bossOdds(B) {
    const S = this.stats, st = this.st, C = this.cls;
    const hit = Math.max(1, S.atk * (1 + (S.crit / 100) * (S.critd / 100)) - B.def * 0.5);
    const dps = hit * S.aspdTotal * 1.35; // cộng phần kỹ năng
    const tKill = B.hp / dps;
    const bh = Math.max(B.atk * 0.1, B.atk - S.def * 0.5);
    const bdps = (bh / B.cd) * (C.proj ? 0.55 : 1) + (bh * 2.5 * 0.3) / (B.d.slam || 8);
    const buyable = Math.floor(st.gold / (400 * P(st.lv))) * 10;
    const pots = Math.min(st.hpPot + buyable, tKill / 1.2);
    const ehp = S.hp * (1 + pots * 0.4) + dps * (S.ls / 100) * tKill + S.hp * (S.regen / 100) * tKill;
    let r = ehp / Math.max(1, bdps) / tKill;
    // một cú Dậm Đất gần lấy mạng (máu mỏng) thì coi như nguy hiểm gấp đôi
    const slamHit = Math.max(B.atk * 0.25, B.atk * 2.5 - S.def * 0.5);
    if (slamHit > S.hp * 0.7) r *= 0.5;
    return r;
  }
  canBossNow() {
    const B = this.boss;
    if (!B || B.dead) return false;
    const mode = this.st.settings.bossMode || 'smart';
    if (mode === 'never') return false;
    if (mode === 'always') return true;
    if (!this.oddsT || this.t - this.oddsT > 1) { this.oddsT = this.t; this.odds = this.bossOdds(B); }
    // đang đánh dở thì không bỏ ngang trừ khi quá yếu
    // vừa gục ngã thì phải chắc thắng hơn mới quay lại đánh
    if (this.t - (this.lastDeathT || -999) < 90) return this.odds >= 2;
    return this.odds >= (B.hp < B.hpMax ? 1.1 : 1.5);
  }

  // ---------- Quái ----------
  updateMonster(m, dt) {
    m.at += dt;
    if (m.hurt > 0) m.hurt -= dt;
    if (m.dead) { m.dead += dt; return; }
    // hiệu ứng theo thời gian
    for (const d of m.dots) {
      d.t -= dt; d.tick -= dt;
      if (d.tick <= 0 && d.t > 0) { d.tick = 0.5; this.damage(m, d.dmg, { dot: true, noCrit: true }); if (m.dead) return; }
    }
    m.dots = m.dots.filter((d) => d.t > 0);
    if (m.slow > 0) m.slow -= dt;
    if (m.frozen > 0) m.frozen -= dt;
    if (m.stun > 0 || m.para > 0) { m.stun -= dt; m.para -= dt; m.anim = 'hit'; m.swing = 0; if (m.slam) m.slam = 0; return; }
    if (m.hitT > 0) { m.hitT -= dt; if (m.hitT <= 0) { m.anim = 'stance'; m.at = 0; } return; }
    const h = this.hero;
    const d = gdist(m.x, m.y, h.x, h.y);
    m.atkCd -= m.slow > 0 ? dt * 0.6 : dt;
    // dậm đất của trùm
    if (m.boss) {
      m.slamCd -= dt;
      if (m.slam > 0) {
        m.slam -= dt;
        if (m.slam <= 0) {
          m.anim = 'swing'; m.at = 0; m.swing = animDur(m.d.spr, 'swing'); m.swingHit = true;
          this.fx.push({ type: 'quake', x: m.x, y: m.y, t: 0, dur: 0.6, r: 230, color: m.d.slamColor || '#ff3030' });
          sfx('boom');
          this.shake = 14;
          if (gdist(m.x, m.y, h.x, h.y) < 230 && !h.dead) { this.hurtHero(m.atk * 2.5, m); h.stun = 0.8; }
        }
        return;
      }
      if (m.slamCd <= 0 && d < 420 && !h.dead) {
        m.slamCd = m.d.slam; m.slam = 1.5;
        this.fx.push({ type: 'warn', x: m.x, y: m.y, t: 0, dur: 1.5, r: 230 });
        this.ui.log([['[Cảnh báo] ', '#ff6b6b'], [m.name + ' chuẩn bị Dậm Đất! Né khỏi vùng đỏ!', '#ffd0d0']]);
        m.anim = 'stance';
        return;
      }
    }
    if (m.swing > 0) {
      m.swing -= dt;
      if (!m.swingHit && m.swing <= m.swingDur * 0.45) {
        m.swingHit = true;
        if (m.d.ranged) {
          const a = Math.atan2((h.y - 40) - (m.y - 50), h.x - m.x);
          const sp = m.d.ranged === 'arrow' ? 520 : 330;
          this.proj.push({ x: m.x, y: m.y - 50, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: m.atk, kind: m.d.ranged, t: 0, src: m, color: m.d.tint || null });
        } else if (d < m.range + 40 && !h.dead) this.hurtHero(m.atk, m);
      }
      if (m.swing <= 0) { m.anim = 'stance'; m.at = 0; }
      return;
    }
    // Chiến Binh có khí thế khiêu khích: quái ở xa hơn cũng lao tới
    const aggro = m.boss ? (m.aggro ? 650 : 420) : m.aggro ? 700 : this.cls.proj ? 380 : 560;
    if (m.boss && gdist(m.x, m.y, m.home.x, m.home.y) > 900) { m.aggro = false; this.moveMonster(m, m.home.x, m.home.y, dt); return; }
    if (!h.dead && d < aggro) {
      m.aggro = true;
      if (d <= m.range) {
        m.dir = DIRS(h.x - m.x, h.y - m.y);
        if (m.atkCd <= 0) {
          m.atkCd = m.cd;
          const an = m.d.ranim || (m.d.ranged ? (m.d.ranged === 'arrow' ? 'shoot' : 'cast') : 'swing');
          m.anim = an; m.at = 0; m.swing = m.swingDur = Math.max(0.4, animDur(m.d.spr, an)); m.swingHit = false;
        } else if (m.anim !== 'stance') { m.anim = 'stance'; m.at = 0; }
      } else {
        this.moveMonster(m, h.x, h.y, dt);
      }
    } else {
      m.aggro = false;
      // đi lang thang
      m.wander -= dt;
      if (m.wander <= 0) {
        m.wander = 2 + rnd() * 4;
        m.wx = m.home.x + (rnd() - 0.5) * 300; m.wy = m.home.y + (rnd() - 0.5) * 150;
        if (rnd() < 0.5) { m.wx = m.x; m.wy = m.y; }
      }
      if (gdist(m.x, m.y, m.wx, m.wy) > 12) this.moveMonster(m, m.wx, m.wy, dt, 0.45);
      else if (m.anim !== 'stance') { m.anim = 'stance'; m.at = 0; }
    }
  }
  moveMonster(m, tx, ty, dt, f = 1) {
    const dx = tx - m.x, dy = ty - m.y, len = Math.hypot(dx, dy * 2) || 1;
    const sp = m.spd * f * dt * (m.slow > 0 ? 0.5 : 1);
    // đẩy nhẹ khỏi quái khác cho khỏi chồng lên nhau
    let px = 0, py = 0;
    for (const o of this.monsters) {
      if (o === m || o.dead) continue;
      const ddx = m.x - o.x, ddy = (m.y - o.y) * 2, dd = ddx * ddx + ddy * ddy;
      if (dd < 2500 && dd > 0.01) { px += ddx / dd * 30; py += ddy / dd * 15; }
    }
    this.world.move(m, (dx / len) * sp + px, (dy / len) * sp + py, 16);
    m.dir = DIRS(dx, dy);
    if (m.anim !== 'run') { m.anim = 'run'; m.at = 0; }
  }
  updateProj(dt) {
    const h = this.hero;
    for (const p of this.proj) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (!h.dead && Math.abs(p.x - h.x) < 28 && Math.abs(p.y - (h.y - 40)) < 40) { this.hurtHero(p.dmg, p.src); p.t = 99; }
    }
    this.proj = this.proj.filter((p) => p.t < 2.2);
  }
  kill(m) {
    if (m.dead) return;
    m.dead = 0.001; m.anim = 'die'; m.at = 0; m.hp = 0;
    const st = this.st, S = this.stats;
    st.kills = (st.kills || 0) + 1;
    // kinh nghiệm
    let exp = 8 * P(m.lv) * (m.boss ? 25 : m.d.hp * (m.elite ? 5 : 1));
    if (m.lv < st.lv - 5) exp *= 0.3;
    this.gainExp(exp);
    if (S.sp.hutmau) this.heal(S.hp * 0.02, false);
    if (S.flags.truongsinh) this.heal(S.hp * 0.01, false);
    if (this.hero.mahoa > 0 && S.flags.mathanReso && this.hero.mahoaExt < 15) { this.hero.mahoa += 1; this.hero.mahoaExt++; } // tối đa thêm 15 giây mỗi lần
    if (m.frozen > 0 && S.flags.banghonReso) {
      // nổ băng dây chuyền
      this.fx.push({ type: 'ice', x: m.x, y: m.y, t: 0, dur: 0.7, r: 170 });
      const x = m.x, y = m.y;
      this.delayed.push({ t: 0.05, fn: () => this.areaHit(x, y, 170, 2, { noCrit: true }, (o) => this.freeze(o, 1.5)) });
    }
    if (m.boss) this.bossDrops(m); else this.drops(m);
    if (m.boss) {
      this.boss = null; this.bossTimer = BOSS_RESPAWN;
      st.bossKills = (st.bossKills || 0) + 1;
      this.shake = 16;
      this.ui.banner('TRÙM ĐÃ BỊ HẠ GỤC', '#ffd27a', m.name + ' sẽ quay lại sau 5 phút');
      sfx('level');
    }
  }
  gainExp(v) {
    const st = this.st;
    if (st.lv >= MAX_LV) return;
    st.exp += v;
    while (st.exp >= EXP_NEED(st.lv) && st.lv < MAX_LV) {
      st.exp -= EXP_NEED(st.lv); st.lv++;
      this.recalc();
      this.hero.hp = this.stats.hp; this.hero.mp = this.stats.mp;
      this.fx.push({ type: 'levelup', x: this.hero.x, y: this.hero.y, t: 0, dur: 1.4 });
      sfx('level');
      const sk = this.skills.find((s) => s.lv === st.lv);
      this.ui.banner('LÊN CẤP ' + st.lv + '!', '#ffe066', sk ? 'Mở khóa kỹ năng: ' + sk.n : '');
      const mp = MAPS.find((x) => x.req === st.lv);
      if (mp) this.ui.log([['[Hệ thống] ', '#ffd27a'], ['Mở bản đồ mới: ', '#eee'], [mp.n, '#8fd0ff']]);
    }
  }
  dropAt(m, kind, extra) {
    const a = rnd() * Math.PI * 2, r = 20 + rnd() * 50;
    let x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r * 0.5;
    if (this.world.blocked(x, y, 10)) { x = m.x; y = m.y; }
    this.loot.push({ kind, x, y, t: 0, ...extra });
  }
  drops(m) {
    const S = this.stats, n = m.elite ? 2 : 1, bc = this.st.bicanh > 0 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      if (rnd() < 0.15 * (1 + S.drop / 200) * bc || m.elite) {
        const w = { ...DROP_W };
        for (const r of ['hiem', 'suthi', 'huyen']) w[r] *= (1 + S.drop / 100) * (S.flags.taiphu ? 1.1 : 1);
        if (m.elite) { w.thuong = 0; w.huyen *= 2; }
        this.dropAt(m, 'item', { item: makeItem(m.lv, weighted(w), null, dropCls(this.st.cls)) });
      }
    }
    if (rnd() < 0.4) this.dropAt(m, 'gold', { amount: Math.round(5 * P(m.lv) * (0.8 + rnd() * 0.4) * (1 + S.gold / 100) * (m.elite ? 5 : 1) * bc) });
    if (m.elite) {
      if (rnd() < 0.03) this.dropAt(m, 'ticket', { amount: 1 });
      if (rnd() < 0.005 * bc) this.dropJewel(m);
    }
    if (rnd() < 0.05 || m.elite) this.dropAt(m, 'stone', { amount: 1 + (m.elite ? 2 : 0) });
    if (rnd() < 0.04) this.dropAt(m, 'hp', { amount: 1 });
    if (rnd() < 0.02) this.dropAt(m, 'mp', { amount: 1 });
  }
  bossDrops(m) {
    const S = this.stats;
    for (let k = 0; k < 3; k++) this.dropAt(m, 'item', { item: makeItem(m.lv, weighted(BOSS_DROP_W), null, dropCls(this.st.cls)) });
    this.dropAt(m, 'gold', { amount: Math.round(200 * P(m.lv) * (1 + S.gold / 100)) });
    this.dropAt(m, 'stone', { amount: 5 + Math.floor(rnd() * 6) });
    if (rnd() < 0.3) this.dropAt(m, 'protect', { amount: 1 });
    this.dropAt(m, 'hp', { amount: 3 });
    const bc = this.st.bicanh > 0 ? 2 : 1;
    if (rnd() < 0.5) this.dropAt(m, 'ticket', { amount: 1 });
    if (rnd() < 0.06 * bc) this.dropJewel(m);
    const sets = bossSets(m.d);
    if (sets.length) {
      const setId = pick(sets);
      if (rnd() < 0.1 * bc) this.dropAt(m, 'item', { item: makeSetItem(setId, pick(ARMOR_PIECES), m.lv, this.st.cls || 'chienbinh') });
      if (rnd() < 0.03 * bc) this.dropAt(m, 'soul', { amount: 1, set: pick(sets) });
      this.dropAt(m, 'shard', { amount: 2 + Math.floor(rnd() * 3), set: setId });
    }
  }
  dropJewel(m) { this.dropAt(m, 'item', { item: makeSetItem(pick(JEWEL_SETS), pick(JEWEL_PIECES), m.lv, null) }); }
  // túi đầy: tự phân giải đồ yếu hơn đồ đang mặc (Hiếm trở xuống, chưa cường hóa)
  autoClean() {
    const st = this.st, base = this.stats.power;
    let n = 0, stone = 0, gold = 0;
    st.bag = st.bag.filter((it) => {
      if (it.set || it.plus > 0 || RARITIES.indexOf(it.rar) > 2) return true;
      if (canEquip(st, it) && powerDelta(st, it, base) > 0) return true;
      const v = salvageValue(it); n++; stone += v.stone; gold += v.gold; return false;
    });
    if (n) { st.stones += stone; st.gold += gold; this.ui.toast([['Túi đầy: tự phân giải ' + n + ' món yếu → +' + stone + ' Đá', '#4ade80']]); }
  }
  // đồ của lớp khác thì tự phân giải (trừ món set: đổi thành mảnh)
  willSalvage(it) { return !it.set && (this.st.settings.salvage[it.rar] || !rightCls(this.st, it)); }
  updateLoot(dt) {
    const h = this.hero;
    for (const l of this.loot) {
      l.t += dt;
      if (h.dead || l.t < 0.4) continue;
      const d = gdist(h.x, h.y, l.x, l.y);
      const magnet = l.kind !== 'item' ? 160 : 0;
      if (d < magnet) { l.x += (h.x - l.x) * Math.min(1, dt * 10); l.y += (h.y - l.y) * Math.min(1, dt * 10); }
      if (d < 46) this.pickup(l);
    }
    this.loot = this.loot.filter((l) => !l.gone && l.t < 120);
  }
  pickup(l) {
    const st = this.st;
    const toast = this.ui.toast.bind(this.ui);
    if (l.kind === 'gold') { st.gold += l.amount; toast([['+ ' + l.amount.toLocaleString('vi-VN') + ' Vàng', '#ffd966']]); }
    else if (l.kind === 'stone') { st.stones += l.amount; toast([['+ Đá cường hóa x' + l.amount, '#4ade80']]); }
    else if (l.kind === 'protect') { st.protect += l.amount; toast([['+ Đá bảo hộ x' + l.amount, '#c084fc']]); }
    else if (l.kind === 'hp') { st.hpPot += l.amount; toast([['+ Bình máu x' + l.amount, '#ff7b6b']]); }
    else if (l.kind === 'mp') { st.mpPot += l.amount; toast([['+ Bình năng lượng x' + l.amount, '#59a8ff']]); }
    else if (l.kind === 'ticket') { st.tickets = (st.tickets || 0) + l.amount; toast([['+ Vé bí cảnh x' + l.amount, '#ffd24a']]); sfx('rare'); }
    else if (l.kind === 'shard') { st.shards[l.set] = (st.shards[l.set] || 0) + l.amount; toast([['+ Mảnh ' + SETS[l.set].n + ' x' + l.amount, '#2dd4bf']]); }
    else if (l.kind === 'soul') { st.souls[l.set] = (st.souls[l.set] || 0) + 1; toast([['+ Hồn Thần binh ' + SETS[l.set].n, '#ff9a3c']]); this.ui.banner('HỒN THẦN BINH!', '#ff9a3c', 'Dùng để rèn ' + setWeapon(l.set, st.cls).n); }
    else if (l.kind === 'item') {
      const it = l.item;
      if (this.willSalvage(it)) {
        const v = salvageValue(it);
        st.stones += v.stone; st.gold += v.gold; st.protect += v.protect;
        st.salvaged = (st.salvaged || 0) + 1;
        toast([['Phân giải ' + it.n, RAR[it.rar].c], [' → +' + v.stone + ' Đá, +' + v.gold + ' Vàng', '#ccc']]);
      } else if (it.set && (this.hasSetPiece(it.set, it.piece) || !rightCls(st, it))) {
        st.shards[it.set] = (st.shards[it.set] || 0) + SHARD_PER_DUP;
        toast([['Trùng ' + it.n + ' → +' + SHARD_PER_DUP + ' mảnh', '#2dd4bf']]);
      } else {
        if (st.bag.length >= BAG_SIZE) { if (!l.warned) { toast([['Túi đầy! Hãy phân giải bớt', '#ff6b6b']]); l.warned = true; } return; }
        st.bag.push(it);
        const ri = RARITIES.indexOf(it.rar);
        const better = canEquip(st, it) && powerDelta(st, it, this.stats.power) > 0;
        toast([['+ ' + it.n, it.set ? '#2dd4bf' : RAR[it.rar].c], ['  ' + (it.set ? 'Món set' : RAR[it.rar].n) + (better ? '  ▲' : ''), better ? '#4ade80' : '#bbb']]);
        if (it.set) {
          st.setSeen[it.set] = st.setSeen[it.set] || {}; st.setSeen[it.set][it.piece] = true;
          this.ui.banner('MÓN SET: ' + it.n.toUpperCase(), '#2dd4bf', 'Bộ ' + SETS[it.set].n);
          sfx('rare');
        } else if (ri >= 4) { this.ui.banner(RAR[it.rar].n.toUpperCase() + '!', RAR[it.rar].c, 'Bạn nhận được [' + it.n + ']'); sfx('rare'); }
        this.ui.log([['[Hệ thống] ', '#ffd27a'], ['Bạn nhặt được ', '#eee'], ['[' + it.n + ']', it.set ? '#2dd4bf' : RAR[it.rar].c]]);
        if (st.settings.autoEquip && better) this.ui.autoEquipHint(it);
      }
    }
    l.gone = true;
  }
  hasSetPiece(setId, piece) {
    const st = this.st;
    const match = (it) => it && it.set === setId && it.piece === piece && rightCls(st, it);
    return st.bag.some(match) || Object.values(st.eq).some(match);
  }
  addText(x, y, v, kind) { this.texts.push({ x, y, v, kind, t: 0 }); if (this.texts.length > 60) this.texts.shift(); }
}
