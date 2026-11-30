# Bộ vấn đáp chuyên sâu — đồ án Công nghệ phần mềm

> **Cập nhật 2026-12-01:** nhóm **đảo lại quyết định bỏ app ngày 2026-11-30**; ứng dụng di động (React Native/Expo) được khôi phục từ backup và trở lại phạm vi. Luồng khách tham quan chính: **quét QR → deep link mở thẳng app Expo tại màn hình chi tiết hiện vật → nghe thuyết minh (TTS)**. Web vẫn giữ vai trò **quản trị + phương án dự phòng** cho khách chưa cài app. Mã QR production chứa URL HTTPS công khai (`https://<domain>/artifacts/<slug>?lang=xx`) với Universal/App Links: máy đã cài app sẽ mở app, chưa cài thì mở web mobile-first. App dùng scheme `artifact-guide` (`mobile/app.json`), deep link `artifact-guide://artifacts/<slug>?lang=vi` trỏ tới `mobile/src/app/artifacts/[slug].tsx` (hoạt động trên dev build/APK, không phải Expo Go). Theo PRD 1.2.
>
> Ghi chú lịch sử: ngày 2026-11-30 phạm vi từng tạm chuyển sang web-only và `mobile/` chuyển ra backup; quyết định này đã bị đảo lại ngày 2026-12-01.

## 1. Thông tin cần điền trước khi báo cáo

- **Tên đề tài:** Hệ thống thuyết minh hiện vật đa ngôn ngữ qua mã QR.
- **Tên sinh viên / nhóm:** …
- **Vai trò từng thành viên:** … (A — Web khách tham quan / B — Backend / C — Web quản trị, bản đồ & QA/nội dung). Lưu ý: ứng dụng di động đã trở lại phạm vi từ 2026-12-01; cần phân công lại người phụ trách mobile theo thực tế nhóm.
- **Giảng viên hướng dẫn:** …
- **Bản demo sẽ trình bày:** App Expo (luồng chính QR → deep link → chi tiết → TTS) và web (khách tham quan dự phòng, quản trị, bản đồ); chế độ dữ liệu demo cục bộ hay backend.
- **Thiết bị/trình duyệt điện thoại và ngày kiểm thử app/web mobile-first:** … (nếu chưa kiểm thử, nói rõ là chưa).

> Các tài liệu trong repository chưa ghi tên thành viên, phân công thật, lịch sử các mốc phát triển hay giảng viên. Hãy điền các mục trên theo thực tế, đừng tự suy đoán.

## 2. Bài nói mở đầu (có thể dùng trực tiếp)

“Đồ án của nhóm em là **Hệ thống thuyết minh hiện vật đa ngôn ngữ qua mã QR**. Hệ thống hướng đến khách tham quan bảo tàng: khách quét mã QR trên hiện vật để mở nội dung tương ứng, chọn một trong năm ngôn ngữ Việt, Anh, Trung, Nhật, Hàn, sau đó đọc hoặc nghe thuyết minh bằng chức năng chuyển văn bản thành giọng nói. Đồ án gồm ứng dụng di động Expo (React Native), website mobile-first và backend. Luồng chính là quét QR mở thẳng app tại màn hình chi tiết hiện vật để nghe thuyết minh; khách chưa cài app vẫn dùng được toàn bộ nội dung trên website. Trong phần trình bày, em sẽ giới thiệu bài toán và yêu cầu, thiết kế hệ thống, cách triển khai, kết quả kiểm thử và các giới hạn còn lại.”

## 3. Giới thiệu ngắn trước khi vào vấn đáp

Nếu giảng viên yêu cầu tự giới thiệu đồ án, dùng phần 2 trong khoảng một phút, sau đó chuyển ngay sang kiến trúc, luồng xử lý và phần nhóm đã làm. Phần dưới đây vẫn có thể dùng như sơ đồ tư duy khi trả lời.

## 4. Bản đồ kiến thức cần nắm

### Đề tài và thành viên

- Tên đề tài, thành viên, vai trò từng người.
- Một câu giới thiệu sản phẩm và người dùng chính: khách tham quan bảo tàng.

### Bài toán và mục tiêu

- Khách tham quan có thể không có hướng dẫn viên riêng; khách quốc tế gặp rào cản ngôn ngữ; một số người thuận tiện nghe hơn đọc.
- Mục tiêu: truy cập nhanh bằng QR, cung cấp nội dung đa ngôn ngữ, hỗ trợ đọc/nghe, dễ dùng trên điện thoại.
- Luồng cốt lõi: **QR → deep link mở app tại trang hiện vật → chọn ngôn ngữ → đọc/nghe**; khách chưa cài app dùng web mobile-first với cùng URL.

### Đối tượng, phạm vi và yêu cầu

- Tác nhân MVP là **Visitor / khách tham quan**.
- Chức năng chính: danh sách và tìm kiếm, trang chi tiết theo slug, chọn/lưu ngôn ngữ, TTS, xử lý trạng thái tải/lỗi/không tìm thấy, fallback tiếng Anh có xác nhận khi thiếu bản dịch.
- Tìm kiếm theo tên tiếng Việt gốc hoặc tiêu đề tiếng Anh, không phân biệt hoa thường và không phụ thuộc ngôn ngữ đang xem.
- NFR: giao diện mobile-first, thao tác bàn phím/screen reader, phản hồi lỗi rõ ràng.
- CMS, upload ảnh qua giao diện và chức năng quản trị nội dung không thuộc phạm vi nghiệm thu MVP theo PRD 1.1. Code quản trị còn trong repository nhưng không nên trình bày là chức năng MVP đã hoàn thiện.
- Phần bổ sung 2026-11-27 (quản trị, thống kê, bản đồ) nằm ở Phụ lục A của PRD. Tính đến 30/11/2026 đã có API và UI web; ứng dụng di động từng tạm bỏ ngày 2026-11-30 nhưng đã **khôi phục từ 2026-12-01** và nằm trong luồng khách tham quan chính. Khi trình bày cần tách bạch **luồng đã kiểm chứng** với **phần chưa có thiết bị thật/screen reader thật**.

### Use case và luồng chính

Trình bày sơ đồ Use Case (nếu có trong slide tự chuẩn bị) với tác nhân Khách tham quan và các ca sử dụng: xem/tìm hiện vật, quét QR bằng camera điện thoại hoặc tab Quét QR trong app, chọn ngôn ngữ, đọc nội dung, nghe/dừng TTS, xem bản đồ bảo tàng.

Giải thích luồng vào trang hiện vật:

