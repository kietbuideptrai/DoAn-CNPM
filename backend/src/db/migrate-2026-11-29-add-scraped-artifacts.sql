-- Bổ sung 3 hiện vật có ảnh chính thức từ dữ liệu scrape của website bảo tàng.
-- Nguồn ảnh được ghi trong image-sources.json. An toàn chạy lại nhiều lần.

INSERT INTO artifacts (slug, name, image_url, category, is_published)
VALUES
  ('bom-cbu-55', 'Bom chùm CBU-55', 'https://www.baotangchungtichchientranh.vn/uploads/IMG_7178_74c1d726aa.jpg', 'Vũ khí', TRUE),
  ('thu-phan-khac-hy', 'Thư của Thiếu tướng Phan Khắc Hy', 'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914908/02_1b5443f82c.jpg', 'Thư tay thời chiến', TRUE),
  ('thu-xuan-thanh', 'Thư của ông Xuân Thanh', 'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914908/14603b_Buc_thu_cua_ong_Xuan_Thanh_viet_ngay_15_10_1969_9a811cd6f2.jpg', 'Thư tay thời chiến', TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  category = EXCLUDED.category,
  is_published = TRUE,
  updated_at = NOW();

INSERT INTO artifact_translations (artifact_id, language_code, title, summary, content)
SELECT artifacts.id, translation.language_code, translation.title, translation.summary, translation.content
FROM (VALUES
  ('bom-cbu-55', 'en', 'CBU-55 cluster bomb', 'A US thermobaric cluster bomb used in the Vietnam War.', 'CBU-55 (Cluster Bomb Unit 55) was one of the first thermobaric weapons used in combat.
It released three BLU-73/B submunitions that created a fuel-air cloud and a powerful pressure wave, especially dangerous in enclosed spaces such as caves and tunnels.
The US military tested it in Vietnam from 1971 and first used it operationally in Quang Tri in 1972.'),
  ('bom-cbu-55', 'ja', 'CBU-55 クラスター爆弾', 'ベトナム戦争で使用された米国製の熱圧力クラスター爆弾です。', 'CBU-55（Cluster Bomb Unit 55）は、実戦で使用された初期の熱圧力兵器の一つです。
3発のBLU-73/B子爆弾を放出し、燃料と空気の雲を形成して強力な圧力波を発生させました。洞窟や地下壕などの密閉空間では特に危険でした。
米軍は1971年からベトナムで試験し、1972年にクアンチで初めて実戦使用しました。'),
  ('bom-cbu-55', 'ko', 'CBU-55 집속폭탄', '베트남 전쟁에서 사용된 미국산 열압력 집속폭탄입니다.', 'CBU-55(Cluster Bomb Unit 55)는 실전에 배치된 최초의 열압력 무기 중 하나입니다.
3개의 BLU-73/B 소탄을 방출해 연료-공기 구름과 강력한 압력파를 만들었으며, 동굴과 참호 같은 밀폐 공간에서 특히 위험했습니다.
미군은 1971년부터 베트남에서 시험했고 1972년 꽝찌에서 처음 실전 사용했습니다.'),
  ('bom-cbu-55', 'vi', 'Bom chùm CBU-55', 'Loại bom chùm nhiệt áp do Mỹ sử dụng trong chiến tranh Việt Nam.', 'CBU-55 (Cluster Bomb Unit 55) là một trong những thế hệ vũ khí nhiệt áp đầu tiên được triển khai trong thực chiến.
Bom mẹ SUU-49/B thả 3 bom con BLU-73/B, tạo đám mây nhiên liệu - không khí và sóng xung kích cực mạnh, đặc biệt nguy hiểm trong hang động, hầm ngầm.
Quân đội Mỹ thử nghiệm loại bom này tại Việt Nam từ năm 1971 và sử dụng chính thức lần đầu tại Quảng Trị năm 1972.'),
  ('bom-cbu-55', 'zh', 'CBU-55集束炸弹', '美国在越南战争中使用的一款温压集束炸弹。', 'CBU-55（Cluster Bomb Unit 55）是最早投入实战的温压武器之一。
母弹释放3枚BLU-73/B子弹药，形成燃料空气云并产生强烈压力波，在洞穴和地下坑道等密闭空间尤为危险。
美军自1971年起在越南试验该弹，1972年在广治首次正式使用。'),
  ('thu-phan-khac-hy', 'en', 'Letter from Major General Phan Khac Hy', 'A wartime letter sent to his wife on 5 March 1966.', 'This is a letter from Major General Phan Khac Hy to his wife, dated 5 March 1966.
The museum displays it as a personal testimony of the war, showing the human feelings and family ties behind the historical events.
The original letter is part of the museum collection of wartime letters.'),
  ('thu-phan-khac-hy', 'ja', 'ファン・カック・ヒー少将の手紙', '1966年3月5日に妻へ送られた戦時の手紙です。', 'これは1966年3月5日付でファン・カック・ヒー少将が妻に宛てた手紙です。
博物館では、歴史の背後にある個人の感情と家族の絆を伝える戦争の証言として展示しています。
原本は博物館の戦時中の手紙コレクションの一部です。'),
  ('thu-phan-khac-hy', 'ko', '판 카크 히 소장의 편지', '1966년 3월 5일 아내에게 보낸 전시 편지입니다.', '이것은 1966년 3월 5일 판 카크 히 소장이 아내에게 보낸 편지입니다.
박물관은 역사 이면의 개인적 감정과 가족의 유대를 보여 주는 전쟁의 증언으로 이 편지를 전시합니다.
원본은 박물관의 전시 편지 소장품 중 하나입니다.'),
  ('thu-phan-khac-hy', 'vi', 'Thư của Thiếu tướng Phan Khắc Hy', 'Bức thư gửi cho vợ ngày 05/3/1966 trong thời chiến.', 'Đây là bức thư của Thiếu tướng Phan Khắc Hy gửi cho vợ, đề ngày 05/3/1966.
Bảo tàng trưng bày bức thư như một chứng tích cá nhân của chiến tranh, cho thấy tình cảm và mối gắn kết gia đình đằng sau những sự kiện lịch sử.
Bản gốc nằm trong bộ sưu tập thư tay thời chiến của bảo tàng.'),
  ('thu-phan-khac-hy', 'zh', '潘克希少将的家书', '1966年3月5日写给妻子的战时家书。', '这是潘克希少将1966年3月5日写给妻子的信。
博物馆将其作为战争的个人见证展出，展现历史事件背后普通人的情感与家庭纽带。
原件收藏于博物馆的战时书信藏品中。'),
  ('thu-xuan-thanh', 'en', 'Letter from Mr. Xuan Thanh', 'A letter written to his comrades while hospitalised on 15 October 1969.', 'This is a letter written by Mr. Xuan Thanh to his comrades while he was in hospital on 15 October 1969.
It reflects the comradeship and concern shared among soldiers during the war.
The museum keeps the letter as part of its wartime letters collection.'),
  ('thu-xuan-thanh', 'ja', 'スアン・タン氏の手紙', '1969年10月15日に入院中に戦友へ書かれた手紙です。', 'これは1969年10月15日、スアン・タン氏が入院中に戦友へ書いた手紙です。
戦争中の兵士たちの戦友愛と気遣いを反映しています。
博物館はこの手紙を戦時中の手紙コレクションの一部として保管しています。'),
  ('thu-xuan-thanh', 'ko', '쉬안 탄의 편지', '1969년 10월 15일 입원 중 전우에게 쓴 편지입니다.', '이것은 1969년 10월 15일 쉬안 탄이 병원에 입원해 있으면서 전우에게 쓴 편지입니다.
전쟁 중 병사들이 서로에게 느꼈던 전우애와 염려를 보여 줍니다.
박물관은 이 편지를 전시 편지 소장품의 일부로 보관하고 있습니다.'),
  ('thu-xuan-thanh', 'vi', 'Thư của ông Xuân Thanh', 'Bức thư viết cho đồng đội khi đang nằm viện ngày 15/10/1969.', 'Đây là bức thư của ông Xuân Thanh viết cho đồng đội khi đang nằm viện ngày 15/10/1969.
Bức thư thể hiện tình đồng đội và sự quan tâm của người lính trong những năm chiến tranh.
Hiện vật thuộc bộ sưu tập thư tay thời chiến của bảo tàng.'),
  ('thu-xuan-thanh', 'zh', '春清同志的书信', '1969年10月15日住院期间写给战友的信。', '这是春清同志1969年10月15日住院期间写给战友的信。
信中体现了战争年代士兵之间的战友情谊与关切。
博物馆将其作为战时书信藏品之一保存。')
) AS translation(slug, language_code, title, summary, content)
JOIN artifacts ON artifacts.slug = translation.slug
ON CONFLICT (artifact_id, language_code) DO UPDATE SET
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  content = EXCLUDED.content,
  updated_at = NOW();

-- Gán vị trí bản đồ cho các hiện vật mới (Tầng Trệt).
UPDATE artifacts
SET zone_id = positions.zone_id,
    map_x = positions.map_x,
    map_y = positions.map_y,
    updated_at = NOW()
FROM (VALUES
  ('bom-cbu-55', 'zone-10', 790, 260),
  ('thu-phan-khac-hy', 'zone-10', 400, 230),
  ('thu-xuan-thanh', 'zone-10', 400, 350)
) AS positions(slug, zone_id, map_x, map_y)
WHERE artifacts.slug = positions.slug
  -- Bản đồ 3 tầng được seed ở seed-map.sql; bỏ qua nếu khu chưa tồn tại
  -- (database cũ chạy lại migration theo thứ tự tên file).
  AND EXISTS (SELECT 1 FROM museum_zones WHERE id = positions.zone_id);
