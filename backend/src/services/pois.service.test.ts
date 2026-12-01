import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createPoi,
  findNearbyPois,
  getPoiById,
  type PoiQuery,
} from "./pois.service";

const POI_ID = "11111111-1111-4111-8111-111111111111";
const CREATED_AT = new Date("2026-12-01T00:00:00.000Z");

interface Call {
  sql: string;
  values?: unknown[];
}

function queryWith(
  rows: unknown[],
  calls?: Call[],
): PoiQuery {
  return {
    query: async (sql: string, values?: unknown[]) => {
      calls?.push({ sql, values });
      return { rows, rowCount: rows.length };
    },
  } as PoiQuery;
}

function poiRow(
  id: string,
  latitude: string,
  longitude: string,
  radiusMeters = "1000",
) {
  return {
    id,
    name: `POI ${id}`,
    latitude,
    longitude,
    radius_meters: radiusMeters,
    created_at: CREATED_AT,
  };
}

describe("POI service", () => {
  it("creates a POI with its radius", async () => {
    const calls: Call[] = [];
    const query = queryWith([poiRow(POI_ID, "10", "106", "1000")], calls);

    const created = await createPoi(
      {
        name: "Bảo tàng",
        latitude: 10,
        longitude: 106,
        radius_meters: 1_000,
      },
      query,
    );

    assert.deepEqual(created, {
      id: POI_ID,
      name: `POI ${POI_ID}`,
      latitude: 10,
      longitude: 106,
      radius_meters: 1_000,
      created_at: CREATED_AT,
    });
    assert.match(calls[0].sql, /INSERT INTO pois \(name, latitude, longitude, radius_meters\)/);
    assert.match(calls[0].sql, /RETURNING id, name, latitude, longitude, radius_meters, created_at/);
    assert.deepEqual(calls[0].values, ["Bảo tàng", 10, 106, 1_000]);
  });

  it("gets a POI by id or returns undefined", async () => {
    assert.equal(await getPoiById(POI_ID, queryWith([])), undefined);
    const found = await getPoiById(
      POI_ID,
      queryWith([poiRow(POI_ID, "10.5", "106.5", "250")]),
    );
    assert.equal(found?.latitude, 10.5);
    assert.equal(found?.radius_meters, 250);
  });

  it("counts only POIs inside the radius, ordered by distance", async () => {
    const calls: Call[] = [];
    const query = queryWith(
      [
        poiRow("c", "10.02", "106"),
        poiRow("b", "10.005", "106"),
        poiRow("a", "10", "106"),
      ],
      calls,
    );

    const result = await findNearbyPois(
      { latitude: 10, longitude: 106, radius_meters: 1_000 },
      query,
    );

    assert.equal(result.count, 2);
    assert.deepEqual(result.pois.map((poi) => poi.id), ["a", "b"]);
    assert.ok(result.pois[1].distance_meters > 550);
    assert.ok(result.pois[1].distance_meters < 560);
    assert.deepEqual(result.center, { latitude: 10, longitude: 106 });
    assert.equal(result.radius_meters, 1_000);
    assert.equal(result.excluded_id, null);
    assert.match(calls[0].sql, /latitude BETWEEN \$1 AND \$2/);
    assert.match(calls[0].sql, /longitude BETWEEN \$3 AND \$4/);
  });

  it("excludes the center POI when an id is supplied", async () => {
    const calls: Call[] = [];
    const query = queryWith(
      [poiRow(POI_ID, "10", "106"), poiRow("other", "10.005", "106")],
      calls,
    );

    const result = await findNearbyPois(
      {
        latitude: 10,
        longitude: 106,
        radius_meters: 1_000,
        exclude_id: POI_ID,
      },
      query,
    );

    assert.equal(result.count, 1);
    assert.equal(result.pois[0].id, "other");
    assert.equal(result.excluded_id, POI_ID);
    assert.match(calls[0].sql, /AND id <> \$5/);
    assert.equal(calls[0].values?.[4], POI_ID);
  });

  it("queries both longitude ranges when the circle crosses 180 degrees", async () => {
    const calls: Call[] = [];
    const query = queryWith([], calls);

    await findNearbyPois(
      { latitude: 0, longitude: 179.999, radius_meters: 1_000 },
      query,
    );

    assert.match(calls[0].sql, /longitude BETWEEN \$3 AND \$4 OR longitude BETWEEN \$5 AND \$6/);
    assert.equal(calls[0].values?.length, 6);
  });
});
