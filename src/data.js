// Dữ liệu game: độ hiếm, trang bị, set đồ, bản đồ, quái, kỹ năng.
// Mọi con số cân bằng nằm ở file này để dễ chỉnh.

export const P = (lv) => Math.pow(1.12, Math.max(0, lv - 1)); // đường tăng sức mạnh theo cấp

export const RARITIES = ['thuong', 'tot', 'hiem', 'suthi', 'huyen', 'toi'];
export const RAR = {
  thuong: { n: 'Thường', c: '#e5e5e5', mult: 1.0, affix: 0, salvage: { stone: 0, gold: 1 } },
  tot: { n: 'Tốt', c: '#4ade80', mult: 1.15, affix: 1, salvage: { stone: 1, gold: 2 } },
  hiem: { n: 'Hiếm', c: '#60a5fa', mult: 1.3, affix: 2, salvage: { stone: 2, gold: 4 } },
  suthi: { n: 'Sử thi', c: '#c084fc', mult: 1.5, affix: 3, salvage: { stone: 4, gold: 8 } },
  huyen: { n: 'Huyền thoại', c: '#fb923c', mult: 1.75, affix: 4, salvage: { stone: 8, gold: 16, protect: 0.25 } },
  toi: { n: 'Tối thượng', c: '#ff3b3b', mult: 2.1, affix: 5, salvage: { stone: 15, gold: 30, protect: 1 } },
};
export const SET_COLOR = '#2dd4bf';
// Tỉ lệ độ hiếm khi rơi đồ (quái thường / trùm)
export const DROP_W = { thuong: 70, tot: 20, hiem: 7, suthi: 2.5, huyen: 0.5, toi: 0 };
export const BOSS_DROP_W = { thuong: 0, tot: 0, hiem: 70, suthi: 22, huyen: 7, toi: 1 };

// 10 ô trang bị
export const SLOTS = ['weapon', 'offhand', 'head', 'chest', 'hands', 'legs', 'feet', 'neck', 'ring1', 'ring2'];
export const SLOT_NAME = {
  weapon: 'Vũ khí', offhand: 'Khiên', head: 'Mũ', chest: 'Áo', hands: 'Găng', legs: 'Quần', feet: 'Giày',
  neck: 'Dây chuyền', ring1: 'Nhẫn', ring2: 'Nhẫn',
};
// Lớp hình hiện trên nhân vật cho từng ô
export const LAYER_OF = { weapon: 'main', offhand: 'off', head: 'head', chest: 'chest', hands: 'hands', legs: 'legs', feet: 'feet' };
export const DEFAULT_LOOK = { head: 'head_short', chest: 'default_chest', hands: 'default_hands', legs: 'default_legs', feet: 'default_feet', main: null, off: null };

