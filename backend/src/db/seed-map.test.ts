import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const seed = readFileSync(join(process.cwd(), "src/db/seed-map.sql"), "utf8");
const migration = readFileSync(
  join(process.cwd(), "src/db/migrate-2026-11-30-three-floor-map.sql"),
  "utf8",
);

/** Tách VALUES (...) thành các field, hiểu được nháy kép và ARRAY[...]. */
function splitTuple(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  let inQuote = false;
  let depth = 0;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "'") {
      if (inQuote && text[index + 1] === "'") {
        current += "'";
        index += 1;
        continue;
      }
      inQuote = !inQuote;
      current += char;
      continue;
    }
    if (!inQuote && char === "[") {
      depth += 1;
    } else if (!inQuote && char === "]") {
      depth -= 1;
    } else if (char === "," && !inQuote && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  parts.push(current.trim());
  return parts;
}

function seedRows(table: string): string[][] {
  const start = seed.indexOf(`INSERT INTO ${table}`);
  assert.ok(start >= 0, `missing INSERT INTO ${table}`);
  const end = seed.indexOf("ON CONFLICT", start);
  assert.ok(end > start, `missing ON CONFLICT for ${table}`);
  const block = seed.slice(start, end);
  return [...block.matchAll(/^\s{2}\((.*)\),?$/gm)].map((match) =>
    splitTuple(match[1]),
  );
}

function unquote(value: string): string {
  return value.replace(/^'(.*)'$/s, "$1").replaceAll("''", "'");
}

function stringArray(value: string): string[] {
  const match = value.match(/^ARRAY\[(.*)\]$/s);
  assert.ok(match, `not an ARRAY literal: ${value}`);
  return match[1]
    .split(",")
    .map((item) => unquote(item.trim()))
    .filter((item) => item.length > 0);
}

const expectedFloorNames: Record<string, [string, string, number]> = {
  ground_floor: ["Tầng Trệt", "Ground Floor", 1],
  first_floor: ["Lầu 1", "First Floor", 2],
  second_floor: ["Lầu 2", "Second Floor", 3],
};

const expectedEntrances: Record<
  string,
  { type_vi: string; type_en: string; street: string; nearby_vi: string[] }
> = {
  "vo-van-tan": {
    type_vi: "Lối vào & Lối ra",
    type_en: "Entrance & Exit",
    street: "Đ. Võ Văn Tần",
    nearby_vi: ["Quầy vé", "Khu trưng bày ngoài trời (13)"],
  },
  "le-quy-don": {
    type_vi: "Lối ra",
    type_en: "Exit",
    street: "Đ. Lê Quý Đôn",
    nearby_vi: ["Quầy giải khát (Museum Coffee)", "Khu vực Tầng Trệt (10)"],
  },
};

const expectedZoneFloors: Record<string, [string, number]> = {
  "zone-1": ["second_floor", 1],
  "zone-2": ["second_floor", 2],
  "zone-3": ["second_floor", 3],
  "zone-4": ["second_floor", 4],
  "zone-5": ["second_floor", 5],
  "zone-6": ["first_floor", 6],
  "zone-7": ["first_floor", 7],
  "zone-8": ["first_floor", 8],
  "zone-9": ["first_floor", 9],
  "zone-10": ["ground_floor", 10],
  "zone-11": ["ground_floor", 11],
  "zone-12": ["ground_floor", 12],
  "zone-13": ["ground_floor", 13],
};

const expectedPositions: Record<string, [string, number, number]> = {
  "a-1-skyraider": ["zone-13", 330, 505],
  "f-5a": ["zone-13", 450, 505],
  "m48-patton": ["zone-13", 570, 505],
  "uh-1-huey": ["zone-13", 690, 505],
  "may-bay-a-37b": ["zone-13", 810, 505],
  "phao-155mm": ["zone-13", 910, 505],
  "blu-82": ["zone-13", 390, 550],
  "chuong-cop-con-dao": ["zone-12", 125, 260],
  "may-chem": ["zone-12", 125, 420],
  "huy-hieu-sos": ["zone-10", 450, 260],
  "huy-hieu-beiheren": ["zone-10", 620, 260],
  "bom-cbu-55": ["zone-10", 790, 260],
  "thu-phan-khac-hy": ["zone-10", 400, 230],
  "thu-xuan-thanh": ["zone-10", 400, 350],
  "chu-de-che-do-lao-tu": ["zone-12", 125, 340],
  "chu-de-dien-bien-phu-cauchetier": ["zone-1", 700, 110],
  "chu-de-goro-nakamura": ["zone-4", 420, 230],
  "chu-de-hau-qua-da-cam": ["zone-7", 800, 110],
  "chu-de-hoi-niem": ["zone-2", 800, 400],
  "chu-de-ishikawa-bunyo": ["zone-3", 420, 400],
  "chu-de-khat-vong-hoa-binh": ["zone-5", 800, 245],
  "chu-de-mien-bac-1965-felix-greene": ["zone-1", 900, 110],
  "chu-de-nhung-su-that-lich-su": ["zone-1", 800, 110],
  "chu-de-the-gioi-ung-ho": ["zone-10", 790, 350],
  "chu-de-toi-ac-chien-tranh": ["zone-6", 450, 400],
};

