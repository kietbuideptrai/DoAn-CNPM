import { Router } from "express";
import { pool } from "../db/pool";
import { asyncHandler, HttpError } from "../middleware/errors";
import { isLanguage, type Language } from "../services/artifacts.service";
import { getMuseumMap, getMuseumZones } from "../services/museum-map.service";
import { cached } from "../services/read-cache";

const CACHE_TTL_MS = 2_000;

export const museumRouter = Router();

museumRouter.get(
  "/zones",
  asyncHandler(async (_request, response) => {
    const zones = await cached("zones", CACHE_TTL_MS, () => getMuseumZones(pool));
    response.json({ zones });
  }),
);

museumRouter.get(
  "/map",
  asyncHandler(async (request, response) => {
    const language = getRequestedLanguage(request.query.lang);
    const map = await cached(`map:${language}`, CACHE_TTL_MS, () =>
      getMuseumMap(language, pool),
    );
    response.json(map);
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
