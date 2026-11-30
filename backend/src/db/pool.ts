import { config } from "dotenv";

config();
import { Pool } from "pg";
import { getDatabaseSslOptions } from "./ssl-options";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to start the backend");
}

const databaseSslOptions = getDatabaseSslOptions();

export const pool = new Pool({
  connectionString: databaseUrl,
  ...(databaseSslOptions ? { ssl: databaseSslOptions } : {}),
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 30_000,
  max: 10,
});

pool.on("error", (error) => {
  console.error("Unexpected error from an idle PostgreSQL client", {
    name: error.name,
    code:
      "code" in error && typeof error.code === "string"
        ? error.code
        : undefined,
  });
});
