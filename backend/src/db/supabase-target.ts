export function assertSupabaseNonProductionTarget(
  databaseUrl: string,
  projectRef: string,
  nodeEnv: string | undefined,
): void {
  if (nodeEnv === "production") {
    throw new Error("Không chạy setup/reset trên môi trường production");
  }
  if (!/^[a-z0-9]{20}$/u.test(projectRef)) {
    throw new Error("SUPABASE_PROJECT_REF không hợp lệ");
  }

  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw new Error("DATABASE_URL không hợp lệ");
  }

  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error("DATABASE_URL phải dùng giao thức PostgreSQL");
  }

  const hostname = parsed.hostname.toLowerCase();
  const directHost = `db.${projectRef}.supabase.co`;
  const poolerHost = /^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/u;
  if (hostname !== directHost && !poolerHost.test(hostname)) {
    throw new Error("DATABASE_URL không trỏ tới host Supabase pooler/project");
  }

  const expectedUsername =
    hostname === directHost ? "postgres" : `postgres.${projectRef}`;
  if (parsed.username !== expectedUsername) {
    throw new Error("DATABASE_URL không khớp SUPABASE_PROJECT_REF đã khai báo");
  }

  const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase();
  if (!sslMode || !["require", "verify-ca", "verify-full"].includes(sslMode)) {
    throw new Error("DATABASE_URL phải bật TLS bằng sslmode=require");
  }
}
