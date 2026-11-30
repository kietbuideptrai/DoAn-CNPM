# PRD — Thuyết minh tự động đa ngôn ngữ

**Phiên bản 1.1 — MVP + phạm vi bổ sung 2026-11-27/30.** Hệ thống thuyết minh hiện vật qua QR, 5 ngôn ngữ và TTS, gồm web, mobile, backend và giao diện quản trị (Phụ lục A). MVP không có CMS; dữ liệu quản lý bằng seed/database.

## 1. Tổng quan

- **Mục tiêu:** khách quét QR hoặc mở website, chọn ngôn ngữ, đọc và nghe thuyết minh TTS.
- **Nền tảng:** Web (QR/trình duyệt), Mobile (danh sách, quét QR, bản đồ), Backend (dữ liệu chung), Admin (Phụ lục A).
- **Giá trị:** quét là xem; đa ngôn ngữ; đọc hoặc nghe; dễ tiếp cận.

**Vấn đề:** thiếu hướng dẫn viên, khác biệt ngôn ngữ, khó đọc chữ, cần truy cập nhanh không phải luôn cài app.

## 2. Người dùng

| Vai trò | Nhu cầu chính |
| --- | --- |
| Visitor | Tìm hiện vật, quét QR, đổi ngôn ngữ, đọc/nghe, xem bản đồ |
| Content owner | Quản trị hiện vật/bản dịch/bản đồ/thống kê (Phụ lục A) |

**User stories:** quét QR mở đúng hiện vật; chọn ngôn ngữ phù hợp; phát/tạm dừng/tiếp tục TTS; giao diện dễ tiếp cận; xem bản đồ và mở hiện vật từ ghim; admin đăng nhập và quản trị nội dung.

## 3. Chức năng

### 3.1. Web

| ID | Chức năng | Mức |
| --- | --- | --- |
| WEB-01 | Trang chủ và lối vào danh sách | Must |
| WEB-02 | Danh sách thẻ: ảnh, tên, mô tả ngắn theo ngôn ngữ | Must |
| WEB-03 | Tìm theo tên Việt/Anh, độc lập với ngôn ngữ nội dung | Must |
| WEB-04 | Chi tiết theo slug hoặc QR | Must |
| WEB-05 | Chọn ngôn ngữ, ghi nhớ, hỗ trợ `?lang=` | Must |
| WEB-06 | Phát/tạm dừng/tiếp tục/phát lại TTS; dừng khi đổi ngôn ngữ/rời trang | Must |
| WEB-07 | Trạng thái tải, lỗi mạng, không tồn tại, chưa dịch | Must |
| WEB-08 | Thiếu bản dịch: hỏi trước khi dùng tiếng Anh dự phòng | Must |
| WEB-09 | Mobile-first, cảm ứng, bàn phím, screen reader | Must |
| WEB-10 | Bản đồ bảo tàng, ghim mở hiện vật (bổ sung) | Must |

**Luồng:** QR camera → URL hiện vật → chọn ngôn ngữ → đọc → tùy chọn nghe TTS.
- QR luôn là URL web ổn định, ví dụ `/artifacts/tank-001?lang=ja`; app quét nội bộ và đọc cùng URL.
- Tìm kiếm: tên Việt gốc hoặc title Anh, không phân biệt hoa/thường, khớp một phần, không phụ thuộc ngôn ngữ nội dung.
- Thiếu bản dịch: không tự đổi ngôn ngữ; hộp thoại **“Chưa có bản dịch”** / **“Hiện chưa có nội dung bằng ngôn ngữ bạn chọn. Bạn có muốn xem nội dung bằng tiếng Anh không?”** / **“Xem tiếng Anh”** / **“Hủy”**; nếu không có cả tiếng Anh báo chưa khả dụng.
- TTS: chỉ phát khi bấm; đổi ngôn ngữ/rời trang dừng ngay và xóa hàng đợi; không phát đồng thời. Thiếu voice báo chính xác **“Hiện giờ chưa có voice”**.
- Fallback đám mây (30/11): khi voice thiết bị thiếu/không start, web gọi `GET /api/tts/:slug?lang=`; chỉ từ thao tác người dùng, không tự phát, dừng khi rời trang; cần internet, nội dung chữ luôn hiển thị.

