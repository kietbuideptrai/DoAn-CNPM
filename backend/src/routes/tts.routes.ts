import { Router } from "express";
import { asyncHandler, HttpError } from "../middleware/errors";
import {
  isLanguageCode,
  synthesizeArtifactNarration,
} from "../services/tts.service";

export const ttsRouter = Router();

ttsRouter.get(
  "/:slug",
  asyncHandler(async (request, response) => {
    const requestedLanguage = request.query.lang;
    if (requestedLanguage !== undefined && typeof requestedLanguage !== "string") {
      throw new HttpError(400, "Ngôn ngữ không hợp lệ");
    }

    const language = requestedLanguage ?? "vi";
    if (!isLanguageCode(language)) {
      throw new HttpError(400, "Ngôn ngữ không hợp lệ");
    }

    const audio = await synthesizeArtifactNarration(request.params.slug, language);
    response.setHeader("Content-Type", "audio/mpeg");
    response.setHeader("Cache-Control", "private, max-age=3600");
    response.send(audio);
  }),
);
