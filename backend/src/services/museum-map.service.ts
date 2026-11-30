import type { Language } from "./artifacts.service";

export interface MuseumMapQuery {
  query<T>(sql: string, values?: unknown[]): Promise<{ rows: T[] }>;
}

export interface MuseumFloor {
  id: string;
  name_vi: string;
  name_en: string;
  flow_direction_vi: string;
  flow_direction_en: string;
  sort_order: number;
}

export interface MuseumEntrance {
  id: string;
  type_vi: string;
  type_en: string;
  street: string;
  nearby_vi: string[];
  nearby_en: string[];
  sort_order: number;
}

export interface MuseumFacility {
  id: string;
  floor_id: string;
  name_vi: string;
  name_en: string;
  location_note_vi: string;
  location_note_en: string;
  sort_order: number;
}

export interface MuseumZone {
  id: string;
  floor_id: string;
  zone_number: number;
  name: string;
  short_name: string;
  description: string;
  title_vi: string;
  title_en: string;
  location_note: string;
  kind: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  sort_order: number;
}

export interface MuseumMapArtifact {
  slug: string;
  title: string;
  summary: string;
  image_url: string;
  zone_id: string;
  x: number;
  y: number;
}

export interface UnplacedArtifact {
  slug: string;
  title: string;
  summary: string;
  image_url: string;
}

export interface MuseumMapResponse {
  floors: MuseumFloor[];
  entrances: MuseumEntrance[];
  facilities: MuseumFacility[];
  zones: MuseumZone[];
  artifacts: MuseumMapArtifact[];
  unplaced_artifacts: UnplacedArtifact[];
}

type NumericText = string | number;

interface FloorRow extends Omit<MuseumFloor, "sort_order"> {
  sort_order: NumericText;
}

interface EntranceRow extends Omit<MuseumEntrance, "sort_order" | "nearby_vi" | "nearby_en"> {
  nearby_vi: string[] | string | null;
  nearby_en: string[] | string | null;
  sort_order: NumericText;
}

interface FacilityRow extends Omit<MuseumFacility, "sort_order"> {
  sort_order: NumericText;
}

interface ZoneRow
  extends Omit<
    MuseumZone,
    "zone_number" | "x" | "y" | "width" | "height" | "sort_order"
  > {
  zone_number: NumericText | null;
  x: NumericText;
  y: NumericText;
  width: NumericText;
  height: NumericText;
  sort_order: NumericText;
}

interface PlacedRow {
  slug: string;
  title: string;
  summary: string;
  image_url: string;
  zone_id: string;
  map_x: NumericText;
  map_y: NumericText;
}

interface UnplacedRow {
  slug: string;
  title: string;
  summary: string;
  image_url: string;
}

function toStrings(value: string[] | string | null): string[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === "string" && value.length > 0) {
    return value.split("|");
  }
  return [];
}

function toFloor(row: FloorRow): MuseumFloor {
  return { ...row, sort_order: Number(row.sort_order) };
}

function toEntrance(row: EntranceRow): MuseumEntrance {
  return {
    ...row,
    nearby_vi: toStrings(row.nearby_vi),
    nearby_en: toStrings(row.nearby_en),
    sort_order: Number(row.sort_order),
  };
}

function toFacility(row: FacilityRow): MuseumFacility {
  return { ...row, sort_order: Number(row.sort_order) };
}

function toZone(row: ZoneRow): MuseumZone {
  return {
    ...row,
    floor_id: row.floor_id ?? "",
    zone_number: Number(row.zone_number ?? 0),
    title_vi: row.title_vi ?? "",
    title_en: row.title_en ?? "",
    location_note: row.location_note ?? "",
    x: Number(row.x),
    y: Number(row.y),
    width: Number(row.width),
    height: Number(row.height),
    sort_order: Number(row.sort_order),
  };
}

function toPlacedArtifact(row: PlacedRow): MuseumMapArtifact {
  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    image_url: row.image_url,
    zone_id: row.zone_id,
    x: Number(row.map_x),
    y: Number(row.map_y),
  };
}

const TRANSLATION_JOIN = `
  FROM artifacts AS artifact
  LEFT JOIN artifact_translations AS requested
    ON requested.artifact_id = artifact.id AND requested.language_code = $1
  LEFT JOIN artifact_translations AS vietnamese
    ON vietnamese.artifact_id = artifact.id AND vietnamese.language_code = 'vi'
  WHERE artifact.is_published = TRUE`;

export async function getMuseumZones(
  query: MuseumMapQuery,
): Promise<MuseumZone[]> {
  const result = await query.query<ZoneRow>(
    `SELECT id, floor_id, zone_number, name, short_name, description,
       title_vi, title_en, location_note, kind, x, y, width, height, color, sort_order
     FROM museum_zones
     ORDER BY sort_order, id`,
  );

  return result.rows.map(toZone);
}

export async function getMuseumMap(
  language: Language,
  query: MuseumMapQuery,
): Promise<MuseumMapResponse> {
  const [floors, entrances, facilities, zones, placed, unplaced] =
    await Promise.all([
      query.query<FloorRow>(
        `SELECT id, name_vi, name_en, flow_direction_vi, flow_direction_en, sort_order
         FROM museum_floors
         ORDER BY sort_order, id`,
      ),
      query.query<EntranceRow>(
        `SELECT id, type_vi, type_en, street, nearby_vi, nearby_en, sort_order
         FROM museum_entrances
         ORDER BY sort_order, id`,
      ),
      query.query<FacilityRow>(
        `SELECT id, floor_id, name_vi, name_en, location_note_vi, location_note_en, sort_order
         FROM museum_facilities
         ORDER BY floor_id, sort_order, id`,
      ),
      getMuseumZones(query),
      query.query<PlacedRow>(
        `SELECT artifact.slug,
           COALESCE(requested.title, vietnamese.title, artifact.name) AS title,
           COALESCE(requested.summary, vietnamese.summary, '') AS summary,
           artifact.image_url, artifact.zone_id, artifact.map_x, artifact.map_y
         ${TRANSLATION_JOIN}
           AND artifact.zone_id IS NOT NULL
           AND artifact.map_x IS NOT NULL
           AND artifact.map_y IS NOT NULL
         ORDER BY artifact.zone_id, artifact.map_y, artifact.map_x`,
        [language],
      ),
      query.query<UnplacedRow>(
        `SELECT artifact.slug,
           COALESCE(requested.title, vietnamese.title, artifact.name) AS title,
           COALESCE(requested.summary, vietnamese.summary, '') AS summary,
           artifact.image_url
         ${TRANSLATION_JOIN}
           AND (artifact.zone_id IS NULL OR artifact.map_x IS NULL OR artifact.map_y IS NULL)
         ORDER BY artifact.slug`,
        [language],
      ),
    ]);

  return {
    floors: floors.rows.map(toFloor),
    entrances: entrances.rows.map(toEntrance),
    facilities: facilities.rows.map(toFacility),
    zones,
    artifacts: placed.rows.map(toPlacedArtifact),
    unplaced_artifacts: unplaced.rows,
  };
}
