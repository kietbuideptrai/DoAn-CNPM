# Sơ đồ hệ thống — Thuyết minh hiện vật đa ngôn ngữ qua mã QR

Phiên bản trực quan (SVG, có thể mở/ trình chiếu):
[`studyhub-system-diagram.html`](./studyhub-system-diagram.html).

Sơ đồ dưới đây là bản Mermaid tương đương, để dán vào README, Notion hoặc slide.

```mermaid
flowchart LR
    subgraph ACTORS["Người dùng"]
        ADMIN["Quản trị viên<br/>web /admin/* · JWT"]
        VISITOR["Khách tham quan + mã QR<br/>camera · /artifacts/:slug"]
    end

    subgraph CLIENTS["Client"]
        WEB["Web React + Vite<br/>công khai · /admin · /map"]
        APP["Mobile Expo<br/>6 tabs · QR · TTS · map"]
    end

    subgraph SERVER["API + Data"]
        API["REST API · Express + TypeScript<br/>JSON · JWT"]
        TTS["Cloud TTS<br/>Google / Azure"]
        DB[("PostgreSQL / Supabase<br/>artifacts · translations<br/>zones · page_views")]
    end

    ADMIN -->|"JWT / CRUD"| WEB
    VISITOR -->|"QR URL"| WEB
    VISITOR -->|"quét trong app"| APP
    WEB -->|"REST / JSON"| API
    APP -->|"REST / JSON"| API
    API -.->|"fallback · /api/tts/:slug"| TTS
    API -->|"SQL"| DB
```

## Cách đọc sơ đồ

| Luồng | Diễn giải |
| --- | --- |
| `Khách + QR → Web` | QR in tại hiện vật chứa URL `/artifacts/<slug>`; camera mở thẳng trang web. |
| `Khách + QR → Mobile` | Trong app, người dùng bật tab Quét QR; app đọc URL, lấy `slug` rồi mở chi tiết. Deep link từ camera ngoài không nằm trong MVP. |
| `Quản trị → Web` | Admin chỉ thao tác trên web (`/admin/login`, `/admin/analytics`); API trả JWT cho các route quản trị. Không có admin trên mobile. |
| `Web / Mobile → API` | Cùng một REST API, dùng chung kiểu dữ liệu ở `shared/types.ts`. API công khai không cần token. |
| `API → Cloud TTS` | Web dùng Web Speech API, mobile dùng `expo-speech`; khi thiết bị không có voice, web gọi `/api/tts/:slug`, backend proxy sang Google (mặc định) hoặc Azure. |
| `API → PostgreSQL` | Lưu hiện vật, 5 bản dịch/ngôn ngữ, khu + tọa độ bản đồ và lượt xem ẩn danh. Chuẩn là Supabase non-production; Podman local chỉ là dự phòng. |

## Nhóm endpoint chính

| Nhóm | Endpoint | Ai dùng |
| --- | --- | --- |
| Công khai | `GET /api/health`, `/api/languages`, `/api/artifacts`, `/api/artifacts/:slug` | Web, mobile |
| Bản đồ | `GET /api/museum/zones`, `/api/museum/map?lang=vi` | Web, mobile |
| Thống kê | `POST /api/analytics/pageview` | Chỉ web công khai (không ghi từ app/admin) |
| Quản trị | `POST /api/admin/auth/login`, `GET/PATCH/DELETE /api/admin/artifacts`, `GET /api/admin/analytics/summary` | Web admin, cần JWT |
| TTS | `GET /api/tts/:slug?lang=vi` | Web khi fallback đám mây |

## Ghi chú phạm vi

- Chế độ demo offline (`VITE_DEMO_MODE` / `EXPO_PUBLIC_DEMO_MODE`) dùng `shared/demoArtifacts.ts` và `shared/demoMuseumMap.ts`; khi đó client **không** gọi API — cần phân biệt với demo có backend thật.
- Analytics có 30 ngày đầu là dữ liệu seed, không phải lượt truy cập thật.
- Bản đồ hiện tại: 3 tầng / 13 khu / 25 mục có tọa độ.

## Độ chi tiết của sơ đồ SVG

- Mức chi tiết: `balanced` — 8 nút / 7 luồng, 3 vùng (`ACTORS`, `CLIENTS`, `API + DATA`).
- Gộp: 6 tab mobile → một nút `Mobile Expo`; 25 hiện vật + bảng dịch/khu/lượt xem → một nút `PostgreSQL`; web công khai và `/admin` → một nút `Web React + Vite`.
- Không vẽ nút riêng cho `shared/` (dữ liệu dùng chung) và Podman fallback để giữ sơ đồ đọc được; cả hai được ghi ở chú thích/ghi chú phạm vi.
- Giữ nguyên đường đi cốt lõi: QR → web/app → REST API → database.

Nguồn đối chiếu: [`README.md`](../README.md), [`BAO-CAO-DO-AN.md`](./BAO-CAO-DO-AN.md),
[`KE-HOACH-ADMIN-MAP-THONG-KE.md`](./KE-HOACH-ADMIN-MAP-THONG-KE.md),
[`backend/README.md`](../backend/README.md).