1. **QR → app qua deep link (luồng chính, quyết định 2026-12-01):** mã QR production chứa URL HTTPS công khai dạng `https://<domain>/artifacts/<slug>?lang=xx` kèm Universal/App Links; điện thoại đã cài app sẽ mở thẳng màn hình chi tiết hiện vật trong app Expo (`mobile/src/app/artifacts/[slug].tsx`), màn hình đọc `?lang=` từ deep link và áp dụng một lần. App cũng có scheme riêng `artifact-guide://artifacts/<slug>?lang=vi` (khai báo trong `mobile/app.json`, hoạt động trên dev build/APK, không dùng trong Expo Go). Khi demo bằng Expo Go, QR dùng dạng `exp://192.168.1.61:8081/--/artifacts/<slug>?lang=vi` (cùng Wi-Fi, dev server cổng LAN 8081). Không dùng localhost/LAN/scheme trong QR production.
2. **QR → web (dự phòng):** khách chưa cài app quét cùng mã QR, trình duyệt mở trang hiện vật trên website mobile-first. Mã QR được tạo và hiển thị ngay trên website (trang chi tiết và giao diện quản trị). App ngoài tab Quét QR còn có các tab Trang chủ – Hiện vật – Bản đồ – Yêu thích – Cá nhân.

### Kiến trúc hệ thống

Mô tả sơ đồ ba tầng:

```text
App khách tham quan (React Native + Expo) ─┐
Web khách tham quan (React + Vite) ────────┼── REST/JSON API (Express + TypeScript) ── PostgreSQL/Supabase
Web quản trị /admin (React + Vite) ────────┘
```

- App, web khách tham quan và web quản trị dùng chung hợp đồng dữ liệu TypeScript trong `shared/types.ts`; dữ liệu demo dùng chung `shared/demoArtifacts.ts` (25 hiện vật) và `shared/demoMuseumMap.ts`.
- API cung cấp danh sách, chi tiết hiện vật, danh sách ngôn ngữ và health check.
- Database có các bảng chính `artifacts`, `artifact_translations`; schema cũng có `admin_users`.
- Với demo cục bộ (`EXPO_PUBLIC_DEMO_MODE=true` / `VITE_DEMO_MODE=true`), app và web dùng dữ liệu mẫu nhúng trong `shared/`; vì vậy cần phân biệt rõ đang demo local hay đang gọi API/database.

### Công nghệ và lý do chọn

| Phần | Công nghệ | Cách giải thích |
| --- | --- | --- |
| App di động | React Native, Expo ~58, expo-router, expo-camera, expo-speech | Luồng khách tham quan chính: deep link mở màn hình chi tiết, tab Quét QR dùng camera, TTS qua expo-speech; điều hướng file-based trong `mobile/src/app/`. |
| Web | React, Vite, TypeScript | Xây giao diện theo component, phát triển và build gọn; mobile-first làm phương án dự phòng cho khách chưa cài app, kiêm giao diện quản trị. |
| Backend | Node.js, Express, TypeScript | Cung cấp REST API cho app, web khách tham quan và web quản trị. |
| Cơ sở dữ liệu | PostgreSQL/Supabase | Lưu hiện vật và các bản dịch theo ngôn ngữ. |
| TTS | Web: Web Speech API (`window.speechSynthesis`); app: `expo-speech`; fallback cloud qua backend | Ưu tiên giọng đọc có sẵn trên trình duyệt/thiết bị; khi không có voice, web gọi `GET /api/tts/:slug?lang=` để lấy audio đám mây (mặc định Google Translate TTS proxy, không cần key/thẻ). |

Nêu đây là lựa chọn phù hợp phạm vi đồ án; không cần microservices, Kubernetes hay dịch thuật AI cho MVP.

### Thiết kế dữ liệu và API

- `artifacts`: slug duy nhất, tên gốc, ảnh, danh mục, trạng thái xuất bản.
- `artifact_translations`: khóa ngoại tới hiện vật, mã ngôn ngữ giới hạn `vi/en/zh/ja/ko`, tiêu đề, tóm tắt, nội dung; mỗi hiện vật chỉ có một bản dịch cho mỗi ngôn ngữ.
- `GET /api/languages`: trả các ngôn ngữ hỗ trợ.
- `GET /api/artifacts?lang=vi&q=...`: danh sách theo ngôn ngữ, tùy chọn tìm kiếm; chỉ hiện vật đã xuất bản.
- `GET /api/artifacts/:slug?lang=vi`: chi tiết, bản dịch yêu cầu (có thể rỗng), và các ngôn ngữ sẵn có.
- `GET /api/health`: kiểm tra trạng thái backend và database riêng; trả 200 khi cả hai sẵn sàng, 503 khi database không truy cập được, không trả thông tin kết nối.
- Có thể mở `docs/api-samples.json` để minh họa cấu trúc response.

### Các quyết định xử lý tình huống

- Thiếu bản dịch đã chọn nhưng có tiếng Anh: hỏi khách trước khi tải tiếng Anh; ghi rõ nội dung đang hiển thị là tiếng Anh; không đổi lựa chọn ngôn ngữ đã lưu.
- Thiếu cả bản dịch và tiếng Anh: báo nội dung chưa khả dụng, không để màn hình trắng.
- TTS chỉ chạy khi người dùng bấm; dừng khi đổi ngôn ngữ hoặc rời trang; không để nhiều lượt đọc chồng nhau.
- Nếu thiết bị không có voice tương ứng: giữ nội dung văn bản và báo **“Hiện giờ chưa có voice”**, không tự đổi sang giọng/ngôn ngữ khác.
- Lỗi mạng có trạng thái dễ hiểu và nút thử lại; slug không tồn tại có trạng thái 404 thân thiện.

### Quy trình phát triển và phối hợp

Tài liệu backlog ghi nhận nhóm chia phần theo Web khách tham quan, Web quản trị, Backend và Nội dung/QA. Trình bày đúng quy trình nhóm thực sự đã làm; repository không mô tả đủ lịch sử sprint hay lịch họp để khẳng định một mô hình Agile/Scrum cụ thể.

- Nêu cách phân chia đầu việc, cách tích hợp và công cụ nhóm thực sự dùng (Git, issue board, chat, review…).
- Dùng `docs/TASKS.md` để chỉ ra cách theo dõi yêu cầu theo mã, ưu tiên, tiêu chí hoàn thành và trạng thái.
- Nhấn mạnh task chỉ coi là xong khi có tiêu chí/kết quả kiểm thử tương ứng; phần bị chặn vẫn ghi rõ.
- Điền ví dụ khó khăn thật của nhóm và cách xử lý: …

### Demo sản phẩm