### 3.2. Mobile

| ID | Chức năng | Mức |
| --- | --- | --- |
| APP-01 | Trang chủ và navigation tab | Must |
| APP-02 | Danh sách và tìm kiếm | Must |
| APP-03 | Nút quét QR nổi bật giữa thanh điều hướng | Must |
| APP-04 | Quét QR và mở chi tiết | Must |
| APP-05 | Chọn ngôn ngữ, đọc, phát/dừng TTS | Must |
| APP-06 | Tải, lỗi mạng + thử lại, QR không hợp lệ | Must |
| APP-07 | Ghi nhớ ngôn ngữ trên thiết bị | Must |
| APP-08 | Yêu thích lưu trên thiết bị | Should |
| APP-09 | Điều chỉnh cỡ chữ | Should |
| APP-10 | Kiểm thử VoiceOver/TalkBack | Must |
| APP-11 | Tab bản đồ, ghim mở hiện vật (bổ sung) | Must |

Tabs: Trang chủ – Hiện vật – **Quét QR** – **Bản đồ** – Yêu thích – Cá nhân (ngôn ngữ/cỡ chữ).

### 3.3. Quản trị

MVP gốc quản lý dữ liệu bằng seed/database. Từ 2026-11-27 bổ sung admin (Phụ lục A), không thay đổi luồng visitor.

| ID | Chức năng | Mức |
| --- | --- | --- |
| ADM-01 | Đăng nhập email/mật khẩu, JWT | Must (bổ sung) |
| ADM-02 | Danh sách hiện vật kể cả ẩn | Must (bổ sung) |
| ADM-03 | Thêm/sửa hiện vật và bản dịch 5 ngôn ngữ | Must (bổ sung) |
| ADM-04 | Ẩn/hiện, xóa vĩnh viễn (có xác nhận) | Must (bổ sung) |
| ADM-05 | Gán khu và tọa độ trên bản đồ | Must (bổ sung) |
| ADM-06 | Biểu đồ lượt truy cập web theo ngày | Must (bổ sung) |
| ADM-07 | Tạo/tải QR | Should (UI có) |
| ADM-08 | Upload ảnh qua giao diện | Ngoài phạm vi (dùng URL) |

## 4. Ngôn ngữ và tiếp cận

| Ngôn ngữ | API | TTS |
| --- | --- | --- |
| Tiếng Việt | `vi` | `vi-VN` |
| English | `en` | `en-US` |
| 中文 | `zh` | `zh-CN` |
| 日本語 | `ja` | `ja-JP` |
| 한국어 | `ko` | `ko-KR` |

Nội dung dịch được biên tập/lưu riêng; không dịch máy trực tiếp mỗi lần mở trang.

**Tiếp cận tối thiểu:** nút TTS có nhãn chữ/screen reader; web dùng được bàn phím, focus rõ, không bẫy; zoom 200%; chữ chính ≥16 CSS px; tương phản ≥4.5:1; nút ≥44×44 CSS px; ảnh có alt; thiếu TTS vẫn hiện văn bản; heading/nút/`lang` đúng; hộp thoại fallback screen reader nhận diện; mobile kiểm thử VoiceOver/TalkBack.

## 5. Công nghệ

TypeScript cho web/backend/mobile.

| Thành phần | Công nghệ | Lý do |
| --- | --- | --- |
| Web | React + Vite + TypeScript, Vercel | Giao diện nhanh, mobile-first |
| Backend | Node.js + Express + TypeScript, Render/Railway | REST API đọc dữ liệu |
| Database | PostgreSQL Supabase | Dữ liệu chung web/app |
| Ảnh | URL ảnh; Storage chỉ xem xét sau MVP | Upload ảnh ngoài MVP |
| Mobile | React Native + Expo + TypeScript | Tái dùng React, camera, build dễ |

REST/JSON qua HTTPS. Gói miễn phí có thể tạm dừng; gọi `/api/health` trước demo. Không chọn: microservices, Kubernetes, bản đồ offline, AI dịch thuật, hàng đợi âm thanh.

**TTS:** ưu tiên TTS nền tảng (`window.speechSynthesis`, `expo-speech`); fallback backend `/api/tts/:slug?lang=` khi voice thiếu; cache 1 giờ; hỗ trợ thu sẵn audio cho hiện vật tiêu biểu nếu cần.

