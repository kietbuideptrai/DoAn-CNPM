# P6 — Kiểm chứng bản đồ mobile (2026-11-29)

## Phạm vi

Báo cáo này phản hồi issue #24–#27: API client bản đồ, tab/màn hình Bản đồ,
demo mode dùng chung và chất lượng mobile. Không có thao tác ghi vào Supabase;
backend chỉ chạy local để đọc `/api/museum/map`. Không ghi connection string,
project ref hay secret vào báo cáo.

## Môi trường

| Thành phần | Giá trị |
| --- | --- |
| Ngày chạy | 2026-11-29 |
| Mobile | Expo SDK 58 (`expo ~58.0.19`), React Native 0.88 |
| Backend | Express local `127.0.0.1:3000`, đọc project Supabase non-production đã cấu hình |
| Kiểm tra tĩnh | `npm run typecheck`, `npm run lint` trong `mobile/` |
| Thiết bị | Không có Android/iOS thật hoặc emulator trong môi trường này |

## Kết quả

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| `getMuseumMap(language, signal)` | **Đạt** | Gọi live `GET /api/museum/map?lang=vi` trả 7 zones, 8 artifacts, 0 unplaced; từng phần tử có đủ khóa của `MuseumZone`/`MuseumMapArtifact`. |
| Lỗi mạng / abort | **Đạt** | Script client với `EXPO_PUBLIC_API_URL` trỏ cổng đóng trả `ApiRequestError` có thông điệp tiếng Việt; `AbortSignal` đã hủy bị reject đúng. |
| Demo mode | **Đạt (dữ liệu)** | `EXPO_PUBLIC_DEMO_MODE=true` trả cùng 7 khu/8 hiện vật; nguồn là `shared/demoMuseumMap.ts`, web re-export cùng file. Chưa chạy trên Expo Go. |
| Tab và màn hình | **Đạt (code)** | `mobile/src/app/(tabs)/map.tsx` có sơ đồ `View` tuyệt đối, 8 ghim `Pressable` 40 px, danh sách nhóm theo khu, trạng thái tải/lỗi/thử lại và điều hướng `/artifacts/[slug]`. |
| Typecheck / lint | **Đạt** | `npm run typecheck` và `npm run lint` đều exit 0; lint không còn lỗi `set-state-in-effect` nhờ hook dùng request key như `useArtifacts`. |
| Backend sau đổi nguồn demo | **Đạt** | `npm test` 45/45, gồm 2 test seed-map đọc `shared/demoMuseumMap.ts` và đối chiếu 7 khu/8 tọa độ. |
| Web sau đổi nguồn demo | **Đạt** | `npm test -- --run` 92/92; web demo vẫn dùng file dùng chung. |
| Thiết bị thật / 6 tab / TalkBack / VoiceOver | **Blocked** | Xem các dòng MOB-20…MOB-25 trong [checklist mobile](../../mobile/docs/MOBILE-TEST-CHECKLIST.md). Code đã gắn `accessibilityLabel` cho khu và ghim, `flex: 1` + nhãn 9 px cho 6 tab; cần xác nhận trực quan trên thiết bị. |

## Lệnh đã chạy

```bash
cd mobile && npm run typecheck && npm run lint
cd backend && npm test
cd web && npm test -- --run
```

Ngoài ra, backend được khởi động tạm thời bằng `npm run dev` rồi tắt sau khi
đối chiếu response. Script kiểm chứng client nằm ngoài repo tại
`/tmp/opencode/mobile-api-check.ts`, dùng biến môi trường truyền vào lúc chạy và
không lưu giá trị cấu hình vào file.

## Kết luận

Không có lỗi code chặn demo bản đồ trên web/mobile. Các kiểm tra tự động và
đối chiếu API thật đã đạt. Phần còn lại là nghiệm thu trên thiết bị thật
(MOB-20…MOB-25), phải do người có điện thoại Android/iOS thực hiện trước khi
đánh dấu issue #27 là pass về mặt thiết bị.

