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

// Set đồ (Bản 1 có 2 set, 6 set còn lại sẽ thêm sau)
export const SETS = {
  hacthiet: {
    n: 'Hắc Thiết', lv: 20, color: '#5d7aa8', tint: '#4a6390', dark: 0.75, boss: 'xuongvuong',
    pieces: { head: 'plate_helm', chest: 'plate_cuirass', hands: 'plate_gauntlets', legs: 'plate_greaves', feet: 'plate_boots' },
    weapon: { look: 'mace', icon: 110, n: 'Chiến Chùy Hắc Thiết' },
    weapons: {
      chienbinh: { look: 'mace', icon: 110, n: 'Chiến Chùy Hắc Thiết' },
      phapsu: { look: 'greatstaff', icon: 106, n: 'Hắc Thiết Trượng' },
      cungthu: { look: 'greatbow', icon: 115, n: 'Hắc Thiết Cung' },
    },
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
    weapons: {
      chienbinh: { look: 'greatsword', icon: 99, n: 'Huyết Long Kiếm' },
      phapsu: { look: 'rod', icon: 105, n: 'Huyết Long Trượng' },
      cungthu: { look: 'longbow', icon: 114, n: 'Huyết Long Cung' },
    },
    bonus: [
      [2, 'Công +8%'], [3, 'Hút máu +4%'],
      [5, 'Long Huyết: chí mạng hồi 2% máu; mỗi đòn thứ 10 phun máu rồng 300% diện rộng'],
    ],
    reso: 'Cộng hưởng: máu trên 90% thì Công +25%; kỹ năng thứ nhất gây chảy máu',
  },
};
export const FUTURE_SETS = ['Lôi Thần', 'Băng Hồn', 'Hỏa Ngục', 'Bóng Đêm', 'Thánh Quang', 'Ma Thần'];
export const SET_PIECE_NAME = { head: 'Mũ', chest: 'Giáp', hands: 'Găng', legs: 'Quần', feet: 'Ủng' };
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
export const setWeapon = (setId, cls) => SETS[setId].weapons[cls] || SETS[setId].weapon;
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
  xuongvuong: { n: 'Xương Vương', spr: 'skeleton', s: 1.6, tint: '#6b8cff', hp: 45, atk: 2.6, def: 2.2, spd: 115, range: 120, cd: 1.6, lv: 22, slam: 8, set: 'hacthiet' },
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

export const EXP_NEED = (lv) => Math.round(120 * Math.pow(1.25, lv - 1));
export const MAX_LV = 60;
export const BAG_SIZE = 60;
