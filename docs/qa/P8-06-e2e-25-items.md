# P8-06 — Kịch bản E2E cho bộ dữ liệu 25 mục (2026-11-30)

- **Mục tiêu:** thay thế số liệu `8 hiện vật / 40 bản dịch / 7 khu` trong bộ E2E cũ
  ([P3-01](./P3-01-e2e.md)) bằng kịch bản khớp dữ liệu hiện tại: **25 mục, 125 bản
  dịch, bản đồ 3 tầng/13 khu**, kèm TTS fallback.
- **Trạng thái:** API local **36/36**, Supabase **non-production** **36/36**
  (chỉ đọc), browser Chromium **13/13**. Thiết bị thật và production vẫn `Blocked`.
- **Bằng chứng:** [API local](./evidence/P8-06-25-items-api.json) ·
  [Browser](./evidence/P8-06-browser.json) ·
  [Supabase non-prod](./evidence/P8-06-supabase-nonprod.json) ·
  [Độ trễ](./evidence/P8-06-network-performance.json)
- **Script:** [`verify-25-items.mjs`](./scripts/verify-25-items.mjs) ·
  [`browser-e2e.mjs`](./scripts/browser-e2e.mjs) ·
  [`measure-api-latency.mjs`](./scripts/measure-api-latency.mjs)

> API local chạy trên PostgreSQL trong container `studyhub-postgres`. API Supabase
> chỉ đọc qua project **non-production** đã khai báo trong `backend/.env`; không
> gọi `--reset`, không sửa dữ liệu live, không ghi connection string/token vào
> evidence. Browser chạy production build với demo mode TẮT trên DB local; riêng
> WEB-25-10 tạo rồi xóa hiện vật tạm ngay trong DB local.

## 1. Chạy lại script API-level

### 1.1. Chuẩn bị database local sạch (khuyến nghị)

```bash
cd backend
podman start studyhub-postgres                 # nếu container đang tắt
podman exec -i studyhub-postgres createdb -U postgres studyhub_p806
DB_NAME=studyhub_p806 ./scripts/setup-local-db.sh
```

Script áp dụng `schema.sql`, toàn bộ `migrate-*.sql`, `seed.sql`, ảnh đã duyệt và
`seed-map.sql`. Kết quả kỳ vọng: `25 artifacts / 25 published / 125 translations`,
`0` ảnh placeholder trong số đã xuất bản, `3` tầng, `13` khu, `0` mục chưa có tọa độ.

### 1.2. Chạy backend và script

```bash
cd backend
DATABASE_URL='postgresql://postgres:<DB_PASSWORD>@127.0.0.1:5432/studyhub_p806' \
  PORT=3100 npx tsx src/server.ts
```

```bash
# ở root repo
node docs/qa/scripts/verify-25-items.mjs \
  --base-url=http://127.0.0.1:3100 --strict-count --check-tts
```

Tham số:

| Tham số | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `--base-url` / `API_BASE_URL` | `http://127.0.0.1:3000` | URL backend cần kiểm tra |
| `--out` / `EVIDENCE_OUT` | `docs/qa/evidence/P8-06-25-items-api.json` | File evidence JSON |
| `--strict-count` | tắt | Coi slug published ngoài bộ 25 là lỗi (không chỉ cảnh báo) |
| `--check-tts` | tắt | Gọi thử `/api/tts/:slug` — cần internet khi dùng provider Google |

Với Supabase non-production, chạy `npm run setup:supabase` theo
[README database](../../backend/src/db/README.md), trỏ `API_BASE_URL` tới backend
đã cấu hình `DATABASE_URL` tương ứng. Không dán project ref hay secret vào lệnh.

## 2. Những gì script kiểm tra