## Cập nhật kiểm tra tĩnh (2026-11-30)

Chạy lại `npm run typecheck` và `npm run lint` trong `mobile/`: cả hai đều đạt.
Lần lint đầu tiên báo lỗi phân giải alias TypeScript (`@/...`) do cấu hình ESLint
flat chưa trỏ tới `tsconfig.json`; đã thêm TypeScript import resolver trong
`mobile/eslint.config.js` và chạy lại thành công. Thiết bị thật, thao tác chạm,
TalkBack và VoiceOver vẫn chưa được kiểm chứng.

## Cập nhật Expo Web (2026-11-30)

Chạy demo mode bằng Expo Web trên Chrome headless, viewport 390 × 844:

- `npm run typecheck`, `npm run lint` và `npm test`: **Đạt** (4/4 test API client).
- 6 route tab: **Đạt** (`/`, `/artifacts`, `/scan`, `/favorites`, `/profile`,
  `/map`).
- Bản đồ: **Đạt** cho 13 khu (4/4/5 theo tầng), 25 hiện vật duy nhất, chuyển đủ
  3 tầng và hiển thị ghim đúng vị trí.
- Điều hướng: **Đạt** khi chạm ghim và dòng trong danh sách theo khu; cả hai mở
  đúng `/artifacts/<slug>`.
- Phát hiện và sửa lỗi Expo Web: `Link asChild` ghi đè style của `Pressable`, làm
  ghim hiển thị thành dãy số trong luồng layout thường. Màn hình bản đồ hiện dùng
  `router.push` trực tiếp từ `Pressable` cho ghim và dòng danh sách.
- Camera, TTS, thao tác chạm thật, TalkBack/VoiceOver và viewport 320 px trên
  thiết bị vẫn **Blocked**; kết quả web không thay thế nghiệm thu thiết bị.

## Cập nhật sau rà soát P6 (2026-11-30)

- Bổ sung `npm test` cho mobile để khóa hành vi demo không gọi mạng, API mode,
  parse dữ liệu, lỗi mạng, abort và mở chi tiết từ các ghim demo.
- Kiểm tra mới nhất: `npm test` 4/4, `npm run typecheck` và `npm run lint` đều
  pass.
- Khi bật demo mode, app hiển thị nhãn minh bạch rằng đang dùng dữ liệu mẫu;
  app không tự chuyển sang dữ liệu mẫu khi API thật lỗi.
- Dữ liệu chuẩn trong `shared/demoMuseumMap.ts` và `backend/src/db/seed-map.sql`
  gồm 13 khu và 25 vị trí. API live được kiểm tra ngày 2026-11-29 trả 7 khu/8
  hiện vật; nguyên nhân chênh lệch so với demo/seed hiện tại chưa được xác minh.
  Không dùng số liệu live đó làm số lượng bắt buộc cho demo.
- Smoke test trên Expo Web xác nhận demo hiển thị danh sách hiện vật và map;
  chạm ghim mở đúng trang chi tiết. Kiểm tra viewport 320 px cho thấy tab bar
  chiếm đúng 320 px với 6 tab bằng nhau (khoảng 53 px/tab).
- App hiển thị banner đa ngôn ngữ báo đang ở demo mode. Banner không tự xuất hiện
  khi API mode được chọn; lỗi API vẫn hiển thị rõ thay vì âm thầm đổi dữ liệu.
- Backend API thật hiện chưa được nghiệm thu do health 503 / map API 500 khi
  database TLS chưa sẵn sàng. TalkBack/VoiceOver và thiết bị Android/iOS thật
  vẫn Blocked; không xem kiểm tra Expo Web là thay thế cho các bước đó.
- Chạy app với `EXPO_PUBLIC_DEMO_MODE=false` trên Expo Web xác nhận banner demo
  không hiện và lỗi HTTP 500 được báo rõ; app không tự đổi sang dữ liệu demo.
