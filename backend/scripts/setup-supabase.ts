import "dotenv/config";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pool } from "../src/db/pool";
import { assertSupabaseNonProductionTarget } from "../src/db/supabase-target";

const backendRoot = resolve(__dirname, "..");
const dbDirectory = join(backendRoot, "src", "db");
const resetRequested = process.argv.includes("--reset");
const seedOnly = process.argv.includes("--seed-only");

if (resetRequested && seedOnly) {
  throw new Error("Không dùng --reset cùng --seed-only");
}

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
if (!databaseUrl) {
  throw new Error("Cần đặt DATABASE_URL trong backend/.env");
}

const projectRef = process.env.SUPABASE_PROJECT_REF?.trim().toLowerCase() ?? "";
if (!projectRef) {
  throw new Error("Cần đặt SUPABASE_PROJECT_REF để đối chiếu project Supabase");
}

assertSupabaseNonProductionTarget(databaseUrl, projectRef, process.env.NODE_ENV);

if (
  !process.env.ADMIN_JWT_SECRET?.trim() ||
  !process.env.ADMIN_EMAIL?.trim() ||
  !process.env.ADMIN_PASSWORD
) {
  throw new Error(
    "Cần ADMIN_JWT_SECRET, ADMIN_EMAIL và ADMIN_PASSWORD để seed admin",
  );
}

if (
  resetRequested &&
  process.env.CONFIRM_RESET?.trim() !== "supabase-non-production"
) {
  throw new Error(
    'Đặt CONFIRM_RESET="supabase-non-production" để xác nhận reset demo',
  );
}

const parsedUrl = new URL(databaseUrl);
const migrationFiles = readdirSync(dbDirectory)
  .filter((file) => file.startsWith("migrate-") && file.endsWith(".sql"))
  .sort();
const passwordDeadlineMigration = "migrate-2026-12-01-admin-password-deadline.sql";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function redact(text: string): string {
  let password = parsedUrl.password;
  try {
    password = decodeURIComponent(password);
  } catch {
    // Giữ nguyên giá trị đã encode nếu URL không chứa escape hợp lệ.
  }
  const redacted = text
    .split(databaseUrl)
    .join("<DATABASE_URL>")
    .split(projectRef)
    .join("<PROJECT_REF>");
  return password
    ? redacted.replace(new RegExp(escapeRegExp(password), "g"), "<redacted>")
    : redacted;
}

function errorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? ` (mã ${code})` : "";
  }
  return "";
}

function runNpmScript(script: string): void {
  const npmExecPath = process.env.npm_execpath;
  const command = npmExecPath
    ? process.execPath
    : process.platform === "win32"
      ? "npm.cmd"
      : "npm";
  const args = npmExecPath ? [npmExecPath, "run", script] : ["run", script];
  const result = spawnSync(command, args, {
    cwd: backendRoot,
    encoding: "utf8",
    env: process.env,
    shell: !npmExecPath && process.platform === "win32",
  });

  if (result.error) {
    throw new Error(
      `Không chạy được npm run ${script}: ${redact(result.error.message)}`,
    );
  }
  if (result.stdout?.trim()) {
    console.log(redact(result.stdout.trim()));
  }
  if (result.stderr?.trim()) {
    console.error(redact(result.stderr.trim()));
  }
  if (result.status !== 0) {
    throw new Error(
      `npm run ${script} kết thúc với mã ${result.status ?? "unknown"}`,
    );
  }
}

function readSqlFile(fileName: string): string {
  return readFileSync(join(dbDirectory, fileName), "utf8");
}

function checksum(sql: string): string {
  return createHash("sha256").update(sql).digest("hex");
}

async function runSqlFile(fileName: string): Promise<void> {
  try {
    await pool.query(readSqlFile(fileName));
  } catch (error) {
    throw new Error(`Chạy SQL ${fileName} thất bại${errorCode(error)}`);
  }
  console.log(`Đã apply ${fileName}.`);
}

async function relationExists(name: string): Promise<boolean> {
  try {
    const result = await pool.query<{ exists: boolean }>(
      "SELECT to_regclass($1) IS NOT NULL AS exists",
      [`public.${name}`],
    );
    return result.rows[0]?.exists === true;
  } catch (error) {
    throw new Error(`Không kiểm tra được schema database${errorCode(error)}`);
  }
}

async function resetDemoData(): Promise<void> {
  console.log("Đang xóa dữ liệu demo trên project Supabase đã đối chiếu...");
  try {
    await pool.query(
      "TRUNCATE TABLE page_views, pois, artifact_translations, artifacts, admin_users, museum_zones, museum_facilities, museum_entrances, museum_floors, schema_migrations RESTART IDENTITY CASCADE",
    );
  } catch (error) {
    throw new Error(`Reset demo thất bại${errorCode(error)}`);
  }
}

