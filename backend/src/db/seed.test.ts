import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { parse } from "csv-parse/sync";

const seed = readFileSync(join(process.cwd(), "src/db/seed.sql"), "utf8");
const demoSeed = readFileSync(
  join(process.cwd(), "src/db/seed-demo.sql"),
  "utf8",
);
const imageMigration = [
  "migrate-2026-11-29-official-artifact-images.sql",
  "migrate-2026-11-29-add-scraped-artifacts.sql",
  "migrate-2026-11-29-add-exhibition-topics.sql",
  "migrate-2026-11-29-local-artifact-images.sql",
]
  .map((file) => readFileSync(join(process.cwd(), "src/db", file), "utf8"))
  .join("\n");
const csv = new TextDecoder("utf-8", { fatal: true }).decode(
  readFileSync(join(process.cwd(), "data/noi-dung-bao-tang.csv")),
);
const csvRows = parse(csv, {
  columns: true,
  skip_empty_lines: true,
}) as Array<{
  slug: string;
  language_code: string;
  title: string;
  summary: string;
  content: string;
}>;
const imageSources = JSON.parse(
  readFileSync(join(process.cwd(), "src/db/image-sources.json"), "utf8"),
) as {
  images: Array<{
    slug: string;
    articleUrl: string;
    imageUrl: string;
    sourceImageUrl: string | null;
    licenseOrPermission: string | null;
    status: string;
  }>;
};

const supportedLanguages = ["vi", "en", "zh", "ja", "ko"];

