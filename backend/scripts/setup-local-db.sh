#!/usr/bin/env bash
# Dựng PostgreSQL local cho đồ án, tạo schema và nạp dữ liệu mẫu bảo tàng.
# Yêu cầu: podman. Chạy lại nhiều lần vẫn an toàn (không ghi đè dữ liệu đã có).
set -euo pipefail

CONTAINER="${CONTAINER:-studyhub-postgres}"
VOLUME="${VOLUME:-studyhub-pgdata}"
DB_NAME="${DB_NAME:-studyhub}"
DB_PASSWORD="${DB_PASSWORD:-studyhub_dev}"
DB_PORT="${DB_PORT:-5432}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if ! command -v podman >/dev/null 2>&1; then
  echo "Không tìm thấy podman. Cài podman hoặc dùng PostgreSQL/Supabase có sẵn." >&2
  exit 1
fi

if podman container exists "$CONTAINER"; then
  podman start "$CONTAINER" >/dev/null
else
  podman run -d \
    --name "$CONTAINER" \
    --restart unless-stopped \
    -e "POSTGRES_PASSWORD=${DB_PASSWORD}" \
    -e "POSTGRES_DB=${DB_NAME}" \
    -p "127.0.0.1:${DB_PORT}:5432" \
    -v "${VOLUME}:/var/lib/postgresql/data" \
    docker.io/library/postgres:16-alpine >/dev/null
fi

for _ in $(seq 1 30); do
  if podman exec "$CONTAINER" pg_isready -U postgres -d "$DB_NAME" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

psql_run() {
  podman exec -i "$CONTAINER" psql -U postgres -d "$DB_NAME" -v ON_ERROR_STOP=1 "$@"
}

fresh_database=0
if [ -z "$(psql_run -tAc "SELECT to_regclass('public.artifacts')")" ]; then
  fresh_database=1
fi
existing_floors=0
if [ -n "$(psql_run -tAc "SELECT to_regclass('public.museum_floors')")" ]; then
  existing_floors=1
fi

psql_run < "${ROOT}/src/db/schema.sql" >/dev/null
echo "Đã đồng bộ schema."

ledger_count="$(psql_run -tAc "SELECT COUNT(*) FROM schema_migrations")"
if [ "$fresh_database" -eq 0 ] && [ "$existing_floors" -eq 1 ] && [ "$ledger_count" = "0" ]; then
  for migration in "${ROOT}"/src/db/migrate-*.sql; do
    migration_name="$(basename "$migration")"
    digest="$(sha256sum "$migration" | cut -d' ' -f1)"
    psql_run -v name="$migration_name" -v checksum="$digest" >/dev/null <<'SQL'
INSERT INTO schema_migrations (name, checksum)
VALUES (:'name', :'checksum')
ON CONFLICT (name) DO NOTHING;
SQL
  done
  echo "Đã ghi nhận migration cũ cho database hiện có."
fi

psql_run < "${ROOT}/src/db/seed.sql" >/dev/null

# seed.sql chèn các bản nháp ảnh placeholder sau khi vòng migration ảnh đã chạy.
# Apply lại 2 migration ảnh để bản ghi mới nhận ảnh đã được xác nhận quyền dùng.
for image_migration in \
  migrate-2026-11-29-local-artifact-images.sql \
  migrate-2026-11-29-official-artifact-images.sql; do
  psql_run < "${ROOT}/src/db/${image_migration}" >/dev/null
done

psql_run < "${ROOT}/src/db/seed-map.sql" >/dev/null
echo "Đã nạp seed, cập nhật ảnh đã duyệt và seed bản đồ 3 tầng."

for migration in "${ROOT}"/src/db/migrate-*.sql; do
  migration_name="$(basename "$migration")"
  digest="$(sha256sum "$migration" | cut -d' ' -f1)"
  applied_digest="$(psql_run -tAc "SELECT checksum FROM schema_migrations WHERE name = '$migration_name'")"
  if [ -n "$applied_digest" ] && [ "$applied_digest" != "$digest" ]; then
    echo "Migration $migration_name đã thay đổi sau khi apply." >&2
    exit 1
  fi
  if [ -z "$applied_digest" ]; then
    psql_run < "$migration" >/dev/null
    psql_run -v name="$migration_name" -v checksum="$digest" >/dev/null <<'SQL'
INSERT INTO schema_migrations (name, checksum)
VALUES (:'name', :'checksum')
ON CONFLICT (name) DO NOTHING;
SQL
  fi
done
echo "Đã áp dụng migration còn thiếu."

psql_run < "${ROOT}/src/db/seed-map.sql" >/dev/null
if [ "$fresh_database" -eq 1 ]; then
  psql_run < "${ROOT}/src/db/seed-publish.sql" >/dev/null
fi
echo "Đã nạp seed và seed bản đồ 3 tầng."

psql_run -c "
SELECT
  COUNT(*) AS artifacts,
  COUNT(*) FILTER (WHERE is_published) AS published,
  (SELECT COUNT(*) FROM artifact_translations) AS translations,
  (SELECT COUNT(*) FROM museum_zones) AS zones,
  COUNT(*) FILTER (
    WHERE zone_id IS NOT NULL AND map_x IS NOT NULL AND map_y IS NOT NULL
  ) AS placed
FROM artifacts;"

echo
echo "Thêm dòng sau vào backend/.env:"
echo "DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@127.0.0.1:${DB_PORT}/${DB_NAME}"