## 6. Dữ liệu và API

### 6.1. Database

- `artifacts`: `id`, `slug` (unique), `name` (Việt gốc), `image_url`, `category`, `is_published`, `created_at`, `updated_at`
- `artifact_translations`: `id`, `artifact_id`, `language_code`, `title`, `summary`, `content`, `updated_at`
- `admin_users`: `id`, `email` (unique), `password_hash`, `created_at`

Bổ sung 2026-11-27: `museum_zones`, `page_views`, cột `zone_id`, `map_x`, `map_y` trên `artifacts`; `ON DELETE CASCADE` cho translations.

Quy tắc: `slug` unique; cặp (`artifact_id`, `language_code`) unique; ẩn bằng `is_published=false`; admin có thể xóa vĩnh viễn; `name` dùng tìm kiếm; `languages` có thể thêm sau; lịch sử/yêu thích lưu trên thiết bị.

### 6.2. REST API

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| GET | `/api/artifacts?lang=&q=` | Danh sách theo ngôn ngữ; `q` khớp tên Việt/Anh |
| GET | `/api/artifacts/:slug?lang=` | Chi tiết + danh sách ngôn ngữ có sẵn |
| GET | `/api/languages` | Danh sách ngôn ngữ |
| GET | `/api/health` | Trạng thái backend/database riêng biệt |

API bổ sung 2026-11-27: admin auth/CRUD/analytics, pageview, `/api/museum/map`, `/api/museum/zones` (Phụ lục A).

QR trỏ URL ổn định `/artifacts/:slug`; backend tìm theo slug.

Ví dụ `GET /api/artifacts/tank-001?lang=en` trả `slug`, `image_url`, `translation`, `available_languages`. Thiếu bản dịch trả `translation: null`; nếu có tiếng Anh, UI hỏi trước khi gọi lại `lang=en`. Nếu thiếu cả tiếng Anh báo chưa khả dụng.

## 7. Phi chức năng

| ID | Yêu cầu | Tiêu chí |
| --- | --- | --- |
| NFR-01 | Hiệu năng | Nội dung chính hiển thị trong tối đa 3 giây trên mạng di động đã thống nhất; loại trừ ảnh lớn và lần gọi đầu sau khi backend ngủ |
| NFR-02 | Responsive | Không cuộn ngang ngoài ý muốn, tràn/cắt hoặc điều khiển bị che ở 320, 375, 390, 768, 1440 CSS px |
| NFR-03 | Bảo mật | API đọc công khai chỉ trả hiện vật đã xuất bản; API ghi/admin cần xác thực phù hợp |
| NFR-04 | Nhất quán | Web và app cùng nguồn dữ liệu |
| NFR-05 | Khả năng sử dụng | Luồng QR → chi tiết → đổi ngôn ngữ → TTS hoàn thành bằng cảm ứng, không zoom thủ công/chuột |
| NFR-06 | Độ tin cậy | Hiển thị tải, lỗi mạng, chưa dịch, lỗi TTS; TTS không phát sai nội dung/ngôn ngữ |
| NFR-07 | Chi phí | Ưu tiên gói miễn phí, không API AI trả phí |
| NFR-08 | Kiểm thử | Hướng dẫn cài đặt, kiểm thử luồng chính, dữ liệu mẫu |
| NFR-09 | Dự phòng demo | Bản chạy local hoặc video dự phòng |

## 8. Phạm vi MVP

| Mức | Nội dung |
| --- | --- |
| Must | Web/mobile mobile-first; danh sách, tìm kiếm Việt/Anh, chi tiết; QR mở đúng hiện vật; 5 ngôn ngữ; ghi nhớ ngôn ngữ; fallback tiếng Anh có xác nhận; TTS phát/tạm dừng/tiếp tục/phát lại và dừng đúng lúc; backend/database; dữ liệu mẫu; tiếp cận tối thiểu; triển khai demo |
| Should | Yêu thích trên thiết bị; cỡ chữ bổ sung; build APK nếu cần |
| Bổ sung sau MVP (2026-11-27) | Admin + đăng nhập; CRUD hiện vật/bản dịch; xóa vĩnh viễn; thống kê web; bản đồ web/mobile; gán vị trí |
| Ngoài MVP | Lịch sử xem; tốc độ TTS; upload ảnh; thống kê lượt nghe; offline; tạo QR trong admin; GPS/beacon; tự phát khi đến gần; AI hội thoại; dịch máy; deep link; mở rộng bản đồ quá 3 tầng |

