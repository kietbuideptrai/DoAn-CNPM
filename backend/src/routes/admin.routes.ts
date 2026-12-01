import { Router } from "express";
import { analyticsQuery } from "../db/analytics-query";
import { pool } from "../db/pool";
import { asyncHandler, HttpError } from "../middleware/errors";
import {
  requireAdmin,
  requirePasswordChangeIfExpired,
} from "../middleware/require-admin";
import {
  ADMIN_PASSWORD_MIN_LENGTH,
  hashAdminPassword,
  isAdminPasswordChangeRequired,
  signAdminToken,
  verifyAdminPassword,
} from "../services/admin-auth";
import {
  createAdminArtifact,
  deleteAdminArtifact,
  getAdminArtifact,
  listAdminArtifacts,
  saveAdminArtifactTranslation,
  updateAdminArtifact,
} from "../services/admin-artifacts.service";
import {
  parseAdminArtifactInput,
  parseAdminArtifactPatch,
  parseAdminTranslationInput,
} from "../services/admin-artifacts.validation";
import { getAnalyticsSummary } from "../services/analytics.service";
import { parseAnalyticsDays } from "../services/analytics.validation";
import { parsePoiInput } from "../services/poi.validation";
import { createPoi } from "../services/pois.service";
import { invalidateReadCache } from "../services/read-cache";

interface AdminAccountRow {
  id: string;
  email: string;
  password_hash: string;
  created_at: Date;
  password_changed_at: Date | null;
}

export const adminRouter = Router();

adminRouter.post(
  "/auth/login",
  asyncHandler(async (request, response) => {
    const body = readLoginBody(request.body);
    const result = await pool.query<AdminAccountRow>(
      `SELECT id, email, password_hash, created_at, password_changed_at
       FROM admin_users
       WHERE email = $1`,
      [body.email],
    );
    const account = result.rows[0];
    if (!account || !verifyAdminPassword(body.password, account.password_hash)) {
      throw new HttpError(401, "Email hoặc mật khẩu không chính xác.");
    }

    response.json({
      token: signAdminToken({ sub: account.id, email: account.email }),
      admin: { id: account.id, email: account.email },
      passwordChangeRequired: isAdminPasswordChangeRequired(
        account.created_at,
        account.password_changed_at,
      ),
    });
  }),
);

adminRouter.post(
  "/auth/change-password",
  requireAdmin,
  asyncHandler(async (request, response) => {
    const body = readPasswordChangeBody(request.body);
    const adminId = request.admin?.sub;
    if (!adminId) throw new HttpError(401, "Yêu cầu đăng nhập quản trị.");

    const result = await pool.query<{ password_hash: string }>(
      "SELECT password_hash FROM admin_users WHERE id = $1",
      [adminId],
    );
    const account = result.rows[0];
    if (!account || !verifyAdminPassword(body.currentPassword, account.password_hash)) {
      throw new HttpError(400, "Mật khẩu hiện tại không chính xác.");
    }
    if (body.newPassword.length < ADMIN_PASSWORD_MIN_LENGTH) {
      throw new HttpError(
        400,
        `Mật khẩu mới cần có ít nhất ${ADMIN_PASSWORD_MIN_LENGTH} ký tự.`,
      );
    }
    if (body.newPassword === body.currentPassword) {
      throw new HttpError(400, "Mật khẩu mới phải khác mật khẩu hiện tại.");
    }

    await pool.query(
      `UPDATE admin_users
       SET password_hash = $1, password_changed_at = NOW(), updated_at = NOW()
       WHERE id = $2`,
      [hashAdminPassword(body.newPassword), adminId],
    );
    response.status(204).end();
  }),
);

adminRouter.use(requireAdmin);
adminRouter.use(requirePasswordChangeIfExpired);

adminRouter.get(
  "/analytics/summary",
  asyncHandler(async (request, response) => {
    const days = parseAnalyticsDays(request.query.days);
    response.json(
      await getAnalyticsSummary(days, analyticsQuery),
    );
  }),
);

adminRouter.post(
  "/pois",
  asyncHandler(async (request, response) => {
    response.status(201).json(await createPoi(parsePoiInput(request.body), pool));
  }),
);

adminRouter.get(
  "/artifacts",
  asyncHandler(async (_request, response) => {
    response.json({ artifacts: await listAdminArtifacts(pool) });
  }),
);

adminRouter.post(
  "/artifacts",
  asyncHandler(async (request, response) => {
    const created = await createAdminArtifact(
      parseAdminArtifactInput(request.body),
      pool,
    );
    invalidateReadCache();
    response.status(201).json(created);
  }),
);

adminRouter.get(
  "/artifacts/:id",
  asyncHandler(async (request, response) => {
    const artifact = await getAdminArtifact(request.params.id, pool);
    if (!artifact) {
      throw new HttpError(404, "Không tìm thấy hiện vật");
    }
    response.json(artifact);
  }),
);

adminRouter.patch(
  "/artifacts/:id",
  asyncHandler(async (request, response) => {
    await updateAdminArtifact(
      request.params.id,
      parseAdminArtifactPatch(request.body),
      pool,
    );
    invalidateReadCache();
    response.status(204).end();
  }),
);

adminRouter.delete(
  "/artifacts/:id",
  asyncHandler(async (request, response) => {
    await deleteAdminArtifact(request.params.id, pool);
    invalidateReadCache();
    response.status(204).end();
  }),
);

adminRouter.put(
  "/artifacts/:id/translations/:language",
  asyncHandler(async (request, response) => {
    const parsed = parseAdminTranslationInput(
      request.params.language,
      request.body,
    );
    await saveAdminArtifactTranslation(
      request.params.id,
      parsed.language,
      parsed.fields,
      pool,
    );
    invalidateReadCache();
    response.status(204).end();
  }),
);

function readLoginBody(body: unknown): { email: string; password: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Dữ liệu đăng nhập không hợp lệ");
  }

  const record = body as Record<string, unknown>;
  const email = record.email;
  const password = record.password;
  if (
    typeof email !== "string" ||
    email.trim().length === 0 ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    throw new HttpError(400, "Vui lòng nhập email và mật khẩu");
  }

  return { email: email.trim(), password };
}

function readPasswordChangeBody(body: unknown): {
  currentPassword: string;
  newPassword: string;
} {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Dữ liệu đổi mật khẩu không hợp lệ.");
  }
  const record = body as Record<string, unknown>;
  if (
    typeof record.currentPassword !== "string" ||
    record.currentPassword.length === 0 ||
    typeof record.newPassword !== "string" ||
    record.newPassword.length === 0
  ) {
    throw new HttpError(400, "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới.");
  }
  return {
    currentPassword: record.currentPassword,
    newPassword: record.newPassword,
  };
}
