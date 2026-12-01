import { geoBounds, haversineDistanceMeters, type GeoPoint } from "./poi-distance";
import type { NearbySearch, PoiInput } from "./poi.validation";

export interface PoiQuery {
  query<T = unknown>(
    sql: string,
    values?: unknown[],
  ): Promise<{ rows: T[]; rowCount?: number | null }>;
}

export interface PoiRecord {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  created_at: Date | string;
}

export interface NearbyPoi extends PoiRecord {
  distance_meters: number;
}

export interface NearbyPoisResponse {
  center: GeoPoint;
  radius_meters: number;
  count: number;
  pois: NearbyPoi[];
  excluded_id: string | null;
}

interface PoiRow {
  id: string;
  name: string;
  latitude: unknown;
  longitude: unknown;
  radius_meters: unknown;
  created_at: Date | string;
}

const POI_COLUMNS = "id, name, latitude, longitude, radius_meters, created_at";

function toPoi(row: PoiRow): PoiRecord {
  return {
    id: row.id,
    name: row.name,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    radius_meters: Number(row.radius_meters),
    created_at: row.created_at,
  };
}

export async function createPoi(
  input: PoiInput,
  query: PoiQuery,
): Promise<PoiRecord> {
  const result = await query.query<PoiRow>(
    `INSERT INTO pois (name, latitude, longitude, radius_meters)
     VALUES ($1, $2, $3, $4)
     RETURNING ${POI_COLUMNS}`,
    [input.name, input.latitude, input.longitude, input.radius_meters],
  );
  if (!result.rows[0]) {
    throw new Error("Không tạo được POI");
  }
  return toPoi(result.rows[0]);
}

export async function getPoiById(
  id: string,
  query: PoiQuery,
): Promise<PoiRecord | undefined> {
  const result = await query.query<PoiRow>(
    `SELECT ${POI_COLUMNS} FROM pois WHERE id = $1`,
    [id],
  );
  const row = result.rows[0];
  return row ? toPoi(row) : undefined;
}

/**
 * Đếm các POI nằm trong bán kính quanh một tọa độ. POI trung tâm bị loại
 * (nếu có `exclude_id`) để `count` phản ánh số POI khác ở xung quanh.
 */
export async function findNearbyPois(
  search: NearbySearch,
  query: PoiQuery,
): Promise<NearbyPoisResponse> {
  const bounds = geoBounds(search, search.radius_meters);
  const values: unknown[] = [
    bounds.minLatitude,
    bounds.maxLatitude,
    ...bounds.longitudeRanges.flatMap((range) => [range.min, range.max]),
  ];
  const longitudeConditions = bounds.longitudeRanges
    .map(
      (_range, index) =>
        `longitude BETWEEN $${3 + index * 2} AND $${4 + index * 2}`,
    )
    .join(" OR ");
  let excludeCondition = "";
  if (search.exclude_id) {
    values.push(search.exclude_id);
    excludeCondition = `AND id <> $${values.length}`;
  }

  const result = await query.query<PoiRow>(
    `SELECT ${POI_COLUMNS}
     FROM pois
     WHERE latitude BETWEEN $1 AND $2
       AND (${longitudeConditions})
       ${excludeCondition}
     ORDER BY latitude, longitude`,
    values,
  );

  const center: GeoPoint = {
    latitude: search.latitude,
    longitude: search.longitude,
  };
  const pois = result.rows
    .map(toPoi)
    .filter((poi) => poi.id !== search.exclude_id)
    .flatMap((poi) => {
      const distance = haversineDistanceMeters(center, poi);
      return distance <= search.radius_meters
        ? [
            {
              ...poi,
              distance_meters: Math.round(distance * 100) / 100,
            },
          ]
        : [];
    })
    .sort(
      (left, right) =>
        left.distance_meters - right.distance_meters ||
        left.id.localeCompare(right.id),
    );

  return {
    center,
    radius_meters: search.radius_meters,
    count: pois.length,
    pois,
    excluded_id: search.exclude_id ?? null,
  };
}
