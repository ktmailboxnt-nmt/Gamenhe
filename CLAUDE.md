# CLAUDE.md — Quy tắc làm việc cho dự án Gamenhe

File này được Claude Code tự đọc ở mọi phiên (web, desktop, CLI). **Mọi phiên phải đọc và tuân theo.**

## Quy tắc của chủ dự án

1. **Đồng bộ giữa các phiên**: Cuối mỗi phiên (hoặc sau mỗi việc quan trọng), phải cập nhật mục
   "Nhật ký phiên" bên dưới, ghi lại: đã làm gì, quyết định gì, đang dở gì, việc tiếp theo.
   Sau đó commit + push để phiên khác (ví dụ trên desktop) biết được nội dung.
2. **Chỉ hành động khi được bảo**: Chỉ sửa code, tạo file, build… khi chủ dự án nói rõ
   **"sửa"**, **"làm đi"** hoặc **"build"**. Ngoài ra thì chỉ trao đổi, phân tích, đề xuất.
3. **Đề xuất phải chắc chắn**: Khi đưa ra đề xuất, phải tính toán kỹ, kiểm tra kỹ và đề xuất
   phương án hay, tốt nhất (có lý do), không đề xuất qua loa.
4. Giao tiếp bằng tiếng Việt.

## Trạng thái dự án

- ĐÃ CÓ BẢN 1 chơi được: game nhập vai rơi đồ "Huyết Chiến Giang Hồ" (tên tạm), HTML5 Canvas + JS thuần (ES module),
  PWA màn hình NGANG, hình Flare (CC-BY-SA 3.0, ghi công ở CREDITS.md). Cấu trúc file: xem README.md.
- Quyết định đã chốt (thay cho chỗ cũ ghi "màn hình dọc / vẽ bằng code"): màn hình ngang, đồ họa 2.5D kiểu MU bằng hình Flare,
  10 ô đồ = Vũ khí, Khiên, Mũ, Áo, Găng, Quần, Giày, Dây chuyền, Nhẫn x2; mặc món nào hiện món đó trên nhân vật.
- Bản 2 (đang có): 3 lớp nhân vật Chiến Binh / Pháp Sư / Cung Thủ, màn chọn nhân vật, mỗi lớp lưu riêng
  (localStorage gamenhe_cls_<lớp>, gamenhe_last; dữ liệu Bản 1 'gamenhe_save_v1' tự chuyển sang ô Chiến Binh).
  Đồ theo lớp (BASES có cls; 70% rơi đúng lớp, đồ lớp khác tự phân giải, món set lớp khác đổi mảnh), set có hình/Thần binh
  theo lớp (SET_LOOKS, SET_ICONS, SETS.weapons). Kỹ năng theo lớp: CLASS_SKILLS trong data.js.
  Tự đánh trùm theo sức mạnh thật (Game.bossOdds: thời gian trùm hạ mình / thời gian mình hạ trùm ≥1,5), tùy chọn
  "Khi đủ mạnh / Luôn / Không" trong Cài đặt, rút lui khi máu <30% và hết bình; đánh xa thì thả diều trùm.
  Xương Vương hạ xuống cấp 22. Hình đóng gói theo nhóm động tác (h_<bộ>, h_<bộ>_cast, h_<bộ>_shoot, h_staff, h_bow).
- Bản 3 (đang có, "làm hết game" trừ APK): 6 bản đồ tới cấp 60 (thêm Băng Nguyên Tuyết Vực Lv30-40 / Hỏa Diệm Động Lv40-50 /
  Ma Thần Điện Lv50-60, quái mới kiến băng/kiến lửa/sư kiến/phi long + biến thể tô màu, 3 trùm mới mỗi con rơi 2 set),
  đủ 8 set giáp (Hắc Thiết, Huyết Long, Lôi Thần, Băng Hồn, Hỏa Ngục, Bóng Đêm, Thánh Quang, Ma Thần) + Thần binh theo lớp,
  3 set trang sức (Tài Phú, Chiến Thần, Trường Sinh; rơi mọi trùm 6%, tinh anh 0,5%), 4 kết hợp ẩn (COMBOS trong data.js,
  Thần binh set A + 3 món set B, tự khám phá, lưu st.combos), Ma Hóa (thanh Nộ), Vé bí cảnh (×2 rơi đồ 10 phút; trùm 50%, tinh anh 3%,
  phím V), tự đổi bản đồ khi cấp ≥ yêu cầu+2 (Cài đặt bật/tắt), âm thanh WebAudio (src/audio.js, Cài đặt bật/tắt),
  nhân vật nữ (chọn khi tạo, st.gender; hình nhóm f_* chỉ tải khi cần), màn Set đồ mới (danh sách trái + chi tiết + xem trước nhân vật),
  đường EXP mới (cấp 1-20 như cũ; sau đó số quái cần hạ tăng 5%/cấp: ~200 ở cấp 30, ~520 ở cấp 50).