Chọn một luồng ngắn, có chuẩn bị trước:

1. Mở danh sách hiện vật và tìm một hiện vật (trên app hoặc web).
2. Quét QR để mở chi tiết bằng deep link vào app (luồng chính); nếu chưa cài app, cùng mã QR mở trang chi tiết trên web.
3. Đổi sang tiếng Anh hoặc một ngôn ngữ khác, chỉ ra nội dung và URL/nhãn ngôn ngữ cập nhật.
4. Bấm nghe, tạm dừng/tiếp tục, rồi đổi ngôn ngữ để minh họa TTS dừng.
5. Nếu có dữ liệu thiếu bản dịch trong môi trường demo, minh họa hộp thoại fallback; nếu không có, trình bày bằng ảnh/chạy kịch bản đã chuẩn bị và nói rõ đây là nhánh mô phỏng.

**Chuẩn bị:** mở sẵn app (dev build/APK hoặc Expo Go cùng Wi-Fi) và trang web, kiểm tra mạng và backend, làm nóng API bằng `/api/health`, chuẩn bị QR và dữ liệu. Có phương án video/ảnh chụp hoặc demo local nếu dịch vụ triển khai không sẵn sàng. Không đọc hoặc chiếu secret trong `.env`.

#### Kịch bản demo mở rộng (khoảng 6 phút; phần web/API đã có bằng chứng)

Dùng cho phần bổ sung Phụ lục A. Bằng chứng web/API được ghi tại
[qa/P8-02-supplemental-evidence.md](qa/P8-02-supplemental-evidence.md).
Trước buổi demo, gọi `/api/health`; chỉ tiếp tục thao tác dữ liệu nếu HTTP 200 và
cả `backend`, `database` đều `ok`. Nếu health lỗi, dừng luồng backend thật và
nêu rõ giới hạn; không chạy setup/seed/reset tại chỗ hoặc khẳng định demo live
đang hoạt động. Chỉ dùng project non-production đã được xác nhận, một hiện vật
hư cấu có slug duy nhất, rồi xóa đúng hiện vật đó ở cuối. Không chiếu secret.

| Thời điểm | Thao tác | Điểm cần nói |
| --- | --- | --- |
| 0:00–0:30 | Mở `/api/health`, đăng nhập tại `/admin/login`, vào danh sách admin | Nêu backend/database đang ở non-production; JWT bảo vệ API quản trị |
| 0:30–2:00 | Tạo hiện vật thử nghiệm với slug duy nhất, nội dung hư cấu, chọn khu và bấm đặt ghim; lưu rồi mở lại | Khu và tọa độ được lưu; ghi nhớ slug và tên để xóa cuối buổi |
| 2:00–2:45 | Mở trang công khai của hiện vật thử nghiệm, đổi ngôn ngữ, bấm nghe và tải QR | Luồng khách tham quan vẫn hoạt động với dữ liệu vừa tạo |
| 2:45–3:45 | Mở `/admin/analytics`, đổi 7/30 ngày, chỉ tổng lượt xem và top hiện vật | **30 ngày đầu là dữ liệu seed**, không phải truy cập thật |
| 3:45–4:45 | Mở `/map`, tìm và bấm ghim thử nghiệm | Ghim khớp khu/tọa độ đã nhập trong form admin |
| 4:45–5:45 | Nếu có điện thoại đã chuẩn bị, mở trang chi tiết, bấm **Hiện QR để quét**, rồi dùng camera điện thoại quét mã: máy đã cài app sẽ mở thẳng màn hình chi tiết trong app (deep link, `?lang=` được áp dụng), máy chưa cài app mở lại đúng hiện vật trên web | Kiểm tra luồng QR thực tế: QR → app là luồng chính, web là dự phòng; nếu không có thiết bị thì bỏ qua và nói rõ chưa kiểm thử trên thiết bị thật. Không dùng ảnh/code thay cho kiểm thử thật. |
| 5:45–6:30 | Trở lại admin, xóa đúng hiện vật thử nghiệm và xác nhận; kiểm tra ghim biến mất | Hard delete có xác nhận, bản dịch cascade; không xóa dữ liệu mẫu |

Luồng cơ bản 5 bước (QR → chi tiết → ngôn ngữ → TTS → fallback) vẫn giữ nguyên
và không bị phần bổ sung làm thay đổi.

### Kiểm thử và kết quả

Nêu kết quả đúng theo báo cáo QA và lần xác minh cập nhật 30/11/2026:

- **Web unit/component:** 98/98 test đạt trong lần chạy 30/11; production build thành công.
- **Backend:** 74/74 test đạt trong lần chạy 30/11; build thành công.
- **Web mobile-first:** giao diện web được thiết kế cho màn hình điện thoại, làm phương án dự phòng khi khách chưa cài app. Chưa kiểm thử trên điện thoại thật trong môi trường hiện tại.
- **App Expo:** đã khôi phục từ 2026-12-01; luồng QR → deep link → chi tiết → TTS và các tab (gồm Quét QR, Bản đồ) chưa được kiểm thử trên thiết bị thật trong môi trường hiện tại.
- **Web responsive:** 20/20 case cũ ở 320/375/390/768/1440 px; riêng bản đồ bổ sung được chụp lại ở 5 viewport và không còn tràn ngang sau khi sửa header ở 681–900 px.
- **Web accessibility:** axe không phát hiện vi phạm trên 10 tổ hợp trang/viewport; bàn phím, dialog, mô phỏng zoom 200% và tap target chính đạt. Bổ sung: nhãn DOM và thứ tự focus của map/chart được ghi trong bằng chứng P8-02; screen reader thật vẫn chưa kiểm tra.
- **Web E2E:** 16/16 case cũ với dữ liệu demo; phần bổ sung có thêm kịch bản admin → ghim → analytics → map → xóa chạy bằng API/UI headless.
- **Hiệu năng mô phỏng:** p95 468 ms tới khi nội dung hiện trong mô phỏng 4G + CPU 4×; web/API chạy local, chưa phải phép đo trên thiết bị/mạng thật.
- **Thiết bị thật:** chưa kiểm thử do môi trường không có điện thoại; deep link mở app, camera hệ thống và camera trong app khi quét QR, quyền truy cập, TTS (expo-speech/trình duyệt) và VoiceOver/TalkBack còn cần xác minh trên thiết bị thật.

> Bộ test E2E gốc chạy với `VITE_DEMO_MODE=false` và gọi API/database non-production, nhưng dữ liệu lúc đó là 8 hiện vật `demo-*` hư cấu. Từ 30/11 bộ dữ liệu là 25 mục tham khảo bộ sưu tập bảo tàng; cần chạy lại E2E trên bộ mới. Không dùng kết quả cũ để nói rằng nội dung bảo tàng đã được nghiệm thu. Xem [P8-05](qa/P8-05-data-docs-sync-2026-11-30.md).

