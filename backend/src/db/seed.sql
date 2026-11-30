-- Development seed: 8 artifacts exported from the demo Supabase database with draft translations.
-- Adds missing rows only. Images remain placeholders pending rights confirmation.

BEGIN;

INSERT INTO artifacts (slug, name, image_url, category, is_published)
VALUES
  ('a-1-skyraider', 'Máy bay cường kích A-1 Skyraider', 'https://placehold.co/800x600?text=A-1+Skyraider', 'Máy bay', FALSE),
  ('blu-82', 'Bom BLU-82 (bom 7 tấn)', 'https://placehold.co/800x600?text=BLU-82', 'Vũ khí', FALSE),
  ('chuong-cop-con-dao', 'Mô hình chuồng cọp Côn Đảo', 'https://placehold.co/800x600?text=Chuong+cop+Con+Dao', 'Chứng tích tội ác', FALSE),
  ('f-5a', 'Máy bay chiến đấu F-5A', 'https://placehold.co/800x600?text=F-5A', 'Máy bay', FALSE),
  ('m48-patton', 'Xe tăng M48 Patton', 'https://placehold.co/800x600?text=M48+Patton', 'Xe tăng', FALSE),
  ('may-chem', 'Máy chém thời Pháp thuộc và chính quyền Ngô Đình Diệm', 'https://placehold.co/800x600?text=May+chem', 'Chứng tích tội ác', FALSE),
  ('phao-155mm', 'Pháo 155 mm', 'https://placehold.co/800x600?text=Phao+155mm', 'Pháo', FALSE),
  ('uh-1-huey', 'Máy bay trực thăng UH-1 Huey', 'https://placehold.co/800x600?text=UH-1+Huey', 'Máy bay', FALSE),
  ('bom-cbu-55', 'Bom chùm CBU-55', 'https://placehold.co/800x600?text=Bom+chum+CBU-55', 'Vũ khí', FALSE),
  ('thu-phan-khac-hy', 'Thư của Thiếu tướng Phan Khắc Hy', 'https://placehold.co/800x600?text=Thu+Phan+Khac+Hy', 'Thư tay thời chiến', FALSE),
  ('thu-xuan-thanh', 'Thư của ông Xuân Thanh', 'https://placehold.co/800x600?text=Thu+Xuan+Thanh', 'Thư tay thời chiến', FALSE),
  ('chu-de-the-gioi-ung-ho', 'Thế giới ủng hộ Việt Nam kháng chiến chống Mỹ', 'https://placehold.co/800x600?text=Chu+de', 'Chủ đề trưng bày', FALSE),
  ('chu-de-toi-ac-chien-tranh', 'Tội ác chiến tranh xâm lược', 'https://placehold.co/800x600?text=Chu+de', 'Chủ đề trưng bày', FALSE),
  ('chu-de-hau-qua-da-cam', 'Hậu quả chất độc da cam', 'https://placehold.co/800x600?text=Chu+de', 'Chủ đề trưng bày', FALSE),
  ('chu-de-nhung-su-that-lich-su', 'Những sự thật lịch sử', 'https://placehold.co/800x600?text=Chu+de', 'Chủ đề trưng bày', FALSE),
  ('chu-de-goro-nakamura', 'Chất độc da cam trong chiến tranh – ảnh Goro Nakamura', 'https://placehold.co/800x600?text=Chu+de', 'Bộ sưu tập ảnh', FALSE),
  ('chu-de-hoi-niem', 'Hồi niệm (Requiem)', 'https://placehold.co/800x600?text=Chu+de', 'Bộ sưu tập ảnh', FALSE),
  ('chu-de-ishikawa-bunyo', 'Việt Nam – Chiến tranh và Hòa bình (ảnh Ishikawa Bunyo)', 'https://placehold.co/800x600?text=Chu+de', 'Bộ sưu tập ảnh', FALSE),
  ('chu-de-che-do-lao-tu', 'Chế độ lao tù trong chiến tranh xâm lược Việt Nam', 'https://placehold.co/800x600?text=Chu+de', 'Chủ đề trưng bày', FALSE),
  ('chu-de-khat-vong-hoa-binh', 'Tranh cổ động Khát vọng hòa bình', 'https://placehold.co/800x600?text=Chu+de', 'Chủ đề trưng bày', FALSE),
  ('chu-de-dien-bien-phu-cauchetier', 'Ảnh Điện Biên Phủ 1952–1954 của Raymond Cauchetier', 'https://placehold.co/800x600?text=Chu+de', 'Bộ sưu tập ảnh', FALSE),
  ('chu-de-mien-bac-1965-felix-greene', 'Miền Bắc Việt Nam năm 1965 qua ảnh Felix Greene', 'https://placehold.co/800x600?text=Chu+de', 'Bộ sưu tập ảnh', FALSE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO artifact_translations (artifact_id, language_code, title, summary, content)
SELECT artifacts.id, translation.language_code, translation.title, translation.summary, translation.content
FROM (VALUES
  ('a-1-skyraider', 'en', 'A-1 Skyraider attack aircraft', 'A US-made propeller-driven attack aircraft used for ground support.', 'The A-1 Skyraider is a propeller-driven attack aircraft made in the United States.
It was used to strike ground targets and to support infantry forces.
This exhibit shows the variety of aircraft used during the Vietnam War.'),
  ('a-1-skyraider', 'ja', 'A-1スカイレイダー攻撃機', '地上支援に使用された米国製のプロペラ攻撃機です。', 'A-1スカイレイダーは米国製のプロペラ駆動攻撃機です。
地上目標への攻撃や歩兵部隊への支援に使用されました。
この展示品は、ベトナム戦争で使用された航空機の多様性を示しています。'),
  ('a-1-skyraider', 'ko', 'A-1 스카이레이더 공격기', '지상 지원 임무에 사용된 미국산 프로펠러 공격기입니다.', 'A-1 스카이레이더는 미국에서 제작한 프로펠러 추진 공격기입니다.
지상 목표물을 공격하고 보병 부대를 지원하는 데 사용되었습니다.
이 전시물은 베트남 전쟁에서 사용된 항공기의 다양성을 보여 줍니다.'),
  ('a-1-skyraider', 'vi', 'Máy bay cường kích A-1 Skyraider', 'Máy bay cường kích cánh quạt do Mỹ sản xuất, dùng để yểm trợ mặt đất.', 'A-1 Skyraider là máy bay cường kích động cơ cánh quạt do Mỹ sản xuất.
Loại máy bay này được dùng để tấn công mục tiêu mặt đất và yểm trợ cho lực lượng bộ binh.
Hiện vật cho thấy sự đa dạng của các loại máy bay được sử dụng trong chiến tranh Việt Nam.'),
  ('a-1-skyraider', 'zh', 'A-1“天袭者”攻击机', '美国制造的螺旋桨攻击机，曾用于地面支援。', 'A-1“天袭者”是美国制造的螺旋桨攻击机。
它被用于攻击地面目标，并为步兵部队提供支援。
这件展品展示了越南战争期间所使用飞机的多样性。'),
  ('blu-82', 'en', 'BLU-82 bomb (7-ton bomb)', 'A very large bomb weighing about 7 tonnes, made in the United States.', 'The BLU-82 is a very large bomb made in the United States, weighing about 7 tonnes, which is why it is also called the 7-ton bomb.
It was dropped from a transport aircraft and was often used to clear landing zones for helicopters in forested areas.
This exhibit shows the scale of the weapons used in the war.'),
  ('blu-82', 'ja', 'BLU-82爆弾（約7トン）', '米国製の大型爆弾で、重量は約7トンです。', 'BLU-82は米国製の大型爆弾で、重量が約7トンあることから「7トン爆弾」とも呼ばれます。
輸送機から投下され、森林地帯でヘリコプターの着陸地点を確保するために使用されることがありました。
この展示品は、戦争で使用された兵器の規模を紹介しています。'),
  ('blu-82', 'ko', 'BLU-82 폭탄(약 7톤)', '미국에서 제작한 대형 폭탄으로 무게는 약 7톤입니다.', 'BLU-82는 미국에서 제작한 대형 폭탄으로, 무게가 약 7톤이어서 ‘7톤 폭탄’이라고도 불립니다.
수송기에서 투하되었으며 숲 지역에 헬리콥터 착륙 지점을 확보하는 데 사용되기도 했습니다.
이 전시물은 전쟁 중 사용된 무기의 규모를 소개합니다.'),
  ('blu-82', 'vi', 'Bom BLU-82 (bom 7 tấn)', 'Loại bom cỡ lớn nặng khoảng 7 tấn do Mỹ chế tạo.', 'BLU-82 là loại bom cỡ lớn do Mỹ chế tạo, có khối lượng khoảng 7 tấn nên còn được gọi là bom 7 tấn.
Bom được thả từ máy bay vận tải và thường được dùng để tạo bãi đáp trực thăng trong rừng.
Hiện vật được trưng bày để giới thiệu quy mô của các loại vũ khí được sử dụng trong chiến tranh.'),
  ('blu-82', 'zh', 'BLU-82炸弹（约7吨）', '美国制造的大型炸弹，重量约为7吨。', 'BLU-82是美国制造的大型炸弹，重量约为7吨，因此也被称为“七吨炸弹”。
它由运输机投放，曾用于在森林地区开辟直升机着陆场。
这件展品展示了战争期间使用的武器规模。'),
  ('chuong-cop-con-dao', 'en', 'Model of the Con Dao tiger cages', 'A model recreating the harsh confinement of political prisoners at Con Dao prison.', 'The tiger cages were a form of confining political prisoners in harsh conditions at Con Dao prison.
The museum displays a model that recreates this space for visitors.
The model stands as a testimony to the sacrifices of political prisoners in history.'),
  ('chuong-cop-con-dao', 'ja', 'コンダオ刑務所の「トラの檻」の模型', 'コンダオ刑務所で政治犯が過酷な環境に置かれた収容施設を再現した模型です。', '「トラの檻」は、コンダオ刑務所で政治犯を過酷な環境に拘禁した施設です。
博物館では、当時の収容空間を来館者に伝えるために模型を展示しています。
この模型は、歴史の中で政治犯が払った犠牲を伝えています。'),
  ('chuong-cop-con-dao', 'ko', '꼰다오 감옥의 ‘호랑이 우리’ 모형', '꼰다오 감옥에서 정치범을 가혹한 환경에 가두었던 시설을 재현한 모형입니다.', '‘호랑이 우리’는 꼰다오 감옥에서 정치범을 열악하고 가혹한 환경에 구금하던 시설입니다.
박물관은 당시의 수감 공간을 방문객에게 보여 주기 위해 모형을 전시하고 있습니다.
이 모형은 역사 속 정치범들이 겪은 희생을 보여 주는 증거입니다.'),
  ('chuong-cop-con-dao', 'vi', 'Mô hình chuồng cọp Côn Đảo', 'Mô hình tái hiện nơi giam giữ tù chính trị khắc nghiệt tại nhà tù Côn Đảo.', 'Chuồng cọp là hình thức giam giữ tù chính trị trong điều kiện khắc nghiệt tại nhà tù Côn Đảo.
Bảo tàng trưng bày mô hình để tái hiện lại không gian giam cầm này cho người xem.
Mô hình là chứng tích về những hy sinh của các tù nhân chính trị trong lịch sử.'),
  ('chuong-cop-con-dao', 'zh', '昆岛监狱“虎笼”模型', '再现昆岛监狱严酷关押政治犯环境的模型。', '“虎笼”是昆岛监狱中用于在恶劣条件下关押政治犯的设施。
博物馆通过展示模型，让参观者了解当时的囚禁空间。
这件模型见证了政治犯在历史中所承受的苦难与牺牲。'),
  ('f-5a', 'en', 'F-5A fighter aircraft', 'A lightweight supersonic jet fighter made in the United States.', 'The F-5A is a lightweight supersonic jet fighter built by the American company Northrop.
It was supplied to several air forces allied with the United States, including the air force of the Saigon government.
This exhibit shows visitors the scale of the air power used during the war.'),
  ('f-5a', 'ja', 'F-5A戦闘機', '米国で製造された軽量の超音速ジェット戦闘機です。', 'F-5Aは、米国のノースロップ社が開発した軽量の超音速ジェット戦闘機です。
米国の同盟国の複数の空軍に供与され、その中にはサイゴン政権の空軍も含まれていました。
この展示品は、戦争で使用された航空戦力の規模を来館者に伝えています。'),
  ('f-5a', 'ko', 'F-5A 전투기', '미국에서 제작한 경량 초음속 제트 전투기입니다.', 'F-5A는 미국 노스럽사가 제작한 경량 초음속 제트 전투기입니다.
미국의 여러 동맹국 공군에 공급되었으며, 그중에는 사이공 정권의 공군도 포함되었습니다.
이 전시물은 전쟁 중 사용된 공군 전력의 규모를 보여 줍니다.'),
  ('f-5a', 'vi', 'Máy bay chiến đấu F-5A', 'Máy bay chiến đấu phản lực siêu âm hạng nhẹ do Mỹ sản xuất.', 'F-5A là máy bay chiến đấu phản lực siêu âm hạng nhẹ do hãng Northrop của Mỹ chế tạo.
Loại máy bay này được cung cấp cho một số lực lượng không quân đồng minh của Mỹ, trong đó có không quân của chính quyền Sài Gòn.
Hiện vật cho du khách thấy quy mô của các phương tiện không quân được sử dụng trong cuộc chiến.'),
  ('f-5a', 'zh', 'F-5A战斗机', '美国制造的轻型超音速喷气式战斗机。', 'F-5A是美国诺斯罗普公司制造的轻型超音速喷气式战斗机。
它曾提供给多个与美国结盟的空军，其中包括西贡政权的空军。
这件展品让参观者了解战争期间所使用的空中作战力量规模。'),
  ('m48-patton', 'en', 'M48 Patton tank', 'A US-made main battle tank used during the Vietnam War.', 'The M48 Patton is a main battle tank made in the United States, armed with a 90 mm main gun.
It was used in the Vietnam War by US forces and by the army of the Saigon government.
This exhibit stands in the outdoor area and helps visitors picture the armored power deployed in the war.'),
  ('m48-patton', 'ja', 'M48パットン戦車', 'ベトナム戦争で使用された米国製の主力戦車です。', 'M48パットンは米国製の主力戦車で、主砲には口径90 mmの砲を備えています。
ベトナム戦争では米軍およびサイゴン政権の軍隊によって使用されました。
屋外展示エリアにあるこの展示品は、戦争で投入された装甲戦力を理解する手がかりとなります。'),
  ('m48-patton', 'ko', 'M48 패튼 전차', '베트남 전쟁에서 사용된 미국산 주력전차입니다.', 'M48 패튼은 미국에서 제작한 주력전차로, 90mm 주포를 장착했습니다.
베트남 전쟁 당시 미군과 사이공 정권의 군대가 이 전차를 사용했습니다.
야외 전시장에 있는 이 전시물은 전쟁에 투입된 기갑 전력의 규모를 이해하는 데 도움을 줍니다.'),
  ('m48-patton', 'vi', 'Xe tăng M48 Patton', 'Xe tăng chủ lực do Mỹ sản xuất, được sử dụng trong chiến tranh Việt Nam.', 'M48 Patton là dòng xe tăng chủ lực do Mỹ sản xuất, được trang bị pháo chính cỡ 90 mm.
Xe tăng này được sử dụng trong chiến tranh Việt Nam bởi quân đội Mỹ và quân đội Sài Gòn.
Hiện vật nằm trong khu vực trưng bày ngoài trời, giúp du khách hình dung sức mạnh thiết giáp trong cuộc chiến.'),
  ('m48-patton', 'zh', 'M48巴顿坦克', '美国制造、曾在越南战争中使用的主战坦克。', 'M48巴顿是美国制造的主战坦克，配备一门90毫米主炮。
越南战争期间，美国军队和西贡政权军队都曾使用这种坦克。
这件展品位于室外展区，帮助参观者了解战争中投入的装甲力量。'),
  ('may-chem', 'en', 'Guillotine from the French colonial era and the Ngo Dinh Diem government', 'An execution device used during the French colonial period and under the Ngo Dinh Diem government.', 'The guillotine is a device used for executions, and it was used in Vietnam during the French colonial period and under the government of Ngo Dinh Diem.
According to the museum''s presentation, many patriots and revolutionaries were executed with this device.
The exhibit is displayed as a historical testimony to political repression.'),
  ('may-chem', 'ja', 'フランス植民地時代およびゴ・ディン・ジエム政権期のギロチン', 'フランス植民地時代とゴ・ディン・ジエム政権下で使用された処刑器具です。', 'ギロチンは死刑執行に用いられる器具で、ベトナムではフランス植民地時代およびゴ・ディン・ジエム政権下で使用されました。
博物館の展示解説によると、多くの愛国者や革命活動家がこの器具で処刑されました。
この展示品は、歴史上の政治的弾圧を伝える資料として展示されています。'),
  ('may-chem', 'ko', '프랑스 식민지 시기와 응오딘지엠 정권 시기의 단두대', '프랑스 식민지 시기와 응오딘지엠 정권 아래에서 사용된 사형 집행 도구입니다.', '단두대는 사형 집행에 사용되는 도구로, 베트남에서는 프랑스 식민지 시기와 응오딘지엠 정권 아래에서 사용되었습니다.
박물관의 전시 설명에 따르면 많은 애국자와 혁명 활동가가 이 도구로 처형되었습니다.
이 전시물은 역사 속 정치적 탄압을 보여 주는 자료로 전시되어 있습니다.'),
  ('may-chem', 'vi', 'Máy chém thời Pháp thuộc và chính quyền Ngô Đình Diệm', 'Dụng cụ thi hành án tử hình được sử dụng trong thời kỳ Pháp thuộc và dưới chính quyền Ngô Đình Diệm.', 'Máy chém là dụng cụ dùng để thi hành án tử hình, được sử dụng ở Việt Nam trong thời kỳ Pháp thuộc và dưới chính quyền Ngô Đình Diệm.
Theo thuyết minh của bảo tàng, nhiều người yêu nước và chiến sĩ cách mạng đã bị thi hành án bằng công cụ này.
Hiện vật được trưng bày như một chứng tích về sự đàn áp trong lịch sử.'),
  ('may-chem', 'zh', '法国殖民时期及吴廷琰政权时期使用的断头台', '法国殖民时期和吴廷琰政权统治下使用的死刑执行工具。', '断头台是一种执行死刑的器具，在越南的法国殖民时期及吴廷琰政权时期曾被使用。
根据博物馆的展览说明，许多爱国者和革命人士曾被这种器具处决。
这件展品作为历史见证，呈现了当时的政治镇压。'),
  ('phao-155mm', 'en', '155 mm howitzer', 'A heavy 155 mm artillery piece made in the United States.', 'The 155 mm howitzer is a heavy artillery piece made in the United States, firing explosive shells over long distances to support infantry.
It was widely used by US forces and by the army of the Saigon government during the Vietnam War.
This exhibit stands in the outdoor area and shows the firepower of artillery in the war.'),
  ('phao-155mm', 'ja', '155 mm榴弾砲', '米国製の口径155 mmの重砲です。', '155 mm榴弾砲は米国製の重砲で、歩兵部隊を支援するために遠距離から爆発弾を発射します。
ベトナム戦争では米軍およびサイゴン政権の軍隊によって広く使用されました。
屋外展示エリアにあるこの展示品は、戦争における砲兵火力を示しています。'),
  ('phao-155mm', 'ko', '155mm 곡사포', '미국에서 제작한 155mm 구경의 중화기입니다.', '155mm 곡사포는 보병을 지원하기 위해 장거리로 고폭탄을 발사하는 미국산 중화기입니다.
베트남 전쟁 당시 미군과 사이공 정권의 군대가 널리 사용했습니다.
야외 전시장에 있는 이 전시물은 전쟁 당시 포병 화력의 규모를 보여 줍니다.'),
  ('phao-155mm', 'vi', 'Pháo 155 mm', 'Pháo hạng nặng cỡ nòng 155 mm do Mỹ sản xuất.', 'Pháo 155 mm là loại pháo hạng nặng do Mỹ sản xuất, bắn đạn nổ ở tầm xa để hỗ trợ lực lượng bộ binh.
Loại pháo này được sử dụng rộng rãi bởi quân đội Mỹ và quân đội Sài Gòn trong chiến tranh Việt Nam.
Hiện vật nằm trong khu ngoài trời, cho thấy sức mạnh hỏa lực pháo binh trong cuộc chiến.'),
  ('phao-155mm', 'zh', '155毫米榴弹炮', '美国制造的155毫米口径重型火炮。', '155毫米榴弹炮是美国制造的重型火炮，可向远距离目标发射爆炸弹药以支援步兵。
越南战争期间，美国军队和西贡政权军队广泛使用这种火炮。
这件室外展品展示了战争中的炮兵火力。'),
  ('uh-1-huey', 'en', 'UH-1 Huey helicopter', 'A US multi-purpose helicopter widely used during the Vietnam War.', 'The UH-1 Huey is a multi-purpose helicopter made in the United States and was a common sight in the Vietnam War.
It was used to carry troops, deliver supplies, evacuate the wounded and provide fire support.
This exhibit is displayed in the outdoor area of the War Remnants Museum to illustrate the mobile transport used by US forces during the war.'),
  ('uh-1-huey', 'ja', 'UH-1ヒューイ・ヘリコプター', 'ベトナム戦争で広く使用された米国製の多目的ヘリコプターです。', 'UH-1ヒューイは米国で製造された多目的ヘリコプターで、ベトナム戦争中に広く使用されました。
兵員輸送、物資補給、負傷者の搬送、火力支援などに用いられました。
この展示品は戦争中に米軍が使用した機動輸送手段を紹介するため、戦争証跡博物館の屋外展示エリアに置かれています。'),
  ('uh-1-huey', 'ko', 'UH-1 휴이 헬리콥터', '베트남 전쟁에서 널리 사용된 미국산 다목적 헬리콥터입니다.', 'UH-1 휴이는 미국에서 제작된 다목적 헬리콥터로, 베트남 전쟁 당시 널리 사용되었습니다.
병력 수송, 보급품 운반, 부상자 후송 및 화력 지원에 활용되었습니다.
이 전시물은 전쟁 당시 미군이 사용한 기동 수송 수단을 소개하기 위해 전쟁증적박물관 야외 전시장에 전시되어 있습니다.'),
  ('uh-1-huey', 'vi', 'Máy bay trực thăng UH-1 Huey', 'Trực thăng đa dụng của quân đội Mỹ, được sử dụng rộng rãi trong chiến tranh Việt Nam.', 'UH-1 Huey là loại trực thăng đa dụng do Mỹ sản xuất, xuất hiện phổ biến trên chiến trường Việt Nam.
Loại máy bay này được dùng để chở quân, tiếp tế, tải thương và yểm trợ hỏa lực.
Hiện vật được trưng bày tại khu ngoài trời của Bảo tàng Chứng tích Chiến tranh để giới thiệu phương tiện cơ động mà quân đội Mỹ sử dụng trong chiến tranh.'),
  ('uh-1-huey', 'zh', 'UH-1“休伊”直升机', '美国制造的多用途直升机，曾在越南战争期间被广泛使用。', 'UH-1“休伊”是美国制造的多用途直升机，在越南战争期间十分常见。
它被用于运送士兵、补给物资、转运伤员以及提供火力支援。
这件展品陈列在战争遗迹博物馆的室外展区，用于介绍美国军队在战争期间使用的机动运输装备。'),
  ('bom-cbu-55', 'vi', 'Bom chùm CBU-55', 'Loại bom chùm nhiệt áp do Mỹ sử dụng trong chiến tranh Việt Nam.', 'CBU-55 là vũ khí nhiệt áp đầu tiên được triển khai thực chiến.'),
  ('bom-cbu-55', 'en', 'CBU-55 cluster bomb', 'A US thermobaric cluster bomb used in the Vietnam War.', 'CBU-55 was one of the first thermobaric weapons used in combat.'),
  ('bom-cbu-55', 'zh', 'CBU-55集束炸弹','美国在越南战争中使用的一款温压集束炸弹。','CBU-55是最早投入实战的温压武器之一。'),
  ('bom-cbu-55', 'ja', 'CBU-55 クラスター爆弾','ベトナム戦争で使用された米国製の熱圧力クラスター爆弾です。','CBU-55は実戦で使用された初期の熱圧力兵器の一つです。'),
  ('bom-cbu-55', 'ko', 'CBU-55 집속폭탄','베트남 전쟁에서 사용된 미국산 열압력 집속폭탄입니다.','CBU-55는 실전에 배치된 최초의 열압력 무기 중 하나입니다.'),
  ('thu-phan-khac-hy', 'vi', 'Thư của Thiếu tướng Phan Khắc Hy', 'Bức thư gửi cho vợ ngày 05/3/1966 trong thời chiến.', 'Đây là bức thư của Thiếu tướng Phan Khắc Hy gửi cho vợ.'),
  ('thu-phan-khac-hy', 'en', 'Letter from Major General Phan Khac Hy', 'A wartime letter sent to his wife on 5 March 1966.', 'A personal testimony of the war from the museum collection.'),
  ('thu-phan-khac-hy', 'zh', '潘克希少将的家书','1966年3月5日写给妻子的战时家书。','博物馆收藏的战时书信。'),
  ('thu-phan-khac-hy', 'ja', 'ファン・カック・ヒー少将の手紙','1966年3月5日に妻へ送られた戦時の手紙です。','博物館に所蔵される戦時の手紙です。'),
  ('thu-phan-khac-hy', 'ko', '판 카크 히 소장의 편지','1966년 3월 5일 아내에게 보낸 전시 편지입니다.','박물관에 소장된 전시 편지입니다.'),
  ('thu-xuan-thanh', 'vi', 'Thư của ông Xuân Thanh', 'Bức thư viết cho đồng đội khi đang nằm viện ngày 15/10/1969.', 'Đây là bức thư của ông Xuân Thanh viết cho đồng đội.'),
  ('thu-xuan-thanh', 'en', 'Letter from Mr. Xuan Thanh', 'A letter written to his comrades while hospitalised on 15 October 1969.', 'A wartime letter from the museum collection.'),
  ('thu-xuan-thanh', 'zh', '春清同志的书信','1969年10月15日住院期间写给战友的信。','博物馆收藏的战时书信。'),
  ('thu-xuan-thanh', 'ja', 'スアン・タン氏の手紙','1969年10月15日に入院中に戦友へ書かれた手紙です。','博物館に所蔵される戦時の手紙です。'),
  ('thu-xuan-thanh', 'ko', '쉬안 탄의 편지','1969년 10월 15일 입원 중 전우에게 쓴 편지입니다.','박물관에 소장된 전시 편지입니다.'),
  ('chu-de-the-gioi-ung-ho', 'vi', 'Thế giới ủng hộ Việt Nam kháng chiến chống Mỹ (1954–1975)', '100 ảnh và 145 tư liệu, hiện vật về phong trào quốc tế ủng hộ Việt Nam.', 'Chuyên đề giới thiệu các cuộc mít tinh, biểu tình, hội nghị và tranh cổ động, biểu ngữ, truyền đơn từ các tổ chức và cá nhân khắp thế giới. Nhiều kỷ vật do cựu chiến binh Mỹ tặng lại bảo tàng, thể hiện sự hối tiếc và lòng kính trọng đối với nhân dân Việt Nam. Đây là chuyên đề thường xuyên tại Tầng Trệt.'),
  ('chu-de-the-gioi-ung-ho', 'en', 'The world supports Vietnam''s resistance (1954–1975)', '100 photos and 145 documents and artifacts about the international movement supporting Vietnam.', 'The exhibition shows rallies, protests, conferences, posters, banners and leaflets from organisations and individuals around the world. It also displays objects donated by US veterans as a sign of respect and regret. This is a permanent exhibition on the ground floor.'),
  ('chu-de-the-gioi-ung-ho', 'zh', '世界支持越南抗美救国（1954—1975）', '100幅照片和145件文献、实物，介绍国际社会支持越南的运动。', '展览呈现世界各地反对美国侵略越南的集会、示威和会议，以及海报、标语、传单等。 馆内还陈列美国老兵捐赠的纪念物，表达对战时越南人民的敬意与歉意。 该专题常年陈列于底层。'),
  ('chu-de-the-gioi-ung-ho', 'ja', '世界のベトナム抗戦支援（1954–1975）', '国際的なベトナム支援運動を紹介する100点の写真と145点の資料・展示品。', '世界各地の集会、デモ、会議やポスター、横断幕、ビラなどを展示しています。 元米兵から寄贈された品もあり、ベトナム人民への敬意と後悔を表しています。 1階の常設展示です。'),
  ('chu-de-the-gioi-ung-ho', 'ko', '세계의 베트남 항전 지원 (1954–1975)', '베트남을 지지한 국제 운동을 보여 주는 사진 100점과 자료·유물 145점.', '세계 각지의 집회·시위·회의와 포스터, 현수막, 전단 등을 전시합니다. 미국 참전 용사가 기증한 유물도 있어 베트남 국민에 대한 존경과 유감을 표현합니다. 1층 상설 전시입니다.'),
  ('chu-de-toi-ac-chien-tranh', 'vi', 'Tội ác chiến tranh xâm lược', '125 ảnh, 22 tài liệu và 243 hiện vật về chứng tích tội ác chiến tranh.', 'Chuyên đề giới thiệu những chứng tích về hậu quả của chiến tranh đối với đất nước và người dân Việt Nam. Nội dung đề cập đến việc bắt bớ, tra tấn, sát hại dân thường và các vụ thảm sát như Sơn Mỹ năm 1968. Đây là chuyên đề thường xuyên tại Lầu 1.'),
  ('chu-de-toi-ac-chien-tranh', 'en', 'War crimes of the aggressive war', '125 photos, 22 documents and 243 artifacts testifying to war crimes.', 'The exhibition presents evidence of the consequences of war for Vietnam and its people. It covers arrests, torture, killings of civilians and massacres such as My Lai in 1968. It is a permanent exhibition on the first floor.'),
  ('chu-de-toi-ac-chien-tranh', 'zh', '侵略战争的罪行', '125幅照片、22份文献和243件实物，见证战争罪行及其后果。', '展览展示战争给越南国家和人民带来的后果。 内容包括逮捕、酷刑、杀害平民以及1968年的美莱村屠杀等。 该专题常年陈列于二层。'),
  ('chu-de-toi-ac-chien-tranh', 'ja', '侵略戦争の罪', '戦争犯罪とその結果を伝える125点の写真、22点の資料、243点の展示品。', 'ベトナムとその国民に及ぼした戦争の結果を証言する展示です。 逮捕、拷問、民間人の殺害、1968年のミライ虐殺などを扱います。 2階の常設展示です。'),
  ('chu-de-toi-ac-chien-tranh', 'ko', '침략 전쟁의 죄악', '전쟁 범죄와 그 결과를 증언하는 사진 125점, 문서 22점, 유물 243점.', '베트남과 국민에게 미친 전쟁의 결과를 보여 줍니다. 체포·고문·민간인 살해와 1968년 미라이 학살 등의 내용을 다룹니다. 2층 상설 전시입니다.'),
  ('chu-de-hau-qua-da-cam', 'vi', 'Hậu quả chất độc da cam', '100 ảnh, 10 tài liệu và 20 hiện vật về hậu quả chất độc hóa học.', 'Chuyên đề trưng bày hình ảnh, tư liệu và hiện vật về hậu quả của chất độc hóa học do quân đội Mỹ gây ra. Chiến dịch Ranch Hand (1961–1971) đã phun rải hơn 100 triệu lít hóa chất, trong đó có chất độc da cam chứa dioxin. Nội dung cũng giới thiệu nỗ lực vượt khó của các nạn nhân chất độc da cam/dioxin.'),
  ('chu-de-hau-qua-da-cam', 'en', 'Consequences of Agent Orange', '100 photos, 10 documents and 20 artifacts on the effects of chemical toxins.', 'The display shows images, documents and objects about the consequences of chemical warfare. Operation Ranch Hand (1961–1971) sprayed over 100 million litres of chemicals, including dioxin-containing Agent Orange. It also highlights the resilience of Vietnamese dioxin victims.'),
  ('chu-de-hau-qua-da-cam', 'zh', '橙剂的影响', '100幅照片、10份文献和20件实物，展示化学毒剂造成的后果。', '展览通过图片、文献和实物介绍美军化学战造成的后果。 1961—1971年的“牧场手行动”喷洒了超过1亿升化学品，其中含二噁英橙剂。 展览也介绍越南橙剂/二噁英受害者克服困难的努力。'),
  ('chu-de-hau-qua-da-cam', 'ja', '枯葉剤の影響', '化学毒物の影響を伝える100点の写真、10点の資料、20点の展示品。', '米軍の化学戦がもたらした結果を写真・資料・展示品で紹介します。 1961年から1971年の「ランチハンド作戦」では1億リットル以上の化学物質が撒布されました。 ダイオキシン被害者の苦闘と逞しさも紹介しています。'),
  ('chu-de-hau-qua-da-cam', 'ko', '고엽제의 영향', '화학 독성 물질의 결과를 보여 주는 사진 100점, 문서 10점, 유물 20점.', '미군의 화학전이 가져온 결과를 사진·문서·유물로 소개합니다. 1961~1971년 ''랜치 핸드 작전''으로 1억 리터 이상의 화학 물질이 살포되었습니다. 다이옥신 피해자의 극복 노력도 다룹니다.'),
  ('chu-de-nhung-su-that-lich-su', 'vi', 'Những sự thật lịch sử', '66 ảnh, 20 tài liệu và 153 hiện vật về quá trình chiến tranh tại Việt Nam.', 'Chuyên đề giới thiệu quá trình thực dân Pháp trở lại và quân đội Mỹ can thiệp, phá hoại Hiệp định Giơnevơ. Nội dung làm rõ việc Mỹ huy động lực lượng quân sự lớn và tiến hành chiến tranh ở cả hai miền. Đây là chuyên đề thường xuyên tại Lầu 2.'),
  ('chu-de-nhung-su-that-lich-su', 'en', 'Historical truths', '66 photos, 20 documents and 153 artifacts about the war in Vietnam.', 'The exhibition traces the return of French colonial forces and the US intervention after the Geneva Accords. It shows how a huge military force was deployed and war was waged in both parts of Vietnam. It is a permanent exhibition on the second floor.'),
  ('chu-de-nhung-su-that-lich-su', 'zh', '历史真相', '66幅照片、20份文献和153件实物，介绍越南战争进程。', '展览介绍法国殖民势力卷土重来以及美国破坏《日内瓦协议》并直接介入的过程。 内容呈现美国在越南南北两地投入庞大军事力量发动战争。 该专题常年陈列于三楼。'),
  ('chu-de-nhung-su-that-lich-su', 'ja', '歴史の真実', 'ベトナム戦争の経過を伝える66点の写真、20点の資料、153点の展示品。', 'フランス植民地勢力の復帰と、ジュネーブ協定を破って米軍が介入した経過を紹介します。 南北ベトナムで大規模な軍事力が投入された事実を示しています。 3階の常設展示です。'),
  ('chu-de-nhung-su-that-lich-su', 'ko', '역사의 진실', '베트남 전쟁 과정을 보여 주는 사진 66점, 문서 20점, 유물 153점.', '프랑스 식민 세력의 복귀와 제네바 협정을 파기한 미국의 개입 과정을 소개합니다. 남과 북 베트남에 대규모 군사력이 동원된 사실을 보여 줍니다. 3층 상설 전시입니다.'),
  ('chu-de-goro-nakamura', 'vi', 'Chất độc da cam trong chiến tranh – ảnh Goro Nakamura', 'Bộ sưu tập 42 ảnh phóng sự của nhiếp ảnh gia Nhật Bản Goro Nakamura.', 'Goro Nakamura là phóng viên ảnh từ năm 1961, dành nhiều tâm sức ghi lại chiến tranh Việt Nam và thảm họa chất độc da cam. Ông từng nhận giải Eugene Smith (1988) và nhiều giải thưởng quốc tế khác. Bộ sưu tập 42 ảnh được trưng bày tại Lầu 2.'),
  ('chu-de-goro-nakamura', 'en', 'Agent Orange in war – photographs by Goro Nakamura', 'A collection of 42 photojournalism images by Japanese photographer Goro Nakamura.', 'Goro Nakamura worked as a press photographer from 1961 and documented the war in Vietnam and the Agent Orange disaster. He received the Eugene Smith Award in 1988 and several other international prizes. The collection of 42 photos is displayed on the second floor.'),
  ('chu-de-goro-nakamura', 'zh', '战争中的橙剂——中村梧郎摄影作品', '日本摄影家中村梧郎的42幅新闻摄影作品。', '中村梧郎自1961年起从事新闻摄影，长期记录越南战争与橙剂灾难。 他曾获1988年尤金·史密斯奖等多项国际奖项。 这42幅作品陈列于三楼。'),
  ('chu-de-goro-nakamura', 'ja', '戦争中の枯葉剤——中村梧郎の写真', '日本の写真家・中村梧郎による42点のフォトジャーナリズム作品。', '中村梧郎は1961年から報道カメラマンとして活動し、ベトナム戦争と枯葉剤の惨禍を記録しました。 1988年のユージン・スミス賞など受賞歴があります。 42点のコレクションは3階に展示されています。'),
  ('chu-de-goro-nakamura', 'ko', '전쟁 속 고엽제 — 고로 나카무라 사진', '일본 사진가 고로 나카무라의 사진 42점.', '나카무라는 1961년부터 보도 사진가로 활동하며 베트남 전쟁과 고엽제 재해를 기록했습니다. 1988년 유진 스미스 상 등 여러 국제 상을 받았습니다. 42점의 사진은 3층에 전시되어 있습니다.'),
  ('chu-de-hoi-niem', 'vi', 'Hồi niệm (Requiem)', '275 ảnh của 134 phóng viên chiến trường từ 11 quốc tịch hy sinh ở Đông Dương.', 'Bộ sưu tập do Tim Page và Horst Faas thực hiện với sự hỗ trợ của Thông tấn xã Việt Nam. Hình ảnh chiếc máy ảnh của phóng viên Nhật Bản Taizo Ichinose bị đạn bắn thủng là biểu tượng của nghề nghiệp hy sinh. Bộ sưu tập được trưng bày tại Lầu 2.'),
  ('chu-de-hoi-niem', 'en', 'Requiem', '275 photographs by 134 war correspondents from 11 nationalities who died in Indochina.', 'The collection was compiled by Tim Page and Horst Faas with support from Vietnam News Agency. The bullet-damaged camera of Japanese photographer Taizo Ichinose is a symbol of the profession''s sacrifice. The collection is displayed on the second floor.'),
  ('chu-de-hoi-niem', 'zh', '安魂曲（Requiem）', '来自11个国家的134名战地记者拍摄的275幅照片，他们均牺牲于印度支那。', '该藏品由蒂姆·佩奇和霍斯特·法斯在越南通讯社协助下整理。 日本记者一之濑泰造被枪弹击坏的相机是这一职业牺牲的象征。 藏品陈列于三楼。'),
  ('chu-de-hoi-niem', 'ja', 'レクイエム', 'インドシナで戦死した11か国134人の戦場カメラマンによる275点の写真。', 'ティム・ペイジとホルスト・ファースがベトナム通信社の協力でまとめたコレクションです。 日本のカメラマン一之瀬泰造の弾痕のあるカメラは、職業の犠牲の象徴です。 3階に展示されています。'),
  ('chu-de-hoi-niem', 'ko', '레퀴엠', '인도차이나에서 전사한 11개국 134명의 전쟁 기자들이 찍은 사진 275점.', '팀 페이지와 호스트 파스가 베트남 통신사의 도움으로 정리한 컬렉션입니다. 일본 기자 이치노세 타이조의 총알이 박힌 카메라는 직업적 희생의 상징입니다. 3층에 전시되어 있습니다.'),
  ('chu-de-ishikawa-bunyo', 'vi', 'Việt Nam – Chiến tranh và Hòa bình (ảnh Ishikawa Bunyo)', '123 ảnh phóng sự của nhiếp ảnh gia Nhật Bản Ishikawa Bunyo.', 'Ishikawa Bunyo sống và làm việc tại Việt Nam từ năm 1965 cho đến khi chiến tranh kết thúc. Năm 1998, ông tặng phần lớn tác phẩm của mình cho Bảo tàng Chứng tích Chiến tranh. Ông mong muốn giúp thế hệ trẻ hiểu về chiến tranh và giá trị của hòa bình.'),
  ('chu-de-ishikawa-bunyo', 'en', 'Vietnam – War and Peace (photographs by Ishikawa Bunyo)', '123 photojournalism images by Japanese photographer Ishikawa Bunyo.', 'Ishikawa Bunyo lived and worked in Vietnam from 1965 until the end of the war. In 1998 he donated most of his works to the War Remnants Museum. He hoped to help young generations understand war and the value of peace.'),
  ('chu-de-ishikawa-bunyo', 'zh', '越南——战争与和平（石川文洋摄影）', '日本摄影家石川文洋的123幅新闻摄影作品。', '石川文洋自1965年起在越南生活和工作，直到战争结束。 1998年，他将大部分作品捐赠给战争遗迹博物馆。 他希望帮助年轻一代理解战争与和平的价值。'),
  ('chu-de-ishikawa-bunyo', 'ja', 'ベトナム――戦争と平和（石川文洋の写真）', '日本の写真家・石川文洋による123点のフォトジャーナリズム作品。', '石川文洋は1965年から戦争終了までベトナムで生活し、取材しました。 1998年に作品の大部分を戦争証跡博物館に寄贈しました。 若い世代に戦争と平和の価値を伝えたいと願っていました。'),
  ('chu-de-ishikawa-bunyo', 'ko', '베트남 — 전쟁과 평화 (이시카와 분요 사진)', '일본 사진가 이시카와 분요의 사진 123점.', '이시카와 분요는 1965년부터 전쟁이 끝날 때까지 베트남에서 생활하며 취재했습니다. 1998년 작품 대부분을 전쟁증적박물관에 기증했습니다. 젊은 세대가 전쟁과 평화의 가치를 이해하길 바랐습니다.'),
  ('chu-de-che-do-lao-tu', 'vi', 'Chế độ lao tù trong chiến tranh xâm lược Việt Nam', '40 ảnh, 14 bảng trích, bản đồ và 21 hiện vật về hơn 200 nhà tù.', 'Chuyên đề giới thiệu hệ thống nhà tù do Mỹ và chính quyền Sài Gòn dựng lên để đàn áp người yêu nước. Nội dung nhắc đến Côn Đảo, Phú Quốc, Chí Hòa, Tân Hiệp, Thủ Đức và mô hình chuồng cọp được tái hiện. Đây là chuyên đề thường xuyên trong khu nhà ngoài sân.'),
  ('chu-de-che-do-lao-tu', 'en', 'The prison system during the war in Vietnam', '40 photos, 14 panels, maps and 21 artifacts about more than 200 prisons.', 'The exhibition presents the prison system built by the US and Saigon authorities to suppress patriots. It refers to Con Dao, Phu Quoc, Chi Hoa, Tan Hiep, Thu Duc and a recreated tiger cage. It is a permanent exhibition in the outdoor annex.'),
  ('chu-de-che-do-lao-tu', 'zh', '越南战争中的监狱制度', '40幅照片、14块图板、地图和21件实物，介绍200多所监狱。', '展览介绍美国和西贡政权为镇压爱国者而建立的监狱系统。 内容涉及昆岛、富国、志和、新协、守德以及复原的“虎笼”。 该专题常年陈列于室外展馆。'),
  ('chu-de-che-do-lao-tu', 'ja', 'ベトナム戦争時の刑務所制度', '200か所以上の刑務所を紹介する40点の写真、14点のパネル、地図、21点の展示品。', '米国とサイゴン政権が愛国者を弾圧するために築いた刑務所制度を紹介します。 コンダオ、フーコック、チーホア、タンヒエップ、トゥドゥックや再現された「虎の檻」に触れています。 屋外の別館に常設展示されています。'),
  ('chu-de-che-do-lao-tu', 'ko', '베트남 전쟁 시기의 감옥 제도', '200여 개 감옥을 소개하는 사진 40점, 패널 14점, 지도, 유물 21점.', '미국과 사이공 정권이 애국자를 탄압하기 위해 만든 감옥 체계를 소개합니다. 꼰다오, 푸꾸옥, 지호아, 떤히엡, 투득과 재현된 ''호랑이 우리''를 다룹니다. 야외 별관 상설 전시입니다.'),
  ('chu-de-khat-vong-hoa-binh', 'vi', 'Tranh cổ động Khát vọng hòa bình', 'Cuộc vận động sáng tác và triển lãm tranh cổ động năm 2014 về giá trị hòa bình.', 'Bảo tàng phối hợp với Trường Đại học Mỹ thuật TP.HCM tổ chức cuộc vận động sáng tác năm 2014. Các tranh cổ động phản ánh nhận thức và khát vọng hòa bình của lớp trẻ thành phố. Chủ đề này gắn với khu giáo dục thiếu nhi “Bồ câu trắng” tại Lầu 2.'),
  ('chu-de-khat-vong-hoa-binh', 'en', 'Peace Aspiration posters', 'A 2014 poster competition and exhibition about the value of peace.', 'The museum coordinated with the HCMC University of Fine Arts to organise the 2014 competition. The posters reflect young people''s awareness and aspiration for peace. The theme is linked to the children''s education area on the second floor.'),
  ('chu-de-khat-vong-hoa-binh', 'zh', '渴望和平宣传画', '2014年以和平价值为主题的宣传画创作与展览活动。', '博物馆与胡志明市美术大学于2014年联合举办创作活动。 作品反映了城市青年对和平价值的认识与向往。 该主题与三楼“白鸽”儿童教育区相关。'),
  ('chu-de-khat-vong-hoa-binh', 'ja', '平和への願いポスター', '平和の価値をテーマにした2014年のポスター公募・展覧会。', '博物館は2014年にホーチミン市美術大学と共同で公募を実施しました。 作品は若い世代の平和への意識と願いを反映しています。 3階の「白鳩」子ども教育コーナーに関連しています。'),
  ('chu-de-khat-vong-hoa-binh', 'ko', '평화를 향한 염원 포스터', '평화의 가치를 주제로 한 2014년 포스터 공모·전시.', '박물관은 2014년 호치민시 미술대학과 함께 공모전을 열었습니다. 작품은 도시 청년들의 평화에 대한 인식과 염원을 보여 줍니다. 3층 ''흰 비둘기'' 아동 교육 코너와 관련 있습니다.'),
  ('chu-de-dien-bien-phu-cauchetier', 'vi', 'Ảnh Điện Biên Phủ 1952–1954 của Raymond Cauchetier', 'Ảnh về Điện Biên Phủ của phóng viên chiến trường người Pháp Raymond Cauchetier.', 'Raymond Cauchetier là nhiếp ảnh gia quân đội Pháp, ghi lại nhiều khoảnh khắc của chiến tranh Đông Dương. Ông đặc biệt nổi tiếng với góc nhìn trên không về Điện Biên Phủ. Các hình ảnh được tuyển chọn trong sách “Bầu trời chiến tranh ở Đông Dương”.'),
  ('chu-de-dien-bien-phu-cauchetier', 'en', 'Dien Bien Phu photographs by Raymond Cauchetier (1952–1954)', 'Photographs of Dien Bien Phu by French war photographer Raymond Cauchetier.', 'Raymond Cauchetier was a French military photographer who documented the Indochina war. He is known especially for aerial views of Dien Bien Phu. His images appear in the book ''The Sky of War in Indochina''.'),
  ('chu-de-dien-bien-phu-cauchetier', 'zh', '雷蒙·考谢捷拍摄的奠边府（1952—1954）', '法国战地记者雷蒙·考谢捷拍摄的奠边府照片。', '雷蒙·考谢捷是法国军事摄影师，记录了印度支那战争的许多瞬间。 他尤其以奠边府的航拍视角闻名。 作品收录于《印度支那战争的天空》一书。'),
  ('chu-de-dien-bien-phu-cauchetier', 'ja', 'レイモン・コーシェのディエンビエンフー写真（1952–1954）', 'フランス戦場カメラマン、レイモン・コーシェによるディエンビエンフーの写真。', 'コーシェはフランス軍の写真家としてインドシナ戦争を記録しました。 特にディエンビエンフーの空撮で知られています。 作品は『インドシナ戦争の空』に収録されています。'),
  ('chu-de-dien-bien-phu-cauchetier', 'ko', '레몽 코셰의 디엔비엔푸 사진 (1952–1954)', '프랑스 종군 기자 레몽 코셰가 찍은 디엔비엔푸 사진.', '코셰는 프랑스 군 사진가로 인도차이나 전쟁을 기록했습니다. 특히 디엔비엔푸 항공 사진으로 유명합니다. 작품은 『인도차이나 전쟁의 하늘』에 수록되었습니다.'),
  ('chu-de-mien-bac-1965-felix-greene', 'vi', 'Miền Bắc Việt Nam năm 1965 qua ảnh Felix Greene', 'Bộ ảnh do Felix Greene chụp năm 1965, do bà Helena Worthen tặng bảo tàng năm 2016.', 'Felix Greene được phép tác nghiệp nhiều tuần tại miền Bắc Việt Nam cuối năm 1965. Ông mong những hình ảnh này giúp người xem hiểu về đất nước, con người và hậu quả của các đợt ném bom. Bộ ảnh được bà Helena Worthen tặng Bảo tàng Chứng tích Chiến tranh ngày 07/01/2016.'),
  ('chu-de-mien-bac-1965-felix-greene', 'en', 'North Vietnam in 1965 through Felix Greene''s photographs', 'Photos taken by Felix Greene in 1965, donated to the museum by Helena Worthen in 2016.', 'Felix Greene was allowed to work for several weeks in North Vietnam in late 1965. He hoped the images would help viewers understand the country, its people and the effects of bombing. Helena Worthen donated the collection to the museum on 7 January 2016.'),
  ('chu-de-mien-bac-1965-felix-greene', 'zh', '费利克斯·格林镜头下的1965年越南北方', '费利克斯·格林1965年拍摄、2016年由海伦娜·沃森捐赠的照片。', '1965年末，格林获准在越南北方采访数周。 他希望这些照片能帮助人们了解当地的人民以及轰炸造成的后果。 2016年1月7日，海伦娜·沃森将这组照片捐给博物馆。'),
  ('chu-de-mien-bac-1965-felix-greene', 'ja', 'フェリックス・グリーンの1965年北ベトナム写真', '1965年に撮影され、2016年にヘレナ・ワーゼンが寄贈した写真群。', 'グリーンは1965年末に北ベトナムで数週間の取材を許可されました。 写真を通じて、国や人々、爆撃の結果を伝えたいと願いました。 2016年1月7日にヘレナ・ワーゼンから博物館に寄贈されました。'),
  ('chu-de-mien-bac-1965-felix-greene', 'ko', '펠릭스 그린이 찍은 1965년 베트남 북부', '1965년에 촬영하고 2016년 헬레나 워든이 기증한 사진 모음.', '그린은 1965년 말 베트남 북부에서 수 주간 취재할 수 있었습니다. 그는 사진이 사람들과 폭격의 결과를 이해하는 데 도움이 되기를 바랐습니다. 2016년 1월 7일 헬레나 워든이 박물관에 기증했습니다.')
) AS translation(slug, language_code, title, summary, content)
JOIN artifacts ON artifacts.slug = translation.slug
ON CONFLICT (artifact_id, language_code) DO NOTHING;

COMMIT;
