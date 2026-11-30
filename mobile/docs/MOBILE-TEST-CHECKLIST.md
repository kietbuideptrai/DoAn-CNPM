# Mobile Test Checklist — MVP

Chạy các bước dưới đây trên **thiết bị Android hoặc iOS thật** trước buổi demo.
Điền `Pass`, `Fail` hoặc `Blocked` vào cột kết quả; ghi rõ thiết bị, phiên bản OS,
chế độ dữ liệu (demo hoặc backend thật) và ảnh/video làm bằng chứng khi cần.

## Thiết bị kiểm thử

| Thông tin | Giá trị |
| --- | --- |
| Thiết bị / model | Chưa có thiết bị trong môi trường chạy kiểm thử |
| Phiên bản OS | Chưa kiểm thử trên Android/iOS |
| Expo Go / development build | Chưa kiểm thử trên thiết bị |
| Chế độ dữ liệu (`EXPO_PUBLIC_DEMO_MODE`) | Demo mode và client API được kiểm tra bằng script; không phải Expo Go |
| Backend URL (nếu dùng API thật) | Không áp dụng cho kiểm tra script; không ghi URL nội bộ vào checklist |
| Người kiểm thử / ngày | Kiểm tra code: Copilot / 2026-11-30; kiểm tra thiết bị: chưa thực hiện |

### Kiểm tra tự động và rà soát code (2026-11-30)

- `npm run typecheck` trong `mobile/`: **Pass** (`tsc --noEmit`, exit 0).
- `npm run lint` trong `mobile/`: **Pass** (`expo lint`, exit 0).
- `npm test` trong `mobile/`: **Pass 4/4** — client demo/API, parser response,
  lỗi mạng, abort và mở chi tiết từ ghim demo.
- Rà soát tab bar: có đủ 6 tab; mỗi tab dùng `flex: 1`, không có padding ngang,
  biểu tượng rộng 28 px và nhãn cỡ chữ 9 px. Expo Web viewport 320 px cho tab bar
  rộng 320 px, mỗi tab khoảng 53 px; đây không thay thế kiểm tra trên điện thoại.
- Rà soát màn hình map: có trạng thái loading, lỗi với nút thử lại bị disable
  trong lúc retry; map render sau khi tải thành công. Client demo/API đã được
  kiểm tra riêng, nhưng chưa kiểm thử tương tác UI offline → retry trên thiết bị.
- Các khu và ghim có `accessibilityLabel`; ghim và nút retry khai báo role.
  Chưa kiểm tra cách VoiceOver/TalkBack đọc thực tế.
- **Kết luận:** chưa phát hiện lỗi chặn demo qua typecheck/lint và rà soát code.
  Nghiệm thu giao diện/accessibility trên thiết bị vẫn là **Blocked**, không
  được xem là đã Pass.

### Kiểm tra Expo Web (2026-11-30)

- Chạy demo mode bằng Expo Web trên Chrome headless, viewport 390 × 844:
  **Pass** cho 6 route tab `/`, `/artifacts`, `/scan`, `/favorites`, `/profile`,
  `/map`.
- Bản đồ demo: **Pass** cho 13 khu (4/4/5 theo tầng) và 25 hiện vật duy nhất;
  chuyển đủ Tầng Trệt/Lầu 1/Lầu 2, ghim hiển thị đúng vị trí tuyệt đối.
- Điều hướng bản đồ: **Pass** trên Expo Web khi chạm ghim và khi chạm dòng trong
  danh sách theo khu; cả hai mở đúng `/artifacts/<slug>`.
- Đã sửa lỗi Expo Web mất style ghim/danh sách do `Link asChild` ghi đè style
  của `Pressable`; màn hình bản đồ dùng `router.push` trực tiếp từ `Pressable`.
- TTS, camera, thao tác chạm thật, TalkBack/VoiceOver và màn hình 320 px trên
  thiết bị vẫn **Blocked**; kết quả Chrome headless không thay thế nghiệm thu
  thiết bị.

## Luồng bắt buộc (MVP)

