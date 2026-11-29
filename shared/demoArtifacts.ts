import type {
  ArtifactDetail,
  ArtifactListItem,
  Language,
  Translation,
} from "./types";

interface DemoArtifact {
  slug: string;
  image_url: string;
  translations: Record<Language, Translation>;
}

// Ảnh do người dùng cung cấp, lưu cùng repo (web/public + mobile/assets).
const localArtifactImage = (slug: string) => `/images/artifacts/${slug}.jpg`;

// Ảnh chính thức từ Bảo tàng Chứng tích Chiến tranh (đã xác nhận quyền sử dụng).
const officialImageBase = "https://www.baotangchungtichchientranh.vn";
const blu82Image = `${officialImageBase}/uploads/Bai_bom_02_3_98211a131e.jpg`;
const m48Image = `${officialImageBase}/uploads/02a_Xe_tang_M48_b546f5e2ab.jpg`;
const uh1Image =
  "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914950/medium_125a_May_bay_UH_1_H_so_125_0c5ccc5f77.jpg";
const a37bImage =
  "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914949/medium_96a_May_bay_A37_B_82fa8dadd9.jpg";
const sosBadgeImage =
  "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914980/medium_15342_Huy_hieu_SOS_e5bf56f1ce.jpg";
const beheirenBadgeImage =
  "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914979/medium_12430_Huy_hieu_phan_chien_a382182322.jpg";
const cbu55Image = `${officialImageBase}/uploads/IMG_7178_74c1d726aa.jpg`;
const phanKhacHyLetterImage =
  "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914908/02_1b5443f82c.jpg";
const xuanThanhLetterImage =
  "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763914908/14603b_Buc_thu_cua_ong_Xuan_Thanh_viet_ngay_15_10_1969_9a811cd6f2.jpg";
const topicImage_chu_de_the_gioi_ung_ho = "https://www.baotangchungtichchientranh.vn/uploads/WRM_2026_23_926acc67a7.webp";
const topicImage_chu_de_toi_ac_chien_tranh = "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763867681/toiac_thumbnail_fe2580880a.webp";
const topicImage_chu_de_hau_qua_da_cam = "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763872013/Hauqua_banner_605a1e1055.jpg";
const topicImage_chu_de_nhung_su_that_lich_su = "https://www.baotangchungtichchientranh.vn/uploads/Nhung_su_that_lich_su_3_65325f0749.jpg";
const topicImage_chu_de_goro_nakamura = "https://www.baotangchungtichchientranh.vn/uploads/DSC_09576_fe45762d1f.jpg";
const topicImage_chu_de_hoi_niem = "https://www.baotangchungtichchientranh.vn/uploads/DSC_09509_a3850a53eb.jpg";
const topicImage_chu_de_ishikawa_bunyo = "https://www.baotangchungtichchientranh.vn/uploads/DSC_09590_b117f53b5c.jpg";
const topicImage_chu_de_che_do_lao_tu = "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763901332/LT_thumbnail_4e3964b336.webp";
const topicImage_chu_de_khat_vong_hoa_binh = "https://www.baotangchungtichchientranh.vn/uploads/10_Hoa_binh_tren_khap_VN_f4619f58a1.jpg";
const topicImage_chu_de_dien_bien_phu_cauchetier = "https://www.baotangchungtichchientranh.vn/uploads/10_0400_Navarre_Cogny_de_Castries_2c882b7a05.jpg";
const topicImage_chu_de_mien_bac_1965_felix_greene = "https://res.cloudinary.com/dqoitnjnk/image/upload/v1763915952/Helena_Worrthen_1_fe244605be.jpg";