describe("three-floor museum map seed", () => {
  it("ships the migration for floors, entrances and facilities", () => {
    for (const table of [
      "museum_floors",
      "museum_entrances",
      "museum_facilities",
    ]) {
      assert.match(migration, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`));
    }
    assert.match(migration, /ADD COLUMN IF NOT EXISTS floor_id/);
    assert.match(migration, /ADD COLUMN IF NOT EXISTS zone_number/);
  });

  it("seeds three floors, two entrances and nine facilities", () => {
    const floors = seedRows("museum_floors");
    assert.equal(floors.length, 3);
    assert.ok(
      floors.some((row) => unquote(row[3]).includes("1 -> 5 -> 2 -> 3 -> 4")),
      "second floor must document its visit route",
    );
    assert.ok(
      floors.some((row) => unquote(row[4]).includes("6 -> 8 -> 7")),
      "first floor must document its visit route in English",
    );
    for (const row of floors) {
      const expected = expectedFloorNames[unquote(row[0])];
      assert.ok(expected, `unexpected floor ${row[0]}`);
      assert.equal(unquote(row[1]), expected[0]);
      assert.equal(unquote(row[2]), expected[1]);
      assert.equal(Number(row[5]), expected[2]);
    }

    const entrances = seedRows("museum_entrances");
    assert.deepEqual(
      entrances.map((row) => unquote(row[0])).sort(),
      Object.keys(expectedEntrances).sort(),
    );
    for (const row of entrances) {
      const expected = expectedEntrances[unquote(row[0])];
      assert.equal(unquote(row[1]), expected.type_vi);
      assert.equal(unquote(row[2]), expected.type_en);
      assert.equal(unquote(row[3]), expected.street);
      assert.deepEqual(stringArray(row[4]), expected.nearby_vi);
      assert.ok(stringArray(row[5]).length > 0);
    }

    const facilities = seedRows("museum_facilities");
    assert.equal(facilities.length, 9);
    assert.equal(new Set(facilities.map((row) => unquote(row[0]))).size, 9);
    const counts: Record<string, number> = {};
    for (const row of facilities) {
      const floorId = unquote(row[1]);
      counts[floorId] = (counts[floorId] ?? 0) + 1;
      assert.ok(unquote(row[2]).length > 0);
      assert.ok(unquote(row[3]).length > 0);
    }
    assert.deepEqual(counts, {
      ground_floor: 5,
      first_floor: 2,
      second_floor: 2,
    });
  });

  it("seeds thirteen numbered zones with valid coordinates and stays idempotent", () => {
    const rows = seedRows("museum_zones");

    assert.equal(rows.length, 13);
    assert.equal(seed.match(/ON CONFLICT \(id\) DO UPDATE SET/g)?.length, 4);

    for (const row of rows) {
      const id = unquote(row[0]);
      const expected = expectedZoneFloors[id];
      assert.ok(expected, `unexpected zone ${id}`);
      assert.equal(unquote(row[1]), expected[0]);
      assert.equal(Number(row[2]), expected[1]);
      assert.ok(unquote(row[3]).length > 0, `${id} has no name`);
      assert.equal(unquote(row[4]), `Khu ${expected[1]}`);
      assert.ok(unquote(row[6]).length > 0, `${id} has no Vietnamese title`);
      assert.ok(unquote(row[7]).length > 0, `${id} has no English title`);

      const [x, y, width, height] = [10, 11, 12, 13].map((index) =>
        Number(row[index]),
      );
      assert.ok(x >= 0 && x <= 1000, `${id} x out of range`);
      assert.ok(y >= 0 && y <= 600, `${id} y out of range`);
      assert.ok(width > 0 && x + width <= 1000, `${id} width out of range`);
      assert.ok(height > 0 && y + height <= 600, `${id} height out of range`);
    }
  });

  it("places the twenty-five entries inside their zones", () => {
    const block = seed.slice(
      seed.indexOf("UPDATE artifacts"),
      seed.indexOf("DELETE FROM museum_zones"),
    );
    const positions = [
      ...block.matchAll(
        /^\s{2}\('([a-z0-9-]+)', '(zone-\d+)', (\d+), (\d+)\)/gm,
      ),
    ].map((match) => ({
      slug: match[1],
      zoneId: match[2],
      x: Number(match[3]),
      y: Number(match[4]),
    }));

    assert.equal(positions.length, 25);
    const zoneRows = new Map(
      seedRows("museum_zones").map((row) => [
        unquote(row[0]),
        { x: Number(row[10]), y: Number(row[11]), width: Number(row[12]), height: Number(row[13]) },
      ]),
    );

    for (const position of positions) {
      assert.deepEqual(
        expectedPositions[position.slug],
        [position.zoneId, position.x, position.y],
        `${position.slug} differs from the expected position`,
      );
      const zone = zoneRows.get(position.zoneId);
      assert.ok(zone, `unknown zone ${position.zoneId}`);
      assert.ok(
        position.x >= zone.x &&
          position.x <= zone.x + zone.width &&
          position.y >= zone.y &&
          position.y <= zone.y + zone.height,
        `${position.slug} is outside ${position.zoneId}`,
      );
    }
    assert.match(seed, /WHERE artifacts\.slug = positions\.slug/u);
    assert.match(seed, /artifacts\.map_x IS NULL/u);
    assert.match(seed, /artifacts\.map_y IS NULL/u);
    assert.match(seed, /artifacts\.zone_id IN \('sanh'/u);
    assert.match(seed, /DELETE FROM museum_zones/u);
  });
});
