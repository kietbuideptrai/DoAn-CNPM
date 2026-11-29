import type {
  ApiError,
  ArtifactDetail,
  ArtifactListItem,
  Language,
  MuseumEntrance,
  MuseumFacility,
  MuseumFloor,
  MuseumMapArtifact,
  MuseumMapData,
  MuseumZone,
  MuseumZoneKind,
  UnplacedMapArtifact,
} from "../../../shared/types";
import {
  getDemoArtifact,
  getDemoArtifacts,
} from "../../../shared/demoArtifacts";
import { getDemoMuseumMap } from "../../../shared/demoMuseumMap";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number | null,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export function getArtifacts(
  language: Language,
  query: string,
  signal: AbortSignal,
): Promise<ArtifactListItem[]> {
  if (isDemoMode()) {
    if (signal.aborted) {
      return Promise.reject(new Error("Request aborted."));
    }

    return Promise.resolve(getDemoArtifacts(language, query));
  }

  const searchParams = new URLSearchParams({ lang: language });
  if (query.trim()) {
    searchParams.set("q", query.trim());
  }

  return request<ArtifactListItem[]>(
    `/api/artifacts?${searchParams.toString()}`,
    signal,
  );
}

export function getArtifact(
  slug: string,
  language: Language,
  signal: AbortSignal,
): Promise<ArtifactDetail> {
  if (isDemoMode()) {
    if (signal.aborted) {
      return Promise.reject(new Error("Request aborted."));
    }

    const artifact = getDemoArtifact(slug, language);
    if (!artifact) {
      return Promise.reject(new ApiRequestError("Không tìm thấy hiện vật", 404));
    }

    return Promise.resolve(artifact);
  }

  const searchParams = new URLSearchParams({ lang: language });
  return request<ArtifactDetail>(
    `/api/artifacts/${encodeURIComponent(slug)}?${searchParams.toString()}`,
    signal,
  );
}

export function getMuseumMap(
  language: Language,
  signal: AbortSignal,
): Promise<MuseumMapData> {
  if (isDemoMode()) {
    if (signal.aborted) {
      return Promise.reject(new Error("Request aborted."));
    }

    return Promise.resolve(getDemoMuseumMap(language));
  }

  const searchParams = new URLSearchParams({ lang: language });
  return request<unknown>(`/api/museum/map?${searchParams.toString()}`, signal).then(
    parseMuseumMap,
  );
}

function isDemoMode(): boolean {
  return process.env.EXPO_PUBLIC_DEMO_MODE === "true";
}

async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!configuredBaseUrl) {
    throw new ApiRequestError(
      "Chưa cấu hình địa chỉ API. Hãy đặt EXPO_PUBLIC_API_URL trong mobile/.env.local.",
      null,
    );
  }

  let response: Response;
  try {
    response = await fetch(
      `${configuredBaseUrl.replace(/\/+$/, "")}${path}`,
      { signal },
    );
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw new ApiRequestError(
      "Không thể kết nối máy chủ. Hãy kiểm tra mạng và địa chỉ API.",
      null,
    );
  }

  if (!response.ok) {
    const apiError = await readApiError(response);
    throw new ApiRequestError(apiError.message, response.status);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiRequestError("Phản hồi từ máy chủ không hợp lệ.", response.status);
  }
}

async function readApiError(response: Response): Promise<ApiError> {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
    ) {
      return { message: body.message };
    }
  } catch {
    return { message: getStatusMessage(response.status) };
  }

  return { message: getStatusMessage(response.status) };
}

const MUSEUM_ZONE_KINDS: MuseumZoneKind[] = [
  "gallery",
  "lobby",
  "walkway",
  "service",
];

const legacyFloor: MuseumFloor = {
  id: "all",
  name_vi: "Tất cả tầng",
  name_en: "All floors",
  flow_direction_vi: "",
  flow_direction_en: "",
  sort_order: 0,
};

function parseMuseumMap(response: unknown): MuseumMapData {
  if (
    typeof response !== "object" ||
    response === null ||
    !Array.isArray((response as Record<string, unknown>).zones) ||
    !Array.isArray((response as Record<string, unknown>).artifacts)
  ) {
    throw new ApiRequestError("Dữ liệu bản đồ từ máy chủ không đầy đủ.", null);
  }

  const body = response as Record<string, unknown>;
  const rawFloors = Array.isArray(body.floors) ? body.floors : [];
  const floors = rawFloors.length > 0 ? rawFloors.map(parseFloor) : [legacyFloor];
  const legacyFloorId =
    floors.length === 1 && floors[0].id === "all" ? "all" : "";
  const map: MuseumMapData = {
    floors,
    entrances: Array.isArray(body.entrances)
      ? body.entrances.map(parseEntrance)
      : [],
    facilities: Array.isArray(body.facilities)
      ? body.facilities.map(parseFacility)
      : [],
    zones: (body.zones as unknown[]).map((zone) => parseZone(zone, legacyFloorId)),
    artifacts: (body.artifacts as unknown[]).map(parseArtifact),
  };

  if (body.unplaced_artifacts !== undefined) {
    if (!Array.isArray(body.unplaced_artifacts)) {
      throw new ApiRequestError("Dữ liệu bản đồ từ máy chủ không hợp lệ.", null);
    }
    map.unplaced_artifacts = (body.unplaced_artifacts as unknown[]).map(
      parseUnplacedArtifact,
    );
  }

  return map;
}

