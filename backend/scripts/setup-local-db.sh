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

if [ -z "$(psql_run -tAc "SELECT to_regclass('public.artifacts')")" ]; then
  psql_run < "${ROOT}/src/db/schema.sql"
  echo "Đã tạo schema."
else
  echo "Schema đã tồn tại, bỏ qua."
fi

for migration in "${ROOT}"/src/db/migrate-*.sql; do
  psql_run < "${migration}" >/dev/null
done
echo "Đã áp dụng các migration."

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

# Xuất bản dữ liệu mẫu để API/web/mobile đọc được.
psql_run >/dev/null <<'SQL'
UPDATE artifacts
SET is_published = TRUE, updated_at = NOW()
WHERE slug IN (
  'a-1-skyraider',
  'blu-82',
  'bom-cbu-55',
  'chu-de-che-do-lao-tu',
  'chu-de-dien-bien-phu-cauchetier',
  'chu-de-goro-nakamura',
  'chu-de-hau-qua-da-cam',
  'chu-de-hoi-niem',
  'chu-de-ishikawa-bunyo',
  'chu-de-khat-vong-hoa-binh',
  'chu-de-mien-bac-1965-felix-greene',
  'chu-de-nhung-su-that-lich-su',
  'chu-de-the-gioi-ung-ho',
  'chu-de-toi-ac-chien-tranh',
  'chuong-cop-con-dao',
  'f-5a',
  'huy-hieu-beiheren',
  'huy-hieu-sos',
  'm48-patton',
  'may-bay-a-37b',
  'may-chem',
  'phao-155mm',
  'thu-phan-khac-hy',
  'thu-xuan-thanh',
  'uh-1-huey'
);
SQL

psql_run -c "
SELECT
  COUNT(*) AS artifacts,
  COUNT(*) FILTER (WHERE is_published) AS published,
  (SELECT COUNT(*) FROM artifact_translations) AS translations
FROM artifacts;"

echo
echo "Thêm dòng sau vào backend/.env:"
echo "DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@127.0.0.1:${DB_PORT}/${DB_NAME}"
