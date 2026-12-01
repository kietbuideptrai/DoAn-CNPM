import { HttpError } from "../middleware/errors";

export const DEFAULT_POI_RADIUS_METERS = 1_000;
const MAX_POI_RADIUS_METERS = 100_000;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PoiInput {
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
}

export interface NearbySearch {
  latitude: number;
  longitude: number;
  radius_meters: number;
  exclude_id?: string;
}

function readRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new HttpError(400, "Dữ liệu gửi lên không hợp lệ");
  }
  return value as Record<string, unknown>;
}

function readString(value: unknown, label: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new HttpError(400, `Vui lòng nhập ${label}`);
  }
  if (value.trim().length > 200) {
    throw new HttpError(400, `${label} quá dài`);
  }
  return value.trim();
}

function readNumber(value: unknown, label: string, minimum: number, maximum: number, fallback?: number): number {
  if (value === undefined && fallback !== undefined) {
    return fallback;
  }
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim().length > 0
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(parsed) || parsed < minimum || parsed > maximum) {
    throw new HttpError(400, `${label} không hợp lệ`);
  }
  return parsed;
}

function readCoordinate(value: unknown, label: string, maximum: number): number {
  const coordinate = readNumber(value, label, -maximum, maximum);
  return Math.round(coordinate * 1e6) / 1e6;
}

function readRadius(value: unknown): number {
  const radius = readNumber(
    value,
    "Bán kính",
    0,
    MAX_POI_RADIUS_METERS,
    DEFAULT_POI_RADIUS_METERS,
  );
  if (radius <= 0) {
    throw new HttpError(400, "Bán kính phải lớn hơn 0");
  }
  return Math.round(radius * 100) / 100;
}

export function parsePoiInput(body: unknown): PoiInput {
  const record = readRecord(body);
  return {
    name: readString(record.name, "tên POI"),
    latitude: readCoordinate(record.latitude, "Vĩ độ", 90),
    longitude: readCoordinate(record.longitude, "Kinh độ", 180),
    radius_meters: readRadius(record.radius_meters),
  };
}

export function parseNearbySearch(query: unknown): NearbySearch {
  const record = readRecord(query);
  return {
    latitude: readCoordinate(record.lat, "Vĩ độ", 90),
    longitude: readCoordinate(record.lng, "Kinh độ", 180),
    radius_meters: readRadius(record.radius_meters),
  };
}

export function parsePoiId(value: unknown): string {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw new HttpError(404, "Không tìm thấy POI");
  }
  return value;
}
