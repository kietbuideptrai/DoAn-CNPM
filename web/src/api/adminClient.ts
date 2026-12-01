import { API_BASE_URL, ApiRequestError } from "./client";

export const ADMIN_UNAUTHORIZED_EVENT = "admin:unauthorized";
export const ADMIN_PASSWORD_CHANGE_REQUIRED_EVENT = "admin:password-change-required";
export const ADMIN_ARTIFACTS_PATH = "/api/admin/artifacts";
export const ADMIN_LANGUAGES = ["vi", "en", "zh", "ja", "ko"] as const;
export const ANALYTICS_DAYS = [7, 30] as const;
export type AnalyticsDays = (typeof ANALYTICS_DAYS)[number];
export const ADMIN_ANALYTICS_SUMMARY_PATH = "/api/admin/analytics/summary";

type Lang = (typeof ADMIN_LANGUAGES)[number];
type Obj = Record<string, unknown>;

interface AdminLoginResponse {
  token: string;
  passwordChangeRequired: boolean;
}
export interface AdminArtifactTranslation {
  language_code: Lang;
  title: string;
  summary: string;
  content: string;
}
export interface MuseumZone {
  id: string;
  name: string;
  short_name: string;
  description: string;
  kind: string;
  x: number; y: number; width: number; height: number;
  color: string;
  sort_order: number;
}
export interface AdminArtifactMapPosition {
  zone_id: string | null;
  map_x: number | null;
  map_y: number | null;
}
export interface AdminArtifact extends AdminArtifactMapPosition {
  id: string; name: string; slug: string; category: string; image_url: string;
  is_published?: boolean;
  translations: AdminArtifactTranslation[];
}
export interface AdminArtifactListItem extends AdminArtifactMapPosition {
  id: string; name: string; slug: string; category: string; is_published: boolean;
}
export interface AdminArtifactInput extends AdminArtifactMapPosition {
  name: string; slug: string; category: string; image_url: string;
}
export interface AnalyticsDailyPoint {
  date: string; pageviews: number; unique_visitors: number;
}
export interface AnalyticsTopArtifact { slug: string; title: string; views: number }
export interface AdminAnalyticsSummary {
  range: { days: number; from: string; to: string };
  totals: {
    pageviews: number; unique_visitors: number;
    today_pageviews: number; today_unique_visitors: number;
    peak_day: { date: string; pageviews: number } | null;
  };
  daily: AnalyticsDailyPoint[];
  top_artifacts: AnalyticsTopArtifact[];
}

function isObj(value: unknown): value is Obj {
  return typeof value === "object" && value !== null;
}
function fail(message: string, status: number | null = null): never {
  throw new ApiRequestError(message, status);
}
const hasStrings = (item: Obj, keys: string[]): boolean =>
  keys.every((key) => typeof item[key] === "string");
const str = (item: Obj, key: string, fallback = ""): string =>
  typeof item[key] === "string" ? (item[key] as string) : fallback;
const num = (item: Obj, key: string, fallback = 0): number =>
  typeof item[key] === "number" ? (item[key] as number) : fallback;
const mapPosition = (item: Obj): AdminArtifactMapPosition => {
  const x = typeof item.map_x === "number" ? item.map_x : Number(item.map_x);
  const y = typeof item.map_y === "number" ? item.map_y : Number(item.map_y);
  return {
    zone_id: typeof item.zone_id === "string" ? item.zone_id : null,
    map_x: Number.isFinite(x) ? x : null,
    map_y: Number.isFinite(y) ? y : null,
  };
};

export function getAdminAnalyticsSummary(
  days: AnalyticsDays,
  token: string,
): Promise<AdminAnalyticsSummary> {
  const params = new URLSearchParams({ days: String(days) });
  return requestAdmin<unknown>(
    `${ADMIN_ANALYTICS_SUMMARY_PATH}?${params.toString()}`,
    token,
  ).then(parseAnalyticsSummary);
}

