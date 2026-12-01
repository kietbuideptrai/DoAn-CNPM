# Activity Diagram — Luồng quản trị (Admin)

Tài liệu mô tả **luồng hoạt động của khu vực quản trị web** (`/admin/*`) theo code hiện tại trong repo (React Router + `AuthContext` + `adminClient`). Phạm vi: đăng nhập, bảo vệ route, quản lý danh sách hiện vật, tạo/sửa/xóa, bản dịch 5 ngôn ngữ, vị trí bản đồ (zone + ghim), liên kết công khai/QR, thống kê truy cập.

> Tham chiếu: [PRD Phụ lục A](./PRD.md#phụ-lục-a--phạm-vi-bổ-sung-2026-11-27), [Kế hoạch bổ sung](./KE-HOACH-ADMIN-MAP-THONG-KE.md), [docs/TASKS.md](./TASKS.md).

---

## Cách đọc nhanh

| Ký hiệu | Ý nghĩa |
| --- | --- |
| Hình bầu dục | Bắt đầu / kết thúc |
| Hình chữ nhật | Hành động (UI/API/hệ thống) |
| Hình thoi | Quyết định (rẽ nhánh) |
| Nhóm `subgraph` | Giai đoạn nghiệp vụ |

Ghi chú:
- **JWT** lưu trong `localStorage` (khóa `adminToken`) qua `AuthContext`; mọi request admin dùng header `Authorization: Bearer ...`.
- Khi API trả **401**, client phát sự kiện `admin:unauthorized` → `AuthContext` gọi `logout()` (xóa token, chuyển về `/admin/login`).
- Admin phải đổi mật khẩu ban đầu trong vòng **24 giờ từ lúc tạo tài khoản**. Sau hạn, backend chặn API admin và chỉ cho phép đổi mật khẩu; mật khẩu mới tối thiểu 12 ký tự và khác mật khẩu hiện tại.
- Các cảnh báo `window.confirm` xuất hiện khi: **ẩn/hiện hiện vật**, **rời trang có `isDirty`** (đổi tab/nội bộ, nút Back), **đăng xuất khi còn thay đổi**, **xóa hiện vật**.

---

## 1) Tổng quan điều hướng (entry points)

```mermaid
flowchart TD
    classDef startEnd fill:#f5f5f5,stroke:#2d3142,stroke-width:1.5px,color:#2d3142;
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef note fill:#eff6ff,stroke:#2e5aa8,stroke-width:1px,color:#2d3142;

    A([Truy cập URL /admin/*]):::startEnd --> B{Đã đăng nhập?}:::decision
    B -->|Chưa| C["Redirect /admin/login<br/>(lưu state.from để quay lại)"]:::action
    B -->|Có| D["Vào AdminLayout<br/>(nav: Tổng quan, Thống kê)"]:::action
    C --> E[Hoàn tất đăng nhập]:::action
    E --> F{from hợp lệ?}:::decision
    F -->|Có, đường dẫn bắt đầu /admin và không phải /admin/login| G["Chuyển đến from.pathname + search + hash"]:::action
    F -->|Không| H["Chuyển /admin"]:::action
    D --> I{Trang con?}:::decision
    I -->|index| J[/AdminDashboard/]:::action
    I -->|analytics| K[/AdminAnalyticsPage/]:::action
    I -->|artifacts/new| L[/AdminArtifactForm mode=create/]:::action
    I -->|artifacts/:id/edit| M[/AdminArtifactForm mode=edit/]:::action
    I -->|khác| N[NotFoundPage trong layout admin]:::action
```

---

## 2) Đăng nhập (`/admin/login`)

```mermaid
flowchart TD
    classDef startEnd fill:#f5f5f5,stroke:#2d3142,stroke-width:1.5px,color:#2d3142;
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef error fill:#fff1f2,stroke:#be123c,stroke-width:1px,color:#2d3142;
    classDef success fill:#f0fdf4,stroke:#166534,stroke-width:1px,color:#2d3142;

    S([Mở /admin/login]):::startEnd --> A{Đã đăng nhập?}:::decision
    A -->|Có| B["Redirect về returnTo<br/>(từ state.from hoặc /admin)"]:::success
    A -->|Chưa| C["Nhập email, mật khẩu<br/>(form submit)"]:::action
    C --> D["POST /api/admin/auth/login<br/>(adminClient.loginAdmin)"]:::action
    D --> E{Kết quả?}:::decision
    E -->|Lỗi mạng / server trả lỗi| F["Hiển thị lỗi (role=alert)<br/>giữ form"]:::error
    F --> C
    E -->|OK, nhận token| G["Lưu token vào localStorage<br/>(adminToken), đọc passwordChangeRequired"]:::action
    G --> P{Đã quá hạn 24 giờ?}:::decision
    P -->|Có| Q["Chuyển /admin/change-password"]:::action
    Q --> R["Đổi mật khẩu hiện tại<br/>mật khẩu mới tối thiểu 12 ký tự"]:::action
    R --> S{Đổi thành công?}:::decision
    S -->|Không| F
    S -->|Có| H["navigate(returnTo, replace)"]:::success
    P -->|Không| H
    H --> K([Vào khu quản trị]):::startEnd
```

## 2.1) Đổi mật khẩu bắt buộc (`/admin/change-password`)

- Hạn được tính từ `admin_users.created_at`; lần đổi đầu tiên ghi `password_changed_at`.
- Khi đăng nhập sau hạn, hoặc khi một API admin nhận token đã hết hạn chính sách, web chuyển tới trang đổi mật khẩu.
- Backend xác thực token và mật khẩu hiện tại, áp dụng giới hạn tối thiểu 12 ký tự, rồi cập nhật hash và thời điểm đổi.
- Trước lần đổi này, API quản trị nội dung, bản đồ và thống kê đều bị từ chối. Đăng nhập ban đầu không bắt đổi ngay.

---

## 3) Bố cục chung (`AdminLayout`) và phiên đăng nhập

```mermaid
flowchart TD
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef warn fill:#fffbeb,stroke:#b45309,stroke-width:1px,color:#2d3142;
    classDef endNode fill:#f5f5f5,stroke:#2d3142,stroke-width:1.5px,color:#2d3142;

    L["Render header + nav + FontSizePicker + nút Đăng xuất"]:::action --> M["Outlet: render trang con admin"]:::action
    M --> N{"Nhận sự kiện admin:unauthorized?"}:::decision
    N -->|"Có - thường do API 401"| O["AuthContext.logout: xóa adminToken,<br/>clear state, navigate /admin/login replace"]:::warn
    N -->|Không| P["Tiếp tục ở trang hiện tại"]:::action

    M --> Q{"Người dùng bấm Đăng xuất?"}:::decision
    Q -->|"Có - form con có isDirty"| R{"Confirm: đăng xuất và bỏ thay đổi?"}:::decision
    R -->|Hủy| S["Ở lại trang, không logout"]:::action
    R -->|Đồng ý| O
    Q -->|"Có - không có thay đổi chưa lưu"| O
    O --> Z(["Kết thúc phiên admin"]):::endNode
```

Lưu ý: **Form chỉnh sửa hiện vật** đăng ký `beforeunload`, chặn click link nội bộ và `popstate` khi `isDirty` để hỏi xác nhận rời trang. Chi tiết nằm ở mục 5.2.

---

## 4) Dashboard — danh sách hiện vật (`/admin`, index)

```mermaid
flowchart TD
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef error fill:#fff1f2,stroke:#be123c,stroke-width:1px,color:#2d3142;
    classDef success fill:#f0fdf4,stroke:#166534,stroke-width:1px,color:#2d3142;

    D0([Vào Dashboard]):::action --> D1{Có token?}:::decision
    D1 -->|Không| D2["Hiển thị lỗi phiên hết hạn<br/>không gọi API"]:::error
    D1 -->|Có| D3["GET danh sách admin artifacts<br/>(getAdminArtifacts)"]:::action
    D3 --> D4{Tải thành công?}:::decision
    D4 -->|Không| D5["ErrorState + nút Thử lại<br/>(tăng requestVersion)"]:::error
    D5 --> D3
    D4 -->|Có, rỗng| D6["EmptyState: Thêm hiện vật"]:::action
    D4 -->|Có, có dữ liệu| D7["Bảng: tên, slug, danh mục,<br/>trạng thái, nút Ẩn/Hiện"]:::action
    D7 --> D8{Bấm Ẩn hoặc Hiện?}:::decision
    D8 -->|Không| D9[Đi đến “Thêm hiện vật” / “Xem thống kê” / sửa theo link]:::action
    D8 -->|Có| D10["confirm: chắc muốn ẩn/hiện “tên”?"]:::decision
    D10 -->|Hủy| D7
    D10 -->|Đồng ý| D11["Optimistic: cập nhật UI ngay<br/>(mutationVersion tăng)"]:::action
    D11 --> D12["PATCH cập nhật is_published<br/>(updateAdminArtifactPublished)"]:::action
    D12 --> D13{Thành công?}:::decision
    D13 -->|Có| D14["Thông báo statusMessage<br/>“Đã ẩn/hiện …”"]:::success
    D13 -->|Không| D15["Rollback trạng thái cũ<br/>+ hiển thị lỗi theo từng dòng"]:::error
    D14 --> D7
    D15 --> D7
```

Ghi chú: logic bỏ qua response tải danh sách cũ nếu trong lúc chờ đã có **mutation** (tránh ghi đè trạng thái vừa đổi).

---

## 5) Form hiện vật — tạo mới (`/admin/artifacts/new`) và sửa (`/admin/artifacts/:id/edit`)

### 5.1 Tải trang và dữ liệu phụ trợ

```mermaid
flowchart TD
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef error fill:#fff1f2,stroke:#be123c,stroke-width:1px,color:#2d3142;
    classDef success fill:#f0fdf4,stroke:#166534,stroke-width:1px,color:#2d3142;

    F0([Mở form]):::action --> F1{mode?}:::decision
    F1 -->|create| F2["Khởi tạo form rỗng (EMPTY_*)<br/>isDirty = false"]:::action
    F1 -->|edit, thiếu id| F3["Redirect /admin"]:::error
    F1 -->|edit, có id| F4["GET chi tiết hiện vật (getAdminArtifact)<br/>parse về artifact + translations + isPublished"]:::action
    F4 --> F5{Tải OK?}:::decision
    F5 -->|Không| F6["Màn hình lỗi + nút Thử lại (loadArtifact)"]:::error
    F5 -->|Có nhưng response cũ / đã dirty| F7[Bỏ qua, không ghi đè form]:::action
    F5 -->|Có| F8["Điền form, slug đã lưu, hasManualSlug<br/>isDirty = false, QR/ảnh reset theo dữ liệu"]:::success
    F2 --> F9["Tải danh sách zones (getMuseumZones), song song"]:::action
    F8 --> F9
    F9 --> F10{Zones OK?}:::decision
    F10 -->|Không| F11["zonesError hiển thị trong vùng bản đồ"]:::error
    F10 -->|Có| F12[zones sẵn sàng cho chọn khu / vẽ / “Về giữa khu”]:::action
```

### 5.2 Chỉnh sửa, bản đồ, ảnh, QR, cảnh báo rời trang (`isDirty`)

```mermaid
flowchart TD
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef warn fill:#fffbeb,stroke:#b45309,stroke-width:1px,color:#2d3142;

    E0["Người dùng thay đổi field / slug / map / translation"]:::action --> E1["markChanged: isDirty=true<br/>clear lỗi/success liên quan"]:::action

    E1 --> E2["Ảnh: nhập image_url → preview<br/>onError hiển thị thông báo không tải được"]:::action
    E1 --> E3["Slug: tự sinh từ tên nếu chưa sửa thủ công<br/>nếu sửa thủ công thì sanitize/normalize"]:::action
    E1 --> E4["Bản đồ: chọn khu gallery → đặt ghim giữa khu<br/>click SVG → đặt ghim clamp 0..1000, 0..600<br/>nhập tọa độ x/y; nút Về giữa khu"]:::action
    E1 --> E5["QR - chỉ mode edit và có slug<br/>tạo QR từ public URL bằng qrcode.toDataURL<br/>cảnh báo nếu URL là localhost hoặc LAN"]:::action

    E1 --> W1{"Có sự kiện rời trang khi isDirty?"}:::decision
    W1 -->|beforeunload| W2["Trình duyệt hiển thị cảnh báo rời trang"]:::warn
    W1 -->|"Click link nội bộ cùng origin<br/>không target, không download"| W3{"Confirm: có thay đổi chưa lưu, rời trang?"}:::decision
    W3 -->|Hủy| W4["Ngăn điều hướng"]:::action
    W3 -->|Đồng ý| W5["Cho phép điều hướng"]:::action
    W1 -->|"popstate - nút Back"| W6{"Confirm rời trang?"}:::decision
    W6 -->|Hủy| W7["history.forward để giữ nguyên trang"]:::action
    W6 -->|Đồng ý| W5
    W1 -->|"Bấm Đăng xuất ở AdminLayout"| W8{"Confirm: đăng xuất và bỏ thay đổi?"}:::decision
    W8 -->|Hủy| W4
    W8 -->|Đồng ý| W9["Cho logout và chuyển /admin/login"]:::warn
```

### 5.3 Lưu (`handleSave`) và xóa (`handleDelete`, chỉ edit)

```mermaid
flowchart TD
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef error fill:#fff1f2,stroke:#be123c,stroke-width:1px,color:#2d3142;
    classDef success fill:#f0fdf4,stroke:#166534,stroke-width:1px,color:#2d3142;

    S0["Submit form Lưu"]:::action --> S1{"Validate tên, slug?"}:::decision
    S1 -->|Sai| S2["Hiển thị lỗi, dừng lưu"]:::error
    S1 -->|OK| S3{"Có token?"}:::decision
    S3 -->|Không| S4["Lỗi phiên hết hạn"]:::error
    S3 -->|Có| S5["Chuẩn hóa vị trí bản đồ:<br/>có zone_id nhưng thiếu map_x/map_y → đặt giữa zone<br/>kiểm tra hợp lệ: zone null thì cả x,y phải null"]:::action
    S5 --> S6{"Vị trí hợp lệ?"}:::decision
    S6 -->|Không| S7["Lỗi: chọn khu và đặt ghim hợp lệ 0..1000, 0..600"]:::error
    S6 -->|Có| S8["isSaving = true"]:::action
    S8 --> S9{"Mode?"}:::decision
    S9 -->|"edit - đã có id"| S10["PATCH updateAdminArtifact id, payload"]:::action
    S9 -->|create| S11["POST createAdminArtifact payload → nhận id"]:::action
    S10 --> S12{"Tạo/cập nhật artifact thành công?"}:::decision
    S11 --> S12
    S12 -->|Không| S13["Hiển thị lỗi lưu"]:::error
    S12 -->|Có| S14["Lưu bản dịch có nội dung<br/>PUT translations cho từng ngôn ngữ có data"]:::action
    S14 --> S15{"Lưu bản dịch lỗi?"}:::decision
    S15 -->|Có| S16["Hiển thị lỗi; kiểm tra trạng thái dirty/form"]:::error
    S15 -->|Không| S17["Cập nhật savedSlug, isDirty=false<br/>hiển thị thông báo thành công"]:::success
    S17 --> S18{"Mode create?"}:::decision
    S18 -->|Có| S19["navigate /admin/artifacts/:id/edit replace<br/>kèm state.successMessage"]:::success
    S18 -->|Không| S20["Ở lại trang edit, hiện thông báo"]:::success

    D0["Bấm Xóa hiện vật - chỉ edit"]:::action --> D1{"Confirm xóa vĩnh viễn?"}:::decision
    D1 -->|Hủy| D2["Dừng, không đổi dữ liệu"]:::action
    D1 -->|Đồng ý| D3["DELETE /api/admin/artifacts/:id"]:::action
    D3 --> D4{"Xóa thành công?"}:::decision
    D4 -->|Không| D5["Hiển thị deleteError"]:::error
    D4 -->|Có| D6["dirtyRef=false, isDirty=false<br/>navigate /admin replace + successMessage"]:::success
```

### 5.4 Hành động phụ trên form (tham khảo nhanh)

- **Sao chép đường dẫn công khai**: `navigator.clipboard.writeText(publicArtifactUrl)`; lỗi → gợi ý copy thủ công.
- **Mở tab mới**: `window.open(publicArtifactUrl, "_blank", "noopener,noreferrer")`.
- **Tải PNG QR**: link tải từ `qrDataUrl` (tên file `<slug>-qr.png`).

---

## 6) Thống kê (`/admin/analytics`)

```mermaid
flowchart TD
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef error fill:#fff1f2,stroke:#be123c,stroke-width:1px,color:#2d3142;
    classDef success fill:#f0fdf4,stroke:#166534,stroke-width:1px,color:#2d3142;

    A0([Vào Analytics]):::action --> A1{Có token?}:::decision
    A1 -->|Không| A2[Lỗi phiên hết hạn]:::error
    A1 -->|Có| A3["Chọn khoảng: 7 hoặc 30 ngày (radio)<br/>mặc định 30"]:::action
    A3 --> A4["GET /api/admin/analytics/summary?days=...<br/>(getAdminAnalyticsSummary)"]:::action
    A4 --> A5{Thành công?}:::decision
    A5 -->|Không| A6["ErrorState + Thử lại (requestVersion++)"]:::error
    A6 --> A4
    A5 -->|Có| A7["Hiển thị: khoảng ngày, thẻ tổng hợp,<br/>VisitorChart, ghi chú seed 30 ngày,<br/>bảng Top hiện vật (hoặc empty)"]:::success
```

---

## 7) Sơ đồ gộp “happy path” Admin (điều hướng chính)

```mermaid
flowchart LR
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef endNode fill:#f5f5f5,stroke:#2d3142,stroke-width:1.5px,color:#2d3142;

    Lg([Login]):::endNode --> Dash[/Dashboard/]:::action
    Dash --> New[/Tạo hiện vật/]:::action
    Dash --> Edit[/Sửa hiện vật/]:::action
    Dash --> Ana[/Analytics/]:::action
    New --> Save{Lưu OK?}:::decision
    Save -->|Có| Edit
    Save -->|Không| New
    Edit --> Del{Xóa?}:::decision
    Del -->|Có, confirm OK| Dash
    Del -->|Không| Edit
    Ana --> Dash
    Dash --> Lo[Đăng xuất / 401]:::endNode
```

---

## Ghi chú triển khai (để đối chiếu khi sửa code)

| Chủ đề | Hành vi hiện tại |
| --- | --- |
| Route | `App.tsx`: `/admin/login` ngoài; `/admin` bọc `ProtectedRoute` → `AdminLayout` với các con `index`, `change-password`, `analytics`, `artifacts/new`, `artifacts/:id/edit`, `*` → `NotFoundPage`. |
| Quyền | Chỉ web admin; mobile không có luồng admin trong phạm vi tài liệu này. |
| Dữ liệu map | Form load `GET /api/museum/zones` (qua `getMuseumZones`), lọc `kind === "gallery"` để chọn khu; ghim dùng `map_x/map_y` trong hệ 0–1000 × 0–600. |
| Bản dịch | Lưu qua `PUT .../translations/:language` cho các ngôn ngữ có nội dung (theo `hasTranslationContent`). |
| Phiên | Token trong `localStorage`; 401 → `ADMIN_UNAUTHORIZED_EVENT` → logout tự động. Quá hạn đổi mật khẩu → `PASSWORD_CHANGE_REQUIRED` → chỉ mở route đổi mật khẩu. |

Nếu bạn muốn, mình có thể **gộp thêm một “activity diagram” dạng swimlane (Admin / API / DB)** vào cùng file này để dễ đưa vào slide bảo vệ.