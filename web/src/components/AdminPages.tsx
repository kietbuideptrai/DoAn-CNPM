import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router";
import type { FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import {
  changeAdminPassword, getAdminArtifacts, updateAdminArtifactPublished,
} from "../api/adminClient";
import type { AdminArtifactListItem } from "../api/adminClient";
import { FontSizePicker } from "./FontSizePicker";
import { ErrorState, LoadingState } from "./AsyncStates";

interface LoginLocationState {
  from?: { pathname?: string; search?: string; hash?: string };
}
const ADMIN_NAV_LINKS = [
  { label: "Tổng quan", path: "/admin" },
  { label: "Thống kê", path: "/admin/analytics" },
];
function navigationSuccess(state: unknown): string | null {
  if (typeof state !== "object" || state === null ||
      !("successMessage" in state) || typeof state.successMessage !== "string") {
    return null;
  }
  return state.successMessage;
}
function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function ProtectedRoute() {
  const { isAuthenticated, passwordChangeRequired } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }
  if (passwordChangeRequired && location.pathname !== "/admin/change-password") {
    return <Navigate to="/admin/change-password" replace />;
  }
  return <Outlet />;
}

export function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = (location.state as LoginLocationState | null)?.from;
  const pathname = from?.pathname;
  const returnTo = (pathname === "/admin" || pathname?.startsWith("/admin/")) &&
    pathname !== "/admin/login"
    ? `${pathname}${from?.search ?? ""}${from?.hash ?? ""}` : "/admin";

  if (isAuthenticated) return <Navigate to={returnTo} replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const passwordChangeRequired = await login(email.trim(), password);
      navigate(passwordChangeRequired ? "/admin/change-password" : returnTo, {
        replace: true,
      });
    } catch (submitError) {
      setError(errorMessage(submitError, "Không thể đăng nhập. Vui lòng thử lại."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <Link className="admin-back-link" to="/">← Về trang chủ</Link>
        <p className="eyebrow">KHU VỰC QUẢN TRỊ</p>
        <h1 id="admin-login-title">Đăng nhập quản trị</h1>
        <p className="admin-login-description">
          Đăng nhập để tiếp tục đến trang quản trị nội dung.
        </p>
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email</label>
          <input autoComplete="username" autoFocus id="admin-email" name="email"
            onChange={(event) => setEmail(event.currentTarget.value)}
            required type="email" value={email} />
          <label htmlFor="admin-password">Mật khẩu</label>
          <input autoComplete="current-password" id="admin-password" name="password"
            onChange={(event) => setPassword(event.currentTarget.value)}
            required type="password" value={password} />
          {error ? (
            <p className="admin-login-error" role="alert">{error}</p>
          ) : null}
          <button className="button button-primary admin-login-submit"
            disabled={isSubmitting} type="submit">
            {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>
      </section>
    </main>
  );
}

export function AdminLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  return (
    <div className="app-shell">
      <header className="site-header admin-header">
        <Link className="brand" to="/admin" aria-label="Trang quản trị">
          <span className="brand-mark" aria-hidden="true">D</span>
          <span>Quản trị nội dung</span>
        </Link>
        <nav aria-label="Điều hướng quản trị" className="admin-nav">
          {ADMIN_NAV_LINKS.map(({ label, path }) => (
            <Link key={path} aria-current={location.pathname === path ? "page" : undefined}
              to={path}>{label}</Link>
          ))}
        </nav>
        <div className="header-preferences admin-header-preferences">
          <FontSizePicker />
        </div>
        <button className="button admin-logout-button" onClick={logout} type="button">
          Đăng xuất
        </button>
      </header>
      <Outlet />
      <footer className="site-footer">
        <span>Di sản kể chuyện · Quản trị nội dung</span>
      </footer>
    </div>
  );
}

export function AdminPasswordChangePage() {
  const { token, completePasswordChange } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận chưa khớp.");
      return;
    }
    if (!token) {
      setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      return;
    }

    setIsSubmitting(true);
    try {
      await changeAdminPassword(currentPassword, newPassword, token);
      completePasswordChange();
      navigate("/admin", {
        replace: true,
        state: { successMessage: "Đã đổi mật khẩu quản trị thành công." },
      });
    } catch (submitError) {
      setError(errorMessage(submitError, "Không thể đổi mật khẩu. Vui lòng thử lại."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-password-title">
        <p className="eyebrow">BẢO MẬT TÀI KHOẢN</p>
        <h1 id="admin-password-title">Đổi mật khẩu quản trị</h1>
        <p className="admin-login-description">
          Mật khẩu ban đầu cần được đổi trong vòng 24 giờ kể từ khi tạo tài khoản.
          Mật khẩu mới cần ít nhất 12 ký tự.
        </p>
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-current-password">Mật khẩu hiện tại</label>
          <input autoComplete="current-password" id="admin-current-password"
            onChange={(event) => setCurrentPassword(event.currentTarget.value)}
            required type="password" value={currentPassword} />
          <label htmlFor="admin-new-password">Mật khẩu mới</label>
          <input autoComplete="new-password" id="admin-new-password"
            minLength={12}
            onChange={(event) => setNewPassword(event.currentTarget.value)}
            required type="password" value={newPassword} />
          <label htmlFor="admin-confirm-password">Xác nhận mật khẩu mới</label>
          <input autoComplete="new-password" id="admin-confirm-password"
            minLength={12}
            onChange={(event) => setConfirmPassword(event.currentTarget.value)}
            required type="password" value={confirmPassword} />
          {error ? <p className="admin-login-error" role="alert">{error}</p> : null}
          <button className="button button-primary admin-login-submit"
            disabled={isSubmitting} type="submit">
            {isSubmitting ? "Đang đổi mật khẩu..." : "Đổi mật khẩu"}
          </button>
        </form>
      </section>
    </main>
  );
}

export function AdminDashboard() {
  const { token } = useAuth();
  const location = useLocation();
  const [artifacts, setArtifacts] = useState<AdminArtifactListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(() => new Set());
  const [statusMessage, setStatusMessage] = useState<string | null>(
    () => navigationSuccess(location.state),
  );
  const [requestVersion, setRequestVersion] = useState(0);
  const loadRequestId = useRef(0);
  // Tăng mỗi khi dữ liệu được sửa tại chỗ (bật/tắt hiện) để bỏ qua phản hồi
  // danh sách được gửi trước thời điểm sửa (tránh ghi đè trạng thái mới).
  const mutationVersion = useRef(0);

  const loadArtifacts = useCallback(async () => {
    if (!token) {
      setLoadError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      setIsLoading(false);
      return;
    }
    const requestId = ++loadRequestId.current;
    const versionAtStart = mutationVersion.current;
    setIsLoading(true);
    setLoadError(null);
    try {
      const nextArtifacts = await getAdminArtifacts(token);
      if (requestId !== loadRequestId.current ||
          versionAtStart !== mutationVersion.current) return;
      setArtifacts(nextArtifacts);
    } catch (loadError) {
      if (requestId !== loadRequestId.current) return;
      setLoadError(errorMessage(loadError, "Không thể tải danh sách hiện vật."));
    } finally {
      if (requestId === loadRequestId.current) {
        setIsLoading(false);
        setIsRetrying(false);
      }
    }
  }, [token]);

  useEffect(() => {
    void loadArtifacts();
  }, [loadArtifacts, requestVersion]);

  function retryLoad(): void {
    setIsRetrying(true);
    setRequestVersion((version) => version + 1);
  }

  async function togglePublished(artifact: AdminArtifactListItem): Promise<void> {
    const nextPublishedState = !artifact.is_published;
    const action = nextPublishedState ? "hiện" : "ẩn";
    if (!window.confirm(
      `Bạn có chắc muốn ${action} hiện vật “${artifact.name}” không?`,
    )) return;
    if (!token || updatingIds.has(artifact.id)) return;

    setRowErrors((current) => {
      const next = { ...current };
      delete next[artifact.id];
      return next;
    });
    setStatusMessage(null);
    setUpdatingIds((current) => new Set(current).add(artifact.id));
    const patchRow = (published: boolean) => setArtifacts((current) =>
      current.map((item) => item.id === artifact.id
        ? { ...item, is_published: published } : item),
    );
    mutationVersion.current += 1;
    patchRow(nextPublishedState);

    try {
      await updateAdminArtifactPublished(artifact.id, nextPublishedState, token);
      setStatusMessage(`Đã ${action} hiện vật “${artifact.name}”.`);
    } catch (updateError) {
      patchRow(artifact.is_published);
      setRowErrors((current) => ({
        ...current,
        [artifact.id]: errorMessage(updateError, "Không thể cập nhật trạng thái hiện vật."),
      }));
    } finally {
      setUpdatingIds((current) => {
        const next = new Set(current);
        next.delete(artifact.id);
        return next;
      });
    }
  }

  return (
    <main className="page-section content-width admin-content">
      <p className="eyebrow">KHU VỰC QUẢN TRỊ</p>
      <h1>Quản lý nội dung</h1>
      <p className="admin-dashboard-description">
        Thêm hoặc chỉnh sửa thông tin hiện vật và nội dung thuyết minh đa ngôn
        ngữ.
      </p>
      <div className="admin-dashboard-actions">
        <Link className="button button-primary admin-create-artifact-link"
          to="/admin/artifacts/new">Thêm hiện vật</Link>
        <Link className="button admin-analytics-link" to="/admin/analytics">
          Xem thống kê truy cập
        </Link>
      </div>

      <section className="admin-artifact-list" aria-labelledby="admin-artifacts-title">
        <h2 id="admin-artifacts-title">Danh sách hiện vật</h2>
        {statusMessage ? (
          <p className="admin-form-message admin-form-success" role="status">{statusMessage}</p>
        ) : null}
        {isLoading ? (
          <LoadingState label="Đang tải hiện vật..." />
        ) : loadError ? (
          <ErrorState heading="h3" title="Không thể tải danh sách hiện vật"
            message={loadError} onRetry={retryLoad} isRetrying={isRetrying} />
        ) : artifacts.length === 0 ? (
          <div className="empty-state" role="status">
            <h3>Chưa có hiện vật</h3>
            <p>Thêm hiện vật đầu tiên để bắt đầu quản lý nội dung.</p>
            <Link className="button button-primary" to="/admin/artifacts/new">
              Thêm hiện vật
            </Link>
          </div>
        ) : (
          <div className="admin-artifact-table-wrapper">
            <table className="admin-artifact-table">
              <thead>
                <tr>
                  <th scope="col">Tên hiện vật</th>
                  <th scope="col">Slug</th>
                  <th scope="col">Danh mục</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col"><span className="visually-hidden">Thao tác</span></th>
                </tr>
              </thead>
              <tbody>
                {artifacts.map((artifact) => {
                  const isUpdating = updatingIds.has(artifact.id);
                  return (
                    <tr key={artifact.id}>
                      <th scope="row">
                        <Link className="admin-artifact-name"
                          to={`/admin/artifacts/${encodeURIComponent(artifact.id)}/edit`}>
                          {artifact.name}
                        </Link>
                        {rowErrors[artifact.id] ? (
                          <span className="admin-artifact-row-error" role="alert">
                            {rowErrors[artifact.id]}
                          </span>
                        ) : null}
                      </th>
                      <td>{artifact.slug}</td>
                      <td>{artifact.category || "—"}</td>
                      <td>
                        <span className={`admin-published-status ${
                          artifact.is_published ? "is-published" : "is-unpublished"}`}>
                          {artifact.is_published ? "Đang hiện" : "Đang ẩn"}
                        </span>
                      </td>
                      <td>
                        <button aria-label={`${artifact.is_published ? "Ẩn" : "Hiện"} hiện vật ${artifact.name}`}
                          className="admin-visibility-button" disabled={isUpdating}
                          onClick={() => void togglePublished(artifact)} type="button">
                          {isUpdating ? "Đang cập nhật..."
                            : artifact.is_published ? "Ẩn" : "Hiện"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
