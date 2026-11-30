import "dotenv/config";
import { pool } from "../src/db/pool";
import { assertSupabaseNonProductionTarget } from "../src/db/supabase-target";
import {
  ANALYTICS_SEED_DAY_COUNT,
  buildAnalyticsSeedRows,
  type AnalyticsSeedRow,
} from "../src/services/analytics-seed";

const BATCH_SIZE = 200;
const ADVISORY_LOCK_KEY = 0x20261130;

class SeedGuardError extends Error {}

async function main(): Promise<void> {
  const force = process.argv.includes("--force");
  if (force) {
    assertForceAllowed();
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock($1)", [ADVISORY_LOCK_KEY]);

    const existing = await client.query<{ total: string }>(
      "SELECT COUNT(*)::bigint::text AS total FROM page_views",
    );
    const existingCount = Number(existing.rows[0]?.total ?? 0);
    if (existingCount > 0 && !force) {
      await client.query("COMMIT");
      console.log(
        `Bảng page_views đã có ${existingCount} hàng; bỏ qua seed. Dùng --force trên Supabase non-production nếu muốn ghi thêm.`,
      );
      return;
    }

    const rows = buildAnalyticsSeedRows();
    for (let offset = 0; offset < rows.length; offset += BATCH_SIZE) {
      await insertBatch(client, rows.slice(offset, offset + BATCH_SIZE));
    }
    await client.query("COMMIT");

    console.log(
      `Đã thêm ${rows.length} lượt xem trong ${ANALYTICS_SEED_DAY_COUNT} ngày vào page_views.` +
        (force && existingCount > 0
          ? ` Giữ lại ${existingCount} hàng có sẵn.`
          : ""),
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

async function insertBatch(
  client: { query: (sql: string, values?: unknown[]) => Promise<unknown> },
  rows: AnalyticsSeedRow[],
): Promise<void> {
  const values: unknown[] = [];
  const tuples = rows
    .map((row, index) => {
      const base = index * 4;
      values.push(row.visitor_id, row.path, row.artifact_slug, row.viewed_at);
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
    })
    .join(", ");

  await client.query(
    `INSERT INTO page_views (visitor_id, path, artifact_slug, viewed_at)
     VALUES ${tuples}`,
    values,
  );
}

function assertForceAllowed(): void {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const projectRef = process.env.SUPABASE_PROJECT_REF?.trim().toLowerCase();
  if (!databaseUrl || !projectRef) {
    throw new SeedGuardError(
      "Từ chối --force: cần DATABASE_URL và SUPABASE_PROJECT_REF của project Supabase non-production.",
    );
  }

  try {
    assertSupabaseNonProductionTarget(
      databaseUrl,
      projectRef,
      process.env.NODE_ENV,
    );
  } catch (error) {
    throw new SeedGuardError(
      error instanceof Error ? error.message : "Target Supabase không hợp lệ",
    );
  }
}

void main().catch((error: unknown) => {
  console.error(
    error instanceof SeedGuardError ? error.message : "Seed analytics thất bại.",
  );
  process.exitCode = 1;
});
