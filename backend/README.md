# Backend

REST API Express + TypeScript cho ứng dụng thuyết minh hiện vật. Database chuẩn
là **Supabase PostgreSQL non-production**; backend kết nối qua connection string
pooler có TLS. Podman local chỉ là phương án dự phòng.

> Không commit `DATABASE_URL`, `ADMIN_JWT_SECRET`, `ADMIN_EMAIL`,
> `ADMIN_PASSWORD` hay project ref thật vào repo/chat/log. Đổi secret nếu từng
> bị lộ.

## Kết nối Supabase (chuẩn)

1. Xác nhận project là **non-production** và đối chiếu project ref/host pooler
   với project đã duyệt trước khi chạy bất cứ lệnh ghi nào.
2. Sao chép cấu hình và điền giá trị từ secret store:

   ```bash
   cp .env.example .env
   # DATABASE_URL=... pooler.supabase.com:5432/...?sslmode=verify-full
   # DATABASE_SSL_CA=certs/supabase-root.pem  # optional, downloaded from this project's Database settings
   # ADMIN_JWT_SECRET=...
   # ADMIN_EMAIL=...
   # ADMIN_PASSWORD=...
   npm install
   ```

3. Apply schema, migration và seed demo bằng một lệnh (không cần cài `psql`):

   ```bash
   npm run setup:supabase
   ```

   Script dùng client `pg` có sẵn và đối chiếu project/host trước khi ghi. Thứ tự
   bootstrap là `schema.sql` → `seed.sql` → `seed-map.sql` → migration còn thiếu
   → `seed-map.sql` → seed admin → seed analytics. Trên database mới hoặc sau
   reset, `seed-publish.sql` xuất bản đúng 25 mục demo trước khi seed admin.

   Bảng `schema_migrations` lưu SHA-256 của từng migration đã apply. Script không
   chạy lại migration đã ghi nhận và từ chối nếu file cũ bị sửa; hãy tạo migration
   mới. Database cũ chưa có ledger được baseline mà không chạy lại migration dữ
   liệu. Chạy lại seed giữ nguyên tọa độ hợp lệ do admin chỉnh và trạng thái xuất
   bản hiện có.

4. Dữ liệu demo mới gồm 3 tầng, 13 khu, 25 mục có vị trí, 125 bản dịch và 30
   ngày analytics. `seed.sql` chạy riêng chỉ tạo bản nháp chưa xuất bản; việc
   xuất bản hàng loạt chỉ diễn ra khi setup phát hiện database mới hoặc reset đã
   xác nhận.
5. Chạy API và kiểm tra:

   ```bash
   npm run dev
   curl http://localhost:3000/api/health
   ```

   HTTP 200 với `backend` và `database` đều `ok` nghĩa là backend đã nói
   chuyện được với Supabase. Chi tiết: [`src/db/README.md`](./src/db/README.md).

Nếu Node.js báo `self-signed certificate in certificate chain`, tải root CA của
đúng project trong **Supabase Dashboard → Database → SSL Configuration →
Download Certificate**, lưu thành `backend/certs/supabase-root.pem`, rồi đặt
`DATABASE_SSL_CA=certs/supabase-root.pem` trong `backend/.env`. Backend dùng CA
này nhưng vẫn xác minh hostname và từ chối chứng chỉ không hợp lệ. Không dùng
`sslmode=no-verify`, `rejectUnauthorized: false` hoặc tắt kiểm tra TLS.

Backend dùng quyền PostgreSQL của connection string, **không** dùng
`SUPABASE_ANON_KEY` hay service role key cho API admin.

### Script setup/reset

Khi đã khai báo `SUPABASE_PROJECT_REF` trong `.env`, chạy một lệnh duy nhất để
apply schema, seed, migration, seed admin và analytics theo thứ tự phụ thuộc:

```bash
npm run setup:supabase
npm run setup:supabase -- --seed-only   # chỉ chạy seed trên project đã có schema
```

Script từ chối nếu host/project ref không khớp, nếu `NODE_ENV=production`, hoặc
nếu thiếu credentials admin. Reset là thao tác phá hủy, chỉ chạy khi thực sự cần:

```bash
CONFIRM_RESET=supabase-non-production npm run setup:supabase -- --reset
```

Script không in connection string hay mật khẩu ra log. `npm run seed:analytics`
bỏ qua nếu `page_views` đã có dữ liệu; `--force` chỉ được chấp nhận khi
`DATABASE_URL` và `SUPABASE_PROJECT_REF` khớp đúng project Supabase non-production
và TLS đang bật. Sau khi chạy, gọi lại `/api/health` để xác nhận `database: ok`.

## Chạy local dự phòng (Podman)

Chỉ dùng khi cần dựng nhanh một database riêng để debug offline:

```bash
bash scripts/setup-local-db.sh
```