| Nhóm | Số case | assertion chính |
| --- | --- | --- |
| Health | 1 | `/api/health` = 200, `status=ok`, database `ok` |
| Danh sách | 5 | 5 ngôn ngữ đều trả đủ 25 slug, không trùng, tiêu đề/tóm tắt/ảnh không rỗng |
| Chi tiết | 25 | Mỗi slug × 5 ngôn ngữ = **125 request**: bản dịch đúng ngôn ngữ, đủ `title/summary/content`, `available_languages` đủ 5, ảnh không còn `placehold.co` |
| Bản đồ | 2 | 3 tầng, 2 cổng, 9 tiện ích, 13 khu đánh số 1–13; 25 ghim khớp slug, tọa độ trong `1000 × 600`, `unplaced_artifacts` rỗng |
| Zones | 1 | `/api/museum/zones` trả 13 khu có `floor_id` hợp lệ |
| Tìm kiếm | 1 | Tìm `A-1` trả cùng slug dù giao diện `vi` hay `ja` |
| TTS | 1 (tùy chọn) | `/api/tts/a-1-skyraider?lang=vi` trả `audio/mpeg`, > 1000 byte |

Mỗi case lưu `pass`, `detail` (status, danh sách slug thiếu/thừa, lỗi theo từng
ngôn ngữ…). Script thoát `1` nếu có ít nhất một case fail.

## 3. Kết quả đã chạy

| Hạng mục | Giá trị |
| --- | --- |
| Node | v22.23.1 |
| Database | `studyhub_p806b` (PostgreSQL 16 local, dựng mới bằng `setup-local-db.sh`) |
| Backend | Express local tại `127.0.0.1:3100` |
| Lệnh | `node docs/qa/scripts/verify-25-items.mjs --base-url=http://127.0.0.1:3100 --strict-count --check-tts` |
| Kết quả | **36/36 case đạt**, 0 lỗi, 0 cảnh báo |
| Dữ liệu | 25 published / 125 translations / 0 placeholder / 3 tầng / 13 khu / 0 chưa đặt vị trí |
| TTS | HTTP 200, `audio/mpeg`, audio trả về thành công qua Google proxy |

Lần đầu chạy trên database local **cũ** từng fail 9 case (8 ảnh placeholder, 8 mục
chưa có vị trí, 8 slug thừa). Đó là dữ liệu tồn dư từ các seed trước, không phải
lỗi của bộ 25 mục; chạy lại trên database dựng mới với `--strict-count` thì đạt.
Báo cáo lịch sử vẫn giữ nguyên, không ghi đè.

## 4. Browser E2E — đã chạy 13/13

Chạy bằng Chromium 159 headless, production build của Vite, `VITE_DEMO_MODE=false`,
`VITE_API_URL=http://127.0.0.1:3100`. Bằng chứng:
[`evidence/P8-06-browser.json`](./evidence/P8-06-browser.json) và 13 ảnh chụp trong
[`evidence/P8-06/`](./evidence/P8-06/). `pageErrors` rỗng.

```bash
# từ backend/: chạy backend với DB local studyhub_p806b (đã seed admin/analytics)
DATABASE_URL='postgresql://postgres:<DB_PASSWORD>@127.0.0.1:5432/studyhub_p806b' \
  CORS_ORIGINS='http://127.0.0.1:4173' PORT=3100 npx tsx src/server.ts

# từ web/: build production ra thư mục riêng rồi preview
VITE_API_URL='http://127.0.0.1:3100' VITE_PUBLIC_URL='http://127.0.0.1:4173' \
  VITE_DEMO_MODE='false' npx vite build --outDir /tmp/opencode/qa-web-dist --emptyOutDir
npx vite preview --outDir /tmp/opencode/qa-web-dist --host 127.0.0.1 --port 4173

# từ root repo: cần playwright-core + Chromium có sẵn
npm install --prefix /tmp/qa-harness playwright-core
PLAYWRIGHT_CORE_PATH=/tmp/qa-harness/node_modules/playwright-core \
  CHROMIUM_PATH=/path/to/chrome node docs/qa/scripts/browser-e2e.mjs
```

