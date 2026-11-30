# P9 — Tối ưu tốc độ và nén codebase (2026-11-30)

## 1. Mục tiêu và cách đo

- Tốc độ: **mục tiêu thực tế đo được**, không nhận mệnh giá “x100” cho mọi luồng.
- Codebase: dòng nguồn `*.ts/*.tsx` trong `web/src`, `backend/src`, `mobile/src`,
  `shared`, **trừ** `*.test.*` và `*.d.ts`; đo bằng
  [`source-loc.mjs`](./scripts/source-loc.mjs).
- Ngưỡng nghiệm thu: không mất export/hành vi; web 100 test, backend 58 test,
  mobile typecheck/lint, browser E2E 13 case và API 36 case vẫn phải đạt. Không commit.

> Không tạo thêm dependency. `playwright-core`/Chromium vẫn cài ngoài repo như P8-06.

## 2. Kết quả nguồn

| Nhóm | Trước | Sau | Giảm | Tỷ lệ |
| --- | ---: | ---: | ---: | ---: |
| `web/src` | 5.566 | 3.838 | 1.728 | 31,0% |
| `backend/src` | 2.019 | 1.384 | 635 | 31,5% |
| `mobile/src` | 5.745 | 3.925 | 1.820 | 31,7% |
| `shared` | 1.616 | 596 | 1.020 | 63,1% |
| **Tổng** | **14.946** | **9.743** | **5.203** | **34,8%** |

Bằng chứng: [`P9-source-loc.json`](./evidence/P9-source-loc.json).

Kỹ thuật chính: dữ liệu bản dịch/khu/bản đồ/i18n đổi sang tuple + map; gom
validation và mapping SQL→DTO; helper request/state dùng lại; trích
`AsyncStates`/`useApiRequest`; rút gọn JSX nhưng giữ nguyên id DOM, `aria-label`,
class CSS, route, text và shape API.

**Chưa đạt 50%.** Để xuống 7.473 dòng cần cắt thêm ~2.270 dòng. Phần còn lại chủ
yếu là nội dung 125 bản dịch, 130 key i18n, màn hình Expo (không có test hành vi
tự động) và JSX đã được rút gọn một lần. Ép thêm sẽ phải xóa nội dung hoặc sửa
mobile không có test bắt regression — mình không làm vì vi phạm điều kiện “không
mất tính năng, không lỗi”. Có thể tiếp tục riêng từng màn nếu bạn chấp nhận rủi ro đó.

## 3. Tốc độ đo được

### 3.1. Hàm dùng chung

So sánh trực tiếp bản `HEAD` và bản working tree trong cùng tiến trình, 2.000 lần
mỗi case ([`P9-shared-benchmark.json`](./evidence/P9-shared-benchmark.json)):

| Hàm | Trước | Sau | Tỷ lệ |
| --- | ---: | ---: | ---: |
| `getDemoArtifacts(vi, "A-1")` | 15,95 µs | 10,49 µs | x1,52 |
| `getDemoArtifact()` cho 25 slug | 13,66 µs | 10,84 µs | x1,26 |
| `getDemoMuseumMap(vi)` | 9,55 µs | 7,46 µs | x1,28 |
| `groupMapArtifacts(map)` | 7,49 µs | 8,59 µs | x0,87 (nhiễu) |

Dữ liệu export và kết quả hàm so sánh `JSON.stringify` **giống hệt** bản gốc
(25 mục, 5 ngôn ngữ, thứ tự key giữ nguyên). Không phải đo API/mạng.

### 3.2. API cache

Thêm cache read-only TTL 2 giây trong route (`read-cache.ts`), **invalidate ngay**
khi admin tạo/sửa/xóa/đổi trạng thái/xuất bản bản dịch. Load cùng key đồng thời
chỉ gọi DB một lần. Script: [`benchmark-api.mjs`](./scripts/benchmark-api.mjs).

