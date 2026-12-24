import "server-only";
import path from "node:path";
import { type Database, migrate, type Row } from "./core/database";
import { databaseUrl } from "./env";

/**
 * The site's one database connection. `database()` gives a ready, migrated
 * database, or null when this deployment has none (accounts are then closed).
 */

type Queryable = { query(text: string, values?: unknown[]): Promise<{ rows: unknown[] }> };

function postgres(client: Queryable, begin: Database["transaction"]): Database {
  return {
    async query<T extends Row>(text: string, values?: unknown[]) {
      return (await client.query(text, values)).rows as T[];
    },
    async script(text) {
      await client.query(text);
    },
    transaction: begin,
  };
}

async function openServer(connectionString: string): Promise<Database> {
  const [{ Pool }, { attachDatabasePool }] = await Promise.all([
    import("pg"),
    import("@vercel/functions"),
  ]);
  const pool = new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 8_000,
  });
  // An idle connection the server closes is not an error worth crashing for.
  pool.on("error", (error) => console.error(`Database connection closed (${error.name})`));
  attachDatabasePool(pool);

  return postgres(pool, async (run) => {
    const client = await pool.connect();
    // The pool listens only while a connection is idle. Lost in here without a listener, it would stop the server.
    const lost = (error: Error) => console.error(`Database connection lost (${error.name})`);
    client.on("error", lost);
    const inside = postgres(client, (nested) => nested(inside));
    try {
      await client.query("begin");
      const result = await run(inside);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback").catch(() => undefined);
      throw error;
    } finally {
      client.off("error", lost);
      client.release();
    }
  });
}

/** An embedded Postgres in .data/, so the portal works on a developer's machine with no setup. */
async function openEmbedded(): Promise<Database> {
  const { embedded } = await import("./core/embedded");
  return embedded(process.env.CRYSPAR_DATA_DIR ?? path.join(process.cwd(), ".data", "postgres"));
}

async function open(): Promise<Database> {
  const url = databaseUrl();
  const db = url ? await openServer(url) : await openEmbedded();
  await migrate(db);
  return db;
}

// Kept on globalThis so that hot reloading in development reuses the connection.
const held = globalThis as typeof globalThis & { crysparDatabase?: Promise<Database> };

export async function database(): Promise<Database | null> {
  const url = databaseUrl();
  if (!url) {
    if (process.env.VERCEL) return null;
    // The embedded database belongs to one process, and a build runs several.
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
  }
  held.crysparDatabase ??= open().catch((error: unknown) => {
    held.crysparDatabase = undefined;
    throw error;
  });
  return held.crysparDatabase;
}
