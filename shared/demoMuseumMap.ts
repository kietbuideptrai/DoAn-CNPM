import { demoArtifacts } from "./demoArtifacts";
import type {
  Language,
  MuseumEntrance,
  MuseumFacility,
  MuseumFloor,
  MuseumMapArtifact,
  MuseumMapData,
  MuseumZone,
} from "./types";

/** Tọa độ sơ đồ dùng chung giữa web và mobile (viewBox 1000x600 cho mỗi tầng). */
export const MUSEUM_MAP_WIDTH = 1000;
export const MUSEUM_MAP_HEIGHT = 600;

export const demoFloors: MuseumFloor[] = [
  {
    id: "ground_floor",
    name_vi: "Tầng Trệt",
    name_en: "Ground Floor",
    flow_direction_vi: "",
    flow_direction_en: "",
    sort_order: 1,
  },
  {
    id: "first_floor",
    name_vi: "Lầu 1",
    name_en: "First Floor",
    flow_direction_vi:
      "Đi từ cầu thang/khu 6 theo chiều ngược kim đồng hồ qua 8 lên 7, hoặc từ 6 -> 8 -> 7 theo mũi tên đỏ",
    flow_direction_en:
      "From the stairs/zone 6 go counter-clockwise through 8 to 7, or follow 6 -> 8 -> 7 as marked by the red arrows",
    sort_order: 2,
  },
  {
    id: "second_floor",
    name_vi: "Lầu 2",
    name_en: "Second Floor",
    flow_direction_vi:
      "Theo mũi tên đỏ từ 1 -> 5 -> 2 -> 3 -> 4 (theo chiều kim đồng hồ)",
    flow_direction_en:
      "Follow the red arrows from 1 -> 5 -> 2 -> 3 -> 4 (clockwise)",
    sort_order: 3,
  },
];

export const demoEntrances: MuseumEntrance[] = [
  {
    id: "vo-van-tan",
    type_vi: "Lối vào & Lối ra",
    type_en: "Entrance & Exit",
    street: "Đ. Võ Văn Tần",
    nearby_vi: ["Quầy vé", "Khu trưng bày ngoài trời (13)"],
    nearby_en: ["Ticket booth", "Open-air Exhibition (13)"],
    sort_order: 1,
  },
  {
    id: "le-quy-don",
    type_vi: "Lối ra",
    type_en: "Exit",
    street: "Đ. Lê Quý Đôn",
    nearby_vi: ["Quầy giải khát (Museum Coffee)", "Khu vực Tầng Trệt (10)"],
    nearby_en: ["Museum Coffee", "Ground Floor area (10)"],
    sort_order: 2,
  },
];

export const demoFacilities: MuseumFacility[] = [
  {
    id: "ground-ticket",
    floor_id: "ground_floor",
    name_vi: "Quầy vé",
    name_en: "Ticket booth",
    location_note_vi: "Gần cổng Võ Văn Tần",
    location_note_en: "Near the Võ Văn Tần gate",
    sort_order: 1,
  },
  {
    id: "ground-shop",
    floor_id: "ground_floor",
    name_vi: "Quầy hàng lưu niệm",
    name_en: "Museum Souvenir Shop",
    location_note_vi: "Trung tâm tòa nhà",
    location_note_en: "Center of the building",
    sort_order: 2,
  },
  {
    id: "ground-coffee",
    floor_id: "ground_floor",
    name_vi: "Quầy giải khát",
    name_en: "Museum Coffee",
    location_note_vi: "Góc trên bên phải, gần lối ra Lê Quý Đôn",
    location_note_en: "Top right, near the Lê Quý Đôn exit",
    sort_order: 3,
  },
  {
    id: "ground-wc",
    floor_id: "ground_floor",
    name_vi: "Nhà vệ sinh",
    name_en: "WC",
    location_note_vi: "Góc trên bên trái, cạnh khu 11",
    location_note_en: "Top left, next to zone 11",
    sort_order: 4,
  },
  {
    id: "ground-stairs",
    floor_id: "ground_floor",
    name_vi: "Thang máy / Cầu thang",
    name_en: "Elevator / Stairs",
    location_note_vi: "Góc trên bên trái",
    location_note_en: "Top left",
    sort_order: 5,
  },
  {
    id: "first-wc",
    floor_id: "first_floor",
    name_vi: "Nhà vệ sinh",
    name_en: "WC",
    location_note_vi: "Góc trên bên trái",
    location_note_en: "Top left",
    sort_order: 1,
  },
  {
    id: "first-stairs",
    floor_id: "first_floor",
    name_vi: "Cầu thang / Thang máy",
    name_en: "Stairs / Elevator",
    location_note_vi: "Góc trên bên trái",
    location_note_en: "Top left",
    sort_order: 2,
  },
  {
    id: "second-wc",
    floor_id: "second_floor",
    name_vi: "Nhà vệ sinh",
    name_en: "WC",
    location_note_vi: "Góc trên bên trái",
    location_note_en: "Top left",
    sort_order: 1,
  },
  {
    id: "second-stairs",
    floor_id: "second_floor",
    name_vi: "Cầu thang / Thang máy",
    name_en: "Stairs / Elevator",
    location_note_vi: "Góc trên bên trái",
    location_note_en: "Top left",
    sort_order: 2,
  },
];

