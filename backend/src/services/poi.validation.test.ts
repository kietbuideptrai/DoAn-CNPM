import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HttpError } from "../middleware/errors";
import {
  parseNearbySearch,
  parsePoiId,
  parsePoiInput,
} from "./poi.validation";

function assertBadRequest(action: () => unknown): void {
  assert.throws(
    action,
    (error: unknown) => error instanceof HttpError && error.statusCode === 400,
  );
}

function assertNotFound(action: () => unknown): void {
  assert.throws(
    action,
    (error: unknown) => error instanceof HttpError && error.statusCode === 404,
  );
}

describe("POI input", () => {
  it("defaults the radius to 1 km and parses numeric strings", () => {
    assert.deepEqual(
      parsePoiInput({
        name: "  Bảo tàng Chứng tích Chiến tranh  ",
        latitude: "10.7843",
        longitude: "106.6745",
      }),
      {
        name: "Bảo tàng Chứng tích Chiến tranh",
        latitude: 10.7843,
        longitude: 106.6745,
        radius_meters: 1_000,
      },
    );
  });

  it("accepts an explicit radius", () => {
    assert.equal(
      parsePoiInput({
        name: "POI",
        latitude: 10,
        longitude: 106,
        radius_meters: "500.5",
      }).radius_meters,
      500.5,
    );
  });

  it("rejects invalid names, coordinates and radii", () => {
    const base = { name: "POI", latitude: 10, longitude: 106 };
    assertBadRequest(() => parsePoiInput(null));
    assertBadRequest(() => parsePoiInput([]));
    assertBadRequest(() => parsePoiInput({ ...base, name: "  " }));
    assertBadRequest(() => parsePoiInput({ ...base, latitude: 91 }));
    assertBadRequest(() => parsePoiInput({ ...base, longitude: -181 }));
    assertBadRequest(() => parsePoiInput({ ...base, latitude: null }));
    assertBadRequest(() => parsePoiInput({ ...base, radius_meters: 0 }));
    assertBadRequest(() => parsePoiInput({ ...base, radius_meters: 100_001 }));
    assertBadRequest(() => parsePoiInput({ ...base, radius_meters: "abc" }));
    assertBadRequest(() => parsePoiInput({ ...base, radius_meters: null }));
  });

  it("parses nearby search parameters with a 1 km default", () => {
    assert.deepEqual(parseNearbySearch({ lat: "10.5", lng: 106.25 }), {
      latitude: 10.5,
      longitude: 106.25,
      radius_meters: 1_000,
    });
    assertBadRequest(() => parseNearbySearch({ lat: 10 }));
    assertBadRequest(() => parseNearbySearch({ lat: 10, lng: 106, radius_meters: -1 }));
  });

  it("only accepts UUIDs for POI ids", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    assert.equal(parsePoiId(id), id);
    assertNotFound(() => parsePoiId("not-a-uuid"));
    assertNotFound(() => parsePoiId(undefined));
  });
});
