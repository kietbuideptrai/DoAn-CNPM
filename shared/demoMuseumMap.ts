import { demoArtifacts } from "./demoArtifacts";
import type {
  Language, MuseumEntrance, MuseumFacility, MuseumFloor,
  MuseumMapArtifact, MuseumMapData, MuseumZone,
} from "./types";

/** Tọa độ sơ đồ dùng chung giữa web và mobile (viewBox 1000x600 cho mỗi tầng). */
export const MUSEUM_MAP_WIDTH = 1000;
export const MUSEUM_MAP_HEIGHT = 600;

// Dữ liệu bản đồ được lưu dạng tuple để tránh lặp boilerplate; các object
// export vẫn giữ nguyên field/key order như bản gốc.
type FloorSeed = [string, string, string, string, string, number];
type EntranceSeed = [string, string, string, string, string[], string[], number];
type FacilitySeed = [string, string, string, string, string, string, number];
type ZoneSeed = [string, string, number, MuseumZone["kind"], string, number, number, number, number, string, string, string];

const floorSeeds: FloorSeed[] = [
  ["ground_floor", "Tầng Trệt", "Ground Floor", "", "", 1],
  ["first_floor", "Lầu 1", "First Floor", "Đi từ cầu thang/khu 6 theo chiều ngược kim đồng hồ qua 8 lên 7, hoặc từ 6 -> 8 -> 7 theo mũi tên đỏ", "From the stairs/zone 6 go counter-clockwise through 8 to 7, or follow 6 -> 8 -> 7 as marked by the red arrows", 2],
  ["second_floor", "Lầu 2", "Second Floor", "Theo mũi tên đỏ từ 1 -> 5 -> 2 -> 3 -> 4 (theo chiều kim đồng hồ)", "Follow the red arrows from 1 -> 5 -> 2 -> 3 -> 4 (clockwise)", 3],
];
export const demoFloors: MuseumFloor[] = /* @__PURE__ */ floorSeeds.map(
  ([id, name_vi, name_en, flow_direction_vi, flow_direction_en, sort_order]) => ({
    id, name_vi, name_en, flow_direction_vi, flow_direction_en, sort_order,
  }),
);

const entranceSeeds: EntranceSeed[] = [
  ["vo-van-tan", "Lối vào & Lối ra", "Entrance & Exit", "Đ. Võ Văn Tần", ["Quầy vé","Khu trưng bày ngoài trời (13)"], ["Ticket booth","Open-air Exhibition (13)"], 1],
  ["le-quy-don", "Lối ra", "Exit", "Đ. Lê Quý Đôn", ["Quầy giải khát (Museum Coffee)","Khu vực Tầng Trệt (10)"], ["Museum Coffee","Ground Floor area (10)"], 2],
];
export const demoEntrances: MuseumEntrance[] = /* @__PURE__ */ entranceSeeds.map(
  ([id, type_vi, type_en, street, nearby_vi, nearby_en, sort_order]) => ({
    id, type_vi, type_en, street, nearby_vi, nearby_en, sort_order,
  }),
);

const facilitySeeds: FacilitySeed[] = [
  ["ground-ticket", "ground_floor", "Quầy vé", "Ticket booth", "Gần cổng Võ Văn Tần", "Near the Võ Văn Tần gate", 1],
  ["ground-shop", "ground_floor", "Quầy hàng lưu niệm", "Museum Souvenir Shop", "Trung tâm tòa nhà", "Center of the building", 2],
  ["ground-coffee", "ground_floor", "Quầy giải khát", "Museum Coffee", "Góc trên bên phải, gần lối ra Lê Quý Đôn", "Top right, near the Lê Quý Đôn exit", 3],
  ["ground-wc", "ground_floor", "Nhà vệ sinh", "WC", "Góc trên bên trái, cạnh khu 11", "Top left, next to zone 11", 4],
  ["ground-stairs", "ground_floor", "Thang máy / Cầu thang", "Elevator / Stairs", "Góc trên bên trái", "Top left", 5],
  ["first-wc", "first_floor", "Nhà vệ sinh", "WC", "Góc trên bên trái", "Top left", 1],
  ["first-stairs", "first_floor", "Cầu thang / Thang máy", "Stairs / Elevator", "Góc trên bên trái", "Top left", 2],
  ["second-wc", "second_floor", "Nhà vệ sinh", "WC", "Góc trên bên trái", "Top left", 1],
  ["second-stairs", "second_floor", "Cầu thang / Thang máy", "Stairs / Elevator", "Góc trên bên trái", "Top left", 2],
];
export const demoFacilities: MuseumFacility[] = /* @__PURE__ */ facilitySeeds.map(
  ([id, floor_id, name_vi, name_en, location_note_vi, location_note_en, sort_order]) => ({
    id, floor_id, name_vi, name_en, location_note_vi, location_note_en, sort_order,
  }),
);

