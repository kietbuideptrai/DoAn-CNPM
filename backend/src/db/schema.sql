CREATE TABLE IF NOT EXISTS schema_migrations (
  name       TEXT PRIMARY KEY,
  checksum   TEXT NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS artifact_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artifact_id UUID NOT NULL REFERENCES artifacts(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL CHECK (language_code IN ('vi', 'en', 'zh', 'ja', 'ko')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT artifact_translations_artifact_language_unique
    UNIQUE (artifact_id, language_code)
);

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_changed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Thống kê lượt xem: chỉ lưu định danh khách ẩn danh và đường dẫn, không lưu IP/user-agent/cookie.
CREATE TABLE IF NOT EXISTS page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id UUID NOT NULL,
  path TEXT NOT NULL,
  artifact_slug TEXT,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS page_views_viewed_at_idx ON page_views (viewed_at);

-- POI địa lý (GPS): service dùng Haversine để đếm POI trong bán kính.
CREATE TABLE IF NOT EXISTS pois (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  radius_meters DOUBLE PRECISION NOT NULL DEFAULT 1000
    CHECK (radius_meters > 0 AND radius_meters <= 100000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pois_latitude_longitude_idx ON pois (latitude, longitude);

-- Bản đồ bảo tàng: hệ tọa độ cố định 1000 x 600 cho mỗi tầng.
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

CREATE TABLE IF NOT EXISTS museum_zones (
  id            TEXT PRIMARY KEY,
  floor_id      TEXT REFERENCES museum_floors(id) ON DELETE SET NULL,
  zone_number   INTEGER,
  name          TEXT NOT NULL,
  short_name    TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  title_vi      TEXT NOT NULL DEFAULT '',
  title_en      TEXT NOT NULL DEFAULT '',
  location_note TEXT NOT NULL DEFAULT '',
  kind          TEXT NOT NULL DEFAULT 'gallery'
                CHECK (kind IN ('gallery', 'lobby', 'walkway', 'service')),
  x             NUMERIC(7,2) NOT NULL CHECK (x >= 0 AND x <= 1000),
  y             NUMERIC(7,2) NOT NULL CHECK (y >= 0 AND y <= 600),
  width         NUMERIC(7,2) NOT NULL CHECK (width > 0 AND width <= 1000),
  height        NUMERIC(7,2) NOT NULL CHECK (height > 0 AND height <= 600),
  color         TEXT NOT NULL DEFAULT '#EAF2EC',
  sort_order    INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE artifacts ADD COLUMN IF NOT EXISTS zone_id TEXT;
ALTER TABLE artifacts ADD COLUMN IF NOT EXISTS map_x NUMERIC(7,2);
ALTER TABLE artifacts ADD COLUMN IF NOT EXISTS map_y NUMERIC(7,2);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'artifacts_zone_id_fkey'
  ) THEN
    ALTER TABLE artifacts
      ADD CONSTRAINT artifacts_zone_id_fkey
      FOREIGN KEY (zone_id) REFERENCES museum_zones(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'artifacts_map_position_check'
  ) THEN
    ALTER TABLE artifacts
      ADD CONSTRAINT artifacts_map_position_check
      CHECK (
        (map_x IS NULL AND map_y IS NULL)
        OR (map_x BETWEEN 0 AND 1000 AND map_y BETWEEN 0 AND 600)
      );
  END IF;
END $$;
