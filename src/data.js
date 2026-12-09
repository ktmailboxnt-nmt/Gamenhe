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

// 3 lớp nhân vật. atk/hp/def = hệ số nhân chỉ số; range = tầm đánh thường; attack = động tác đánh
export const CLASSES = {
  chienbinh: {
    n: 'Chiến Binh', role: 'Cận chiến · chịu đòn giỏi', atk: 1.15, hp: 1.3, def: 1.4, aspd: 0, mp: 0, move: 12, range: 115, attack: 'swing',
    proj: null, icon: 98, color: '#ffb36b', off: 'Khiên',
    d: 'Mặc giáp nặng, cầm khiên. Khí thế khiêu khích kéo quái ở xa lao tới. An toàn nhất khi để tự đánh.',
    start: { weapon: 'shortsword', chest: 'leather_chest' },
  },
  phapsu: {
    n: 'Pháp Sư', role: 'Phép diện rộng · máu ít', atk: 1.2, hp: 0.8, def: 0.7, aspd: 0, mp: 40, range: 420, attack: 'cast',
    proj: 'orb', icon: 106, color: '#8fb8ff', off: 'Sách phép',
    d: 'Đánh từ xa bằng cầu phép nổ lan. Dọn đám quái nhanh nhất nhưng dễ chết nếu bị vây.',
    start: { weapon: 'wand', chest: 'mage_vest' },
  },
  cungthu: {
    n: 'Cung Thủ', role: 'Đánh xa nhất · nhanh', atk: 1.0, hp: 0.95, def: 0.9, aspd: 10, mp: 20, range: 480, attack: 'shoot',
    proj: 'arrow', icon: 114, color: '#9be37a', off: 'Bao tên',
    d: 'Bắn tên tầm xa, tốc độ cao. Đánh trùm tốt nhất vì đứng ngoài tầm đòn.',
    start: { weapon: 'shortbow', chest: 'leather_chest' },
  },
};
export const CLASS_IDS = Object.keys(CLASSES);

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
  { id: 'shortsword', cls: 'chienbinh', kind: 'weapon', n: 'Đoản Kiếm', look: 'shortsword', icon: 97, lv: 1, atk: 1.0, spd: 1.1 },
  { id: 'club', cls: 'chienbinh', kind: 'weapon', n: 'Chùy Gỗ', look: 'club', icon: 109, lv: 1, atk: 1.1, spd: 0.95 },
  { id: 'longsword', cls: 'chienbinh', kind: 'weapon', n: 'Kiếm Dài', look: 'longsword', icon: 98, lv: 8, atk: 1.15, spd: 1.0 },
  { id: 'mace', cls: 'chienbinh', kind: 'weapon', n: 'Chùy Sắt', look: 'mace', icon: 110, lv: 12, atk: 1.25, spd: 0.92 },
  { id: 'greatsword', cls: 'chienbinh', kind: 'weapon', n: 'Đại Kiếm', look: 'greatsword', icon: 99, lv: 18, atk: 1.4, spd: 0.88 },
  { id: 'buckler', cls: 'chienbinh', kind: 'offhand', n: 'Khiên Gỗ', look: 'buckler', icon: 120, lv: 1, def: 1.0 },
  { id: 'iron_buckler', cls: 'chienbinh', kind: 'offhand', n: 'Khiên Sắt Nhỏ', look: 'iron_buckler', icon: 121, lv: 8, def: 1.15 },
  { id: 'shield', cls: 'chienbinh', kind: 'offhand', n: 'Khiên Tròn', look: 'shield', icon: 123, lv: 14, def: 1.3 },
  { id: 'kite_shield', cls: 'chienbinh', kind: 'offhand', n: 'Khiên Diều', look: 'kite_shield', icon: 122, lv: 20, def: 1.45 },
  { id: 'leather_hood', cls: 'chienbinh', kind: 'head', n: 'Mũ Da', look: 'leather_hood', icon: 144, lv: 1, def: 1.0 },
  { id: 'chain_coif', cls: 'chienbinh', kind: 'head', n: 'Mũ Xích', look: 'chain_coif', icon: 152, lv: 10, def: 1.2 },
  { id: 'plate_helm', cls: 'chienbinh', kind: 'head', n: 'Mũ Thép', look: 'plate_helm', icon: 160, lv: 20, def: 1.4 },
  { id: 'leather_chest', cls: 'chienbinh', kind: 'chest', n: 'Áo Da', look: 'leather_chest', icon: 145, lv: 1, def: 1.0 },
  { id: 'chain_cuirass', cls: 'chienbinh', kind: 'chest', n: 'Áo Xích', look: 'chain_cuirass', icon: 153, lv: 10, def: 1.2 },
  { id: 'plate_cuirass', cls: 'chienbinh', kind: 'chest', n: 'Giáp Thép', look: 'plate_cuirass', icon: 161, lv: 20, def: 1.4 },
  { id: 'leather_gloves', cls: 'chienbinh', kind: 'hands', n: 'Găng Da', look: 'leather_gloves', icon: 146, lv: 1, def: 1.0 },
  { id: 'chain_gloves', cls: 'chienbinh', kind: 'hands', n: 'Găng Xích', look: 'chain_gloves', icon: 154, lv: 10, def: 1.2 },
  { id: 'plate_gauntlets', cls: 'chienbinh', kind: 'hands', n: 'Găng Thép', look: 'plate_gauntlets', icon: 162, lv: 20, def: 1.4 },
  { id: 'leather_pants', cls: 'chienbinh', kind: 'legs', n: 'Quần Da', look: 'leather_pants', icon: 147, lv: 1, def: 1.0 },
  { id: 'chain_greaves', cls: 'chienbinh', kind: 'legs', n: 'Quần Xích', look: 'chain_greaves', icon: 155, lv: 10, def: 1.2 },
  { id: 'plate_greaves', cls: 'chienbinh', kind: 'legs', n: 'Quần Thép', look: 'plate_greaves', icon: 163, lv: 20, def: 1.4 },
  { id: 'leather_boots', cls: 'chienbinh', kind: 'feet', n: 'Giày Da', look: 'leather_boots', icon: 148, lv: 1, def: 1.0 },
  { id: 'chain_boots', cls: 'chienbinh', kind: 'feet', n: 'Ủng Xích', look: 'chain_boots', icon: 156, lv: 10, def: 1.2 },
  { id: 'plate_boots', cls: 'chienbinh', kind: 'feet', n: 'Ủng Thép', look: 'plate_boots', icon: 164, lv: 20, def: 1.4 },
  // Pháp Sư
  { id: 'wand', cls: 'phapsu', kind: 'weapon', n: 'Đũa Phép', look: 'wand', icon: 107, lv: 1, atk: 1.0, spd: 1.0 },
  { id: 'rod', cls: 'phapsu', kind: 'weapon', n: 'Quyền Trượng', look: 'rod', icon: 105, lv: 8, atk: 1.15, spd: 0.98 },
  { id: 'staff', cls: 'phapsu', kind: 'weapon', n: 'Gậy Phép', look: 'staff', icon: 104, lv: 12, atk: 1.25, spd: 0.95 },
  { id: 'greatstaff', cls: 'phapsu', kind: 'weapon', n: 'Đại Trượng', look: 'greatstaff', icon: 106, lv: 18, atk: 1.4, spd: 0.9 },
  { id: 'book1', cls: 'phapsu', kind: 'offhand', n: 'Sách Phép Cũ', icon: 225, lv: 1, atk: 0.3, hp: 0.3 },
  { id: 'book2', cls: 'phapsu', kind: 'offhand', n: 'Sách Phép Lam', icon: 225, lv: 8, atk: 0.35, hp: 0.35 },
  { id: 'book3', cls: 'phapsu', kind: 'offhand', n: 'Thiên Thư', icon: 225, lv: 20, atk: 0.42, hp: 0.4 },
  { id: 'mage_hood', cls: 'phapsu', kind: 'head', n: 'Mũ Trùm Vải', look: 'mage_hood', icon: 136, lv: 1, def: 1.0 },
  { id: 'mage_vest', cls: 'phapsu', kind: 'chest', n: 'Áo Choàng Vải', look: 'mage_vest', icon: 137, lv: 1, def: 1.0 },
  { id: 'mage_sleeves', cls: 'phapsu', kind: 'hands', n: 'Tay Áo Vải', look: 'mage_sleeves', icon: 138, lv: 1, def: 1.0 },
  { id: 'mage_skirt', cls: 'phapsu', kind: 'legs', n: 'Váy Pháp Sư', look: 'mage_skirt', icon: 139, lv: 1, def: 1.0 },
  { id: 'mage_boots', cls: 'phapsu', kind: 'feet', n: 'Giày Vải', look: 'mage_boots', icon: 140, lv: 1, def: 1.0 },
  { id: 'mage_hood2', cls: 'phapsu', kind: 'head', n: 'Mũ Trùm Lam', look: 'mage_hood', tint: '#2f56c8', icon: 192, lv: 10, def: 1.2 },
  { id: 'mage_vest2', cls: 'phapsu', kind: 'chest', n: 'Áo Choàng Lam', look: 'mage_vest', tint: '#2f56c8', icon: 193, lv: 10, def: 1.2 },
  { id: 'mage_sleeves2', cls: 'phapsu', kind: 'hands', n: 'Tay Áo Lam', look: 'mage_sleeves', tint: '#2f56c8', icon: 194, lv: 10, def: 1.2 },
  { id: 'mage_skirt2', cls: 'phapsu', kind: 'legs', n: 'Váy Lam', look: 'mage_skirt', tint: '#2f56c8', icon: 195, lv: 10, def: 1.2 },
  { id: 'mage_boots2', cls: 'phapsu', kind: 'feet', n: 'Giày Lam', look: 'mage_boots', tint: '#2f56c8', icon: 196, lv: 10, def: 1.2 },
  { id: 'mage_hood3', cls: 'phapsu', kind: 'head', n: 'Mũ Trùm Hắc Vân', look: 'mage_hood', tint: '#5a2d8c', dark: 0.7, icon: 184, lv: 20, def: 1.4 },
  { id: 'mage_vest3', cls: 'phapsu', kind: 'chest', n: 'Áo Choàng Hắc Vân', look: 'mage_vest', tint: '#5a2d8c', dark: 0.7, icon: 185, lv: 20, def: 1.4 },
  { id: 'mage_sleeves3', cls: 'phapsu', kind: 'hands', n: 'Tay Áo Hắc Vân', look: 'mage_sleeves', tint: '#5a2d8c', dark: 0.7, icon: 186, lv: 20, def: 1.4 },
  { id: 'mage_skirt3', cls: 'phapsu', kind: 'legs', n: 'Váy Hắc Vân', look: 'mage_skirt', tint: '#5a2d8c', dark: 0.7, icon: 187, lv: 20, def: 1.4 },
  { id: 'mage_boots3', cls: 'phapsu', kind: 'feet', n: 'Giày Hắc Vân', look: 'mage_boots', tint: '#5a2d8c', dark: 0.7, icon: 188, lv: 20, def: 1.4 },
  // Cung Thủ
  { id: 'shortbow', cls: 'cungthu', kind: 'weapon', n: 'Cung Ngắn', look: 'shortbow', icon: 113, lv: 1, atk: 1.0, spd: 1.1 },
  { id: 'longbow', cls: 'cungthu', kind: 'weapon', n: 'Cung Dài', look: 'longbow', icon: 114, lv: 10, atk: 1.2, spd: 1.0 },
  { id: 'greatbow', cls: 'cungthu', kind: 'weapon', n: 'Đại Cung', look: 'greatbow', icon: 115, lv: 18, atk: 1.4, spd: 0.9 },
  { id: 'quiver1', cls: 'cungthu', kind: 'offhand', n: 'Bao Tên Da', icon: 208, lv: 1, atk: 0.3, hp: 0.3 },
  { id: 'quiver2', cls: 'cungthu', kind: 'offhand', n: 'Bao Tên Thép', icon: 208, lv: 8, atk: 0.35, hp: 0.35 },
  { id: 'quiver3', cls: 'cungthu', kind: 'offhand', n: 'Bao Tên Ưng Vũ', icon: 208, lv: 20, atk: 0.42, hp: 0.4 },
  { id: 'hunt_hood', cls: 'cungthu', kind: 'head', n: 'Mũ Da Thợ Săn', look: 'leather_hood', icon: 144, lv: 1, def: 1.0 },
  { id: 'hunt_chest', cls: 'cungthu', kind: 'chest', n: 'Áo Da Thợ Săn', look: 'leather_chest', icon: 145, lv: 1, def: 1.0 },
  { id: 'hunt_gloves', cls: 'cungthu', kind: 'hands', n: 'Găng Da Thợ Săn', look: 'leather_gloves', icon: 146, lv: 1, def: 1.0 },
  { id: 'hunt_pants', cls: 'cungthu', kind: 'legs', n: 'Quần Da Thợ Săn', look: 'leather_pants', icon: 147, lv: 1, def: 1.0 },
  { id: 'hunt_boots', cls: 'cungthu', kind: 'feet', n: 'Giày Da Thợ Săn', look: 'leather_boots', icon: 148, lv: 1, def: 1.0 },
  { id: 'hunt_hood2', cls: 'cungthu', kind: 'head', n: 'Mũ Da Rừng', look: 'leather_hood', tint: '#4f7a2a', dark: 0.85, icon: 144, lv: 10, def: 1.2 },
  { id: 'hunt_chest2', cls: 'cungthu', kind: 'chest', n: 'Áo Da Rừng', look: 'leather_chest', tint: '#4f7a2a', dark: 0.85, icon: 145, lv: 10, def: 1.2 },
  { id: 'hunt_gloves2', cls: 'cungthu', kind: 'hands', n: 'Găng Da Rừng', look: 'leather_gloves', tint: '#4f7a2a', dark: 0.85, icon: 146, lv: 10, def: 1.2 },
  { id: 'hunt_pants2', cls: 'cungthu', kind: 'legs', n: 'Quần Da Rừng', look: 'leather_pants', tint: '#4f7a2a', dark: 0.85, icon: 147, lv: 10, def: 1.2 },
  { id: 'hunt_boots2', cls: 'cungthu', kind: 'feet', n: 'Giày Da Rừng', look: 'leather_boots', tint: '#4f7a2a', dark: 0.85, icon: 148, lv: 10, def: 1.2 },
  { id: 'hunt_hood3', cls: 'cungthu', kind: 'head', n: 'Mũ Ưng Vũ', look: 'leather_hood', tint: '#2a4f8a', dark: 0.75, icon: 144, lv: 20, def: 1.4 },
  { id: 'hunt_chest3', cls: 'cungthu', kind: 'chest', n: 'Áo Ưng Vũ', look: 'leather_chest', tint: '#2a4f8a', dark: 0.75, icon: 145, lv: 20, def: 1.4 },
  { id: 'hunt_gloves3', cls: 'cungthu', kind: 'hands', n: 'Găng Ưng Vũ', look: 'leather_gloves', tint: '#2a4f8a', dark: 0.75, icon: 146, lv: 20, def: 1.4 },
  { id: 'hunt_pants3', cls: 'cungthu', kind: 'legs', n: 'Quần Ưng Vũ', look: 'leather_pants', tint: '#2a4f8a', dark: 0.75, icon: 147, lv: 20, def: 1.4 },
  { id: 'hunt_boots3', cls: 'cungthu', kind: 'feet', n: 'Giày Ưng Vũ', look: 'leather_boots', tint: '#2a4f8a', dark: 0.75, icon: 148, lv: 20, def: 1.4 },
  // Trang sức: dùng chung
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