- Bản 1 có: 1 lớp (Chiến Binh), 3 bản đồ (Rừng Xương Khô Lv1-10, Nghĩa Địa Cổ Lv10-20, Ngục Ma Ngưu Lv20-30), 8 loại quái + 3 trùm,
  6 độ hiếm, hiệu ứng đặc biệt (tê liệt, hút máu, chí mạng x3, sét lan, bất tử), 4 kỹ năng, cường hóa +15 (đá bảo hộ),
  2 set (Hắc Thiết, Huyết Long) + Thần binh cộng hưởng, mảnh set/ghép món, tự đánh, tự nhặt, tự phân giải, lưu game (localStorage).
- Số liệu cân bằng nằm hết ở src/data.js. Hình được đóng gói bằng tools/pack_assets.py (cần mạng tới raw.githubusercontent.com).
- CÁCH CHẠY THỬ TRONG PHIÊN CLOUD: KHÔNG chạy `python3 -m http.server` (bị chế độ tự động chặn). Dùng Playwright
  `page.route('http://game.test/**')` trả file từ thư mục repo, rồi gọi `window.__game().update(0.05)` nhiều lần để giả lập
  chơi nhanh, chụp màn hình. (Script mẫu không nằm trong repo; viết lại theo mô tả này.)
- Kết quả giả lập: tự đánh 25 phút ở bản đồ 1 lên Lv17, ~1000 quái, 4 lần hạ trùm, không chết, không kẹt.
  Lv32 + đồ Sử thi hạ Ma Ngưu Vương trong ~30 giây.

## Nhật ký phiên

### 2026-12-09 — Phiên khởi tạo
- Ghi nhận các quy tắc làm việc ở trên vào file này.
- Chưa có việc nào khác. Đang chờ chủ dự án đưa yêu cầu tiếp theo.
- Chủ dự án muốn một game chơi trên Android. Kỹ thuật đã đề xuất: HTML5 Canvas + JS dạng PWA
  (chơi trên trình duyệt, thêm vào màn hình chính), sau đóng gói APK bằng Capacitor + GitHub Actions
  (vì môi trường cloud chặn dl.google.com nên không tải được Android SDK ở đây).
- Đề xuất 1 (bị thay): "Đèn Lồng Đêm Rằm" (tự bắn, né, chọn nâng cấp), "Thủ Thành Làng Tre", "Ghép Bánh Chưng".
- Chủ dự án đổi sang muốn **game idle**. Đã đề xuất: **"Tiệm Phở Nhà Mình"** (ưu tiên),
  "Chợ Nổi Miền Tây", "Vườn Lúa Thần". Chi tiết ở mục "Đề xuất game idle" dưới.
- Chủ dự án chê idle "chán", muốn **game đánh nhau/đánh đám đông "như trên mạng"**. Đã hỏi rõ kiểu nào
  (đánh đấm stickman / chạy gom quân / một mình đánh cả đám) nhưng chưa có câu trả lời.
  Đã đề xuất **"Võ Sĩ Que" — stickman đánh đám đông** (gộp kiểu 1 và 3), phương án phụ: chạy gom quân.
  Chi tiết ở mục "Đề xuất game đánh nhau".
- Chủ dự án gửi ảnh quảng cáo một game nhập vai kiểu "Truyền Kỳ" (góc nhìn chéo từ trên xuống, đánh quái rơi đồ,
  đồ có chỉ số + hiệu ứng như tê liệt, số to, độ hiếm). => ĐÂY LÀ THỂ LOẠI CHỦ DỰ ÁN MUỐN.
  Đã đề xuất game gốc cùng thể loại (KHÔNG sao chép tên/nhân vật/hình của game trong ảnh):
  xem mục "Đề xuất game nhập vai rơi đồ" (ưu tiên hiện tại).
