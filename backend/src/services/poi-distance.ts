const EARTH_RADIUS_METERS = 6_371_000;
const DEGREES_PER_RADIAN = 180 / Math.PI;

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface LongitudeRange {
  min: number;
  max: number;
}

export interface GeoBounds {
  minLatitude: number;
  maxLatitude: number;
  // Có thể có 2 đoạn khi bán kính cắt qua kinh tuyến 180°.
  longitudeRanges: LongitudeRange[];
}

function toRadians(degrees: number): number {
  return degrees / DEGREES_PER_RADIAN;
}

/** Khoảng cách mặt đất (m) giữa 2 tọa độ GPS theo công thức Haversine. */
export function haversineDistanceMeters(from: GeoPoint, to: GeoPoint): number {
  const deltaLatitude = toRadians(to.latitude - from.latitude);
  const deltaLongitude = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const halfChord =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(deltaLongitude / 2) ** 2;

  return (
    2 *
    EARTH_RADIUS_METERS *
    Math.asin(Math.min(1, Math.sqrt(halfChord)))
  );
}

/**
 * Hình chữ nhật bao quanh vòng tròn bán kính `radiusMeters`, dùng để lọc
 * sơ bộ bằng index trước khi tính khoảng cách chính xác bằng Haversine.
 */
export function geoBounds(center: GeoPoint, radiusMeters: number): GeoBounds {
  const angularRadius =
    (radiusMeters / EARTH_RADIUS_METERS) * DEGREES_PER_RADIAN;
  const latitudeDelta = Math.min(90, angularRadius);
  const cosine = Math.abs(Math.cos(toRadians(center.latitude)));
  const longitudeDelta =
    cosine < 1e-9 ? 180 : Math.min(180, angularRadius / cosine);

  const minLatitude = Math.max(-90, center.latitude - latitudeDelta);
  const maxLatitude = Math.min(90, center.latitude + latitudeDelta);
  const rawMinLongitude = center.longitude - longitudeDelta;
  const rawMaxLongitude = center.longitude + longitudeDelta;

  if (longitudeDelta >= 180) {
    return {
      minLatitude,
      maxLatitude,
      longitudeRanges: [{ min: -180, max: 180 }],
    };
  }
  if (rawMinLongitude < -180) {
    return {
      minLatitude,
      maxLatitude,
      longitudeRanges: [
        { min: -180, max: rawMaxLongitude },
        { min: rawMinLongitude + 360, max: 180 },
      ],
    };
  }
  if (rawMaxLongitude > 180) {
    return {
      minLatitude,
      maxLatitude,
      longitudeRanges: [
        { min: -180, max: rawMaxLongitude - 360 },
        { min: rawMinLongitude, max: 180 },
      ],
    };
  }

  return {
    minLatitude,
    maxLatitude,
    longitudeRanges: [{ min: rawMinLongitude, max: rawMaxLongitude }],
  };
}
