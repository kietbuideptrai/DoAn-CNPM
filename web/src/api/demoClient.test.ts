import { afterEach, describe, expect, it, vi } from "vitest";
import { getArtifact, getArtifacts, isDemoMode } from "./client";

const supportedLanguages = ["vi", "en", "zh", "ja", "ko"] as const;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("local web demo data", () => {
  it("loads localized artifacts without calling fetch", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "true");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(isDemoMode()).toBe(true);
    const artifacts = await getArtifacts("ja");
    expect(artifacts).toHaveLength(25);
    expect(artifacts[0].title).toBe("A-1スカイレイダー攻撃機");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("filters demo artifacts by the localized title", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "true");

    await expect(getArtifacts("en", "skyraider")).resolves.toMatchObject([
      { slug: "a-1-skyraider", title: "A-1 Skyraider attack aircraft" },
    ]);
  });

  it("searches Vietnamese names regardless of the display language", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "true");

    await expect(getArtifacts("ja", "Skyraider")).resolves.toMatchObject([
      { slug: "a-1-skyraider", title: "A-1スカイレイダー攻撃機" },
    ]);
    await expect(getArtifacts("en", "tiger cages")).resolves.toMatchObject([
      { slug: "chuong-cop-con-dao" },
    ]);
  });

  it("searches English titles regardless of the display language", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "true");

    await expect(getArtifacts("vi", "guillotine")).resolves.toMatchObject([
      {
        slug: "may-chem",
        title: "Máy chém thời Pháp thuộc và chính quyền Ngô Đình Diệm",
      },
    ]);
    await expect(getArtifacts("ko", "M48")).resolves.toMatchObject([
      { slug: "m48-patton" },
    ]);
  });

  it("matches partial names without case sensitivity", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "true");

    await expect(getArtifacts("zh", "blu-82")).resolves.toMatchObject([
      { slug: "blu-82" },
    ]);
  });

  it.each(supportedLanguages)(
    "provides all twenty-five entries in %s",
    async (language) => {
      vi.stubEnv("VITE_DEMO_MODE", "true");

      const artifacts = await getArtifacts(language);
      const bySlug = Object.fromEntries(
        artifacts.map((artifact) => [artifact.slug, artifact.image_url]),
      );

      expect(artifacts).toHaveLength(25);
      expect(artifacts.every((artifact) => artifact.title.length > 0)).toBe(true);
      expect(bySlug["blu-82"]).toContain("/uploads/Bai_bom_02_3_98211a131e.jpg");
      expect(bySlug["m48-patton"]).toContain("/uploads/02a_Xe_tang_M48_b546f5e2ab.jpg");
      expect(bySlug["uh-1-huey"]).toContain("medium_125a_May_bay_UH_1_H_so_125");
      expect(bySlug["may-bay-a-37b"]).toContain("medium_96a_May_bay_A37_B");
      expect(bySlug["a-1-skyraider"]).toBe("/images/artifacts/a-1-skyraider.jpg");
    },
  );

  it("returns localized detail data and rejects unknown slugs with 404", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "true");

    await expect(getArtifact("m48-patton", "ko")).resolves.toMatchObject({
      slug: "m48-patton",
      translation: { language_code: "ko", title: "M48 패튼 전차" },
    });
    await expect(getArtifact("unknown", "vi")).rejects.toMatchObject({
      status: 404,
      message: "Không tìm thấy hiện vật",
    });
  });
});
