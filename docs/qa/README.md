# Kết quả kiểm thử — cập nhật 2026-11-30

> Các báo cáo gốc chạy ngày 2026-11-17 với dữ liệu `demo-*`. Từ 2026-11-25,
> database local dùng 8 hiện vật demo xuất từ Supabase và web tắt demo mode;
> các số liệu E2E/responsive/accessibility bên dưới vẫn là bằng chứng lịch sử,
> cần chạy lại trên bộ dữ liệu mới trước khi kết luận nghiệm thu.
>
> **Cập nhật 2026-12-01:** quyết định bỏ ứng dụng di động ngày 2026-11-30 đã bị
> **đảo lại**; `mobile/` (React Native/Expo) được khôi phục và trở lại phạm vi.
> Luồng khách tham quan chính: QR → deep link mở app tại màn hình chi tiết →
> nghe TTS; web giữ vai trò quản trị + dự phòng cho khách chưa cài app. Hai báo
> cáo [P2-03-mobile-device.md](./P2-03-mobile-device.md) và
> [P6-mobile-map-verification.md](./P6-mobile-map-verification.md) đã được khôi
> phục từ backup và là tài liệu nghiệm thu hiện hành (trạng thái giữ nguyên như
> lần chạy cuối, chưa có lần chạy mới). Các ghi chú "đã hủy 2026-11-30" trong
> lịch sử được giữ để truy vết.

Thư mục này ghi lại các công việc kiểm thử trong `docs/TASKS.md` đã thực hiện
trên môi trường local. Kết quả chỉ áp dụng cho cấu hình đã ghi trong từng báo
cáo; không thay thế kiểm thử trên thiết bị thật hoặc nghiệm thu dữ liệu bảo tàng.

## Môi trường chung

| Thành phần | Cấu hình |
| --- | --- |
| Ngày chạy | 2026-11-17 |
| Trình duyệt | Chromium 157.0.8103.78, chế độ headless |
| Hệ điều hành | Linux (Arch Linux) |
| Web | Production build (`npm run build`) chạy bằng `vite preview` tại `127.0.0.1:5173` |
| Backend | Express local tại `127.0.0.1:3000`, kết nối PostgreSQL/Supabase non-production hiện có |
| Dữ liệu | 8 hiện vật `demo-*` trong database; **không phải** dữ liệu nghiệm thu bảo tàng |
| Công cụ | `playwright-core` 1.65.1, `axe-core` 4.10.3, đặt ngoài repo tại `/tmp/opencode/qa-harness` |
| Ghi dữ liệu | Không chạy schema/seed; các kiểm tra database và API chỉ đọc |

## Tổng hợp