const red = "#C8453B";
const blue = "#3E6FB5";

interface ZoneSeed {
  id: string;
  floor_id: string;
  zone_number: number;
  kind: MuseumZone["kind"];
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title_vi: string;
  title_en: string;
  location_note: string;
}

const zoneSeeds: ZoneSeed[] = [
  {
    id: "zone-1",
    floor_id: "second_floor",
    zone_number: 1,
    kind: "gallery",
    color: red,
    x: 650,
    y: 60,
    width: 300,
    height: 120,
    title_vi: "Những sự thật lịch sử",
    title_en: "Historical Truths",
    location_note: "Góc trên bên phải Lầu 2",
  },
  {
    id: "zone-2",
    floor_id: "second_floor",
    zone_number: 2,
    kind: "gallery",
    color: red,
    x: 650,
    y: 310,
    width: 300,
    height: 190,
    title_vi:
      "Hồi niệm (Bộ sưu tập ảnh của các phóng viên chiến trường đã chết trong chiến tranh Đông Dương)",
    title_en:
      "Requiem (Photo collection of war correspondents died in action in Indochina)",
    location_note: "Góc dưới bên phải Lầu 2",
  },
  {
    id: "zone-3",
    floor_id: "second_floor",
    zone_number: 3,
    kind: "gallery",
    color: red,
    x: 250,
    y: 310,
    width: 350,
    height: 190,
    title_vi:
      "Việt Nam - Chiến tranh và Hòa bình (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Ishikawa Bunyo)",
    title_en:
      "Vietnam - War and Peace (Collection of documentary pictures of Japanese photographer Ishikawa Bunyo)",
    location_note: "Góc dưới bên trái Lầu 2",
  },
  {
    id: "zone-4",
    floor_id: "second_floor",
    zone_number: 4,
    kind: "gallery",
    color: red,
    x: 250,
    y: 160,
    width: 350,
    height: 140,
    title_vi:
      "Chất độc da cam trong chiến tranh Việt Nam (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Goro Nakamura)",
    title_en:
      "Agent Orange during the Vietnam War (Collection of documentary pictures of Japanese photographer Goro Nakamura)",
    location_note: "Phía bên trái Lầu 2, nằm giữa WC và khu 3",
  },
  {
    id: "zone-5",
    floor_id: "second_floor",
    zone_number: 5,
    kind: "service",
    color: blue,
    x: 650,
    y: 190,
    width: 300,
    height: 110,
    title_vi: "“Bồ câu trắng” - Phòng giáo dục thiếu nhi",
    title_en: "\"White Doves\" - Children's Education Chamber",
    location_note: "Phía bên phải Lầu 2, nằm giữa khu 1 và khu 2",
  },
  {
    id: "zone-6",
    floor_id: "first_floor",
    zone_number: 6,
    kind: "gallery",
    color: red,
    x: 250,
    y: 300,
    width: 700,
    height: 200,
    title_vi: "Tội ác chiến tranh xâm lược",
    title_en: "War Crimes",
    location_note: "Khu vực lớn ở nửa dưới Lầu 1",
  },
  {
    id: "zone-7",
    floor_id: "first_floor",
    zone_number: 7,
    kind: "gallery",
    color: red,
    x: 650,
    y: 60,
    width: 300,
    height: 100,
    title_vi:
      "Hậu quả chất độc da cam trong chiến tranh xâm lược của Mỹ ở Việt Nam",
    title_en: "Agent Orange Effects",
    location_note: "Góc trên bên phải Lầu 1",
  },
  {
    id: "zone-8",
    floor_id: "first_floor",
    zone_number: 8,
    kind: "gallery",
    color: red,
    x: 650,
    y: 170,
    width: 300,
    height: 120,
    title_vi: "Hậu quả chất độc da cam qua tranh vẽ của thiếu nhi",
    title_en: "Agent Orange Consequences through Children's Paintings",
    location_note: "Phía bên phải, nằm giữa khu 6 và khu 7",
  },
  {
    id: "zone-9",
    floor_id: "first_floor",
    zone_number: 9,
    kind: "service",
    color: blue,
    x: 250,
    y: 60,
    width: 350,
    height: 100,
    title_vi: "Phòng họp",
    title_en: "Conference Room",
    location_note: "Phía trên bên trái, ngay dưới khu WC",
  },
  {
    id: "zone-10",
    floor_id: "ground_floor",
    zone_number: 10,
    kind: "gallery",
    color: red,
    x: 350,
    y: 180,
    width: 520,
    height: 240,
    title_vi: "Thế giới ủng hộ Việt Nam kháng chiến",
    title_en: "The world supports Vietnam in its resistance to U.S. aggression 1954 - 1975",
    location_note: "Khu vực chính bên trong Tầng Trệt",
  },
  {
    id: "zone-11",
    floor_id: "ground_floor",
    zone_number: 11,
    kind: "service",
    color: blue,
    x: 250,
    y: 180,
    width: 90,
    height: 240,
    title_vi: "Phòng triển lãm ngắn ngày",
    title_en: "Temporary Exhibitions",
    location_note: "Phía bên trái Tầng Trệt, ngay dưới khu WC",
  },
  {
    id: "zone-12",
    floor_id: "ground_floor",
    zone_number: 12,
    kind: "gallery",
    color: red,
    x: 40,
    y: 170,
    width: 170,
    height: 400,
    title_vi: "Chế độ lao tù trong chiến tranh xâm lược Việt Nam",
    title_en: "Imprisonment system during the Vietnam War",
    location_note: "Khu vực ngoài trời bên trái sân, dọc theo tường phía Tây",
  },
  {
    id: "zone-13",
    floor_id: "ground_floor",
    zone_number: 13,
    kind: "gallery",
    color: red,
    x: 250,
    y: 470,
    width: 700,
    height: 100,
    title_vi: "Trưng bày ngoài trời",
    title_en: "Open-air Exhibition",
    location_note:
      "Sân ngoài trời phía trước, trưng bày máy bay, trực thăng, xe tăng và pháo",
  },
];