function parseFloor(value: unknown): MuseumFloor {
  const floor = asRecord(value, "Dữ liệu tầng từ máy chủ không hợp lệ.");
  if (
    typeof floor.id !== "string" ||
    typeof floor.name_vi !== "string" ||
    typeof floor.name_en !== "string"
  ) {
    throw new ApiRequestError("Dữ liệu tầng từ máy chủ không đầy đủ.", null);
  }

  return {
    id: floor.id,
    name_vi: floor.name_vi,
    name_en: floor.name_en,
    flow_direction_vi:
      typeof floor.flow_direction_vi === "string"
        ? floor.flow_direction_vi
        : "",
    flow_direction_en:
      typeof floor.flow_direction_en === "string"
        ? floor.flow_direction_en
        : "",
    sort_order: typeof floor.sort_order === "number" ? floor.sort_order : 0,
  };
}

function parseEntrance(value: unknown): MuseumEntrance {
  const entrance = asRecord(value, "Dữ liệu cổng từ máy chủ không hợp lệ.");
  if (
    typeof entrance.id !== "string" ||
    typeof entrance.type_vi !== "string" ||
    typeof entrance.type_en !== "string" ||
    typeof entrance.street !== "string"
  ) {
    throw new ApiRequestError("Dữ liệu cổng từ máy chủ không đầy đủ.", null);
  }

  return {
    id: entrance.id,
    type_vi: entrance.type_vi,
    type_en: entrance.type_en,
    street: entrance.street,
    nearby_vi: asStringArray(entrance.nearby_vi),
    nearby_en: asStringArray(entrance.nearby_en),
    sort_order:
      typeof entrance.sort_order === "number" ? entrance.sort_order : 0,
  };
}

function parseFacility(value: unknown): MuseumFacility {
  const facility = asRecord(value, "Dữ liệu tiện ích từ máy chủ không hợp lệ.");
  if (
    typeof facility.id !== "string" ||
    typeof facility.floor_id !== "string" ||
    typeof facility.name_vi !== "string" ||
    typeof facility.name_en !== "string"
  ) {
    throw new ApiRequestError("Dữ liệu tiện ích từ máy chủ không đầy đủ.", null);
  }

  return {
    id: facility.id,
    floor_id: facility.floor_id,
    name_vi: facility.name_vi,
    name_en: facility.name_en,
    location_note_vi:
      typeof facility.location_note_vi === "string"
        ? facility.location_note_vi
        : "",
    location_note_en:
      typeof facility.location_note_en === "string"
        ? facility.location_note_en
        : "",
    sort_order:
      typeof facility.sort_order === "number" ? facility.sort_order : 0,
  };
}

function parseZone(value: unknown, defaultFloorId: string): MuseumZone {
  const zone = asRecord(value, "Dữ liệu khu vực từ máy chủ không hợp lệ.");
  if (
    typeof zone.id !== "string" ||
    typeof zone.name !== "string" ||
    typeof zone.short_name !== "string" ||
    typeof zone.kind !== "string" ||
    !MUSEUM_ZONE_KINDS.includes(zone.kind as MuseumZoneKind) ||
    typeof zone.x !== "number" ||
    typeof zone.y !== "number" ||
    typeof zone.width !== "number" ||
    typeof zone.height !== "number"
  ) {
    throw new ApiRequestError("Dữ liệu khu vực từ máy chủ không đầy đủ.", null);
  }

  const localizedTitle =
    typeof zone.title_vi === "string" && zone.title_vi.length > 0
      ? zone.title_vi
      : zone.name;

  return {
    id: zone.id,
    floor_id: typeof zone.floor_id === "string" ? zone.floor_id : defaultFloorId,
    zone_number: typeof zone.zone_number === "number" ? zone.zone_number : 0,
    name: zone.name,
    short_name: zone.short_name,
    description: typeof zone.description === "string" ? zone.description : "",
    title_vi: localizedTitle,
    title_en: typeof zone.title_en === "string" ? zone.title_en : "",
    location_note:
      typeof zone.location_note === "string" ? zone.location_note : "",
    kind: zone.kind as MuseumZoneKind,
    x: zone.x,
    y: zone.y,
    width: zone.width,
    height: zone.height,
    color: typeof zone.color === "string" ? zone.color : "#EAF2EC",
    sort_order: typeof zone.sort_order === "number" ? zone.sort_order : 0,
  };
}

function parseArtifact(value: unknown): MuseumMapArtifact {
  const artifact = parseUnplacedArtifact(value);
  const item = value as Record<string, unknown>;
  if (
    typeof item.zone_id !== "string" ||
    typeof item.x !== "number" ||
    typeof item.y !== "number"
  ) {
    throw new ApiRequestError(
      "Dữ liệu vị trí hiện vật từ máy chủ không đầy đủ.",
      null,
    );
  }

  return {
    ...artifact,
    zone_id: item.zone_id,
    x: item.x,
    y: item.y,
  };
}

function parseUnplacedArtifact(value: unknown): UnplacedMapArtifact {
  const artifact = asRecord(
    value,
    "Dữ liệu hiện vật từ máy chủ không hợp lệ.",
  );
  if (
    typeof artifact.slug !== "string" ||
    typeof artifact.title !== "string" ||
    typeof artifact.image_url !== "string"
  ) {
    throw new ApiRequestError("Dữ liệu hiện vật từ máy chủ không đầy đủ.", null);
  }

  return {
    slug: artifact.slug,
    title: artifact.title,
    summary: typeof artifact.summary === "string" ? artifact.summary : "",
    image_url: artifact.image_url,
  };
}

function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new ApiRequestError(message, null);
  }
  return value as Record<string, unknown>;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string" && value.length > 0) {
    return value.split("|");
  }
  return [];
}

function getStatusMessage(status: number): string {
  return status === 404
    ? "Không tìm thấy dữ liệu. Vui lòng thử lại."
    : "Không thể tải dữ liệu. Vui lòng thử lại.";
}
