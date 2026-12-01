# Thuyết minh hiện vật đa ngôn ngữ

Hệ thống thuyết minh hiện vật bảo tàng theo QR ("Di sản kể chuyện"): khách quét
QR để mở thẳng màn hình hiện vật trong app Expo (deep link), chọn một trong năm
ngôn ngữ (Việt, Anh, Trung, Nhật, Hàn), đọc nội dung hoặc nghe thuyết minh.
(2026-11-30 từng cân nhắc web-only; 2026-12-01 chốt lại: QR mở thẳng app Expo.)
Website mobile-first giữ vai trò quản trị và là phương án dự phòng cho khách
chưa cài app. App, website và backend dùng chung PostgreSQL.
Từ 2026-11-27 có thêm quản trị, thống kê truy
cập và bản đồ bảo tàng (xem
[Phụ lục A](docs/PRD.md#phụ-lục-a--phạm-vi-bổ-sung-2026-11-27)).

## Chạy nhanh

### Chuẩn bị dependencies trước khi demo (Windows)

Tại thư mục gốc repository, chạy một lần trước buổi demo để tải và cài đúng
các dependency theo lockfile cho backend, web và mobile:

```powershell
.\install-demo-deps.ps1
```

Cần cài Node.js LTS (đi kèm npm) và có kết nối mạng khi tải lần đầu. Script dùng
`npm ci`; nếu cài lỗi, nó dừng và báo rõ thư mục gặp lỗi. Lệnh này chỉ cài
dependency, không tạo file `.env`, khởi động database/backend hay cài Expo Go
lên điện thoại.

### Backend + Supabase non-production

```bash
cd backend
npm install
cp .env.example .env
# Điền DATABASE_URL, SUPABASE_PROJECT_REF, ADMIN_JWT_SECRET,
# ADMIN_EMAIL, ADMIN_PASSWORD từ secret store
# Giá trị mẫu trong file .env đã cấu hình sẵn:
#   ADMIN_EMAIL=admin@disan.local
#   ADMIN_PASSWORD=Admin@12345
#   ADMIN_JWT_SECRET=77c078c7e04ae6fac2f0301606ed220622c8edea774323d59d1b014cb4209004
npm run setup:supabase
npm run dev
```

`setup:supabase` chỉ chạy trên project khớp `SUPABASE_PROJECT_REF`; không dùng
`--reset` khi chưa có xác nhận riêng. **Không commit mật khẩu admin** vào repo.
Token admin có hạn 8 giờ; web tự điều hướng về `/admin/login` khi hết hạn.

### Web

```bash
cd web
npm install
cp .env.example .env.local
# VITE_DEMO_MODE=false; VITE_API_URL để trống khi chạy dev (Vite proxy /api)
npm run dev
```

Kiểm tra `http://localhost:3000/api/health`; khi backend và database đều `ok`,
mở `http://localhost:5173`. Web có:
- `/admin/login` - Trang đăng nhập admin (xem [Đăng nhập admin](#đăng-nhập-admin))
- `/admin/analytics` - Biểu đồ thống kê lượt truy cập
- `/map` - Bản đồ bảo tàng công khai

Mặc định `VITE_DEMO_MODE=false`, web sẽ gọi API thật từ backend. Khi chạy dev,
terminal in thêm mã QR của địa chỉ Network để quét mở web trên điện thoại.

```bash
# 3. Mobile (terminal khác)
cd mobile
npm install
cp .env.example .env.local
# EXPO_PUBLIC_API_URL trỏ IP LAN của máy chạy backend (không dùng localhost),
# EXPO_PUBLIC_DEMO_MODE=false khi có backend
npm start                  # hoặc: npx expo start --lan (dev server cổng 8081)
```

Điện thoại cài Expo Go và ở cùng Wi-Fi với máy tính; quét QR trong terminal
Expo để mở app. Xem mục [Quét QR mở app](#quét-qr-mở-app) bên dưới.

### Đăng nhập admin

Khu vực quản trị dùng tài khoản lưu trong bảng `admin_users`; web đăng nhập qua
`POST /api/admin/auth/login` và nhận token JWT có hạn 8 giờ.

1. Khai báo `ADMIN_EMAIL`, `ADMIN_PASSWORD` và `ADMIN_JWT_SECRET` trong
   `backend/.env` (lấy mật khẩu từ secret store, không commit giá trị thật).
2. Tạo tài khoản admin:

   ```bash
   cd backend
   npm run seed:admin
   ```

   Lệnh này chỉ thêm bản ghi khi email chưa tồn tại (`ON CONFLICT DO NOTHING`),
   nên chạy lại **không** đổi mật khẩu của tài khoản đã có. Muốn đổi mật khẩu,
   cập nhật `password_hash` của bản ghi trong `admin_users` bằng
   `hashAdminPassword()` (hoặc xóa bản ghi rồi seed lại).
3. Mở http://localhost:5173/admin/login, nhập đúng email/mật khẩu rồi bấm
   **Đăng nhập**. Đăng nhập thành công sẽ chuyển tới `/admin` (hoặc trang quản
   trị đã yêu cầu trước đó).
```bash
admin@disan.local
Admin@12345
```
4. Các trang quản trị: `/admin` (tổng quan), `/admin/analytics` (thống kê),
   `/admin/artifacts/new` (tạo hiện vật), `/admin/artifacts/:id/edit` (sửa hiện
   vật và bản dịch), `/admin/change-password` (đổi mật khẩu).
5. Token được lưu trong `localStorage` với khóa `adminToken`. Bấm **Đăng xuất**
   để xóa token; khi token hết hạn hoặc bị từ chối (401), web tự xóa token và
   đưa về `/admin/login`.
6. Admin phải đổi mật khẩu ban đầu trong vòng 24 giờ kể từ khi tài khoản được
   tạo. Sau hạn, các trang quản trị khác bị khóa cho đến khi đổi mật khẩu.
   Mật khẩu mới cần ít nhất 12 ký tự và phải khác mật khẩu hiện tại. Sau khi
   đổi thành công, chính sách 24 giờ ban đầu được hoàn tất.

Lưu ý: không dùng tài khoản demo cho production — tạo tài khoản riêng với mật
khẩu đủ mạnh và đặt trong secret store của môi trường triển khai.

### Fallback database local

```bash
bash backend/scripts/setup-local-db.sh
podman exec studyhub-postgres pg_isready -U postgres -d studyhub
```

## Chế độ demo offline

Khi không có backend, đặt `VITE_DEMO_MODE=true` (web) hoặc
`EXPO_PUBLIC_DEMO_MODE=true` (mobile). Ngoài 25 mục mẫu (14 hiện vật + 11 chủ đề)
trong `shared/demoArtifacts.ts`, bản đồ dùng `shared/demoMuseumMap.ts`. Chế độ
này chỉ để trình bày giao diện, không chứng minh database đã kết nối.

## Cách dùng

### Trang chính (Khách thông thường)
1. Vào **Hiện vật**, tìm theo tên tiếng Việt hoặc tiếng Anh.
2. Mở hiện vật để xem chi tiết.
3. Chọn ngôn ngữ ở đầu trang; lựa chọn được ghi nhớ.
4. Bấm **Nghe thuyết minh** để phát, tạm dừng, tiếp tục hoặc dừng.
5. Mở **Bản đồ** để xem khu vực và ghim; danh sách bên dưới nhóm theo khu.

URL hiện vật dùng dạng `https://<domain>/artifacts/<slug>?lang=vi`. Trong môi
trường local có thể dùng `http://localhost:5173/artifacts/<slug>`, nhưng không
được in/chia sẻ QR localhost cho khách. Trước khi phát hành QR, đặt
`VITE_PUBLIC_URL` thành domain HTTPS công khai để mã QR trỏ tới đúng địa chỉ.
Khi đã cấu hình Universal Links/App Links, camera mặc định của điện thoại quét
QR sẽ mở thẳng app Expo đã cài tới màn hình hiện vật (đọc `?lang=` từ deep
link); nếu chưa cài app, URL mở trang hiện vật trên web mobile với đầy đủ nội
dung, đổi ngôn ngữ và TTS.

## Quét QR mở app

Luồng khách chính từ 2026-12-01: **quét QR → mở thẳng app Expo (deep link) tới
màn hình hiện vật → nghe thuyết minh**. Màn hình chi tiết
`mobile/src/app/artifacts/[slug].tsx` đọc `?lang=` từ deep link và áp dụng một
lần. Ba định dạng QR theo môi trường:

| Môi trường | Nội dung QR | Yêu cầu |
| --- | --- | --- |
| Demo Expo Go (cùng Wi-Fi, dev server cổng 8081) | `exp://<IP-LAN>:8081/--/artifacts/<slug>?lang=vi` (IP LAN hiện tại `192.168.1.61`) | Điện thoại cài Expo Go; chạy `npx expo start --lan`. |
| Dev build / APK đã cài | `artifact-guide://artifacts/<slug>?lang=vi` (scheme trong `mobile/app.json`, expo-router ánh xạ tới `mobile/src/app/artifacts/[slug].tsx`) | Chỉ hoạt động với dev build/APK đã cài, **không** chạy trong Expo Go. |
| Production | `https://<domain>/artifacts/<slug>?lang=xx` | Universal Links/App Links đã cấu hình thì mở app đã cài; nếu không, fallback về web mobile. Không dùng localhost/IP LAN/scheme riêng trong QR production cho khách. |

Trong app còn có tab **Scan** (`mobile/src/app/(tabs)/scan.tsx`) để quét QR trực
tiếp bằng camera của app. Bộ QR demo đã xuất nằm cạnh repo: thư mục `demo-qr`
(URL web `http://192.168.1.61:5174/artifacts/<slug>`) và `demo-qr-app` (deep link
`exp://`, 25 mã + 1 mã mẫu scheme `artifact-guide://`).

## Cấu trúc repository

| Thư mục | Vai trò |
| --- | --- |
| `web/` | Website React + Vite + TypeScript (admin, analytics, map; web mobile-first dự phòng cho khách chưa cài app). |
| `mobile/` | App React Native + Expo (expo-router): QR → deep link → màn hình hiện vật + TTS, tab Scan, yêu thích, bản đồ. |
| `backend/` | REST API Express + PostgreSQL/Supabase. |
| `shared/` | Kiểu dữ liệu và dữ liệu demo dùng chung. |
| `docs/` | PRD, kế hoạch, báo cáo kiểm thử và bằng chứng QA. |

## Kiểm thử

```bash
cd backend && npm test && npm run build && npm run typecheck:scripts  # 74 test (2026-11-30)
cd web && npm test && npm run build        # 98 test (lần xác minh 2026-11-30)
cd mobile && npm test && npm run typecheck && npm run lint  # npm test = tsx --test src/api/client.test.ts
```

Kiểm thử luồng khách tham quan trên thiết bị thật: quét QR mở thẳng app Expo
(Expo Go/demo hoặc dev build), fallback web khi chưa cài app, cảm ứng,
VoiceOver/TalkBack theo tiêu chí AC-11/AC-12 trong PRD.

## Tài liệu

- [PRD](docs/PRD.md) — yêu cầu, Phụ lục A và tiêu chí AC-19…AC-28.
- [Kế hoạch hoàn thiện](docs/TASKS.md) — trạng thái P0–P8.
- [Kế hoạch bổ sung](docs/KE-HOACH-ADMIN-MAP-THONG-KE.md) — thiết kế quản trị,
  thống kê và bản đồ.
- [Đồng bộ tài liệu P8-01](docs/qa/P8-01-docs-sync.md) — đối chiếu PRD/README/API.
- [Bằng chứng P8-02](docs/qa/P8-02-supplemental-evidence.md) — AC-19…AC-28, ảnh
  chụp web và các mục cần kiểm thử trên thiết bị thật.
- [Báo cáo/vấn đáp](docs/BAO-CAO-DO-AN.md) — chuẩn bị bảo vệ đồ án, kịch bản demo.
- [Tổng hợp QA](docs/qa/README.md) — các báo cáo kiểm thử.
- [Hướng dẫn database](backend/src/db/README.md) — schema, seed, kiểm tra an toàn.

## Triển khai

- **Backend:** Render hoặc Railway, root directory `backend`; biến môi trường
  `DATABASE_URL`, `ADMIN_JWT_SECRET`, `CORS_ORIGINS`, `NODE_ENV=production`,
  lấy từ secret store. Không dùng anon key ở server. Cloud TTS fallback mặc định
  dùng Google Translate TTS proxy, không cần key/thẻ; có thể đổi sang Azure qua
  `TTS_PROVIDER=azure`, `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`.
- **Web:** Vercel, root directory `web`; biến `VITE_API_URL`, `VITE_PUBLIC_URL`,
  `VITE_DEMO_MODE=false`.
- **Mobile:** dev build/APK qua EAS (`eas build`) hoặc `npx expo run:android`;
  biến `EXPO_PUBLIC_API_URL` (HTTPS công khai khi phát hành, IP LAN khi demo),
  `EXPO_PUBLIC_DEMO_MODE=false`. Cấu hình Universal Links/App Links cho domain
  để QR production mở thẳng app; scheme `artifact-guide` chỉ dùng cho dev build.
- **Database:** Supabase non-production; chạy `npm run setup:supabase` một lần,
  sau đó gọi `/api/health` trước buổi demo.

## Ghi chú dữ liệu

25 mục demo gồm 14 hiện vật và 11 chủ đề trưng bày, mỗi mục có bản nháp 5 ngôn
ngữ; bản đồ có 13 khu/25 vị trí trên 3 tầng. Bản dịch cần hiệu đính; 30 ngày đầu
của biểu đồ analytics là dữ liệu seed. Trước khi công bố chính thức cần duyệt nội
dung và xác nhận quyền sử dụng ảnh theo `backend/src/db/CONTENT-REVIEW.md`.

## Sự cố thường gặp

| Hiện tượng | Cách xử lý |
| --- | --- |
| `database: unavailable` | Kiểm tra `DATABASE_URL` pooler/TLS trong `backend/.env` và project Supabase đã duyệt; nếu dùng fallback thì `podman start studyhub-postgres`. |
| PostgreSQL báo `self-signed certificate in certificate chain` | Node.js không tin cậy chuỗi chứng chỉ TLS đang nhận được. Xác minh endpoint/certificate với Supabase hoặc quản trị mạng và cấu hình CA tin cậy đúng cách; không tắt xác minh TLS để né lỗi. |
| Web báo lỗi tải dữ liệu | Kiểm tra `VITE_DEMO_MODE=false`. Khi chạy dev, để `VITE_API_URL` trống để Vite proxy `/api` sang `http://localhost:3000`; nếu backend ở máy khác, đặt `VITE_DEV_PROXY_TARGET`. Khởi động lại `npm run dev` sau khi đổi `.env.local`. |
| `/admin/login` trả 401 | Đối chiếu `ADMIN_EMAIL`/`ADMIN_PASSWORD` từ secret store; chạy lại `npm run seed:admin` nếu chưa có tài khoản. |
| Mã QR mở ra `localhost` trên điện thoại | Mở web bằng IP LAN (QR tự đổi theo origin hiện tại) hoặc đặt `VITE_PUBLIC_URL` thành địa chỉ/domain điện thoại truy cập được; khởi động lại Vite sau khi đổi. |
| Điện thoại không mở được web local | Dùng IP LAN thay cho `localhost` khi mở web dev server từ điện thoại, mở firewall cho cổng tương ứng. Nếu web mở được nhưng danh sách hiện vật báo "Không thể kết nối máy chủ", xem mục **Mở web từ máy khác trong LAN** trong `web/README.md`. |
| Điện thoại không mở được Expo / bản đồ mobile trống | Đảm bảo điện thoại và máy tính cùng Wi-Fi; mở firewall cho cổng 8081; dùng IP LAN (ví dụ `192.168.1.61`) thay cho `localhost` trong QR và `EXPO_PUBLIC_API_URL`; kiểm tra `EXPO_PUBLIC_DEMO_MODE` khi không có backend. |
| Không nghe tiếng | Kiểm tra âm lượng và gói voice của hệ điều hành; thử Chrome/Edge. |
