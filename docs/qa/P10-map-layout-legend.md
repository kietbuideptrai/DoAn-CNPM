# P10 — Cập nhật bố cục bản đồ và chú thích khu vực (2026-11-30)

## 1. Phạm vi

Theo lựa chọn "Web trước, mobile sau", bản đồ web được thêm một **khung tổng thể**
phía trên các tab tầng; mobile nhận chú thích ngắn đồng bộ nhưng giữ tab/ghim như cũ.
Không đổi dữ liệu 25 hiện vật / 13 khu / 3 tầng / 125 bản dịch, không đổi endpoint,
không commit.

## 2. Web

[`MuseumMapOverview.tsx`](../../web/src/components/MuseumMapOverview.tsx)render một SVG duy nhất:

- Đầu trang nền xanh đậm, chữ trắng song ngữ
  "LỘ TRÌNH THAM QUAN BẢO TÀNG CHỨNG TÍCH CHIẾN TRANH / PATH THROUGH THE WAR REMNANTS MUSEUM".
- Giữa nền xám: cột trái lớn là Tầng Trệt gồm sân ngoài trời, cột phải xếp Lầu 1
  trên / Lầu 2 dưới. Các khu được scale từ tọa độ gốc 1000×600, giữ số 1–13,
  có mũi tên chỉ lộ trình, quầy vé/shop/coffee/WC/thang máy và hai đường
  Võ Văn Tần / Lê Quý Đôn.
- Chân trang nền xanh đậm: chú thích 1–13 chia 2 cột. Vòng tròn **đỏ** = khu
  trưng bày cố định, **xanh** = phòng chức năng/triển lãm ngắn ngày. Nhãn rút gọn
  (ví dụ `1 · Sự thật lịch sử`, `11 · Triển lãm ngắn ngày`); tên đầy đủ vẫn nằm
  ở `<title>` của khu và trong danh sách hiện vật bên dưới.
- Tab tầng, 25 ghim và danh sách "Hiện vật theo khu vực" giữ nguyên nên các case
  E2E WEB-25-05/06 không bị nhân đôi phần tử.

CSS nằm trong [`styles.css`](../../web/src/styles.css) tại nhóm `.overview-*`.

## 3. Mobile

[`app/(tabs)/map.tsx`](../../mobile/src/app/)thêm một thanh chú thích
ngang ngay trước bản đồ: 13 chip số + nhãn ngắn, màu đỏ/xanh như web. Không dựng
khung 2 cột trên màn hình nhỏ (dễ tràn ngang); tab tầng, ghim và lộ trình TTS giữ
nguyên.

Nhãn và màu được dùng chung qua [`shared/mapLegend.ts`](../../shared/mapLegend.ts),
không duplicate giữa web và mobile.

## 4. Nghiệm thu

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| Web unit test | 18 file / **102 test** đạt (thêm 2 test cho khung mới) | [P10-full-check.json](./evidence/P10-full-check.json) |
| Backend test/build | 58/58, build đạt | [P10-full-check.json](./evidence/P10-full-check.json) |
| Mobile typecheck/lint | đạt | [P10-full-check.json](./evidence/P10-full-check.json) |
| `git diff --check` | sạch | [P10-full-check.json](./evidence/P10-full-check.json) |
| Browser E2E | **13/13**, 0 `pageerror`, WEB-25-05 vẫn đếm đúng 13 khu/25 ghim | [P10-map-overview-browser.json](./evidence/P10-map-overview-browser.json), 13 ảnh trong [P10-map-overview/](./evidence/P10-map-overview/) |
| Bố cục tổng thể | 5 viewport 320→1440px: 3 mặt bằng, 13 khu, 13 nhãn, không tràn ngang | [P10-map-overview-layout.json](./evidence/P10-map-overview-layout.json) |
| API 25 mục | **36/36** local, không cảnh báo | [P10-api-local.json](./evidence/P10-api-local.json) |

Lệnh chạy: `npm test && npm run build` (web/backend), `npm run typecheck && npm run lint`
(mobile), `browser-e2e.mjs`, `check-map-overview.mjs`, `verify-25-items.mjs`.

## 5. Giới hạn

- Chưa smoke-test trên Android/iOS thật; mục thiết bị, camera QR, `expo-speech`
  và screen reader vẫn `Blocked` như P8-06/P9.
- Chưa có bằng chứng production/live; Supabase trước đó chỉ ở chế độ read-only
  non-production.
- Mọi thay đổi nằm ở working tree, chưa commit.
