import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router";
import type { ChangeEvent, FormEvent, MouseEvent, ReactNode } from "react";
import {
  ADMIN_LANGUAGES, createAdminArtifact, deleteAdminArtifact,
  getAdminArtifact, getMuseumZones, saveAdminArtifactTranslation,
  updateAdminArtifact,
} from "../api/adminClient";
import type {
  AdminArtifactInput, AdminArtifactTranslation, MuseumZone,
} from "../api/adminClient";
import { useAuth } from "../context/AuthContext";
import { getLanguageLabel } from "../utils/language";
import { resolvePublicBaseUrl } from "../utils/publicUrl";

type TranslationLanguage = (typeof ADMIN_LANGUAGES)[number];
type TranslationFields = { title: string; summary: string; content: string };
type ArtifactFields = AdminArtifactInput;
type Obj = Record<string, unknown>;

const EMPTY_TRANSLATION: TranslationFields = { title: "", summary: "", content: "" };
const EMPTY_TRANSLATIONS: Record<TranslationLanguage, TranslationFields> = {
  vi: { ...EMPTY_TRANSLATION }, en: { ...EMPTY_TRANSLATION },
  zh: { ...EMPTY_TRANSLATION }, ja: { ...EMPTY_TRANSLATION },
  ko: { ...EMPTY_TRANSLATION },
};
const EMPTY_ARTIFACT: ArtifactFields = {
  name: "", slug: "", category: "", image_url: "",
  zone_id: null, map_x: null, map_y: null,
};
const MAP_WIDTH = 1000;
const MAP_HEIGHT = 600;
const TRANSLATION_FIELDS = [
  { key: "title", label: "Tiêu đề (title)", rows: 0 },
  { key: "summary", label: "Mô tả ngắn (summary)", rows: 3 },
  { key: "content", label: "Nội dung thuyết minh (content)", rows: 9 },
] as const;

