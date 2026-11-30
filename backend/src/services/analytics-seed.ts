export const ANALYTICS_SEED_DAY_COUNT = 30;
export const ANALYTICS_SEED_VISITOR_COUNT = 120;
export const ANALYTICS_SEED_PRNG_SEED = 0x20261128;
export const ANALYTICS_SEED_ARTIFACT_SLUGS = [
  "a-1-skyraider",
  "blu-82",
  "chuong-cop-con-dao",
  "f-5a",
  "m48-patton",
  "may-chem",
  "phao-155mm",
  "uh-1-huey",
] as const;

export interface AnalyticsSeedRow {
  visitor_id: string;
  path: string;
  artifact_slug: string | null;
  viewed_at: string;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

export function buildAnalyticsSeedRows(
  now: Date = new Date(),
): AnalyticsSeedRow[] {
  const random = createSeededRandom(ANALYTICS_SEED_PRNG_SEED);
  const visitors = Array.from(
    { length: ANALYTICS_SEED_VISITOR_COUNT },
    () => makeUuid(random),
  );
  const rows: AnalyticsSeedRow[] = [];
  const dates: string[] = [];
  let cursor = getZonedDate(now);
  for (let index = 0; index < ANALYTICS_SEED_DAY_COUNT; index += 1) {
    dates.push(cursor);
    cursor = previousDate(cursor);
  }
  dates.reverse();

  for (const date of dates) {
    const viewCount = 20 + Math.floor(random() * 61);
    const uniqueCount = Math.min(
      viewCount,
      10 + Math.floor(random() * 31),
    );
    let visitorOrder = shuffle(visitors.slice(0, uniqueCount), random);

    for (let index = 0; index < viewCount; index += 1) {
      if (index > 0 && index % uniqueCount === 0) {
        visitorOrder = shuffle(visitors.slice(0, uniqueCount), random);
      }

      const roll = random();
      let path = "/";
      let artifactSlug: string | null = null;
      if (roll < 0.35) {
        path = "/";
      } else if (roll < 0.5) {
        path = "/artifacts";
      } else if (roll < 0.9) {
        artifactSlug =
          ANALYTICS_SEED_ARTIFACT_SLUGS[
            Math.floor(random() * ANALYTICS_SEED_ARTIFACT_SLUGS.length)
          ];
        path = `/artifacts/${artifactSlug}`;
      } else {
        path = "/map";
      }

      rows.push({
        visitor_id: visitorOrder[index % uniqueCount],
        path,
        artifact_slug: artifactSlug,
        viewed_at: makeViewedAt(date, random),
      });
    }
  }

  return rows;
}

function makeUuid(random: () => number): string {
  const bytes = Array.from({ length: 16 }, () => Math.floor(random() * 256));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function getZonedDate(value: Date): string {
  const parts = dateFormatter.formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function previousDate(date: string): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() - 1);
  return value.toISOString().slice(0, 10);
}

function makeViewedAt(date: string, random: () => number): string {
  const hour = String(Math.floor(random() * 24)).padStart(2, "0");
  const minute = String(Math.floor(random() * 60)).padStart(2, "0");
  const second = String(Math.floor(random() * 60)).padStart(2, "0");
  return new Date(`${date}T${hour}:${minute}:${second}+07:00`).toISOString();
}
