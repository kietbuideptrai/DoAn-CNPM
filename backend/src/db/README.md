# Database: schema, seed và kiểm tra

Database chuẩn của dự án là **Supabase PostgreSQL non-production**. Backend kết
nối qua `DATABASE_URL` (pooler, TLS). Không dán connection string, project ref,
anon key hay mật khẩu vào chat, log, ảnh chụp hoặc commit. Podman local chỉ là
phương án dự phòng.

## Supabase (chuẩn)

1. Xác nhận project là **non-production** và đối chiếu project ref/host pooler
   với project đã duyệt. Nếu không khớp, dừng lại.
2. Điền `DATABASE_URL` từ secret store vào `backend/.env`; dùng
   `sslmode=verify-full`. Không dùng `SUPABASE_ANON_KEY` cho backend/admin.
   Nếu Node.js không tin cậy root CA, tải certificate từ **Supabase Dashboard →
   Database → SSL Configuration → Download Certificate**, lưu ở
   `backend/certs/supabase-root.pem`, rồi đặt
   `DATABASE_SSL_CA=certs/supabase-root.pem`. Cấu hình CA vẫn kiểm tra hostname
   và xác thực chain; không tắt TLS verification.
3. Chạy `npm run setup:supabase` từ `backend/`. Script dùng client `pg`, không
   cần cài `psql`, và chạy theo thứ tự `schema.sql` → `seed.sql` → `seed-map.sql`
   → migration còn thiếu → `seed-map.sql` → seed admin → seed analytics. Nếu
   chạy thủ công bằng SQL Editor/`psql`, phải giữ đúng thứ tự này; chỉ chạy
   `seed-publish.sql` trên database mới hoặc sau reset đã xác nhận.

   `schema_migrations` lưu tên và SHA-256 của migration đã apply. Migration đã
   ghi nhận không được sửa; nếu cần đổi schema phải tạo file migration mới.
   Database cũ chưa có ledger được baseline mà không chạy lại migration dữ liệu.

4. `seed.sql` chỉ thêm bản ghi còn thiếu, không ghi đè tên, ảnh, trạng thái xuất
   bản hay bản dịch. `seed-map.sql` đồng bộ metadata **3 tầng, 13 khu** theo
   `shared/demoMuseumMap.ts`, chuyển vị trí từ các zone cũ và chỉ gán tọa độ seed
   khi hiện vật chưa có cặp tọa độ hợp lệ. Tọa độ do admin chỉnh được giữ nguyên.
5. `npm run seed:admin` chỉ tạo tài khoản nếu email chưa tồn tại.
   `npm run seed:analytics` tạo 30 ngày dữ liệu deterministic trong transaction,
   bỏ qua nếu bảng đã có dữ liệu; `--force` chỉ chấp nhận target Supabase
   non-production đã đối chiếu. `setup:supabase` đã gồm cả hai bước.
6. Kiểm tra bằng các file `verify-*.sql` (chỉ đọc) và gọi `/api/health`,
   `/api/languages`, `/api/artifacts?lang=vi`, `/api/museum/map`.

Không chạy schema/migration/seed trên database production hoặc project chưa được
xác nhận. Dùng `npm run setup:supabase` (`--seed-only` nếu đã có schema) thay cho
việc gọi từng lệnh `psql`; script tự đối chiếu project ref/host/user/TLS.

## Local dự phòng (Podman)

```bash
bash backend/scripts/setup-local-db.sh
```

Script dựng container `studyhub-postgres`, áp dụng schema/seed/migration theo
thứ tự phụ thuộc và nạp 3 tầng/13 khu/25 vị trí. Chỉ database local mới được
xuất bản 25 mục demo; dữ liệu cũ giữ nguyên trạng thái và tọa độ hợp lệ. Đối
chiếu slug hiện hành trong `src/db/seed-map.sql` trước khi dùng. Không coi kết
quả local là dữ liệu nghiệm thu.

## Tài khoản quản trị

Admin web dùng `POST /api/admin/auth/login` và gửi token ở header
`Authorization: Bearer <token>` cho các API `/api/admin/*`. Thiết lập các biến
sau trong `backend/.env` (không commit giá trị thật):

```bash
ADMIN_JWT_SECRET=<chuỗi ngẫu nhiên dài>
ADMIN_EMAIL=admin@disan.local
ADMIN_PASSWORD=<mật khẩu demo>
cd backend && npm run seed:admin
```

`seed:admin` chỉ tạo tài khoản nếu email chưa tồn tại, không ghi đè mật khẩu cũ.
Token có hạn 8 giờ; web tự điều hướng về `/admin/login` khi nhận 401.

## Kiểm tra seed

Dùng các file `verify-seed.sql`, `verify-demo-readiness.sql`,
`verify-demo-seed.sql` (chỉ đọc) và gọi `/api/health`, `/api/languages`,
`/api/artifacts?lang=vi|en|zh|ja|ko`, `/api/museum/map`. Xuất bản riêng từng
slug đã duyệt; không xuất bản hàng loạt dữ liệu chưa rà soát.

## Kiểm tra nhanh

```sql
SELECT COUNT(*) AS artifacts, COUNT(*) FILTER (WHERE is_published) AS published
FROM artifacts;

SELECT language_code, COUNT(*)
FROM artifact_translations
GROUP BY language_code
ORDER BY language_code;

SELECT COUNT(*) AS zones FROM museum_zones;
SELECT COUNT(*) AS placed_artifacts
FROM artifacts WHERE zone_id IS NOT NULL AND map_x IS NOT NULL;
SELECT COUNT(*) AS pois FROM pois;
```

Bảng `pois` lưu tọa độ GPS (`latitude`, `longitude`) và `radius_meters` (mặc
định 1000). Migration `migrate-2026-12-01-pois.sql` được `setup:supabase` áp dụng
tự động cho database cũ. Việc đếm POI trong bán kính nằm ở service backend, dùng
Haversine; không liên quan đến tọa độ sơ đồ `1000 × 600` của `artifacts`.

Bộ dữ liệu mục tiêu: 25 mục đã xuất bản (14 hiện vật + 11 chủ đề trưng bày có ảnh được xác nhận quyền dùng),
125 bản dịch (25 × 5 ngôn ngữ), 3 tầng/13 khu và 25 mục có tọa độ. Với analytics, kiểm tra bảng `page_views` tồn
tại và có dữ liệu 30 ngày trước khi demo biểu đồ. Ảnh chính thức đã được xác
nhận quyền được áp dụng qua
`migrate-2026-11-29-official-artifact-images.sql`; nguồn ảnh được ghi trong
`image-sources.json`.

Nội dung và nguồn ảnh: [`CONTENT-REVIEW.md`](./CONTENT-REVIEW.md) và
[`image-sources.json`](./image-sources.json).
