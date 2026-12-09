// Tải hình theo nhóm (chỉ tải nhóm đang cần) và vẽ khung hình, có tô màu cho set đồ.
export let META = null;
const pages = {}; // nhóm -> [Image]
const loading = {}; // nhóm -> Promise
let iconsImg = null;

export async function loadMeta(onProgress) {
  META = await (await fetch('assets/sprites.json')).json();
  iconsImg = await loadImage('assets/icons.webp');
  onProgress && onProgress(0.1);
}
function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('Không tải được ' + src));
    im.src = src;
  });
}
export function groupOf(key) {
  const s = META.sprites[key];
  if (!s) return null;
  if (s.stance) return s.stance.group;
  for (const a in s) return s[a].group;
  return null;
}
export function need(group) {
  if (!group || pages[group]) return Promise.resolve();
  if (!loading[group]) {
    const dir = group.startsWith('tiles_') ? 'assets/tiles/' : 'assets/sprites/';
    loading[group] = Promise.all(META.pages[group].map((f) => loadImage(dir + f))).then((ims) => { pages[group] = ims; });
  }
  return loading[group];
}
export function needKeys(keys) { return Promise.all([...new Set(keys.map(groupOf))].map(need)); }
// Các nhóm hình cần cho những lớp hình này với các động tác cho trước
export function groupsFor(keys, anims) {
  const out = new Set();
  for (const k of keys) {
    const s = META.sprites[k];
    if (!s) continue;
    for (const a of anims) if (s[a]) out.add(s[a].group);
    out.add(groupOf(k));
  }
  return [...out];
}
export function ready(key) { return !!pages[groupOf(key)]; }

export function anim(key, an) {
  const s = META.sprites[key];
  return s && (s[an] || s.stance);
}
// Lấy khung hình theo thời gian t (giây)
export function frameAt(key, an, dir, t, once = false) {
  const A = anim(key, an);
  if (!A) return null;
  const fr = A.dirs[dir] || A.dirs['0'];
  const n = fr.length, dur = A.dur / 1000;
  let i;
  if (A.type === 'back_forth' && n > 1) {
    const m = 2 * n - 2, k = Math.floor((t / dur) * m) % m;
    i = k < n ? k : m - k;
  } else if (once || A.type === 'play_once') i = Math.min(n - 1, Math.floor((t / dur) * n));
  else i = Math.floor((t / dur) * n) % n;
  return { f: fr[Math.max(0, i)], g: A.group, i };
}
export function animDur(key, an) { const A = anim(key, an); return A ? A.dur / 1000 : 0.5; }

export function drawFrameRaw(ctx, fr, x, y, sc = 1) {
  const im = pages[fr.g];
  if (!im) { need(fr.g); return; }
  const [pg, px, py, w, h, ox, oy] = fr.f;
  ctx.drawImage(im[pg], px, py, w, h, x - ox * sc, y - oy * sc, w * sc, h * sc);
}

// Bộ nhớ đệm khung hình đã tô màu
const tintCache = new Map();
let tintCount = 0;
export function drawFrameTint(ctx, fr, x, y, sc, color, dark = 1) {
  if (!color) return drawFrameRaw(ctx, fr, x, y, sc);
  const im = pages[fr.g];
  if (!im) { need(fr.g); return; }
  const [pg, px, py, w, h, ox, oy] = fr.f;
  const key = fr.g + pg + ':' + px + ',' + py + color + dark;
  let c = tintCache.get(key);
  if (!c) {
    if (tintCount > 2500) { tintCache.clear(); tintCount = 0; }
    c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.drawImage(im[pg], px, py, w, h, 0, 0, w, h);
    g.globalCompositeOperation = 'color';
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    if (dark < 1) {
      g.globalCompositeOperation = 'multiply';
      const v = Math.round(255 * dark);
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, 0, w, h);
    }
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(im[pg], px, py, w, h, 0, 0, w, h);
    tintCache.set(key, c); tintCount++;
  }
  ctx.drawImage(c, x - ox * sc, y - oy * sc, w * sc, h * sc);
}

export function drawIcon(ctx, idx, x, y, sz) {
  if (!iconsImg) return;
  const c = idx % 8, r = Math.floor(idx / 8);
  ctx.drawImage(iconsImg, c * 64, r * 64, 64, 64, x, y, sz, sz);
}

// Ô nền
export function tileDef(set, id) { const t = META.tiles[set]; return t && t[id]; }
export function drawTile(ctx, set, id, x, y, sc = 1) {
  const t = tileDef(set, id);
  const im = pages['tiles_' + set];
  if (!t || !im) return;
  const [pg, px, py, w, h, ox, oy] = t;
  ctx.drawImage(im[pg], px, py, w, h, x - ox * sc, y - oy * sc, w * sc, h * sc);
}
