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

- Repo mới tạo, chưa có code. Chủ dự án sẽ bổ sung yêu cầu sau.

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
  Chờ chủ dự án góp ý + "làm đi".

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