// Mẫu trang bị: kind = loại ô (ring dùng cho ring1/ring2), lv = cấp tối thiểu để rơi
// stat chính: atk (vũ khí), def+hp (giáp), def (khiên), atk/hp (trang sức)
export const BASES = [
  { id: 'shortsword', kind: 'weapon', n: 'Đoản Kiếm', look: 'shortsword', icon: 97, lv: 1, atk: 1.0, spd: 1.1 },
  { id: 'club', kind: 'weapon', n: 'Chùy Gỗ', look: 'club', icon: 109, lv: 1, atk: 1.1, spd: 0.95 },
  { id: 'longsword', kind: 'weapon', n: 'Kiếm Dài', look: 'longsword', icon: 98, lv: 8, atk: 1.15, spd: 1.0 },
  { id: 'mace', kind: 'weapon', n: 'Chùy Sắt', look: 'mace', icon: 110, lv: 12, atk: 1.25, spd: 0.92 },
  { id: 'greatsword', kind: 'weapon', n: 'Đại Kiếm', look: 'greatsword', icon: 99, lv: 18, atk: 1.4, spd: 0.88 },
  { id: 'buckler', kind: 'offhand', n: 'Khiên Gỗ', look: 'buckler', icon: 120, lv: 1, def: 1.0 },
  { id: 'iron_buckler', kind: 'offhand', n: 'Khiên Sắt Nhỏ', look: 'iron_buckler', icon: 121, lv: 8, def: 1.15 },
  { id: 'shield', kind: 'offhand', n: 'Khiên Tròn', look: 'shield', icon: 123, lv: 14, def: 1.3 },
  { id: 'kite_shield', kind: 'offhand', n: 'Khiên Diều', look: 'kite_shield', icon: 122, lv: 20, def: 1.45 },
  { id: 'leather_hood', kind: 'head', n: 'Mũ Da', look: 'leather_hood', icon: 144, lv: 1, def: 1.0 },
  { id: 'chain_coif', kind: 'head', n: 'Mũ Xích', look: 'chain_coif', icon: 152, lv: 10, def: 1.2 },
  { id: 'plate_helm', kind: 'head', n: 'Mũ Thép', look: 'plate_helm', icon: 160, lv: 20, def: 1.4 },
  { id: 'leather_chest', kind: 'chest', n: 'Áo Da', look: 'leather_chest', icon: 145, lv: 1, def: 1.0 },
  { id: 'chain_cuirass', kind: 'chest', n: 'Áo Xích', look: 'chain_cuirass', icon: 153, lv: 10, def: 1.2 },
  { id: 'plate_cuirass', kind: 'chest', n: 'Giáp Thép', look: 'plate_cuirass', icon: 161, lv: 20, def: 1.4 },
  { id: 'leather_gloves', kind: 'hands', n: 'Găng Da', look: 'leather_gloves', icon: 146, lv: 1, def: 1.0 },
  { id: 'chain_gloves', kind: 'hands', n: 'Găng Xích', look: 'chain_gloves', icon: 154, lv: 10, def: 1.2 },
  { id: 'plate_gauntlets', kind: 'hands', n: 'Găng Thép', look: 'plate_gauntlets', icon: 162, lv: 20, def: 1.4 },
  { id: 'leather_pants', kind: 'legs', n: 'Quần Da', look: 'leather_pants', icon: 147, lv: 1, def: 1.0 },
  { id: 'chain_greaves', kind: 'legs', n: 'Quần Xích', look: 'chain_greaves', icon: 155, lv: 10, def: 1.2 },
  { id: 'plate_greaves', kind: 'legs', n: 'Quần Thép', look: 'plate_greaves', icon: 163, lv: 20, def: 1.4 },
  { id: 'leather_boots', kind: 'feet', n: 'Giày Da', look: 'leather_boots', icon: 148, lv: 1, def: 1.0 },
  { id: 'chain_boots', kind: 'feet', n: 'Ủng Xích', look: 'chain_boots', icon: 156, lv: 10, def: 1.2 },
  { id: 'plate_boots', kind: 'feet', n: 'Ủng Thép', look: 'plate_boots', icon: 164, lv: 20, def: 1.4 },
  { id: 'neck1', kind: 'neck', n: 'Dây Chuyền Ngọc', icon: 212, lv: 1, atk: 0.3, hp: 0.5 },
  { id: 'neck2', kind: 'neck', n: 'Dây Chuyền Huyết', icon: 213, lv: 12, atk: 0.35, hp: 0.55 },
  { id: 'neck3', kind: 'neck', n: 'Dây Chuyền Lam', icon: 214, lv: 20, atk: 0.4, hp: 0.6 },
  { id: 'ring1', kind: 'ring', n: 'Nhẫn Bạc', icon: 202, lv: 1, atk: 0.25 },
  { id: 'ring2', kind: 'ring', n: 'Nhẫn Vàng', icon: 201, lv: 6, atk: 0.28 },
  { id: 'ring3', kind: 'ring', n: 'Nhẫn Lam Ngọc', icon: 204, lv: 14, atk: 0.32 },
  { id: 'ring4', kind: 'ring', n: 'Nhẫn Hồng Ngọc', icon: 207, lv: 22, atk: 0.36 },
];
export const BASE = Object.fromEntries(BASES.map((b) => [b.id, b]));

// Dòng chỉ số phụ: v = giá trị gốc (nhân theo độ hiếm), pct = phần trăm
export const AFFIXES = {
  atkp: { n: 'Công', pct: true, v: 6 },
  hpp: { n: 'Máu tối đa', pct: true, v: 8 },
  defp: { n: 'Thủ', pct: true, v: 8 },
  crit: { n: 'Chí mạng', pct: true, v: 3 },
  critd: { n: 'ST chí mạng', pct: true, v: 15 },
  aspd: { n: 'Tốc độ đánh', pct: true, v: 5 },
  ls: { n: 'Hút máu', pct: true, v: 1.5 },
  drop: { n: 'Tăng tỉ lệ rơi đồ', pct: true, v: 8 },
  gold: { n: 'Tăng vàng nhặt', pct: true, v: 12 },
  regen: { n: 'Hồi máu mỗi giây', pct: true, v: 0.4 },
  move: { n: 'Tốc chạy', pct: true, v: 4 },
  skill: { n: 'ST kỹ năng', pct: true, v: 6 },
};
export const AFFIX_KEYS = Object.keys(AFFIXES);

