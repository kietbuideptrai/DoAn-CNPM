import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HttpError } from "../middleware/errors";
import {
  createAdminArtifact,
  deleteAdminArtifact,
  getAdminArtifact,
  listAdminArtifacts,
  saveAdminArtifactTranslation,
  updateAdminArtifact,
  type AdminArtifactsQuery,
} from "./admin-artifacts.service";
import type { AdminArtifactFields } from "./admin-artifacts.validation";

const ARTIFACT_ID = "11111111-1111-4111-8111-111111111111";
const FIELDS: AdminArtifactFields = {
  name: "Hiện vật thử nghiệm",
  slug: "hien-vat-thu-nghiem",
  category: "Phương tiện",
  image_url: "https://example.test/artifact.jpg",
  zone_id: "zone-13",
  map_x: 330,
  map_y: 505,
};

type QueryStub = (
  sql: string,
  values?: unknown[],
) => Promise<{ rows: unknown[]; rowCount?: number | null }>;

function queryReturning(
  rows: unknown[] = [],
  rowCount: number | null = 1,
): AdminArtifactsQuery {
  return {
    query: async () => ({ rows, rowCount }),
  } as AdminArtifactsQuery;
}

function queryThrowing(error: unknown): AdminArtifactsQuery {
  return {
    query: async () => {
      throw error;
    },
  } as AdminArtifactsQuery;
}

function isHttpError(statusCode: number): (error: unknown) => boolean {
  return (error) =>
    error instanceof HttpError && error.statusCode === statusCode;
}

describe("admin artifact service", () => {
  it("creates artifacts as unpublished drafts", async () => {
    let statement = "";
    let values: unknown[] = [];
    const query = {
      query: async (sql: string, params?: unknown[]) => {
        statement = sql;
        values = params ?? [];
        return { rows: [{ id: ARTIFACT_ID }], rowCount: 1 };
      },
    } as AdminArtifactsQuery;

    const created = await createAdminArtifact(FIELDS, query);

    assert.deepEqual(created, { id: ARTIFACT_ID });
    assert.match(statement, /image_url, is_published, zone_id, map_x, map_y/);
    assert.match(statement, /VALUES \(\$1, \$2, \$3, \$4, FALSE, \$5, \$6, \$7\)/);
    assert.deepEqual(values, [
      FIELDS.name,
      FIELDS.slug,
      FIELDS.category,
      FIELDS.image_url,
      FIELDS.zone_id,
      FIELDS.map_x,
      FIELDS.map_y,
    ]);
  });

  it("maps duplicate slugs, invalid zones and invalid coordinate pairs", async () => {
    const duplicate = Object.assign(new Error("duplicate details"), {
      code: "23505",
    });
    const invalidZone = Object.assign(new Error("foreign key details"), {
      code: "23503",
    });
    const invalidCoordinates = Object.assign(new Error("check details"), {
      code: "23514",
      constraint: "artifacts_map_position_check",
    });

    await assert.rejects(
      createAdminArtifact(FIELDS, queryThrowing(duplicate)),
      isHttpError(409),
    );
    await assert.rejects(
      createAdminArtifact(FIELDS, queryThrowing(invalidZone)),
      isHttpError(400),
    );
    await assert.rejects(
      createAdminArtifact(FIELDS, queryThrowing(invalidCoordinates)),
      isHttpError(400),
    );
  });

  it("updates one coordinate without requiring the other in the request", async () => {
    let statement = "";
    let values: unknown[] = [];
    const query = {
      query: async (sql: string, params?: unknown[]) => {
        statement = sql;
        values = params ?? [];
        return { rows: [], rowCount: 1 };
      },
    } as AdminArtifactsQuery;

    await updateAdminArtifact(ARTIFACT_ID, { map_x: 120 }, query);

    assert.match(statement, /SET map_x = \$1, updated_at = NOW\(\)/);
    assert.doesNotMatch(statement, /map_y =/);
    assert.deepEqual(values, [120, ARTIFACT_ID]);
  });

  it("maps update constraint and missing-row failures", async () => {
    const invalidCoordinates = Object.assign(new Error("check details"), {
      code: "23514",
      constraint: "artifacts_map_position_check",
    });

    await assert.rejects(
      updateAdminArtifact(
        ARTIFACT_ID,
        { map_y: null },
        queryThrowing(invalidCoordinates),
      ),
      isHttpError(400),
    );
    await assert.rejects(
      updateAdminArtifact(ARTIFACT_ID, { map_y: null }, queryReturning([], 0)),
      isHttpError(404),
    );
  });

  it("does not hide unexpected database errors", async () => {
    const failure = new Error("connection details");
    await assert.rejects(
      createAdminArtifact(FIELDS, queryThrowing(failure)),
      (error) => error === failure,
    );
  });

  it("normalizes list coordinates and detail translation defaults", async () => {
    const row = {
      id: ARTIFACT_ID,
      name: FIELDS.name,
      slug: FIELDS.slug,
      category: FIELDS.category,
      image_url: FIELDS.image_url,
      is_published: false,
      zone_id: null,
      map_x: "120.50",
      map_y: null,
      translations: null,
    };

    const list = await listAdminArtifacts(queryReturning([row]));
    assert.equal(list[0].map_x, 120.5);
    assert.equal(list[0].map_y, null);

    const detail = await getAdminArtifact(ARTIFACT_ID, queryReturning([row]));
    assert.deepEqual(detail?.translations, []);
    assert.equal(detail?.map_x, 120.5);
  });

  it("returns 404 when deleting or translating a missing artifact", async () => {
    await assert.rejects(
      deleteAdminArtifact(ARTIFACT_ID, queryReturning([], 0)),
      isHttpError(404),
    );
    await assert.rejects(
      saveAdminArtifactTranslation(
        ARTIFACT_ID,
        "vi",
        { title: "Tiêu đề", summary: "Mô tả", content: "Nội dung" },
        queryReturning([], 0),
      ),
      isHttpError(404),
    );
  });

  it("upserts a translation for an existing artifact", async () => {
    const statements: string[] = [];
    const query = {
      query: async (sql: string) => {
        statements.push(sql);
        return { rows: [{ id: ARTIFACT_ID }], rowCount: 1 };
      },
    } as unknown as AdminArtifactsQuery;

    await saveAdminArtifactTranslation(
      ARTIFACT_ID,
      "vi",
      { title: "Tiêu đề", summary: "Mô tả", content: "Nội dung" },
      query,
    );

    assert.equal(statements.length, 2);
    assert.match(statements[0], /SELECT id FROM artifacts WHERE id = \$1/);
    assert.match(statements[1], /ON CONFLICT \(artifact_id, language_code\) DO UPDATE/);
  });
});