describe("development seed safety", () => {
  it("adds artifacts as unpublished and does not update existing rows", () => {
    const artifactRows = [
      ...seed.matchAll(
        /\('([^']+)', '[^']+', '([^']+)', '[^']+', (TRUE|FALSE)\)/g,
      ),
    ];

    assert.equal(artifactRows.length, 22);
    assert.ok(artifactRows.every(([, , imageUrl, published]) =>
      imageUrl.startsWith("https://placehold.co/") && published === "FALSE",
    ));
    assert.doesNotMatch(seed, /ON CONFLICT \(slug\) DO UPDATE/);
    assert.doesNotMatch(seed, /ON CONFLICT \(artifact_id, language_code\) DO UPDATE/);
    assert.match(seed, /ON CONFLICT \(slug\) DO NOTHING/);
  });

  it("seeds all five draft languages for each artifact without overwriting translations", () => {
    const entries = [...seed.matchAll(/^\s*\('([a-z0-9-]+)', '(vi|en|zh|ja|ko)',/gm)]
      .map(([, slug, language]) => ({ slug, language }));
    const slugs = [...new Set(entries.map(({ slug }) => slug))];

    assert.equal(slugs.length, 22);
    assert.equal(entries.length, 22 * supportedLanguages.length);
    assert.equal(csvRows.length, 25 * supportedLanguages.length);
    for (const slug of slugs) {
      assert.deepEqual(
        entries
          .filter((entry) => entry.slug === slug)
          .map(({ language }) => language)
          .sort(),
        [...supportedLanguages].sort(),
      );
      const csvLanguages = csvRows
        .filter((entry) => entry.slug === slug)
        .map((entry) => entry.language_code)
        .sort();
      assert.deepEqual(csvLanguages, [...supportedLanguages].sort());
    }
    assert.ok(csvRows.every((row) => row.title && row.summary && row.content));
    assert.match(seed, /ON CONFLICT \(artifact_id, language_code\) DO NOTHING/);
  });

  it("tracks approved official, user-provided local images and placeholders", () => {
    assert.equal(imageSources.images.length, 25);
    const officialSlugs = [
      "blu-82",
      "m48-patton",
      "uh-1-huey",
      "may-bay-a-37b",
      "huy-hieu-sos",
      "huy-hieu-beiheren",
      "bom-cbu-55",
      "thu-phan-khac-hy",
      "thu-xuan-thanh",
      "chu-de-the-gioi-ung-ho",
      "chu-de-toi-ac-chien-tranh",
      "chu-de-hau-qua-da-cam",
      "chu-de-nhung-su-that-lich-su",
      "chu-de-goro-nakamura",
      "chu-de-hoi-niem",
      "chu-de-ishikawa-bunyo",
      "chu-de-che-do-lao-tu",
      "chu-de-khat-vong-hoa-binh",
      "chu-de-dien-bien-phu-cauchetier",
      "chu-de-mien-bac-1965-felix-greene",
    ];
    const localImageSlugs = [
      "a-1-skyraider",
      "f-5a",
      "phao-155mm",
      "chuong-cop-con-dao",
      "may-chem",
    ];

    for (const image of imageSources.images) {
      assert.ok(typeof image.articleUrl === "string");
      if (officialSlugs.includes(image.slug)) {
        assert.match(image.imageUrl, /^https:\/\//);
        assert.match(String(image.sourceImageUrl), /^https:\/\//);
        assert.equal(image.licenseOrPermission, "confirmed-by-project-owner");
        assert.equal(image.status, "official-image-approved");
        assert.ok(imageMigration.includes(image.imageUrl));
      } else if (localImageSlugs.includes(image.slug)) {
        assert.match(image.imageUrl, /^\/images\/artifacts\/[a-z0-9-]+\.jpg$/);
        assert.equal(image.sourceImageUrl, null);
        assert.equal(image.licenseOrPermission, "confirmed-by-project-owner");
        assert.equal(image.status, "local-image-approved");
        assert.ok(imageMigration.includes(image.imageUrl));
        assert.ok(
          existsSync(join(process.cwd(), "../web/public", image.imageUrl)),
          `${image.slug}: thiếu ảnh trong web/public`,
        );
        assert.ok(
          existsSync(join(process.cwd(), "../mobile/assets", image.imageUrl)),
          `${image.slug}: thiếu ảnh trong mobile/assets`,
        );
      } else {
        assert.match(image.imageUrl, /^https:\/\/placehold\.co\//);
        assert.equal(image.sourceImageUrl, null);
        assert.equal(image.licenseOrPermission, null);
        assert.equal(image.status, "placeholder-no-matching-official-image");
        assert.ok(seed.includes(image.imageUrl));
      }
    }

    assert.deepEqual(
      imageSources.images.map(({ slug }) => slug).sort(),
      [
        "a-1-skyraider",
        "blu-82",
        "bom-cbu-55",
        "chuong-cop-con-dao",
        "f-5a",
        "huy-hieu-beiheren",
        "huy-hieu-sos",
        "m48-patton",
        "may-bay-a-37b",
        "may-chem",
        "phao-155mm",
        "thu-phan-khac-hy",
        "thu-xuan-thanh",
        "chu-de-che-do-lao-tu",
        "chu-de-dien-bien-phu-cauchetier",
        "chu-de-goro-nakamura",
        "chu-de-hau-qua-da-cam",
        "chu-de-hoi-niem",
        "chu-de-ishikawa-bunyo",
        "chu-de-khat-vong-hoa-binh",
        "chu-de-mien-bac-1965-felix-greene",
        "chu-de-nhung-su-that-lich-su",
        "chu-de-the-gioi-ung-ho",
        "chu-de-toi-ac-chien-tranh",
        "uh-1-huey",
      ].sort(),
    );
  });
});

describe("synthetic demo seed", () => {
  it("publishes only clearly named sample artifacts with placeholder images", () => {
    const artifactRows = [
      ...demoSeed.matchAll(
        /\('([^']+)', '[^']+', '([^']+)', '[^']+', (TRUE|FALSE)\)/g,
      ),
    ];

    assert.equal(artifactRows.length, 8);
    assert.ok(
      artifactRows.every(
        ([, slug, imageUrl, published]) =>
          slug.startsWith("demo-") &&
          imageUrl.startsWith("https://placehold.co/") &&
          published === "TRUE",
      ),
    );
    assert.doesNotMatch(demoSeed, /ON CONFLICT \(slug\) DO UPDATE/);
    assert.doesNotMatch(
      demoSeed,
      /ON CONFLICT \(artifact_id, language_code\) DO UPDATE/,
    );
    assert.match(demoSeed, /ON CONFLICT \(slug\) DO NOTHING/);
    assert.doesNotMatch(demoSeed, /baotanghochiminh\.vn/);
  });

  it("provides all five languages for every sample artifact", () => {
    const entries = [
      ...demoSeed.matchAll(
        /^\s*\('([a-z0-9-]+)', '(vi|en|zh|ja|ko)',/gm,
      ),
    ].map(([, slug, language]) => ({ slug, language }));
    const slugs = [...new Set(entries.map(({ slug }) => slug))];

    assert.equal(slugs.length, 8);
    assert.equal(entries.length, 8 * supportedLanguages.length);
    for (const slug of slugs) {
      assert.ok(slug.startsWith("demo-"));
      assert.deepEqual(
        entries
          .filter((entry) => entry.slug === slug)
          .map(({ language }) => language)
          .sort(),
        [...supportedLanguages].sort(),
      );
    }
    assert.match(demoSeed, /ON CONFLICT \(artifact_id, language_code\) DO NOTHING/);
  });
});