- Chủ dự án XÁC NHẬN: muốn game "farm rơi đồ" như vậy. Đã bổ sung nhịp rơi đồ + chống đầy túi.
- Chủ dự án muốn đồ họa "phong cách Võ Lâm 1 hoặc MU". KHÔNG được sao chép hình/nhân vật/tên của 2 game đó.
  Đề xuất: đồ họa **2.5D nhìn chéo, dark fantasy kiểu MU**, dùng bộ hình MIỄN PHÍ của dự án Flare
  (flareteam/flare-game, thư mục mods/fantasycore/images; giấy phép CC-BY-SA 3.0: phải ghi công tác giả,
  hình đã sửa cũng phải chia sẻ cùng giấy phép). Đã kiểm tra: tải được qua raw.githubusercontent.com
  (codeload/opengameart/kenney bị chặn). Có: nhân vật 8 hướng ghép lớp trang bị (mặc đồ nào hiện đồ đó),
  quái (skeleton, goblin, zombie…), bộ ô nền dungeon/grassland/cave/snowplains. Chất lượng đã xem: tốt.
  Phương án Võ Lâm: không có bộ hình kiếm hiệp miễn phí tương đương => phải vẽ bằng code, xấu hơn nhiều.
- Chủ dự án xin xem 5 ảnh sơ bộ. Đã dựng 5 ảnh minh họa (màn hình ngang 1600x740, ghép từ hình Flare + giao diện
  vẽ bằng canvas, chụp bằng Playwright): 1) farm quái, 2) hạ trùm rơi đồ (Tối thượng), 3) nhân vật + túi đồ +
  bảng chi tiết đồ, 4) cường hóa, 5) đánh trùm (Ma Ngưu Vương, vùng đỏ cảnh báo, tê liệt).
  Ảnh và code dựng ảnh nằm ở thư mục tạm của phiên cloud (KHÔNG có trong repo).
  Ghi chú kỹ thuật đã kiểm chứng khi dựng ảnh: file hoạt ảnh Flare dạng
  frame=chỉ_số,hướng,x,y,w,h,ox,oy[,ảnh]; hướng 0=W,1=NW,2=N,3=NE,4=E,5=SE,6=S,7=SW; thứ tự lớp áo giáp lấy
  từ engine/hero_layers.txt (dòng thứ (hướng+1)%8); ô nền 192x96; icons.png lưới 64px, 8 cột
  (ví dụ: 98 kiếm, 160-164 bộ giáp tấm, 200-207 nhẫn, 208 đai, 212-215 dây chuyền, 64/65 bình máu/năng lượng, 88 vàng).
- Chủ dự án muốn thêm NHIỀU SET ĐỒ (đủ bộ kích hoạt tính năng) + vũ khí kết hợp set kích hoạt tính năng mới.
  Đã đề xuất: xem mục "Đề xuất hệ thống set đồ". Chờ góp ý + "làm đi".

### 2026-12-09 — Phiên build Bản 1
- Chủ dự án nói "Bắt đầu làm" => đã build Bản 1 (xem "Trạng thái dự án"). Đã sửa: tự đánh lao vào trùm quá cấp,
  kẹt vật cản / mục tiêu không tới được, lên cấp quá nhanh, túi đầy, thanh máu trùm đè nút menu.
- Đã đăng bản chơi thử (riêng tư, chỉ chủ dự án xem được): https://claude.ai/artifact/LrYDEY2i98Z4nSxiXvg8pi
  (slug a0c8504d-81df-45f3-8676-a268a242a8b3). Sửa code xong thì đăng lại bằng publish_files với slug này.
  Phương án khác: bật GitHub Pages cho repo (chưa làm, cần chủ dự án đồng ý).
- Việc tiếp theo: chờ chủ dự án chơi thử và góp ý. Sau đó: thêm set, bản đồ; Bản 3 (APK).
- Chưa làm: tự đổi bản đồ khi đủ cấp (người chơi tự chọn ở nút Bản đồ), âm thanh.