## 9. Tiến độ

### 9.1. Mục tiêu 40% trong 3 ngày

Lát cắt chức năng có thể trình diễn, không phải 40% số dòng code.

| Ngày | Tiến độ | Việc cần đạt |
| --- | --- | --- |
| Ngày 1 | 10–15% | Khởi tạo dự án/UI khung, schema/API contract/Git, web danh sách-chi tiết dữ liệu mẫu, mobile navigation/quét QR, backend trả dữ liệu mẫu |
| Ngày 2 | 25–30% | Web/app gọi API chung, chi tiết theo ngôn ngữ, QR mở đúng trang, TTS ít nhất một ngôn ngữ mỗi nền tảng |
| Ngày 3 | 40% | Demo xuyên suốt, database + dữ liệu mẫu, QR → chi tiết → đổi ngôn ngữ → nghe, tìm kiếm web/mobile, web triển khai thử, app chạy thiết bị thật, chốt kế hoạch 4 tuần |

### 9.2. Lộ trình 5 tuần

| Thời gian | Kết quả |
| --- | --- |
| Tuần 1 | Giao diện chính, database, API cơ bản, QR đầu tiên |
| Tuần 2 | Hoàn thiện web/mobile, đa ngôn ngữ, TTS |
| Tuần 3 | Fallback bản dịch, lỗi, responsive/accessibility, kiểm thử tích hợp |
| Tuần 4 | Hoàn thiện 5 ngôn ngữ, thiết bị thật, hiệu năng, sửa lỗi |
| Tuần 5 | Nghiệm thu, triển khai, tài liệu, báo cáo/demo |

## 10. Phân công

| Thành viên | Vai trò | Công việc chính |
| --- | --- | --- |
| A | Frontend Web | React/Vite/TS; trang chủ, danh sách, tìm kiếm Việt/Anh độc lập ngôn ngữ, chi tiết, fallback, ngôn ngữ, TTS, mobile-first, accessibility, API, test, deploy |
| B | Backend | Express/TS/PostgreSQL; schema, REST đọc, tìm kiếm, seed, health, test, môi trường, deploy |
| C | Mobile | RN/Expo/TS; navigation, danh sách, tìm kiếm, chi tiết, camera QR, TTS, ngôn ngữ trên thiết bị, yêu thích nếu còn thời gian, VoiceOver/TalkBack |
| Cả nhóm | Nội dung/tài liệu | Tối thiểu 3 hiện vật × 5 ngôn ngữ; mở rộng 5–8 nếu đủ thời gian; rà soát thuật ngữ, QR, hướng dẫn kiểm thử/demo |

## 11. Tiêu chí nghiệm thu

### MVP gốc (AC-01–AC-18)