const zoneSeeds: ZoneSeed[] = [
  ["zone-1", "second_floor", 1, "gallery", "#C8453B", 650, 60, 300, 120, "Những sự thật lịch sử", "Historical Truths", "Góc trên bên phải Lầu 2"],
  ["zone-2", "second_floor", 2, "gallery", "#C8453B", 650, 310, 300, 190, "Hồi niệm (Bộ sưu tập ảnh của các phóng viên chiến trường đã chết trong chiến tranh Đông Dương)", "Requiem (Photo collection of war correspondents died in action in Indochina)", "Góc dưới bên phải Lầu 2"],
  ["zone-3", "second_floor", 3, "gallery", "#C8453B", 250, 310, 350, 190, "Việt Nam - Chiến tranh và Hòa bình (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Ishikawa Bunyo)", "Vietnam - War and Peace (Collection of documentary pictures of Japanese photographer Ishikawa Bunyo)", "Góc dưới bên trái Lầu 2"],
  ["zone-4", "second_floor", 4, "gallery", "#C8453B", 250, 160, 350, 140, "Chất độc da cam trong chiến tranh Việt Nam (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Goro Nakamura)", "Agent Orange during the Vietnam War (Collection of documentary pictures of Japanese photographer Goro Nakamura)", "Phía bên trái Lầu 2, nằm giữa WC và khu 3"],
  ["zone-5", "second_floor", 5, "service", "#3E6FB5", 650, 190, 300, 110, "“Bồ câu trắng” - Phòng giáo dục thiếu nhi", "\"White Doves\" - Children's Education Chamber", "Phía bên phải Lầu 2, nằm giữa khu 1 và khu 2"],
  ["zone-6", "first_floor", 6, "gallery", "#C8453B", 250, 300, 700, 200, "Tội ác chiến tranh xâm lược", "War Crimes", "Khu vực lớn ở nửa dưới Lầu 1"],
  ["zone-7", "first_floor", 7, "gallery", "#C8453B", 650, 60, 300, 100, "Hậu quả chất độc da cam trong chiến tranh xâm lược của Mỹ ở Việt Nam", "Agent Orange Effects", "Góc trên bên phải Lầu 1"],
  ["zone-8", "first_floor", 8, "gallery", "#C8453B", 650, 170, 300, 120, "Hậu quả chất độc da cam qua tranh vẽ của thiếu nhi", "Agent Orange Consequences through Children's Paintings", "Phía bên phải, nằm giữa khu 6 và khu 7"],
  ["zone-9", "first_floor", 9, "service", "#3E6FB5", 250, 60, 350, 100, "Phòng họp", "Conference Room", "Phía trên bên trái, ngay dưới khu WC"],
  ["zone-10", "ground_floor", 10, "gallery", "#C8453B", 350, 180, 520, 240, "Thế giới ủng hộ Việt Nam kháng chiến", "The world supports Vietnam in its resistance to U.S. aggression 1954 - 1975", "Khu vực chính bên trong Tầng Trệt"],
  ["zone-11", "ground_floor", 11, "service", "#3E6FB5", 250, 180, 90, 240, "Phòng triển lãm ngắn ngày", "Temporary Exhibitions", "Phía bên trái Tầng Trệt, ngay dưới khu WC"],
  ["zone-12", "ground_floor", 12, "gallery", "#C8453B", 40, 170, 170, 400, "Chế độ lao tù trong chiến tranh xâm lược Việt Nam", "Imprisonment system during the Vietnam War", "Khu vực ngoài trời bên trái sân, dọc theo tường phía Tây"],
  ["zone-13", "ground_floor", 13, "gallery", "#C8453B", 250, 470, 700, 100, "Trưng bày ngoài trời", "Open-air Exhibition", "Sân ngoài trời phía trước, trưng bày máy bay, trực thăng, xe tăng và pháo"],
];
export const demoZones: MuseumZone[] = /* @__PURE__ */ zoneSeeds.map(
  ([id, floor_id, zone_number, kind, color, x, y, width, height, title_vi, title_en, location_note]) => ({
    id, floor_id, zone_number, kind, color, x, y, width, height, title_vi, title_en, location_note,
    name: title_vi,
    short_name: `Khu ${zone_number}`,
    description: location_note,
    sort_order: zone_number,
  }),
);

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
