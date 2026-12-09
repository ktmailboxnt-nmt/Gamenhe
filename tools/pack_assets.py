#!/usr/bin/env python3
"""Tải hình từ dự án Flare (CC-BY-SA 3.0) và đóng gói lại cho game.

Chỉ giữ các động tác cần dùng, cắt từng khung hình rồi xếp vào các tấm atlas WebP
để giảm dung lượng tải trên điện thoại.

Cách chạy:  python3 tools/pack_assets.py <thư_mục_cache>
Kết quả:    assets/sprites/*.webp, assets/sprites.json, assets/tiles/*.webp, assets/icons.webp
"""
import json, os, sys, urllib.request
from PIL import Image

RAW = 'https://raw.githubusercontent.com/flareteam/flare-game/master/mods/fantasycore/'
CACHE = sys.argv[1] if len(sys.argv) > 1 else '/tmp/flare-cache'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets')
PAGE = 2048
QUALITY = 76
SCALE = 0.8  # thu nhỏ sẵn đúng tỉ lệ vẽ trong game để nhẹ máy

HERO_BASE = ['stance', 'run', 'hit', 'die']
ENEMY_ANIMS = ['stance', 'run', 'swing', 'hit', 'die']
ENEMY_EXTRA = {'skeleton_archer': ['shoot'], 'skeleton_mage': ['cast'], 'wyvern': ['cast'], 'fire_ant': ['cast']}

# Lớp áo giáp (dùng chung cho cả 3 lớp nhân vật): mỗi bộ chia nhóm theo động tác,
# lớp nhân vật nào thì chỉ tải động tác đánh của lớp đó (swing/cast/shoot).
ARMOR_SETS = {
    'h_base': ['head_short', 'default_chest', 'default_hands', 'default_legs', 'default_feet'],
    'h_leather': ['leather_hood', 'leather_chest', 'leather_gloves', 'leather_pants', 'leather_boots'],
    'h_chain': ['chain_coif', 'chain_cuirass', 'chain_gloves', 'chain_greaves', 'chain_boots'],
    'h_plate': ['plate_helm', 'plate_cuirass', 'plate_gauntlets', 'plate_greaves', 'plate_boots'],
    'h_mage': ['mage_hood', 'mage_vest', 'mage_sleeves', 'mage_skirt', 'mage_boots'],
}
# (tên nhóm, danh sách lớp hình, các động tác)
HERO_GROUPS = []
for g, names in ARMOR_SETS.items():
    HERO_GROUPS.append((g, names, HERO_BASE + ['swing']))
    HERO_GROUPS.append((g + '_cast', names, ['cast']))
    HERO_GROUPS.append((g + '_shoot', names, ['shoot']))
HERO_GROUPS += [
    ('h_weapon', ['shortsword', 'club', 'longsword', 'mace', 'greatsword'], HERO_BASE + ['swing']),
    ('h_shield', ['buckler', 'iron_buckler', 'shield', 'kite_shield'], HERO_BASE + ['swing']),
    ('h_staff', ['wand', 'rod', 'staff', 'greatstaff'], HERO_BASE + ['cast']),
    ('h_bow', ['shortbow', 'longbow', 'greatbow'], HERO_BASE + ['shoot']),
]
# Nhân vật nữ: cùng tên lớp hình (tóc dài thay tóc ngắn), khóa và nhóm có tiền tố f_
FEMALE_GROUPS = [('f_' + g, [('head_long' if n == 'head_short' else n) for n in names], anims) for g, names, anims in HERO_GROUPS]
ENEMIES = ['goblin', 'zombie', 'skeleton_weak', 'goblin_elite',
           'skeleton', 'skeleton_archer', 'skeleton_mage', 'minotaur',
           'antlion', 'antlion_small', 'fire_ant', 'ice_ant', 'wyvern']
TILESETS = {
    'grassland': list(range(16, 48)) + [72, 75, 96, 97, 98, 99, 100, 101, 102, 103] + list(range(112, 132))
    + list(range(140, 144)) + list(range(240, 256)) + [297],
    'dungeon': list(range(16, 48)) + [52, 60, 61, 62, 63, 73, 98, 99, 100, 101],
    'snowplains': list(range(16, 48)) + [100, 101, 102, 103, 112, 113, 114, 115, 116, 117, 118, 119]
    + list(range(120, 144)) + [148, 149, 150, 151, 244, 245, 246, 247],
    'cave': list(range(16, 32)) + list(range(48, 56)) + [128, 129, 130, 131, 132, 133, 134, 135, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 162, 163]
    + list(range(232, 240)),
}


def fetch(rel):
    p = os.path.join(CACHE, rel)
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        print('tải', rel)
        urllib.request.urlretrieve(RAW + rel, p)
    return p


def parse_anim(rel):
    imgs, default, anims, cur = {}, None, {}, None
    for line in open(fetch(rel), encoding='utf-8'):
        line = line.strip()
        if line.startswith('image='):
            v = line[6:].split(',')
            if len(v) == 2:
                imgs[v[1]] = v[0]
            else:
                default = v[0]
        elif line.startswith('['):
            cur = line[1:-1]
            anims[cur] = {'frames': {}, 'n': 1, 'dur': 500, 'type': 'looped'}
        elif cur and line.startswith('frames='):
            anims[cur]['n'] = int(line[7:])
        elif cur and line.startswith('duration='):
            v = line[9:]
            anims[cur]['dur'] = int(v[:-2]) if v.endswith('ms') else int(float(v[:-1]) * 1000)
        elif cur and line.startswith('type='):
            anims[cur]['type'] = line[5:]
        elif cur and line.startswith('frame='):
            p = line[6:].split(',')
            i, d, x, y, w, h, ox, oy = map(int, p[:8])
            img = imgs.get(p[8]) if len(p) > 8 else default
            anims[cur]['frames'].setdefault(d, {})[i] = (img, x, y, w, h, ox, oy)
    return anims