function parseAnalyticsSummary(response: unknown): AdminAnalyticsSummary {
  const incomplete = "Dữ liệu thống kê từ máy chủ không đầy đủ.";
  const invalid = "Dữ liệu thống kê từ máy chủ không hợp lệ.";
  if (!isObj(response)) fail(invalid);
  if (
    !isObj(response.range) || !isObj(response.totals) ||
    !Array.isArray(response.daily) || !Array.isArray(response.top_artifacts)
  ) fail(incomplete);
  const range = response.range as Obj;
  const totals = response.totals as Obj;
  if (
    typeof range.days !== "number" || typeof range.from !== "string" ||
    typeof range.to !== "string" || typeof totals.pageviews !== "number" ||
    typeof totals.unique_visitors !== "number" ||
    typeof totals.today_pageviews !== "number"
  ) fail(incomplete);

  let peakDay: AdminAnalyticsSummary["totals"]["peak_day"] = null;
  if (totals.peak_day !== null && totals.peak_day !== undefined) {
    if (!isObj(totals.peak_day)) fail(invalid);
    const peak = totals.peak_day as Obj;
    if (!hasStrings(peak, ["date"]) || typeof peak.pageviews !== "number") fail(incomplete);
    peakDay = { date: peak.date as string, pageviews: peak.pageviews as number };
  }

  const daily = (response.daily as unknown[]).map((value) => {
    if (!isObj(value)) fail(invalid);
    if (!hasStrings(value, ["date"]) ||
      typeof value.pageviews !== "number" ||
      typeof value.unique_visitors !== "number") fail(incomplete);
    return {
      date: value.date as string,
      pageviews: value.pageviews as number,
      unique_visitors: value.unique_visitors as number,
    };
  });
  const topArtifacts = (response.top_artifacts as unknown[]).map((value) => {
    if (!isObj(value)) fail(invalid);
    if (!hasStrings(value, ["slug", "title"]) || typeof value.views !== "number") fail(incomplete);
    return {
      slug: value.slug as string,
      title: value.title as string,
      views: value.views as number,
    };
  });

  return {
    range: { days: range.days as number, from: range.from as string, to: range.to as string },
    totals: {
      pageviews: totals.pageviews as number,
      unique_visitors: totals.unique_visitors as number,
      today_pageviews: totals.today_pageviews as number,
      today_unique_visitors: num(totals, "today_unique_visitors"),
      peak_day: peakDay,
    },
    daily,
    top_artifacts: topArtifacts,
  };
}

