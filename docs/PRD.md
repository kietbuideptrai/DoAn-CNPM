# PRD — Thuyết minh tự động đa ngôn ngữ

**Phiên bản 1.3 — cập nhật 2026-12-01: QR mở thẳng ứng dụng Expo.** Hệ thống thuyết minh hiện vật qua mã QR, hỗ trợ 5 ngôn ngữ và giọng đọc tổng hợp (TTS), gồm ứng dụng di động (React Native/Expo), website mobile-first và backend. Khách quét QR để mở thẳng trang hiện vật trong app và nghe thuyết minh; khách chưa cài app được chuyển sang website mobile-first. MVP không có CMS; dữ liệu được quản lý qua seed hoặc database. Từ 2026-11-27, nhóm bổ sung giao diện quản trị, thống kê truy cập và bản đồ bảo tàng; xem [Phụ lục A](#phụ-lục-a--phạm-vi-bổ-sung-2026-11-27).

> **Lịch sử thay đổi phạm vi:** ngày 2026-11-30 nhóm từng cân nhắc bỏ ứng dụng di động và dùng web mobile-first làm nền tảng duy nhất. Ngày 2026-12-01 nhóm chốt lại: **khôi phục ứng dụng Expo; QR là deep link mở thẳng app vào đúng trang hiện vật**. Website vẫn giữ cho khách chưa cài app và cho quản trị. Các mã APP-01…APP-11 có hiệu lực trở lại (nội dung cập nhật theo app hiện có).

## 1. Tổng quan sản phẩm

### 1.1. Mục tiêu

Xây dựng hệ thống cho phép du khách quét mã QR bằng điện thoại để mở thẳng ứng dụng (hoặc website nếu chưa cài app), chọn ngôn ngữ, đọc nội dung giới thiệu và nghe thuyết minh bằng giọng nói tổng hợp (Text-to-Speech — TTS).

**Vấn đề cần giải quyết:**

- Du khách không phải lúc nào cũng có hướng dẫn viên riêng.
- Khác biệt ngôn ngữ gây khó khăn khi tìm hiểu lịch sử.
- Người khó đọc chữ có thể nghe thuyết minh thay vì chỉ đọc.
- Du khách cần truy cập nhanh vào đúng hiện vật đang đứng trước mặt.

### 1.2. Giá trị cốt lõi

| # | Giá trị | Mô tả |
| --- | --- | --- |
| 1 | Quét là nghe | Quét QR mở thẳng app vào đúng trang hiện vật, bấm nút là nghe thuyết minh |
| 2 | Đa ngôn ngữ | Nội dung hiển thị theo ngôn ngữ được chọn |
| 3 | Đọc hoặc nghe | Đọc thông tin hoặc phát/dừng thuyết minh |
| 4 | Dễ tiếp cận | Giao diện rõ ràng, chữ dễ đọc, nút âm thanh dễ thao tác; có web dự phòng khi chưa cài app |

### 1.3. Phạm vi nền tảng

| Nền tảng | Vai trò |
| --- | --- |
| Ứng dụng di động (Expo) | Nền tảng chính cho khách tham quan: QR deep link mở thẳng trang hiện vật, nghe TTS, quét QR trong app, bản đồ, yêu thích |
| Website | Dự phòng cho khách chưa cài app (mobile-first, mở từ QR/URL); giao diện quản trị, thống kê, bản đồ cho người phụ trách |
| Backend | Cung cấp dữ liệu hiện vật và bản dịch cho app, website và giao diện quản trị |
| Quản lý dữ liệu | MVP dùng seed hoặc database; từ 2026-11-27 bổ sung giao diện quản trị (Phụ lục A) |

## 2. Người dùng và nhu cầu

| Vai trò | Nhu cầu chính |
| --- | --- |
| Visitor — Khách tham quan | Quét QR mở thẳng app, tìm hiện vật, đổi ngôn ngữ, đọc và nghe thuyết minh, xem bản đồ, lưu yêu thích |
| Người phụ trách nội dung | Cập nhật hiện vật, bản dịch, trạng thái xuất bản và vị trí bản đồ qua giao diện quản trị (bổ sung 2026-11-27) |

**User stories:**

- Là khách tham quan, tôi muốn quét QR để app mở đúng hiện vật mà không phải tìm thủ công.
- Là khách chưa cài app, tôi muốn quét QR vẫn xem được nội dung trên website.
- Là khách nước ngoài, tôi muốn chọn ngôn ngữ mình hiểu để tiếp nhận thông tin.
- Là người muốn nghe thuyết minh, tôi muốn phát, tạm dừng và tiếp tục âm thanh.
- Là người khó đọc chữ, tôi muốn có giọng đọc và giao diện dễ sử dụng.
- Là khách tham quan, tôi muốn xem bản đồ bảo tàng để tìm hiện vật theo khu vực.
- Là khách tham quan, tôi muốn lưu hiện vật yêu thích trên thiết bị để xem lại.
- Là người phụ trách nội dung, tôi muốn đăng nhập, thêm/sửa/xóa hiện vật và xem thống kê truy cập.

## 3. Yêu cầu chức năng

Mỗi chức năng có mã định danh để dễ phân công, theo dõi tiến độ và kiểm thử.

### 3.1. Website

| ID | Chức năng | Mức độ |
| --- | --- | --- |
| WEB-01 | Trang chủ giới thiệu sản phẩm và lối vào danh sách hiện vật | Must |
| WEB-02 | Danh sách hiện vật dạng thẻ có ảnh, tên và mô tả ngắn theo ngôn ngữ đang chọn | Must |
| WEB-03 | Tìm kiếm theo tên tiếng Việt hoặc tiếng Anh, độc lập với ngôn ngữ nội dung đang hiển thị | Must |
| WEB-04 | Mở trang chi tiết hiện vật theo slug hoặc mã QR | Must |
| WEB-05 | Chọn ngôn ngữ nội dung, ghi nhớ lựa chọn và hỗ trợ `?lang=` trên URL | Must |
| WEB-06 | Phát, tạm dừng, tiếp tục và phát lại TTS; dừng khi đổi ngôn ngữ hoặc rời trang | Must |
| WEB-07 | Hiển thị trạng thái tải, lỗi mạng, hiện vật không tồn tại và nội dung/bản dịch chưa khả dụng | Must |
| WEB-08 | Khi thiếu bản dịch, hỏi người dùng trước khi dùng nội dung tiếng Anh dự phòng | Must |
| WEB-09 | Trải nghiệm mobile-first, đọc được và thao tác được bằng cảm ứng, bàn phím và screen reader | Must |
| WEB-10 | Trang bản đồ bảo tàng, xem khu vực và mở hiện vật từ ghim (bổ sung 2026-11-27) | Must (bổ sung) |

**Luồng dự phòng:** Quét QR bằng camera điện thoại → nếu chưa cài app, mở URL hiện vật trên trình duyệt → chọn ngôn ngữ → xem nội dung → (tùy chọn) nghe thuyết minh.

> QR sản xuất chứa URL HTTPS ổn định, ví dụ `https://<domain>/artifacts/tank-001?lang=ja`. Khi thiết bị đã cài app và cấu hình Universal Links/App Links, URL mở thẳng app; nếu chưa cài app, mở website. Website hiển thị mã QR tại trang chi tiết và trong quản trị để khách/người phụ trách quét hoặc tải; website **không có chức năng quét QR bên trong trang** (app có tab quét riêng, APP-07). Trang chi tiết web có nút **“Mở trong app”** (deep link `artifact-guide://artifacts/<slug>?lang=`) cho khách đã cài app; khách chưa cài app cứ đọc/nghe ngay trên web.

**Quy tắc tìm kiếm:** Tìm theo tên tiếng Việt gốc hoặc tên tiếng Anh; không phân biệt chữ hoa/thường; có thể khớp một phần tên. Tìm kiếm không đổi theo ngôn ngữ đang chọn để đọc nội dung. Không bắt buộc tìm tiếng Việt không dấu hoặc theo tên tiếng Trung, Nhật, Hàn; không dịch hay mở rộng từ khóa bằng AI.

**Quy tắc thiếu bản dịch:** Không tự đổi lựa chọn ngôn ngữ. Nếu thiếu bản dịch đã chọn nhưng có tiếng Anh, hiển thị hộp thoại với tiêu đề **“Chưa có bản dịch”**, nội dung **“Hiện chưa có nội dung bằng ngôn ngữ bạn chọn. Bạn có muốn xem nội dung bằng tiếng Anh không?”** và hai lựa chọn **“Xem tiếng Anh”** / **“Hủy”**. Chỉ khi xác nhận mới tải và hiển thị nội dung tiếng Anh; phải ghi rõ nội dung hiện tại là tiếng Anh. Hủy giữ nguyên ngữ cảnh, không tự chuyển ngôn ngữ. Nếu không có cả bản dịch đã chọn lẫn tiếng Anh, hiển thị thông báo nội dung chưa khả dụng, không để trang/màn hình trắng. Không tự phát TTS trong các trường hợp này.

**Quy tắc TTS (chung cho web và app):** Chỉ phát khi người dùng chủ động bấm nút. Khi đổi ngôn ngữ hoặc rời/chuyển trang hiện vật, dừng ngay và xóa phần đọc đang chờ; ngôn ngữ mới không tự phát. Không cho phép nhiều luồng đọc đồng thời. Nếu không có voice phù hợp hoặc phát thất bại do thiếu voice, hiển thị chính xác **“Hiện giờ chưa có voice”**, giữ nội dung văn bản và không giả vờ đang phát hay tự chuyển sang voice/ngôn ngữ khác. Điều chỉnh tốc độ đọc không thuộc MVP.

### 3.2. Ứng dụng di động (Expo)

Ứng dụng React Native/Expo (`mobile/`, expo-router) là nền tảng chính cho khách tham quan. Điều hướng tab: **Trang chủ – Hiện vật – Quét QR – Bản đồ – Yêu thích – Cá nhân**.

| ID | Chức năng | Mức độ |
| --- | --- | --- |
| APP-01 | Tab Trang chủ giới thiệu và lối vào danh sách hiện vật | Must |
| APP-02 | Tab Hiện vật: danh sách có ảnh, tên, mô tả ngắn theo ngôn ngữ đang chọn | Must |
| APP-03 | Tìm kiếm theo tên tiếng Việt hoặc tiếng Anh, độc lập với ngôn ngữ nội dung | Must |
| APP-04 | Trang chi tiết hiện vật mở theo slug, deep link hoặc QR; hỗ trợ `?lang=` | Must |
| APP-05 | Chọn ngôn ngữ, ghi nhớ trên thiết bị (AsyncStorage) | Must |
| APP-06 | TTS (expo-speech): phát, tạm dừng, tiếp tục, phát lại; dừng khi đổi ngôn ngữ/rời màn hình | Must |
| APP-07 | Tab Quét QR trong app (expo-camera): đọc QR/URL hiện vật và mở đúng trang chi tiết; quét liên tiếp nhiều mã | Must |
| APP-08 | Tab Bản đồ bảo tàng dùng dữ liệu chung (API/demo mode); bấm ghim mở hiện vật | Must (bổ sung) |
| APP-09 | Tab Yêu thích: lưu hiện vật trên thiết bị, không cần tài khoản | Should |
| APP-10 | Trạng thái tải, lỗi mạng, không tìm thấy, thiếu bản dịch; fallback tiếng Anh có xác nhận (như WEB-07/08) | Must |
| APP-11 | QR deep link mở thẳng app vào đúng trang hiện vật với đúng ngôn ngữ | Must |

**Luồng chính:** Quét QR tại hiện vật → app mở thẳng trang chi tiết (deep link) → nội dung theo `?lang=` hoặc ngôn ngữ đã ghi nhớ → bấm nút nghe thuyết minh.

**Quy tắc QR / deep link (chốt 2026-12-01):**

| Môi trường | Nội dung QR | Cách mở |
| --- | --- | --- |
| Sản xuất | `https://<domain>/artifacts/<slug>?lang=<language>` | Universal Links/App Links mở app đã cài; chưa cài app thì mở website (fallback) |
| Bản build cài đặt (dev build/APK) | `artifact-guide://artifacts/<slug>?lang=<language>` | Scheme `artifact-guide` (app.json) → expo-router mở trang chi tiết |
| Demo Expo Go | `exp://<IP-LAN>:8081/--/artifacts/<slug>?lang=<language>` | Expo Go cùng Wi-Fi với dev server; mở project và điều hướng thẳng tới trang chi tiết |

- Trang chi tiết đọc tham số `?lang=` từ deep link và áp dụng một lần; các lựa chọn ngôn ngữ sau đó của khách được giữ nguyên.
- Phiên mở từ QR có thời hạn 1 phút tính từ lần quét thành công. Hết hạn, toàn bộ nội dung trong Expo Go bị khóa; khách phải quét lại QR trên trang web bằng camera điện thoại để mở hiện vật lần nữa. Thời điểm hết hạn được giữ trên thiết bị và kiểm tra lại khi app hoạt động trở lại. iOS/Android không cho app tự kết thúc tiến trình Expo Go.
- Không dùng URL localhost, URL LAN hoặc scheme riêng trong QR in tại hiện vật cho khách (chỉ dùng trong demo nội bộ).
- Tab Quét QR trong app chấp nhận QR chứa URL web (`http(s)://…/artifacts/<slug>`), scheme app (`artifact-guide://`), Expo Go (`exp://…/--/artifacts/<slug>`) hoặc slug trần; tham số `?lang=` được áp dụng như deep link. QR sai định dạng/không tồn tại hiển thị thông báo dễ hiểu.
- **Quét liên tiếp:** trang thuyết minh có nút **“Quét mã QR hiện vật khác”** đưa khách về tab Quét QR; camera tự đặt lại khi tab được focus để quét mã tiếp theo, không cần thao tác thủ công.

### 3.3. Quản trị nội dung

Từ 2026-11-27, giao diện quản trị thuộc phạm vi bổ sung (Phụ lục A). MVP gốc vẫn quản lý dữ liệu bằng seed/database; phần bổ sung không làm thay đổi luồng khách tham quan.

| ID | Chức năng | Mức độ |
| --- | --- | --- |
| ADM-01 | Đăng nhập quản trị bằng email/mật khẩu, phiên JWT | Must (bổ sung) |
| ADM-02 | Danh sách hiện vật, gồm cả bản nháp/đang ẩn | Must (bổ sung) |
| ADM-03 | Thêm, sửa hiện vật và bản dịch 5 ngôn ngữ | Must (bổ sung) |
| ADM-04 | Ẩn/hiện và xóa vĩnh viễn hiện vật (có xác nhận) | Must (bổ sung) |
| ADM-05 | Gán khu vực và tọa độ hiện vật trên bản đồ | Must (bổ sung) |
| ADM-06 | Biểu đồ lượt truy cập web theo ngày | Must (bổ sung) |
| ADM-07 | Tạo và tải mã QR cho hiện vật | Should (đã có UI) |
| ADM-08 | Upload ảnh qua giao diện | Ngoài phạm vi (dùng URL ảnh) |

> Mã QR được tạo từ URL hiện vật bằng component `ArtifactQrCode` trên web (dùng cả ở trang chi tiết và quản trị), theo quy tắc QR/deep link ở mục 3.2. Bộ QR demo Expo Go được tạo bằng script ngoài (thư mục `demo-qr-app`).

## 4. Ngôn ngữ và khả năng tiếp cận

### 4.1. Ngôn ngữ hỗ trợ

| Ngôn ngữ | Mã trong API | Mã TTS | Ghi chú |
| --- | --- | --- | --- |
| Tiếng Việt | `vi` | `vi-VN` | Ngôn ngữ nguồn |
| English | `en` | `en-US` | Tiếng Anh |
| 中文 | `zh` | `zh-CN` | Tiếng Trung phổ thông |
| 日本語 | `ja` | `ja-JP` | Tiếng Nhật |
| 한국어 | `ko` | `ko-KR` | Tiếng Hàn |

> **Lưu ý dữ liệu:** Mỗi ngôn ngữ nên có nội dung dịch được biên tập và lưu riêng. Không nên dùng dịch máy trực tiếp mỗi lần khách mở trang, vì phát sinh chi phí, độ trễ và dễ sai thuật ngữ lịch sử.

### 4.2. Yêu cầu tiếp cận tối thiểu

- Nút phát âm thanh có nhãn chữ rõ ràng và nhãn cho trình đọc màn hình, không chỉ dựa vào biểu tượng.
- Toàn bộ thao tác chính trên web dùng được bằng bàn phím; focus nhìn thấy rõ, thứ tự hợp lý, không tạo bẫy bàn phím. Hộp thoại quản lý focus và trả focus về nút đã mở nó khi đóng.
- Hỗ trợ zoom trình duyệt đến 200% mà không mất nội dung hoặc chức năng; không vô hiệu hóa zoom.
- Nội dung chính có cỡ chữ tối thiểu 16 CSS px; tương phản tối thiểu 4.5:1 cho văn bản thông thường; không dựa duy nhất vào màu sắc để biểu thị trạng thái.
- Các nút chính có vùng chạm tối thiểu 44 × 44 CSS px (web) / 44 pt (app) và khoảng cách phù hợp.
- Ảnh hiện vật có văn bản thay thế (alt text / accessibility label).
- Khi TTS không khả dụng, vẫn hiển thị đầy đủ nội dung văn bản.
- Dùng cấu trúc heading, tên nút và thuộc tính ngôn ngữ phù hợp cho screen reader; cập nhật ngôn ngữ của vùng nội dung khi đổi bản dịch. Trạng thái TTS và lỗi quan trọng được thông báo mà không lặp liên tục.
- Hộp thoại fallback có tiêu đề, nội dung và nút được screen reader nhận diện.
- Kiểm thử các luồng chính bằng VoiceOver (iOS) hoặc TalkBack (Android): trên trình duyệt điện thoại với web và trên thiết bị thật với app.

## 5. Đề xuất công nghệ

Dùng **TypeScript** làm ngôn ngữ chính để các thành viên dùng chung kiểu dữ liệu và giảm lỗi tích hợp — phù hợp nhóm nhỏ đã chia Web, Backend, Mobile và quản trị/nội dung.

| Thành phần | Công nghệ | Lý do |
| --- | --- | --- |
| Ứng dụng di động | React Native + Expo + expo-router (TypeScript); expo-camera (quét QR), expo-speech (TTS) | Một codebase cho Android/iOS; expo-router hỗ trợ deep link theo scheme/URL; Expo Go giúp demo nhanh trên điện thoại thật |
| Frontend Web | React + Vite + TypeScript, triển khai trên Vercel | Giao diện dự phòng cho khách chưa cài app và giao diện quản trị; mobile-first |
| Backend API | Node.js + Express + TypeScript, chạy trên Render hoặc Railway (gói miễn phí) | Gọn, cung cấp REST API đọc hiện vật và bản dịch cho cả app lẫn web |
| Database | PostgreSQL trên Supabase | Một database dùng chung cho app, web và giao diện quản trị; nội dung MVP được nạp bằng seed hoặc quản lý trực tiếp |
| Lưu trữ ảnh | URL ảnh hiện có; ảnh người dùng cung cấp lưu trong repo (`web/public` và `mobile/assets`); Supabase Storage chỉ xem xét sau MVP | Upload ảnh qua giao diện không thuộc MVP |

Giao tiếp giữa các thành phần: REST API / JSON qua HTTPS. Kiểu dữ liệu và dữ liệu demo dùng chung trong `shared/`.

**Lưu ý hạ tầng:** gói miễn phí của dịch vụ chạy backend thường tạm dừng khi không có truy cập, nên lần gọi đầu có thể chậm. Trước buổi demo cần gọi thử `/api/health` để làm nóng backend. Cần kiểm tra giới hạn gói miễn phí hiện hành trước khi chọn nơi triển khai.

**Không chọn** (không cần thiết cho phiên bản đồ án): microservices, Kubernetes, bản đồ offline, AI dịch thuật, hàng đợi xử lý âm thanh.

### 5.1. Xử lý âm thanh chi phí thấp

**Phương án chính** — dùng TTS có sẵn của nền tảng:

- App: `expo-speech` (giọng đọc của hệ điều hành)
- Web: `window.speechSynthesis`

**Ưu điểm:** không cần máy chủ tạo âm thanh, không trả phí API theo lượt nghe.

**Hạn chế:** giọng đọc và ngôn ngữ phụ thuộc thiết bị, hệ điều hành và gói giọng nói đã cài. Cần kiểm tra tiếng Trung, Nhật, Hàn trên thiết bị thật trước khi chốt.

**Dự phòng:** fallback đám mây `GET /api/tts/:slug?lang=` khi voice thiết bị thiếu/không start (chỉ từ thao tác người dùng, không tự phát, dừng khi rời trang); nếu chất lượng chưa đạt, nâng cấp sang âm thanh tạo sẵn cho một số hiện vật tiêu biểu (không phải điều kiện để bắt đầu dự án).

**Chi tiết kỹ thuật TTS:**

- Ánh xạ mã ngôn ngữ trong API sang mã TTS theo bảng ở mục 4.1.
- Cắt nội dung dài theo câu và đọc lần lượt, vì một số nền tảng ngắt giữa chừng khi đọc đoạn dài.
- Trên iOS, âm thanh chỉ phát sau khi người dùng bấm nút; không tự phát khi mở trang/màn hình.
- Kiểm tra thiết bị có giọng cho ngôn ngữ đang chọn; nếu thiếu, hiện thông báo và vẫn hiển thị văn bản.
- Khi người dùng đổi ngôn ngữ hoặc rời trang/màn hình, dừng đọc ngay và xóa hàng đợi.

## 6. Thiết kế dữ liệu và API

### 6.1. Database — ba bảng chính

| Bảng | Mục đích | Các trường |
| --- | --- | --- |
| `artifacts` | Hiện vật | `id`, `slug` (duy nhất), `name` (tên tiếng Việt gốc, dùng tìm kiếm), `image_url`, `category`, `is_published`, `created_at`, `updated_at` |
| `artifact_translations` | Nội dung đa ngôn ngữ | `id`, `artifact_id`, `language_code`, `title`, `summary`, `content`, `updated_at` |
| `admin_users` | Tài khoản quản trị cho giai đoạn sau, không bắt buộc dùng trong MVP | `id`, `email` (duy nhất), `password_hash`, `created_at` |

> **Bổ sung 2026-11-27:** thêm bảng `museum_zones` (khu vực bản đồ) và
> `page_views` (lượt truy cập web), cùng các cột `zone_id`, `map_x`, `map_y` trên
> `artifacts`. Chi tiết ở Phụ lục A.

- Mỗi hiện vật có nhiều bản dịch; `artifact_id` liên kết sang bảng hiện vật.
- Ràng buộc: `slug` là duy nhất; cặp (`artifact_id`, `language_code`) là duy nhất.
- Ẩn hiện vật bằng `is_published = false`; từ 2026-11-27 admin có thể xóa vĩnh viễn hiện vật kèm bản dịch (có xác nhận).
- `name` là tên gốc tiếng Việt; dùng làm từ khóa tìm kiếm cùng `title` của bản dịch tiếng Anh. Tên hiển thị lấy từ `title` theo ngôn ngữ yêu cầu.
- Bảng `languages` có thể thêm sau. Lựa chọn ngôn ngữ lưu trên thiết bị (AsyncStorage với app, localStorage với web), không cần thêm bảng.

### 6.2. REST API tối thiểu

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| GET | `/api/artifacts?lang=en&q=từ-khóa` | Danh sách hiện vật có nội dung theo `lang`; `q` khớp tên tiếng Việt hoặc tiếng Anh, không phân biệt hoa/thường, độc lập với `lang` |
| GET | `/api/artifacts/:slug?lang=en` | Chi tiết hiện vật theo ngôn ngữ, kèm danh sách ngôn ngữ có sẵn |
| GET | `/api/languages` | Danh sách ngôn ngữ |
| GET | `/api/health` | Kiểm tra tình trạng backend và database riêng biệt; dùng để xác nhận sẵn sàng trước demo |

> **API bổ sung 2026-11-27:** `/api/admin/auth/login`, CRUD
> `/api/admin/artifacts`, `/api/admin/analytics/summary`,
> `POST /api/analytics/pageview`, `/api/museum/map`, `/api/museum/zones`. Chi tiết
> và ví dụ ở Phụ lục A.

> Mã QR trỏ tới URL/slug ổn định như `/artifacts/tank-001`. Backend tìm hiện vật theo `slug`; không nhúng toàn bộ nội dung vào mã QR. App và web dùng cùng một API.

Các API quản trị và upload ảnh không thuộc MVP gốc. Từ 2026-11-27, API quản trị
và bản đồ thuộc phạm vi bổ sung (Phụ lục A); upload ảnh vẫn ngoài phạm vi.

**Ví dụ phản hồi (chốt API contract từ ngày 1):** `GET /api/artifacts/tank-001?lang=en`

```json
{
  "slug": "tank-001",
  "image_url": "https://.../tank-001.jpg",
  "translation": {
    "language_code": "en",
    "title": "...",
    "summary": "...",
    "content": "..."
  },
  "available_languages": ["vi", "en", "zh"]
}
```

Khi thiếu bản dịch của ngôn ngữ được chọn, API trả `"translation": null` cùng `available_languages`. Nếu có tiếng Anh, giao diện hỏi người dùng trước khi gọi lại API với `lang=en`. Ngôn ngữ người dùng đã chọn/ghi nhớ không đổi; giao diện phải phân biệt rõ ngôn ngữ đang chọn với ngôn ngữ của nội dung fallback. Nếu tiếng Anh cũng thiếu, hiển thị thông báo nội dung chưa khả dụng.

## 7. Yêu cầu phi chức năng

| ID | Yêu cầu | Tiêu chí đề xuất |
| --- | --- | --- |
| NFR-01 | Hiệu năng | Mục tiêu hiển thị nội dung chính trong tối đa 3 giây trên mạng di động kiểm thử đã thống nhất; loại trừ tải ảnh lớn và lần gọi đầu sau khi backend ngủ |
| NFR-02 | Responsive | Web mobile-first; không có cuộn ngang ngoài ý muốn, tràn/cắt nội dung hoặc điều khiển bị che ở viewport 320, 375, 390, 768 và 1440 CSS px; app không tràn/cắt trên màn hình điện thoại mục tiêu |
| NFR-03 | Bảo mật | API đọc công khai chỉ trả hiện vật đã xuất bản; API ghi/quản trị yêu cầu xác thực và bảo vệ phù hợp |
| NFR-04 | Nhất quán | App, web khách tham quan và trang quản trị đọc cùng nguồn dữ liệu |
| NFR-05 | Khả năng sử dụng | Luồng QR → app mở đúng hiện vật → đổi ngôn ngữ → phát TTS hoàn thành bằng cảm ứng thông thường trên điện thoại thật, không cần thao tác phức tạp |
| NFR-06 | Độ tin cậy | Hiển thị trạng thái tải, lỗi mạng, nội dung chưa dịch và lỗi TTS; TTS không tiếp tục phát sai nội dung/ngôn ngữ |
| NFR-07 | Chi phí | Ưu tiên gói miễn phí; không yêu cầu API AI trả phí |
| NFR-08 | Kiểm thử | Có hướng dẫn cài đặt, kiểm thử các luồng chính và dữ liệu mẫu |
| NFR-09 | Dự phòng demo | Có bản chạy local (demo mode) hoặc video quay sẵn khi mạng hoặc dịch vụ miễn phí gặp sự cố |

**Cách đo NFR-01:** trước nghiệm thu, nhóm ghi rõ thiết bị/trình duyệt và cấu hình mạng di động dùng để kiểm thử; đo từ lúc mở URL/deep link hiện vật đến khi nội dung chính hiển thị. Không tuyên bố đạt nếu chưa đo trong điều kiện đã thống nhất.

*Các con số hiệu năng là mục tiêu nghiệm thu cho đồ án, không cam kết mọi mạng và thiết bị đều đạt.*

## 8. Phạm vi MVP

Với 3 người và 5 tuần, cần giới hạn rõ phần bắt buộc.

| Mức | Nội dung |
| --- | --- |
| **Must** — Bắt buộc | Ứng dụng Expo (APP-01…APP-08, APP-10, APP-11): QR deep link mở thẳng app, danh sách, tìm kiếm Việt/Anh, chi tiết, 5 ngôn ngữ, ghi nhớ ngôn ngữ, fallback tiếng Anh có xác nhận, TTS đúng trạng thái, quét QR trong app; website mobile-first dự phòng (WEB-01…WEB-09); backend/database; dữ liệu mẫu; tiếp cận tối thiểu; triển khai demo |
| **Should** — Nên có | Yêu thích trên thiết bị (APP-09); tạo và tải mã QR trong trang quản trị (ADM-07) |
| **Bổ sung sau MVP (2026-11-27)** | Giao diện quản trị + đăng nhập; CRUD hiện vật/bản dịch; xóa vĩnh viễn; thống kê lượt truy cập web; bản đồ bảo tàng trên web và app; gán vị trí hiện vật trên bản đồ |
| **Ngoài MVP** | Lịch sử xem; điều chỉnh tốc độ đọc; upload ảnh qua giao diện quản trị; thống kê lượt nghe; xem offline; GPS/beacon, tự phát âm thanh khi đến gần hiện vật, AI hội thoại, dịch máy trực tiếp; phát hành App Store/Google Play (demo dùng Expo Go/dev build) |

MVP gốc không cần CMS: nội dung được quản lý bằng seed data hoặc thao tác database có kiểm soát. Từ 2026-11-27, nhóm quyết định mở rộng phạm vi sang giao diện quản trị, thống kê truy cập và bản đồ (Phụ lục A). Ngày 2026-11-30 nhóm từng thu hẹp sang web-only; ngày 2026-12-01 chốt lại phạm vi app + web như trên. Các tính năng lịch sử xem, upload ảnh và tốc độ TTS vẫn ngoài phạm vi.

## 9. Tiến độ

### 9.1. Mục tiêu 40% trong 3 ngày

40% trong 3 ngày nên hiểu là **hoàn thành một lát cắt chức năng có thể trình diễn**, không phải 40% số dòng code. Phần khó nhất là tích hợp client với backend, nên cần chứng minh luồng chính chạy sớm.

| Ngày | Tiến độ | Việc cần đạt |
| --- | --- | --- |
| Ngày 1 | 10–15% | Khởi tạo dự án và giao diện khung: thống nhất schema, API contract, cấu trúc Git; client có trang chủ, danh sách, chi tiết bằng dữ liệu mẫu; backend trả được dữ liệu mẫu |
| Ngày 2 | 25–30% | Tích hợp luồng hiện vật: client gọi API backend; chi tiết đọc nội dung theo ngôn ngữ; QR mở đúng trang; TTS chạy ít nhất một ngôn ngữ |
| Ngày 3 | **40%** | Bản demo xuyên suốt: tích hợp database và bộ dữ liệu mẫu hoàn chỉnh; luồng QR → chi tiết → đổi ngôn ngữ → nghe; tìm kiếm chạy; demo trên điện thoại thật; ghi lỗi tồn đọng, chốt kế hoạch 4 tuần tiếp theo |

Trong lát cắt 3 ngày đầu, có thể bắt đầu với ít hiện vật và chưa hoàn tất toàn bộ bản dịch. Tuy nhiên, nghiệm thu MVP cuối cùng yêu cầu đủ 5 ngôn ngữ. Không làm CMS để đạt mốc này; quản lý dữ liệu qua seed/database.

### 9.2. Lộ trình 5 tuần

| Thời gian | Kết quả |
| --- | --- |
| Tuần 1 | Giao diện chính, database, API cơ bản, luồng QR đầu tiên |
| Tuần 2 | Hoàn thiện chức năng app/web, đa ngôn ngữ và TTS |
| Tuần 3 | Fallback bản dịch, xử lý lỗi, responsive/accessibility và kiểm thử tích hợp |
| Tuần 4 | Hoàn thiện 5 ngôn ngữ, kiểm thử điện thoại thật (app + trình duyệt), tối ưu hiệu năng và sửa lỗi |
| Tuần 5 | Kiểm thử nghiệm thu, triển khai, tài liệu, chuẩn bị báo cáo/demo |

## 10. Phân công nhóm

| Thành viên | Vai trò | Công việc chính |
| --- | --- | --- |
| A | Frontend Web (khách tham quan + dự phòng) | React, Vite, TypeScript; trang chủ, danh sách, tìm kiếm Việt/Anh độc lập ngôn ngữ, chi tiết, fallback bản dịch; lựa chọn ngôn ngữ, TTS, mobile-first, responsive/accessibility; tích hợp API, kiểm thử web, triển khai Vercel |
| B | Backend | Express, TypeScript, PostgreSQL; schema hiện có, REST API đọc, tìm kiếm theo tên Việt/Anh, dữ liệu mẫu/seed; health/readiness backend và database; kiểm thử API, cấu hình môi trường, triển khai backend. Không mở rộng CMS trong MVP |
| C | Ứng dụng Expo, web quản trị, bản đồ & QA/nội dung | App Expo (deep link, quét QR, TTS, yêu thích, bản đồ mobile); giao diện quản trị (đăng nhập, CRUD hiện vật/bản dịch), bản đồ web, thống kê truy cập, tạo/tải QR; kiểm thử cảm ứng và screen reader trên thiết bị thật; rà soát nội dung đa ngôn ngữ |
| Cả nhóm | Nội dung và tài liệu | Hoàn thiện tối thiểu 3 hiện vật × 5 ngôn ngữ (15 bản dịch) cho nghiệm thu; mở rộng lên 5–8 hiện vật nếu đủ thời gian; rà soát thuật ngữ lịch sử, chuẩn bị QR, hướng dẫn kiểm thử và demo |

> Thành viên A và C cần thống nhất cấu trúc JSON và cách gọi API với backend **ngay từ ngày đầu**, nếu không các giao diện sẽ phải sửa nhiều khi tích hợp.

> Code hiện có có một số chức năng ngoài phạm vi (ví dụ lịch sử xem/dịch trong app). Phân công này chỉ giới hạn công việc/tiêu chí MVP; không phải yêu cầu xóa các chức năng đó. Ứng dụng di động đã được khôi phục vào repo từ 2026-12-01 (sau khi tạm chuyển ra backup ngày 2026-11-30).

## 11. Tiêu chí nghiệm thu

Mỗi mục phải được kiểm thử trước khi đánh dấu hoàn thành.

| ID | Tiêu chí đạt |
| --- | --- |
| AC-01 | Danh sách hiện vật hiển thị đúng dữ liệu lấy từ backend (app và web) |
| AC-02 | Tìm kiếm khớp tên tiếng Việt hoặc tiếng Anh, không phân biệt hoa/thường và không phụ thuộc ngôn ngữ nội dung đang chọn; không có kết quả thì có thông báo. Không bắt buộc tìm tiếng Việt không dấu |
| AC-03 | Quét mã QR hợp lệ mở đúng hiện vật: mở thẳng app khi đã cài (deep link/Expo Go demo); mở đúng trang web khi chưa cài app |
| AC-04 | QR không hợp lệ hoặc slug không tồn tại hiển thị thông báo dễ hiểu (app và web) |
| AC-05 | Cả 5 ngôn ngữ đổi đúng tiêu đề/nội dung; ngôn ngữ đang dùng được khai báo đúng cho vùng nội dung |
| AC-06 | TTS phát, tạm dừng, tiếp tục và phát lại đúng trạng thái; đổi ngôn ngữ/rời trang dừng nội dung cũ; không phát tự động hoặc tạo luồng đọc chồng |
| AC-07 | Khi thiếu voice, hiển thị đúng “Hiện giờ chưa có voice”, vẫn đọc được văn bản và không tự dùng voice ngôn ngữ khác |
| AC-08 | Khi thiếu bản dịch nhưng có tiếng Anh, hiện đúng hộp thoại; xác nhận mới chuyển sang tiếng Anh, hủy không đổi lựa chọn; nếu thiếu cả tiếng Anh thì báo nội dung chưa khả dụng |
| AC-09 | Web không tràn/cắt nội dung, không có cuộn ngang ngoài ý muốn; popup và điều khiển dùng được ở viewport 320, 375, 390, 768 và 1440 CSS px |
| AC-10 | Web dùng được bằng bàn phím, zoom 200% không mất chức năng; chữ chính tối thiểu 16 CSS px, tương phản văn bản thường đạt 4.5:1, nút chính có vùng chạm 44 × 44 CSS px |
| AC-11 | Các luồng chính có nhãn/heading/alt text và trạng thái phù hợp cho screen reader; kiểm thử bằng VoiceOver hoặc TalkBack (web trên trình duyệt điện thoại, app trên thiết bị thật) |
| AC-12 | App chạy trên thiết bị thật (Expo Go/dev build) và web chạy trên các trình duyệt mục tiêu; các luồng chính không có lỗi nghiêm trọng |
| AC-13 | Có tối thiểu 3 hiện vật với đủ 5 bản dịch mỗi hiện vật; có hướng dẫn chạy, kiểm thử và bản demo |
| AC-14 | URL/deep link có `?lang=` mở đúng ngôn ngữ; lựa chọn ngôn ngữ được ghi nhớ trên thiết bị |
| AC-15 | Khi mất mạng, app và web hiển thị lỗi dễ hiểu và cho phép thử lại |
| AC-16 | Ảnh hiện vật hiển thị đúng, không méo và có văn bản thay thế phù hợp |
| AC-17 | Đo thời gian đến khi nội dung chính hiển thị theo thiết bị/trình duyệt và cấu hình mạng di động đã ghi nhận; mục tiêu không quá 3 giây |
| AC-18 | `/api/health` thể hiện riêng backend và database để có thể xác nhận trạng thái sẵn sàng trước demo |
| AC-29 | Tab Quét QR trong app đọc được QR URL web/scheme/slug và mở đúng trang chi tiết; QR sai báo lỗi dễ hiểu |
| AC-30 | Lưu/bỏ yêu thích hoạt động trên thiết bị và giữ lại sau khi mở lại app |
| AC-31 | Bản đồ app dùng dữ liệu chung (API/demo mode); bấm ghim mở đúng hiện vật |

Các tiêu chí AC-01–AC-18 và AC-29–AC-31 là MVP (gồm app). Tiêu chí cho phần bổ sung (quản trị, thống kê, bản đồ web) nằm ở Phụ lục A. Lịch sử xem, upload ảnh và tốc độ TTS vẫn ngoài phạm vi.

**Bộ kiểm thử tối thiểu:** 3 hiện vật × 5 ngôn ngữ; QR hợp lệ, sai định dạng và slug không tồn tại (cả quét ngoài app lẫn trong app); deep link `?lang=`; tìm kiếm tiếng Việt/Anh khi chọn ngôn ngữ khác; thiếu bản dịch/cả bản dịch tiếng Anh; thiếu voice; đổi ngôn ngữ và rời trang khi đang phát; mất mạng; các viewport web và kiểm thử accessibility ở trên.

## 12. Rủi ro và giả định

| Rủi ro | Cách xử lý |
| --- | --- |
| Giọng đọc đa ngôn ngữ: không phải thiết bị nào cũng đủ giọng | Thử sớm trên điện thoại thật (app và trình duyệt); hiện thông báo và vẫn hiển thị văn bản khi thiếu giọng; fallback TTS đám mây khi cần |
| Chất lượng bản dịch | Cần người rà soát nội dung lịch sử, không chỉ dựa vào dịch máy |
| Khối lượng nội dung dịch | Ưu tiên hoàn thiện 3 hiện vật đủ 5 ngôn ngữ trước; chỉ mở rộng số hiện vật sau khi luồng xuyên suốt đạt |
| Chi phí triển khai: gói miễn phí có thể đổi giới hạn | Kiểm tra điều kiện hiện hành trước khi triển khai |
| Backend chậm ở lần gọi đầu do gói miễn phí tạm dừng | Gọi `/api/health` trước demo; có bản chạy local (demo mode) hoặc video dự phòng |
| Thiếu bản dịch/voice | Kiểm thử các nhánh fallback và bảo đảm văn bản vẫn truy cập được; không tự phát hoặc đổi voice |
| Khách chưa cài app hoặc không muốn cài | QR sản xuất là URL HTTPS: chưa cài app thì mở web mobile-first; hướng dẫn tại chỗ ghi rõ cả hai cách |
| Demo Expo Go phụ thuộc mạng nội bộ | Điện thoại và máy tính cùng Wi-Fi; mở tường lửa cổng 8081; dùng IP LAN, không dùng localhost; chuẩn bị video dự phòng |
| Scheme riêng không chạy trong Expo Go | Phân biệt rõ 3 loại QR (mục 3.2); demo Expo Go dùng `exp://`, bản build dùng `artifact-guide://`, sản xuất dùng HTTPS |
| Hiệu năng và bố cục trên điện thoại | Đo trên thiết bị/mạng đã thống nhất và kiểm thử các viewport nghiệm thu trước khi chốt |
| Dữ liệu hiện vật: số lượng, ảnh, nội dung mẫu | Thống nhất sớm; mốc tối thiểu 3 hiện vật đủ 5 ngôn ngữ |
| Trình duyệt điện thoại khác nhau (iOS Safari/Android Chrome) | Kiểm thử luồng QR, TTS và cảm ứng trên cả hai nền tảng trước nghiệm thu |

## 13. Quyết định đã chốt

Đây là các mặc định để bắt đầu code. Nhóm có thể đổi, nhưng cần cập nhật PRD và xem lại tiến độ.

| # | Quyết định | Lựa chọn | Phương án dự phòng |
| --- | --- | --- | --- |
| 1 | Số ngôn ngữ nghiệm thu | 5 ngôn ngữ: Việt, Anh, Trung, Nhật, Hàn | Chỉ giảm số ngôn ngữ nếu nhóm/giảng viên chấp thuận đổi phạm vi; không tự hạ yêu cầu trong quá trình triển khai |
| 2 | Quản lý dữ liệu | MVP dùng seed data/database; từ 2026-11-27 bổ sung giao diện quản trị | Vẫn giữ seed làm phương án dự phòng khi demo không có mạng |
| 3 | Nền tảng di động (2026-12-01) | Ứng dụng Expo là nền tảng chính; QR deep link mở thẳng app. (2026-11-30 từng chốt web-only, nay đảo lại) | Web mobile-first cho khách chưa cài app; demo dùng Expo Go, không cần phát hành store |
| 4 | Luồng QR (2026-12-01) | QR sản xuất là URL HTTPS công khai (Universal/App Links mở app, fallback web); demo Expo Go dùng `exp://<IP-LAN>:8081/--/artifacts/<slug>?lang=`; bản build dùng scheme `artifact-guide://` | Bản chạy local/video khi demo không có mạng |
| 5 | Nơi chạy backend | Render hoặc Railway (gói miễn phí), database trên Supabase | Chạy local khi demo nếu dịch vụ gặp sự cố |

**Bước tiếp theo:** chuyển PRD thành danh sách task theo ngày, GitHub Issues và tiêu chí hoàn thành cho từng thành viên, ưu tiên bản demo xuyên suốt QR → app → nghe thuyết minh.

---

## Phụ lục A — Phạm vi bổ sung (2026-11-27)

Phần này ghi nhận các tính năng nhóm quyết định bổ sung sau MVP. Luồng khách tham
quan cũ không thay đổi. Thiết kế kỹ thuật, API contract và phân công chi tiết ở
[Kế hoạch bổ sung](./KE-HOACH-ADMIN-MAP-THONG-KE.md).

### A.1. Tính năng

| Nhóm | Nội dung |
| --- | --- |
| Quản trị | Đăng nhập email/mật khẩu + JWT; danh sách gồm cả hiện vật ẩn; thêm/sửa/xóa hiện vật và bản dịch 5 ngôn ngữ; ẩn/hiện; xem trước và tải QR |
| Vị trí | Gán khu vực và tọa độ hiện vật trên sơ đồ bảo tàng; ghim hiện trên web và app |
| Thống kê | Ghi nhận lượt xem web bằng mã khách ẩn danh; biểu đồ 7/30 ngày; tổng lượt xem, khách duy nhất, top hiện vật |
| Bản đồ | Sơ đồ tự vẽ, không dùng thư viện bản đồ/GPS; hiển thị trên web `/map` và tab Bản đồ của app. Phạm vi ban đầu là 1 tầng/7 khu; hiện hành đã mở rộng thành 3 tầng/13 khu/25 vị trí. |

### A.2. Database bổ sung

- `museum_zones`: khu vực bản đồ, tọa độ theo hệ `1000 × 600`.
- `page_views`: `visitor_id` (UUID ẩn danh), `path`, `artifact_slug`, `viewed_at`.
- `artifacts`: thêm `zone_id`, `map_x`, `map_y`.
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
| GET | `/api/museum/map?lang=vi` | Khu vực + hiện vật có vị trí |
| GET | `/api/museum/zones` | Danh sách khu vực |

### A.4. Tiêu chí nghiệm thu bổ sung

| ID | Tiêu chí đạt |
| --- | --- |
| AC-19 | Đăng nhập admin đúng/sai hoạt động; token hết hạn bị chặn; đăng xuất xóa phiên |
| AC-20 | Admin xem được cả hiện vật ẩn; thêm/sửa hiện vật và 5 bản dịch |
| AC-21 | Xóa hiện vật có xác nhận; hiện vật và bản dịch biến mất khỏi web/app/map |
| AC-22 | Admin gán khu + tọa độ; ghim hiện trên bản đồ đúng vị trí |
| AC-23 | Web ghi nhận lượt xem công khai, không ghi `/admin`, không ghi trùng một lần điều hướng |
| AC-24 | Biểu đồ hiển thị 7/30 ngày, có tổng lượt xem, khách duy nhất, top hiện vật |
| AC-25 | Bản đồ web và app dùng dữ liệu chung từ API/demo mode; bấm ghim mở đúng hiện vật |
| AC-26 | Bản đồ responsive 320–1440px, dùng được bằng bàn phím và screen reader |
| AC-27 | Dữ liệu seed 30 ngày hiển thị trước khi có truy cập thật |
| AC-28 | Không lưu IP/cookie cá nhân; API admin yêu cầu JWT |

### A.5. Ngoài phạm vi bổ sung

Upload ảnh qua giao diện, GPS/beacon, nhiều vai trò admin,
phân quyền chi tiết, real-time analytics, xuất Excel/CSV, chỉnh sửa khu vực bản
đồ bằng kéo thả.

### A.6. Trạng thái triển khai (cập nhật 2026-12-01)

Phụ lục A đã từ thiết kế sang triển khai: API admin/analytics/map chạy trên
Supabase non-production; web có `/admin`, `/admin/analytics`, `/map`. Kết quả
đối chiếu AC-19…AC-28, kể cả phần chưa chạy được trên thiết bị thật/screen
reader thật, xem [bằng chứng P8-02](./qa/P8-02-supplemental-evidence.md). Việc
seed 30 ngày là dữ liệu demo; không phải lượt truy cập thật.

**Cập nhật 2026-12-01:** ứng dụng di động (React Native/Expo) được khôi phục vào
repo (sau khi tạm chuyển ra backup ngày 2026-11-30). QR mở thẳng app bằng deep
link; web giữ vai trò dự phòng cho khách chưa cài app và quản trị. Bản đồ hoạt
động trên cả web lẫn app, dùng chung `shared/demoMuseumMap.ts` ở demo mode.