-- Bổ sung 11 chủ đề trưng bày có ảnh chính thức từ dữ liệu scrape của website bảo tàng.
-- Đây là chủ đề/tư liệu, không phải hiện vật có mã kiểm kê riêng.
-- Nguồn ảnh được ghi trong image-sources.json. An toàn chạy lại nhiều lần.

INSERT INTO artifacts (slug, name, image_url, category, is_published)
VALUES
  ('chu-de-the-gioi-ung-ho', 'Thế giới ủng hộ Việt Nam kháng chiến chống Mỹ', 'https://www.baotangchungtichchientranh.vn/uploads/WRM_2026_23_926acc67a7.webp', 'Chủ đề trưng bày', TRUE),
  ('chu-de-toi-ac-chien-tranh', 'Tội ác chiến tranh xâm lược', 'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763867681/toiac_thumbnail_fe2580880a.webp', 'Chủ đề trưng bày', TRUE),
  ('chu-de-hau-qua-da-cam', 'Hậu quả chất độc da cam', 'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763872013/Hauqua_banner_605a1e1055.jpg', 'Chủ đề trưng bày', TRUE),
  ('chu-de-nhung-su-that-lich-su', 'Những sự thật lịch sử', 'https://www.baotangchungtichchientranh.vn/uploads/Nhung_su_that_lich_su_3_65325f0749.jpg', 'Chủ đề trưng bày', TRUE),
  ('chu-de-goro-nakamura', 'Chất độc da cam trong chiến tranh – ảnh Goro Nakamura', 'https://www.baotangchungtichchientranh.vn/uploads/DSC_09576_fe45762d1f.jpg', 'Bộ sưu tập ảnh', TRUE),
  ('chu-de-hoi-niem', 'Hồi niệm (Requiem)', 'https://www.baotangchungtichchientranh.vn/uploads/DSC_09509_a3850a53eb.jpg', 'Bộ sưu tập ảnh', TRUE),
  ('chu-de-ishikawa-bunyo', 'Việt Nam – Chiến tranh và Hòa bình (ảnh Ishikawa Bunyo)', 'https://www.baotangchungtichchientranh.vn/uploads/DSC_09590_b117f53b5c.jpg', 'Bộ sưu tập ảnh', TRUE),
  ('chu-de-che-do-lao-tu', 'Chế độ lao tù trong chiến tranh xâm lược Việt Nam', 'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763901332/LT_thumbnail_4e3964b336.webp', 'Chủ đề trưng bày', TRUE),
  ('chu-de-khat-vong-hoa-binh', 'Tranh cổ động Khát vọng hòa bình', 'https://www.baotangchungtichchientranh.vn/uploads/10_Hoa_binh_tren_khap_VN_f4619f58a1.jpg', 'Chủ đề trưng bày', TRUE),
  ('chu-de-dien-bien-phu-cauchetier', 'Ảnh Điện Biên Phủ 1952–1954 của Raymond Cauchetier', 'https://www.baotangchungtichchientranh.vn/uploads/10_0400_Navarre_Cogny_de_Castries_2c882b7a05.jpg', 'Bộ sưu tập ảnh', TRUE),
  ('chu-de-mien-bac-1965-felix-greene', 'Miền Bắc Việt Nam năm 1965 qua ảnh Felix Greene', 'https://res.cloudinary.com/dqoitnjnk/image/upload/v1763915952/Helena_Worrthen_1_fe244605be.jpg', 'Bộ sưu tập ảnh', TRUE)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  category = EXCLUDED.category,
  is_published = TRUE,
  updated_at = NOW();

