import type { Language } from "../../../shared/types";
import { isLanguage } from "./languages";

export interface ParsedArtifactQr {
  slug: string;
  lang?: Language;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

// Chấp nhận QR web (https://…/artifacts/<slug>), scheme app
// (artifact-guide://artifacts/<slug>), Expo Go (exp[s]://…/--/artifacts/<slug>)
// và slug trần.
export function parseArtifactQr(qrValue: string): ParsedArtifactQr | null {
  const value = qrValue.trim();
  if (!value) {
    return null;
  }

  if (!value.includes("://")) {
    return SLUG_PATTERN.test(value) ? { slug: value.toLowerCase() } : null;
  }

  try {
    const url = new URL(value);
    const segments = url.pathname.split("/").filter(Boolean);
    let slug: string | undefined;

    if (url.protocol === "http:" || url.protocol === "https:") {
      if (
        segments.length >= 2 &&
        segments[segments.length - 2] === "artifacts"
      ) {
        slug = segments[segments.length - 1];
      }
    } else if (url.protocol === "artifact-guide:") {
      if (url.hostname === "artifacts" && segments.length === 1) {
        slug = segments[0];
      }
    } else if (url.protocol === "exp:" || url.protocol === "exps:") {
      const artifactIndex = segments.indexOf("artifacts");
      if (artifactIndex >= 0 && artifactIndex === segments.length - 2) {
        slug = segments[artifactIndex + 1];
      }
    }

    if (!slug || !SLUG_PATTERN.test(slug)) {
      return null;
    }

    const langParam = url.searchParams.get("lang");
    return {
      slug: slug.toLowerCase(),
      lang: isLanguage(langParam) ? langParam : undefined,
    };
  } catch {
    return null;
  }
}