> **Cập nhật kiểm thử 30/11/2026:** web 98/98 test và backend 74/74 test đều đạt; hai production build cũng đạt trong lần xác minh này. Đây là số liệu của workspace hiện tại, khác với báo cáo lịch sử P8-04 ngày 29/11 (web 92, backend 45). Không xác minh kết nối database trong lần chạy này; thiết bị thật và screen reader thật vẫn cần kiểm tra riêng.

### Dữ liệu, giới hạn và hướng phát triển

- Bộ seed gồm 25 mục demo xuất từ database Supabase, có bản nháp 5 ngôn ngữ; bản dịch chưa được chuyên gia duyệt.
- Ảnh hiện tại là ảnh giữ chỗ; quyền sử dụng ảnh hiện vật chưa được xác nhận.
- Nguồn chuẩn theo thiết kế là Supabase PostgreSQL non-production, nối qua pooler/TLS bằng `DATABASE_URL`; Podman chỉ là fallback. Hiện tại (2026-12-01) Supabase không truy cập được, nên app và web chạy demo mode (`EXPO_PUBLIC_DEMO_MODE=true` / `VITE_DEMO_MODE=true`) với `shared/demoArtifacts.ts` (25 hiện vật) và `shared/demoMuseumMap.ts`. Chưa triển khai bản production riêng.
- Ở phần bổ sung, **30 ngày đầu tiên trên biểu đồ là dữ liệu seed** do `npm run seed:analytics` tạo ra, không phải lượt truy cập thật; kể từ lúc bật ghi nhận thì số liệu mới là thật. Khi demo phải nói rõ ranh giới này.
- Phần bổ sung (admin, analytics, map web) đã có API/UI và bằng chứng chạy thật trên môi trường non-production; chỉ phần thiết bị thật/screen reader thật cần kiểm thử thêm. Xem [P8-02](qa/P8-02-supplemental-evidence.md).
- Hướng phát triển: kiểm duyệt nội dung/bản dịch và bản quyền ảnh; kiểm thử luồng QR → deep link → app và TTS trên thiết bị Android/iOS thật; kiểm thử web dự phòng trên trình duyệt điện thoại thật (gồm quét QR bằng camera hệ thống); kiểm tra screen reader thật; đo hiệu năng trên mạng/thiết bị thật; triển khai bản demo ổn định với Universal/App Links; cân nhắc CMS sau MVP.
- Kết luận: sản phẩm đã hiện thực hóa luồng cốt lõi trên app, web và backend; nêu rõ phạm vi đã xác minh và công việc còn lại.

## 5. Câu hỏi nền tảng và câu trả lời gợi ý

### Vì sao nhóm chọn đề tài này?

“Nhóm chọn bài toán hỗ trợ khách tham quan tiếp cận thông tin hiện vật nhanh hơn, đặc biệt khi không có hướng dẫn viên hoặc có khác biệt ngôn ngữ. QR giúp mở đúng nội dung, còn đa ngôn ngữ và TTS hỗ trợ các nhu cầu tiếp nhận thông tin khác nhau.”

### Vì sao nhóm làm cả ứng dụng di động lẫn website?

“Ngày 2026-11-30 nhóm từng tạm bỏ app để giảm khối lượng, nhưng đến 2026-12-01 nhóm đảo lại quyết định: ứng dụng Expo được khôi phục vì luồng QR → deep link mở thẳng màn hình hiện vật cho trải nghiệm nhanh, có tab Quét QR, Bản đồ, Yêu thích và TTS native (expo-speech). Website mobile-first vẫn giữ hai vai trò: giao diện quản trị và phương án dự phòng cho khách chưa cài app — cùng một URL QR nên không bắt buộc cài đặt. Nhờ dùng chung `shared/` và backend, chi phí duy trì hai giao diện được kiểm soát.”

### QR mở app bằng deep link thế nào? Khách không cài app thì sao?

“QR production chứa URL HTTPS `https://<domain>/artifacts/<slug>?lang=xx` kèm Universal/App Links: máy đã cài app mở thẳng màn hình chi tiết trong app, máy chưa cài mở trang tương ứng trên web. App còn có scheme riêng `artifact-guide://artifacts/<slug>?lang=vi` (khai báo trong `mobile/app.json`, dùng với dev build/APK, không hoạt động trong Expo Go). Khi demo bằng Expo Go, QR dùng `exp://192.168.1.61:8081/--/artifacts/<slug>?lang=vi` trên cùng Wi-Fi. Màn hình chi tiết đọc `?lang=` từ deep link và áp dụng một lần. Không dùng localhost/LAN/scheme trong QR production.”

### Vì sao dùng năm ngôn ngữ, và bản dịch được tạo thế nào?

“Hệ thống hỗ trợ `vi`, `en`, `zh`, `ja`, `ko`. Mỗi ngôn ngữ là một bản dịch lưu riêng trong database, thay vì dịch tức thời bằng AI mỗi lần truy cập. Dữ liệu hiện tại là bản nháp; cần người có chuyên môn hiệu đính trước khi xuất bản.”

### Nếu không có bản dịch thì hệ thống làm gì?

“Hệ thống không tự ý đổi ngôn ngữ. Nếu có bản tiếng Anh, hệ thống hỏi người dùng có muốn xem không; lựa chọn ngôn ngữ ban đầu vẫn được giữ. Nếu không có tiếng Anh, hệ thống báo nội dung chưa khả dụng.”

### TTS hoạt động ra sao? Có cần internet không?

“Web dùng Speech Synthesis của trình duyệt (`window.speechSynthesis`); app dùng `expo-speech` gọi TTS của hệ điều hành. Giọng đọc dựa trên voice có sẵn của thiết bị. Nếu trình duyệt/thiết bị không có voice phù hợp, web gọi backend để lấy audio đám mây đã cache; luồng này cần internet. Vì vậy chất lượng và khả năng hỗ trợ ngôn ngữ phụ thuộc trình duyệt, hệ điều hành và gói voice cài đặt. Nội dung chữ vẫn có khi cả hai nguồn âm thanh đều không khả dụng. Không tự phát âm thanh khi mở trang.”

### Vì sao không dùng dịch máy trực tiếp hoặc audio thu sẵn?