INSERT INTO artifact_translations (artifact_id, language_code, title, summary, content)
SELECT artifacts.id, translation.language_code, translation.title, translation.summary, translation.content
FROM (VALUES
  ('chu-de-the-gioi-ung-ho', 'vi', 'Thế giới ủng hộ Việt Nam kháng chiến chống Mỹ (1954–1975)', '100 ảnh và 145 tư liệu, hiện vật về phong trào quốc tế ủng hộ Việt Nam.', 'Chuyên đề giới thiệu các cuộc mít tinh, biểu tình, hội nghị và tranh cổ động, biểu ngữ, truyền đơn từ các tổ chức và cá nhân khắp thế giới.
Nhiều kỷ vật do cựu chiến binh Mỹ tặng lại bảo tàng, thể hiện sự hối tiếc và lòng kính trọng đối với nhân dân Việt Nam.
Đây là chuyên đề thường xuyên tại Tầng Trệt.'),
  ('chu-de-the-gioi-ung-ho', 'en', 'The world supports Vietnam''s resistance (1954–1975)', '100 photos and 145 documents and artifacts about the international movement supporting Vietnam.', 'The exhibition shows rallies, protests, conferences, posters, banners and leaflets from organisations and individuals around the world.
It also displays objects donated by US veterans as a sign of respect and regret.
This is a permanent exhibition on the ground floor.'),
  ('chu-de-the-gioi-ung-ho', 'zh', '世界支持越南抗美救国（1954—1975）', '100幅照片和145件文献、实物，介绍国际社会支持越南的运动。', '展览呈现世界各地反对美国侵略越南的集会、示威和会议，以及海报、标语、传单等。
馆内还陈列美国老兵捐赠的纪念物，表达对战时越南人民的敬意与歉意。
该专题常年陈列于底层。'),
  ('chu-de-the-gioi-ung-ho', 'ja', '世界のベトナム抗戦支援（1954–1975）', '国際的なベトナム支援運動を紹介する100点の写真と145点の資料・展示品。', '世界各地の集会、デモ、会議やポスター、横断幕、ビラなどを展示しています。
元米兵から寄贈された品もあり、ベトナム人民への敬意と後悔を表しています。
1階の常設展示です。'),
  ('chu-de-the-gioi-ung-ho', 'ko', '세계의 베트남 항전 지원 (1954–1975)', '베트남을 지지한 국제 운동을 보여 주는 사진 100점과 자료·유물 145점.', '세계 각지의 집회·시위·회의와 포스터, 현수막, 전단 등을 전시합니다.
미국 참전 용사가 기증한 유물도 있어 베트남 국민에 대한 존경과 유감을 표현합니다.
1층 상설 전시입니다.'),
  ('chu-de-toi-ac-chien-tranh', 'vi', 'Tội ác chiến tranh xâm lược', '125 ảnh, 22 tài liệu và 243 hiện vật về chứng tích tội ác chiến tranh.', 'Chuyên đề giới thiệu những chứng tích về hậu quả của chiến tranh đối với đất nước và người dân Việt Nam.
Nội dung đề cập đến việc bắt bớ, tra tấn, sát hại dân thường và các vụ thảm sát như Sơn Mỹ năm 1968.
Đây là chuyên đề thường xuyên tại Lầu 1.'),
  ('chu-de-toi-ac-chien-tranh', 'en', 'War crimes of the aggressive war', '125 photos, 22 documents and 243 artifacts testifying to war crimes.', 'The exhibition presents evidence of the consequences of war for Vietnam and its people.
It covers arrests, torture, killings of civilians and massacres such as My Lai in 1968.
It is a permanent exhibition on the first floor.'),
  ('chu-de-toi-ac-chien-tranh', 'zh', '侵略战争的罪行', '125幅照片、22份文献和243件实物，见证战争罪行及其后果。', '展览展示战争给越南国家和人民带来的后果。
内容包括逮捕、酷刑、杀害平民以及1968年的美莱村屠杀等。
该专题常年陈列于二层。'),
  ('chu-de-toi-ac-chien-tranh', 'ja', '侵略戦争の罪', '戦争犯罪とその結果を伝える125点の写真、22点の資料、243点の展示品。', 'ベトナムとその国民に及ぼした戦争の結果を証言する展示です。
逮捕、拷問、民間人の殺害、1968年のミライ虐殺などを扱います。
2階の常設展示です。'),
  ('chu-de-toi-ac-chien-tranh', 'ko', '침략 전쟁의 죄악', '전쟁 범죄와 그 결과를 증언하는 사진 125점, 문서 22점, 유물 243점.', '베트남과 국민에게 미친 전쟁의 결과를 보여 줍니다.
체포·고문·민간인 살해와 1968년 미라이 학살 등의 내용을 다룹니다.
2층 상설 전시입니다.'),
  ('chu-de-hau-qua-da-cam', 'vi', 'Hậu quả chất độc da cam', '100 ảnh, 10 tài liệu và 20 hiện vật về hậu quả chất độc hóa học.', 'Chuyên đề trưng bày hình ảnh, tư liệu và hiện vật về hậu quả của chất độc hóa học do quân đội Mỹ gây ra.
Chiến dịch Ranch Hand (1961–1971) đã phun rải hơn 100 triệu lít hóa chất, trong đó có chất độc da cam chứa dioxin.
Nội dung cũng giới thiệu nỗ lực vượt khó của các nạn nhân chất độc da cam/dioxin.'),
  ('chu-de-hau-qua-da-cam', 'en', 'Consequences of Agent Orange', '100 photos, 10 documents and 20 artifacts on the effects of chemical toxins.', 'The display shows images, documents and objects about the consequences of chemical warfare.
Operation Ranch Hand (1961–1971) sprayed over 100 million litres of chemicals, including dioxin-containing Agent Orange.
It also highlights the resilience of Vietnamese dioxin victims.'),
  ('chu-de-hau-qua-da-cam', 'zh', '橙剂的影响', '100幅照片、10份文献和20件实物，展示化学毒剂造成的后果。', '展览通过图片、文献和实物介绍美军化学战造成的后果。
1961—1971年的“牧场手行动”喷洒了超过1亿升化学品，其中含二噁英橙剂。
展览也介绍越南橙剂/二噁英受害者克服困难的努力。'),
  ('chu-de-hau-qua-da-cam', 'ja', '枯葉剤の影響', '化学毒物の影響を伝える100点の写真、10点の資料、20点の展示品。', '米軍の化学戦がもたらした結果を写真・資料・展示品で紹介します。
1961年から1971年の「ランチハンド作戦」では1億リットル以上の化学物質が撒布されました。
ダイオキシン被害者の苦闘と逞しさも紹介しています。'),
  ('chu-de-hau-qua-da-cam', 'ko', '고엽제의 영향', '화학 독성 물질의 결과를 보여 주는 사진 100점, 문서 10점, 유물 20점.', '미군의 화학전이 가져온 결과를 사진·문서·유물로 소개합니다.
1961~1971년 ''랜치 핸드 작전''으로 1억 리터 이상의 화학 물질이 살포되었습니다.
다이옥신 피해자의 극복 노력도 다룹니다.'),
  ('chu-de-nhung-su-that-lich-su', 'vi', 'Những sự thật lịch sử', '66 ảnh, 20 tài liệu và 153 hiện vật về quá trình chiến tranh tại Việt Nam.', 'Chuyên đề giới thiệu quá trình thực dân Pháp trở lại và quân đội Mỹ can thiệp, phá hoại Hiệp định Giơnevơ.
Nội dung làm rõ việc Mỹ huy động lực lượng quân sự lớn và tiến hành chiến tranh ở cả hai miền.
Đây là chuyên đề thường xuyên tại Lầu 2.'),
  ('chu-de-nhung-su-that-lich-su', 'en', 'Historical truths', '66 photos, 20 documents and 153 artifacts about the war in Vietnam.', 'The exhibition traces the return of French colonial forces and the US intervention after the Geneva Accords.
It shows how a huge military force was deployed and war was waged in both parts of Vietnam.
It is a permanent exhibition on the second floor.'),
  ('chu-de-nhung-su-that-lich-su', 'zh', '历史真相', '66幅照片、20份文献和153件实物，介绍越南战争进程。', '展览介绍法国殖民势力卷土重来以及美国破坏《日内瓦协议》并直接介入的过程。
内容呈现美国在越南南北两地投入庞大军事力量发动战争。
该专题常年陈列于三楼。'),
  ('chu-de-nhung-su-that-lich-su', 'ja', '歴史の真実', 'ベトナム戦争の経過を伝える66点の写真、20点の資料、153点の展示品。', 'フランス植民地勢力の復帰と、ジュネーブ協定を破って米軍が介入した経過を紹介します。
南北ベトナムで大規模な軍事力が投入された事実を示しています。
3階の常設展示です。'),
  ('chu-de-nhung-su-that-lich-su', 'ko', '역사의 진실', '베트남 전쟁 과정을 보여 주는 사진 66점, 문서 20점, 유물 153점.', '프랑스 식민 세력의 복귀와 제네바 협정을 파기한 미국의 개입 과정을 소개합니다.
남과 북 베트남에 대규모 군사력이 동원된 사실을 보여 줍니다.
3층 상설 전시입니다.'),
  ('chu-de-goro-nakamura', 'vi', 'Chất độc da cam trong chiến tranh – ảnh Goro Nakamura', 'Bộ sưu tập 42 ảnh phóng sự của nhiếp ảnh gia Nhật Bản Goro Nakamura.', 'Goro Nakamura là phóng viên ảnh từ năm 1961, dành nhiều tâm sức ghi lại chiến tranh Việt Nam và thảm họa chất độc da cam.
Ông từng nhận giải Eugene Smith (1988) và nhiều giải thưởng quốc tế khác.
Bộ sưu tập 42 ảnh được trưng bày tại Lầu 2.'),
  ('chu-de-goro-nakamura', 'en', 'Agent Orange in war – photographs by Goro Nakamura', 'A collection of 42 photojournalism images by Japanese photographer Goro Nakamura.', 'Goro Nakamura worked as a press photographer from 1961 and documented the war in Vietnam and the Agent Orange disaster.
He received the Eugene Smith Award in 1988 and several other international prizes.
The collection of 42 photos is displayed on the second floor.'),
  ('chu-de-goro-nakamura', 'zh', '战争中的橙剂——中村梧郎摄影作品', '日本摄影家中村梧郎的42幅新闻摄影作品。', '中村梧郎自1961年起从事新闻摄影，长期记录越南战争与橙剂灾难。
他曾获1988年尤金·史密斯奖等多项国际奖项。
这42幅作品陈列于三楼。'),
  ('chu-de-goro-nakamura', 'ja', '戦争中の枯葉剤——中村梧郎の写真', '日本の写真家・中村梧郎による42点のフォトジャーナリズム作品。', '中村梧郎は1961年から報道カメラマンとして活動し、ベトナム戦争と枯葉剤の惨禍を記録しました。
1988年のユージン・スミス賞など受賞歴があります。
42点のコレクションは3階に展示されています。'),
  ('chu-de-goro-nakamura', 'ko', '전쟁 속 고엽제 — 고로 나카무라 사진', '일본 사진가 고로 나카무라의 사진 42점.', '나카무라는 1961년부터 보도 사진가로 활동하며 베트남 전쟁과 고엽제 재해를 기록했습니다.
1988년 유진 스미스 상 등 여러 국제 상을 받았습니다.
42점의 사진은 3층에 전시되어 있습니다.'),
  ('chu-de-hoi-niem', 'vi', 'Hồi niệm (Requiem)', '275 ảnh của 134 phóng viên chiến trường từ 11 quốc tịch hy sinh ở Đông Dương.', 'Bộ sưu tập do Tim Page và Horst Faas thực hiện với sự hỗ trợ của Thông tấn xã Việt Nam.
Hình ảnh chiếc máy ảnh của phóng viên Nhật Bản Taizo Ichinose bị đạn bắn thủng là biểu tượng của nghề nghiệp hy sinh.
Bộ sưu tập được trưng bày tại Lầu 2.'),
  ('chu-de-hoi-niem', 'en', 'Requiem', '275 photographs by 134 war correspondents from 11 nationalities who died in Indochina.', 'The collection was compiled by Tim Page and Horst Faas with support from Vietnam News Agency.
The bullet-damaged camera of Japanese photographer Taizo Ichinose is a symbol of the profession''s sacrifice.
The collection is displayed on the second floor.'),
  ('chu-de-hoi-niem', 'zh', '安魂曲（Requiem）', '来自11个国家的134名战地记者拍摄的275幅照片，他们均牺牲于印度支那。', '该藏品由蒂姆·佩奇和霍斯特·法斯在越南通讯社协助下整理。
日本记者一之濑泰造被枪弹击坏的相机是这一职业牺牲的象征。
藏品陈列于三楼。'),
  ('chu-de-hoi-niem', 'ja', 'レクイエム', 'インドシナで戦死した11か国134人の戦場カメラマンによる275点の写真。', 'ティム・ペイジとホルスト・ファースがベトナム通信社の協力でまとめたコレクションです。
日本のカメラマン一之瀬泰造の弾痕のあるカメラは、職業の犠牲の象徴です。
3階に展示されています。'),
  ('chu-de-hoi-niem', 'ko', '레퀴엠', '인도차이나에서 전사한 11개국 134명의 전쟁 기자들이 찍은 사진 275점.', '팀 페이지와 호스트 파스가 베트남 통신사의 도움으로 정리한 컬렉션입니다.
일본 기자 이치노세 타이조의 총알이 박힌 카메라는 직업적 희생의 상징입니다.
3층에 전시되어 있습니다.'),
  ('chu-de-ishikawa-bunyo', 'vi', 'Việt Nam – Chiến tranh và Hòa bình (ảnh Ishikawa Bunyo)', '123 ảnh phóng sự của nhiếp ảnh gia Nhật Bản Ishikawa Bunyo.', 'Ishikawa Bunyo sống và làm việc tại Việt Nam từ năm 1965 cho đến khi chiến tranh kết thúc.
Năm 1998, ông tặng phần lớn tác phẩm của mình cho Bảo tàng Chứng tích Chiến tranh.
Ông mong muốn giúp thế hệ trẻ hiểu về chiến tranh và giá trị của hòa bình.'),
  ('chu-de-ishikawa-bunyo', 'en', 'Vietnam – War and Peace (photographs by Ishikawa Bunyo)', '123 photojournalism images by Japanese photographer Ishikawa Bunyo.', 'Ishikawa Bunyo lived and worked in Vietnam from 1965 until the end of the war.
In 1998 he donated most of his works to the War Remnants Museum.
He hoped to help young generations understand war and the value of peace.'),
  ('chu-de-ishikawa-bunyo', 'zh', '越南——战争与和平（石川文洋摄影）', '日本摄影家石川文洋的123幅新闻摄影作品。', '石川文洋自1965年起在越南生活和工作，直到战争结束。
1998年，他将大部分作品捐赠给战争遗迹博物馆。
他希望帮助年轻一代理解战争与和平的价值。'),
  ('chu-de-ishikawa-bunyo', 'ja', 'ベトナム――戦争と平和（石川文洋の写真）', '日本の写真家・石川文洋による123点のフォトジャーナリズム作品。', '石川文洋は1965年から戦争終了までベトナムで生活し、取材しました。
1998年に作品の大部分を戦争証跡博物館に寄贈しました。
若い世代に戦争と平和の価値を伝えたいと願っていました。'),
  ('chu-de-ishikawa-bunyo', 'ko', '베트남 — 전쟁과 평화 (이시카와 분요 사진)', '일본 사진가 이시카와 분요의 사진 123점.', '이시카와 분요는 1965년부터 전쟁이 끝날 때까지 베트남에서 생활하며 취재했습니다.
1998년 작품 대부분을 전쟁증적박물관에 기증했습니다.
젊은 세대가 전쟁과 평화의 가치를 이해하길 바랐습니다.'),
  ('chu-de-che-do-lao-tu', 'vi', 'Chế độ lao tù trong chiến tranh xâm lược Việt Nam', '40 ảnh, 14 bảng trích, bản đồ và 21 hiện vật về hơn 200 nhà tù.', 'Chuyên đề giới thiệu hệ thống nhà tù do Mỹ và chính quyền Sài Gòn dựng lên để đàn áp người yêu nước.
Nội dung nhắc đến Côn Đảo, Phú Quốc, Chí Hòa, Tân Hiệp, Thủ Đức và mô hình chuồng cọp được tái hiện.
Đây là chuyên đề thường xuyên trong khu nhà ngoài sân.'),
  ('chu-de-che-do-lao-tu', 'en', 'The prison system during the war in Vietnam', '40 photos, 14 panels, maps and 21 artifacts about more than 200 prisons.', 'The exhibition presents the prison system built by the US and Saigon authorities to suppress patriots.
It refers to Con Dao, Phu Quoc, Chi Hoa, Tan Hiep, Thu Duc and a recreated tiger cage.
It is a permanent exhibition in the outdoor annex.'),
  ('chu-de-che-do-lao-tu', 'zh', '越南战争中的监狱制度', '40幅照片、14块图板、地图和21件实物，介绍200多所监狱。', '展览介绍美国和西贡政权为镇压爱国者而建立的监狱系统。
内容涉及昆岛、富国、志和、新协、守德以及复原的“虎笼”。
该专题常年陈列于室外展馆。'),
  ('chu-de-che-do-lao-tu', 'ja', 'ベトナム戦争時の刑務所制度', '200か所以上の刑務所を紹介する40点の写真、14点のパネル、地図、21点の展示品。', '米国とサイゴン政権が愛国者を弾圧するために築いた刑務所制度を紹介します。
コンダオ、フーコック、チーホア、タンヒエップ、トゥドゥックや再現された「虎の檻」に触れています。
屋外の別館に常設展示されています。'),
  ('chu-de-che-do-lao-tu', 'ko', '베트남 전쟁 시기의 감옥 제도', '200여 개 감옥을 소개하는 사진 40점, 패널 14점, 지도, 유물 21점.', '미국과 사이공 정권이 애국자를 탄압하기 위해 만든 감옥 체계를 소개합니다.
꼰다오, 푸꾸옥, 지호아, 떤히엡, 투득과 재현된 ''호랑이 우리''를 다룹니다.
야외 별관 상설 전시입니다.'),
  ('chu-de-khat-vong-hoa-binh', 'vi', 'Tranh cổ động Khát vọng hòa bình', 'Cuộc vận động sáng tác và triển lãm tranh cổ động năm 2014 về giá trị hòa bình.', 'Bảo tàng phối hợp với Trường Đại học Mỹ thuật TP.HCM tổ chức cuộc vận động sáng tác năm 2014.
Các tranh cổ động phản ánh nhận thức và khát vọng hòa bình của lớp trẻ thành phố.
Chủ đề này gắn với khu giáo dục thiếu nhi “Bồ câu trắng” tại Lầu 2.'),
  ('chu-de-khat-vong-hoa-binh', 'en', 'Peace Aspiration posters', 'A 2014 poster competition and exhibition about the value of peace.', 'The museum coordinated with the HCMC University of Fine Arts to organise the 2014 competition.
The posters reflect young people''s awareness and aspiration for peace.
The theme is linked to the children''s education area on the second floor.'),
  ('chu-de-khat-vong-hoa-binh', 'zh', '渴望和平宣传画', '2014年以和平价值为主题的宣传画创作与展览活动。', '博物馆与胡志明市美术大学于2014年联合举办创作活动。
作品反映了城市青年对和平价值的认识与向往。
该主题与三楼“白鸽”儿童教育区相关。'),
  ('chu-de-khat-vong-hoa-binh', 'ja', '平和への願いポスター', '平和の価値をテーマにした2014年のポスター公募・展覧会。', '博物館は2014年にホーチミン市美術大学と共同で公募を実施しました。
作品は若い世代の平和への意識と願いを反映しています。
3階の「白鳩」子ども教育コーナーに関連しています。'),
  ('chu-de-khat-vong-hoa-binh', 'ko', '평화를 향한 염원 포스터', '평화의 가치를 주제로 한 2014년 포스터 공모·전시.', '박물관은 2014년 호치민시 미술대학과 함께 공모전을 열었습니다.
작품은 도시 청년들의 평화에 대한 인식과 염원을 보여 줍니다.
3층 ''흰 비둘기'' 아동 교육 코너와 관련 있습니다.'),
  ('chu-de-dien-bien-phu-cauchetier', 'vi', 'Ảnh Điện Biên Phủ 1952–1954 của Raymond Cauchetier', 'Ảnh về Điện Biên Phủ của phóng viên chiến trường người Pháp Raymond Cauchetier.', 'Raymond Cauchetier là nhiếp ảnh gia quân đội Pháp, ghi lại nhiều khoảnh khắc của chiến tranh Đông Dương.
Ông đặc biệt nổi tiếng với góc nhìn trên không về Điện Biên Phủ.
Các hình ảnh được tuyển chọn trong sách “Bầu trời chiến tranh ở Đông Dương”.'),
  ('chu-de-dien-bien-phu-cauchetier', 'en', 'Dien Bien Phu photographs by Raymond Cauchetier (1952–1954)', 'Photographs of Dien Bien Phu by French war photographer Raymond Cauchetier.', 'Raymond Cauchetier was a French military photographer who documented the Indochina war.
He is known especially for aerial views of Dien Bien Phu.
His images appear in the book ''The Sky of War in Indochina''.'),
  ('chu-de-dien-bien-phu-cauchetier', 'zh', '雷蒙·考谢捷拍摄的奠边府（1952—1954）', '法国战地记者雷蒙·考谢捷拍摄的奠边府照片。', '雷蒙·考谢捷是法国军事摄影师，记录了印度支那战争的许多瞬间。
他尤其以奠边府的航拍视角闻名。
作品收录于《印度支那战争的天空》一书。'),
  ('chu-de-dien-bien-phu-cauchetier', 'ja', 'レイモン・コーシェのディエンビエンフー写真（1952–1954）', 'フランス戦場カメラマン、レイモン・コーシェによるディエンビエンフーの写真。', 'コーシェはフランス軍の写真家としてインドシナ戦争を記録しました。
特にディエンビエンフーの空撮で知られています。
作品は『インドシナ戦争の空』に収録されています。'),
  ('chu-de-dien-bien-phu-cauchetier', 'ko', '레몽 코셰의 디엔비엔푸 사진 (1952–1954)', '프랑스 종군 기자 레몽 코셰가 찍은 디엔비엔푸 사진.', '코셰는 프랑스 군 사진가로 인도차이나 전쟁을 기록했습니다.
특히 디엔비엔푸 항공 사진으로 유명합니다.
작품은 『인도차이나 전쟁의 하늘』에 수록되었습니다.'),
  ('chu-de-mien-bac-1965-felix-greene', 'vi', 'Miền Bắc Việt Nam năm 1965 qua ảnh Felix Greene', 'Bộ ảnh do Felix Greene chụp năm 1965, do bà Helena Worthen tặng bảo tàng năm 2016.', 'Felix Greene được phép tác nghiệp nhiều tuần tại miền Bắc Việt Nam cuối năm 1965.
Ông mong những hình ảnh này giúp người xem hiểu về đất nước, con người và hậu quả của các đợt ném bom.
Bộ ảnh được bà Helena Worthen tặng Bảo tàng Chứng tích Chiến tranh ngày 07/01/2016.'),
  ('chu-de-mien-bac-1965-felix-greene', 'en', 'North Vietnam in 1965 through Felix Greene''s photographs', 'Photos taken by Felix Greene in 1965, donated to the museum by Helena Worthen in 2016.', 'Felix Greene was allowed to work for several weeks in North Vietnam in late 1965.
He hoped the images would help viewers understand the country, its people and the effects of bombing.
Helena Worthen donated the collection to the museum on 7 January 2016.'),
  ('chu-de-mien-bac-1965-felix-greene', 'zh', '费利克斯·格林镜头下的1965年越南北方', '费利克斯·格林1965年拍摄、2016年由海伦娜·沃森捐赠的照片。', '1965年末，格林获准在越南北方采访数周。
他希望这些照片能帮助人们了解当地的人民以及轰炸造成的后果。
2016年1月7日，海伦娜·沃森将这组照片捐给博物馆。'),
  ('chu-de-mien-bac-1965-felix-greene', 'ja', 'フェリックス・グリーンの1965年北ベトナム写真', '1965年に撮影され、2016年にヘレナ・ワーゼンが寄贈した写真群。', 'グリーンは1965年末に北ベトナムで数週間の取材を許可されました。
写真を通じて、国や人々、爆撃の結果を伝えたいと願いました。
2016年1月7日にヘレナ・ワーゼンから博物館に寄贈されました。'),
  ('chu-de-mien-bac-1965-felix-greene', 'ko', '펠릭스 그린이 찍은 1965년 베트남 북부', '1965년에 촬영하고 2016년 헬레나 워든이 기증한 사진 모음.', '그린은 1965년 말 베트남 북부에서 수 주간 취재할 수 있었습니다.
그는 사진이 사람들과 폭격의 결과를 이해하는 데 도움이 되기를 바랐습니다.
2016년 1월 7일 헬레나 워든이 박물관에 기증했습니다.')
) AS translation(slug, language_code, title, summary, content)
JOIN artifacts ON artifacts.slug = translation.slug
ON CONFLICT (artifact_id, language_code) DO UPDATE SET
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  content = EXCLUDED.content,
  updated_at = NOW();

UPDATE artifacts
SET zone_id = positions.zone_id,
    map_x = positions.map_x,
    map_y = positions.map_y,
    updated_at = NOW()
FROM (VALUES
  ('chu-de-the-gioi-ung-ho', 'zone-10', 790, 350),
  ('chu-de-toi-ac-chien-tranh', 'zone-6', 450, 400),
  ('chu-de-hau-qua-da-cam', 'zone-7', 800, 110),
  ('chu-de-nhung-su-that-lich-su', 'zone-1', 800, 110),
  ('chu-de-goro-nakamura', 'zone-4', 420, 230),
  ('chu-de-hoi-niem', 'zone-2', 800, 400),
  ('chu-de-ishikawa-bunyo', 'zone-3', 420, 400),
  ('chu-de-che-do-lao-tu', 'zone-12', 125, 340),
  ('chu-de-khat-vong-hoa-binh', 'zone-5', 800, 245),
  ('chu-de-dien-bien-phu-cauchetier', 'zone-1', 700, 110),
  ('chu-de-mien-bac-1965-felix-greene', 'zone-1', 900, 110)
) AS positions(slug, zone_id, map_x, map_y)
WHERE artifacts.slug = positions.slug
  -- Bản đồ 3 tầng được seed ở seed-map.sql; bỏ qua nếu khu chưa tồn tại
  -- (database cũ chạy lại migration theo thứ tự tên file).
  AND EXISTS (SELECT 1 FROM museum_zones WHERE id = positions.zone_id);
