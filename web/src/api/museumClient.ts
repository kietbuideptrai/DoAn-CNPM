import type {
  Language, MuseumEntrance, MuseumFacility, MuseumFloor, MuseumMapArtifact,
  MuseumMapData, MuseumZone, MuseumZoneKind, UnplacedMapArtifact,
} from "../../../shared/types";
import { getDemoMuseumMap } from "../data/demoMap";
import { API_BASE_URL, ApiRequestError, isDemoMode } from "./client";

export const MUSEUM_MAP_PATH = "/api/museum/map";
const ZONE_KINDS: MuseumZoneKind[] = ["gallery", "lobby", "walkway", "service"];
const legacyFloor: MuseumFloor = {
  id: "all", name_vi: "Tất cả tầng", name_en: "All floors",
  flow_direction_vi: "", flow_direction_en: "", sort_order: 0,
};
type Obj = Record<string, unknown>;

function fail(message: string, status: number | null = null): never {
  throw new ApiRequestError(message, status);
}
function asRecord(value: unknown, message: string): Obj {
  if (typeof value !== "object" || value === null) fail(message);
  return value as Obj;
}
function hasStrings(item: Obj, keys: string[]): boolean {
  return keys.every((key) => typeof item[key] === "string");
}
function str(item: Obj, key: string, fallback = ""): string {
  return typeof item[key] === "string" ? (item[key] as string) : fallback;
}
function num(item: Obj, key: string, fallback = 0): number {
  return typeof item[key] === "number" ? (item[key] as number) : fallback;
}
function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return typeof value === "string" && value.length > 0 ? value.split("|") : [];
}

export function getMuseumMap(
  language: Language,
  signal?: AbortSignal,
): Promise<MuseumMapData> {
  if (isDemoMode()) {
    if (signal?.aborted) {
      return Promise.reject(new DOMException("Request aborted.", "AbortError"));
    }
    return Promise.resolve(getDemoMuseumMap(language));
  }
  const params = new URLSearchParams({ lang: language });
  return requestMap(`${API_BASE_URL}${MUSEUM_MAP_PATH}?${params}`, signal).then(
    parseMuseumMap,
  );
}

async function requestMap(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    fail("Không thể kết nối máy chủ. Hãy kiểm tra mạng.");
  }
  if (!response.ok) fail(await readMapError(response), response.status);
  try {
    return (await response.json()) as unknown;
  } catch {
    fail("Phản hồi từ máy chủ không hợp lệ.", response.status);
  }
}

function parseMuseumMap(response: unknown): MuseumMapData {
  if (typeof response !== "object" || response === null) {
    fail("Dữ liệu bản đồ từ máy chủ không hợp lệ.");
  }
  const body = response as Obj;
  if (!Array.isArray(body.zones) || !Array.isArray(body.artifacts)) {
    fail("Dữ liệu bản đồ từ máy chủ không đầy đủ.");
  }
  const rawFloors = Array.isArray(body.floors) ? body.floors : [];
  const floors = rawFloors.length > 0 ? rawFloors.map(parseFloor) : [legacyFloor];
  const legacyFloorId = floors.length === 1 && floors[0].id === "all" ? "all" : "";
  const zones = (body.zones as unknown[]).map((zone) => parseZone(zone, legacyFloorId));
  const artifacts = (body.artifacts as unknown[]).map(parseArtifact);
  const map: MuseumMapData = {
    floors,
    entrances: Array.isArray(body.entrances)
      ? (body.entrances as unknown[]).map(parseEntrance) : [],
    facilities: Array.isArray(body.facilities)
      ? (body.facilities as unknown[]).map(parseFacility) : [],
    zones,
    artifacts,
  };
  if (body.unplaced_artifacts !== undefined) {
    if (!Array.isArray(body.unplaced_artifacts)) {
      fail("Dữ liệu bản đồ từ máy chủ không hợp lệ.");
    }
    map.unplaced_artifacts = (body.unplaced_artifacts as unknown[]).map(
      parseUnplacedArtifact,
    );
  }
  return map;
}

function parseFloor(value: unknown): MuseumFloor {
  const floor = asRecord(value, "Dữ liệu tầng từ máy chủ không hợp lệ.");
  if (!hasStrings(floor, ["id", "name_vi", "name_en"])) {
    fail("Dữ liệu tầng từ máy chủ không đầy đủ.");
  }
  return {
    id: str(floor, "id"), name_vi: str(floor, "name_vi"), name_en: str(floor, "name_en"),
    flow_direction_vi: str(floor, "flow_direction_vi"),
    flow_direction_en: str(floor, "flow_direction_en"),
    sort_order: num(floor, "sort_order"),
  };
}