| Task | Kết quả | Báo cáo |
| --- | --- | --- |
| P1-03 — Database thật | **Đạt**: 8 hiện vật published, 40 bản dịch, health 200 | [P1-03-database-verification.md](./P1-03-database-verification.md) |
| P2-01 — Web với API thật | **Một phần**: danh sách 8 hiện vật, chi tiết `ja` đúng; còn TTS/fallback/mất mạng | [P2-01-web-real-api.md](./P2-01-web-real-api.md) |
| P2-01 — Responsive web | **Đạt 20/20 case** tại 320/375/390/768/1440 CSS px | [P2-01-responsive.md](./P2-01-responsive.md) |
| P2-02 — Accessibility web | **Một phần**: axe 0 vi phạm, keyboard/zoom/tap target đạt; chưa có screen reader thật | [P2-02-accessibility.md](./P2-02-accessibility.md) |
| P2-03 — Mobile trên thiết bị thật | **Chặn (blocked)**: môi trường không có thiết bị Android/iOS thật; báo cáo khôi phục từ backup 2026-12-01, cần chạy lại khi có thiết bị | [P2-03-mobile-device.md](./P2-03-mobile-device.md) |
| P2-05 — Thời gian tải nội dung | **Một phần**: p95 468 ms trong mô phỏng 4G/CPU 4x; cần đo lại trên thiết bị/mạng thật | [P2-05-performance.md](./P2-05-performance.md) |
| P3-01 — Kiểm thử nghiệm thu xuyên suốt | **Một phần**: web E2E đạt 16/16; luồng QR trên điện thoại thật chưa kiểm thử | [P3-01-e2e.md](./P3-01-e2e.md) |
| P8-04 — Test/build cuối và demo DB sạch (28/11) | **Lịch sử**: test/build/typecheck/lint đạt, demo cơ bản ổn; demo phụ lục A khi đó chưa có mã | [P8-04-final-verification.md](./P8-04-final-verification.md) |
| P5-07 — Test/build web sau gộp P4–P6 | **Đạt**: web 92 test/16 file, backend 23 test, build đều đạt; chưa chụp lại bằng browser thật | [P5-07-web-final-verification.md](./P5-07-web-final-verification.md) |
| P4-04 / P7-02 — Backend map và seed bản đồ | **Đạt (unit/SQL guard)**: 4/4 test; seed khớp `shared/demoMap.ts`; chưa chạy integration Supabase thật | [P4-04-P7-02-backend-map-verification.md](./P4-04-P7-02-backend-map-verification.md) |
| P7-03 — Setup/reset Supabase | **Đạt (guard)**: 4/4 test; có đối chiếu project, thứ tự seed và xác nhận reset; chưa chạy ghi DB thật | [P7-03-supabase-setup-script.md](./P7-03-supabase-setup-script.md) |
| P4/P7 — Chốt backend Supabase (#8–#16) | **Đạt**: backend 45/45, web 92/92, build đạt; đã setup + đối chiếu API trên Supabase non-production | [P4-P7-backend-supabase-final-verification.md](./P4-P7-backend-supabase-final-verification.md) |
| P4-06 — Tài liệu API Supabase-first | **Đạt (tài liệu)**: mẫu request/response và curl có placeholder; JSON hợp lệ; chưa chạy test/build hay gọi API thật | [P4-06-backend-api-documentation.md](./P4-06-backend-api-documentation.md) |
| P6 — Bản đồ mobile (#24–#27) | **Đạt phần tự động/Expo Web**: typecheck/lint/test đạt, map 13 khu/25 hiện vật, chạm ghim mở đúng chi tiết; thiết bị thật/TalkBack/VoiceOver còn blocked; báo cáo khôi phục từ backup 2026-12-01 | [P6-mobile-map-verification.md](./P6-mobile-map-verification.md) |
| P8-01 — Đồng bộ tài liệu (#28) | **Đạt**: PRD A.6, TASKS P0/P3/P8, README Supabase-first và API samples đều khớp code | [P8-01-docs-sync.md](./P8-01-docs-sync.md) |
| P8-02 — Ảnh/bằng chứng bổ sung (#29) | **Đạt phần web/API**: 13 ảnh, JSON AC-19…AC-28, responsive 5 viewport; mobile/screen reader thật Blocked | [P8-02-supplemental-evidence.md](./P8-02-supplemental-evidence.md) |
| P8-04 — Chốt cuối 29/11 (#31) | **Đạt (lịch sử)**: backend 45/45 + build, web 92/92 + build, mobile typecheck/lint; demo admin→map→analytics→xóa chạy được | [P8-04-final-verification-2026-11-29.md](./P8-04-final-verification-2026-11-29.md) |
| P8-05 — Đối chiếu dữ liệu/tài liệu 30/11 | **Đạt (code/docs)**: backend 53/53, web 98/98, mobile typecheck/lint; 25 mục, 3 tầng/13 khu; chưa gọi live DB và thiết bị thật vẫn Blocked | [P8-05-data-docs-sync-2026-11-30.md](./P8-05-data-docs-sync-2026-11-30.md) |
| P8-06 — E2E bộ dữ liệu 25 mục | **Đạt**: API local 36/36, Supabase non-prod 36/36 (chỉ đọc), browser Chromium 13/13, độ trễ API đã đo; thiết bị thật/production vẫn Blocked | [P8-06-e2e-25-items.md](./P8-06-e2e-25-items.md) |
| P9 — Tối ưu tốc độ & nén codebase | **Đạt một phần**: nguồn −34,8% (chưa tới 50%), cache API hit x58–x375 trên Supabase non-prod, bundle −2,8%; full-check 7/7, E2E 13/13, API 36/36 ×2 | [P9-performance-refactor.md](./P9-performance-refactor.md) |
| P10 — Bố cục bản đồ & chú thích gọn | **Đạt**: khung tổng thể 2 cột trên web, chú thích 1–13 đỏ/xanh đồng bộ sang mobile; full-check 7/7 (web 102 test), E2E 13/13, layout 5 viewport, API 36/36; thiết bị thật vẫn Blocked | [P10-map-layout-legend.md](./P10-map-layout-legend.md) |

## Lỗi phát hiện và đã sửa

1. **320 CSS px: cụm chọn ngôn ngữ/cỡ chữ bị cắt bên trái** — `web/src/styles.css`.
   Cụm `.header-preferences` rộng hơn vùng chứa 31 px, làm select ngôn ngữ có
   `left: -11 px`. Đã ẩn nhãn trực quan trên mobile, giảm gap và cho phép xuống
   dòng; kiểm tra lại ở cỡ chữ lớn nhất cũng không còn cắt.
2. **Nhãn `aria-label` trên `div` không có role** — `web/src/App.tsx`.
   `.available-languages` dùng `aria-label` nhưng là `div` không role. Đã thêm
   `role="group"` để nhãn được công bố đúng.
3. **Setup local DB gãy khi chạy lại trên database cũ** — migration 29/11 gán
   `zone_id` trước khi có khu 3 tầng. Đã thêm điều kiện `EXISTS` theo khu, để
   `seed-map.sql` gán vị trí cuối cùng.
4. **`seed.sql` không chạy được trên database mới** — 55 dòng cuối thiếu dấu
   phẩy/hai dấu `',)`. Đã sửa cú pháp, giữ `ON CONFLICT DO NOTHING`.
5. **Ảnh đã duyệt không áp dụng cho database mới** — migration ảnh chạy trước
   khi `seed.sql` chèn bản nháp. `setup-local-db.sh` và `setup-supabase.ts` đã
   apply lại 2 migration ảnh sau khi seed.
6. **Map vẽ 27 ghim cho 25 hiện vật** — hiện vật trong khu `service` (`zone-5`)
   bị gom vào nhóm chung rồi lặp trên ba tầng. Đã gom theo mọi khu đã biết, chỉ
   vẽ nhóm không rõ khu trên tầng đầu, kèm regression test. Chi tiết trong
   [P8-06](./P8-06-e2e-25-items.md#7-lỗi-phát-hiện-và-đã-sửa-khi-dựng-kịch-bản).

## Bằng chứng

- `evidence/P2-01-responsive.json`: 20 case, chi tiết layout/control.
- `evidence/P2-01/*.png`: ảnh chụp 20 trạng thái (5 viewport × 4 trang/thái).
- `evidence/P2-02-accessibility.json`: axe, bàn phím, dialog, zoom, typography.
- `evidence/P2-05-performance.json`: 7 lần đo có throttle + 2 lần baseline.
- `evidence/P3-01-e2e.json`: 16 case E2E web.
- `evidence/P8-02/P8-02-evidence.json`: kết quả AC-19…AC-28, thông báo dialog,
  số liệu responsive và giới hạn thiết bị.
- `evidence/P8-02/*.png`: 13 ảnh admin/login/form/xóa/analytics/map ở 5 viewport.
- `evidence/P8-06-25-items-api.json`: 36 case API-level local cho 25 mục/125 bản dịch.
- `evidence/P8-06-browser.json` + `evidence/P8-06/*.png`: 13 case Chromium và ảnh chụp.
- `evidence/P8-06-supabase-nonprod.json`: 36 case read-only trên Supabase non-production.
- `evidence/P8-06-network-performance.json`: p50/p95 5 endpoint local vs Supabase non-prod.
- `evidence/P9-source-loc.json`: LOC nguồn trước/sau (14.946 → 9.743 dòng).
- `evidence/P9-full-check.json`: 7/7 hạng mục test/build/typecheck/lint/git diff.
- `evidence/P9-browser.json` + `evidence/P9/*.png`: 13 case Chromium sau refactor.
- `evidence/P9-api-local.json` / `P9-api-supabase-nonprod.json`: 36/36 mỗi môi trường.
- `evidence/P9-api-cache-local.json` / `P9-api-cache-supabase.json`: cold vs warm p50.
- `evidence/P9-shared-benchmark.json`: micro-benchmark hàm dùng chung.
- `evidence/P9-bundle.json`: kích thước bundle sau khi khôi phục tree-shaking.
- `evidence/P10-full-check.json`: 7/7 sau khi đổi bản đồ (web 102 test).
- `evidence/P10-map-overview-browser.json` + `evidence/P10-map-overview/*.png`: 13 case Chromium với khung bản đồ mới.
- `evidence/P10-map-overview-layout.json`: 5 viewport, 3 mặt bằng/13 khu/13 nhãn, không tràn ngang.
- `evidence/P10-api-local.json`: 36/36 local sau khi đổi bản đồ.

## Giới hạn

- Các báo cáo ngày 17/11 dùng dữ liệu `demo-*`; từ 25/11 database local dùng 8
  hiện vật bảo tàng (xem [P1-03](./P1-03-database-verification.md)). Cần chạy
  lại responsive/accessibility/E2E trên bộ dữ liệu mới trước khi kết luận.
- Chưa kiểm tra Firefox/Safari, trình duyệt trên điện thoại Android/iOS thật,
  mạng di động thật, VoiceOver/TalkBack/NVDA/Orca. Ảnh web không thay thế được
  nghiệm thu thiết bị; luồng quét QR bằng camera hệ thống vẫn cần kiểm thử thật.
- P2-05 dùng mô phỏng mạng/CPU của DevTools, không phải phép đo trên carrier
  thật; không dùng kết quả này để tuyên bố đạt NFR trên thiết bị nghiệm thu.
- Các script harness nằm ngoài repo; báo cáo ghi lại lệnh và tham số để có thể
  chạy lại. Không thêm dependency kiểm thử vào `package.json` của dự án.