### 2026-12-09 — Phiên build Bản 2 (3 lớp nhân vật + tự đánh trùm)
- Chủ dự án hỏi "sao tự đánh không đánh boss" (do điều kiện theo cấp, trùm cao hơn cấp bản đồ) và "không cho chọn lớp à".
  Đã đề xuất rồi chủ dự án nói "Làm đi" => đã làm (xem "Trạng thái dự án", mục Bản 2).
- Giả lập 10 phút tự đánh mỗi lớp ở bản đồ 1: Chiến Binh ~400 quái, Pháp Sư ~550, Cung Thủ ~580, cả 3 lên cấp 15-16,
  không chết, đều hạ trùm. Cấp 32 đồ Sử thi ở Ngục: cả 3 lớp hạ Ma Ngưu Vương ~30 giây. Chiến Binh hạ quái chậm hơn ~25%
  vì phải chạy tới quái (đã bù: Công 1,15, chạy nhanh +12%, khiêu khích kéo quái xa 560), bù lại trâu nhất.
- Chưa làm: nhân vật nữ (hình Flare có, thêm ~8-10MB), tự đổi bản đồ, âm thanh.

### 2026-12-09 — Phiên build Bản 3 ("Làm hết game, chưa làm apk")
- Đã làm toàn bộ mục Bản 3 trong "Trạng thái dự án". Hình đóng gói lại (assets ~47MB; hình nữ ~18MB chỉ tải khi chơi nhân vật nữ).
- Giả lập: Chiến Binh mới 20 phút tự đánh lên cấp 25, tự chuyển Rừng → Nghĩa Địa (cấp 10) → Ngục (cấp 20), hạ trùm 3 lần.
  Pháp Sư và Cung Thủ mới 10 phút: cấp 16-18, không chết, hạ trùm 1-2 lần. Pháp Sư cấp 34 ở Băng Nguyên, Cung Thủ cấp 45 ở Hỏa Diệm Động (hạ trùm Lv52 trong ~30 giây), Chiến Binh cấp 55 ở Ma Thần Điện
  (hạ trùm Lv62 ~60 giây), đều không chết. Đã thử từng set (Ma Hóa, phân thân, vệt lửa, đóng băng, cột sáng, kết hợp ẩn Lôi Băng/Thiên Ma).
- Đã sửa sau giả lập: Ma Hóa + cộng hưởng kéo dài vô hạn (giới hạn +15 giây), vừa chết thì tự đánh chỉ quay lại trùm khi chắc thắng (≥2); máu mỏng bị Dậm Đất gần chết thì không tự đánh trùm.
- Việc tiếp theo: chờ chủ dự án chơi thử, góp ý cân bằng. Sau đó Bản 4 = APK (Capacitor + GitHub Actions).

### 2026-12-10 — Góp ý sau khi chơi Bản 3: "cày không cần up đồ vẫn mạnh, game nhạt"
- Đã kiểm tra bằng số (script tạm): đồ TRẮNG cùng cấp đã hạ quái thường 1 đòn (0,94 đòn) và đứng chịu 1 quái ~8 phút;
  Tím +10 cũng chỉ 1 đòn => nâng đồ không thấy khác. Nguyên nhân: (1) quái lên cấp theo người chơi (monsterLevel) nên không
  bao giờ có "tường"; (2) công thức trừ thẳng Công − Thủ×0,5 (sàn 10%) làm giáp gần như miễn sát thương; (3) quái quá yếu so
  với đồ (máu 45×P); (4) độ hiếm chỉ ×1–×2,1, cường hóa +8%/cấp < 1 cấp nhân vật (+12%).
- Đã đề xuất (CHƯA LÀM, chờ "làm đi"): Phần A sửa lõi (quái cấp cố định theo bản đồ + Lực chiến đề nghị, công thức giảm
  sát thương theo tỉ lệ, quái mạnh lên, giãn độ hiếm, cường hóa +10%/cấp kèm kế thừa) và Phần B thêm nội dung
  (Tháp Thử Thách, Phó bản theo lượt, nhiệm vụ ngày + thành tựu, khảm ngọc/tẩy luyện, tinh anh có thuộc tính, quái vàng,
  thu nhập offline, nâng cấp kỹ năng). Chi tiết trong câu trả lời phiên này; tóm tắt số mục tiêu: trắng 4 đòn/quái,
  tím 2 đòn, tím+10 1 đòn; trùm: trắng không nổi, tím ~90 giây, tím+10+set ~40 giây.

