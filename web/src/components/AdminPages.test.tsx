import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import App from "../App";
import { AuthProvider } from "../context/AuthContext";
import { FontSizeProvider } from "../context/FontSizeContext";

const mocks = vi.hoisted(() => ({
  loginAdmin: vi.fn(),
  changeAdminPassword: vi.fn(),
  getAdminArtifacts: vi.fn(),
  updateAdminArtifactPublished: vi.fn(),
}));

vi.mock("../api/adminClient", async () => {
  const actual = await vi.importActual<typeof import("../api/adminClient")>(
    "../api/adminClient",
  );
  return {
    ...actual,
    loginAdmin: mocks.loginAdmin,
    changeAdminPassword: mocks.changeAdminPassword,
    getAdminArtifacts: mocks.getAdminArtifacts,
    updateAdminArtifactPublished: mocks.updateAdminArtifactPublished,
  };
});

function renderApp(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <FontSizeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </FontSizeProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
  mocks.loginAdmin.mockResolvedValue({
    token: "admin-token",
    passwordChangeRequired: false,
  });
  mocks.changeAdminPassword.mockResolvedValue(undefined);
  mocks.getAdminArtifacts.mockResolvedValue([
    {
      id: "artifact-id",
      name: "Hiện vật kiểm thử",
      slug: "hien-vat-kiem-thu",
      category: "Lịch sử",
      is_published: true,
      zone_id: "phong-1",
      map_x: 200,
      map_y: 150,
    },
  ]);
  mocks.updateAdminArtifactPublished.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("admin pages", () => {
  it("shows a login error and keeps the operator on the login page", async () => {
    mocks.loginAdmin.mockRejectedValue(new Error("Email hoặc mật khẩu không chính xác."));
    renderApp("/admin/login");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "wrong@disan.local" },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Email hoặc mật khẩu không chính xác.",
    );
    expect(screen.getByRole("heading", { name: "Đăng nhập quản trị" })).toBeTruthy();
  });

  it("logs in and redirects to the admin dashboard", async () => {
    renderApp("/admin/login");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: " admin@disan.local " },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: "Admin@12345" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByRole("heading", { name: "Quản lý nội dung" })).toBeTruthy();
    expect(mocks.loginAdmin).toHaveBeenCalledWith(
      "admin@disan.local",
      "Admin@12345",
    );
  });

  it("requires an expired admin to change the password before opening the dashboard", async () => {
    mocks.loginAdmin.mockResolvedValue({
      token: "admin-token",
      passwordChangeRequired: true,
    });
    renderApp("/admin/login");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "admin@disan.local" },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), {
      target: { value: "Admin@12345" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByRole("heading", {
      name: "Đổi mật khẩu quản trị",
    })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Mật khẩu hiện tại"), {
      target: { value: "Admin@12345" },
    });
    fireEvent.change(screen.getByLabelText("Mật khẩu mới"), {
      target: { value: "new-password-123" },
    });
    fireEvent.change(screen.getByLabelText("Xác nhận mật khẩu mới"), {
      target: { value: "new-password-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Đổi mật khẩu" }));

    expect(await screen.findByRole("heading", { name: "Quản lý nội dung" })).toBeTruthy();
    expect(mocks.changeAdminPassword).toHaveBeenCalledWith(
      "Admin@12345",
      "new-password-123",
      "admin-token",
    );
  });

  it("loads the dashboard and toggles publication with confirmation", async () => {
    window.localStorage.setItem("adminToken", "admin-token");
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderApp("/admin");

    expect(await screen.findByText("Hiện vật kiểm thử")).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Ẩn hiện vật Hiện vật kiểm thử" }),
    );

    await waitFor(() =>
      expect(mocks.updateAdminArtifactPublished).toHaveBeenCalledWith(
        "artifact-id",
        false,
        "admin-token",
      ),
    );
    expect(await screen.findByText("Đang ẩn")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Đã ẩn");
  });

  it("rolls back publication locally when the API update fails", async () => {
    window.localStorage.setItem("adminToken", "admin-token");
    vi.spyOn(window, "confirm").mockReturnValue(true);
    mocks.updateAdminArtifactPublished.mockRejectedValue(
      new Error("Không thể cập nhật trạng thái."),
    );
    renderApp("/admin");

    await screen.findByText("Hiện vật kiểm thử");
    fireEvent.click(
      screen.getByRole("button", { name: "Ẩn hiện vật Hiện vật kiểm thử" }),
    );

    expect(await screen.findByText("Đang hiện")).toBeTruthy();
    expect((await screen.findByRole("alert")).textContent).toContain(
      "Không thể cập nhật trạng thái.",
    );
  });
});
