import type { RequestHandler } from "express";
import { pool } from "../db/pool";
import { HttpError } from "./errors";
import {
  isAdminPasswordChangeRequired,
  verifyAdminToken,
  type AdminTokenPayload,
} from "../services/admin-auth";

interface AdminAccountStatus {
  created_at: Date;
  password_changed_at: Date | null;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AdminTokenPayload & { passwordChangeRequired: boolean };
    }
  }
}

export const requireAdmin: RequestHandler = (request, _response, next) => {
  const authorization = request.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    next(new HttpError(401, "Yêu cầu đăng nhập quản trị."));
    return;
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token) {
    next(new HttpError(401, "Yêu cầu đăng nhập quản trị."));
    return;
  }

  let admin: AdminTokenPayload;
  try {
    admin = verifyAdminToken(token);
  } catch (error) {
    next(error);
    return;
  }

  void pool.query<AdminAccountStatus>(
    `SELECT created_at, password_changed_at
     FROM admin_users
     WHERE id = $1`,
    [admin.sub],
  ).then((result) => {
    const account = result.rows[0];
    if (!account) {
      next(new HttpError(401, "Tài khoản quản trị không còn tồn tại."));
      return;
    }
    request.admin = {
      ...admin,
      passwordChangeRequired: isAdminPasswordChangeRequired(
        account.created_at,
        account.password_changed_at,
      ),
    };
    next();
  }).catch(next);
};

export const requirePasswordChangeIfExpired: RequestHandler = (
  request,
  _response,
  next,
) => {
  if (request.admin?.passwordChangeRequired) {
    next(new HttpError(
      403,
      "Mật khẩu đã quá hạn 24 giờ. Vui lòng đổi mật khẩu để tiếp tục.",
      "PASSWORD_CHANGE_REQUIRED",
    ));
    return;
  }
  next();
};
