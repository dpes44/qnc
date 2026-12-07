import { Pool, type PoolConfig } from "pg";

/**
 * Builds pg pool options from env. Works with Aiven (needs SSL), Neon, Supabase
 * or a local Postgres.
 *
 * - DATABASE_URL: the connection string.
 * - DATABASE_CA_CERT: optional CA certificate (PEM). When set, the server
 *   certificate is fully verified. Aiven offers this as "CA certificate".
 * - DATABASE_SSL=false: turn SSL off (local Postgres).
 */
export function poolConfig(): PoolConfig {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is not set");

  const url = new URL(raw);
  // We set SSL explicitly below, so drop sslmode to stop pg overriding it.
  url.searchParams.delete("sslmode");

  const ca = process.env.DATABASE_CA_CERT?.replace(/\\n/g, "\n");
  const ssl =
    process.env.DATABASE_SSL === "false"
      ? false
      : ca
        ? { ca, rejectUnauthorized: true }
        : { rejectUnauthorized: false };

  return {
    connectionString: url.toString(),
    ssl,
    // Serverless functions each hold a few connections; free plans have low limits.
    max: Number(process.env.DATABASE_POOL_MAX ?? 3),
    // Release idle connections quickly and fail fast instead of hanging when
    // the database is out of connection slots.
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
  };
}

export function createPool() {
  return new Pool(poolConfig());
}