export const demoArtifacts: DemoArtifact[] = [
  {
    slug: "a-1-skyraider",
    image_url: localArtifactImage("a-1-skyraider"),
    translations: {
      en: {
        language_code: "en",
        title: "A-1 Skyraider attack aircraft",
        summary: "A US-made propeller-driven attack aircraft used for ground support.",
        content: "The A-1 Skyraider is a propeller-driven attack aircraft made in the United States.\r\nIt was used to strike ground targets and to support infantry forces.\r\nThis exhibit shows the variety of aircraft used during the Vietnam War.",
      },
      ja: {
        language_code: "ja",
        title: "A-1スカイレイダー攻撃機",
        summary: "地上支援に使用された米国製のプロペラ攻撃機です。",
        content: "A-1スカイレイダーは米国製のプロペラ駆動攻撃機です。\r\n地上目標への攻撃や歩兵部隊への支援に使用されました。\r\nこの展示品は、ベトナム戦争で使用された航空機の多様性を示しています。",
      },
      ko: {
        language_code: "ko",
        title: "A-1 스카이레이더 공격기",
        summary: "지상 지원 임무에 사용된 미국산 프로펠러 공격기입니다.",
        content: "A-1 스카이레이더는 미국에서 제작한 프로펠러 추진 공격기입니다.\r\n지상 목표물을 공격하고 보병 부대를 지원하는 데 사용되었습니다.\r\n이 전시물은 베트남 전쟁에서 사용된 항공기의 다양성을 보여 줍니다.",
      },
      vi: {
        language_code: "vi",
        title: "Máy bay cường kích A-1 Skyraider",
        summary: "Máy bay cường kích cánh quạt do Mỹ sản xuất, dùng để yểm trợ mặt đất.",
        content: "A-1 Skyraider là máy bay cường kích động cơ cánh quạt do Mỹ sản xuất.\r\nLoại máy bay này được dùng để tấn công mục tiêu mặt đất và yểm trợ cho lực lượng bộ binh.\r\nHiện vật cho thấy sự đa dạng của các loại máy bay được sử dụng trong chiến tranh Việt Nam.",
      },
      zh: {
        language_code: "zh",
        title: "A-1“天袭者”攻击机",
        summary: "美国制造的螺旋桨攻击机，曾用于地面支援。",
        content: "A-1“天袭者”是美国制造的螺旋桨攻击机。\r\n它被用于攻击地面目标，并为步兵部队提供支援。\r\n这件展品展示了越南战争期间所使用飞机的多样性。",
      },
    },
  },
  {
    slug: "blu-82",
    image_url: blu82Image,
    translations: {
      en: {
        language_code: "en",
        title: "BLU-82 bomb (7-ton bomb)",
        summary: "A very large bomb weighing about 7 tonnes, made in the United States.",
        content: "The BLU-82 is a very large bomb made in the United States, weighing about 7 tonnes, which is why it is also called the 7-ton bomb.\r\nIt was dropped from a transport aircraft and was often used to clear landing zones for helicopters in forested areas.\r\nThis exhibit shows the scale of the weapons used in the war.",
      },
      ja: {
        language_code: "ja",
        title: "BLU-82爆弾（約7トン）",
        summary: "米国製の大型爆弾で、重量は約7トンです。",
        content: "BLU-82は米国製の大型爆弾で、重量が約7トンあることから「7トン爆弾」とも呼ばれます。\r\n輸送機から投下され、森林地帯でヘリコプターの着陸地点を確保するために使用されることがありました。\r\nこの展示品は、戦争で使用された兵器の規模を紹介しています。",
      },
      ko: {
        language_code: "ko",
        title: "BLU-82 폭탄(약 7톤)",
        summary: "미국에서 제작한 대형 폭탄으로 무게는 약 7톤입니다.",
        content: "BLU-82는 미국에서 제작한 대형 폭탄으로, 무게가 약 7톤이어서 ‘7톤 폭탄’이라고도 불립니다.\r\n수송기에서 투하되었으며 숲 지역에 헬리콥터 착륙 지점을 확보하는 데 사용되기도 했습니다.\r\n이 전시물은 전쟁 중 사용된 무기의 규모를 소개합니다.",
      },
      vi: {
        language_code: "vi",
        title: "Bom BLU-82 (bom 7 tấn)",
        summary: "Loại bom cỡ lớn nặng khoảng 7 tấn do Mỹ chế tạo.",
        content: "BLU-82 là loại bom cỡ lớn do Mỹ chế tạo, có khối lượng khoảng 7 tấn nên còn được gọi là bom 7 tấn.\r\nBom được thả từ máy bay vận tải và thường được dùng để tạo bãi đáp trực thăng trong rừng.\r\nHiện vật được trưng bày để giới thiệu quy mô của các loại vũ khí được sử dụng trong chiến tranh.",
      },
      zh: {
        language_code: "zh",
        title: "BLU-82炸弹（约7吨）",
        summary: "美国制造的大型炸弹，重量约为7吨。",
        content: "BLU-82是美国制造的大型炸弹，重量约为7吨，因此也被称为“七吨炸弹”。\r\n它由运输机投放，曾用于在森林地区开辟直升机着陆场。\r\n这件展品展示了战争期间使用的武器规模。",
      },
    },
  },
  {
    slug: "chuong-cop-con-dao",
    image_url: localArtifactImage("chuong-cop-con-dao"),
    translations: {
      en: {
        language_code: "en",
        title: "Model of the Con Dao tiger cages",
        summary: "A model recreating the harsh confinement of political prisoners at Con Dao prison.",
        content: "The tiger cages were a form of confining political prisoners in harsh conditions at Con Dao prison.\r\nThe museum displays a model that recreates this space for visitors.\r\nThe model stands as a testimony to the sacrifices of political prisoners in history.",
      },
      ja: {
        language_code: "ja",
        title: "コンダオ刑務所の「トラの檻」の模型",
        summary: "コンダオ刑務所で政治犯が過酷な環境に置かれた収容施設を再現した模型です。",
        content: "「トラの檻」は、コンダオ刑務所で政治犯を過酷な環境に拘禁した施設です。\r\n博物館では、当時の収容空間を来館者に伝えるために模型を展示しています。\r\nこの模型は、歴史の中で政治犯が払った犠牲を伝えています。",
      },
      ko: {
        language_code: "ko",
        title: "꼰다오 감옥의 ‘호랑이 우리’ 모형",
        summary: "꼰다오 감옥에서 정치범을 가혹한 환경에 가두었던 시설을 재현한 모형입니다.",
        content: "‘호랑이 우리’는 꼰다오 감옥에서 정치범을 열악하고 가혹한 환경에 구금하던 시설입니다.\r\n박물관은 당시의 수감 공간을 방문객에게 보여 주기 위해 모형을 전시하고 있습니다.\r\n이 모형은 역사 속 정치범들이 겪은 희생을 보여 주는 증거입니다.",
      },
      vi: {
        language_code: "vi",
        title: "Mô hình chuồng cọp Côn Đảo",
        summary: "Mô hình tái hiện nơi giam giữ tù chính trị khắc nghiệt tại nhà tù Côn Đảo.",
        content: "Chuồng cọp là hình thức giam giữ tù chính trị trong điều kiện khắc nghiệt tại nhà tù Côn Đảo.\r\nBảo tàng trưng bày mô hình để tái hiện lại không gian giam cầm này cho người xem.\r\nMô hình là chứng tích về những hy sinh của các tù nhân chính trị trong lịch sử.",
      },
      zh: {
        language_code: "zh",
        title: "昆岛监狱“虎笼”模型",
        summary: "再现昆岛监狱严酷关押政治犯环境的模型。",
        content: "“虎笼”是昆岛监狱中用于在恶劣条件下关押政治犯的设施。\r\n博物馆通过展示模型，让参观者了解当时的囚禁空间。\r\n这件模型见证了政治犯在历史中所承受的苦难与牺牲。",
      },
    },
  },
  {
    slug: "f-5a",
    image_url: localArtifactImage("f-5a"),
    translations: {
      en: {
        language_code: "en",
        title: "F-5A fighter aircraft",
        summary: "A lightweight supersonic jet fighter made in the United States.",
        content: "The F-5A is a lightweight supersonic jet fighter built by the American company Northrop.\r\nIt was supplied to several air forces allied with the United States, including the air force of the Saigon government.\r\nThis exhibit shows visitors the scale of the air power used during the war.",
      },
      ja: {
        language_code: "ja",
        title: "F-5A戦闘機",
        summary: "米国で製造された軽量の超音速ジェット戦闘機です。",
        content: "F-5Aは、米国のノースロップ社が開発した軽量の超音速ジェット戦闘機です。\r\n米国の同盟国の複数の空軍に供与され、その中にはサイゴン政権の空軍も含まれていました。\r\nこの展示品は、戦争で使用された航空戦力の規模を来館者に伝えています。",
      },
      ko: {
        language_code: "ko",
        title: "F-5A 전투기",
        summary: "미국에서 제작한 경량 초음속 제트 전투기입니다.",
        content: "F-5A는 미국 노스럽사가 제작한 경량 초음속 제트 전투기입니다.\r\n미국의 여러 동맹국 공군에 공급되었으며, 그중에는 사이공 정권의 공군도 포함되었습니다.\r\n이 전시물은 전쟁 중 사용된 공군 전력의 규모를 보여 줍니다.",
      },
      vi: {
        language_code: "vi",
        title: "Máy bay chiến đấu F-5A",
        summary: "Máy bay chiến đấu phản lực siêu âm hạng nhẹ do Mỹ sản xuất.",
        content: "F-5A là máy bay chiến đấu phản lực siêu âm hạng nhẹ do hãng Northrop của Mỹ chế tạo.\r\nLoại máy bay này được cung cấp cho một số lực lượng không quân đồng minh của Mỹ, trong đó có không quân của chính quyền Sài Gòn.\r\nHiện vật cho du khách thấy quy mô của các phương tiện không quân được sử dụng trong cuộc chiến.",
      },
      zh: {
        language_code: "zh",
        title: "F-5A战斗机",
        summary: "美国制造的轻型超音速喷气式战斗机。",
        content: "F-5A是美国诺斯罗普公司制造的轻型超音速喷气式战斗机。\r\n它曾提供给多个与美国结盟的空军，其中包括西贡政权的空军。\r\n这件展品让参观者了解战争期间所使用的空中作战力量规模。",
      },
    },
  },
  {
    slug: "m48-patton",
    image_url: m48Image,
    translations: {
      en: {
        language_code: "en",
        title: "M48 Patton tank",
        summary: "A US-made main battle tank used during the Vietnam War.",
        content: "The M48 Patton is a main battle tank made in the United States, armed with a 90 mm main gun.\r\nIt was used in the Vietnam War by US forces and by the army of the Saigon government.\r\nThis exhibit stands in the outdoor area and helps visitors picture the armored power deployed in the war.",
      },
      ja: {
        language_code: "ja",
        title: "M48パットン戦車",
        summary: "ベトナム戦争で使用された米国製の主力戦車です。",
        content: "M48パットンは米国製の主力戦車で、主砲には口径90 mmの砲を備えています。\r\nベトナム戦争では米軍およびサイゴン政権の軍隊によって使用されました。\r\n屋外展示エリアにあるこの展示品は、戦争で投入された装甲戦力を理解する手がかりとなります。",
      },
      ko: {
        language_code: "ko",
        title: "M48 패튼 전차",
        summary: "베트남 전쟁에서 사용된 미국산 주력전차입니다.",
        content: "M48 패튼은 미국에서 제작한 주력전차로, 90mm 주포를 장착했습니다.\r\n베트남 전쟁 당시 미군과 사이공 정권의 군대가 이 전차를 사용했습니다.\r\n야외 전시장에 있는 이 전시물은 전쟁에 투입된 기갑 전력의 규모를 이해하는 데 도움을 줍니다.",
      },
      vi: {
        language_code: "vi",
        title: "Xe tăng M48 Patton",
        summary: "Xe tăng chủ lực do Mỹ sản xuất, được sử dụng trong chiến tranh Việt Nam.",
        content: "M48 Patton là dòng xe tăng chủ lực do Mỹ sản xuất, được trang bị pháo chính cỡ 90 mm.\r\nXe tăng này được sử dụng trong chiến tranh Việt Nam bởi quân đội Mỹ và quân đội Sài Gòn.\r\nHiện vật nằm trong khu vực trưng bày ngoài trời, giúp du khách hình dung sức mạnh thiết giáp trong cuộc chiến.",
      },
      zh: {
        language_code: "zh",
        title: "M48巴顿坦克",
        summary: "美国制造、曾在越南战争中使用的主战坦克。",
        content: "M48巴顿是美国制造的主战坦克，配备一门90毫米主炮。\r\n越南战争期间，美国军队和西贡政权军队都曾使用这种坦克。\r\n这件展品位于室外展区，帮助参观者了解战争中投入的装甲力量。",
      },
    },
  },
  {
    slug: "may-chem",
    image_url: localArtifactImage("may-chem"),
    translations: {
      en: {
        language_code: "en",
        title: "Guillotine from the French colonial era and the Ngo Dinh Diem government",
        summary: "An execution device used during the French colonial period and under the Ngo Dinh Diem government.",
        content: "The guillotine is a device used for executions, and it was used in Vietnam during the French colonial period and under the government of Ngo Dinh Diem.\r\nAccording to the museum's presentation, many patriots and revolutionaries were executed with this device.\r\nThe exhibit is displayed as a historical testimony to political repression.",
      },
      ja: {
        language_code: "ja",
        title: "フランス植民地時代およびゴ・ディン・ジエム政権期のギロチン",
        summary: "フランス植民地時代とゴ・ディン・ジエム政権下で使用された処刑器具です。",
        content: "ギロチンは死刑執行に用いられる器具で、ベトナムではフランス植民地時代およびゴ・ディン・ジエム政権下で使用されました。\r\n博物館の展示解説によると、多くの愛国者や革命活動家がこの器具で処刑されました。\r\nこの展示品は、歴史上の政治的弾圧を伝える資料として展示されています。",
      },
      ko: {
        language_code: "ko",
        title: "프랑스 식민지 시기와 응오딘지엠 정권 시기의 단두대",
        summary: "프랑스 식민지 시기와 응오딘지엠 정권 아래에서 사용된 사형 집행 도구입니다.",
        content: "단두대는 사형 집행에 사용되는 도구로, 베트남에서는 프랑스 식민지 시기와 응오딘지엠 정권 아래에서 사용되었습니다.\r\n박물관의 전시 설명에 따르면 많은 애국자와 혁명 활동가가 이 도구로 처형되었습니다.\r\n이 전시물은 역사 속 정치적 탄압을 보여 주는 자료로 전시되어 있습니다.",
      },
      vi: {
        language_code: "vi",
        title: "Máy chém thời Pháp thuộc và chính quyền Ngô Đình Diệm",
        summary: "Dụng cụ thi hành án tử hình được sử dụng trong thời kỳ Pháp thuộc và dưới chính quyền Ngô Đình Diệm.",
        content: "Máy chém là dụng cụ dùng để thi hành án tử hình, được sử dụng ở Việt Nam trong thời kỳ Pháp thuộc và dưới chính quyền Ngô Đình Diệm.\r\nTheo thuyết minh của bảo tàng, nhiều người yêu nước và chiến sĩ cách mạng đã bị thi hành án bằng công cụ này.\r\nHiện vật được trưng bày như một chứng tích về sự đàn áp trong lịch sử.",
      },
      zh: {
        language_code: "zh",
        title: "法国殖民时期及吴廷琰政权时期使用的断头台",
        summary: "法国殖民时期和吴廷琰政权统治下使用的死刑执行工具。",
        content: "断头台是一种执行死刑的器具，在越南的法国殖民时期及吴廷琰政权时期曾被使用。\r\n根据博物馆的展览说明，许多爱国者和革命人士曾被这种器具处决。\r\n这件展品作为历史见证，呈现了当时的政治镇压。",
      },
    },
  },
  {
    slug: "phao-155mm",
    image_url: localArtifactImage("phao-155mm"),
    translations: {
      en: {
        language_code: "en",
        title: "155 mm howitzer",
        summary: "A heavy 155 mm artillery piece made in the United States.",
        content: "The 155 mm howitzer is a heavy artillery piece made in the United States, firing explosive shells over long distances to support infantry.\r\nIt was widely used by US forces and by the army of the Saigon government during the Vietnam War.\r\nThis exhibit stands in the outdoor area and shows the firepower of artillery in the war.",
      },
      ja: {
        language_code: "ja",
        title: "155 mm榴弾砲",
        summary: "米国製の口径155 mmの重砲です。",
        content: "155 mm榴弾砲は米国製の重砲で、歩兵部隊を支援するために遠距離から爆発弾を発射します。\r\nベトナム戦争では米軍およびサイゴン政権の軍隊によって広く使用されました。\r\n屋外展示エリアにあるこの展示品は、戦争における砲兵火力を示しています。",
      },
      ko: {
        language_code: "ko",
        title: "155mm 곡사포",
        summary: "미국에서 제작한 155mm 구경의 중화기입니다.",
        content: "155mm 곡사포는 보병을 지원하기 위해 장거리로 고폭탄을 발사하는 미국산 중화기입니다.\r\n베트남 전쟁 당시 미군과 사이공 정권의 군대가 널리 사용했습니다.\r\n야외 전시장에 있는 이 전시물은 전쟁 당시 포병 화력의 규모를 보여 줍니다.",
      },
      vi: {
        language_code: "vi",
        title: "Pháo 155 mm",
        summary: "Pháo hạng nặng cỡ nòng 155 mm do Mỹ sản xuất.",
        content: "Pháo 155 mm là loại pháo hạng nặng do Mỹ sản xuất, bắn đạn nổ ở tầm xa để hỗ trợ lực lượng bộ binh.\r\nLoại pháo này được sử dụng rộng rãi bởi quân đội Mỹ và quân đội Sài Gòn trong chiến tranh Việt Nam.\r\nHiện vật nằm trong khu ngoài trời, cho thấy sức mạnh hỏa lực pháo binh trong cuộc chiến.",
      },
      zh: {
        language_code: "zh",
        title: "155毫米榴弹炮",
        summary: "美国制造的155毫米口径重型火炮。",
        content: "155毫米榴弹炮是美国制造的重型火炮，可向远距离目标发射爆炸弹药以支援步兵。\r\n越南战争期间，美国军队和西贡政权军队广泛使用这种火炮。\r\n这件室外展品展示了战争中的炮兵火力。",
      },
    },
  },
  {
    slug: "uh-1-huey",
    image_url: uh1Image,
    translations: {
      en: {
        language_code: "en",
        title: "UH-1 Huey helicopter",
        summary: "A US multi-purpose helicopter widely used during the Vietnam War.",
        content: "The UH-1 Huey is a multi-purpose helicopter made in the United States and was a common sight in the Vietnam War.\r\nIt was used to carry troops, deliver supplies, evacuate the wounded and provide fire support.\r\nThis exhibit is displayed in the outdoor area of the War Remnants Museum to illustrate the mobile transport used by US forces during the war.",
      },
      ja: {
        language_code: "ja",
        title: "UH-1ヒューイ・ヘリコプター",
        summary: "ベトナム戦争で広く使用された米国製の多目的ヘリコプターです。",
        content: "UH-1ヒューイは米国で製造された多目的ヘリコプターで、ベトナム戦争中に広く使用されました。\r\n兵員輸送、物資補給、負傷者の搬送、火力支援などに用いられました。\r\nこの展示品は戦争中に米軍が使用した機動輸送手段を紹介するため、戦争証跡博物館の屋外展示エリアに置かれています。",
      },
      ko: {
        language_code: "ko",
        title: "UH-1 휴이 헬리콥터",
        summary: "베트남 전쟁에서 널리 사용된 미국산 다목적 헬리콥터입니다.",
        content: "UH-1 휴이는 미국에서 제작된 다목적 헬리콥터로, 베트남 전쟁 당시 널리 사용되었습니다.\r\n병력 수송, 보급품 운반, 부상자 후송 및 화력 지원에 활용되었습니다.\r\n이 전시물은 전쟁 당시 미군이 사용한 기동 수송 수단을 소개하기 위해 전쟁증적박물관 야외 전시장에 전시되어 있습니다.",
      },
      vi: {
        language_code: "vi",
        title: "Máy bay trực thăng UH-1 Huey",
        summary: "Trực thăng đa dụng của quân đội Mỹ, được sử dụng rộng rãi trong chiến tranh Việt Nam.",
        content: "UH-1 Huey là loại trực thăng đa dụng do Mỹ sản xuất, xuất hiện phổ biến trên chiến trường Việt Nam.\r\nLoại máy bay này được dùng để chở quân, tiếp tế, tải thương và yểm trợ hỏa lực.\r\nHiện vật được trưng bày tại khu ngoài trời của Bảo tàng Chứng tích Chiến tranh để giới thiệu phương tiện cơ động mà quân đội Mỹ sử dụng trong chiến tranh.",
      },
      zh: {
        language_code: "zh",
        title: "UH-1“休伊”直升机",
        summary: "美国制造的多用途直升机，曾在越南战争期间被广泛使用。",
        content: "UH-1“休伊”是美国制造的多用途直升机，在越南战争期间十分常见。\r\n它被用于运送士兵、补给物资、转运伤员以及提供火力支援。\r\n这件展品陈列在战争遗迹博物馆的室外展区，用于介绍美国军队在战争期间使用的机动运输装备。",
      },
    },
  },
  {
    slug: "may-bay-a-37b",
    image_url: a37bImage,
    translations: {
      en: {
        language_code: "en",
        title: "A-37B Dragonfly attack aircraft",
        summary: "A light jet attack aircraft widely used in the Vietnam War.",
        content: "The A-37B is a light jet attack aircraft with relatively strong firepower but low speed and limited maneuverability.\r\nIt was used to attack ground and sea targets and to escort transport aircraft and supply convoys.\r\nMore than 500 A-37 aircraft were sent to Vietnam, flying around 100,000 sorties over southern Vietnam.",
      },
      ja: {
        language_code: "ja",
        title: "A-37B ドラゴンフライ攻撃機",
        summary: "ベトナム戦争で広く使用された軽量ジェット攻撃機です。",
        content: "A-37Bは比較的強力な火力を持つ軽量ジェット攻撃機ですが、速度は遅く機動性は高くありませんでした。\r\n地上・海上目標の攻撃や、輸送機・補給車列の護衛に使用されました。\r\n500機以上のA-37がベトナムに送られ、南ベトナム上空で約10万回の出撃を行いました。",
      },
      ko: {
        language_code: "ko",
        title: "A-37B 드래곤플라이 공격기",
        summary: "베트남 전쟁에서 널리 사용된 경량 제트 공격기입니다.",
        content: "A-37B는 비교적 강한 화력을 가진 경량 제트 공격기이지만 속도가 느리고 기동성이 제한적이었습니다.\r\n지상 및 해상 목표 공격과 수송기·보급 차량 호위에 사용되었습니다.\r\n500대 이상의 A-37이 베트남으로 보내져 남베트남 상공에서 약 10만 차례 출격했습니다.",
      },
      vi: {
        language_code: "vi",
        title: "Máy bay A-37B",
        summary: "Máy bay cường kích phản lực hạng nhẹ, từng được dùng nhiều trong chiến tranh Việt Nam.",
        content: "A-37B là máy bay cường kích phản lực hạng nhẹ, có hỏa lực tương đối mạnh nhưng tốc độ chậm và cơ động kém.\r\nLoại máy bay này được dùng để oanh tạc mục tiêu mặt đất, mặt biển và hộ tống máy bay vận tải, đoàn xe tiếp tế.\r\nĐã có hơn 500 máy bay A-37 được chế tạo và gửi sang Việt Nam, thực hiện khoảng 100.000 phi vụ trên bầu trời Nam Việt Nam.",
      },
      zh: {
        language_code: "zh",
        title: "A-37B“蜻蜓”攻击机",
        summary: "越南战争中广泛使用的轻型喷气攻击机。",
        content: "A-37B是一种火力较强的轻型喷气攻击机，但速度较慢、机动性有限。\r\n它曾用于攻击地面和海上目标，并为运输机和补给车队护航。\r\n共有500多架A-37被送往越南，在南越上空执行了约10万架次任务。",
      },
    },
  },
  {
    slug: "huy-hieu-sos",
    image_url: sosBadgeImage,
    translations: {
      en: {
        language_code: "en",
        title: "SOS anti-war badge",
        summary: "A badge made by US Navy sailors during the anti-war movement.",
        content: "This badge bears the letters SOS, made by US Navy servicemen themselves.\r\nThe letters stand for “Stop our ships – Support our sailors”.\r\nThe museum displays it as a testimony to anti-war protests during the Vietnam War.",
      },
      ja: {
        language_code: "ja",
        title: "SOS 反戦バッジ",
        summary: "米海軍の兵士たちが制作した反戦バッジです。",
        content: "このバッジに刻まれたSOSは、米海軍の兵士自身によって作られました。\r\n文字は「Stop our ships – Support our sailors」を意味します。\r\n博物館では、ベトナム戦争期の反戦運動を伝える資料として展示しています。",
      },
      ko: {
        language_code: "ko",
        title: "SOS 반전 배지",
        summary: "미국 해군 병사들이 만든 반전 배지입니다.",
        content: "이 배지의 SOS 글자는 미국 해군 병사들이 직접 만들었습니다.\r\n이 글자는 “Stop our ships – Support our sailors”를 뜻합니다.\r\n박물관은 베트남 전쟁 당시 반전 운동을 보여 주는 자료로 전시하고 있습니다.",
      },
      vi: {
        language_code: "vi",
        title: "Huy hiệu SOS",
        summary: "Huy hiệu phản chiến do chính người lính Hải quân Mỹ làm ra.",
        content: "Huy hiệu phản chiến với ba chữ cái SOS do chính những người lính thuộc lực lượng Hải quân Mỹ làm ra.\r\nBa chữ cái này mang ý nghĩa “Stop our ships - Support our sailors”, tạm dịch là “Hãy ngăn chặn những chiếc tàu của chúng ta - Hãy ủng hộ các thủy thủ của chúng ta”.\r\nHiện vật là chứng tích về các phong trào phản chiến trong chiến tranh Việt Nam.",
      },
      zh: {
        language_code: "zh",
        title: "SOS 反战徽章",
        summary: "由美国海军士兵亲手制作的反战徽章。",
        content: "这枚徽章上的 SOS 字母由美国海军士兵自己制作。\r\n其含义是“Stop our ships – Support our sailors”（停止我们的舰船，支持我们的水兵）。\r\n博物馆将其作为越南战争时期反战运动的见证展出。",
      },
    },
  },
  {
    slug: "huy-hieu-beiheren",
    image_url: beheirenBadgeImage,
    translations: {
      en: {
        language_code: "en",
        title: "Beheiren anti-war badge",
        summary: "A Japanese anti-war badge bearing the words “Don't kill people”.",
        content: "The badge carries the words “Don't kill people” and was issued by the Beheiren peace movement in Japan.\r\nIt first appeared in 1967, with a design by Wada Makoto and lettering by the painter Taro Okamoto.\r\nBeheiren distributed it widely as part of the movement opposing the war in Vietnam.",
      },
      ja: {
        language_code: "ja",
        title: "ベ平連の反戦バッジ",
        summary: "「殺すな」の文字が刻まれた日本の反戦バッジです。",
        content: "このバッジには「殺すな」という言葉が記され、日本の平和団体ベ平連によって発行されました。\r\n1967年に初めて登場し、和田誠がデザインし、岡本太郎が文字を書き込みました。\r\nベ平連はベトナム戦争に反対する運動の中でこのバッジを広く配布しました。",
      },
      ko: {
        language_code: "ko",
        title: "베헤이렌 반전 배지",
        summary: "“사람을 죽이지 마라”는 글자가 있는 일본의 반전 배지입니다.",
        content: "이 배지에는 “사람을 죽이지 마라”는 문구가 있으며 일본의 평화단체 베헤이렌이 발행했습니다.\r\n1967년에 처음 등장했고 와다 마코토가 디자인하고 화가 오카모토 다로가 글을 썼습니다.\r\n베헤이렌은 베트남 전쟁 반대 운동에서 이 배지를 널리 배포했습니다.",
      },
      vi: {
        language_code: "vi",
        title: "Huy hiệu phản chiến Beiheren",
        summary: "Huy hiệu phản chiến của Nhật Bản với dòng chữ “Đừng giết người”.",
        content: "“Đừng giết người” là dòng chữ trên chiếc huy hiệu phản chiến do Liên đoàn Vì hòa bình Việt Nam (Beheiren – Nhật Bản) phát hành.\r\nHuy hiệu xuất hiện lần đầu năm 1967, do ông Wada Makoto thiết kế mẫu và họa sĩ Taro Okamoto viết chữ.\r\nBeheiren phát hành huy hiệu này rộng rãi trong suốt quá trình hoạt động phản đối chiến tranh xâm lược của Mỹ ở Việt Nam.",
      },
      zh: {
        language_code: "zh",
        title: "日本反战组织徽章（Beheiren）",
        summary: "写着“不要杀人”的日本反战徽章。",
        content: "这枚徽章上写着“不要杀人”，由日本和平组织 Beheiren 发行。\r\n它于1967年首次出现，由和田诚设计，画家冈本太郎题字。\r\nBeheiren 在反对美国侵略越南战争的活动中广泛发行了这枚徽章。",
      },
    },
  },
  {
    slug: "bom-cbu-55",
    image_url: cbu55Image,
    translations: {
      en: {
        language_code: "en",
        title: "CBU-55 cluster bomb",
        summary: "A US thermobaric cluster bomb used in the Vietnam War.",
        content: "CBU-55 (Cluster Bomb Unit 55) was one of the first thermobaric weapons used in combat.\r\nIt released three BLU-73/B submunitions that created a fuel-air cloud and a powerful pressure wave, especially dangerous in enclosed spaces such as caves and tunnels.\r\nThe US military tested it in Vietnam from 1971 and first used it operationally in Quang Tri in 1972.",
      },
      ja: {
        language_code: "ja",
        title: "CBU-55 クラスター爆弾",
        summary: "ベトナム戦争で使用された米国製の熱圧力クラスター爆弾です。",
        content: "CBU-55（Cluster Bomb Unit 55）は、実戦で使用された初期の熱圧力兵器の一つです。\r\n3発のBLU-73/B子爆弾を放出し、燃料と空気の雲を形成して強力な圧力波を発生させました。洞窟や地下壕などの密閉空間では特に危険でした。\r\n米軍は1971年からベトナムで試験し、1972年にクアンチで初めて実戦使用しました。",
      },
      ko: {
        language_code: "ko",
        title: "CBU-55 집속폭탄",
        summary: "베트남 전쟁에서 사용된 미국산 열압력 집속폭탄입니다.",
        content: "CBU-55(Cluster Bomb Unit 55)는 실전에 배치된 최초의 열압력 무기 중 하나입니다.\r\n3개의 BLU-73/B 소탄을 방출해 연료-공기 구름과 강력한 압력파를 만들었으며, 동굴과 참호 같은 밀폐 공간에서 특히 위험했습니다.\r\n미군은 1971년부터 베트남에서 시험했고 1972년 꽝찌에서 처음 실전 사용했습니다.",
      },
      vi: {
        language_code: "vi",
        title: "Bom chùm CBU-55",
        summary: "Loại bom chùm nhiệt áp do Mỹ sử dụng trong chiến tranh Việt Nam.",
        content: "CBU-55 (Cluster Bomb Unit 55) là một trong những thế hệ vũ khí nhiệt áp đầu tiên được triển khai trong thực chiến.\r\nBom mẹ SUU-49/B thả 3 bom con BLU-73/B, tạo đám mây nhiên liệu - không khí và sóng xung kích cực mạnh, đặc biệt nguy hiểm trong hang động, hầm ngầm.\r\nQuân đội Mỹ thử nghiệm loại bom này tại Việt Nam từ năm 1971 và sử dụng chính thức lần đầu tại Quảng Trị năm 1972.",
      },
      zh: {
        language_code: "zh",
        title: "CBU-55集束炸弹",
        summary: "美国在越南战争中使用的一款温压集束炸弹。",
        content: "CBU-55（Cluster Bomb Unit 55）是最早投入实战的温压武器之一。\r\n母弹释放3枚BLU-73/B子弹药，形成燃料空气云并产生强烈压力波，在洞穴和地下坑道等密闭空间尤为危险。\r\n美军自1971年起在越南试验该弹，1972年在广治首次正式使用。",
      },
    },
  },
  {
    slug: "thu-phan-khac-hy",
    image_url: phanKhacHyLetterImage,
    translations: {
      en: {
        language_code: "en",
        title: "Letter from Major General Phan Khac Hy",
        summary: "A wartime letter sent to his wife on 5 March 1966.",
        content: "This is a letter from Major General Phan Khac Hy to his wife, dated 5 March 1966.\r\nThe museum displays it as a personal testimony of the war, showing the human feelings and family ties behind the historical events.\r\nThe original letter is part of the museum's collection of wartime letters.",
      },
      ja: {
        language_code: "ja",
        title: "ファン・カック・ヒー少将の手紙",
        summary: "1966年3月5日に妻へ送られた戦時の手紙です。",
        content: "これは1966年3月5日付でファン・カック・ヒー少将が妻に宛てた手紙です。\r\n博物館では、歴史の背後にある個人の感情と家族の絆を伝える戦争の証言として展示しています。\r\n原本は博物館の戦時中の手紙コレクションの一部です。",
      },
      ko: {
        language_code: "ko",
        title: "판 카크 히 소장의 편지",
        summary: "1966년 3월 5일 아내에게 보낸 전시 편지입니다.",
        content: "이것은 1966년 3월 5일 판 카크 히 소장이 아내에게 보낸 편지입니다.\r\n박물관은 역사 이면의 개인적 감정과 가족의 유대를 보여 주는 전쟁의 증언으로 이 편지를 전시합니다.\r\n원본은 박물관의 전시 편지 소장품 중 하나입니다.",
      },
      vi: {
        language_code: "vi",
        title: "Thư của Thiếu tướng Phan Khắc Hy",
        summary: "Bức thư gửi cho vợ ngày 05/3/1966 trong thời chiến.",
        content: "Đây là bức thư của Thiếu tướng Phan Khắc Hy gửi cho vợ, đề ngày 05/3/1966.\r\nBảo tàng trưng bày bức thư như một chứng tích cá nhân của chiến tranh, cho thấy tình cảm và mối gắn kết gia đình đằng sau những sự kiện lịch sử.\r\nBản gốc nằm trong bộ sưu tập thư tay thời chiến của bảo tàng.",
      },
      zh: {
        language_code: "zh",
        title: "潘克希少将的家书",
        summary: "1966年3月5日写给妻子的战时家书。",
        content: "这是潘克希少将1966年3月5日写给妻子的信。\r\n博物馆将其作为战争的个人见证展出，展现历史事件背后普通人的情感与家庭纽带。\r\n原件收藏于博物馆的战时书信藏品中。",
      },
    },
  },
  {
    slug: "thu-xuan-thanh",
    image_url: xuanThanhLetterImage,
    translations: {
      en: {
        language_code: "en",
        title: "Letter from Mr. Xuan Thanh",
        summary: "A letter written to his comrades while hospitalised on 15 October 1969.",
        content: "This is a letter written by Mr. Xuan Thanh to his comrades while he was in hospital on 15 October 1969.\r\nIt reflects the comradeship and concern shared among soldiers during the war.\r\nThe museum keeps the letter as part of its wartime letters collection.",
      },
      ja: {
        language_code: "ja",
        title: "スアン・タン氏の手紙",
        summary: "1969年10月15日に入院中に戦友へ書かれた手紙です。",
        content: "これは1969年10月15日、スアン・タン氏が入院中に戦友へ書いた手紙です。\r\n戦争中の兵士たちの戦友愛と気遣いを反映しています。\r\n博物館はこの手紙を戦時中の手紙コレクションの一部として保管しています。",
      },
      ko: {
        language_code: "ko",
        title: "쉬안 탄의 편지",
        summary: "1969년 10월 15일 입원 중 전우에게 쓴 편지입니다.",
        content: "이것은 1969년 10월 15일 쉬안 탄이 병원에 입원해 있으면서 전우에게 쓴 편지입니다.\r\n전쟁 중 병사들이 서로에게 느꼈던 전우애와 염려를 보여 줍니다.\r\n박물관은 이 편지를 전시 편지 소장품의 일부로 보관하고 있습니다.",
      },
      vi: {
        language_code: "vi",
        title: "Thư của ông Xuân Thanh",
        summary: "Bức thư viết cho đồng đội khi đang nằm viện ngày 15/10/1969.",
        content: "Đây là bức thư của ông Xuân Thanh viết cho đồng đội khi đang nằm viện ngày 15/10/1969.\r\nBức thư thể hiện tình đồng đội và sự quan tâm của người lính trong những năm chiến tranh.\r\nHiện vật thuộc bộ sưu tập thư tay thời chiến của bảo tàng.",
      },
      zh: {
        language_code: "zh",
        title: "春清同志的书信",
        summary: "1969年10月15日住院期间写给战友的信。",
        content: "这是春清同志1969年10月15日住院期间写给战友的信。\r\n信中体现了战争年代士兵之间的战友情谊与关切。\r\n博物馆将其作为战时书信藏品之一保存。",
      },
    },
  },
  {
    slug: "chu-de-the-gioi-ung-ho",
    image_url: topicImage_chu_de_the_gioi_ung_ho,
    translations: {
      vi: {
        language_code: "vi",
        title: "Thế giới ủng hộ Việt Nam kháng chiến chống Mỹ (1954–1975)",
        summary: "100 ảnh và 145 tư liệu, hiện vật về phong trào quốc tế ủng hộ Việt Nam.",
        content: "Chuyên đề giới thiệu các cuộc mít tinh, biểu tình, hội nghị và tranh cổ động, biểu ngữ, truyền đơn từ các tổ chức và cá nhân khắp thế giới.\nNhiều kỷ vật do cựu chiến binh Mỹ tặng lại bảo tàng, thể hiện sự hối tiếc và lòng kính trọng đối với nhân dân Việt Nam.\nĐây là chuyên đề thường xuyên tại Tầng Trệt.",
      },
      en: {
        language_code: "en",
        title: "The world supports Vietnam's resistance (1954–1975)",
        summary: "100 photos and 145 documents and artifacts about the international movement supporting Vietnam.",
        content: "The exhibition shows rallies, protests, conferences, posters, banners and leaflets from organisations and individuals around the world.\nIt also displays objects donated by US veterans as a sign of respect and regret.\nThis is a permanent exhibition on the ground floor.",
      },
      zh: {
        language_code: "zh",
        title: "世界支持越南抗美救国（1954—1975）",
        summary: "100幅照片和145件文献、实物，介绍国际社会支持越南的运动。",
        content: "展览呈现世界各地反对美国侵略越南的集会、示威和会议，以及海报、标语、传单等。\n馆内还陈列美国老兵捐赠的纪念物，表达对战时越南人民的敬意与歉意。\n该专题常年陈列于底层。",
      },
      ja: {
        language_code: "ja",
        title: "世界のベトナム抗戦支援（1954–1975）",
        summary: "国際的なベトナム支援運動を紹介する100点の写真と145点の資料・展示品。",
        content: "世界各地の集会、デモ、会議やポスター、横断幕、ビラなどを展示しています。\n元米兵から寄贈された品もあり、ベトナム人民への敬意と後悔を表しています。\n1階の常設展示です。",
      },
      ko: {
        language_code: "ko",
        title: "세계의 베트남 항전 지원 (1954–1975)",
        summary: "베트남을 지지한 국제 운동을 보여 주는 사진 100점과 자료·유물 145점.",
        content: "세계 각지의 집회·시위·회의와 포스터, 현수막, 전단 등을 전시합니다.\n미국 참전 용사가 기증한 유물도 있어 베트남 국민에 대한 존경과 유감을 표현합니다.\n1층 상설 전시입니다.",
      },
    },
  },
  {
    slug: "chu-de-toi-ac-chien-tranh",
    image_url: topicImage_chu_de_toi_ac_chien_tranh,
    translations: {
      vi: {
        language_code: "vi",
        title: "Tội ác chiến tranh xâm lược",
        summary: "125 ảnh, 22 tài liệu và 243 hiện vật về chứng tích tội ác chiến tranh.",
        content: "Chuyên đề giới thiệu những chứng tích về hậu quả của chiến tranh đối với đất nước và người dân Việt Nam.\nNội dung đề cập đến việc bắt bớ, tra tấn, sát hại dân thường và các vụ thảm sát như Sơn Mỹ năm 1968.\nĐây là chuyên đề thường xuyên tại Lầu 1.",
      },
      en: {
        language_code: "en",
        title: "War crimes of the aggressive war",
        summary: "125 photos, 22 documents and 243 artifacts testifying to war crimes.",
        content: "The exhibition presents evidence of the consequences of war for Vietnam and its people.\nIt covers arrests, torture, killings of civilians and massacres such as My Lai in 1968.\nIt is a permanent exhibition on the first floor.",
      },
      zh: {
        language_code: "zh",
        title: "侵略战争的罪行",
        summary: "125幅照片、22份文献和243件实物，见证战争罪行及其后果。",
        content: "展览展示战争给越南国家和人民带来的后果。\n内容包括逮捕、酷刑、杀害平民以及1968年的美莱村屠杀等。\n该专题常年陈列于二层。",
      },
      ja: {
        language_code: "ja",
        title: "侵略戦争の罪",
        summary: "戦争犯罪とその結果を伝える125点の写真、22点の資料、243点の展示品。",
        content: "ベトナムとその国民に及ぼした戦争の結果を証言する展示です。\n逮捕、拷問、民間人の殺害、1968年のミライ虐殺などを扱います。\n2階の常設展示です。",
      },
      ko: {
        language_code: "ko",
        title: "침략 전쟁의 죄악",
        summary: "전쟁 범죄와 그 결과를 증언하는 사진 125점, 문서 22점, 유물 243점.",
        content: "베트남과 국민에게 미친 전쟁의 결과를 보여 줍니다.\n체포·고문·민간인 살해와 1968년 미라이 학살 등의 내용을 다룹니다.\n2층 상설 전시입니다.",
      },
    },
  },
  {
    slug: "chu-de-hau-qua-da-cam",
    image_url: topicImage_chu_de_hau_qua_da_cam,
    translations: {
      vi: {
        language_code: "vi",
        title: "Hậu quả chất độc da cam",
        summary: "100 ảnh, 10 tài liệu và 20 hiện vật về hậu quả chất độc hóa học.",
        content: "Chuyên đề trưng bày hình ảnh, tư liệu và hiện vật về hậu quả của chất độc hóa học do quân đội Mỹ gây ra.\nChiến dịch Ranch Hand (1961–1971) đã phun rải hơn 100 triệu lít hóa chất, trong đó có chất độc da cam chứa dioxin.\nNội dung cũng giới thiệu nỗ lực vượt khó của các nạn nhân chất độc da cam/dioxin.",
      },
      en: {
        language_code: "en",
        title: "Consequences of Agent Orange",
        summary: "100 photos, 10 documents and 20 artifacts on the effects of chemical toxins.",
        content: "The display shows images, documents and objects about the consequences of chemical warfare.\nOperation Ranch Hand (1961–1971) sprayed over 100 million litres of chemicals, including dioxin-containing Agent Orange.\nIt also highlights the resilience of Vietnamese dioxin victims.",
      },
      zh: {
        language_code: "zh",
        title: "橙剂的影响",
        summary: "100幅照片、10份文献和20件实物，展示化学毒剂造成的后果。",
        content: "展览通过图片、文献和实物介绍美军化学战造成的后果。\n1961—1971年的“牧场手行动”喷洒了超过1亿升化学品，其中含二噁英橙剂。\n展览也介绍越南橙剂/二噁英受害者克服困难的努力。",
      },
      ja: {
        language_code: "ja",
        title: "枯葉剤の影響",
        summary: "化学毒物の影響を伝える100点の写真、10点の資料、20点の展示品。",
        content: "米軍の化学戦がもたらした結果を写真・資料・展示品で紹介します。\n1961年から1971年の「ランチハンド作戦」では1億リットル以上の化学物質が撒布されました。\nダイオキシン被害者の苦闘と逞しさも紹介しています。",
      },
      ko: {
        language_code: "ko",
        title: "고엽제의 영향",
        summary: "화학 독성 물질의 결과를 보여 주는 사진 100점, 문서 10점, 유물 20점.",
        content: "미군의 화학전이 가져온 결과를 사진·문서·유물로 소개합니다.\n1961~1971년 '랜치 핸드 작전'으로 1억 리터 이상의 화학 물질이 살포되었습니다.\n다이옥신 피해자의 극복 노력도 다룹니다.",
      },
    },
  },
  {
    slug: "chu-de-nhung-su-that-lich-su",
    image_url: topicImage_chu_de_nhung_su_that_lich_su,
    translations: {
      vi: {
        language_code: "vi",
        title: "Những sự thật lịch sử",
        summary: "66 ảnh, 20 tài liệu và 153 hiện vật về quá trình chiến tranh tại Việt Nam.",
        content: "Chuyên đề giới thiệu quá trình thực dân Pháp trở lại và quân đội Mỹ can thiệp, phá hoại Hiệp định Giơnevơ.\nNội dung làm rõ việc Mỹ huy động lực lượng quân sự lớn và tiến hành chiến tranh ở cả hai miền.\nĐây là chuyên đề thường xuyên tại Lầu 2.",
      },
      en: {
        language_code: "en",
        title: "Historical truths",
        summary: "66 photos, 20 documents and 153 artifacts about the war in Vietnam.",
        content: "The exhibition traces the return of French colonial forces and the US intervention after the Geneva Accords.\nIt shows how a huge military force was deployed and war was waged in both parts of Vietnam.\nIt is a permanent exhibition on the second floor.",
      },
      zh: {
        language_code: "zh",
        title: "历史真相",
        summary: "66幅照片、20份文献和153件实物，介绍越南战争进程。",
        content: "展览介绍法国殖民势力卷土重来以及美国破坏《日内瓦协议》并直接介入的过程。\n内容呈现美国在越南南北两地投入庞大军事力量发动战争。\n该专题常年陈列于三楼。",
      },
      ja: {
        language_code: "ja",
        title: "歴史の真実",
        summary: "ベトナム戦争の経過を伝える66点の写真、20点の資料、153点の展示品。",
        content: "フランス植民地勢力の復帰と、ジュネーブ協定を破って米軍が介入した経過を紹介します。\n南北ベトナムで大規模な軍事力が投入された事実を示しています。\n3階の常設展示です。",
      },
      ko: {
        language_code: "ko",
        title: "역사의 진실",
        summary: "베트남 전쟁 과정을 보여 주는 사진 66점, 문서 20점, 유물 153점.",
        content: "프랑스 식민 세력의 복귀와 제네바 협정을 파기한 미국의 개입 과정을 소개합니다.\n남과 북 베트남에 대규모 군사력이 동원된 사실을 보여 줍니다.\n3층 상설 전시입니다.",
      },
    },
  },
  {
    slug: "chu-de-goro-nakamura",
    image_url: topicImage_chu_de_goro_nakamura,
    translations: {
      vi: {
        language_code: "vi",
        title: "Chất độc da cam trong chiến tranh – ảnh Goro Nakamura",
        summary: "Bộ sưu tập 42 ảnh phóng sự của nhiếp ảnh gia Nhật Bản Goro Nakamura.",
        content: "Goro Nakamura là phóng viên ảnh từ năm 1961, dành nhiều tâm sức ghi lại chiến tranh Việt Nam và thảm họa chất độc da cam.\nÔng từng nhận giải Eugene Smith (1988) và nhiều giải thưởng quốc tế khác.\nBộ sưu tập 42 ảnh được trưng bày tại Lầu 2.",
      },
      en: {
        language_code: "en",
        title: "Agent Orange in war – photographs by Goro Nakamura",
        summary: "A collection of 42 photojournalism images by Japanese photographer Goro Nakamura.",
        content: "Goro Nakamura worked as a press photographer from 1961 and documented the war in Vietnam and the Agent Orange disaster.\nHe received the Eugene Smith Award in 1988 and several other international prizes.\nThe collection of 42 photos is displayed on the second floor.",
      },
      zh: {
        language_code: "zh",
        title: "战争中的橙剂——中村梧郎摄影作品",
        summary: "日本摄影家中村梧郎的42幅新闻摄影作品。",
        content: "中村梧郎自1961年起从事新闻摄影，长期记录越南战争与橙剂灾难。\n他曾获1988年尤金·史密斯奖等多项国际奖项。\n这42幅作品陈列于三楼。",
      },
      ja: {
        language_code: "ja",
        title: "戦争中の枯葉剤——中村梧郎の写真",
        summary: "日本の写真家・中村梧郎による42点のフォトジャーナリズム作品。",
        content: "中村梧郎は1961年から報道カメラマンとして活動し、ベトナム戦争と枯葉剤の惨禍を記録しました。\n1988年のユージン・スミス賞など受賞歴があります。\n42点のコレクションは3階に展示されています。",
      },
      ko: {
        language_code: "ko",
        title: "전쟁 속 고엽제 — 고로 나카무라 사진",
        summary: "일본 사진가 고로 나카무라의 사진 42점.",
        content: "나카무라는 1961년부터 보도 사진가로 활동하며 베트남 전쟁과 고엽제 재해를 기록했습니다.\n1988년 유진 스미스 상 등 여러 국제 상을 받았습니다.\n42점의 사진은 3층에 전시되어 있습니다.",
      },
    },
  },
  {
    slug: "chu-de-hoi-niem",
    image_url: topicImage_chu_de_hoi_niem,
    translations: {
      vi: {
        language_code: "vi",
        title: "Hồi niệm (Requiem)",
        summary: "275 ảnh của 134 phóng viên chiến trường từ 11 quốc tịch hy sinh ở Đông Dương.",
        content: "Bộ sưu tập do Tim Page và Horst Faas thực hiện với sự hỗ trợ của Thông tấn xã Việt Nam.\nHình ảnh chiếc máy ảnh của phóng viên Nhật Bản Taizo Ichinose bị đạn bắn thủng là biểu tượng của nghề nghiệp hy sinh.\nBộ sưu tập được trưng bày tại Lầu 2.",
      },
      en: {
        language_code: "en",
        title: "Requiem",
        summary: "275 photographs by 134 war correspondents from 11 nationalities who died in Indochina.",
        content: "The collection was compiled by Tim Page and Horst Faas with support from Vietnam News Agency.\nThe bullet-damaged camera of Japanese photographer Taizo Ichinose is a symbol of the profession's sacrifice.\nThe collection is displayed on the second floor.",
      },
      zh: {
        language_code: "zh",
        title: "安魂曲（Requiem）",
        summary: "来自11个国家的134名战地记者拍摄的275幅照片，他们均牺牲于印度支那。",
        content: "该藏品由蒂姆·佩奇和霍斯特·法斯在越南通讯社协助下整理。\n日本记者一之濑泰造被枪弹击坏的相机是这一职业牺牲的象征。\n藏品陈列于三楼。",
      },
      ja: {
        language_code: "ja",
        title: "レクイエム",
        summary: "インドシナで戦死した11か国134人の戦場カメラマンによる275点の写真。",
        content: "ティム・ペイジとホルスト・ファースがベトナム通信社の協力でまとめたコレクションです。\n日本のカメラマン一之瀬泰造の弾痕のあるカメラは、職業の犠牲の象徴です。\n3階に展示されています。",
      },
      ko: {
        language_code: "ko",
        title: "레퀴엠",
        summary: "인도차이나에서 전사한 11개국 134명의 전쟁 기자들이 찍은 사진 275점.",
        content: "팀 페이지와 호스트 파스가 베트남 통신사의 도움으로 정리한 컬렉션입니다.\n일본 기자 이치노세 타이조의 총알이 박힌 카메라는 직업적 희생의 상징입니다.\n3층에 전시되어 있습니다.",
      },
    },
  },
  {
    slug: "chu-de-ishikawa-bunyo",
    image_url: topicImage_chu_de_ishikawa_bunyo,
    translations: {
      vi: {
        language_code: "vi",
        title: "Việt Nam – Chiến tranh và Hòa bình (ảnh Ishikawa Bunyo)",
        summary: "123 ảnh phóng sự của nhiếp ảnh gia Nhật Bản Ishikawa Bunyo.",
        content: "Ishikawa Bunyo sống và làm việc tại Việt Nam từ năm 1965 cho đến khi chiến tranh kết thúc.\nNăm 1998, ông tặng phần lớn tác phẩm của mình cho Bảo tàng Chứng tích Chiến tranh.\nÔng mong muốn giúp thế hệ trẻ hiểu về chiến tranh và giá trị của hòa bình.",
      },
      en: {
        language_code: "en",
        title: "Vietnam – War and Peace (photographs by Ishikawa Bunyo)",
        summary: "123 photojournalism images by Japanese photographer Ishikawa Bunyo.",
        content: "Ishikawa Bunyo lived and worked in Vietnam from 1965 until the end of the war.\nIn 1998 he donated most of his works to the War Remnants Museum.\nHe hoped to help young generations understand war and the value of peace.",
      },
      zh: {
        language_code: "zh",
        title: "越南——战争与和平（石川文洋摄影）",
        summary: "日本摄影家石川文洋的123幅新闻摄影作品。",
        content: "石川文洋自1965年起在越南生活和工作，直到战争结束。\n1998年，他将大部分作品捐赠给战争遗迹博物馆。\n他希望帮助年轻一代理解战争与和平的价值。",
      },
      ja: {
        language_code: "ja",
        title: "ベトナム――戦争と平和（石川文洋の写真）",
        summary: "日本の写真家・石川文洋による123点のフォトジャーナリズム作品。",
        content: "石川文洋は1965年から戦争終了までベトナムで生活し、取材しました。\n1998年に作品の大部分を戦争証跡博物館に寄贈しました。\n若い世代に戦争と平和の価値を伝えたいと願っていました。",
      },
      ko: {
        language_code: "ko",
        title: "베트남 — 전쟁과 평화 (이시카와 분요 사진)",
        summary: "일본 사진가 이시카와 분요의 사진 123점.",
        content: "이시카와 분요는 1965년부터 전쟁이 끝날 때까지 베트남에서 생활하며 취재했습니다.\n1998년 작품 대부분을 전쟁증적박물관에 기증했습니다.\n젊은 세대가 전쟁과 평화의 가치를 이해하길 바랐습니다.",
      },
    },
  },
  {
    slug: "chu-de-che-do-lao-tu",
    image_url: topicImage_chu_de_che_do_lao_tu,
    translations: {
      vi: {
        language_code: "vi",
        title: "Chế độ lao tù trong chiến tranh xâm lược Việt Nam",
        summary: "40 ảnh, 14 bảng trích, bản đồ và 21 hiện vật về hơn 200 nhà tù.",
        content: "Chuyên đề giới thiệu hệ thống nhà tù do Mỹ và chính quyền Sài Gòn dựng lên để đàn áp người yêu nước.\nNội dung nhắc đến Côn Đảo, Phú Quốc, Chí Hòa, Tân Hiệp, Thủ Đức và mô hình chuồng cọp được tái hiện.\nĐây là chuyên đề thường xuyên trong khu nhà ngoài sân.",
      },
      en: {
        language_code: "en",
        title: "The prison system during the war in Vietnam",
        summary: "40 photos, 14 panels, maps and 21 artifacts about more than 200 prisons.",
        content: "The exhibition presents the prison system built by the US and Saigon authorities to suppress patriots.\nIt refers to Con Dao, Phu Quoc, Chi Hoa, Tan Hiep, Thu Duc and a recreated tiger cage.\nIt is a permanent exhibition in the outdoor annex.",
      },
      zh: {
        language_code: "zh",
        title: "越南战争中的监狱制度",
        summary: "40幅照片、14块图板、地图和21件实物，介绍200多所监狱。",
        content: "展览介绍美国和西贡政权为镇压爱国者而建立的监狱系统。\n内容涉及昆岛、富国、志和、新协、守德以及复原的“虎笼”。\n该专题常年陈列于室外展馆。",
      },
      ja: {
        language_code: "ja",
        title: "ベトナム戦争時の刑務所制度",
        summary: "200か所以上の刑務所を紹介する40点の写真、14点のパネル、地図、21点の展示品。",
        content: "米国とサイゴン政権が愛国者を弾圧するために築いた刑務所制度を紹介します。\nコンダオ、フーコック、チーホア、タンヒエップ、トゥドゥックや再現された「虎の檻」に触れています。\n屋外の別館に常設展示されています。",
      },
      ko: {
        language_code: "ko",
        title: "베트남 전쟁 시기의 감옥 제도",
        summary: "200여 개 감옥을 소개하는 사진 40점, 패널 14점, 지도, 유물 21점.",
        content: "미국과 사이공 정권이 애국자를 탄압하기 위해 만든 감옥 체계를 소개합니다.\n꼰다오, 푸꾸옥, 지호아, 떤히엡, 투득과 재현된 '호랑이 우리'를 다룹니다.\n야외 별관 상설 전시입니다.",
      },
    },
  },
  {
    slug: "chu-de-khat-vong-hoa-binh",
    image_url: topicImage_chu_de_khat_vong_hoa_binh,
    translations: {
      vi: {
        language_code: "vi",
        title: "Tranh cổ động Khát vọng hòa bình",
        summary: "Cuộc vận động sáng tác và triển lãm tranh cổ động năm 2014 về giá trị hòa bình.",
        content: "Bảo tàng phối hợp với Trường Đại học Mỹ thuật TP.HCM tổ chức cuộc vận động sáng tác năm 2014.\nCác tranh cổ động phản ánh nhận thức và khát vọng hòa bình của lớp trẻ thành phố.\nChủ đề này gắn với khu giáo dục thiếu nhi “Bồ câu trắng” tại Lầu 2.",
      },
      en: {
        language_code: "en",
        title: "Peace Aspiration posters",
        summary: "A 2014 poster competition and exhibition about the value of peace.",
        content: "The museum coordinated with the HCMC University of Fine Arts to organise the 2014 competition.\nThe posters reflect young people's awareness and aspiration for peace.\nThe theme is linked to the children's education area on the second floor.",
      },
      zh: {
        language_code: "zh",
        title: "渴望和平宣传画",
        summary: "2014年以和平价值为主题的宣传画创作与展览活动。",
        content: "博物馆与胡志明市美术大学于2014年联合举办创作活动。\n作品反映了城市青年对和平价值的认识与向往。\n该主题与三楼“白鸽”儿童教育区相关。",
      },
      ja: {
        language_code: "ja",
        title: "平和への願いポスター",
        summary: "平和の価値をテーマにした2014年のポスター公募・展覧会。",
        content: "博物館は2014年にホーチミン市美術大学と共同で公募を実施しました。\n作品は若い世代の平和への意識と願いを反映しています。\n3階の「白鳩」子ども教育コーナーに関連しています。",
      },
      ko: {
        language_code: "ko",
        title: "평화를 향한 염원 포스터",
        summary: "평화의 가치를 주제로 한 2014년 포스터 공모·전시.",
        content: "박물관은 2014년 호치민시 미술대학과 함께 공모전을 열었습니다.\n작품은 도시 청년들의 평화에 대한 인식과 염원을 보여 줍니다.\n3층 '흰 비둘기' 아동 교육 코너와 관련 있습니다.",
      },
    },
  },
  {
    slug: "chu-de-dien-bien-phu-cauchetier",
    image_url: topicImage_chu_de_dien_bien_phu_cauchetier,
    translations: {
      vi: {
        language_code: "vi",
        title: "Ảnh Điện Biên Phủ 1952–1954 của Raymond Cauchetier",
        summary: "Ảnh về Điện Biên Phủ của phóng viên chiến trường người Pháp Raymond Cauchetier.",
        content: "Raymond Cauchetier là nhiếp ảnh gia quân đội Pháp, ghi lại nhiều khoảnh khắc của chiến tranh Đông Dương.\nÔng đặc biệt nổi tiếng với góc nhìn trên không về Điện Biên Phủ.\nCác hình ảnh được tuyển chọn trong sách “Bầu trời chiến tranh ở Đông Dương”.",
      },
      en: {
        language_code: "en",
        title: "Dien Bien Phu photographs by Raymond Cauchetier (1952–1954)",
        summary: "Photographs of Dien Bien Phu by French war photographer Raymond Cauchetier.",
        content: "Raymond Cauchetier was a French military photographer who documented the Indochina war.\nHe is known especially for aerial views of Dien Bien Phu.\nHis images appear in the book 'The Sky of War in Indochina'.",
      },
      zh: {
        language_code: "zh",
        title: "雷蒙·考谢捷拍摄的奠边府（1952—1954）",
        summary: "法国战地记者雷蒙·考谢捷拍摄的奠边府照片。",
        content: "雷蒙·考谢捷是法国军事摄影师，记录了印度支那战争的许多瞬间。\n他尤其以奠边府的航拍视角闻名。\n作品收录于《印度支那战争的天空》一书。",
      },
      ja: {
        language_code: "ja",
        title: "レイモン・コーシェのディエンビエンフー写真（1952–1954）",
        summary: "フランス戦場カメラマン、レイモン・コーシェによるディエンビエンフーの写真。",
        content: "コーシェはフランス軍の写真家としてインドシナ戦争を記録しました。\n特にディエンビエンフーの空撮で知られています。\n作品は『インドシナ戦争の空』に収録されています。",
      },
      ko: {
        language_code: "ko",
        title: "레몽 코셰의 디엔비엔푸 사진 (1952–1954)",
        summary: "프랑스 종군 기자 레몽 코셰가 찍은 디엔비엔푸 사진.",
        content: "코셰는 프랑스 군 사진가로 인도차이나 전쟁을 기록했습니다.\n특히 디엔비엔푸 항공 사진으로 유명합니다.\n작품은 『인도차이나 전쟁의 하늘』에 수록되었습니다.",
      },
    },
  },
  {
    slug: "chu-de-mien-bac-1965-felix-greene",
    image_url: topicImage_chu_de_mien_bac_1965_felix_greene,
    translations: {
      vi: {
        language_code: "vi",
        title: "Miền Bắc Việt Nam năm 1965 qua ảnh Felix Greene",
        summary: "Bộ ảnh do Felix Greene chụp năm 1965, do bà Helena Worthen tặng bảo tàng năm 2016.",
        content: "Felix Greene được phép tác nghiệp nhiều tuần tại miền Bắc Việt Nam cuối năm 1965.\nÔng mong những hình ảnh này giúp người xem hiểu về đất nước, con người và hậu quả của các đợt ném bom.\nBộ ảnh được bà Helena Worthen tặng Bảo tàng Chứng tích Chiến tranh ngày 07/01/2016.",
      },
      en: {
        language_code: "en",
        title: "North Vietnam in 1965 through Felix Greene's photographs",
        summary: "Photos taken by Felix Greene in 1965, donated to the museum by Helena Worthen in 2016.",
        content: "Felix Greene was allowed to work for several weeks in North Vietnam in late 1965.\nHe hoped the images would help viewers understand the country, its people and the effects of bombing.\nHelena Worthen donated the collection to the museum on 7 January 2016.",
      },
      zh: {
        language_code: "zh",
        title: "费利克斯·格林镜头下的1965年越南北方",
        summary: "费利克斯·格林1965年拍摄、2016年由海伦娜·沃森捐赠的照片。",
        content: "1965年末，格林获准在越南北方采访数周。\n他希望这些照片能帮助人们了解当地的人民以及轰炸造成的后果。\n2016年1月7日，海伦娜·沃森将这组照片捐给博物馆。",
      },
      ja: {
        language_code: "ja",
        title: "フェリックス・グリーンの1965年北ベトナム写真",
        summary: "1965年に撮影され、2016年にヘレナ・ワーゼンが寄贈した写真群。",
        content: "グリーンは1965年末に北ベトナムで数週間の取材を許可されました。\n写真を通じて、国や人々、爆撃の結果を伝えたいと願いました。\n2016年1月7日にヘレナ・ワーゼンから博物館に寄贈されました。",
      },
      ko: {
        language_code: "ko",
        title: "펠릭스 그린이 찍은 1965년 베트남 북부",
        summary: "1965년에 촬영하고 2016년 헬레나 워든이 기증한 사진 모음.",
        content: "그린은 1965년 말 베트남 북부에서 수 주간 취재할 수 있었습니다.\n그는 사진이 사람들과 폭격의 결과를 이해하는 데 도움이 되기를 바랐습니다.\n2016년 1월 7일 헬레나 워든이 박물관에 기증했습니다.",
      },
    },
  },
];

