import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

function fixConnectionString(url: string): string {
  const regex = /^(postgresql?:\/\/)([^:]+):([^@]+)@(.+)$/;
  const match = url.match(regex);
  if (match) {
    const [, scheme, user, password, hostAndDb] = match;
    return `${scheme}${user}:${encodeURIComponent(password)}@${hostAndDb}`;
  }
  return url;
}

const rawUrl = process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;

if (!rawUrl) {
  throw new Error("SUPABASE_DATABASE_URL or DATABASE_URL must be set");
}

const connectionString = fixConnectionString(rawUrl);

const pool = new pg.Pool({
  connectionString,
});

export const db = drizzle(pool, { schema });
export { pool };