export async function getMuseumZones(): Promise<MuseumZone[]> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/museum/zones`);
  } catch {
    fail("Không thể kết nối máy chủ. Hãy kiểm tra mạng.");
  }
  if (!response.ok) fail(await readErrorMessage(response), response.status);

  const payload: unknown = await response.json();
  const zones = isObj(payload) && "zones" in payload ? payload.zones : payload;
  if (!Array.isArray(zones)) fail("Danh sách khu vực không hợp lệ.", response.status);

  const readNumber = (value: unknown): number => {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      fail("Dữ liệu khu vực không hợp lệ.");
    }
    return value;
  };
  return zones.map((value) => {
    if (!isObj(value)) fail("Dữ liệu khu vực không hợp lệ.");
    if (!hasStrings(value, ["id", "name", "short_name", "kind", "color"])) {
      fail("Dữ liệu khu vực không đầy đủ.");
    }
    return {
      id: str(value, "id"), name: str(value, "name"),
      short_name: str(value, "short_name"),
      description: str(value, "description"), kind: str(value, "kind"),
      x: readNumber(value.x), y: readNumber(value.y),
      width: readNumber(value.width), height: readNumber(value.height),
      color: str(value, "color"), sort_order: readNumber(value.sort_order),
    } satisfies MuseumZone;
  });
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<AdminLoginResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    fail("Không thể kết nối máy chủ. Hãy kiểm tra mạng.");
  }
  if (!response.ok) fail(await readErrorMessage(response), response.status);

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    fail("Phản hồi đăng nhập không hợp lệ.", response.status);
  }
  if (!isObj(body) || typeof body.token !== "string" ||
      body.token.trim().length === 0 ||
      typeof body.passwordChangeRequired !== "boolean") {
    fail("Phản hồi đăng nhập không hợp lệ.", response.status);
  }
  return {
    token: body.token as string,
    passwordChangeRequired: body.passwordChangeRequired,
  };
}

export function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
  token: string,
): Promise<void> {
  return send("/api/admin/auth/change-password", token, "POST", {
    currentPassword,
    newPassword,
  });
}

export async function requestAdmin<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    fail("Không thể kết nối máy chủ. Hãy kiểm tra mạng.");
  }
  if (response.status === 401) {
    window.dispatchEvent(new Event(ADMIN_UNAUTHORIZED_EVENT));
  }
  if (response.status === 403) {
    try {
      const body: unknown = await response.clone().json();
      if (isObj(body) && body.code === "PASSWORD_CHANGE_REQUIRED") {
        window.dispatchEvent(new Event(ADMIN_PASSWORD_CHANGE_REQUIRED_EVENT));
      }
    } catch {
      // The regular error path below reports an unreadable API response.
    }
  }
  if (!response.ok) fail(await readErrorMessage(response), response.status);
  if (response.status === 204) return undefined as T;
  try {
    return (await response.json()) as T;
  } catch {
    fail("Phản hồi từ máy chủ không hợp lệ.", response.status);
  }
}

function send<T>(
  path: string,
  token: string,
  method: string,
  body?: unknown,
): Promise<T> {
  return requestAdmin<T>(path, token, {
    method,
    ...(body !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
}
const artifactPath = (id: string): string =>
  `${ADMIN_ARTIFACTS_PATH}/${encodeURIComponent(id)}`;

export function getAdminArtifact(
  id: string,
  token: string,
): Promise<AdminArtifact> {
  return requestAdmin<AdminArtifact>(artifactPath(id), token);
}

export async function getAdminArtifacts(
  token: string,
): Promise<AdminArtifactListItem[]> {
  const response: unknown = await requestAdmin<unknown>(ADMIN_ARTIFACTS_PATH, token);
  const artifacts = isObj(response) && "artifacts" in response
    ? response.artifacts : response;
  if (!Array.isArray(artifacts)) fail("Danh sách hiện vật từ máy chủ không hợp lệ.");

  return artifacts.map((value) => {
    if (!isObj(value)) fail("Dữ liệu hiện vật từ máy chủ không hợp lệ.");
    if (!hasStrings(value, ["id", "name", "slug", "category"]) ||
        typeof value.is_published !== "boolean") {
      fail("Dữ liệu hiện vật từ máy chủ không đầy đủ.");
    }
    return {
      id: str(value, "id"), name: str(value, "name"), slug: str(value, "slug"),
      category: str(value, "category"),
      is_published: value.is_published as boolean,
      ...mapPosition(value),
    };
  });
}

export function updateAdminArtifactPublished(
  id: string,
  isPublished: boolean,
  token: string,
): Promise<void> {
  return send(artifactPath(id), token, "PATCH", { is_published: isPublished });
}

export function createAdminArtifact(
  artifact: AdminArtifactInput,
  token: string,
): Promise<{ id: string }> {
  return send(ADMIN_ARTIFACTS_PATH, token, "POST", artifact);
}

export function updateAdminArtifact(
  id: string,
  artifact: AdminArtifactInput,
  token: string,
): Promise<void> {
  return send(artifactPath(id), token, "PATCH", artifact);
}

export function deleteAdminArtifact(
  id: string,
  token: string,
): Promise<void> {
  return requestAdmin<void>(artifactPath(id), token, { method: "DELETE" });
}

export function saveAdminArtifactTranslation(
  id: string,
  translation: AdminArtifactTranslation,
  token: string,
): Promise<void> {
  return send(
    `${artifactPath(id)}/translations/${translation.language_code}`,
    token,
    "PUT",
    translation,
  );
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (isObj(body) && typeof body.message === "string") return body.message;
  } catch {
    return getDefaultErrorMessage(response.status);
  }
  return getDefaultErrorMessage(response.status);
}

function getDefaultErrorMessage(status: number): string {
  if (status === 401) return "Email hoặc mật khẩu không chính xác.";
  if (status >= 500) return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
  return "Không thể xử lý yêu cầu. Vui lòng thử lại.";
}
