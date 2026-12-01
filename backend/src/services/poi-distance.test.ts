import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { geoBounds, haversineDistanceMeters } from "./poi-distance";

describe("POI distance helpers", () => {
  it("returns zero for identical points", () => {
    const point = { latitude: 10.7843, longitude: 106.6745 };
    assert.equal(haversineDistanceMeters(point, point), 0);
  });

  it("approximates one degree at the equator and is symmetric", () => {
    const origin = { latitude: 0, longitude: 0 };
    const oneDegreeEast = { latitude: 0, longitude: 1 };
    const distance = haversineDistanceMeters(origin, oneDegreeEast);
    assert.ok(distance > 111_000 && distance < 112_000, `Got ${distance}`);
    assert.equal(
      haversineDistanceMeters(oneDegreeEast, origin),
      distance,
    );
  });

  it("builds a 1 km bounding box around a point", () => {
    const bounds = geoBounds(
      { latitude: 10.7843, longitude: 106.6745 },
      1_000,
    );
    assert.equal(bounds.longitudeRanges.length, 1);
    assert.ok(bounds.minLatitude < 10.7843);
    assert.ok(bounds.maxLatitude > 10.7843);
    assert.ok(bounds.longitudeRanges[0].min < 106.6745);
    assert.ok(bounds.longitudeRanges[0].max > 106.6745);
    assert.ok(bounds.maxLatitude - bounds.minLatitude > 0.0178);
    assert.ok(bounds.maxLatitude - bounds.minLatitude < 0.0182);
  });

  it("splits longitude ranges at the antimeridian", () => {
    const bounds = geoBounds({ latitude: 0, longitude: 179.999 }, 1_000);
    assert.equal(bounds.longitudeRanges.length, 2);
    assert.equal(bounds.longitudeRanges[0].min, -180);
    assert.ok(bounds.longitudeRanges[0].max < -179.99);
    assert.ok(bounds.longitudeRanges[1].min > 179.99);
    assert.equal(bounds.longitudeRanges[1].max, 180);
  });

  it("uses the full longitude range near a pole", () => {
    const bounds = geoBounds({ latitude: 90, longitude: 0 }, 1_000);
    assert.deepEqual(bounds.longitudeRanges, [{ min: -180, max: 180 }]);
    assert.equal(bounds.minLatitude, 90 - 1_000 / 6_371_000 * 180 / Math.PI);
  });
});