“Dịch trực tiếp có thể tăng độ trễ, chi phí và rủi ro sai thuật ngữ lịch sử. TTS thiết bị giúp MVP không cần máy chủ sinh audio. Nếu yêu cầu chất lượng giọng cao hơn, có thể đánh giá audio thu sẵn hoặc dịch vụ TTS sau khi có ngân sách và nội dung được duyệt.”

### Tại sao chọn React + Vite + TypeScript cho website?

“React giúp chia giao diện theo component, Vite cho vòng phát triển và build nhanh, còn TypeScript giúp chia sẻ kiểu dữ liệu giữa app, web khách, web quản trị và backend, giảm lỗi do cấu trúc response không đồng nhất. Website mobile-first dùng được ngay trên trình duyệt điện thoại, làm phương án dự phòng cho khách chưa cài app Expo.”

### Tại sao chọn PostgreSQL/Supabase?

“Dữ liệu có quan hệ rõ giữa hiện vật và các bản dịch, nên mô hình quan hệ phù hợp. PostgreSQL hỗ trợ khóa ngoại, ràng buộc duy nhất và truy vấn tìm kiếm. Supabase cung cấp PostgreSQL được quản lý; backend kết nối qua pool và không để lộ connection string cho client.”

### Tìm kiếm hoạt động thế nào?

“Backend tìm chuỗi con không phân biệt hoa thường trong tên tiếng Việt gốc hoặc tiêu đề tiếng Anh, độc lập với ngôn ngữ hiển thị. Từ khóa được truyền bằng tham số truy vấn SQL, không ghép trực tiếp vào câu SQL. Không cam kết tìm tiếng Việt không dấu hay tên Trung/Nhật/Hàn.”

### API xử lý lỗi database thế nào?

“Health endpoint tách tình trạng backend và database. Khi database lỗi, API báo 503 cùng trạng thái database không khả dụng nhưng không trả thông tin kết nối. Ở phía giao diện, các luồng tải có thông báo lỗi và thao tác thử lại.”

### Nhóm đã kiểm thử những gì?

“Lần xác minh ngày 30/11 có 98 unit/component test web và 74 test backend đạt; build web/backend cũng đạt. Responsive web lịch sử đạt 20/20 case; bản đồ bổ sung được chụp ở 5 viewport; web E2E lịch sử đạt 16/16 với dữ liệu demo; axe không tìm thấy vi phạm trên 10 tổ hợp trang và viewport. Chưa thử luồng QR trên điện thoại thật. Hiệu năng 468 ms p95 là số đo mô phỏng local, chưa phải kết quả production.”

### Đồ án đã hoàn thành hoàn toàn chưa?

“Luồng app, web và backend đã có mã; app Expo khôi phục từ 2026-12-01 với deep link `?lang=` và bộ QR cho app. Supabase non-production là nguồn chuẩn theo thiết kế với 25 mục/125 bản dịch nhưng hiện không truy cập được nên đang chạy demo mode; admin/analytics/map đã chạy được. Tuy nhiên chưa thể nói nghiệm thu hoàn toàn: chưa kiểm thử QR → deep link → app và TTS trên điện thoại thật; screen reader thật chưa kiểm tra; nội dung và bản dịch bảo tàng chưa được chuyên gia duyệt; ảnh giữ chỗ và quyền ảnh chưa chốt; hiệu năng chưa đo trên mạng/thiết bị thật; chưa triển khai bản production.”

### Hạn chế lớn nhất hiện tại là gì?

“Hạn chế chính nằm ở xác minh ngoài môi trường phát triển: cần điện thoại thật để kiểm tra deep link mở app, camera quét QR (trong app và camera hệ thống), TTS và quyền truy cập, và cần đơn vị chuyên môn duyệt nội dung cùng ảnh. Các kết quả web hiện có chủ yếu xác minh trên Chromium và bộ dữ liệu demo; phía app mới có kiểm tra tĩnh và Expo Web.”

### Nếu có thêm thời gian, nhóm sẽ làm gì trước?

“Ưu tiên kiểm duyệt nội dung và bản dịch, xác nhận quyền ảnh, kiểm thử luồng QR → deep link → app và TTS trên thiết bị Android/iOS thật, kiểm thử web dự phòng trên trình duyệt điện thoại, kiểm tra VoiceOver/TalkBack, rồi triển khai (kèm Universal/App Links) và đo lại trên thiết bị/mạng thật. Sau khi quy trình biên tập nội dung ổn định mới cân nhắc CMS.”

## 6. Câu hỏi vấn đáp sâu về phần đã làm

### Hãy mô tả luồng từ QR đến khi người dùng nghe thuyết minh.

“QR production chứa URL HTTPS dạng `/artifacts/<slug>?lang=xx` với Universal/App Links. Máy đã cài app: deep link mở route expo-router `mobile/src/app/artifacts/[slug].tsx`; màn hình lấy `slug`, đọc `?lang=` và áp dụng một lần, gọi API chi tiết hoặc dùng demo data tùy cấu hình. Máy chưa cài app: trình duyệt vào route React tương ứng của web với cùng slug/lang. API truy vấn hiện vật đã công bố và bản dịch theo ngôn ngữ. Client hiển thị tiêu đề, tóm tắt, nội dung. Khi người dùng bấm nút nghe, phía web hook TTS chọn voice đúng mã ngôn ngữ, phía app dùng expo-speech. Nếu đổi ngôn ngữ hoặc rời trang/màn hình, lượt đọc và hàng đợi bị hủy.”

### `slug` có vai trò gì? Vì sao không dùng UUID trên URL?

“`slug` là định danh duy nhất, dễ đọc và phù hợp in trong URL/QR, ví dụ `demo-trong-dong`. UUID vẫn là khóa chính nội bộ của bảng. Khi đổi tiêu đề, slug nên được quản lý cẩn thận để QR cũ không hỏng; phương án tốt về sau là giữ slug cũ hoặc có bảng redirect.”

### Thiết kế database này có chuẩn hóa không?

“Có thể xem là chuẩn hóa theo quan hệ một-nhiều: một `artifacts` có nhiều `artifact_translations`. Các thuộc tính chung như ảnh, danh mục, trạng thái xuất bản nằm ở `artifacts`; các thuộc tính phụ thuộc vào ngôn ngữ nằm ở bảng dịch. Ràng buộc duy nhất `(artifact_id, language_code)` ngăn một hiện vật có hai bản dịch cùng ngôn ngữ. Nhờ vậy không lặp cột `title_vi`, `title_en`… và dễ thêm dữ liệu dịch.”

### Vì sao `artifact_translations` dùng UUID riêng nếu đã có khóa ghép?

