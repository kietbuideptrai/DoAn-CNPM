-- Ảnh chính thức từ Bảo tàng Chứng tích Chiến tranh đã được xác nhận quyền dùng.
-- Cập nhật ảnh cho các hiện vật trùng khớp và bổ sung 3 hiện vật mới.
-- An toàn chạy lại nhiều lần.

UPDATE artifacts
SET image_url = 'https://www.baotangchungtichchientranh.vn/uploads/Bai_bom_02_3_98211a131e.jpg',
    updated_at = NOW()
WHERE slug = 'blu-82';

UPDATE artifacts
SET image_url = 'https://www.baotangchungtichchientranh.vn/uploads/02a_Xe_tang_M48_b546f5e2ab.jpg',
    updated_at = NOW()
WHERE slug = 'm48-patton';

UPDATE artifacts
SET image_url = 'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914950/medium_125a_May_bay_UH_1_H_so_125_0c5ccc5f77.jpg',
    updated_at = NOW()
WHERE slug = 'uh-1-huey';

INSERT INTO artifacts (slug, name, image_url, category, is_published)
VALUES
  (
    'may-bay-a-37b',
    'Máy bay A-37B',
    'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914949/medium_96a_May_bay_A37_B_82fa8dadd9.jpg',
    'Máy bay',
    TRUE
  ),
  (
    'huy-hieu-sos',
    'Huy hiệu SOS',
    'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914980/medium_15342_Huy_hieu_SOS_e5bf56f1ce.jpg',
    'Huy hiệu phản chiến',
    TRUE
  ),
  (
    'huy-hieu-beiheren',
    'Huy hiệu phản chiến Beiheren',
    'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914979/medium_12430_Huy_hieu_phan_chien_a382182322.jpg',
    'Huy hiệu phản chiến',
    TRUE
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  category = EXCLUDED.category,
  is_published = TRUE,
  updated_at = NOW();

INSERT INTO artifact_translations (artifact_id, language_code, title, summary, content)
SELECT artifacts.id, translation.language_code, translation.title, translation.summary, translation.content
FROM (VALUES
  ('may-bay-a-37b', 'vi', 'Máy bay A-37B', 'Máy bay cường kích phản lực hạng nhẹ, từng được dùng nhiều trong chiến tranh Việt Nam.', 'A-37B là máy bay cường kích phản lực hạng nhẹ, có hỏa lực tương đối mạnh nhưng tốc độ chậm và cơ động kém.
Loại máy bay này được dùng để oanh tạc mục tiêu mặt đất, mặt biển và hộ tống máy bay vận tải, đoàn xe tiếp tế.
Đã có hơn 500 máy bay A-37 được chế tạo và gửi sang Việt Nam, thực hiện khoảng 100.000 phi vụ trên bầu trời Nam Việt Nam.'),
  ('may-bay-a-37b', 'en', 'A-37B Dragonfly attack aircraft', 'A light jet attack aircraft widely used in the Vietnam War.', 'The A-37B is a light jet attack aircraft with relatively strong firepower but low speed and limited maneuverability.
It was used to attack ground and sea targets and to escort transport aircraft and supply convoys.
More than 500 A-37 aircraft were sent to Vietnam, flying around 100,000 sorties over southern Vietnam.'),
  ('may-bay-a-37b', 'zh', 'A-37B“蜻蜓”攻击机', '越南战争中广泛使用的轻型喷气攻击机。', 'A-37B是一种火力较强的轻型喷气攻击机，但速度较慢、机动性有限。
它曾用于攻击地面和海上目标，并为运输机和补给车队护航。
共有500多架A-37被送往越南，在南越上空执行了约10万架次任务。'),
  ('may-bay-a-37b', 'ja', 'A-37B ドラゴンフライ攻撃機', 'ベトナム戦争で広く使用された軽量ジェット攻撃機です。', 'A-37Bは比較的強力な火力を持つ軽量ジェット攻撃機ですが、速度は遅く機動性は高くありませんでした。
地上・海上目標の攻撃や、輸送機・補給車列の護衛に使用されました。
500機以上のA-37がベトナムに送られ、南ベトナム上空で約10万回の出撃を行いました。'),
  ('may-bay-a-37b', 'ko', 'A-37B 드래곤플라이 공격기', '베트남 전쟁에서 널리 사용된 경량 제트 공격기입니다.', 'A-37B는 비교적 강한 화력을 가진 경량 제트 공격기이지만 속도가 느리고 기동성이 제한적이었습니다.
지상 및 해상 목표 공격과 수송기·보급 차량 호위에 사용되었습니다.
500대 이상의 A-37이 베트남으로 보내져 남베트남 상공에서 약 10만 차례 출격했습니다.'),

  ('huy-hieu-sos', 'vi', 'Huy hiệu SOS', 'Huy hiệu phản chiến do chính người lính Hải quân Mỹ làm ra.', 'Huy hiệu phản chiến với ba chữ cái SOS do chính những người lính thuộc lực lượng Hải quân Mỹ làm ra.
Ba chữ cái này mang ý nghĩa “Stop our ships - Support our sailors”, tạm dịch là “Hãy ngăn chặn những chiếc tàu của chúng ta - Hãy ủng hộ các thủy thủ của chúng ta”.
Hiện vật là chứng tích về các phong trào phản chiến trong chiến tranh Việt Nam.'),
  ('huy-hieu-sos', 'en', 'SOS anti-war badge', 'A badge made by US Navy sailors during the anti-war movement.', 'This badge bears the letters SOS, made by US Navy servicemen themselves.
The letters stand for “Stop our ships - Support our sailors”.
The museum displays it as a testimony to anti-war protests during the Vietnam War.'),
  ('huy-hieu-sos', 'zh', 'SOS 反战徽章', '由美国海军士兵亲手制作的反战徽章。', '这枚徽章上的 SOS 字母由美国海军士兵自己制作。
其含义是“Stop our ships - Support our sailors”（停止我们的舰船，支持我们的水兵）。
博物馆将其作为越南战争时期反战运动的见证展出。'),
  ('huy-hieu-sos', 'ja', 'SOS 反戦バッジ', '米海軍の兵士たちが制作した反戦バッジです。', 'このバッジに刻まれたSOSは、米海軍の兵士自身によって作られました。
文字は「Stop our ships - Support our sailors」を意味します。
博物館では、ベトナム戦争期の反戦運動を伝える資料として展示しています。'),
  ('huy-hieu-sos', 'ko', 'SOS 반전 배지', '미국 해군 병사들이 만든 반전 배지입니다.', '이 배지의 SOS 글자는 미국 해군 병사들이 직접 만들었습니다.
이 글자는 “Stop our ships - Support our sailors”를 뜻합니다.
박물관은 베트남 전쟁 당시 반전 운동을 보여 주는 자료로 전시하고 있습니다.'),

  ('huy-hieu-beiheren', 'vi', 'Huy hiệu phản chiến Beiheren', 'Huy hiệu phản chiến của Nhật Bản với dòng chữ “Đừng giết người”.', '“Đừng giết người” là dòng chữ trên chiếc huy hiệu phản chiến do Liên đoàn Vì hòa bình Việt Nam (Beheiren - Nhật Bản) phát hành.
Huy hiệu xuất hiện lần đầu năm 1967, do ông Wada Makoto thiết kế mẫu và họa sĩ Taro Okamoto viết chữ.
Beheiren phát hành huy hiệu này rộng rãi trong suốt quá trình hoạt động phản đối chiến tranh xâm lược của Mỹ ở Việt Nam.'),
  ('huy-hieu-beiheren', 'en', 'Beheiren anti-war badge', 'A Japanese anti-war badge bearing the words “Don''t kill people”.', 'The badge carries the words “Don''t kill people” and was issued by the Beheiren peace movement in Japan.
It first appeared in 1967, with a design by Wada Makoto and lettering by the painter Taro Okamoto.
Beheiren distributed it widely as part of the movement opposing the war in Vietnam.'),
  ('huy-hieu-beiheren', 'zh', '日本反战组织徽章（Beheiren）', '写着“不要杀人”的日本反战徽章。', '这枚徽章上写着“不要杀人”，由日本和平组织 Beheiren 发行。
它于1967年首次出现，由和田诚设计，画家冈本太郎题字。
Beheiren 在反对美国侵略越南战争的活动中广泛发行了这枚徽章。'),
  ('huy-hieu-beiheren', 'ja', 'ベ平連の反戦バッジ', '「殺すな」の文字が刻まれた日本の反戦バッジです。', 'このバッジには「殺すな」という言葉が記され、日本の平和団体ベ平連によって発行されました。
1967年に初めて登場し、和田誠がデザインし、岡本太郎が文字を書き込みました。
ベ平連はベトナム戦争に反対する運動の中でこのバッジを広く配布しました。'),
  ('huy-hieu-beiheren', 'ko', '베헤이렌 반전 배지', '“사람을 죽이지 마라”는 글자가 있는 일본의 반전 배지입니다.', '이 배지에는 “사람을 죽이지 마라”는 문구가 있으며 일본의 평화단체 베헤이렌이 발행했습니다.
1967년에 처음 등장했고 와다 마코토가 디자인하고 화가 오카모토 다로가 글을 썼습니다.
베헤이렌은 베트남 전쟁 반대 운동에서 이 배지를 널리 배포했습니다.')
) AS translation(slug, language_code, title, summary, content)
JOIN artifacts ON artifacts.slug = translation.slug
ON CONFLICT (artifact_id, language_code) DO UPDATE SET
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  content = EXCLUDED.content,
  updated_at = NOW();