class Packer:
    """Xếp khung hình theo kệ (shelf packing) vào các tấm PAGE x PAGE."""

    def __init__(self, name):
        self.name, self.pages, self.cur = name, [], None
        self.x = self.y = self.row = 0

    def new_page(self):
        self.cur = Image.new('RGBA', (PAGE, PAGE), (0, 0, 0, 0))
        self.pages.append(self.cur)
        self.x = self.y = self.row = 0

    def add(self, im):
        w, h = im.size
        if self.cur is None:
            self.new_page()
        if self.x + w > PAGE:
            self.x, self.y, self.row = 0, self.y + self.row + 1, 0
        if self.y + h > PAGE:
            self.new_page()
        self.cur.paste(im, (self.x, self.y))
        r = (len(self.pages) - 1, self.x, self.y)
        self.x += w + 1
        self.row = max(self.row, h)
        return r

    def save(self, folder):
        os.makedirs(folder, exist_ok=True)
        names = []
        for k, pg in enumerate(self.pages):
            # cắt bớt phần trống phía dưới
            bbox = pg.getbbox()
            if bbox:
                pg = pg.crop((0, 0, PAGE, bbox[3]))
            n = f'{self.name}_{k}.webp'
            pg.save(os.path.join(folder, n), 'WEBP', quality=QUALITY, method=4)
            names.append(n)
        return names


def pack_sprites():
    groups = {g: [('avatar/male/' + n, n, anims) for n in names] for g, names, anims in HERO_GROUPS}
    for g, names, anims in FEMALE_GROUPS:
        groups[g] = [('avatar/female/' + n, 'f_' + n, anims) for n in names]
    for n in ENEMIES:
        groups['e_' + n] = [('enemies/' + n, n, ENEMY_ANIMS + ENEMY_EXTRA.get(n, []))]
    meta = {'pages': {}, 'sprites': {}}
    imcache = {}
    for gname, items in groups.items():
        # gom khung hình rồi sắp theo chiều cao để xếp gọn
        jobs = []
        for rel, key, want in items:
            anims = parse_anim(f'animations/{rel}.txt')
            for an in want:
                if an not in anims:
                    continue
                a = anims[an]
                for d, fr in a['frames'].items():
                    for i, f in fr.items():
                        jobs.append((key, an, d, i, f, a))
        jobs.sort(key=lambda j: -j[4][4])
        pk = Packer(gname)
        for key, an, d, i, f, a in jobs:
            img, x, y, w, h, ox, oy = f
            if img not in imcache:
                imcache[img] = Image.open(fetch(img)).convert('RGBA')
            crop = imcache[img].crop((x, y, x + w, y + h))
            sw, sh = max(1, round(w * SCALE)), max(1, round(h * SCALE))
            crop = crop.resize((sw, sh), Image.LANCZOS)
            pg, px, py = pk.add(crop)
            spr = meta['sprites'].setdefault(key, {})
            A = spr.setdefault(an, {'dur': a['dur'], 'type': a['type'], 'group': gname, 'dirs': {}})
            A['dirs'].setdefault(str(d), {})[i] = [pg, px, py, sw, sh, round(ox * SCALE), round(oy * SCALE)]
        meta['pages'][gname] = pk.save(os.path.join(OUT, 'sprites'))
        imcache.clear()
    # đổi danh sách khung từ dict sang mảng
    for key, spr in meta['sprites'].items():
        for an, A in spr.items():
            A['dirs'] = {d: [fr[k] for k in sorted(fr)] for d, fr in A['dirs'].items()}
    return meta


def pack_tiles(meta):
    meta['tiles'] = {}
    for name, ids in TILESETS.items():
        defs = {}
        for line in open(fetch(f'tilesetdefs/tileset_{name}.txt'), encoding='utf-8'):
            if line.startswith('tile='):
                p = list(map(int, line[5:].split(',')[:7]))
                defs[p[0]] = p[1:]
        im = Image.open(fetch(f'images/tilesets/tileset_{name}.png')).convert('RGBA')
        sel = sorted([i for i in ids if i in defs], key=lambda i: -defs[i][3])
        pk = Packer('tiles_' + name)
        T = {}
        for tid in sel:
            x, y, w, h, ox, oy = defs[tid]
            sw, sh = round(w * SCALE), round(h * SCALE)
            pg, px, py = pk.add(im.crop((x, y, x + w, y + h)).resize((sw, sh), Image.LANCZOS))
            T[tid] = [pg, px, py, sw, sh, round(ox * SCALE), round(oy * SCALE)]
        meta['pages']['tiles_' + name] = pk.save(os.path.join(OUT, 'tiles'))
        meta['tiles'][name] = T


def pack_icons():
    im = Image.open(fetch('images/icons/icons.png')).convert('RGBA')
    im.save(os.path.join(OUT, 'icons.webp'), 'WEBP', quality=88, method=4)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    meta = pack_sprites()
    pack_tiles(meta)
    pack_icons()
    with open(os.path.join(OUT, 'sprites.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, separators=(',', ':'))
    total = 0
    for dp, _, fs in os.walk(OUT):
        for fn in fs:
            total += os.path.getsize(os.path.join(dp, fn))
    print('Xong. Tổng dung lượng assets: %.1f MB' % (total / 1e6))