| ID | Kết quả | Dữ liệu ghi trong evidence |
| --- | --- | --- |
| WEB-25-01 | Đạt | `/artifacts?lang=vi` (không phải `/` vì trang chủ chỉ hiện mục đã xem): 25 thẻ, 25 ảnh, 0 placeholder |
| WEB-25-02 | Đạt | 25 mục ở `vi/en/zh/ja/ko`; URL `?lang=` đổi theo select |
| WEB-25-03 | Đạt | 3 slug × 5 ngôn ngữ = 15 trang, `.detail-content[lang]` đúng |
| WEB-25-04 | Đạt | Tìm `A-1` lúc giao diện tiếng Hàn vẫn trả `a-1-skyraider` |
| WEB-25-05 | Đạt | 3 tầng, 13 khu, 2 cổng, 9 tiện ích, **25 ghim/25 slug** |
| WEB-25-06 | Đạt | 3 ghim khớp `x/y` từ `/api/museum/map`, click vào đúng slug |
| WEB-25-07 | Đạt (mô phỏng) | `SpeechSynthesis` giả trong Chromium: `playing → paused → playing`, đổi ngôn ngữ gọi `cancel()` |
| WEB-25-08 | Đạt | Xóa `speechSynthesis`: request `/api/tts/...` trả 200 `audio/mpeg`, audio phát được |
| WEB-25-09 | Đạt | Chặn request đầu, hiện lỗi rồi bấm Thử lại tải được chi tiết |
| WEB-25-10 | Đạt | Tạo hiện vật tạm, **đảo trạng thái hai chiều** (schema mặc định `is_published=TRUE`), verify list/map, rồi xóa; API trở lại 25 mục |
| WEB-25-11 | Đạt | Biểu đồ 30 cột → 7 cột, còn ghi chú 30 ngày đầu là seed |
| WEB-25-12 | Đạt | 5 viewport × 3 route = 15 lần, không tràn ngang, 0 `pageerror` |
| WEB-25-13 | Đạt | Tab tới link danh sách/ghim/nút nghe; nhãn và viền focus (`outline`/`box-shadow`) đúng. Chưa phải screen reader thật |

