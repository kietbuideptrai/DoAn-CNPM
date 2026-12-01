export type Language = "vi" | "en" | "zh" | "ja" | "ko";

export interface ArtifactListItem {
  slug: string;
  image_url: string;
  title: string;
  summary: string;
}

export interface Translation {
  language_code: Language;
  title: string;
  summary: string;
  content: string;
}

export interface ArtifactDetail {
  slug: string;
  image_url: string;
  translation: Translation | null;
  available_languages: Language[];
}

export interface ApiError {
  message: string;
}

export interface Poi {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  created_at: string;
}

export interface NearbyPoi extends Poi {
  distance_meters: number;
}

export interface NearbyPoisResponse {
  center: { latitude: number; longitude: number };
  radius_meters: number;
  count: number;
  pois: NearbyPoi[];
  excluded_id: string | null;
}

export type MuseumZoneKind = "gallery" | "lobby" | "walkway" | "service";

export interface MuseumFloor {
  id: string;
  name_vi: string;
  name_en: string;
  flow_direction_vi: string;
  flow_direction_en: string;
  sort_order: number;
}

export interface MuseumFacility {
  id: string;
  floor_id: string;
  name_vi: string;
  name_en: string;
  location_note_vi: string;
  location_note_en: string;
  sort_order: number;
}

export interface MuseumEntrance {
  id: string;
  type_vi: string;
  type_en: string;
  street: string;
  nearby_vi: string[];
  nearby_en: string[];
  sort_order: number;
}

export interface MuseumZone {
  id: string;
  /** Tên đầy đủ, dùng làm khóa hiển thị tương thích với dữ liệu cũ. */
  name: string;
  /** Nhãn ngắn trên sơ đồ, ví dụ "Khu 13". */
  short_name: string;
  description: string;
  kind: MuseumZoneKind;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  sort_order: number;
  floor_id: string;
  zone_number: number;
  title_vi: string;
  title_en: string;
  location_note: string;
}

export interface MuseumMapArtifact {
  slug: string;
  title: string;
  summary: string;
  image_url: string;
  zone_id: string;
  x: number;
  y: number;
}

export interface UnplacedMapArtifact {
  slug: string;
  title: string;
  summary: string;
  image_url: string;
}

export interface MuseumMapData {
  floors: MuseumFloor[];
  entrances: MuseumEntrance[];
  facilities: MuseumFacility[];
  zones: MuseumZone[];
  artifacts: MuseumMapArtifact[];
  unplaced_artifacts?: UnplacedMapArtifact[];
}