async function appliedMigrations(): Promise<Map<string, string>> {
  try {
    const result = await pool.query<{ name: string; checksum: string }>(
      "SELECT name, checksum FROM schema_migrations",
    );
    return new Map(result.rows.map((row) => [row.name, row.checksum]));
  } catch (error) {
    throw new Error(`Không đọc được migration ledger${errorCode(error)}`);
  }
}

async function recordMigration(name: string, digest: string): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO schema_migrations (name, checksum)
       VALUES ($1, $2)
       ON CONFLICT (name) DO NOTHING`,
      [name, digest],
    );
  } catch (error) {
    throw new Error(`Không ghi migration ledger ${name}${errorCode(error)}`);
  }
}

async function baselineLegacyMigrations(): Promise<void> {
  const applied = await appliedMigrations();
  if (applied.size > 0) {
    return;
  }

  const legacyFiles = migrationFiles.filter(
    (file) => file !== passwordDeadlineMigration,
  );
  for (const file of legacyFiles) {
    await recordMigration(file, checksum(readSqlFile(file)));
  }
  console.log(
    `Đã ghi nhận ${legacyFiles.length} migration cũ cho database hiện có.`,
  );
}

async function applyPendingMigrations(): Promise<void> {
  const applied = await appliedMigrations();
  for (const file of migrationFiles) {
    const digest = checksum(readSqlFile(file));
    const previousDigest = applied.get(file);
    if (previousDigest) {
      if (previousDigest !== digest) {
        throw new Error(
          `Migration ${file} đã thay đổi sau khi apply; cần migration mới thay vì sửa file cũ`,
        );
      }
      continue;
    }

    await runSqlFile(file);
    await recordMigration(file, digest);
  }
}

async function verifyFreshDemo(): Promise<void> {
  try {
    const result = await pool.query<{
      artifacts: string;
      published: string;
      translations: string;
      zones: string;
      placed: string;
      pageviews: string;
    }>(`SELECT
        COUNT(*)::text AS artifacts,
        COUNT(*) FILTER (WHERE is_published)::text AS published,
        (SELECT COUNT(*) FROM artifact_translations)::text AS translations,
        (SELECT COUNT(*) FROM museum_zones)::text AS zones,
        COUNT(*) FILTER (
          WHERE zone_id IS NOT NULL AND map_x IS NOT NULL AND map_y IS NOT NULL
        )::text AS placed,
        (SELECT COUNT(*) FROM page_views)::text AS pageviews
      FROM artifacts`);
    const row = result.rows[0];
    if (
      !row ||
      row.artifacts !== "25" ||
      row.published !== "25" ||
      row.translations !== "125" ||
      row.zones !== "13" ||
      row.placed !== "25" ||
      Number(row.pageviews) <= 0
    ) {
      throw new Error("Dữ liệu demo chưa đúng 25 hiện vật/125 bản dịch/13 khu");
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Dữ liệu demo")) {
      throw error;
    }
    throw new Error(`Không xác minh được dữ liệu demo${errorCode(error)}`);
  }
}

async function main(): Promise<void> {
  console.log(
    "Đối chiếu project Supabase đã cấu hình — chỉ thao tác trên project non-production.",
  );

  const existingArtifacts = await relationExists("artifacts");
  const existingFloors = await relationExists("museum_floors");

  if (!seedOnly) {
    await runSqlFile("schema.sql");
  }
  if (resetRequested) {
    await resetDemoData();
  }

  if (!seedOnly && existingArtifacts && existingFloors && !resetRequested) {
    await baselineLegacyMigrations();
  }

  await runSqlFile("seed.sql");
  // seed.sql chèn các bản nháp placeholder sau vòng migration ảnh ở trên.
  // Apply lại để bản ghi mới nhận ảnh đã được xác nhận quyền dùng.
  await runSqlFile("migrate-2026-11-29-local-artifact-images.sql");
  await runSqlFile("migrate-2026-11-29-official-artifact-images.sql");
  await runSqlFile("seed-map.sql");

  if (!seedOnly) {
    await applyPendingMigrations();
    await runSqlFile("seed-map.sql");
  }

  if (!existingArtifacts || resetRequested) {
    await runSqlFile("seed-publish.sql");
  }

  runNpmScript("seed:admin");
  runNpmScript("seed:analytics");

  if (!existingArtifacts || resetRequested) {
    await verifyFreshDemo();
  }

  const connectivity = await pool.query<{ ok: number }>("SELECT 1 AS ok");
  if (connectivity.rows[0]?.ok !== 1) {
    throw new Error("Kiểm tra kết nối Supabase không thành công");
  }
  console.log("Setup Supabase demo hoàn tất; /api/health nên trả database: ok.");
}

void main()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(redact(message));
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
