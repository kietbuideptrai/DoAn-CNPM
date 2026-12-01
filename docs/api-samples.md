# Ví dụ curl cho API backend (Supabase-first)

Các lệnh dưới đây dùng host giả `https://api.example.test` và placeholder.
Đây là ví dụ tài liệu, **không phải dữ liệu nghiệm thu** và không chứa
connection string, project ref hay credential thật. Các ví dụ request/response
tương ứng nằm trong [api-samples.json](./api-samples.json). Client của API gồm
web (`web/src/api/`, cấu hình qua `VITE_API_URL`) và app Expo
(`mobile/src/api/client.ts`, cấu hình qua `EXPO_PUBLIC_API_URL`) — app đã khôi
phục phạm vi 2026-12-01 và dùng chung các endpoint công khai bên dưới.

## Quy tắc trước khi chạy

- Chỉ thay host bằng API trỏ tới **project Supabase non-production** đã được
  đối chiếu. Xác nhận lại môi trường trước mọi lệnh ghi (`POST`/`PATCH`/`DELETE`).
- Lấy token admin từ đăng nhập hoặc secret store; giữ trong biến môi trường
  của shell, không dán token vào chat, log, file diff hay commit.
- Không dán connection string/project ref/mật khẩu thật vào chat hoặc log.
- Thay `<VISITOR_UUID_VALID>` bằng UUID v4 do client tạo; `<ADMIN_TOKEN>` là
  JWT nhận được từ `POST /api/admin/auth/login`.

```bash
export API_BASE_URL="https://api.example.test"
export ADMIN_TOKEN="<ADMIN_TOKEN>"
export VISITOR_UUID="<VISITOR_UUID_VALID>"
```

## Đăng nhập admin

```bash
curl -sS -X POST "$API_BASE_URL/api/admin/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.test","password":"<ADMIN_PASSWORD_FROM_SECRET_STORE>"}'
# 200 {"token":"<ADMIN_TOKEN>"}
```

## Quản trị hiện vật

Tất cả endpoint admin đều cần header:

```http
Authorization: Bearer <ADMIN_TOKEN>
```

Danh sách, gồm cả hiện vật ẩn:

```bash
curl -sS "$API_BASE_URL/api/admin/artifacts" \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

Sửa hiện vật (có thể chỉ gửi trường cần đổi, ví dụ `is_published`):

```bash
curl -sS -X PATCH "$API_BASE_URL/api/admin/artifacts/11111111-1111-4111-8111-111111111111" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
        "name": "Máy bay cường kích A-1 Skyraider",
        "slug": "a-1-skyraider",
        "category": "Phương tiện",
        "image_url": "https://example.test/a-1-skyraider.jpg",
        "zone_id": "zone-13",
        "map_x": 330,
        "map_y": 505
      }'
# 204 (không có body)
```

Xóa hiện vật (lệnh ghi, thay đổi database non-production):

```bash
curl -sS -o /dev/null -w '%{http_code}\n' \
  -X DELETE "$API_BASE_URL/api/admin/artifacts/11111111-1111-4111-8111-111111111111" \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
# 204
```

## Bản đồ công khai

```bash
curl -sS "$API_BASE_URL/api/museum/zones"
curl -sS "$API_BASE_URL/api/museum/map?lang=vi"
```

`GET /api/museum/map?lang=vi` trả đầy đủ `floors`, `entrances`, `facilities`,
`zones`, `artifacts` và `unplaced_artifacts`. Chỉ hiện vật đã xuất bản và có đủ
vị trí mới nằm trong `artifacts`; tiêu đề fallback theo thứ tự ngôn ngữ yêu cầu
→ `vi` → tên lưu trong DB, mô tả không có thì trả chuỗi rỗng. Phạm vi demo hiện
hành: 3 tầng, 13 khu, 25 mục có vị trí, 125 bản dịch. `web/src/api/museumClient.ts`
và `mobile/src/api/client.ts` (app Expo, base URL đặt qua `EXPO_PUBLIC_API_URL`)
cùng dùng shape này; `shared/demoMuseumMap.ts` chỉ thay fetch khi bật demo mode
(`VITE_DEMO_MODE=true` trên web, `EXPO_PUBLIC_DEMO_MODE=true` trên mobile).

## POI theo bán kính (GPS)

Tạo POI mới (cần admin token; `radius_meters` mặc định là `1000`):

```bash
curl -sS -X POST "$API_BASE_URL/api/admin/pois" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Bảo tàng Chứng tích Chiến tranh","latitude":10.7843,"longitude":106.6745,"radius_meters":1000}'
```

Đếm POI quanh một tọa độ bất kỳ:

```bash
curl -sS "$API_BASE_URL/api/pois/nearby?lat=10.7843&lng=106.6745&radius_meters=1000"
```

Đếm POI quanh chính POI vừa tạo (dùng tọa độ + bán kính đã lưu của POI):

```bash
curl -sS "$API_BASE_URL/api/pois/$POI_ID/nearby"
```

Phản hồi có dạng
`{ center, radius_meters, count, pois, excluded_id }`; `count` là số POI **khác**
nằm trong bán kính (POI trung tâm bị loại khi gọi theo `poi_id`), mỗi POI trong
`pois` kèm `distance_meters`. Khoảng cách được tính bằng Haversine với bán kính
Trái Đất `6 371 000 m`, sau khi lọc sơ qua hình chữ nhật bao quanh. Bán kính
tối đa `100 000 m`. Đây là tính năng GPS mới, tách biệt với sơ đồ bản đồ
`1000 × 600` của dự án.

## Analytics

Ghi một lượt xem công khai (lệnh ghi; path `/admin` bị từ chối):

```bash
curl -sS -o /dev/null -w '%{http_code}\n' \
  -X POST "$API_BASE_URL/api/analytics/pageview" \
  -H "Content-Type: application/json" \
  -d "{\"visitor_id\":\"$VISITOR_UUID\",\"path\":\"/artifacts/a-1-skyraider\"}"
# 204
```

Tổng hợp cho admin (chỉ đọc):

```bash
curl -sS "$API_BASE_URL/api/admin/analytics/summary?days=30" \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

Response phải đúng shape mà `web/src/api/adminClient.ts` kỳ vọng:

```json
{
  "range": { "days": 30, "from": "2026-10-29", "to": "2026-11-27" },
  "totals": {
    "pageviews": 1820,
    "unique_visitors": 640,
    "today_pageviews": 54,
    "today_unique_visitors": 31,
    "peak_day": { "date": "2026-11-15", "pageviews": 92 }
  },
  "daily": [
    { "date": "2026-10-29", "pageviews": 41, "unique_visitors": 22 }
  ],
  "top_artifacts": [
    { "slug": "a-1-skyraider", "title": "Máy bay cường kích A-1 Skyraider", "views": 120 }
  ]
}
```

`daily` ở ví dụ trên chỉ rút gọn; thực tế phải đủ `days` ngày theo múi giờ
`Asia/Ho_Chi_Minh`, ngày không có dữ liệu trả `0`. `days` nhận `7` hoặc `30`,
mặc định `30`; `peak_day` có thể là `null`.
