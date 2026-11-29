import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { pool } from "../db/pool";
import { getMuseumMap, getMuseumZones } from "./museum-map.service";

type QueryStub = (sql: string, values?: unknown[]) => Promise<{ rows: unknown[] }>;

const originalQueryDescriptor = Object.getOwnPropertyDescriptor(pool, "query");

function stubQuery(stub: QueryStub): void {
  Object.defineProperty(pool, "query", {
    configurable: true,
    writable: true,
    value: stub,
  });
}

afterEach(() => {
  if (originalQueryDescriptor) {
    Object.defineProperty(pool, "query", originalQueryDescriptor);
    return;
  }
  delete (pool as unknown as Record<string, unknown>).query;
});

const zoneRows = [
  {
    id: "zone-10",
    floor_id: "ground_floor",
    zone_number: "10",
    name: "Thế giới ủng hộ Việt Nam kháng chiến",
    short_name: "Khu 10",
    description: "Khu vực chính bên trong Tầng Trệt",
    title_vi: "Thế giới ủng hộ Việt Nam kháng chiến",
    title_en: "The world supports Vietnam in its resistance",
    location_note: "Khu vực chính bên trong Tầng Trệt",
    kind: "gallery",
    x: "350.00",
    y: "180.00",
    width: "520.00",
    height: "240.00",
    color: "#C8453B",
    sort_order: "10",
  },
];

const floorRows = [
  {
    id: "ground_floor",
    name_vi: "Tầng Trệt",
    name_en: "Ground Floor",
    flow_direction_vi: "",
    flow_direction_en: "",
    sort_order: "1",
  },
];

const entranceRows = [
  {
    id: "vo-van-tan",
    type_vi: "Lối vào & Lối ra",
    type_en: "Entrance & Exit",
    street: "Đ. Võ Văn Tần",
    nearby_vi: ["Quầy vé"],
    nearby_en: ["Ticket booth"],
    sort_order: "1",
  },
];

const facilityRows = [
  {
    id: "ground-ticket",
    floor_id: "ground_floor",
    name_vi: "Quầy vé",
    name_en: "Ticket booth",
    location_note_vi: "Gần cổng Võ Văn Tần",
    location_note_en: "Near the Võ Văn Tần gate",
    sort_order: "1",
  },
];

describe("museum map service", () => {
  it("returns zones ordered by sort_order with numeric coordinates", async () => {
    stubQuery(async (sql) => {
      assert.match(sql, /FROM museum_zones/);
      assert.match(sql, /ORDER BY sort_order, id/);
      return { rows: zoneRows };
    });

    const zones = await getMuseumZones();

    assert.equal(zones.length, 1);
    assert.deepEqual(zones[0], {
      id: "zone-10",
      floor_id: "ground_floor",
      zone_number: 10,
      name: "Thế giới ủng hộ Việt Nam kháng chiến",
      short_name: "Khu 10",
      description: "Khu vực chính bên trong Tầng Trệt",
      title_vi: "Thế giới ủng hộ Việt Nam kháng chiến",
      title_en: "The world supports Vietnam in its resistance",
      location_note: "Khu vực chính bên trong Tầng Trệt",
      kind: "gallery",
      x: 350,
      y: 180,
      width: 520,
      height: 240,
      color: "#C8453B",
      sort_order: 10,
    });
  });

  it("splits published artifacts into placed and unplaced lists", async () => {
    const queries: Array<{ sql: string; values?: unknown[] }> = [];

    stubQuery(async (sql, values) => {
      queries.push({ sql, values });
      if (sql.includes("FROM museum_floors")) {
        return { rows: floorRows };
      }
      if (sql.includes("FROM museum_entrances")) {
        return { rows: entranceRows };
      }
      if (sql.includes("FROM museum_facilities")) {
        return { rows: facilityRows };
      }
      if (sql.includes("FROM museum_zones")) {
        return { rows: zoneRows };
      }
      if (sql.includes("artifact.zone_id IS NOT NULL")) {
        return {
          rows: [
            {
              slug: "a-1-skyraider",
              title: "A-1スカイレイダー攻撃機",
              summary: "Máy bay cường kích.",
              image_url: "https://example.test/a-1.jpg",
              zone_id: "zone-13",
              map_x: "330.00",
              map_y: "505.00",
            },
          ],
        };
      }
      if (sql.includes("artifact.zone_id IS NULL")) {
        return {
          rows: [
            {
              slug: "chua-co-toa-do",
              title: "Hiện vật chưa có vị trí",
              image_url: "https://example.test/unplaced.jpg",
            },
          ],
        };
      }
      throw new Error(`Unexpected query: ${sql}`);
    });

    const result = await getMuseumMap("ja");

    assert.deepEqual(result.floors, [
      {
        id: "ground_floor",
        name_vi: "Tầng Trệt",
        name_en: "Ground Floor",
        flow_direction_vi: "",
        flow_direction_en: "",
        sort_order: 1,
      },
    ]);
    assert.deepEqual(result.entrances[0].nearby_vi, ["Quầy vé"]);
    assert.deepEqual(result.facilities[0], {
      id: "ground-ticket",
      floor_id: "ground_floor",
      name_vi: "Quầy vé",
      name_en: "Ticket booth",
      location_note_vi: "Gần cổng Võ Văn Tần",
      location_note_en: "Near the Võ Văn Tần gate",
      sort_order: 1,
    });
    assert.deepEqual(result.zones.map((zone) => zone.id), ["zone-10"]);
    assert.deepEqual(result.artifacts, [
      {
        slug: "a-1-skyraider",
        title: "A-1スカイレイダー攻撃機",
        summary: "Máy bay cường kích.",
        image_url: "https://example.test/a-1.jpg",
        zone_id: "zone-13",
        x: 330,
        y: 505,
      },
    ]);
    assert.deepEqual(result.unplaced_artifacts, [
      {
        slug: "chua-co-toa-do",
        title: "Hiện vật chưa có vị trí",
        image_url: "https://example.test/unplaced.jpg",
      },
    ]);

    const artifactQueries = queries.filter((query) =>
      query.sql.includes("artifact.is_published = TRUE"),
    );
    assert.equal(artifactQueries.length, 2);
    assert.ok(
      artifactQueries.every((query) => query.values?.[0] === "ja"),
      "both artifact queries must use the requested language",
    );
  });
});
