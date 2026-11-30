# Thuyết minh hiện vật đa ngôn ngữ

Ứng dụng giới thiệu hiện vật bảo tàng bằng QR: khách mở trang hiện vật, chọn một
trong 5 ngôn ngữ (Việt, Anh, Trung, Nhật, Hàn), đọc nội dung hoặc nghe thuyết
minh TTS. Hệ thống gồm website, ứng dụng di động và backend dùng chung
PostgreSQL. Từ 2026-11-27 có thêm quản trị, thống kê truy cập và bản đồ bảo tàng
([Phụ lục A](docs/PRD.md#phụ-lục-a--phạm-vi-bổ-sung-2026-11-27)).

## Chạy nhanh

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
# VITE_DEMO_MODE=false; VITE_API_URL trỏ backend
npm run dev
```

Kiểm tra `http://localhost:3000/api/health`; khi backend và database đều `ok`,
mở `http://localhost:5173`. Web có:
- `/admin/login` - Trang đăng nhập admin (dùng tài khoản demo)
- `/admin/analytics` - Biểu đồ thống kê lượt truy cập
- `/map` - Bản đồ bảo tàng công khai

Mặc định `VITE_DEMO_MODE=false`, web sẽ gọi API thật từ backend.

### Mobile

```bash
cd mobile
npm install
cp .env.example .env.local
# EXPO_PUBLIC_API_URL=http://<IP-LAN>:3000; EXPO_PUBLIC_DEMO_MODE=false
npm start
```

Quét QR của Expo bằng **Expo Go**; điện thoại và máy tính cùng Wi-Fi.
Tab **Bản đồ** vẽ 3 tầng, 13 khu và 25 ghim.

### Fallback database local

```bash
bash backend/scripts/setup-local-db.sh
podman exec studyhub-postgres pg_isready -U postgres -d studyhub
```

## Chế độ demo offline

Đặt `VITE_DEMO_MODE=true` (web) hoặc `EXPO_PUBLIC_DEMO_MODE=true` (mobile). Dùng
25 mục mẫu trong `shared/demoArtifacts.ts` và bản đồ trong
`shared/demoMuseumMap.ts`. Chỉ để trình bày giao diện, không chứng minh DB đã kết nối.

## Cách dùng

### Trang chính (Khách thông thường)
1. Vào **Hiện vật**, tìm theo tên tiếng Việt hoặc tiếng Anh.
2. Mở hiện vật để xem chi tiết.
3. Chọn ngôn ngữ ở đầu trang; lựa chọn được ghi nhớ.
4. Bấm **Nghe thuyết minh** để phát, tạm dừng, tiếp tục hoặc dừng.
5. Mở **Bản đồ** để xem khu vực và ghim; danh sách bên dưới nhóm theo khu.

### Truyền quản trị (Admin)
6. **Vào `/admin/login` bằng tài khoản demo**:
   - **Email**: `admin@disan.local`
   - **Mật khẩu**: `Admin@12345`
   - Sau đăng nhập thành công, sẽ chuyển hướng đến `/admin`

7. **Trang `/admin` có các tính năng**:
   - **Dashboard**: Xem danh sách toàn bộ hiện vật (kể cả đang ẩn)
   - **Thêm hiện vật**: `/admin/artifacts/new` - nhập tên, slug, chọn khu, nhập 5 bản dịch
   - **Sửa hiện vật**: `/admin/artifacts/:id/edit` - sửa thông tin và vị trí bản đồ
   - **Xóa hiện vật**: Có hộp thoại xác nhận; xóa vĩnh viễn và xóa bản dịch liên quan (cascade)
   - **Quản trị bản dịch**: `/admin/artifacts/:id/translations/:language` - sửa title/summary/content cho mỗi ngôn ngữ
   - **Bản đồ**: Gán zone_id, map_x, map_y cho hiện vật
   - **Analytics**: `/admin/analytics/summary?days=30` - xem tổng lượt xem, top hiện vật
   - **Ghi nhận lượt view**: POST `/api/analytics/pageview` từ trang công cộng (không lưu IP/cookie)

8. **QR Code**: Tại mỗi hiện vật, URL ổn định là `/artifacts/<slug>` có thể in QR để quét mở trang chi tiết.

URL hiện vật: `http://localhost:5173/artifacts/<slug>`; thêm `?lang=en` để mở sẵn ngôn ngữ. QR in tại hiện vật luôn trỏ URL web này.


## Cấu trúc repository

| Thư mục | Vai trò |
| --- | --- |
| `web/` | Website React + Vite + TypeScript (admin, analytics, map). |
| `mobile/` | Ứng dụng React Native + Expo (6 tab, gồm Bản đồ). |
| `backend/` | REST API Express + PostgreSQL/Supabase. |
| `shared/` | Kiểu dữ liệu và dữ liệu demo dùng chung. |
| `docs/` | PRD, kế hoạch, báo cáo kiểm thử và bằng chứng QA. |

## Kiểm thử

```bash
cd backend && npm test && npm run build    # 58 test
cd web && npm test && npm run build        # 102 test
cd mobile && npm run typecheck && npm run lint
```

Mobile cần kiểm thử thêm trên máy thật theo
[mobile/docs/MOBILE-TEST-CHECKLIST.md](mobile/docs/MOBILE-TEST-CHECKLIST.md); các
mục chưa có thiết bị được ghi `Blocked`, không đánh pass giả.

## Tài liệu

- [PRD](docs/PRD.md) — yêu cầu, Phụ lục A, tiêu chí AC-19…AC-28.
- [Kế hoạch hoàn thiện](docs/TASKS.md) — trạng thái P0–P9.
- [Kế hoạch bổ sung](docs/KE-HOACH-ADMIN-MAP-THONG-KE.md) — admin, thống kê, bản đồ.
- [Bằng chứng P8-02](docs/qa/P8-02-supplemental-evidence.md) — AC-19…AC-28, ảnh web, mục Blocked.
- [Báo cáo/vấn đáp](docs/BAO-CAO-DO-AN.md) — kịch bản demo.
- [Tổng hợp QA](docs/qa/README.md) — các báo cáo kiểm thử.
- [Hướng dẫn database](backend/src/db/README.md) — schema, seed, kiểm tra an toàn.

## Triển khai

- **Backend:** Render/Railway, root `backend`; biến `DATABASE_URL`, `ADMIN_JWT_SECRET`, `CORS_ORIGINS`, `NODE_ENV=production` từ secret store. Cloud TTS fallback mặc định dùng Google Translate TTS proxy, không cần key; có thể đổi sang Azure qua `TTS_PROVIDER=azure`, `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`.
- **Web:** Vercel, root `web`; biến `VITE_API_URL`, `VITE_PUBLIC_URL`, `VITE_DEMO_MODE=false`.
- **Database:** Supabase non-production; chạy `npm run setup:supabase` một lần, sau đó gọi `/api/health` trước demo.

## Ghi chú dữ liệu

Bộ dữ liệu hiện có 25 mục (14 hiện vật và 11 chủ đề trưng bày) tham khảo Bảo
tàng Chứng tích Chiến tranh, mỗi mục có 5 bản dịch nháp. Nguồn ảnh đã được chủ
dự án xác nhận quyền dùng trong `backend/src/db/image-sources.json`; bản dịch vẫn
cần biên tập viên đối chiếu trước khi công bố. 30 ngày đầu của biểu đồ analytics
là dữ liệu seed. Chi tiết đối chiếu ngày 30/11 xem
[P8-05](docs/qa/P8-05-data-docs-sync-2026-11-30.md).

## Sự cố thường gặp

| Hiện tượng | Cách xử lý |
| --- | --- |
| `database: unavailable` | Kiểm tra `DATABASE_URL` pooler/TLS trong `backend/.env` và project Supabase đã duyệt; fallback thì `podman start studyhub-postgres`. |
| Web báo lỗi tải dữ liệu | Kiểm tra `VITE_DEMO_MODE=false` và backend đang chạy ở `VITE_API_URL`. |
| `/admin/login` trả 401 | Đối chiếu `ADMIN_EMAIL`/`ADMIN_PASSWORD` từ `.env` (mặc định: `admin@disan.local` / `Admin@12345`); chạy lại `npm run seed:admin` để tạo lại tài khoản nếu cần. |
| Điện thoại không gọi được API | Dùng IP LAN thay cho `localhost`, mở firewall cho cổng 3000. |
| Bản đồ mobile trống | Kiểm tra `EXPO_PUBLIC_DEMO_MODE=false` và `EXPO_PUBLIC_API_URL`; demo mode dùng dữ liệu cục bộ. |
| Không nghe tiếng | Kiểm tra âm lượng, gói voice OS, quyền phát audio. Nếu web dùng fallback đám mây thì cần internet; thử Chrome/Edge. |