function parseEntrance(value: unknown): MuseumEntrance {
  const entrance = asRecord(value, "Dữ liệu cổng từ máy chủ không hợp lệ.");
  if (!hasStrings(entrance, ["id", "type_vi", "type_en", "street"])) {
    fail("Dữ liệu cổng từ máy chủ không đầy đủ.");
  }
  return {
    id: str(entrance, "id"), type_vi: str(entrance, "type_vi"),
    type_en: str(entrance, "type_en"), street: str(entrance, "street"),
    nearby_vi: asStringArray(entrance.nearby_vi),
    nearby_en: asStringArray(entrance.nearby_en),
    sort_order: num(entrance, "sort_order"),
  };
}

function parseFacility(value: unknown): MuseumFacility {
  const facility = asRecord(value, "Dữ liệu tiện ích từ máy chủ không hợp lệ.");
  if (!hasStrings(facility, ["id", "floor_id", "name_vi", "name_en"])) {
    fail("Dữ liệu tiện ích từ máy chủ không đầy đủ.");
  }
  return {
    id: str(facility, "id"), floor_id: str(facility, "floor_id"),
    name_vi: str(facility, "name_vi"), name_en: str(facility, "name_en"),
    location_note_vi: str(facility, "location_note_vi"),
    location_note_en: str(facility, "location_note_en"),
    sort_order: num(facility, "sort_order"),
  };
}

function parseZone(value: unknown, defaultFloorId: string): MuseumZone {
  const zone = asRecord(value, "Dữ liệu khu vực từ máy chủ không hợp lệ.");
  const kind = str(zone, "kind");
  if (!hasStrings(zone, ["id", "name", "short_name", "kind"]) ||
      !ZONE_KINDS.includes(kind as MuseumZoneKind) ||
      ["x", "y", "width", "height"].some((key) => typeof zone[key] !== "number")) {
    fail("Dữ liệu khu vực từ máy chủ không đầy đủ.");
  }
  return {
    id: str(zone, "id"),
    floor_id: typeof zone.floor_id === "string" ? zone.floor_id : defaultFloorId,
    zone_number: num(zone, "zone_number"),
    name: str(zone, "name"), short_name: str(zone, "short_name"),
    description: str(zone, "description"),
    title_vi: str(zone, "title_vi") || str(zone, "name"),
    title_en: str(zone, "title_en"),
    location_note: str(zone, "location_note"),
    kind: kind as MuseumZoneKind,
    x: num(zone, "x"), y: num(zone, "y"),
    width: num(zone, "width"), height: num(zone, "height"),
    color: str(zone, "color", "#EAF2EC"),
    sort_order: num(zone, "sort_order"),
  };
}

function parseArtifact(value: unknown): MuseumMapArtifact {
  const artifact = parseUnplacedArtifact(value);
  const item = value as Obj;
  if (typeof item.zone_id !== "string" ||
      typeof item.x !== "number" || typeof item.y !== "number") {
    fail("Dữ liệu vị trí hiện vật từ máy chủ không đầy đủ.");
  }
  return { ...artifact, zone_id: item.zone_id, x: item.x, y: item.y };
}

function parseUnplacedArtifact(value: unknown): UnplacedMapArtifact {
  const artifact = asRecord(value, "Dữ liệu hiện vật từ máy chủ không hợp lệ.");
  if (!hasStrings(artifact, ["slug", "title", "image_url"])) {
    fail("Dữ liệu hiện vật từ máy chủ không đầy đủ.");
  }
  return {
    slug: str(artifact, "slug"), title: str(artifact, "title"),
    summary: str(artifact, "summary"), image_url: str(artifact, "image_url"),
  };
}

async function readMapError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null &&
        "message" in body && typeof body.message === "string") {
      return body.message;
    }
  } catch {
    return getDefaultMapErrorMessage(response.status);
  }
  return getDefaultMapErrorMessage(response.status);
}

function getDefaultMapErrorMessage(status: number): string {
  return status >= 500
    ? "Máy chủ đang gặp sự cố. Vui lòng thử lại sau."
    : "Không thể tải bản đồ. Vui lòng thử lại.";
}
