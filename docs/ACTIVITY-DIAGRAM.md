# Activity Diagram — Luồng thuyết minh hiện vật

Lược đồ mô tả luồng chính của khách tham quan theo [PRD](./PRD.md): quét QR mở thẳng màn hình hiện vật trong app Expo bằng deep link (Expo Go khi demo), chọn ngôn ngữ, đọc nội dung, nghe thuyết minh và tùy chọn lưu yêu thích; khách chưa cài app dùng trang hiện vật trên web mobile-first làm dự phòng.

> **Chốt phạm vi 2026-12-01:** QR mở thẳng app Expo. (2026-11-30 từng cân nhắc web-only.)

## Cách đọc nhanh

| Ký hiệu | Ý nghĩa | Ví dụ trong lược đồ |
| --- | --- | --- |
| Hình bầu dục | Điểm bắt đầu / kết thúc | Bắt đầu, Kết thúc |
| Hình chữ nhật | Hành động hệ thống hoặc người dùng | Tải thông tin hiện vật, Hiển thị nội dung |
| Hình thoi | Điểm quyết định (có nhánh rẽ) | Tải thành công?, Có voice phù hợp? |
| Khối màu | Giai đoạn của luồng | Mở hiện vật, Kiểm tra dữ liệu, Ngôn ngữ & nội dung, TTS |

## Lược đồ

```mermaid
flowchart TD
    %% ===== STYLE =====
    classDef startEnd fill:#f5f5f5,stroke:#2d3142,stroke-width:1.5px,color:#2d3142;
    classDef action fill:#ffffff,stroke:#4f5d75,stroke-width:1px,color:#2d3142;
    classDef decision fill:#fff7ed,stroke:#bf4520,stroke-width:1px,color:#2d3142;
    classDef error fill:#fff1f2,stroke:#be123c,stroke-width:1px,color:#2d3142;
    classDef tts fill:#eff6ff,stroke:#2e5aa8,stroke-width:1px,color:#2d3142;
    classDef success fill:#f0fdf4,stroke:#166534,stroke-width:1px,color:#2d3142;

    start([Bắt đầu]):::startEnd --> entry{Mở hiện vật bằng cách nào?}:::decision

    %% ===== GIAI ĐOẠN 1: MỞ HIỆN VẬT =====
    subgraph G1["1. Mở hiện vật"]
        direction TB
        entry -->|Quét QR ngoài app| camera[Quét QR bằng camera điện thoại]:::action
        entry -->|Quét QR trong app| inAppScan[Quét QR tại tab Scan trong app]:::action
        entry -->|Mở web trực tiếp| browse[Chọn hiện vật từ danh sách / tìm kiếm trên web]:::action

        camera --> hasApp{Đã cài app / có Expo Go demo?}:::decision
        hasApp -->|Có| deepLink["Mở deep link vào màn hình hiện vật<br/>exp:// demo · artifact-guide:// dev build · HTTPS universal link"]:::action
        hasApp -->|Không, dùng web| openUrl[Mở trang hiện vật trên web mobile]:::action
        inAppScan --> deepLink
    end

    deepLink --> loadArtifact
    browse --> loadArtifact
    openUrl --> loadArtifact

    %% ===== GIAI ĐOẠN 2: TẢI & KIỂM TRA =====
    subgraph G2["2. Tải và kiểm tra dữ liệu"]
        direction TB
        loadArtifact[Tải thông tin hiện vật từ API / dữ liệu demo]:::action --> loaded{Tải thành công?}:::decision
        loaded -->|Không| loadError[Hiển thị lỗi mạng / server + nút Thử lại]:::error
        loadError --> retry{Người dùng thử lại?}:::decision
        retry -->|Có| loadArtifact

        loaded -->|Có| exists{Hiện vật tồn tại?}:::decision
        exists -->|Không| notFound[Hiển thị: Không tìm thấy hiện vật]:::error
    end

    retry -->|Không| finish
    notFound --> finish
    exists -->|Có| chooseLanguage

    %% ===== GIAI ĐOẠN 3: NGÔN NGỮ & NỘI DUNG =====
    subgraph G3["3. Chọn ngôn ngữ và hiển thị nội dung"]
        direction TB
        chooseLanguage["Xác định ngôn ngữ hiển thị<br/>?lang= từ deep link · ngôn ngữ đã lưu · người dùng chọn"]:::action --> translation{Có bản dịch ngôn ngữ đã chọn?}:::decision

        translation -->|Có| showContent[Hiển thị nội dung hiện vật]:::success

        translation -->|Không| hasEnglish{Có bản dịch tiếng Anh?}:::decision
        hasEnglish -->|Có| askFallback["Hỏi xác nhận:<br/>“Chưa có bản dịch... Xem tiếng Anh?”"]:::action
        askFallback --> fallbackChoice{Người dùng chọn?}:::decision
        fallbackChoice -->|Xem tiếng Anh| showEnglish["Hiển thị nội dung tiếng Anh<br/>+ ghi rõ đang xem tiếng Anh"]:::action
        fallbackChoice -->|Hủy| showUnavailable["Giữ ngôn ngữ đã chọn<br/>+ báo chưa có nội dung phù hợp"]:::error
        hasEnglish -->|Không| showUnavailable

        showEnglish --> showContent
        showUnavailable --> languageDecision{Đổi ngôn ngữ hay rời trang?}:::decision
        languageDecision -->|Đổi ngôn ngữ| chooseLanguage
    end

    languageDecision -->|Rời trang| finish

    %% ===== GIAI ĐOẠN 4: YÊU THÍCH & TTS =====
    subgraph G4["4. Tương tác: yêu thích và thuyết minh TTS"]
        direction TB
        showContent --> favorite{Lưu yêu thích?}:::decision
        favorite -->|Có, trong app| saveFavorite[Lưu vào danh sách yêu thích trên thiết bị]:::action
        favorite -->|Không| listen
        saveFavorite --> listen{Nghe thuyết minh?}:::decision

        listen -->|Có| voice{Có voice phù hợp?}:::decision
        voice -->|Không| noVoice["Thông báo: “Hiện giờ chưa có voice”<br/>Giữ nguyên nội dung chữ"]:::error
        voice -->|Có| speak[Bắt đầu đọc TTS]:::tts

        speak --> playback{Điều khiển phát}:::decision
        playback -->|Tạm dừng| pause[Tạm dừng]:::tts
        pause --> playback
        playback -->|Tiếp tục| resume[Tiếp tục đọc]:::tts
        resume --> playback
        playback -->|Phát lại| replay[Phát lại từ đầu]:::tts
        replay --> playback
        playback -->|Dừng| stop[Ngừng đọc]:::tts
        stop --> listen
        playback -->|Đọc xong| contentDecision
    end

    listen -->|Không| contentDecision{Đổi ngôn ngữ hay rời trang?}:::decision
    noVoice --> contentDecision
    contentDecision -->|Đổi ngôn ngữ| stopOnChange[Dừng TTS + xóa hàng chờ đọc]:::action
    stopOnChange --> chooseLanguage
    contentDecision -->|Rời trang| stopOnLeave[Dừng TTS + xóa hàng chờ đọc]:::action
    playback -->|Đổi ngôn ngữ| stopOnChange
    playback -->|Rời trang| stopOnLeave
    stopOnLeave --> finish([Kết thúc]):::startEnd
```