// Set đồ: 8 set giáp (5 món + Thần binh theo lớp) và 3 set trang sức (Dây chuyền + 2 Nhẫn)
const W3 = (a, b, c) => ({ chienbinh: a, phapsu: b, cungthu: c });
export const SETS = {
  hacthiet: {
    n: 'Hắc Thiết', lv: 20, color: '#5d7aa8', tint: '#4a6390', dark: 0.75, boss: 'xuongvuong',
    weapons: W3({ look: 'mace', icon: 110, n: 'Chiến Chùy Hắc Thiết' }, { look: 'greatstaff', icon: 106, n: 'Hắc Thiết Trượng' }, { look: 'greatbow', icon: 115, n: 'Hắc Thiết Cung' }),
    bonus: [
      [2, 'Thủ +10%'], [3, 'Máu tối đa +15%'],
      [5, 'Thành Lũy: máu dưới 30% nhận khiên bằng 30% máu tối đa (hồi 60 giây)'],
    ],
    reso: 'Cộng hưởng: phản 20% sát thương nhận vào; Thành Lũy bật thì choáng quái xung quanh 2 giây',
  },
  huyetlong: {
    n: 'Huyết Long', lv: 20, color: '#e0384a', tint: '#b3122a', dark: 0.9, boss: 'manguvuong',
    weapons: W3({ look: 'greatsword', icon: 99, n: 'Huyết Long Kiếm' }, { look: 'rod', icon: 105, n: 'Huyết Long Trượng' }, { look: 'longbow', icon: 114, n: 'Huyết Long Cung' }),
    bonus: [
      [2, 'Công +8%'], [3, 'Hút máu +4%'],
      [5, 'Long Huyết: chí mạng hồi 2% máu; mỗi đòn thứ 10 phun máu rồng 300% diện rộng'],
    ],
    reso: 'Cộng hưởng: máu trên 90% thì Công +25%; kỹ năng thứ nhất gây chảy máu',
  },
  loithan: {
    n: 'Lôi Thần', lv: 30, color: '#ffe14d', tint: '#c9a227', dark: 1, boss: 'banglong',
    weapons: W3({ look: 'longsword', icon: 98, n: 'Thiên Lôi Kiếm' }, { look: 'staff', icon: 104, n: 'Thiên Lôi Trượng' }, { look: 'longbow', icon: 114, n: 'Thiên Lôi Cung' }),
    bonus: [
      [2, 'Tốc độ đánh +8%'], [3, 'Đòn đánh có thêm 6% gây Tê liệt 1 giây'],
      [5, 'Lôi Đình: đánh trúng mục tiêu đang tê liệt gọi sét lan 3 mục tiêu, 150% sát thương'],
    ],
    reso: 'Cộng hưởng: sét lan thêm 3 lần, mỗi lần mạnh thêm 20%; hồi chiêu kỹ năng giảm 30%',
  },
  banghon: {
    n: 'Băng Hồn', lv: 30, color: '#7fd8ff', tint: '#5fb8e8', dark: 1, boss: 'banglong',
    weapons: W3({ look: 'longsword', icon: 98, n: 'Băng Phách Kiếm' }, { look: 'greatstaff', icon: 106, n: 'Băng Phách Trượng' }, { look: 'greatbow', icon: 115, n: 'Băng Phách Cung' }),
    bonus: [
      [2, 'Máu tối đa +10%'], [3, 'Đòn đánh làm chậm quái 30% trong 2 giây'],
      [5, 'Hàn Băng: đánh trúng quái đang chậm 3 lần thì đóng băng 2 giây; quái bị băng nhận thêm 40% sát thương'],
    ],
    reso: 'Cộng hưởng: quái bị băng mà chết thì nổ băng 200% diện rộng, đóng băng quái xung quanh',
  },
  hoanguc: {
    n: 'Hỏa Ngục', lv: 40, color: '#ff6a1a', tint: '#c4410f', dark: 0.95, boss: 'viemma',
    weapons: W3({ look: 'greatsword', icon: 99, n: 'Viêm Đế Đao' }, { look: 'rod', icon: 105, n: 'Viêm Đế Trượng' }, { look: 'greatbow', icon: 115, n: 'Viêm Đế Cung' }),
    bonus: [
      [2, 'Sát thương kỹ năng +8%'], [3, 'Đòn đánh đốt cháy quái 3 giây'],
      [5, 'Hỏa Lộ: đi tới đâu để lại vệt lửa tới đó, đốt quái giẫm phải'],
    ],
    reso: 'Cộng hưởng: mỗi 8 giây tự gọi mưa thiên thạch quanh người (3 viên × 220%)',
  },
  bongdem: {
    n: 'Bóng Đêm', lv: 40, color: '#a07cff', tint: '#3a2560', dark: 0.6, boss: 'viemma',
    weapons: W3({ look: 'shortsword', icon: 97, n: 'Dạ Ảnh Đao' }, { look: 'wand', icon: 107, n: 'Dạ Ảnh Trượng' }, { look: 'shortbow', icon: 113, n: 'Dạ Ảnh Cung' }),
    bonus: [
      [2, 'Chí mạng +5%'], [3, 'Né đòn +8%'],
      [5, 'Ám Sát: sau khi né, đòn kế tiếp chắc chắn chí mạng ×3'],
    ],
    reso: 'Cộng hưởng: chí mạng có 20% tạo phân thân bóng tối đánh cùng 5 giây',
  },
  thanhquang: {
    n: 'Thánh Quang', lv: 50, color: '#fff1b0', tint: '#e8d9a0', dark: 1, boss: 'mathanchianh',
    weapons: W3({ look: 'longsword', icon: 98, n: 'Thánh Kiếm Quang Minh' }, { look: 'staff', icon: 104, n: 'Quang Minh Trượng' }, { look: 'longbow', icon: 114, n: 'Quang Minh Cung' }),
    bonus: [
      [2, 'Mỗi 5 giây hồi 2% máu tối đa'], [3, 'Giảm 10% sát thương nhận vào'],
      [5, 'Phục Sinh: gục ngã lần đầu thì hồi sinh tại chỗ với 50% máu (hồi 3 phút)'],
    ],
    reso: 'Cộng hưởng: mỗi 20 giây giáng cột sáng 500% lên kẻ mạnh nhất gần đó; hồi sinh kèm nổ ánh sáng',
  },
  mathan: {
    n: 'Ma Thần', lv: 55, color: '#ff2244', tint: '#5a0a14', dark: 0.7, boss: 'mathanchianh',
    weapons: W3({ look: 'greatsword', icon: 99, n: 'Ma Thần Kích' }, { look: 'greatstaff', icon: 106, n: 'Ma Thần Trượng' }, { look: 'greatbow', icon: 115, n: 'Ma Thần Cung' }),
    bonus: [
      [2, 'Công +15%'], [3, 'Máu tối đa +15%'],
      [5, 'Ma Hóa: đánh và bị đánh tích Nộ; Nộ đầy hóa Ma Thần 15 giây (to hơn, Công +60%, kỹ năng +30%)'],
    ],
    reso: 'Cộng hưởng: Ma Hóa kéo dài 25 giây, mỗi quái hạ được khi Ma Hóa thêm 1 giây (tối đa +15 giây)',
  },
  // Trang sức: rơi từ mọi trùm (6%) và tinh anh (0,5%)
  taiphu: {
    n: 'Tài Phú', lv: 10, color: '#ffd24a', jewel: true,
    jewels: { neck: { icon: 212, n: 'Dây Chuyền Tài Phú' }, ring1: { icon: 203, n: 'Nhẫn Kim Tiền' }, ring2: { icon: 199, n: 'Nhẫn Phú Quý' } },
    bonus: [[2, 'Vàng nhặt +20%'], [3, 'Tỉ lệ rơi đồ +15%, đồ hiếm trở lên +10%']],
  },
  chienthan: {
    n: 'Chiến Thần', lv: 10, color: '#ff6b5a', jewel: true,
    jewels: { neck: { icon: 213, n: 'Dây Chuyền Chiến Thần' }, ring1: { icon: 207, n: 'Nhẫn Huyết Chiến' }, ring2: { icon: 200, n: 'Nhẫn Bách Chiến' } },
    bonus: [[2, 'Chí mạng +5%'], [3, 'Sát thương chí mạng +40%']],
  },
  truongsinh: {
    n: 'Trường Sinh', lv: 10, color: '#6ee7a0', jewel: true,
    jewels: { neck: { icon: 214, n: 'Dây Chuyền Trường Sinh' }, ring1: { icon: 205, n: 'Nhẫn Bích Ngọc' }, ring2: { icon: 204, n: 'Nhẫn Thanh Xuân' } },
    bonus: [[2, 'Máu tối đa +8%'], [3, 'Hạ quái hồi 1% máu tối đa']],
  },
};
export const ARMOR_SETS = Object.keys(SETS).filter((k) => !SETS[k].jewel);
export const JEWEL_SETS = Object.keys(SETS).filter((k) => SETS[k].jewel);
export const ARMOR_PIECES = ['head', 'chest', 'hands', 'legs', 'feet'];
export const JEWEL_PIECES = ['neck', 'ring1', 'ring2'];
export const setPieces = (id) => (SETS[id].jewel ? JEWEL_PIECES : ARMOR_PIECES);
export const setNeed = (id) => (SETS[id].jewel ? 3 : 5);
// Kết hợp ẩn: Thần binh của set này + ít nhất 3 món của set kia (người chơi tự khám phá)
export const COMBOS = {
  loibang: { n: 'Lôi Băng', w: 'loithan', s: 'banghon', color: '#a8e8ff', d: 'Sét đánh trúng quái đang bị băng gây Vỡ Băng: sát thương ×2.' },
  banghoa: { n: 'Băng Hỏa', w: 'hoanguc', s: 'banghon', color: '#ff9a6a', d: 'Quái vừa bị đốt vừa bị chậm/băng nhận thêm 80% sát thương.' },
  huyetanh: { n: 'Huyết Ảnh', w: 'huyetlong', s: 'bongdem', color: '#ff4d8a', d: 'Chí mạng có 12% gọi phân thân; đòn của phân thân hút máu cho bạn.' },
  thienma: { n: 'Thiên Ma Hợp Nhất', w: 'thanhquang', s: 'mathan', color: '#ffd0e0', d: 'Nộ tích nhanh gấp đôi; khi Ma Hóa, mỗi 5 giây giáng cột sáng 500%.' },
};
export const SET_PIECE_NAME = { head: 'Mũ', chest: 'Giáp', hands: 'Găng', legs: 'Quần', feet: 'Ủng', neck: 'Dây chuyền', ring1: 'Nhẫn', ring2: 'Nhẫn' };
export const SET_PIECE_ICON = { head: 160, chest: 161, hands: 162, legs: 163, feet: 164 };
// Hình + biểu tượng món set theo lớp nhân vật
export const SET_LOOKS = {
  chienbinh: { head: 'plate_helm', chest: 'plate_cuirass', hands: 'plate_gauntlets', legs: 'plate_greaves', feet: 'plate_boots' },
  phapsu: { head: 'mage_hood', chest: 'mage_vest', hands: 'mage_sleeves', legs: 'mage_skirt', feet: 'mage_boots' },
  cungthu: { head: 'leather_hood', chest: 'leather_chest', hands: 'leather_gloves', legs: 'leather_pants', feet: 'leather_boots' },
};
export const SET_ICONS = {
  chienbinh: SET_PIECE_ICON,
  phapsu: { head: 184, chest: 185, hands: 186, legs: 187, feet: 188 },
  cungthu: { head: 144, chest: 145, hands: 146, legs: 147, feet: 148 },
};
export const setWeapon = (setId, cls) => (SETS[setId].weapons ? SETS[setId].weapons[cls] || SETS[setId].weapons.chienbinh : null);
export const SHARD_PER_DUP = 10, SHARD_PER_PIECE = 30, SHARD_PER_WEAPON = 60;
export const TICKET_TIME = 600; // vé bí cảnh: 10 phút rơi đồ ×2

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
  // Băng Nguyên
  ice_ant: { n: 'Kiến Băng', spr: 'ice_ant', hp: 1.1, atk: 1.05, def: 1.2, spd: 115, range: 75, cd: 1.6 },
  ice_wyvern: { n: 'Phi Long Tuyết', spr: 'wyvern', s: 0.8, tint: '#8fd6ff', hp: 1.2, atk: 1.15, def: 1.0, spd: 125, range: 290, cd: 2.2, ranged: 'orb', ranim: 'cast' },
  frost_zombie: { n: 'Xác Băng', spr: 'zombie', tint: '#7fc4ff', hp: 1.5, atk: 1.15, def: 1.0, spd: 80, range: 70, cd: 1.8 },
  // Hỏa Diệm Động
  fire_ant: { n: 'Kiến Lửa', spr: 'fire_ant', hp: 1.1, atk: 1.15, def: 1.1, spd: 120, range: 270, cd: 2.0, ranged: 'orb', ranim: 'cast' },
  antlion: { n: 'Sư Kiến', spr: 'antlion', hp: 1.5, atk: 1.2, def: 1.4, spd: 105, range: 90, cd: 1.7 },
  antlion_small: { n: 'Sư Kiến Con', spr: 'antlion_small', hp: 0.8, atk: 0.95, def: 0.9, spd: 140, range: 70, cd: 1.3 },
  flame_mage: { n: 'Hỏa Pháp Sư', spr: 'skeleton_mage', tint: '#ff6a2a', hp: 0.85, atk: 1.3, def: 0.8, spd: 95, range: 300, cd: 2.2, ranged: 'orb' },
  // Ma Thần Điện
  minotaur: { n: 'Ngưu Ma Vệ', spr: 'minotaur', s: 0.8, hp: 1.6, atk: 1.25, def: 1.4, spd: 115, range: 100, cd: 1.8 },
  blood_wyvern: { n: 'Huyết Phi Long', spr: 'wyvern', s: 0.85, tint: '#c41e3a', hp: 1.3, atk: 1.2, def: 1.1, spd: 125, range: 290, cd: 2.1, ranged: 'orb', ranim: 'cast' },
  dark_archer: { n: 'Ám Cung Thủ', spr: 'skeleton_archer', tint: '#8a2a4a', hp: 0.95, atk: 1.15, def: 0.9, spd: 105, range: 340, cd: 1.9, ranged: 'arrow' },
};
export const BOSSES = {
  yeutinhvuong: { n: 'Yêu Tinh Vương', spr: 'goblin_elite', s: 1.6, tint: '#3f9b3f', hp: 40, atk: 2.4, def: 2, spd: 120, range: 110, cd: 1.6, lv: 12, slam: 8 },
  xuongvuong: { n: 'Xương Vương', spr: 'skeleton', s: 1.6, tint: '#6b8cff', hp: 45, atk: 2.6, def: 2.2, spd: 115, range: 120, cd: 1.6, lv: 22, slam: 8, set: 'hacthiet' },
  manguvuong: { n: 'Ma Ngưu Vương', spr: 'minotaur', s: 1.1, tint: null, hp: 50, atk: 2.8, def: 2.4, spd: 125, range: 130, cd: 1.7, lv: 32, slam: 7, set: 'huyetlong' },
  banglong: { n: 'Băng Long Vương', spr: 'wyvern', s: 1.35, tint: '#7fd8ff', hp: 52, atk: 2.8, def: 2.4, spd: 125, range: 150, cd: 1.7, lv: 42, slam: 7, slamColor: '#7fd8ff', sets: ['loithan', 'banghon'] },
  viemma: { n: 'Viêm Ma Nghĩ Vương', spr: 'antlion', s: 1.7, tint: '#ff5a1a', hp: 55, atk: 2.9, def: 2.5, spd: 120, range: 150, cd: 1.6, lv: 52, slam: 6.5, slamColor: '#ff7a1a', sets: ['hoanguc', 'bongdem'] },
  mathanchianh: { n: 'Ma Thần Chi Ảnh', spr: 'minotaur', s: 1.3, tint: '#8a0a2a', hp: 60, atk: 3.0, def: 2.6, spd: 130, range: 140, cd: 1.6, lv: 62, slam: 6, slamColor: '#ff2244', sets: ['thanhquang', 'mathan'] },
};
export const bossSets = (b) => b.sets || (b.set ? [b.set] : []);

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
    floor: [16, 19, 36, 47], plaza: [32, 35], marks: [60, 63], decor: { trees: [73, 73, 98, 99, 100, 101], small: [], rocks: [], misc: [] }, dark: true,
  },
  {
    id: 'tuyet', n: 'Băng Nguyên Tuyết Vực', tiles: 'snowplains', lv: [30, 40], req: 28, mobs: ['ice_ant', 'ice_wyvern', 'frost_zombie'], boss: 'banglong',
    floor: [16, 31], road: [32, 47], snow: true,
    decor: { trees: [148, 149, 150, 151, 244, 245, 246, 247], small: [112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127], rocks: [128, 129, 130, 131, 132, 133, 134, 135], misc: [100, 101, 102, 136, 137, 140, 141, 142, 143] },
  },
  {
    id: 'hang', n: 'Hỏa Diệm Động', tiles: 'cave', lv: [40, 50], req: 38, mobs: ['fire_ant', 'antlion', 'antlion_small', 'flame_mage'], boss: 'viemma',
    floor: [16, 29, 16, 31], plaza: [232, 239], dark: true, mood: '#ffb080',
    decor: { trees: [145, 146, 147, 148, 149, 153, 133, 135], small: [48, 49, 50, 51, 52, 53, 54, 55], rocks: [144, 150, 151, 152], misc: [128, 129, 130, 131, 132, 134, 162, 163] },
  },
  {
    id: 'madien', n: 'Ma Thần Điện', tiles: 'dungeon', lv: [50, 60], req: 48, mobs: ['minotaur', 'blood_wyvern', 'dark_archer'], boss: 'mathanchianh',
    floor: [16, 19, 36, 47], plaza: [32, 35], marks: [60, 63], decor: { trees: [73, 73, 98, 99, 100, 101], small: [], rocks: [], misc: [] }, dark: true, mood: '#ff8a8a',
  },
];