function readMapCoordinate(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function isValidMapPosition(
  zoneId: string | null,
  x: number | null,
  y: number | null,
): boolean {
  if (zoneId === null || x === null || y === null) {
    return zoneId === null && x === null && y === null;
  }
  return x >= 0 && x <= MAP_WIDTH && y >= 0 && y <= MAP_HEIGHT;
}
function isTranslationLanguage(value: string): value is TranslationLanguage {
  return ADMIN_LANGUAGES.some((language) => language === value);
}
function parseAdminArtifact(value: unknown): {
  artifact: ArtifactFields;
  translations: Record<TranslationLanguage, TranslationFields>;
  isPublished: boolean | null;
} {
  if (typeof value !== "object" || value === null) {
    throw new Error("Dữ liệu hiện vật từ máy chủ không hợp lệ.");
  }
  const record = value as Obj;
  if (!["name", "slug", "category", "image_url"].every(
    (key) => typeof record[key] === "string",
  )) {
    throw new Error("Dữ liệu hiện vật từ máy chủ không đầy đủ.");
  }
  if (record.is_published !== undefined && typeof record.is_published !== "boolean") {
    throw new Error("Trạng thái hiện vật từ máy chủ không hợp lệ.");
  }

  const translations = { ...EMPTY_TRANSLATIONS };
  if (record.translations !== undefined) {
    if (!Array.isArray(record.translations)) {
      throw new Error("Danh sách bản dịch từ máy chủ không hợp lệ.");
    }
    for (const translation of record.translations) {
      if (typeof translation !== "object" || translation === null) {
        throw new Error("Dữ liệu bản dịch từ máy chủ không hợp lệ.");
      }
      const item = translation as Obj;
      if (
        typeof item.language_code !== "string" ||
        !isTranslationLanguage(item.language_code) ||
        !["title", "summary", "content"].every(
          (key) => typeof item[key] === "string",
        )
      ) {
        throw new Error("Dữ liệu bản dịch từ máy chủ không đầy đủ.");
      }
      translations[item.language_code] = {
        title: item.title as string,
        summary: item.summary as string,
        content: item.content as string,
      };
    }
  }

  return {
    artifact: {
      name: record.name as string, slug: record.slug as string,
      category: record.category as string, image_url: record.image_url as string,
      zone_id: typeof record.zone_id === "string" ? record.zone_id : null,
      map_x: readMapCoordinate(record.map_x),
      map_y: readMapCoordinate(record.map_y),
    },
    translations,
    isPublished: typeof record.is_published === "boolean" ? record.is_published : null,
  };
}
function slugFromName(name: string): string {
  return name.trim().toLowerCase().replace(/đ/g, "d").normalize("NFD")
    .replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
function sanitizeSlug(slug: string): string {
  return slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-");
}
function hasTranslationContent(translation: TranslationFields): boolean {
  return Object.values(translation).some((value) => value.trim().length > 0);
}
function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

interface AdminArtifactFormPageProps { mode: "create" | "edit" }

export function AdminArtifactFormPage({ mode }: AdminArtifactFormPageProps) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [artifact, setArtifact] = useState<ArtifactFields>(EMPTY_ARTIFACT);
  const [isPublished, setIsPublished] = useState<boolean | null>(null);
  const [translations, setTranslations] =
    useState<Record<TranslationLanguage, TranslationFields>>(EMPTY_TRANSLATIONS);
  const [activeLanguage, setActiveLanguage] = useState<TranslationLanguage>("vi");
  const [isLoading, setIsLoading] = useState(mode === "edit");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(() => {
    const state = location.state as { successMessage?: unknown } | null;
    return typeof state?.successMessage === "string" ? state.successMessage : null;
  });
  const [zones, setZones] = useState<MuseumZone[]>([]);
  const [zonesError, setZonesError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [savedSlug, setSavedSlug] = useState("");
  const [hasManualSlug, setHasManualSlug] = useState(false);
  const [hasImageLoadError, setHasImageLoadError] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isQrLoading, setIsQrLoading] = useState(false);
  const [qrErrorMessage, setQrErrorMessage] = useState<string | null>(null);
  const [linkMessage, setLinkMessage] = useState<string | null>(null);
  const currentArtifactId = useRef(id);
  const dirtyRef = useRef(isDirty);
  const loadRequestId = useRef(0);
  const publicBase = resolvePublicBaseUrl(
    import.meta.env.VITE_PUBLIC_URL, window.location.origin,
  );
  const publicBaseUrl = publicBase.origin;
  const publicArtifactUrl = artifact.slug.trim()
    ? `${publicBaseUrl}/artifacts/${encodeURIComponent(artifact.slug.trim())}` : "";

  useEffect(() => { currentArtifactId.current = id; }, [id]);
  useEffect(() => { dirtyRef.current = isDirty; }, [isDirty]);

  const loadArtifact = useCallback(async () => {
    if (mode !== "edit" || !id || !token) return;
    const requestId = ++loadRequestId.current;
    setIsLoading(true);
    setHasLoadError(false);
    setError(null);
    try {
      const response: unknown = await getAdminArtifact(id, token);
      if (typeof response !== "object" || response === null ||
          !("id" in response) || response.id !== id) {
        throw new Error("Máy chủ trả về hiện vật không khớp với mã yêu cầu.");
      }
      const parsed = parseAdminArtifact(response);
      // Bỏ qua phản hồi cũ (StrictMode tải 2 lần) hoặc khi người dùng đã sửa
      // form, tránh ghi đè nội dung đang nhập.
      if (requestId !== loadRequestId.current || dirtyRef.current) return;
      setArtifact(parsed.artifact);
      setSavedSlug(parsed.artifact.slug);
      setIsPublished(parsed.isPublished);
      setTranslations(parsed.translations);
      setHasManualSlug(true);
      setHasImageLoadError(false);
      setIsDirty(false);
    } catch (loadError) {
      if (requestId !== loadRequestId.current) return;
      setHasLoadError(true);
      setError(errorMessage(loadError, "Không thể tải hiện vật. Vui lòng thử lại."));
    } finally {
      if (requestId === loadRequestId.current) setIsLoading(false);
    }
  }, [id, mode, token]);

  useEffect(() => {
    if (mode === "edit") void loadArtifact();
  }, [loadArtifact, mode]);

  useEffect(() => {
    let isCancelled = false;
    getMuseumZones()
      .then((loadedZones) => {
        if (!isCancelled) {
          setZones(loadedZones);
          setZonesError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (!isCancelled) {
          setZonesError(errorMessage(loadError, "Không thể tải danh sách khu vực."));
        }
      });
    return () => { isCancelled = true; };
  }, []);

  useEffect(() => {
    let isCancelled = false;
    setQrDataUrl(null);
    setQrErrorMessage(null);
    if (mode !== "edit" || !publicArtifactUrl) {
      setIsQrLoading(false);
      return () => { isCancelled = true; };
    }
    setIsQrLoading(true);
    QRCode.toDataURL(publicArtifactUrl, {
      errorCorrectionLevel: "H", margin: 2, width: 256,
    })
      .then((dataUrl) => { if (!isCancelled) setQrDataUrl(dataUrl); })
      .catch(() => {
        if (!isCancelled) setQrErrorMessage("Không thể tạo mã QR. Vui lòng thử lại.");
      })
      .finally(() => { if (!isCancelled) setIsQrLoading(false); });
    return () => { isCancelled = true; };
  }, [mode, publicArtifactUrl]);

  useEffect(() => {
    const leaveMessage = "Bạn có thay đổi chưa lưu. Rời trang và bỏ thay đổi?";
    function handleBeforeUnload(event: BeforeUnloadEvent): void {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    function handleInternalLinkClick(event: globalThis.MouseEvent): void {
      if (!dirtyRef.current || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".admin-logout-button")) {
        if (!window.confirm("Bạn có thay đổi chưa lưu. Đăng xuất và bỏ thay đổi?")) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }
      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.hasAttribute("download") ||
          link.origin !== window.location.origin ||
          link.href === window.location.href) return;
      if (!window.confirm(leaveMessage)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
    function handlePopState(): void {
      if (dirtyRef.current && !window.confirm(leaveMessage)) {
        window.history.forward();
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("click", handleInternalLinkClick, true);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("click", handleInternalLinkClick, true);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  if (mode === "edit" && !id) return <Navigate to="/admin" replace />;

  function markChanged(): void {
    setIsDirty(true);
    setError(null);
    setSuccessMessage(null);
  }
  function updateArtifactField(field: keyof ArtifactFields, value: string): void {
    setArtifact((current) => ({ ...current, [field]: value }));
    markChanged();
    if (field === "slug") setLinkMessage(null);
  }
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    const name = event.currentTarget.value;
    setArtifact((current) => ({
      ...current, name,
      slug: hasManualSlug ? current.slug : slugFromName(name),
    }));
    markChanged();
    setLinkMessage(null);
  }
  function updateTranslationField(field: keyof TranslationFields, value: string): void {
    setTranslations((current) => ({
      ...current,
      [activeLanguage]: { ...current[activeLanguage], [field]: value },
    }));
    markChanged();
  }
  function markMapChanged(): void { markChanged(); }
  function placePinFromMap(event: MouseEvent<SVGSVGElement>): void {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;
    const x = ((event.clientX - bounds.left) / bounds.width) * MAP_WIDTH;
    const y = ((event.clientY - bounds.top) / bounds.height) * MAP_HEIGHT;
    const round = (value: number, max: number) => Math.round(Math.min(max, Math.max(0, value)) * 10) / 10;
    setArtifact((current) => ({ ...current, map_x: round(x, MAP_WIDTH), map_y: round(y, MAP_HEIGHT) }));
    markMapChanged();
  }
  function centerPinInZone(): void {
    const zone = zones.find((item) => item.id === artifact.zone_id);
    if (!zone) return;
    setArtifact((current) => ({ ...current, ...zoneCenter(zone) }));
    markMapChanged();
  }
  function zoneCenter(zone: MuseumZone): { map_x: number; map_y: number } {
    return {
      map_x: Math.round((zone.x + zone.width / 2) * 10) / 10,
      map_y: Math.round((zone.y + zone.height / 2) * 10) / 10,
    };
  }
  function updateMapCoordinate(field: "map_x" | "map_y", value: string): void {
    const parsed = value.trim().length === 0 ? null : Number(value);
    setArtifact((current) => ({
      ...current,
      [field]: parsed !== null && Number.isFinite(parsed) ? parsed : null,
    }));
    markMapChanged();
  }
  async function copyPublicArtifactUrl(): Promise<void> {
    if (!publicArtifactUrl) return;
    try {
      await navigator.clipboard.writeText(publicArtifactUrl);
      setLinkMessage("Đã sao chép đường dẫn công khai.");
    } catch {
      setLinkMessage("Không thể sao chép đường dẫn. Hãy chọn và sao chép URL hiển thị.");
    }
  }
  function openPublicArtifact(): void {
    if (publicArtifactUrl) {
      window.open(publicArtifactUrl, "_blank", "noopener,noreferrer");
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const name = artifact.name.trim();
    const slug = sanitizeSlug(artifact.slug);
    if (!name) {
      setError("Vui lòng nhập tên hiện vật.");
      return;
    }
    if (!slug) {
      setError("Vui lòng nhập slug gồm chữ thường, số và dấu gạch ngang.");
      return;
    }
    if (!token) {
      setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }
    // Khi chọn khu nhưng chưa đặt ghim, tự đặt ghim vào giữa khu thay vì báo lỗi.
    let position = {
      zone_id: artifact.zone_id, map_x: artifact.map_x, map_y: artifact.map_y,
    };
    if (position.zone_id &&
        (position.map_x === null || position.map_y === null)) {
      const zone = zones.find((item) => item.id === position.zone_id);
      if (zone) {
        position = { ...position, ...zoneCenter(zone) };
        setArtifact((current) => ({ ...current, ...position }));
      }
    }
    if (!isValidMapPosition(position.zone_id, position.map_x, position.map_y)) {
      setError("Hãy chọn khu và đặt ghim với tọa độ x trong 0–1000, y trong 0–600.");
      return;
    }

    setIsSaving(true);
    try {
      const artifactInput: AdminArtifactInput = {
        name, slug, category: artifact.category.trim(),
        image_url: artifact.image_url.trim(), zone_id: position.zone_id,
        map_x: position.map_x, map_y: position.map_y,
      };
      let savedArtifactId = currentArtifactId.current;
      if (savedArtifactId) {
        await updateAdminArtifact(savedArtifactId, artifactInput, token);
      } else {
        const createdArtifact: unknown = await createAdminArtifact(artifactInput, token);
        if (typeof createdArtifact !== "object" || createdArtifact === null ||
            !("id" in createdArtifact) || typeof createdArtifact.id !== "string" ||
            createdArtifact.id.trim().length === 0) {
          throw new Error("Máy chủ chưa trả về id hiện vật hợp lệ.");
        }
        savedArtifactId = createdArtifact.id;
        currentArtifactId.current = savedArtifactId;
      }

      for (const language of ADMIN_LANGUAGES.filter((lang) =>
        hasTranslationContent(translations[lang]))) {
        const translation: AdminArtifactTranslation = {
          language_code: language,
          title: translations[language].title.trim(),
          summary: translations[language].summary.trim(),
          content: translations[language].content.trim(),
        };
        await saveAdminArtifactTranslation(savedArtifactId, translation, token);
      }

      setArtifact((current) => ({ ...current, slug }));
      setSavedSlug(slug);
      setIsDirty(false);
      dirtyRef.current = false;
      setSuccessMessage("Đã lưu hiện vật và các bản dịch có nội dung.");
      if (mode === "create") {
        navigate(`/admin/artifacts/${encodeURIComponent(savedArtifactId)}/edit`, {
          replace: true,
          state: { successMessage: "Đã tạo hiện vật và lưu các bản dịch có nội dung." },
        });
      }
    } catch (saveError) {
      setError(errorMessage(saveError, "Không thể lưu hiện vật. Vui lòng thử lại."));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(): Promise<void> {
    if (mode !== "edit" || !id || !token || isDeleting) return;
    const name = artifact.name.trim() || "này";
    if (!window.confirm(
      `Bạn có chắc muốn xóa vĩnh viễn hiện vật “${name}” không? Hành động này không thể hoàn tác.`,
    )) return;

    setDeleteError(null);
    setIsDeleting(true);
    try {
      await deleteAdminArtifact(id, token);
      dirtyRef.current = false;
      setIsDirty(false);
      navigate("/admin", {
        replace: true, state: { successMessage: `Đã xóa hiện vật “${name}”.` },
      });
    } catch (deleteError) {
      setDeleteError(errorMessage(deleteError, "Không thể xóa hiện vật. Vui lòng thử lại."));
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <AdminArtifactFormState title="Đang tải hiện vật..." role="status" />;
  }
  if (hasLoadError) {
    return (
      <AdminArtifactFormState
        title="Không thể tải hiện vật"
        message={error ?? undefined}
        action={
          <button className="button button-primary"
            onClick={() => void loadArtifact()} type="button">Thử lại</button>
        }
      />
    );
  }

  return (
    <section className="page-section content-width admin-form-page">
      <Link className="admin-back-link" to="/admin">← Về danh sách quản trị</Link>
      <p className="eyebrow">KHU VỰC QUẢN TRỊ</p>
      <h1>{mode === "create" ? "Thêm hiện vật" : "Chỉnh sửa hiện vật"}</h1>

      <form className="admin-artifact-form" onSubmit={handleSave}>
        <section className="admin-form-section" aria-labelledby="artifact-fields">
          <h2 id="artifact-fields">Thông tin hiện vật</h2>
          <div className="admin-form-grid">
            <label className="admin-field admin-field-full" htmlFor="artifact-name">
              Tên hiện vật <span aria-hidden="true">*</span>
              <input autoComplete="off" id="artifact-name" maxLength={200}
                onChange={handleNameChange} required value={artifact.name} />
            </label>
            <label className="admin-field" htmlFor="artifact-slug">
              Slug <span aria-hidden="true">*</span>
              <input autoComplete="off" id="artifact-slug"
                onChange={(event) => {
                  setHasManualSlug(true);
                  updateArtifactField("slug", sanitizeSlug(event.currentTarget.value).replace(/^-+/g, ""));
                }}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required value={artifact.slug} />
              <span className="admin-field-hint">
                Chỉ dùng chữ thường không dấu, số và dấu gạch ngang.
              </span>
            </label>
            <label className="admin-field" htmlFor="artifact-category">
              Danh mục
              <input id="artifact-category"
                onChange={(event) => updateArtifactField("category", event.currentTarget.value)}
                value={artifact.category} />
            </label>
            <label className="admin-field admin-field-full" htmlFor="artifact-image-url">
              Đường dẫn ảnh (image_url)
              <input autoComplete="url" id="artifact-image-url" inputMode="url"
                onChange={(event) => {
                  updateArtifactField("image_url", event.currentTarget.value);
                  setHasImageLoadError(false);
                }}
                placeholder="https://example.com/image.jpg" type="url"
                value={artifact.image_url} />
            </label>
          </div>

          {artifact.image_url.trim() ? (
            <div className="admin-image-preview">
              <span className="admin-field-label">Xem trước ảnh</span>
              {hasImageLoadError ? (
                <p className="admin-image-error" role="status">
                  Không thể tải ảnh xem trước từ đường dẫn này.
                </p>
              ) : (
                <img alt={`Xem trước ${artifact.name || "ảnh hiện vật"}`}
                  onError={() => setHasImageLoadError(true)}
                  onLoad={() => setHasImageLoadError(false)}
                  src={artifact.image_url} />
              )}
            </div>
          ) : (
            <p className="admin-image-empty" role="status">Chưa có ảnh để xem trước.</p>
          )}
        </section>

        <section className="admin-form-section admin-map-section" aria-labelledby="admin-map-title">
          <h2 id="admin-map-title">Vị trí trên bản đồ</h2>
          <label className="admin-field" htmlFor="artifact-zone">
            Khu vực
            <select id="artifact-zone"
              onChange={(event) => {
                const zoneId = event.currentTarget.value || null;
                const zone = zones.find((item) => item.id === zoneId);
                setArtifact((current) => zone
                  ? { ...current, zone_id: zoneId, ...zoneCenter(zone) }
                  : { ...current, zone_id: null, map_x: null, map_y: null });
                markMapChanged();
              }}
              value={artifact.zone_id ?? ""}>
              <option value="">Chưa chọn khu</option>
              {zones.filter((zone) => zone.kind === "gallery").map((zone) => (
                <option key={zone.id} value={zone.id}>{zone.name}</option>
              ))}
            </select>
          </label>

          <div className="admin-map-editor">
            <svg aria-label="Sơ đồ bản đồ bảo tàng, nhấp để đặt ghim"
              className="admin-map-svg" onClick={placePinFromMap} role="img"
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
              {zones.map((zone) => (
                <rect key={zone.id} fill={zone.color} height={zone.height}
                  stroke="#809188" strokeWidth={4} width={zone.width}
                  x={zone.x} y={zone.y} />
              ))}
              {artifact.map_x !== null && artifact.map_y !== null ? (
                <circle className="admin-map-pin" cx={artifact.map_x}
                  cy={artifact.map_y} fill="#b44a3f" r={20}
                  stroke="#ffffff" strokeWidth={5} />
              ) : null}
            </svg>
          </div>

          <div className="admin-map-coordinates">
            {(["x", "y"] as const).map((axis) => (
              <label className="admin-field" htmlFor={`artifact-map-${axis}`} key={axis}>
                Tọa độ {axis}
                <input id={`artifact-map-${axis}`}
                  max={axis === "x" ? MAP_WIDTH : MAP_HEIGHT} min={0}
                  onChange={(event) => updateMapCoordinate(`map_${axis}`, event.currentTarget.value)}
                  step="any" type="number" value={artifact[`map_${axis}`] ?? ""} />
              </label>
            ))}
            <button className="button admin-cancel-button admin-map-center-button"
              disabled={!zones.some((zone) => zone.id === artifact.zone_id)}
              onClick={centerPinInZone} type="button">Về giữa khu</button>
          </div>

          {zonesError ? (
            <p className="admin-form-message admin-form-error" role="alert">{zonesError}</p>
          ) : (
            <p className="admin-field-hint">
              Nhấp vào sơ đồ để đặt ghim, hoặc nhập tay tọa độ. Tọa độ x: 0–1000,
              y: 0–600.
            </p>
          )}
        </section>

        {mode === "edit" && publicArtifactUrl ? (
          <section className="admin-form-section artifact-link-section"
            aria-labelledby="artifact-link-title">
            <h2 id="artifact-link-title">Liên kết công khai</h2>
            <p className="artifact-public-url">
              <a href={publicArtifactUrl} rel="noopener noreferrer" target="_blank">
                {publicArtifactUrl}
              </a>
            </p>
            {artifact.slug !== savedSlug ? (
              <p className="admin-field-hint">
                Slug có thay đổi chưa lưu. Đường dẫn này sẽ có hiệu lực sau khi
                lưu hiện vật.
              </p>
            ) : null}
            {isPublished === false ? (
              <p className="admin-form-message admin-form-warning" role="status">
                Hiện vật đang ẩn; khách truy cập chưa xem được đường dẫn này.
              </p>
            ) : null}
            <div className="artifact-link-actions">
              <button className="button admin-cancel-button"
                onClick={() => void copyPublicArtifactUrl()} type="button">Sao chép</button>
              <button className="button admin-cancel-button"
                onClick={openPublicArtifact} type="button">Mở trong tab mới</button>
            </div>
            {linkMessage ? (
              <p className="admin-form-message admin-form-success" role="status">{linkMessage}</p>
            ) : null}
            <div className="artifact-qr-preview">
              <span className="admin-field-label">Mã QR</span>
              {isQrLoading ? (
                <p className="admin-field-hint" role="status">Đang tạo mã QR...</p>
              ) : qrErrorMessage ? (
                <p className="admin-image-error" role="alert">{qrErrorMessage}</p>
              ) : qrDataUrl ? (
                <>
                  <img alt={`Mã QR dẫn đến ${publicArtifactUrl}`} height={256}
                    src={qrDataUrl} width={256} />
                  <a className="button button-primary artifact-qr-download"
                    download={`${artifact.slug}-qr.png`} href={qrDataUrl}>Tải PNG</a>
                </>
              ) : null}
            </div>
            {publicBase.source === "lan" ? (
              <p className="admin-field-hint" role="note">
                Mã QR đang dùng địa chỉ IP LAN, chỉ mở được khi điện thoại cùng
                Wi-Fi với máy chạy web. Để in hoặc phát cho khách, đặt
                VITE_PUBLIC_URL thành domain HTTPS công khai.
              </p>
            ) : publicBase.source === "current" ? (
              <p className="admin-field-hint" role="note">
                Mã QR đang trỏ tới localhost nên điện thoại khác không mở được.
                Hãy mở trang quản trị bằng IP LAN hoặc đặt VITE_PUBLIC_URL thành
                địa chỉ/domain mà khách truy cập được.
              </p>
            ) : null}
          </section>
        ) : null}

        <section className="admin-form-section" aria-labelledby="translation-fields">
          <h2 id="translation-fields">Bản dịch</h2>
          <div aria-label="Ngôn ngữ bản dịch" className="translation-tabs" role="tablist">
            {ADMIN_LANGUAGES.map((language) => {
              const hasContent = hasTranslationContent(translations[language]);
              return (
                <button aria-controls={`translation-panel-${language}`}
                  aria-selected={activeLanguage === language}
                  className="translation-tab"
                  id={`translation-tab-${language}`} key={language}
                  onClick={() => setActiveLanguage(language)} role="tab" type="button">
                  {getLanguageLabel(language)}
                  {hasContent ? (
                    <span aria-label="Có nội dung"
                      className="translation-tab-dot" role="img" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div aria-labelledby={`translation-tab-${activeLanguage}`}
            className="translation-panel"
            id={`translation-panel-${activeLanguage}`} role="tabpanel">
            {TRANSLATION_FIELDS.map(({ key, label, rows }) => {
              const fieldProps = {
                id: `translation-${key}-${activeLanguage}`,
                onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                  updateTranslationField(key, event.currentTarget.value),
                value: translations[activeLanguage][key],
              };
              return (
                <label className="admin-field"
                  htmlFor={`translation-${key}-${activeLanguage}`} key={key}>
                  {label}
                  {rows ? <textarea {...fieldProps} rows={rows} />
                    : <input {...fieldProps} />}
                </label>
              );
            })}
          </div>
        </section>

        {error ? (
          <p className="admin-form-message admin-form-error" role="alert">{error}</p>
        ) : null}
        {successMessage ? (
          <p className="admin-form-message admin-form-success" role="status">{successMessage}</p>
        ) : null}

        <div className="admin-form-actions">
          <Link className="button admin-cancel-button" to="/admin">Hủy</Link>
          <button className="button button-primary admin-save-button"
            disabled={isSaving} type="submit">
            {isSaving ? "Đang lưu..." : "Lưu hiện vật"}
          </button>
        </div>
      </form>

      {mode === "edit" ? (
        <section className="admin-form-section admin-delete-section"
          aria-labelledby="admin-delete-title">
          <h2 id="admin-delete-title">Xóa hiện vật</h2>
          <p className="admin-field-hint">
            Xóa vĩnh viễn hiện vật này cùng toàn bộ bản dịch. Không thể hoàn tác.
          </p>
          <button className="button admin-delete-button" disabled={isDeleting}
            onClick={() => void handleDelete()} type="button">
            {isDeleting ? "Đang xóa..." : "Xóa hiện vật"}
          </button>
          {deleteError ? (
            <p className="admin-form-message admin-form-error" role="alert">{deleteError}</p>
          ) : null}
        </section>
      ) : null}
    </section>
  );
}

interface AdminArtifactFormStateProps {
  title: string;
  message?: string;
  role?: "status" | "alert";
  action?: ReactNode;
}
function AdminArtifactFormState({
  title, message, role = "alert", action,
}: AdminArtifactFormStateProps) {
  return (
    <section className="page-section content-width">
      <div className="empty-state" role={role}>
        <h1>{title}</h1>
        {message ? <p>{message}</p> : null}
        {action}
      </div>
    </section>
  );
}
