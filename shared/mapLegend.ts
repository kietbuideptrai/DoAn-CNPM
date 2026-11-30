import type { Language, MuseumZone } from "./types";

/** Nhãn ngắn cho chú thích; tên đầy đủ vẫn nằm ở tiêu đề/chi tiết hiện vật. */
const SHORT_LABELS: Record<number, { vi: string; en: string }> = {
  1: { vi: "Sự thật lịch sử", en: "Historical truths" },
  2: { vi: "Hồi niệm", en: "Requiem" },
  3: { vi: "Chiến tranh & Hòa bình", en: "War & Peace" },
  4: { vi: "Chất độc da cam (Goro)", en: "Agent Orange (Goro)" },
  5: { vi: "Bồ câu trắng", en: "White Doves" },
  6: { vi: "Tội ác chiến tranh", en: "War crimes" },
  7: { vi: "Hậu quả da cam", en: "Agent Orange effects" },
  8: { vi: "Tranh thiếu nhi", en: "Children's paintings" },
  9: { vi: "Phòng họp", en: "Conference room" },
  10: { vi: "Ủng hộ Việt Nam", en: "Support for Vietnam" },
  11: { vi: "Triển lãm ngắn ngày", en: "Temporary exhibitions" },
  12: { vi: "Chế độ lao tù", en: "Imprisonment" },
  13: { vi: "Trưng bày ngoài trời", en: "Open-air exhibition" },
};

export const ZONE_LEGEND_COLORS = {
  gallery: "#C8453B",
  service: "#3E6FB5",
} as const;

export function zoneShortLabel(zone: MuseumZone, language: Language): string {
  const label = SHORT_LABELS[zone.zone_number];
  if (!label) return zone.short_name || zone.name;
  return language === "vi" ? label.vi : label.en;
}

/** Đỏ = khu trưng bày cố định, xanh = phòng chức năng/triển lãm ngắn ngày. */
export function zoneLegendColor(zone: MuseumZone): string {
  return zone.kind === "service"
    ? ZONE_LEGEND_COLORS.service
    : ZONE_LEGEND_COLORS.gallery;
}
