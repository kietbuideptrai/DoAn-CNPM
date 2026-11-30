# Activity Diagram — Luồng thuyết minh hiện vật

Lược đồ mô tả luồng chính của khách tham quan theo [PRD](./PRD.md): quét QR mở thẳng màn hình hiện vật trong app Expo bằng deep link (Expo Go khi demo), chọn ngôn ngữ, đọc nội dung, nghe thuyết minh và tùy chọn lưu yêu thích; khách chưa cài app dùng trang hiện vật trên web mobile-first làm dự phòng. (2026-11-30 từng cân nhắc web-only; 2026-12-01 chốt lại: QR mở thẳng app Expo.)

```mermaid
flowchart TD
    start([Bắt đầu]) --> entry{Cách mở hiện vật?}

    entry -->|Quét QR trên hiện vật| camera[Camera mặc định của điện thoại quét QR]
    entry -->|Quét QR trong app| inAppScan["Tab Scan trong app Expo quét QR"]
    entry -->|Mở website trực tiếp| browse[Danh sách / tìm kiếm hiện vật trên web]

    camera --> hasApp{Đã cài app hoặc có Expo Go demo?}
    hasApp -->|Có| deepLink["Deep link mở màn hình hiện vật trong app Expo<br/>(exp:// khi demo, artifact-guide:// với dev build,<br/>HTTPS universal link khi production)"]
    hasApp -->|Không| openUrl[Mở trang hiện vật trên web mobile]
    inAppScan --> deepLink
    deepLink --> loadArtifact[Tải thông tin hiện vật]
    browse --> loadArtifact
    openUrl --> loadArtifact

    loadArtifact --> loaded{Tải thành công?}
    loaded -->|Không, lỗi mạng/server| loadError["Hiển thị lỗi và nút thử lại"]
    loadError --> retry{Thử lại?}
    retry -->|Có| loadArtifact
    retry -->|Không| finish([Kết thúc])
    loaded -->|Có| exists{Hiện vật tồn tại?}
    exists -->|Không| notFound[Hiển thị không tìm thấy hiện vật]
    notFound --> finish
    exists -->|Có| chooseLanguage["Chọn ngôn ngữ<br/>(hoặc dùng ?lang= từ deep link / ngôn ngữ đã lưu)"]

    chooseLanguage --> translation{Có bản dịch ngôn ngữ đã chọn?}
    translation -->|Có| showContent[Hiển thị nội dung hiện vật]
    translation -->|Không| hasEnglish{Có bản dịch tiếng Anh?}
    hasEnglish -->|Có| askFallback["Hỏi có muốn xem nội dung tiếng Anh không"]
    askFallback --> fallbackChoice{Lựa chọn}
    fallbackChoice -->|Xem tiếng Anh| showEnglish["Hiển thị nội dung tiếng Anh<br/>và ghi rõ ngôn ngữ nội dung"]
    fallbackChoice -->|Hủy| showUnavailable["Giữ lựa chọn ngôn ngữ<br/>và báo chưa có nội dung phù hợp"]
    hasEnglish -->|Không| showUnavailable
    showEnglish --> showContent
    showUnavailable --> languageDecision{Đổi ngôn ngữ hoặc rời trang?}
    languageDecision -->|Đổi ngôn ngữ| chooseLanguage
    languageDecision -->|Rời trang| finish

    showContent --> favorite{Muốn lưu yêu thích?}
    favorite -->|Có| saveFavorite[Lưu hiện vật vào danh sách yêu thích trong app]
    saveFavorite --> listen
    favorite -->|Không| listen{Muốn nghe thuyết minh?}
    listen -->|Không| contentDecision{Đổi ngôn ngữ hoặc rời trang?}
    contentDecision -->|Đổi ngôn ngữ| stopOnChange[Dừng TTS nếu đang đọc]
    stopOnChange --> chooseLanguage
    contentDecision -->|Rời trang| stopOnLeave[Dừng TTS và xóa nội dung đọc chờ]
    stopOnLeave --> finish
    listen -->|Có| voice{Có voice phù hợp?}
    voice -->|Không| noVoice["Thông báo “Hiện giờ chưa có voice”<br/>và giữ nội dung chữ"]
    noVoice --> contentDecision
    voice -->|Có| speak[Bắt đầu đọc nội dung bằng TTS]
    speak --> playback{Điều khiển phát}
    playback -->|Tạm dừng| pause[Tạm dừng]
    pause --> playback
    playback -->|Tiếp tục| resume[Tiếp tục đọc]
    resume --> playback
    playback -->|Phát lại| replay[Phát lại từ đầu]
    replay --> playback
    playback -->|Dừng| stop[Ngừng đọc]
    stop --> listen
    playback -->|Đổi ngôn ngữ| stopOnChange
    playback -->|Rời trang| stopOnLeave
    playback -->|Đọc xong| contentDecision
```

**Quy tắc thể hiện trong lược đồ:** QR in tại hiện vật luôn là URL HTTPS công khai; khi Universal Links/App Links đã cấu hình, camera mặc định mở thẳng app Expo đã cài tới màn hình hiện vật, nếu chưa cài app thì fallback về trang hiện vật trên web mobile. QR demo dùng `exp://<IP-LAN>:8081/--/artifacts/<slug>?lang=vi` (Expo Go, cùng Wi-Fi) hoặc scheme `artifact-guide://artifacts/<slug>?lang=vi` (chỉ dev build/APK, không chạy trong Expo Go). Màn hình chi tiết trong app đọc `?lang=` từ deep link và áp dụng một lần. App cũng có tab Scan để quét QR trực tiếp. URL/slug không tồn tại hiển thị thông báo dễ hiểu. Nội dung tiếng Anh dự phòng chỉ hiển thị sau khi người dùng xác nhận và không tự đổi ngôn ngữ đã chọn. TTS chỉ phát theo thao tác chủ động; khi đổi ngôn ngữ hoặc rời trang, TTS đang phát phải dừng.