import { Router } from "express";
import { asyncHandler, HttpError } from "../middleware/errors";
import {
  getArtifactBySlug,
  getArtifacts,
  isLanguage,
} from "../services/artifacts.service";
import type { Language } from "../services/artifacts.service";
import { cached } from "../services/read-cache";

// TTL ngắn: admin ghi xong invalidate ngay, TTL chỉ phòng trường hợp ghi ngoài API.
const CACHE_TTL_MS = 2_000;

export const artifactsRouter = Router();

artifactsRouter.get(
  "/",
  asyncHandler(async (request, response) => {
    const language = getRequestedLanguage(request.query.lang);
    const query = request.query.q;
    if (query !== undefined && typeof query !== "string") {
      throw new HttpError(400, "Tham số q không hợp lệ");
    }

    const items = await cached(
      `artifacts:${language}:${query ?? ""}`,
      CACHE_TTL_MS,
      () => getArtifacts(language, query),
    );
    response.json(items);
  }),
);

artifactsRouter.get(
  "/:slug",
  asyncHandler(async (request, response) => {
    const language = getRequestedLanguage(request.query.lang);
    const artifact = await cached(
      `artifact:${request.params.slug}:${language}`,
      CACHE_TTL_MS,
      () => getArtifactBySlug(request.params.slug, language),
    );
    if (!artifact) {
      throw new HttpError(404, "Không tìm thấy hiện vật");
    }

    response.json(artifact);
  }),
);

function getRequestedLanguage(requestedLanguage: unknown): Language {
  if (requestedLanguage === undefined) {
    return "vi";
  }

  if (typeof requestedLanguage !== "string" || !isLanguage(requestedLanguage)) {
    throw new HttpError(400, "Ngôn ngữ không hợp lệ");
  }

  return requestedLanguage;
}