## Đề xuất game idle: "Tiệm Phở Nhà Mình" (chưa duyệt)
- Từ gánh phở vỉa hè lên chuỗi phở toàn cầu. Màn hình dọc, chơi bằng chạm.
- 8 hạng mục kinh doanh. Giá mua thứ n = giá gốc × 1,15^n. Mốc 25/50/100/200 nhân đôi thu nhập.
- Thuê "quản lý" để hạng mục tự chạy. Thu nhập offline tối đa 8 giờ (tính theo thời điểm lưu).
- Tái sinh "Truyền nghề": bí quyết gia truyền = floor(sqrt(tổng tiền kiếm được / 1e6)), mỗi bí quyết +10% thu nhập.
- Có sự kiện khách VIP, nhiệm vụ hằng ngày, thành tựu. Mục tiêu: lần tái sinh đầu sau khoảng 30–45 phút.
- Bảng 8 hạng mục (giá gốc → thu nhập/giây): Gánh phở 5→1; Nồi nước dùng 60→6; Quầy quẩy & trà đá 720→40;
  Quán mặt tiền 8,6K→270; Bếp trung tâm 104K→1,8K; Nhà hàng 1,25M→12K; Chuỗi toàn quốc 15M→80K; Phở xuất khẩu 180M→540K.

