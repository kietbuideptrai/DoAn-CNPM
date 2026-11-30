import { HttpError } from "../middleware/errors";

export const ADMIN_LANGUAGES = ["vi", "en", "zh", "ja", "ko"] as const;
export type AdminLanguage = (typeof ADMIN_LANGUAGES)[number];
export interface AdminArtifactFields {
  name: string; slug: string; category: string; image_url: string;
  zone_id: string | null; map_x: number | null; map_y: number | null;
}
export interface AdminArtifactPatch {
  name?: string; slug?: string; category?: string; image_url?: string; is_published?: boolean;
  zone_id?: string | null; map_x?: number | null; map_y?: number | null;
}
export interface AdminTranslationFields { title: string; summary: string; content: string; }

const SLUG_MESSAGE = "Slug chỉ được dùng chữ thường, số và dấu gạch ngang";
type FieldReader = (value: unknown) => unknown;

export function isAdminLanguage(value: string): value is AdminLanguage {
  return ADMIN_LANGUAGES.some((language) => language === value);
}
export function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function readRecord(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Dữ liệu gửi lên không hợp lệ");
  }
  return body as Record<string, unknown>;
}
function readString(value: unknown, label: string, maxLength: number, required: boolean): string | undefined {
  if (value === undefined || value === null) {
    if (required) throw new HttpError(400, `Vui lòng nhập ${label}`);
    return undefined;
  }
  if (typeof value !== "string") {
    if (required) throw new HttpError(400, `${label} không hợp lệ`);
    return undefined;
  }
  if (required && value.trim().length === 0) throw new HttpError(400, `${label} không hợp lệ`);
  if (value.trim().length > maxLength) throw new HttpError(400, `${label} quá dài`);
  return value.trim();
}
function readSlug(value: unknown): string {
  const slug = readString(value, "slug", 200, true) ?? "";
  if (!isValidSlug(slug)) throw new HttpError(400, SLUG_MESSAGE);
  return slug;
}
function readNullableZoneId(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  if (typeof value !== "string" || !isValidSlug(value) || value.length > 100) {
    throw new HttpError(400, "Khu vực bản đồ không hợp lệ");
  }
  return value;
}
function readNullableCoordinate(value: unknown, label: string, maximum: number): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const coordinate = typeof value === "number" ? value
    : typeof value === "string" && value.trim().length > 0 ? Number(value) : Number.NaN;
  if (!Number.isFinite(coordinate) || coordinate < 0 || coordinate > maximum) {
    throw new HttpError(400, `Tọa độ ${label} phải nằm trong khoảng 0–${maximum}`);
  }
  return Math.round(coordinate * 100) / 100;
}
function ensureCoordinatePair(mapX: number | null | undefined, mapY: number | null | undefined): void {
  const missingX = mapX === null || mapX === undefined;
  const missingY = mapY === null || mapY === undefined;
  if (missingX !== missingY) throw new HttpError(400, "Cần nhập cả tọa độ x và y");
}

const PATCH_READERS: Record<keyof AdminArtifactPatch, FieldReader> = {
  name: (value) => readString(value, "tên hiện vật", 200, true),
  slug: readSlug,
  category: (value) => readString(value, "danh mục", 200, false),
  image_url: (value) => readString(value, "đường dẫn ảnh", 2048, false),
  is_published: (value) => {
    if (typeof value !== "boolean") throw new HttpError(400, "Trạng thái xuất bản không hợp lệ");
    return value;
  },
  zone_id: readNullableZoneId,
  map_x: (value) => readNullableCoordinate(value, "x", 1000),
  map_y: (value) => readNullableCoordinate(value, "y", 600),
};

export function parseAdminArtifactInput(body: unknown): AdminArtifactFields {
  const record = readRecord(body);
  const slug = readSlug(record.slug);
  const mapX = readNullableCoordinate(record.map_x, "x", 1000);
  const mapY = readNullableCoordinate(record.map_y, "y", 600);
  ensureCoordinatePair(mapX, mapY);
  return {
    name: readString(record.name, "tên hiện vật", 200, true) ?? "",
    slug,
    category: readString(record.category, "danh mục", 200, false) ?? "",
    image_url: readString(record.image_url, "đường dẫn ảnh", 2048, false) ?? "",
    zone_id: readNullableZoneId(record.zone_id) ?? null,
    map_x: mapX ?? null,
    map_y: mapY ?? null,
  };
}
export function parseAdminArtifactPatch(body: unknown): AdminArtifactPatch {
  const record = readRecord(body);
  const patch: Record<string, unknown> = {};
  for (const key of Object.keys(PATCH_READERS) as Array<keyof AdminArtifactPatch>) {
    if (key in record) patch[key] = PATCH_READERS[key](record[key]);
  }
  if ("map_x" in record || "map_y" in record) {
    ensureCoordinatePair(patch.map_x as number | null | undefined, patch.map_y as number | null | undefined);
  }
  if (Object.keys(patch).length === 0) throw new HttpError(400, "Không có trường nào để cập nhật");
  return patch as AdminArtifactPatch;
}
export function parseAdminTranslationInput(
  language: string, body: unknown,
): { language: AdminLanguage; fields: AdminTranslationFields } {
  if (!isAdminLanguage(language)) throw new HttpError(400, "Ngôn ngữ không hợp lệ");
  const record = readRecord(body);
  return {
    language,
    fields: {
      title: readString(record.title, "tiêu đề", 300, true) ?? "",
      summary: readString(record.summary, "mô tả ngắn", 2000, false) ?? "",
      content: readString(record.content, "nội dung", 50_000, false) ?? "",
    },
  };
}