export const BOSS_RESPAWN = 300; // giây
export const BOSS_FIRST = 90;

// Kỹ năng theo lớp (mở ở cấp 1 / 5 / 10 / 15)
export const SKILLS = [
  { id: 'tramnguyet', n: 'Trảm Nguyệt', icon: 46, lv: 1, cd: 3, mp: 8, mult: 1.8, r: 170, d: 'Xoay kiếm chém xung quanh, 180% sát thương.' },
  { id: 'diachan', n: 'Địa Chấn', icon: 39, lv: 5, cd: 9, mp: 20, mult: 2.2, r: 190, stun: 1.5, d: 'Dậm đất, 220% sát thương + choáng 1,5 giây.' },
  { id: 'loikich', n: 'Lôi Kích', icon: 7, lv: 10, cd: 7, mp: 18, mult: 2.6, chain: 4, para: 1, d: 'Sét đánh và lan 4 mục tiêu, 260% + tê liệt 1 giây.' },
  { id: 'hoaquyen', n: 'Hỏa Quyền', icon: 18, lv: 15, cd: 12, mp: 25, mult: 3.0, r: 260, burn: 3, d: 'Sóng lửa phía trước, 300% + đốt cháy 3 giây.' },
];
export const MAGE_SKILLS = [
  { id: 'hoacau', n: 'Cầu Lửa', icon: 18, lv: 1, cd: 3.5, mp: 8, mult: 1.9, r: 140, burn: 2, d: 'Ném cầu lửa nổ lan, 190% + đốt cháy 2 giây.' },
  { id: 'bangtran', n: 'Băng Trận', icon: 31, lv: 5, cd: 9, mp: 18, mult: 2.0, r: 220, slow: 3, d: 'Trận băng quanh mục tiêu, 200% + làm chậm 50% trong 3 giây.' },
  { id: 'loivu', n: 'Lôi Vũ', icon: 7, lv: 10, cd: 7, mp: 18, mult: 2.4, chain: 5, para: 0.8, d: 'Sét lan 5 mục tiêu, 240% + tê liệt 0,8 giây.' },
  { id: 'thienthach', n: 'Thiên Thạch', icon: 34, lv: 15, cd: 14, mp: 28, mult: 2.2, r: 180, n3: 3, d: 'Gọi 3 thiên thạch rơi xuống, mỗi viên 220% diện rộng.' },
];
export const ARCHER_SKILLS = [
  { id: 'lientien', n: 'Liên Tiễn', icon: 46, lv: 1, cd: 3.5, mp: 8, mult: 0.9, n5: 5, d: 'Bắn 5 mũi tên vào các quái gần nhất, mỗi mũi 90%.' },
  { id: 'muaten', n: 'Mưa Tên', icon: 39, lv: 5, cd: 9, mp: 18, mult: 0.55, r: 210, ticks: 6, d: 'Mưa tên trút xuống vùng, 6 lần × 55% sát thương.' },
  { id: 'xuyentam', n: 'Xuyên Tâm', icon: 13, lv: 10, cd: 7, mp: 16, mult: 3.2, len: 700, d: 'Mũi tên xuyên cả hàng quái, 320% + chí mạng +30%.' },
  { id: 'baino', n: 'Bẫy Nổ', icon: 25, lv: 15, cd: 12, mp: 24, mult: 3.6, r: 190, stun: 1.5, d: 'Đặt bẫy nổ dưới chân mục tiêu, 360% + choáng 1,5 giây.' },
];
export const CLASS_SKILLS = { chienbinh: SKILLS, phapsu: MAGE_SKILLS, cungthu: ARCHER_SKILLS };

// Cường hóa
export const ENH_RATE = [1, 1, 1, 1, 1, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.25, 0.2, 0.15, 0.1]; // vị trí = cấp hiện tại (0 -> +1)
export const ENH_MAX = 15;
export const ENH_BONUS = 0.08;
export const enhCost = (item) => ({
  stone: Math.max(1, item.plus),
  gold: Math.round(150 * P(item.ilvl) * (item.plus + 1)),
});

// Số quái cần hạ để lên cấp ≈ K(lv): 15 quái ở cấp 1, ~120 ở cấp 20, ~520 ở cấp 50 (cấp 1-20 giống Bản 1-2)
export const EXP_NEED = (lv) => Math.round(8 * P(lv) * 15 * Math.pow(1.116, Math.min(lv, 20) - 1) * Math.pow(1.05, Math.max(0, lv - 20)));
export const MAX_LV = 60;
export const BAG_SIZE = 60;
