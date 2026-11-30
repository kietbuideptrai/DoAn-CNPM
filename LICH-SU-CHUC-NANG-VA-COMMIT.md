# Chức năng và lịch sử commit

Repository: [studyhub-cnpm trên GitHub](https://github.com/kietbuideptrai/studyhub-cnpm)

## Các chức năng chính

- Giới thiệu hiện vật bảo tàng bằng mã QR; luồng chính: quét QR → deep link mở app Expo tại màn hình chi tiết hiện vật; khách chưa cài app mở trang chi tiết trên web.
- Duyệt danh sách và tìm kiếm hiện vật.
- Hiển thị nội dung bằng 5 ngôn ngữ: tiếng Việt, tiếng Anh, tiếng Trung, tiếng Nhật và tiếng Hàn.
- Đọc thuyết minh bằng giọng nói trên app (expo-speech) và trên web (bao gồm trình duyệt điện thoại); web có thêm fallback audio đám mây khi thiết bị thiếu voice.
- Website hiển thị mã QR của hiện vật để khách quét bằng camera điện thoại; app có thêm tab Quét QR dùng camera trong app.
- Có ứng dụng di động Expo (các tab Trang chủ – Hiện vật – Quét QR – Bản đồ – Yêu thích – Cá nhân), website mobile-first, backend API và dữ liệu demo. Chi tiết chạy ứng dụng xem trong [README](./README.md).

> **Cập nhật 2026-11-30 (lịch sử):** nhóm từng tạm bỏ ứng dụng di động riêng
> (React Native/Expo) và chuyển luồng khách tham quan sang website mobile-first.
> Quyết định này đã bị đảo lại ngày 2026-12-01 (xem mục dưới). Các commit cũ
> nhắc tới mobile được giữ nguyên trong bảng lịch sử để truy vết.

## Cập nhật 2026-12-01 — khôi phục ứng dụng di động

- Nhóm **đảo lại quyết định bỏ app ngày 2026-11-30**: thư mục `mobile/` được khôi phục từ backup và trở lại phạm vi đồ án; hai báo cáo QA `docs/qa/P2-03-mobile-device.md` và `docs/qa/P6-mobile-map-verification.md` cũng được khôi phục.
- Luồng khách tham quan chính: **quét QR → deep link mở thẳng app Expo tại màn hình chi tiết hiện vật → nghe TTS**. Web giữ vai trò quản trị và dự phòng cho khách chưa cài app (cùng URL QR, Universal/App Links mở app nếu đã cài, chưa cài thì mở web).
- Màn hình chi tiết `mobile/src/app/artifacts/[slug].tsx` được bổ sung hỗ trợ đọc `?lang=` từ deep link và áp dụng một lần; scheme `artifact-guide` khai báo trong `mobile/app.json` (deep link `artifact-guide://artifacts/<slug>?lang=vi`, dùng cho dev build/APK, không phải Expo Go).
- Bộ mã QR cho app đã được tạo: QR demo Expo Go dạng `exp://192.168.1.61:8081/--/artifacts/<slug>?lang=vi` (cùng Wi-Fi, dev server cổng LAN 8081); QR production dùng URL HTTPS `https://<domain>/artifacts/<slug>?lang=xx`, không dùng localhost/LAN/scheme.

## Commit của Bùi Kiệt

Ngày hiển thị theo lịch sử Git (UTC+7). Bấm vào tên commit để xem chi tiết trên GitHub.

| Ngày | Commit | Nội dung |
|---|---|---|
| 02/11/2026 | [Update MVP requirements and task backlog](https://github.com/kietbuideptrai/studyhub-cnpm/commit/fa035f5a001ca1c699543e7e942e7b643f49a48e) | Cập nhật yêu cầu MVP và backlog cho ứng dụng. |
| 09/11/2026 | [Sync local implementation and tests](https://github.com/kietbuideptrai/studyhub-cnpm/commit/0d38fdd5cbd4532187539c943d49ef0ceaf8b26a) | Đồng bộ phần triển khai và kiểm thử. |
| 16/11/2026 | [Add Supabase configuration and assets](https://github.com/kietbuideptrai/studyhub-cnpm/commit/2b8f2173e7ddba9bbbaef05c9d03d03c541d2176) | Bổ sung cấu hình Supabase và tài nguyên. |
| 17/11/2026 | [feat: Enhance HomeScreen with QR scanning and artifact exploration buttons](https://github.com/kietbuideptrai/studyhub-cnpm/commit/efb8f0ff30ce7594993f13ad737400ca22e33e0a) | Thêm lối vào quét QR và khám phá hiện vật trên màn hình chính mobile. |
| 17/11/2026 | [Add accessibility, performance, and end-to-end testing evidence files](https://github.com/kietbuideptrai/studyhub-cnpm/commit/d365e34afe5a5b5226a4b06a8d8972e25c381bdc) | Bổ sung tài liệu kết quả kiểm thử accessibility, hiệu năng và end-to-end. |
| 17/11/2026 | [docs: add demo guide and oral defense notes](https://github.com/kietbuideptrai/studyhub-cnpm/commit/0fb22d839a280493910b2a237c3fb24be1493fe9) | Bổ sung hướng dẫn demo và ghi chú bảo vệ đồ án. |
| 29/11/2026 | [docs(qa): hoan tat #28-#31 va bang chung P8-02](https://github.com/kietbuideptrai/studyhub-cnpm/commit/316335467c9bedcf8ec5c528e05e73f0c0d73e83) | Đối chiếu tài liệu, bằng chứng quản trị/stats/map và kiểm tra chốt P8-04. |
| 29/11/2026 | [cap nhat hien vat](https://github.com/kietbuideptrai/studyhub-cnpm/commit/d5b058b18196988dac2eea5c4316b8d16befb038) | Cập nhật 25 mục hiện vật/chủ đề, ảnh có nguồn và sơ đồ bảo tàng 3 tầng/13 khu. |
| 29/11/2026 | [feat: them cloud TTS fallback va cap nhat dependencies](https://github.com/kietbuideptrai/studyhub-cnpm/commit/28a75cd29f0437206fccb408c96d3baa8cf6bd18) | Thêm fallback audio đám mây cho web khi thiết bị thiếu voice. |
| 29/11/2026 | [feat: doi cloud TTS sang Google proxy khong can key](https://github.com/kietbuideptrai/studyhub-cnpm/commit/f1d9b19b8c2cfe7441590704f184a70e46ed26ea) | Đổi provider mặc định sang Google proxy, giữ Azure là tùy chọn. |

> Bảng trên liệt kê các commit liên quan trong lịch sử Git của repository; không hàm ý rằng mọi chức năng hiện có đều được thêm trong các commit này.
