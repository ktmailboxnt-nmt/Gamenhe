// Bản đồ nhìn chéo: tạo nền, vật trang trí, va chạm.
import { drawTile, tileDef } from './assets.js';

export const TX = 76.8, TY = 38.4; // nửa ô (đã thu nhỏ 0.8)
export const N = 44; // số ô mỗi cạnh

export const tileToWorld = (i, j) => ({ x: (i - j) * TX, y: (i + j) * TY });
export function worldToTile(x, y) { const u = x / TX, v = y / TY; return { i: (u + v) / 2, j: (v - u) / 2 }; }
// khoảng cách theo mặt đất (trục dọc bị ép một nửa khi nhìn chéo)
export function gdist(ax, ay, bx, by) { const dx = bx - ax, dy = (by - ay) * 2; return Math.sqrt(dx * dx + dy * dy); }

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export class World {
  constructor(map, seed = 7) {
    this.map = map;
    this.set = map.tiles;
    const r = seeded(seed + map.id.length * 97);
    const range = (a, b) => a + Math.floor(r() * (b - a + 1));
    // nền
    this.floor = new Array(N * N);
    const mid = N / 2;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      let id;
      if (map.dark) {
        const plaza = Math.abs(i - mid) <= 3 && Math.abs(j - mid) <= 3;
        const f = map.floor, pl = map.plaza || f;
        id = plaza ? range(pl[0], pl[1]) : (r() < 0.5 ? range(f[0], f[1]) : range(f[2], f[3]));
        if (map.marks && ((Math.abs(i - mid) === 5 && j === mid) || (Math.abs(j - mid) === 5 && i === mid))) id = map.marks[0] + ((i + j) % (map.marks[1] - map.marks[0] + 1));
      } else {
        const road = Math.abs(j - mid) <= 1 || Math.abs(i - mid) <= 1 && j > mid;
        id = road ? range(map.road[0], map.road[1]) : range(map.floor[0], map.floor[1]);
      }
      this.floor[i * N + j] = id;
    }
    // vật trang trí
    this.decor = [];
    const place = (ids, count, rad, minMid = 4) => {
      if (!ids || !ids.length) return;
      for (let k = 0, tries = 0; k < count && tries < count * 20; tries++) {
        const i = 2 + r() * (N - 4), j = 2 + r() * (N - 4);
        if (Math.abs(i - mid) < minMid && Math.abs(j - mid) < minMid) continue;
        if (!map.dark && (Math.abs(j - mid) <= 1.6 || (Math.abs(i - mid) <= 1.6 && j > mid))) continue;
        const p = tileToWorld(i, j);
        if (rad && this.decor.some((d) => d.r && gdist(d.x, d.y, p.x, p.y) < d.r + rad + 60)) continue;
        const id = ids[Math.floor(r() * ids.length)];
        if (!tileDef(this.set, id)) continue;
        this.decor.push({ id, x: p.x, y: p.y, r: rad, tall: rad > 0 && (tileDef(this.set, id)[4] > 200) });
        k++;
      }
    };
    const d = map.decor;
    if (map.dark) {
      // tường trụ đá quanh viền + rải rác
      for (let t = 2; t < N - 2; t += 3) {
        for (const [i, j] of [[t, 1.2], [1.2, t]]) {
          const p = tileToWorld(i, j);
          this.decor.push({ id: d.trees[Math.floor(r() * d.trees.length)], x: p.x, y: p.y, r: 40, tall: true });
        }
      }
      place(d.trees, 26, 38, 6);
      place(d.rocks, 22, 28, 6);
      place(d.misc, 16, 26, 6);
      place(d.small, 70, 0, 3);
    } else {
      place(d.trees, 70, 34);
      place(d.rocks, 26, 28);
      place(d.misc, 22, 24);
      place(d.small, 110, 0, 2);
    }
    const c = tileToWorld(mid, mid);
    this.center = c;
  }
  tileAt(i, j) { return this.floor[i * N + j]; }
  inBounds(x, y) {
    const t = worldToTile(x, y);
    return t.i > 1.6 && t.j > 1.6 && t.i < N - 2.2 && t.j < N - 2.2;
  }
  blocked(x, y, rad = 18) {
    if (!this.inBounds(x, y)) return true;
    for (const d of this.decor) if (d.r && gdist(d.x, d.y, x, y) < d.r + rad) return true;
    return false;
  }
  // di chuyển có trượt theo vật cản
  move(e, dx, dy, rad = 18) {
    const nx = e.x + dx, ny = e.y + dy;
    // đang lỡ kẹt trong vật cản thì cho đi ra
    if (this.blocked(e.x, e.y, rad) && this.inBounds(nx, ny)) { e.x = nx; e.y = ny; return true; }
    if (!this.blocked(nx, ny, rad)) { e.x = nx; e.y = ny; return true; }
    if (!this.blocked(nx, e.y, rad)) { e.x = nx; return true; }
    if (!this.blocked(e.x, ny, rad)) { e.y = ny; return true; }
    return false;
  }
  randomSpot(r, awayX, awayY, minD) {
    for (let k = 0; k < 60; k++) {
      const i = 3 + r() * (N - 6), j = 3 + r() * (N - 6);
      const p = tileToWorld(i, j);
      if (this.blocked(p.x, p.y, 30)) continue;
      if (awayX != null && gdist(p.x, p.y, awayX, awayY) < minD) continue;
      return p;
    }
    return { ...this.center };
  }
  drawFloor(ctx, cx, cy, vw, vh) {
    const x0 = cx - vw / 2 - TX * 2, x1 = cx + vw / 2 + TX * 2, y0 = cy - vh / 2 - TY * 3, y1 = cy + vh / 2 + TY * 3;
    // giới hạn vòng lặp theo khung nhìn
    const corners = [worldToTile(x0, y0), worldToTile(x1, y0), worldToTile(x0, y1), worldToTile(x1, y1)];
    const iMin = Math.max(0, Math.floor(Math.min(...corners.map((c) => c.i)))), iMax = Math.min(N - 1, Math.ceil(Math.max(...corners.map((c) => c.i))));
    const jMin = Math.max(0, Math.floor(Math.min(...corners.map((c) => c.j)))), jMax = Math.min(N - 1, Math.ceil(Math.max(...corners.map((c) => c.j))));
    for (let s = iMin + jMin; s <= iMax + jMax; s++) {
      for (let i = Math.max(iMin, s - jMax); i <= Math.min(iMax, s - jMin); i++) {
        const j = s - i;
        const x = (i - j) * TX, y = (i + j) * TY;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        drawTile(ctx, this.set, this.floor[i * N + j], x, y);
      }
    }
  }
}
