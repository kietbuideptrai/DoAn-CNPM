import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";

// Demo không cần database thật: đặt biến giả TRƯỚC khi import app/pool.
process.env.DATABASE_URL ??=
  "postgres://demo:demo@127.0.0.1:5432/studyhub_poi_demo";
process.env.ADMIN_JWT_SECRET ??= "demo-only-secret-do-not-use-in-production";

interface PoiRow {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  created_at: Date;
}

interface PoiResponse {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  created_at: string;
}

interface NearbyResponse {
  center: { latitude: number; longitude: number };
  radius_meters: number;
  count: number;
  pois: Array<PoiResponse & { distance_meters: number }>;
  excluded_id: string | null;
}

type QueryResult = {
  rows: PoiRow[];
  rowCount?: number | null;
};

type DemoQuery = (
  sql: string,
  values?: unknown[],
) => Promise<QueryResult>;

const stored: PoiRow[] = [];

// "Database trong bộ nhớ" chỉ hiện thực các câu SQL mà API POI dùng tới.
const demoQuery: DemoQuery = async (sql, values = []) => {
  if (sql.startsWith("INSERT INTO pois")) {
    const row: PoiRow = {
      id: randomUUID(),
      name: String(values[0]),
      latitude: Number(values[1]),
      longitude: Number(values[2]),
      radius_meters: Number(values[3]),
      created_at: new Date(),
    };
    stored.push(row);
    return { rows: [row], rowCount: 1 };
  }

  if (sql.includes("FROM pois WHERE id = $1")) {
    const row = stored.find((candidate) => candidate.id === values[0]);
    return { rows: row ? [row] : [], rowCount: row ? 1 : 0 };
  }

  if (sql.includes("FROM pois")) {
    const lastValue = values[values.length - 1];
    const excludeId = typeof lastValue === "string" ? lastValue : undefined;
    const longitudeValues = values.slice(
      2,
      excludeId ? values.length - 1 : values.length,
    ) as number[];
    const minLatitude = Number(values[0]);
    const maxLatitude = Number(values[1]);

    const rows = stored.filter((row) => {
      if (row.latitude < minLatitude || row.latitude > maxLatitude) {
        return false;
      }
      if (excludeId && row.id === excludeId) {
        return false;
      }
      return longitudeValues.some(
        (_value, index) =>
          index % 2 === 0 &&
          row.longitude >= Number(longitudeValues[index]) &&
          row.longitude <= Number(longitudeValues[index + 1]),
      );
    });
    return { rows, rowCount: rows.length };
  }

  throw new Error(`Demo chưa hỗ trợ câu SQL này: ${sql}`);
};

async function main(): Promise<void> {
  const [{ app }, { pool }, { signAdminToken }] = await Promise.all([
    import("../src/app"),
    import("../src/db/pool"),
    import("../src/services/admin-auth"),
  ]);
  (pool as unknown as { query: DemoQuery }).query = demoQuery;

  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const token = signAdminToken({
    sub: "11111111-1111-4111-8111-111111111111",
    email: "demo@studyhub.local",
  });

  async function api<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${baseUrl}${path}`, init);
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`${response.status} ${text}`);
    }
    return text ? (JSON.parse(text) as T) : (undefined as T);
  }

  const createPoi = (name: string, latitude: number, longitude: number) =>
    api<PoiResponse>("/api/admin/pois", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
        latitude,
        longitude,
        radius_meters: 1_000,
      }),
    });

  try {
    console.log("=== DEMO POI: bán kính 1 km ===\n");

    const center = await createPoi(
      "Bảo tàng Chứng tích Chiến tranh",
      10.7843,
      106.6745,
    );
    console.log("1) Tạo POI trung tâm (bán kính 1000 m):");
    console.log(`   ${center.name} | id=${center.id}`);
    console.log(`   tọa độ: ${center.latitude}, ${center.longitude}`);

    const neighbours = [
      ["Quán cà phê (cách ~300 m)", 10.78701, 106.6745],
      ["Cổng Võ Văn Tần (cách ~700 m)", 10.7843, 106.6809],
      ["Quầy vé (cách ~950 m)", 10.77571, 106.6745],
      ["Bệnh viện (cách ~1,5 km)", 10.79786, 106.6745],
    ] as const;

    console.log("\n2) Tạo thêm 4 POI ở các khoảng cách khác nhau:");
    for (const [name, latitude, longitude] of neighbours) {
      const created = await createPoi(name, latitude, longitude);
      console.log(`   + ${created.name}`);
    }

    const aroundCenter = await api<NearbyResponse>(
      `/api/pois/${center.id}/nearby`,
    );
    console.log("\n3) GET /api/pois/<id>/nearby — dùng bán kính của POI trung tâm");
    console.log(`   count = ${aroundCenter.count} POI trong vòng 1 km`);
    console.log("   " + "─".repeat(52));
    console.log(
      "   " +
        "Tên POI".padEnd(38) +
        "Khoảng cách (m)".padStart(14),
    );
    console.log("   " + "─".repeat(52));
    for (const poi of aroundCenter.pois) {
      console.log(
        "   " +
          poi.name.slice(0, 37).padEnd(38) +
          poi.distance_meters.toFixed(2).padStart(14),
      );
    }
    console.log("   " + "─".repeat(52));

    const aroundCoordinates = await api<NearbyResponse>(
      "/api/pois/nearby?lat=10.7843&lng=106.6745&radius_meters=1000",
    );
    console.log(
      "\n4) GET /api/pois/nearby?lat=...&lng=...&radius_meters=1000",
    );
    console.log(
      `   count = ${aroundCoordinates.count} (bao gồm cả POI trung tâm ở 0 m)`,
    );
    console.log(
      "\nResponse JSON:\n" +
        JSON.stringify(aroundCenter, null, 2).split("\n").join("\n   "),
    );
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await pool.end();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
