import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ANALYTICS_SEED_ARTIFACT_SLUGS,
  ANALYTICS_SEED_DAY_COUNT,
  ANALYTICS_SEED_VISITOR_COUNT,
  buildAnalyticsSeedRows,
} from "./analytics-seed";

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

function zonedDate(value: string): string {
  return new Date(new Date(value).getTime() + 7 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

describe("analytics seed generation", () => {
  it("is deterministic for the same reference date", () => {
    const now = new Date("2026-11-29T17:00:00.000Z");
    assert.deepEqual(buildAnalyticsSeedRows(now), buildAnalyticsSeedRows(now));
  });

  it("creates 30 complete zoned days with bounded traffic", () => {
    const rows = buildAnalyticsSeedRows(new Date("2026-11-29T17:00:00.000Z"));
    const daily = new Map<
      string,
      { views: number; visitors: Set<string> }
    >();

    for (const row of rows) {
      assert.match(row.visitor_id, UUID_V4_PATTERN);
      const date = zonedDate(row.viewed_at);
      const day = daily.get(date) ?? { views: 0, visitors: new Set<string>() };
      day.views += 1;
      day.visitors.add(row.visitor_id);
      daily.set(date, day);
    }

    assert.deepEqual([...daily.keys()], [
      "2026-11-01",
      "2026-11-02",
      "2026-11-03",
      "2026-11-04",
      "2026-11-05",
      "2026-11-06",
      "2026-11-07",
      "2026-11-08",
      "2026-11-09",
      "2026-11-10",
      "2026-11-11",
      "2026-11-12",
      "2026-11-13",
      "2026-11-14",
      "2026-11-15",
      "2026-11-16",
      "2026-11-17",
      "2026-11-18",
      "2026-11-19",
      "2026-11-20",
      "2026-11-21",
      "2026-11-22",
      "2026-11-23",
      "2026-11-24",
      "2026-11-25",
      "2026-11-26",
      "2026-11-27",
      "2026-11-28",
      "2026-11-29",
      "2026-11-30",
    ]);
    assert.equal(daily.size, ANALYTICS_SEED_DAY_COUNT);

    for (const { views, visitors } of daily.values()) {
      assert.ok(views >= 20 && views <= 80);
      assert.ok(visitors.size >= 10 && visitors.size <= 40);
      assert.ok(visitors.size <= views);
    }
  });

  it("uses only supported paths and matching artifact slugs", () => {
    const rows = buildAnalyticsSeedRows(new Date("2026-11-29T17:00:00.000Z"));
    const fixedPaths = new Set(["/", "/artifacts", "/map"]);

    for (const row of rows) {
      if (row.artifact_slug !== null) {
        assert.ok(
          (ANALYTICS_SEED_ARTIFACT_SLUGS as readonly string[]).includes(
            row.artifact_slug,
          ),
        );
        assert.equal(row.path, `/artifacts/${row.artifact_slug}`);
      } else {
        assert.ok(fixedPaths.has(row.path));
      }
    }

    assert.ok(
      new Set(rows.map((row) => row.visitor_id)).size <=
        ANALYTICS_SEED_VISITOR_COUNT,
    );
  });
});