export function getDemoArtifacts(
  language: Language,
  query = "",
): ArtifactListItem[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  return demoArtifacts.flatMap((artifact) => {
    const translation = artifact.translations[language];
    if (!translation) {
      return [];
    }

    if (normalizedQuery && !matchesSearch(artifact, normalizedQuery)) {
      return [];
    }

    return [{
      slug: artifact.slug,
      image_url: artifact.image_url,
      title: translation.title,
      summary: translation.summary,
    }];
  });
}

/**
 * Search matches the original Vietnamese name and the English title, no matter
 * which language is currently used for display (PRD WEB-03 / AC-02).
 */
function matchesSearch(artifact: DemoArtifact, normalizedQuery: string): boolean {
  return [artifact.translations.vi.title, artifact.translations.en.title].some(
    (title) => title.toLocaleLowerCase().includes(normalizedQuery),
  );
}

export function getDemoArtifact(
  slug: string,
  language: Language,
): ArtifactDetail | null {
  const artifact = demoArtifacts.find((item) => item.slug === slug);
  if (!artifact) {
    return null;
  }

  return {
    slug: artifact.slug,
    image_url: artifact.image_url,
    translation: artifact.translations[language] ?? null,
    available_languages: Object.keys(artifact.translations) as Language[],
  };
}