Lần chạy đầu từng fail WEB-25-05 vì **27 ghim cho 25 slug**: hiện vật ở
`zone-5` (kind `service`) bị gom vào nhóm "Các khu vực khác" rồi vẽ lại trên cả
ba tầng. Đã sửa trong `shared/mapGroups.ts`, thêm regression test
`web/src/utils/mapGroups.test.ts`, build lại và chạy lại thành công. Chi tiết ở
[mục 7](#7-lỗi-phát-hiện-và-đã-sửa).

## 5. Supabase non-production và độ trễ mạng

### 5.1. Đối chiếu Supabase non-production (chỉ đọc)

Backend chạy với `DATABASE_URL` từ `backend/.env` (host Supabase, project ref được
guard bởi `setup-supabase.ts`, `NODE_ENV != production`) tại `127.0.0.1:3101`.
Chạy cùng script API nhưng **không reset, không ghi**:

```bash
node docs/qa/scripts/verify-25-items.mjs \
  --base-url=http://127.0.0.1:3101 --strict-count --check-tts \
  --out=docs/qa/evidence/P8-06-supabase-nonprod.json
```

Kết quả: **36/36 case đạt**, 0 lỗi, 0 cảnh báo; 25 published, 125 bản dịch, 0
slug thừa, TTS 200 `audio/mpeg`. Bằng chứng:
[`P8-06-supabase-nonprod.json`](./evidence/P8-06-supabase-nonprod.json). Đây là
project demo **non-production**, không phải production.

### 5.2. Độ trễ API thật (không throttle/mock)

Script [`measure-api-latency.mjs`](./scripts/measure-api-latency.mjs) gọi mỗi
endpoint 7 lần sau 1 lần warmup, đọc toàn bộ response. Bằng chứng:
[`P8-06-network-performance.json`](./evidence/P8-06-network-performance.json).

| Endpoint | Local p50 / p95 | Supabase non-prod p50 / p95 |
| --- | --- | --- |
| `/api/health` | 2.61 / 3.75 ms | 107.13 / 109.72 ms |
| `/api/artifacts?lang=vi` | 2.81 / 3.71 ms | 109.78 / 112.03 ms |
| `/api/artifacts/a-1-skyraider?lang=vi` | 2.14 / 2.33 ms | 110.52 / 116.14 ms |
| `/api/museum/map?lang=vi` | 3.26 / 5.70 ms | 106.80 / 108.72 ms |
| `/api/museum/zones` | 2.04 / 2.55 ms | 107.18 / 109.40 ms |

Đây là mạng internet thật tới project non-production, nhưng backend vẫn đặt cùng
máy đo. Không có số liệu production, không đo trên mạng di động/thiết bị thật,
không đo thời gian render trình duyệt; vì vậy không dùng bảng này để thay P2-05.

## 6. Thiết bị thật / camera / TTS native / screen reader — Blocked

Không thể thay bằng Chromium headless: máy không có `adb`/`xcrun`/emulator điều
khiển Android/iOS, và `expo-speech`, camera QR hay TalkBack/VoiceOver/NVDA/Orca
cần thiết bị thật. Giữ nguyên trạng thái `Blocked` trong
[MOBILE-TEST-CHECKLIST](../../mobile/docs/MOBILE-TEST-CHECKLIST.md).

| ID | Kỳ vọng cần kiểm chứng trên máy |
| --- | --- |
| MOB-20 | Tab **Bản đồ** hiện 3 tầng/13 khu/25 ghim theo ngôn ngữ đã chọn |
| MOB-24 | Demo mode trả cùng cấu trúc `shared/demoMuseumMap.ts`; bật lại API thật vẫn 25 ghim |
| MOB-21 | Chạm ghim mở đúng chi tiết hiện vật |
| QR/thật | Quét mã QR in ra từ URL thật, mở đúng slug |
| TTS thật | `expo-speech` đọc được 5 ngôn ngữ hoặc báo lỗi rõ ràng |
| A11y thật | TalkBack/VoiceOver đọc nhãn khu, ghim, nút nghe |

## 7. Lỗi phát hiện và đã sửa khi dựng kịch bản

| Lỗi | Triệu chứng | Cách sửa |
| --- | --- | --- |
| Migration 29/11 gán `zone_id` trước khi có khu 3 tầng | `setup-local-db.sh` dừng với FK `zone-10 không tồn tại` | Thêm điều kiện `EXISTS` theo khu trong `migrate-2026-11-29-add-exhibition-topics.sql` và `add-scraped-artifacts.sql`; `seed-map.sql` là nguồn gán vị trí cuối cùng |
| `seed.sql` có `',)` và thiếu dấu phẩy ở 55 dòng cuối | `syntax error at or near ")"`, không seed được database mới | Sửa cú pháp các tuple bản dịch; giữ nguyên nguyên tắc `ON CONFLICT DO NOTHING` |
| Migration ảnh chạy trước khi `seed.sql` chèn bản nháp | Database mới vẫn có 8 ảnh `placehold.co` dù đã có migration ảnh | `setup-local-db.sh` và `setup-supabase.ts` apply lại 2 migration ảnh sau khi seed |
| Map gom nhầm hiện vật trong khu `service` | WEB-25-05 đếm **27 ghim cho 25 slug**; `chu-de-khat-vong-hoa-binh` ở `zone-5` bị vẽ lại trên ba tầng | `shared/mapGroups.ts` gom theo mọi khu đã biết, group `null` chỉ vẽ tầng đầu trong `MuseumMapPage.tsx`; thêm `web/src/utils/mapGroups.test.ts` |

Có thể kiểm tra cú pháp seed bằng `psql -v ON_ERROR_STOP=1 < backend/src/db/seed.sql`
trên database local; script setup đã làm điều này và chạy lại nhiều lần an toàn.

## 8. Giới hạn

- Script kiểm tra **shape và nội dung** qua API, không đánh giá chất lượng bản
  dịch hay quyền ảnh; 125 bản dịch vẫn là nháp cần biên tập viên duyệt.
- TTS được kiểm chứng ở mức HTTP 200 + có audio (API) và luồng fallback trong
  Chromium (WEB-25-08). WEB-25-07 dùng `SpeechSynthesis` mô phỏng; chất lượng
  giọng và `expo-speech` trên thiết bị thật chưa đánh giá.
- Supabase đã đối chiếu là **non-production**. Không có bằng chứng production,
  không đo production/mạng di động, không có thiết bị thật/camera QR/screen reader
  thật. Các mục P2/P3 liên quan giữ nguyên `Blocked`.
- Báo cáo QA cũ ([P3-01](./P3-01-e2e.md), [P8-04](./P8-04-final-verification-2026-11-29.md))
  giữ số liệu tại thời điểm chạy; không dùng chúng để thay kết quả P8-06.