| ID | Steps | Expected result | Status / notes |
| --- | --- | --- | --- |
| MOB-01 | Mở app trong Expo Go, vào tab Hiện vật. | Danh sách hiện vật đã xuất bản hiển thị đúng tiêu đề, tóm tắt và ảnh; trạng thái tải rõ ràng. | |
| MOB-02 | Tìm một hiện vật bằng tên tiếng Việt khi đang chọn ngôn ngữ Nhật/Hàn; sau đó tìm bằng tên tiếng Anh khi đang chọn tiếng Việt. | Kết quả khớp tên Việt hoặc Anh, không phân biệt hoa/thường, khớp một phần và **không phụ thuộc ngôn ngữ nội dung đang chọn**. | |
| MOB-03 | Tìm một cụm từ không tồn tại. | Hiện thông báo không có kết quả dễ hiểu, không màn hình trắng. | |
| MOB-04 | Mở một hiện vật từ danh sách. | Mở đúng trang chi tiết, nội dung theo ngôn ngữ đã chọn. | |
| MOB-05 | Quét mã QR hợp lệ chứa `/artifacts/<slug>`. | Mở đúng trang chi tiết hiện vật tương ứng. | |
| MOB-06 | Quét QR sai định dạng (không phải URL HTTP(S) đến `/artifacts/<slug>`). | Báo QR không hợp lệ và cho phép quét lại. | |
| MOB-07 | Quét URL đúng định dạng nhưng slug không tồn tại. | Hiện thông báo không tìm thấy hiện vật, không crash. | |
| MOB-08 | Từ chối quyền camera, sau đó cấp lại; lặp lại với trường hợp bị từ chối vĩnh viễn. | App giải thích quyền camera và đưa ra nút yêu cầu quyền hoặc mở cài đặt thiết bị phù hợp. | |
| MOB-09 | Tắt mạng, mở danh sách/chi tiết, bật mạng lại rồi bấm Thử lại. | Hiện lỗi mạng dễ hiểu kèm nút Thử lại; thử lại thành công sau khi có mạng. | |
| MOB-10 | Đổi ngôn ngữ trên trang chi tiết, gồm cả ngôn ngữ chưa có bản dịch. | Nội dung đổi đúng; vùng nội dung dùng đúng ngôn ngữ; nếu thiếu bản dịch, hiện hộp thoại **“Chưa có bản dịch”** khi có tiếng Anh. | |
| MOB-11 | Trong hộp thoại thiếu bản dịch, bấm **“Xem tiếng Anh”**. | Tải nội dung tiếng Anh, ghi rõ đang hiển thị tiếng Anh; lựa chọn ngôn ngữ của người dùng **không đổi**; TTS không tự phát. | |
| MOB-12 | Lặp lại MOB-10 và bấm **“Hủy”**. | Hộp thoại đóng, không tự chuyển sang tiếng Anh, không màn hình trắng; có thông báo nội dung chưa khả dụng hoặc danh sách ngôn ngữ hiện có. | |
| MOB-13 | Khởi động lại app sau khi chọn ngôn ngữ. | Ngôn ngữ đã chọn vẫn được ghi nhớ. | |
| MOB-14 | Phát, tạm dừng, tiếp tục và dừng thuyết minh. | Trạng thái nút phản ánh đúng; không có hai luồng đọc chồng nhau. | |
| MOB-15 | Đang phát thuyết minh, đổi ngôn ngữ; sau đó lặp lại và rời màn hình chi tiết. | Âm thanh và hàng đợi dừng ngay; ngôn ngữ mới không tự phát; văn bản vẫn hiển thị. | |
| MOB-16 | Chọn ngôn ngữ không có voice trên thiết bị và bấm nghe. | Hiện chính xác **“Hiện giờ chưa có voice”**, giữ nội dung văn bản và không tự dùng voice ngôn ngữ khác; nút kiểm tra lại hoạt động khi đã cài voice. | |
| MOB-17 | Bật VoiceOver (iOS) hoặc TalkBack (Android), đi qua danh sách và chi tiết. | Tab/nút có nhãn đọc được, tiêu đề có heading hợp lý, ảnh có nhãn thay thế, trạng thái lỗi/TTS được đọc và không lặp liên tục. | |
| MOB-18 | Đổi cỡ chữ Nhỏ/Vừa/Lớn rồi mở lại chi tiết và khởi động lại app. | Tiêu đề, tóm tắt và nội dung đổi theo cỡ chữ; lựa chọn được ghi nhớ; không cắt nội dung. | |
| MOB-19 | Mở hiện vật có ảnh lỗi hoặc thiếu ảnh. | Ảnh thay thế/khung giữ chỗ không làm hỏng trang; nhãn ảnh vẫn phù hợp. | |