“UUID là khóa chính thuận tiện cho tham chiếu hay thao tác quản trị sau này. Khóa ghép vẫn được giữ dưới dạng unique constraint để bảo vệ quy tắc nghiệp vụ: một hiện vật chỉ có một bản dịch của một ngôn ngữ.”

### Hệ thống lọc hiện vật chưa công bố ở đâu?

“Tại backend, cả truy vấn danh sách lẫn truy vấn chi tiết đều có điều kiện `artifacts.is_published = TRUE`. Đặt quy tắc này ở server giúp client không thể chỉ thay đổi giao diện để thấy dữ liệu chưa công bố.”

### Nếu bản dịch được yêu cầu không tồn tại, API có trả 404 không?

“Không. Nếu `slug` có hiện vật đã công bố, API trả chi tiết với `translation: null` và `available_languages`. Client dùng thông tin đó để hỏi có xem tiếng Anh không hoặc báo chưa có nội dung. Chỉ khi không tồn tại hiện vật đã công bố mới trả 404.”

### Vì sao fallback luôn là tiếng Anh, không phải tiếng Việt?

“Đó là quyết định nghiệp vụ đã ghi trong PRD: tiếng Anh được chọn làm fallback chung cho khách quốc tế. Fallback không tự động, vì hệ thống phải tôn trọng lựa chọn ngôn ngữ của người dùng. Nếu thay đổi yêu cầu, fallback nên được cấu hình thay vì hard-code.”

### Tìm kiếm hiện tại có các hạn chế gì?

“Truy vấn dùng `LOWER` và `POSITION` để tìm chuỗi con trong tên tiếng Việt gốc và tiêu đề tiếng Anh. Nó chưa hỗ trợ tiếng Việt không dấu, xếp hạng kết quả, sửa lỗi chính tả hoặc tìm Trung/Nhật/Hàn. Với dữ liệu lớn, cần index phù hợp hoặc full-text/trigram search vì hàm `LOWER` và tìm chuỗi con có thể không tận dụng index B-tree thông thường.”

### Có nguy cơ SQL injection không?

“Giá trị `lang` và từ khóa tìm kiếm được truyền bằng placeholder `$1`, `$2`, không nối thẳng dữ liệu người dùng vào SQL. `lang` còn được kiểm tra trong tập năm mã cho phép trước khi gọi service. Cần tiếp tục giữ nguyên nguyên tắc parameterized query khi thêm filter hoặc sort.”

### Vì sao API dùng REST thay vì GraphQL?

“Số tài nguyên và luồng đọc đơn giản: ngôn ngữ, danh sách, chi tiết, health. REST/JSON dễ triển khai, dễ gọi từ web khách và web quản trị, đủ cho MVP. GraphQL sẽ tăng chi phí thiết kế schema, resolver, phân quyền và vận hành trong khi chưa giải quyết nhu cầu cấp thiết nào của phạm vi này.”

### Health check kiểm tra gì và vì sao trả 503?

“Health check chạy kiểm tra database riêng. Nếu backend chạy nhưng không kết nối được database, nó trả HTTP 503 để load balancer hay người vận hành biết dịch vụ chưa sẵn sàng phục vụ dữ liệu. Response chỉ nêu database unavailable, không lộ `DATABASE_URL` hay lỗi kết nối chi tiết.”

### CORS được xử lý để làm gì?

“Trình duyệt chỉ cho web origin được backend cho phép gọi API. Cấu hình dùng danh sách exact origin qua `CORS_ORIGINS`; không nên mở `*` khi có endpoint nhạy cảm hoặc xác thực. App native không bị ràng buộc CORS như trình duyệt, nên vẫn cần HTTPS, xác thực và kiểm soát API ở server.”

### Hệ thống bảo mật ra sao? Có điểm nào chưa hoàn chỉnh?

“Phần public API hiện là đọc dữ liệu đã công bố. Kết nối database nằm ở backend qua biến môi trường, không ở web; tài liệu yêu cầu không commit `.env`. Schema có bảng `admin_users`, và web có code quản trị, nhưng CMS/xác thực quản trị không nằm trong MVP gốc và không được xem là hoàn thiện. Nếu mở quản trị, cần hash mật khẩu mạnh, session/token an toàn, phân quyền, validation server-side, rate limit, audit log và upload ảnh an toàn.”

### Làm sao hạn chế QR giả mạo hoặc QR trỏ sai trang?

“Mã QR do website tạo từ slug và domain HTTPS công khai (`VITE_PUBLIC_URL`), không dùng URL localhost/LAN hay scheme riêng cho khách. Trang chi tiết (app và web) chỉ chấp nhận slug hợp lệ và backend chỉ trả hiện vật đã xuất bản; slug không tồn tại hiện thông báo 404 thân thiện. Universal/App Links chỉ mở app khi domain đã được xác minh trong cấu hình app, người dùng vẫn thấy đúng domain trước khi xem nội dung. Khi triển khai chính thức nên kiểm tra hostname tin cậy hoặc ký QR để chống QR giả mạo.”

### Làm sao đảm bảo TTS không đọc hai lần cùng lúc?

“TTS chỉ được khởi động qua thao tác bấm. Khi đổi ngôn ngữ, rời trang hoặc chọn phát lại, hook phải hủy lượt đọc/hàng đợi cũ trước khi tạo lượt mới. Trạng thái phát, tạm dừng, tiếp tục được quản lý để UI không báo sai. Test web đã kiểm tra các nhánh hủy khi đổi ngôn ngữ và unmount; engine voice thật trên trình duyệt điện thoại vẫn cần kiểm tra trên thiết bị.”

### Vì sao phải cắt đoạn dài theo câu khi đọc TTS?

“Một số engine trình duyệt hoặc thiết bị không ổn định với utterance quá dài, có thể ngắt giữa chừng. Chia theo câu cho phép xếp hàng các đoạn ngắn và kiểm soát chuyển đoạn tốt hơn. Điểm cần xử lý kỹ là dấu câu, chữ viết tắt, ký tự đa ngôn ngữ và hủy hàng đợi khi người dùng đổi trang.”

### TTS có dùng đúng ngôn ngữ không?

“Ứng dụng ánh xạ mã dữ liệu sang locale TTS: `vi-VN`, `en-US`, `zh-CN`, `ja-JP`, `ko-KR`. Khi fallback hiển thị tiếng Anh, TTS phải dùng bản dịch thực tế đang hiện và `en-US`, không dùng lựa chọn gốc của người dùng. Nếu không tìm thấy voice phù hợp, web thử audio đám mây cùng ngôn ngữ; nếu vẫn thất bại, UI báo đúng trạng thái thay vì tự đọc bằng ngôn ngữ khác.”