| ID | Tiêu chí đạt |
| --- | --- |
| AC-01 | Danh sách hiện vật đúng dữ liệu backend |
| AC-02 | Tìm kiếm khớp tên Việt/Anh, không phân biệt hoa/thường, độc lập với ngôn ngữ nội dung; có thông báo khi không có kết quả |
| AC-03 | QR hợp lệ mở đúng hiện vật trên web và app |
| AC-04 | QR không hợp lệ/slug không tồn tại báo lỗi dễ hiểu |
| AC-05 | 5 ngôn ngữ đổi đúng tiêu đề/nội dung; khai báo ngôn ngữ vùng nội dung đúng |
| AC-06 | TTS phát/tạm dừng/tiếp tục/phát lại đúng trạng thái; đổi ngôn ngữ/rời trang dừng nội dung cũ; không tự phát/chồng |
| AC-07 | Thiếu voice báo “Hiện giờ chưa có voice”, vẫn đọc văn bản, không tự dùng voice khác |
| AC-08 | Thiếu bản dịch nhưng có tiếng Anh hiện hộp thoại đúng; xác nhận mới chuyển tiếng Anh; hủy không đổi lựa chọn; thiếu cả tiếng Anh báo chưa khả dụng |
| AC-09 | Web không tràn/cắt/cuộn ngang ngoài ý muốn ở 320, 375, 390, 768, 1440 CSS px |
| AC-10 | Web dùng được bàn phím, zoom 200% không mất chức năng; chữ chính ≥16 CSS px, tương phản ≥4.5:1, nút ≥44×44 CSS px |
| AC-11 | Luồng chính có nhãn/heading/alt text và trạng thái phù hợp cho screen reader; mobile kiểm thử VoiceOver/TalkBack |
| AC-12 | Web/app chạy trên thiết bị mục tiêu, không lỗi nghiêm trọng |
| AC-13 | Tối thiểu 3 hiện vật đủ 5 bản dịch; có hướng dẫn chạy/kiểm thử/demo |
| AC-14 | URL `?lang=` mở đúng ngôn ngữ; lựa chọn được ghi nhớ |
| AC-15 | Mất mạng báo lỗi dễ hiểu và cho phép thử lại |
| AC-16 | Ảnh hiện vật đúng, không méo, có alt phù hợp |
| AC-17 | Đo thời gian nội dung chính hiển thị theo thiết bị/trình duyệt/mạng đã ghi nhận; mục tiêu ≤3 giây |
| AC-18 | `/api/health` thể hiện riêng backend/database |

### Bổ sung (AC-19–AC-28, Phụ lục A)

| ID | Tiêu chí đạt |
| --- | --- |
| AC-19 | Đăng nhập admin đúng/sai hoạt động; token hết hạn bị chặn; đăng xuất xóa phiên |
| AC-20 | Admin xem được cả hiện vật ẩn; thêm/sửa hiện vật và 5 bản dịch |
| AC-21 | Xóa hiện vật có xác nhận; hiện vật/bản dịch biến mất khỏi web/app/map |
| AC-22 | Admin gán khu + tọa độ; ghim hiện đúng vị trí |
| AC-23 | Web ghi nhận lượt xem công khai, không ghi `/admin`, không trùng một lần điều hướng |
| AC-24 | Biểu đồ hiển thị 7/30 ngày, có tổng lượt xem, khách duy nhất, top hiện vật |
| AC-25 | Bản đồ web/mobile dùng cùng dữ liệu 3 tầng/13 khu; bấm ghim mở đúng hiện vật |
| AC-26 | Bản đồ responsive 320–1440px, dùng được bằng bàn phím/screen reader |
| AC-27 | Dữ liệu seed 30 ngày hiển thị trước khi có truy cập thật |
| AC-28 | Không lưu IP/cookie cá nhân; API admin yêu cầu JWT |

## 12. Rủi ro và giả định

| Rủi ro | Cách xử lý |
| --- | --- |
| Giọng đọc đa ngôn ngữ thiếu trên thiết bị | Thử sớm trên trình duyệt/điện thoại thật; báo thiếu và vẫn hiện văn bản |
| Chất lượng bản dịch | Cần người rà soát lịch sử, không chỉ dịch máy |
| Khối lượng dịch | Ưu tiên 3 hiện vật đủ 5 ngôn ngữ; mở rộng sau khi luồng xuyên suốt đạt |
| Chi phí/gói miễn phí thay đổi | Kiểm tra điều kiện hiện hành trước triển khai |
| Backend chậm lần đầu do ngủ | Gọi `/api/health` trước demo; có bản chạy local/video dự phòng |
| Thiếu bản dịch/voice | Kiểm thử fallback; đảm bảo văn bản truy cập được; không tự phát/đổi voice |
| Hiệu năng/bố cục mobile | Đo trên thiết bị/mạng đã thống nhất và kiểm thử viewport nghiệm thu |
| Dữ liệu mẫu | Thống nhất sớm; mốc tối thiểu 3 hiện vật đủ 5 ngôn ngữ |
| Hiểu nhầm QR mở web hay app | QR luôn là URL web; app quét riêng |
| Phân phối app | Demo Expo Go khi phát triển; build APK riêng nếu cần |

## 13. Quyết định đã chốt