## Đề xuất game đánh nhau: "Võ Sĩ Que" (đã bị thay, giữ để tham khảo)
- Màn hình ngang, đi cảnh 2D (beat 'em up) kiểu stickman. Nút ảo: joystick trái; Đấm, Nhảy, Né, Chiêu bên phải.
- Combo đấm 3 nhát, đá hất tung, đánh trên không, né có khung bất tử. Rung màn hình, dừng hình khi trúng đòn (hit-stop),
  ragdoll khi địch bay, số sát thương bay lên.
- 5 loại địch (lính thường, to khỏe, cầm gậy, ném đá, nhanh) + trùm mỗi khu.
- Chế độ: Cốt truyện (3 khu × 10 màn), Sinh tồn (đợt vô tận, xếp hạng).
- Tiền thưởng để nâng chỉ số, mở chiêu mới (đấm lửa, cước xoáy, nộ = chiêu cuối).
- Kỹ thuật: HTML5 Canvas, hình người que vẽ bằng code + hoạt ảnh xương (tự làm), PWA rồi đóng APK qua GitHub Actions.

## Đề xuất game nhập vai rơi đồ — tên tạm "Huyết Chiến Giang Hồ" (ƯU TIÊN HIỆN TẠI, chưa duyệt)
- Màn hình dọc, góc nhìn chéo 2D. Joystick trái, nút đánh + 3 kỹ năng phải. Nút "Tự đánh" (tự tìm quái, tự nhặt đồ).
- 10 ô trang bị: vũ khí, mũ, áo, đai, giày, dây chuyền, 2 nhẫn, 2 vòng tay.
- Độ hiếm (tỉ lệ rơi khi rơi đồ): Thường trắng 70%, Tốt xanh lá 20%, Hiếm xanh dương 7%, Sử thi tím 2,5%,
  Huyền thoại cam 0,5%; Tối thượng đỏ chỉ trùm rơi (1%). Số dòng chỉ số phụ: 0/1/2/3/4/5.
  Huyền thoại trở lên có 1 hiệu ứng đặc biệt (tê liệt 1s, hút máu, chí mạng x3, sét lan, bất tử 2s…).
- Cường hóa +1..+15: +1..+5 chắc chắn thành công; +6 80%, +7 70%, +8 60%, +9 50%, +10 40%, +11 30%, +12 25%,
  +13 20%, +14 15%, +15 10%. Từ +10 thất bại bị tụt 1 cấp (có đá bảo hộ). Mỗi cấp +8% chỉ số gốc.
- Sát thương = Công × (0,9..1,1) − Thủ × 0,5, tối thiểu 1. Chí mạng ×2 (mặc định).
- Bản đồ theo cấp (1–60), mỗi bản đồ có trùm hồi sinh 5 phút. Vé bí cảnh: tỉ lệ rơi ×2 trong 10 phút.
- 3 lớp nhân vật: Võ Tướng (cận chiến), Pháp Sư (phép diện rộng), Cung Thủ (đánh xa).
- Hiệu ứng: cột sáng theo màu độ hiếm khi rơi đồ, số sát thương to, rung màn hình, thông báo khi rơi đồ xịn.
- Hình vẽ bằng code (nhân vật chibi đơn giản + hiệu ứng phát sáng); sau có thể thay bằng ảnh nhân vật thật.
- Nhịp farm (đã tính): giết ~1 quái/1,5s = 40 quái/phút, mỗi quái 15% rơi đồ = ~6 món/phút.
  => Tím ~7 phút/món, Cam ~33 phút/món. Trùm (5 phút/lần) chắc chắn rơi 3 món, tối thiểu Hiếm, 1% Tối thượng.
  Quái còn rơi vàng (để cường hóa) và đá cường hóa (5%).
- Chống đầy túi: tự phân giải/bán đồ theo độ hiếm chọn sẵn (mặc định trắng + xanh lá), lọc tự nhặt,
  so sánh nhanh với đồ đang mặc (mũi tên xanh/đỏ, tổng lực chiến), nút "Mặc đồ tốt nhất".
- Lộ trình: Bản 1 = 1 lớp (Võ Tướng), 2 bản đồ, 6 quái + 1 trùm, rơi đồ 6 độ hiếm, túi đồ, mặc đồ, cường hóa,
  tự đánh, lưu game. Bản 2 = 3 lớp, kỹ năng, thêm bản đồ, hiệu ứng đặc biệt, phân giải đồ. Bản 3 = APK.

## Đề xuất hệ thống set đồ (ĐÃ LÀM ở Bản 3; số liệu thật xem src/data.js)
- Đổi 10 ô trang bị cho khớp hình nhân vật: Vũ khí, Khiên, Mũ, Áo, Găng, Quần, Giày, Dây chuyền, Nhẫn x2
  (bỏ Đai + 2 Vòng tay của đề xuất cũ). Set giáp = 5 món nhìn thấy trên người (Mũ, Áo, Găng, Quần, Giày).
- Hiển thị: mặc món nào hiện món đó trên nhân vật (Mũ, Áo, Găng, Quần, Giày, Vũ khí, Khiên là các lớp hình riêng).
  Tháo ra thì hiện áo vải mặc định (default_*), không mũ thì hiện tóc (head_short). Trang sức không hiện hình,
  chỉ thêm hiệu ứng sáng.
- ĐÃ KIỂM TRA KỸ bộ hình Flare (animations/avatar/male/*.txt): 5 kiểu giáp = vải (cloth_*), da (leather_*),
  áo choàng phép (mage_vest/hood/skirt/boots/sleeves), xích (chain_*), tấm (plate_*); 14 vũ khí = dagger, shortsword,
  longsword, greatsword, mace, club, staff, greatstaff, wand, rod, shortbow, longbow, greatbow, slingshot;
  4 khiên; có cả nhân vật NỮ (avatar/female). Mỗi lớp ~300 khung hình (8 hướng x 8 động tác) => KHÔNG tự vẽ
  thêm kiểu giáp mới bằng tay được. Cách làm thêm: trộn kiểu giáp từng món + màu riêng + hiệu ứng vẽ bằng code
  (hào quang, cánh ánh sáng, hạt bay, vũ khí phát sáng/vệt lửa). Hoặc chủ dự án cung cấp/mua bộ hình cùng định dạng.
- Mốc kích hoạt: 2 / 3 / 5 món. Mặc thêm "Thần binh" đúng set => "Cộng hưởng" (tính năng mới, đổi hiệu ứng kỹ năng).
  Mỗi set có màu giáp + hào quang riêng (tô màu sẵn bộ hình lúc tải game, không tốn hiệu năng).
- 8 set giáp:
  Hắc Thiết (Lv20, thủ): 2 Thủ+10%; 3 Máu+15%; 5 Thành Lũy (máu<30% nhận khiên 30% máu, hồi 60s).
    + Chiến Chùy Hắc Thiết: phản 20% sát thương; Thành Lũy bật thì choáng quái quanh 2s.
  Huyết Long (Lv20, hút máu): 2 Công+8%; 3 Hút máu+4%; 5 chí mạng hồi 2% máu, đòn thứ 10 phun máu rồng 300% diện rộng.
    + Huyết Long Kiếm: máu đầy thì Công+25%; Trảm Nguyệt thành Huyết Nguyệt (gây chảy máu).
  Lôi Thần (Lv30, tê liệt): 2 Tốc đánh+8%; 3 Tê liệt+6%; 5 đánh mục tiêu tê liệt gọi sét lan 3 mục tiêu 150%.
    + Thiên Lôi Kiếm: sét lan thêm 3 lần, mỗi lần +20%; Lôi Kích giảm 50% hồi chiêu.
  Băng Hồn (Lv30, khống chế): 2 Máu+10%; 3 làm chậm 30%; 5 chậm 3 lần => đóng băng 2s, +40% sát thương lên mục tiêu băng.
    + Băng Phách Kiếm: quái đóng băng chết thì nổ băng 200% diện rộng, đóng băng quái quanh (dây chuyền).
  Hỏa Ngục (Lv40, diện rộng): 2 ST kỹ năng+8%; 3 đốt 3s; 5 đi để lại vệt lửa.
    + Viêm Đế Đao: mỗi 8s tự gọi mưa thiên thạch quanh người.
  Bóng Đêm (Lv40, chí mạng): 2 Chí mạng+5%; 3 Né+8%; 5 sau khi né đòn kế chắc chắn chí mạng x3.
    + Dạ Ảnh Đao: chí mạng 20% tạo phân thân đánh cùng 5s.
  Thánh Quang (Lv50, sống sót): 2 hồi 2% máu/5s; 3 giảm ST nhận 10%; 5 chết lần đầu hồi sinh 50% máu (hồi 3 phút).
    + Thánh Kiếm Quang Minh: mỗi 20s cột sáng 500% lên trùm; hồi sinh kèm nổ ánh sáng.
  Ma Thần (Lv60, Tối thượng): 2 Công+15%; 3 Máu+15%; 5 nộ đầy hóa Ma Thần 15s (to hơn, Công+60%, đổi hiệu ứng kỹ năng).
    + Ma Thần Kích: Ma Hóa 25s, mỗi quái hạ khi Ma Hóa +1s.
- 3 set trang sức (Dây chuyền + 2 Nhẫn): Tài Phú (2: vàng+20%; 3: rơi đồ+15%, đồ hiếm+10%),
  Chiến Thần (2: chí mạng+5%; 3: ST chí mạng+40%), Trường Sinh (2: máu+8%; 3: hạ quái hồi 1% máu).
- 4 kết hợp ẩn (người chơi tự khám phá, Thần binh + set KHÁC):
  Thiên Lôi Kiếm + Băng Hồn = Lôi Băng (sét đánh mục tiêu băng gây vỡ băng x2);
  Viêm Đế Đao + Băng Hồn = Băng Hỏa (mục tiêu vừa đốt vừa băng nhận +80%);
  Huyết Long Kiếm + Bóng Đêm = Huyết Ảnh (phân thân hút máu);
  Thánh Kiếm + Ma Thần = Thiên Ma Hợp Nhất (cực hiếm).
- Nguồn & nhịp (đã tính): mỗi set gắn với 1 bản đồ/trùm. Trùm 5 phút/lần = 12 lần/giờ, 10% rơi món set => ~1,2 món/giờ.
  Trùng món phân giải 10 mảnh, 30 mảnh ghép món tùy chọn => đủ 5 món trung bình 8-9 giờ đánh trùm, tệ nhất ~12,5 giờ
  (~1 tuần nếu chơi 1-2 giờ/ngày). Thần binh: "Hồn Thần binh" rơi 3%/trùm + 60 mảnh để rèn.
- Cân bằng: món set có chỉ số như Sử thi (3 dòng phụ) nhưng có thưởng bộ; Huyền thoại lẻ có 4 dòng + 1 hiệu ứng
  => người chơi phải chọn (mặc đủ set hay ghép 3+2 của 2 set hay dùng đồ lẻ). Đủ set + Thần binh mạnh hơn đồ lẻ cùng cấp ~40-60%.
- Giao diện: tên món có nhãn [Bộ Huyết Long 3/5] màu ngọc lam; chi tiết đồ liệt kê các món đã có/chưa có và
  thưởng sáng/tối; thông báo lớn "KÍCH HOẠT BỘ ... (5/5)"; màn "Bộ sưu tập set" (đã mở, đã khám phá kết hợp ẩn).