## Bổ sung bản đồ (P6)

| ID | Steps | Expected result | Status / notes |
| --- | --- | --- | --- |
| MOB-20 | Mở tab **Bản đồ** (tab thứ 6), đợi dữ liệu tải. | Demo mode hiển thị 13 khu/25 ghim theo dữ liệu dùng chung hiện tại; API thật hiển thị đúng số khu/ghim backend trả về. Tiêu đề/mô tả theo ngôn ngữ đang chọn. | **Pass (Expo Web demo), Blocked (thiết bị/API thật)** — map tải và hiển thị ở viewport 320 px; backend chưa sẵn sàng. API được đối chiếu ngày 2026-11-29 trả 7/8, khác demo/seed hiện tại 13/25; nguyên nhân chênh lệch DB chưa được xác minh. |
| MOB-21 | Chạm một ghim trên sơ đồ. | Mở đúng `/artifacts/<slug>` của hiện vật đó. | **Một phần** — Expo Web pass; code dùng route động `/artifacts/[slug]`; thiết bị vẫn blocked. |
| MOB-22 | Chạm một tên hiện vật trong danh sách nhóm theo khu. | Mở đúng chi tiết; nhóm khu và số thứ tự khớp ghim. | **Một phần** — Expo Web pass; nhóm dùng helper chung `shared/mapGroups.ts`; thiết bị vẫn blocked. |
| MOB-23 | Tắt mạng, mở tab Bản đồ, bật mạng rồi bấm **Thử lại**. | Lỗi mạng dễ hiểu, có nút Thử lại và tải lại thành công. | **Một phần** — client đã kiểm tra lỗi mạng/abort bằng script; UI có nút retry; chưa kiểm thử luồng offline → retry trên thiết bị. |
| MOB-24 | Đặt `EXPO_PUBLIC_DEMO_MODE=true`, khởi động lại app rồi mở bản đồ; sau đó tắt demo mode. | Demo hiển thị dữ liệu từ nguồn dùng chung; tắt demo mode chuyển sang API thật. | **Pass (client/dữ liệu và Expo Web), Blocked (thiết bị)** — Expo Web demo hiển thị 13 khu/25 hiện vật; tắt demo gọi endpoint API; chưa chạy trên điện thoại. |
| MOB-25 | Mở app ở màn hình hẹp (~320 px), sau đó bật TalkBack/VoiceOver và đi qua tab/ghim/khu. | 6 tab không tràn; trình đọc nói tên tab, tên khu và nhãn ghim. | **Pass (Expo Web layout), Blocked (thiết bị/accessibility)** — viewport 320 px cho tab bar rộng đúng 320 px, 6 tab (~53 px/tab); TalkBack/VoiceOver chưa kiểm tra trên Android/iOS. |

Kết quả kiểm chứng không cần thiết bị (2026-11-29): xem
[docs/qa/P6-mobile-map-verification.md](../../docs/qa/P6-mobile-map-verification.md).

## Should — chỉ kiểm tra nếu đã làm

| ID | Steps | Expected result | Status / notes |
| --- | --- | --- | --- |
| MOB-S1 | Thêm một hiện vật vào Yêu thích, mở tab Yêu thích, khởi động lại app rồi xóa. | Yêu thích hiển thị, được ghi nhớ qua lần khởi động lại, mở đúng chi tiết và xóa được. | |

## Ngoài phạm vi MVP — không dùng làm điều kiện nghiệm thu

- Lịch sử xem và giới hạn 20 mục (code hiện có được giữ nguyên, không mở rộng).
- Điều chỉnh tốc độ đọc TTS.
- Deep link mở thẳng app từ QR bên ngoài.

## Ghi chú

- Xoay màn hình, chế độ tối và mạng chậm chỉ cần ghi nhận nếu phát hiện lỗi nghiêm trọng.
- Với TTS, kiểm tra đủ 5 ngôn ngữ `vi/en/zh/ja/ko` trên thiết bị mục tiêu; voice phụ thuộc gói giọng nói đã cài.
- Khi dùng backend thật, gọi `/api/health` trước khi kiểm tra để xác nhận backend và database cùng sẵn sàng.