| # | Quyết định | Lựa chọn | Dự phòng |
| --- | --- | --- | --- |
| 1 | Số ngôn ngữ nghiệm thu | 5: Việt, Anh, Trung, Nhật, Hàn | Chỉ giảm nếu nhóm/giảng viên chấp thuận |
| 2 | Quản lý dữ liệu | MVP dùng seed/database; từ 2026-11-27 bổ sung admin | Seed làm dự phòng khi không có mạng |
| 3 | Cách chạy mobile | Expo Go khi phát triển; cố gắng build APK tuần 5 | Chỉ demo Expo Go nếu không yêu cầu file cài đặt |
| 4 | Luồng QR | QR là URL web; app quét riêng | Deep link sau MVP |
| 5 | Nơi chạy backend | Render/Railway + Supabase | Chạy local khi demo gặp sự cố |

**Bước tiếp theo:** chuyển PRD thành task theo ngày, GitHub Issues và tiêu chí hoàn thành; ưu tiên demo xuyên suốt trong 72 giờ đầu.

---

## Phụ lục A — Phạm vi bổ sung (2026-11-27)

### A.1. Tính năng

| Nhóm | Nội dung |
| --- | --- |
| Quản trị | Đăng nhập email/mật khẩu + JWT; danh sách cả hiện vật ẩn; thêm/sửa/xóa hiện vật và bản dịch 5 ngôn ngữ; ẩn/hiện; xem trước/tải QR |
| Vị trí | Gán khu và tọa độ hiện vật trên sơ đồ; ghim hiện trên web và app |
| Thống kê | Ghi nhận lượt xem web bằng mã khách ẩn danh; biểu đồ 7/30 ngày; tổng lượt xem, khách duy nhất, top hiện vật |
| Bản đồ | Sơ đồ 3 tầng tự vẽ: 13 khu đánh số, 2 cổng, 9 tiện ích; không dùng thư viện bản đồ/GPS; web `/map` và tab Bản đồ app; 25 mục có tọa độ chung API/demo mode |

### A.2. Database bổ sung

- `museum_floors`, `museum_entrances`, `museum_facilities`, `museum_zones`: 3 tầng, 2 cổng, 9 tiện ích, 13 khu; hệ tọa độ `1000 × 600`.
- `page_views`: `visitor_id` (UUID ẩn danh), `path`, `artifact_slug`, `viewed_at`.
- `artifacts`: thêm `zone_id`, `map_x`, `map_y`; 25 mục mẫu có tọa độ.
- `artifact_translations`: khóa ngoại chuyển sang `ON DELETE CASCADE`.
- `admin_users`: seed tài khoản quản trị; mật khẩu băm bcrypt.

### A.3. API bổ sung

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| POST | `/api/admin/auth/login` | Đăng nhập, trả JWT |
| GET/POST | `/api/admin/artifacts` | Danh sách / tạo hiện vật |
| GET/PATCH/DELETE | `/api/admin/artifacts/:id` | Chi tiết / cập nhật / xóa |
| PUT | `/api/admin/artifacts/:id/translations/:language` | Upsert bản dịch |
| GET | `/api/admin/analytics/summary?days=30` | Tổng hợp lượt truy cập |
| POST | `/api/analytics/pageview` | Ghi một lượt xem công khai |
| GET | `/api/museum/map?lang=vi` | Tầng + cổng + tiện ích + khu vực + hiện vật có vị trí |
| GET | `/api/museum/zones` | Danh sách khu vực (kèm `floor_id`) |

### A.4. Trạng thái triển khai (cập nhật 2026-11-30)

Phụ lục A đã từ thiết kế sang triển khai: API admin/analytics/map chạy trên Supabase non-production; web có `/admin`, `/admin/analytics`, `/map`; mobile có tab **Bản đồ** thứ 6. Kết quả đối chiếu AC-19…AC-28 tại thời điểm 29/11 xem [P8-02](./qa/P8-02-supplemental-evidence.md). Cập nhật 30/11: dữ liệu đổi lên 25 mục/125 bản dịch, bản đồ 3 tầng/13 khu và TTS fallback đám mây; đối chiếu hiện tại xem [P8-05](./qa/P8-05-data-docs-sync-2026-11-30.md). Seed 30 ngày là dữ liệu demo, không phải lượt truy cập thật.