// Hiệu ứng đặc biệt cho Huyền thoại / Tối thượng
export const SPECIALS = {
  telet: { n: 'Lôi Ấn', icon: 7, d: 'Đòn đánh có 12% gây Tê liệt 1 giây. Sát thương lên mục tiêu tê liệt +50%.' },
  hutmau: { n: 'Huyết Thực', icon: 25, d: 'Hút máu +6%. Hạ quái hồi 2% máu tối đa.' },
  chimang: { n: 'Phá Quân', icon: 13, d: 'Sát thương chí mạng ×3 (thay vì ×2).' },
  setlan: { n: 'Thiên Lôi', icon: 34, d: 'Đòn đánh có 12% gọi sét lan 3 mục tiêu, 120% sát thương.' },
  batTu: { n: 'Bất Tử', icon: 26, d: 'Khi nhận đòn chí tử: bất tử 2 giây (hồi 90 giây).' },
};
export const SPECIAL_KEYS = Object.keys(SPECIALS);

// Set đồ (Bản 1 có 2 set, 6 set còn lại sẽ thêm sau)
export const SETS = {
  hacthiet: {
    n: 'Hắc Thiết', lv: 20, color: '#5d7aa8', tint: '#4a6390', dark: 0.75, boss: 'xuongvuong',
    pieces: { head: 'plate_helm', chest: 'plate_cuirass', hands: 'plate_gauntlets', legs: 'plate_greaves', feet: 'plate_boots' },
    weapon: { look: 'mace', icon: 110, n: 'Chiến Chùy Hắc Thiết' },
    bonus: [
      [2, 'Thủ +10%'], [3, 'Máu tối đa +15%'],
      [5, 'Thành Lũy: máu dưới 30% nhận khiên bằng 30% máu tối đa (hồi 60 giây)'],
    ],
    reso: 'Cộng hưởng: phản 20% sát thương nhận vào; Thành Lũy bật thì choáng quái xung quanh 2 giây',
  },
  huyetlong: {
    n: 'Huyết Long', lv: 20, color: '#e0384a', tint: '#b3122a', dark: 0.9, boss: 'manguvuong',
    pieces: { head: 'plate_helm', chest: 'plate_cuirass', hands: 'plate_gauntlets', legs: 'plate_greaves', feet: 'plate_boots' },
    weapon: { look: 'greatsword', icon: 99, n: 'Huyết Long Kiếm' },
    bonus: [
      [2, 'Công +8%'], [3, 'Hút máu +4%'],
      [5, 'Long Huyết: chí mạng hồi 2% máu; mỗi đòn thứ 10 phun máu rồng 300% diện rộng'],
    ],
    reso: 'Cộng hưởng: máu trên 90% thì Công +25%; Trảm Nguyệt thành Huyết Nguyệt (gây chảy máu)',
  },
};
export const FUTURE_SETS = ['Lôi Thần', 'Băng Hồn', 'Hỏa Ngục', 'Bóng Đêm', 'Thánh Quang', 'Ma Thần'];
export const SET_PIECE_NAME = { head: 'Mũ', chest: 'Giáp', hands: 'Găng', legs: 'Quần', feet: 'Ủng' };
export const SET_PIECE_ICON = { head: 160, chest: 161, hands: 162, legs: 163, feet: 164 };
export const SHARD_PER_DUP = 10, SHARD_PER_PIECE = 30, SHARD_PER_WEAPON = 60;

export const EPITHETS = ['Hắc Phong', 'Huyết Nguyệt', 'Lôi Vân', 'Băng Tâm', 'Viêm Long', 'Thiên Uy', 'Ma Ảnh', 'Phá Quân', 'Trấn Hồn', 'Cuồng Sa', 'Hổ Phách', 'Ưng Vương'];

