# P8-05 — Đối chiếu dữ liệu, bản đồ và TTS sau P8-04 (2026-11-30)

Ba commit sau báo cáo [P8-04 ngày 29/11](./P8-04-final-verification-2026-11-29.md)
làm thay đổi lớn về dữ liệu và giọng đọc:

| Commit | Thay đổi |
| --- | --- |
| `d5b058b18196988dac2eea5c4316b8d16befb038` | Cập nhật hiện vật/chủ đề, ảnh có nguồn, migration và sơ đồ 3 tầng. |
| `28a75cd29f0437206fccb408c96d3baa8cf6bd18` | Thêm cloud TTS fallback và cập nhật dependencies. |
| `f1d9b19b8c2cfe7441590704f184a70e46ed26ea` | Đổi provider mặc định sang Google proxy không cần khóa. |

Các báo cáo QA cũ vẫn mô tả đúng thời điểm chúng được chạy; số liệu 7 khu/8 mục,
45 test backend hay 92 test web không còn là trạng thái hiện tại. Báo cáo này ghi
đối chiếu giữa code, migration, test/build và tài liệu “sống” (README, PRD, TASKS,
báo cáo/vấn đáp, database README, mobile README/checklist).

## Lệnh đã chạy

| Lệnh | Kết quả |
| --- | --- |
| `cd backend && npm test && npm run build` | **Đạt** — 53 test / 15 suite, `tsc` không lỗi |
| `cd web && npm test && npm run build` | **Đạt** — 98 test / 16 file, Vite build thành công |
| `cd mobile && npm run typecheck && npm run lint` | **Đạt** — không lỗi |

Lần chạy này bổ sung một test hồi quy cho `web/src/hooks/useSpeech.ts`: khi audio
fallback không phát lại được sau nút **Tiếp tục**, hook giữ trạng thái `paused` và
hiện lỗi thay vì báo `playing`.

## Đối chiếu dữ liệu và bản đồ

| Hạng mục | Trạng thái hiện tại | Nguồn đối chiếu |
| --- | --- | --- |
| Số mục | 25 mục đã xuất bản = 14 hiện vật + 11 chủ đề trưng bày | `shared/demoArtifacts.ts`, `backend/src/db/CONTENT-REVIEW.md`, `backend/scripts/setup-local-db.sh` |
| Bản dịch | 125 bản dịch nháp (25 × `vi/en/zh/ja/ko`), chưa được biên tập viên duyệt | `shared/demoArtifacts.ts`, `backend/src/db/CONTENT-REVIEW.md` |
| Bản đồ | 3 tầng, 2 cổng, 9 tiện ích, 13 khu; mỗi tầng dùng `1000 × 600` | `shared/demoMuseumMap.ts`, `backend/src/db/seed-map.sql`, `migrate-2026-11-30-three-floor-map.sql` |
| Vị trí | 25 mục có tọa độ; demo và API cùng shape `{ floors, entrances, facilities, zones, artifacts }` | `shared/demoMuseumMap.ts`, `backend/src/services/museum-map.service.ts`, `docs/api-samples.md` |
| Ảnh | 20 ảnh chính thức từ website bảo tàng + 5 ảnh local do chủ dự án cung cấp; đã ghi nguồn/quyền dùng | `backend/src/db/image-sources.json`, `migrate-2026-11-29-official-artifact-images.sql`, `migrate-2026-11-29-local-artifact-images.sql` |
| Placeholder | Không còn URL `placehold.co` trong bộ demo dùng chung; `seed.sql` vẫn giữ placeholder cho bản nháp chưa duyệt | `shared/demoArtifacts.ts`, `backend/src/db/seed.sql` |

Migration được apply theo thứ tự tên file bằng `npm run setup:supabase` hoặc
`setup-local-db.sh`; danh sách đầy đủ nằm trong
[backend/src/db/README.md](../../backend/src/db/README.md).

## TTS sau khi đổi provider

- Web thử voice thiết bị trước. Khi voice thiếu, engine không start hoặc phát
  lỗi, web gọi `GET /api/tts/:slug?lang=` — vẫn chỉ sau thao tác bấm phát của
  người dùng.
- Backend mặc định `TTS_PROVIDER=google` qua Google Translate TTS proxy, không
  cần API key; có thể đổi sang Azure bằng `AZURE_SPEECH_KEY` và
  `AZURE_SPEECH_REGION`.
- Audio được cache 1 giờ, tối đa 100 entry, khóa theo provider/ngôn ngữ/slug/
  nội dung. Nội dung văn bản luôn hiển thị độc lập với âm thanh.
- Nút **Tiếp tục** giữ trạng thái `paused` nếu audio đám mây phát lại thất bại;
  test hồi quy nằm trong `web/src/hooks/useSpeech.test.ts`.

## Tài liệu đã đồng bộ

- `README.md`: số test, số mục, mô tả bản đồ 3 tầng, nguồn ảnh và lỗi TTS.
- `docs/PRD.md`: quy tắc fallback đám mây, Phụ lục A (3 tầng/13 khu/25 mục),
  phạm vi ngoài MVP.
- `docs/TASKS.md`: trạng thái hiện tại, task dữ liệu/QR và mục còn Blocked.
- `docs/BAO-CAO-DO-AN.md`: số liệu kiểm thử, câu trả lời TTS/bản đồ/dữ liệu.
- `docs/KE-HOACH-ADMIN-MAP-THONG-KE.md`: ghi chú quyết định ban đầu đã được cập
  nhật, không xóa lịch sử thiết kế.
- `backend/src/db/README.md`: thứ tự 8 migration và hành vi mới của `seed-map.sql`.
- `mobile/README.md`, `mobile/docs/MOBILE-TEST-CHECKLIST.md`: kỳ vọng 3 tầng/
  13 khu/25 mục, vẫn đánh `Blocked` khi chưa có thiết bị.
- `docs/qa/README.md`: bảng tổng hợp có bản đối chiếu mới; báo cáo cũ giữ nguyên
  số liệu tại thời điểm chạy.

## Giới hạn không đổi

- Không gọi API/live Supabase trong lần đối chiếu này; con số database đến từ
  migration/seed và bằng chứng integration trước đó. Không chạy `--reset`.
- Thiết bị thật, camera, quyền, TTS native, VoiceOver/TalkBack vẫn `Blocked`.
- Screen reader thật chưa kiểm tra; mobile mới chỉ có typecheck/lint.
- Chưa đo hiệu năng trên mạng/thiết bị thật và chưa có bằng chứng production mới.
- 30 ngày đầu biểu đồ analytics là dữ liệu seed, không phải truy cập thật.

## Kết luận

Code, test/build/typecheck/lint và tài liệu đã khớp với bộ dữ liệu 25 mục, bản
đồ 3 tầng và TTS fallback hiện tại. Đây là cập nhật đồng bộ, không phải nghiệm
thu mới cho các mục cần thiết bị thật hay môi trường production. Công việc tiếp
theo vẫn là rà soát 125 bản dịch, chạy E2E web/mobile trên bộ mới, kiểm thử thiết
bị thật và đo hiệu năng thực tế.
