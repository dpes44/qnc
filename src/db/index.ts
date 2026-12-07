import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { attachDatabasePool } from "@vercel/functions";
import type { Pool } from "pg";
import { createPool } from "./client";
import * as schema from "./schema";

type Db = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { pgPool?: Pool };
let instance: Db | null = null;

// Connect lazily so `next build` works without database env vars.
function getDb(): Db {
  if (!instance) {
    const pool = globalForDb.pgPool ?? createPool();
    // On Vercel, keeps the function alive just long enough to close idle
    // connections before it's suspended, so they don't pile up on the
    // database (Aiven's free plan only allows a handful). Off Vercel it does
    // nothing except call Date.now(), which Next.js flags while prerendering.
    if (process.env.VERCEL) attachDatabasePool(pool);
    if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;
    instance = drizzle(pool, { schema });
  }
  return instance;
}

export const db = new Proxy({} as Db, {
  get(_target, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export { schema };
