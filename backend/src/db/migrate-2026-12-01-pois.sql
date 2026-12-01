-- Thêm POI địa lý (GPS) vào database đã có dữ liệu. An toàn chạy lại nhiều lần.
-- Việc tính khoảng cách/đếm POI trong bán kính nằm ở service (Haversine).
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
