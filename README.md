# Huyết Chiến Giang Hồ (tên tạm)

Game nhập vai đánh quái rơi đồ (3 lớp: Chiến Binh, Pháp Sư, Cung Thủ), góc nhìn chéo, màn hình ngang, chơi trên điện thoại Android
bằng trình duyệt (PWA — "Thêm vào màn hình chính"). Sau sẽ đóng gói APK.

## Chạy thử
Mở `index.html` qua một máy chủ web bất kỳ (GitHub Pages, hoặc `npx serve`).
Không mở trực tiếp bằng `file://` vì trình duyệt chặn ES module.

## Cấu trúc
- `src/main.js` — khởi động, vòng lặp, lưu game, điều khiển cảm ứng/bàn phím
- `src/game.js` — logic: quái, trùm, đánh, kỹ năng, rơi đồ, tự đánh
- `src/items.js` — tạo đồ, chỉ số, set, so sánh lực chiến
- `src/data.js` — toàn bộ số liệu cân bằng (quái, bản đồ, độ hiếm, set, cường hóa)
- `src/render.js`, `src/ui.js`, `src/gfx.js` — vẽ thế giới, giao diện
- `src/world.js` — bản đồ chéo, vật cản; `src/assets.js` — tải tấm hình theo nhóm
- `src/audio.js` — âm thanh tổng hợp bằng WebAudio (không có file âm thanh)
- `tools/pack_assets.py` — tải hình Flare và đóng gói `assets/`

Ghi công hình ảnh: xem `CREDITS.md` (CC-BY-SA 3.0).