export const demoZones: MuseumZone[] = zoneSeeds.map((zone) => ({
  ...zone,
  name: zone.title_vi,
  short_name: `Khu ${zone.zone_number}`,
  description: zone.location_note,
  sort_order: zone.zone_number,
}));

export const demoMapArtifactPositions: Record<
  string,
  { zone_id: string; x: number; y: number }
> = {
  "a-1-skyraider": { zone_id: "zone-13", x: 330, y: 505 },
  "f-5a": { zone_id: "zone-13", x: 450, y: 505 },
  "m48-patton": { zone_id: "zone-13", x: 570, y: 505 },
  "uh-1-huey": { zone_id: "zone-13", x: 690, y: 505 },
  "may-bay-a-37b": { zone_id: "zone-13", x: 810, y: 505 },
  "phao-155mm": { zone_id: "zone-13", x: 910, y: 505 },
  "blu-82": { zone_id: "zone-13", x: 390, y: 550 },
  "chuong-cop-con-dao": { zone_id: "zone-12", x: 125, y: 260 },
  "may-chem": { zone_id: "zone-12", x: 125, y: 420 },
  "huy-hieu-sos": { zone_id: "zone-10", x: 450, y: 260 },
  "huy-hieu-beiheren": { zone_id: "zone-10", x: 620, y: 260 },
  "bom-cbu-55": { zone_id: "zone-10", x: 790, y: 260 },
  "thu-phan-khac-hy": { zone_id: "zone-10", x: 400, y: 230 },
  "thu-xuan-thanh": { zone_id: "zone-10", x: 400, y: 350 },
  "chu-de-the-gioi-ung-ho": { zone_id: "zone-10", x: 790, y: 350 },
  "chu-de-toi-ac-chien-tranh": { zone_id: "zone-6", x: 450, y: 400 },
  "chu-de-hau-qua-da-cam": { zone_id: "zone-7", x: 800, y: 110 },
  "chu-de-nhung-su-that-lich-su": { zone_id: "zone-1", x: 800, y: 110 },
  "chu-de-goro-nakamura": { zone_id: "zone-4", x: 420, y: 230 },
  "chu-de-hoi-niem": { zone_id: "zone-2", x: 800, y: 400 },
  "chu-de-ishikawa-bunyo": { zone_id: "zone-3", x: 420, y: 400 },
  "chu-de-che-do-lao-tu": { zone_id: "zone-12", x: 125, y: 340 },
  "chu-de-khat-vong-hoa-binh": { zone_id: "zone-5", x: 800, y: 245 },
  "chu-de-dien-bien-phu-cauchetier": { zone_id: "zone-1", x: 700, y: 110 },
  "chu-de-mien-bac-1965-felix-greene": { zone_id: "zone-1", x: 900, y: 110 },
};

export function getDemoMuseumMap(language: Language): MuseumMapData {
  const artifacts: MuseumMapArtifact[] = demoArtifacts.flatMap((artifact) => {
    const position = demoMapArtifactPositions[artifact.slug];
    if (!position) {
      return [];
    }

    const translation =
      artifact.translations[language] ?? artifact.translations.vi;
    return [
      {
        slug: artifact.slug,
        title: translation.title,
        summary: translation.summary,
        image_url: artifact.image_url,
        ...position,
      },
    ];
  });

  return {
    floors: demoFloors,
    entrances: demoEntrances,
    facilities: demoFacilities,
    zones: demoZones,
    artifacts,
  };
}