### State ngôn ngữ được lưu thế nào?

“Ngôn ngữ là state dùng chung thông qua context. Web hỗ trợ query `?lang=` và ghi nhớ lựa chọn bằng `localStorage` của trình duyệt. App đọc `?lang=` từ deep link và áp dụng một lần khi mở màn hình chi tiết. Khi URL có `lang`, client kiểm tra giá trị hợp lệ rồi tải nội dung tương ứng. Điều này giúp URL QR có thể mở sẵn ngôn ngữ, đồng thời người dùng vẫn có thể thay đổi.”

### Vì sao dùng Context thay vì Redux/Zustand?

“State dùng chung trong MVP tương đối nhỏ: ngôn ngữ, cỡ chữ, xác thực cũ và dữ liệu local. React Context đủ đơn giản và giảm dependency. Nếu state phức tạp hơn, cập nhật tần suất cao hoặc cần devtools/middleware, nhóm có thể cân nhắc store chuyên dụng.”

### Client xử lý loading, error và retry thế nào?

“Các hook API quản lý trạng thái loading/success/error và cung cấp `retry`. UI không để màn hình trắng: lúc tải có trạng thái chờ, lỗi mạng có thông báo cùng nút thử lại, slug sai có trang không tìm thấy. Cách này tách logic lấy dữ liệu khỏi component hiển thị.”

### Web khách tham quan và web quản trị tái sử dụng được gì?

“Hai phần web tái sử dụng hợp đồng dữ liệu trong `shared/types.ts` và cùng tuân thủ các quy tắc nghiệp vụ: năm ngôn ngữ, tìm kiếm, fallback, TTS, trạng thái lỗi. Chúng dùng chung client API, kiểu dữ liệu và một số component như chọn ngôn ngữ, cỡ chữ, hiển thị ảnh. Demo data có bản sao theo môi trường, vì vậy cần quản lý cẩn thận để không lệch dữ liệu.”

### Test unit, integration và E2E khác nhau thế nào trong đồ án này?

“Unit/component test kiểm tra phần nhỏ như hook, context, component và query builder. Test backend kiểm tra health, seed an toàn, điều kiện search. E2E chạy luồng người dùng trên web build: URL QR, đổi ngôn ngữ, TTS mock, fallback, 404 và retry. Các loại test bổ sung nhau; E2E không thay thế kiểm thử camera quét QR, quyền truy cập và voice thật trên trình duyệt điện thoại.”

### Vì sao TTS trong E2E phải mock, và điều đó hạn chế gì?

“Môi trường Chromium headless không phải voice engine thật ổn định, nên mock giúp kiểm tra việc gọi play/pause/resume/cancel và locale được truyền. Nó không chứng minh giọng đọc có thật, chất lượng phát âm hay xử lý voice package của Android/iOS. Vì vậy kiểm thử trên trình duyệt điện thoại thật vẫn là công việc còn lại.”

### Nhóm đã phát hiện và sửa lỗi nào qua kiểm thử?

“QA responsive phát hiện ở viewport 320 px, cụm điều khiển header bị tràn sang trái, nhất là khi cỡ chữ rất lớn. Nhóm đã ẩn nhãn hiển thị nhưng vẫn giữ nhãn cho screen reader, giảm khoảng cách và cho phép wrap. Chạy lại đạt 20/20 case. QA accessibility cũng phát hiện `aria-label` đặt trên `div` không có role; nhóm thêm `role=group`, sau đó axe không còn cảnh báo này.”

### Tại sao 468 ms chưa đủ để nói hệ thống nhanh trong thực tế?

“Số đó là p95 của 7 lượt mô phỏng 4G với CPU 4×, nhưng web và API cùng chạy local. Nó chưa có độ trễ WAN, TLS, cold start backend miễn phí, ảnh thật hay năng lực điện thoại. Kết luận đúng là đạt trong điều kiện mô phỏng, và cần đo lại trên thiết bị/mạng thật.”

### Nếu backend free tier ngủ, demo bị ảnh hưởng thế nào?

“Request đầu có thể chậm do cold start. Trước buổi vấn đáp nên gọi `/api/health` sớm, xác nhận HTTP 200 và hai check đều `ok`; giữ demo local làm phương án dự phòng. Không nên cố che lỗi bằng cách nói backend đã sẵn sàng nếu health trả 503.”

### Nếu triển khai thật, nhóm sẽ tối ưu database thế nào?

“Bước đầu là đo query thực tế. Có thể bổ sung index cho `artifacts.slug`, trạng thái xuất bản và khóa ngoại `artifact_translations.artifact_id`; unique constraint đã tạo index cho cặp artifact-language. Với tìm kiếm chuỗi con, cân nhắc `pg_trgm` và GIN/GiST index, hoặc full-text search theo yêu cầu. Cần dùng `EXPLAIN ANALYZE` và dữ liệu đủ lớn trước khi quyết định.”

### Nếu thêm ngôn ngữ thứ sáu cần sửa gì?

“Hiện mã ngôn ngữ bị giới hạn tại schema, backend type guard, danh sách API, map TTS, shared type, UI picker, demo/seed data và test. Cần cập nhật đồng bộ tất cả, thêm bản dịch, kiểm tra voice. Đây cũng là lý do sau MVP nên đưa ngôn ngữ vào bảng/configuration thay vì hard-code nếu sản phẩm mở rộng thường xuyên.”

### Hãy nêu một trade-off quan trọng của đồ án.

“Nhóm chọn TTS có sẵn trên trình duyệt/thiết bị để giảm chi phí và không cần hạ tầng audio, đổi lại chất lượng/voice phụ thuộc nền tảng và cần kiểm thử thiết bị thật. Nhóm cũng chọn QR chứa URL HTTPS với Universal/App Links: khách cài app được trải nghiệm deep link mở thẳng màn hình hiện vật, khách chưa cài vẫn dùng web — đổi lại phải duy trì hai giao diện và cấu hình liên kết domain cho app.”

### Nếu giảng viên yêu cầu giải thích phần bạn phụ trách?

Hãy trả lời theo mẫu: “Em phụ trách **[phần thật]**. Đầu vào của phần này là **[…]**, đầu ra là **[…]**. Em triển khai chính ở **[file/module]**, xử lý các nhánh **[…]**, và kiểm chứng bằng **[test/demo]**. Khó khăn là **[…]**, em giải quyết bằng **[…]**. Phần còn giới hạn là **[…]**.” Chỉ thay nội dung bằng việc bạn thực sự làm.

### Câu trả lời cho phần bổ sung (đã triển khai, có bằng chứng)