| Endpoint | Local cold → warm p50 | Supabase non-prod cold → warm p50 |
| --- | --- | --- |
| `/api/artifacts?lang=vi` | 62,11 → 2,11 ms (x29) | 155,51 → 2,23 ms (x70) |
| `/api/artifacts/a-1-skyraider?lang=vi` | 4,29 → 1,61 ms (x2,7) | 96,42 → 1,66 ms (x58) |
| `/api/museum/map?lang=vi` | 15,07 → 2,21 ms (x6,8) | 750,28 → 2,00 ms (x375) |
| `/api/museum/zones` | 2,72 → 1,78 ms (x1,5) | 110,34 → 1,66 ms (x66) |

Evidence: [local](./evidence/P9-api-cache-local.json) ·
[Supabase non-prod](./evidence/P9-api-cache-supabase.json) ·
[5 test cache](../../backend/src/services/read-cache.test.ts).

Đây là tốc độ **cache hit**; cold read vẫn phải truy vấn DB (Supabase ~100–750 ms).
Số liệu cold lần đầu cũng gồm warm-up JIT/kết nối, không phải thời gian DB thuần.
Backend cùng máy đo; **không phải production, không phải mạng di động/thiết bị thật**.
Xem thêm giới hạn trong [P8-06](./P8-06-e2e-25-items.md#5-supabase-non-production-và-độ-trễ-mạng).

### 3.3. Bundle web

Production build `VITE_DEMO_MODE=false` (cùng cấu hình P8-06):

| | Trước | Sau |
| --- | ---: | ---: |
| Tổng `assets` | 327.509 byte | 318.333 byte (−2,8%) |

Evidence: [`P9-bundle.json`](./evidence/P9-bundle.json). Trong quá trình refactor
bundle có lúc tăng lên 348 KB do `new Map` ở top-level làm Rollup không tree-shake
được dữ liệu demo; đã sửa bằng index lazy và annotation `/* @__PURE__ */`, rebuild
và đo lại như bảng trên.

## 4. Nghiệm thu toàn dự án

Script [`full-check.mjs`](./scripts/full-check.mjs) →
[`P9-full-check.json`](./evidence/P9-full-check.json): **7/7 hạng mục đạt**.

| Hạng mục | Kết quả |
| --- | --- |
| `web: npm test` | 17 file / **100 test** đạt |
| `web: npm run build` | đạt |
| `backend: npm test` | 20 suite / **58 test** đạt (thêm 5 test cache) |
| `backend: npm run build` | đạt |
| `mobile: npm run typecheck` | đạt |
| `mobile: npm run lint` | đạt |
| `git diff --check` | sạch |

Ngoài ra:

- Browser E2E: **13/13** với production build, demo mode tắt, 0 `pageerror` —
  [`P9-browser.json`](./evidence/P9-browser.json), 13 ảnh trong [`P9/`](./evidence/P9/).
  Case WEB-25-10 tạo/xuất bản/xóa hiện vật tạm vẫn chạy đúng sau khi thêm cache,
  chứng tỏ invalidation hoạt động.
- API 25 mục: **36/36** trên DB local và **36/36** read-only trên Supabase non-prod —
  [`P9-api-local.json`](./evidence/P9-api-local.json),
  [`P9-api-supabase-nonprod.json`](./evidence/P9-api-supabase-nonprod.json).

## 5. Giới hạn

- Không có bằng chứng production, thiết bị Android/iOS thật, camera QR,
  `expo-speech`, TalkBack/VoiceOver/NVDA/Orca; các mục đó giữ `Blocked` như P8-06.
- Mobile không có test hành vi tự động; typecheck/lint đạt nhưng không thay smoke
  test tay trên thiết bị.
- Micro-benchmark là hàm thuần trong process; tỷ lệ x0,87 của `groupMapArtifacts`
  nằm trong nhiễu đo, không được tính là cải tiến.
- Mọi thay đổi nằm ở working tree, chưa commit.
