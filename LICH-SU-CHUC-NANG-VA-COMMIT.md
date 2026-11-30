# Chức năng và lịch sử commit

Repository: [studyhub-cnpm trên GitHub](https://github.com/kietbuideptrai/studyhub-cnpm)

## Các chức năng chính

- Giới thiệu hiện vật bảo tàng bằng mã QR; người dùng có thể mở trang chi tiết hiện vật.
- Duyệt danh sách và tìm kiếm hiện vật.
- Hiển thị nội dung bằng 5 ngôn ngữ: tiếng Việt, tiếng Anh, tiếng Trung, tiếng Nhật và tiếng Hàn.
- Đọc thuyết minh bằng giọng nói trên web và ứng dụng mobile; web có thêm fallback audio đám mây khi thiết bị thiếu voice.
- Ứng dụng mobile có luồng quét QR và khám phá hiện vật, kèm tab **Bản đồ**.
- Có website (gồm quản trị, thống kê và `/map`), ứng dụng mobile, backend API và dữ liệu demo 25 mục trên bản đồ 3 tầng. Chi tiết chạy ứng dụng xem trong [README](./README.md).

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