## Quy tắc nghiệp vụ cần giữ đúng

| Quy tắc | Mô tả tường minh |
| --- | --- |
| **QR mở app** | QR sản xuất là URL HTTPS công khai. Có Universal Links/App Links thì mở thẳng app; chưa cài app thì fallback web mobile. Demo dùng `exp://<IP-LAN>:8081/--/artifacts/<slug>?lang=vi` (Expo Go) hoặc `artifact-guide://...` (dev build/APK). |
| **`?lang=` từ deep link** | Màn hình chi tiết đọc `?lang=` và áp dụng một lần. Sau đó người dùng đổi ngôn ngữ thì dùng lựa chọn mới. |
| **Không tự fallback** | Thiếu bản dịch ngôn ngữ đã chọn: chỉ hỏi xem tiếng Anh khi có tiếng Anh. Chỉ hiển thị tiếng Anh sau khi người dùng xác nhận. Không tự đổi ngôn ngữ đã chọn. |
| **Không có nội dung** | Thiếu cả bản dịch đã chọn lẫn tiếng Anh: báo nội dung chưa khả dụng, không để màn hình trắng, không tự phát TTS. |
| **TTS do người dùng điều khiển** | Chỉ phát khi người dùng bấm nghe. Đổi ngôn ngữ hoặc rời trang/màn hình phải dừng TTS và xóa hàng chờ. Không có luồng đọc chồng nhau. |
| **Thiếu voice** | Hiển thị đúng thông báo “Hiện giờ chưa có voice”, giữ nội dung chữ, không giả vờ đang phát, không tự đổi voice/ngôn ngữ. |
| **Slug/QR không hợp lệ** | Hiển thị thông báo dễ hiểu, có hướng thoát/lựa chọn khác; không crash. |