// Quái: s = tỉ lệ vẽ, hp/atk/def nhân với P(cấp), range = tầm đánh, ranged = bắn xa
export const MONSTERS = {
  goblin: { n: 'Yêu Tinh', spr: 'goblin', hp: 1.0, atk: 1.0, def: 1.0, spd: 120, range: 70, cd: 1.6 },
  zombie: { n: 'Xác Sống', spr: 'zombie', hp: 1.3, atk: 1.1, def: 0.8, spd: 70, range: 70, cd: 1.9 },
  skeleton_weak: { n: 'Xương Khô', spr: 'skeleton_weak', hp: 0.9, atk: 1.0, def: 1.0, spd: 105, range: 75, cd: 1.6 },
  goblin_elite: { n: 'Yêu Tinh Chiến', spr: 'goblin_elite', hp: 1.4, atk: 1.2, def: 1.2, spd: 125, range: 75, cd: 1.5 },
  skeleton: { n: 'Kỵ Sĩ Xương', spr: 'skeleton', hp: 1.3, atk: 1.15, def: 1.3, spd: 110, range: 85, cd: 1.6 },
  skeleton_archer: { n: 'Cung Thủ Xương', spr: 'skeleton_archer', hp: 0.85, atk: 1.0, def: 0.8, spd: 100, range: 330, cd: 2.0, ranged: 'arrow' },
  skeleton_mage: { n: 'Pháp Sư Xương', spr: 'skeleton_mage', hp: 0.8, atk: 1.25, def: 0.7, spd: 95, range: 300, cd: 2.3, ranged: 'orb' },
};
export const BOSSES = {
  yeutinhvuong: { n: 'Yêu Tinh Vương', spr: 'goblin_elite', s: 1.6, tint: '#3f9b3f', hp: 40, atk: 2.4, def: 2, spd: 120, range: 110, cd: 1.6, lv: 12, slam: 8 },
  xuongvuong: { n: 'Xương Vương', spr: 'skeleton', s: 1.6, tint: '#6b8cff', hp: 45, atk: 2.6, def: 2.2, spd: 115, range: 120, cd: 1.6, lv: 24, slam: 8, set: 'hacthiet' },
  manguvuong: { n: 'Ma Ngưu Vương', spr: 'minotaur', s: 1.1, tint: null, hp: 50, atk: 2.8, def: 2.4, spd: 125, range: 130, cd: 1.7, lv: 32, slam: 7, set: 'huyetlong' },
};

export const MAPS = [
  {
    id: 'rung', n: 'Rừng Xương Khô', tiles: 'grassland', lv: [1, 10], req: 1, mobs: ['goblin', 'zombie', 'skeleton_weak'], boss: 'yeutinhvuong',
    floor: [16, 31], road: [32, 41], decor: { trees: [240, 241, 242, 243, 248, 249, 250, 251, 252, 253, 254, 255], small: [112, 113, 114, 115, 116, 117, 118, 120, 121, 122, 123, 124, 125, 126, 127], rocks: [128, 129, 130, 131], misc: [140, 141, 142, 143] },
  },
  {
    id: 'hem', n: 'Nghĩa Địa Cổ', tiles: 'grassland', lv: [10, 20], req: 8, mobs: ['goblin_elite', 'skeleton', 'zombie'], boss: 'xuongvuong',
    floor: [32, 47], road: [16, 31], decor: { trees: [244, 245, 246, 247, 252, 253], small: [122, 123, 124, 125, 126, 127], rocks: [128, 129, 130, 131], misc: [140, 141, 142, 143, 140, 141, 142, 143] },
  },
  {
    id: 'nguc', n: 'Ngục Ma Ngưu', tiles: 'dungeon', lv: [20, 30], req: 18, mobs: ['skeleton', 'skeleton_archer', 'skeleton_mage'], boss: 'manguvuong',
    floor: [16, 19, 36, 47], road: [32, 35], decor: { trees: [73, 73, 98, 99, 100, 101], small: [], rocks: [], misc: [] }, dark: true,
  },
];

export const BOSS_RESPAWN = 300; // giây
export const BOSS_FIRST = 90;

// Kỹ năng Chiến Binh
export const SKILLS = [
  { id: 'tramnguyet', n: 'Trảm Nguyệt', icon: 46, lv: 1, cd: 4, mp: 10, mult: 1.8, r: 150, d: 'Xoay kiếm chém xung quanh, 180% sát thương.' },
  { id: 'diachan', n: 'Địa Chấn', icon: 39, lv: 5, cd: 9, mp: 20, mult: 2.2, r: 190, stun: 1.5, d: 'Dậm đất, 220% sát thương + choáng 1,5 giây.' },
  { id: 'loikich', n: 'Lôi Kích', icon: 7, lv: 10, cd: 7, mp: 18, mult: 2.6, chain: 4, para: 1, d: 'Sét đánh và lan 4 mục tiêu, 260% + tê liệt 1 giây.' },
  { id: 'hoaquyen', n: 'Hỏa Quyền', icon: 18, lv: 15, cd: 12, mp: 25, mult: 3.0, r: 260, burn: 3, d: 'Sóng lửa phía trước, 300% + đốt cháy 3 giây.' },
];

// Cường hóa
export const ENH_RATE = [1, 1, 1, 1, 1, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.25, 0.2, 0.15, 0.1]; // vị trí = cấp hiện tại (0 -> +1)
export const ENH_MAX = 15;
export const ENH_BONUS = 0.08;
export const enhCost = (item) => ({
  stone: Math.max(1, item.plus),
  gold: Math.round(150 * P(item.ilvl) * (item.plus + 1)),
});

export const EXP_NEED = (lv) => Math.round(120 * Math.pow(1.25, lv - 1));
export const MAX_LV = 60;
export const BAG_SIZE = 60;
