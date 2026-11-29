-- Nâng sơ đồ một tầng lên 3 tầng: Tầng Trệt, Lầu 1, Lầu 2.
-- Bổ sung lối vào/ra, tiện ích và thông tin khu vực 1-13.
-- An toàn chạy lại nhiều lần.
CREATE TABLE IF NOT EXISTS museum_floors (
  id                  TEXT PRIMARY KEY,
  name_vi             TEXT NOT NULL,
  name_en             TEXT NOT NULL,
  flow_direction_vi   TEXT NOT NULL DEFAULT '',
  flow_direction_en   TEXT NOT NULL DEFAULT '',
  sort_order          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS museum_entrances (
  id          TEXT PRIMARY KEY,
  type_vi     TEXT NOT NULL,
  type_en     TEXT NOT NULL,
  street      TEXT NOT NULL,
  nearby_vi   TEXT[] NOT NULL DEFAULT '{}',
  nearby_en   TEXT[] NOT NULL DEFAULT '{}',
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS museum_facilities (
  id                TEXT PRIMARY KEY,
  floor_id          TEXT NOT NULL REFERENCES museum_floors(id) ON DELETE CASCADE,
  name_vi           TEXT NOT NULL,
  name_en           TEXT NOT NULL,
  location_note_vi  TEXT NOT NULL DEFAULT '',
  location_note_en  TEXT NOT NULL DEFAULT '',
  sort_order        INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE museum_zones ADD COLUMN IF NOT EXISTS floor_id TEXT;
ALTER TABLE museum_zones ADD COLUMN IF NOT EXISTS zone_number INTEGER;
ALTER TABLE museum_zones ADD COLUMN IF NOT EXISTS title_vi TEXT NOT NULL DEFAULT '';
ALTER TABLE museum_zones ADD COLUMN IF NOT EXISTS title_en TEXT NOT NULL DEFAULT '';
ALTER TABLE museum_zones ADD COLUMN IF NOT EXISTS location_note TEXT NOT NULL DEFAULT '';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'museum_zones_floor_id_fkey'
  ) THEN
    ALTER TABLE museum_zones
      ADD CONSTRAINT museum_zones_floor_id_fkey
      FOREIGN KEY (floor_id) REFERENCES museum_floors(id) ON DELETE SET NULL;
  END IF;
END $$;