Script tạo container `studyhub-postgres`, chạy schema, seed, migration và nạp
3 tầng/13 khu/25 vị trí. Database local mới được xuất bản demo; dữ liệu cũ giữ
nguyên trạng thái và tọa độ hợp lệ. Script này không thay thế Supabase; đối chiếu
slug hiện hành trong `src/db/seed-map.sql` trước khi dùng.

## Biến môi trường

| Biến | Mô tả |
| --- | --- |
| `DATABASE_URL` | Connection string PostgreSQL/Supabase, bật TLS. Không commit giá trị thật. |
| `DATABASE_SSL_CA` | Không bắt buộc; đường dẫn tới root CA PEM của đúng project Supabase khi Node không tin cậy chain mặc định. |
| `SUPABASE_PROJECT_REF` | Bắt buộc cho `setup:supabase` và analytics `--force`; dùng để đối chiếu host/user của project non-production. |
| `CONFIRM_RESET` | Chỉ nhận `supabase-non-production` khi chủ động chạy setup với `--reset`. |
| `PORT` | Cổng API, mặc định `3000`. |
| `CORS_ORIGINS` | Danh sách origin web được phép, cách nhau bằng dấu phẩy. Ở chế độ dev (`NODE_ENV` khác `production`), origin thuộc dải IP nội bộ (LAN) được chấp nhận tự động. |
| `NODE_ENV` | `development` hoặc `production`. |
| `ADMIN_JWT_SECRET` | Secret ký token admin; bắt buộc khi triển khai. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Chỉ dùng cho `npm run seed:admin`; lấy từ secret store. |
| `TTS_PROVIDER` | `google` (mặc định, không cần key/thẻ) hoặc `azure`. |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | Chỉ dùng khi `TTS_PROVIDER=azure`. Không commit giá trị thật. |

## API

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| GET | `/api/health` | Trạng thái backend và database riêng biệt. |
| GET | `/api/languages` | Danh sách ngôn ngữ hỗ trợ. |
| GET | `/api/artifacts?lang=vi&q=tank` | Danh sách hiện vật đã xuất bản. |
| GET | `/api/artifacts/:slug?lang=vi` | Chi tiết và các ngôn ngữ có sẵn. |
| POST | `/api/admin/auth/login` | Đăng nhập admin, trả JWT (issue #9). |
| GET/POST | `/api/admin/artifacts` | Liệt kê/tạo hiện vật; tạo mới ở trạng thái chưa xuất bản (issue #10). |
| GET/PATCH/DELETE | `/api/admin/artifacts/:id` | Chi tiết, sửa từng phần và xóa hiện vật. |
| PUT | `/api/admin/artifacts/:id/translations/:language` | Upsert bản dịch `vi/en/zh/ja/ko`. |
| GET | `/api/museum/zones`, `/api/museum/map?lang=vi` | Khu vực và ghim bản đồ (issue #11). |
| GET | `/api/tts/:slug?lang=vi` | Audio thuyết minh cloud (fallback, có cache). Google là mặc định; Azure dùng khi cấu hình. |
| POST | `/api/analytics/pageview` | Ghi lượt xem ẩn danh (issue #12). |
| GET | `/api/admin/analytics/summary?days=30` | Tổng hợp số liệu cho admin (issue #12). |

`q` tìm không phân biệt hoa/thường trong tên tiếng Việt và tiêu đề tiếng Anh,
độc lập với ngôn ngữ đang hiển thị. Các endpoint bổ sung được theo dõi trong
issue #9–#12.

## Kiểm thử

```bash
npm test                 # chạy toàn bộ test backend, không cần DATABASE_URL
npm run build
npm run typecheck:scripts
```

Nên chạy thêm smoke test với backend đang trỏ Supabase non-production:
`/api/health`, `/api/languages`, `/api/artifacts?lang=vi`, `/api/museum/map`.

## Triển khai

Render hoặc Railway, root directory `backend`:

- Build: `npm ci --include=dev && npm run build`
- Start: `npm start`
- Biến từ secret store: `DATABASE_URL` (Supabase pooler, TLS),
  `ADMIN_JWT_SECRET`, `CORS_ORIGINS`, `NODE_ENV=production`
  (`PORT` do nền tảng cấp). Không dùng anon key ở server.
- Cloud TTS mặc định dùng Google Translate TTS proxy (`TTS_PROVIDER=google`),
  không cần key hay thẻ. Đây là endpoint không chính thức: phù hợp demo, cần
  cân nhắc provider có hợp đồng khi production nghiêm ngặt.
- Nếu có Azure Speech, đặt `TTS_PROVIDER=azure` cùng `AZURE_SPEECH_KEY` và
  `AZURE_SPEECH_REGION` trong secret store.

Gọi `/api/health` trước buổi demo để làm nóng dịch vụ và xác nhận database.