> Bốn câu dưới đây vẫn giữ quyết định thiết kế trong `KE-HOACH-ADMIN-MAP-THONG-KE.md`, nhưng đã được đối chiếu với mã chạy thật. Khi trình bày, nói rõ phần nào còn cần kiểm tra trên thiết bị thật.

**Vì sao dùng JWT cho admin, luồng đăng nhập ra sao?**

“Đăng nhập dùng email/mật khẩu được seed trong database, mật khẩu lưu dạng băm bcrypt. Sau khi xác thực đúng, API `POST /api/admin/auth/login` trả JWT có hạn; mọi API ghi/quản trị đều yêu cầu `Authorization: Bearer`, trong khi API đọc công khai chỉ trả hiện vật đã xuất bản. Secret nằm trong `.env`, không commit. Bằng chứng: đăng nhập đúng lưu token, sai mật khẩu và token không hợp lệ đều trả 401, đăng xuất xóa token ở client. Muốn thu hồi ngay phía server cần deny-list, hiện ngoài phạm vi.”

**Vì sao chọn xóa vĩnh viễn (hard delete) thay vì ẩn hiện vật?**

“Nhóm chốt hard delete kèm hộp thoại xác nhận để danh sách admin không lẫn dữ liệu đã bỏ, và khóa ngoại `ON DELETE CASCADE` dọn luôn bản dịch, tránh bản dịch mồ côi. Đổi lại là không khôi phục được, nên UI bắt xác nhận và chỉ admin đã đăng nhập mới gọi được API. Dữ liệu lịch sử `page_views.artifact_slug` vẫn giữ lại để biểu đồ không mất số liệu cũ. Bằng chứng: đã chạy tạo → xóa một hiện vật tạm, chi tiết sau xóa trả 404 và ghim biến mất khỏi map; hộp thoại xác nhận ghi lại trong bằng chứng P8-02.”

**Thống kê có lưu thông tin cá nhân không, dữ liệu 30 ngày có thật không?**

“Không lưu IP, user-agent hay cookie. Client tạo một `visitor_id` UUID ngẫ nhiên lưu trong **localStorage** và gửi kèm mỗi lượt xem; server chỉ dùng mã đó để đếm khách duy nhất theo ngày và tự tách `artifact_slug` từ path. Nhánh `/admin` không được ghi nhận. Hạn chế là người dùng xóa storage thì thành khách mới, nên con số khách duy nhất là ước lượng ẩn danh. **30 ngày đầu biểu đồ là dữ liệu seed** tạo bằng `npm run seed:analytics`, chỉ để demo; sau khi bật ghi nhận mới là truy cập thật. Bằng chứng: `pageview` trả 204, summary đủ 30 ngày và đổi được sang 7 ngày.”

**Tọa độ bản đồ lưu thế nào, có dùng GPS không?**

“Không dùng GPS hay beacon. Sơ đồ dùng hệ tọa độ cố định `1000 × 600`; web vẽ bằng SVG để không thêm dependency bản đồ. Admin chọn một khu rồi bấm đặt ghim; `map_x`, `map_y` lưu thẳng trong database. Trang `/map` công khai và tab Bản đồ trên app cùng đọc dữ liệu qua API hoặc `shared/demoMuseumMap.ts` khi demo. Bằng chứng: hiện vật tạm lưu tại `(210, 120)` hiện đúng trên map; ghim không tràn ở 320–1440 px. Chưa bấm thử trên điện thoại thật, nên phần chạm/VoiceOver vẫn cần kiểm tra.”

## 7. Những điểm cần tránh nói quá

- Không nói “web mobile-first đã kiểm thử đầy đủ trên điện thoại”; hiện chưa có kiểm thử thiết bị thật.
- Không nói “đạt accessibility hoàn toàn”; chưa kiểm tra screen reader thật và một số phép đo contrast/zoom còn giới hạn.
- Không nói “đạt mục tiêu hiệu năng production”; 468 ms là kết quả mô phỏng, web/API local.
- Không gọi 125 bản dịch nháp/25 mục demo là nội dung bảo tàng chính thức; dữ liệu chưa được biên tập viên duyệt. Ảnh đã có nguồn được xác nhận quyền dùng, nhưng bản nháp chưa duyệt vẫn giữ placeholder.
- Không nói Supabase production đã sẵn sàng cho nghiệm thu nội dung thật; nguồn chuẩn hiện là project non-production đã duyệt.
- Không trình bày CMS, lịch sử xem, dịch câu hoặc yêu thích là tiêu chí Must của MVP. Một số code phụ đang tồn tại, nhưng phạm vi PRD có loại trừ hoặc xếp Should.
- Không khẳng định nhóm dùng Scrum/Agile, ai phụ trách phần nào, hay mốc thời gian nào nếu không đúng với thực tế nhóm.
- Không nói web/app trên điện thoại/screen reader đã kiểm thử đầy đủ: kịch bản API/UI web và kiểm tra tĩnh/Expo Web của app đã chạy, nhưng deep link QR → app, quét QR bằng camera, chạm ghim và VoiceOver/TalkBack vẫn cần kiểm tra trên thiết bị thật.
- Không gọi 30 ngày đầu của biểu đồ là lượt truy cập thật; đó là dữ liệu seed.

## 8. Tài liệu nên mở khi cần dẫn chứng

- [PRD và yêu cầu sản phẩm](PRD.md)
- [Backlog và trạng thái công việc](TASKS.md)
- [Tổng hợp QA](qa/README.md)
- [Responsive web](qa/P2-01-responsive.md)
- [Accessibility web](qa/P2-02-accessibility.md)
- [Đo hiệu năng](qa/P2-05-performance.md)
- [E2E web](qa/P3-01-e2e.md)
- [Kiểm thử mobile trên thiết bị thật (khôi phục 2026-12-01)](qa/P2-03-mobile-device.md)
- [Kiểm chứng bản đồ mobile (khôi phục 2026-12-01)](qa/P6-mobile-map-verification.md)
- [Kiểm tra chốt P8-04 (28/11, lịch sử)](qa/P8-04-final-verification.md)
- [Kiểm tra chốt P8-04 (29/11)](qa/P8-04-final-verification-2026-11-29.md)
- [Đồng bộ tài liệu P8-01](qa/P8-01-docs-sync.md)
- [Bằng chứng AC-19…AC-28](qa/P8-02-supplemental-evidence.md)
- [Thiết kế phần bổ sung](KE-HOACH-ADMIN-MAP-THONG-KE.md)
- [Rà soát nội dung mẫu](../backend/src/db/CONTENT-REVIEW.md)
