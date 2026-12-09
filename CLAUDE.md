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
  Chi tiết ở mục "Đề xuất game đánh nhau". CHƯA làm gì, chờ "làm đi".

## Đề xuất game idle: "Tiệm Phở Nhà Mình" (chưa duyệt)
- Từ gánh phở vỉa hè lên chuỗi phở toàn cầu. Màn hình dọc, chơi bằng chạm.
- 8 hạng mục kinh doanh. Giá mua thứ n = giá gốc × 1,15^n. Mốc 25/50/100/200 nhân đôi thu nhập.
- Thuê "quản lý" để hạng mục tự chạy. Thu nhập offline tối đa 8 giờ (tính theo thời điểm lưu).
- Tái sinh "Truyền nghề": bí quyết gia truyền = floor(sqrt(tổng tiền kiếm được / 1e6)), mỗi bí quyết +10% thu nhập.
- Có sự kiện khách VIP, nhiệm vụ hằng ngày, thành tựu. Mục tiêu: lần tái sinh đầu sau khoảng 30–45 phút.
- Bảng 8 hạng mục (giá gốc → thu nhập/giây): Gánh phở 5→1; Nồi nước dùng 60→6; Quầy quẩy & trà đá 720→40;
  Quán mặt tiền 8,6K→270; Bếp trung tâm 104K→1,8K; Nhà hàng 1,25M→12K; Chuỗi toàn quốc 15M→80K; Phở xuất khẩu 180M→540K.

## Đề xuất game đánh nhau: "Võ Sĩ Que" (đang ưu tiên, chưa duyệt)
- Màn hình ngang, đi cảnh 2D (beat 'em up) kiểu stickman. Nút ảo: joystick trái; Đấm, Nhảy, Né, Chiêu bên phải.
- Combo đấm 3 nhát, đá hất tung, đánh trên không, né có khung bất tử. Rung màn hình, dừng hình khi trúng đòn (hit-stop),
  ragdoll khi địch bay, số sát thương bay lên.
- 5 loại địch (lính thường, to khỏe, cầm gậy, ném đá, nhanh) + trùm mỗi khu.
- Chế độ: Cốt truyện (3 khu × 10 màn), Sinh tồn (đợt vô tận, xếp hạng).
- Tiền thưởng để nâng chỉ số, mở chiêu mới (đấm lửa, cước xoáy, nộ = chiêu cuối).
- Kỹ thuật: HTML5 Canvas, hình người que vẽ bằng code + hoạt ảnh xương (tự làm), PWA rồi đóng APK qua GitHub Actions.
