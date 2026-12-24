import "server-only";
import { MIGRATIONS } from "./schema";

/**
 * The little of Postgres the site uses, the same whether it is a real server
 * (pg) or the embedded one a developer and the tests run (PGlite).
 *
 * Always pass values as parameters. Never build SQL from what someone typed.
 */
export type Row = Record<string, unknown>;

export interface Database {
  query<T extends Row = Row>(text: string, values?: unknown[]): Promise<T[]>;
  /** Several statements without parameters, for migrations only. */
  script(text: string): Promise<void>;
  /** All or nothing. */
  transaction<T>(run: (db: Database) => Promise<T>): Promise<T>;
}

/** Any fixed number: it only has to be the same in every instance. */
const MIGRATION_LOCK = 196_196;

/**
 * Brings the tables up to date. Safe to call from many instances at once: the
 * lock is held inside the transaction, so it also works through a connection
 * pooler, and a second caller finds nothing left to do.
 */
export async function migrate(db: Database): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.query("select pg_advisory_xact_lock($1)", [MIGRATION_LOCK]);
    await tx.script(
      "create table if not exists schema_migrations (version int primary key, applied_at timestamptz not null default now())",
    );
    const applied = await tx.query<{ version: number }>("select version from schema_migrations");
    const done = new Set(applied.map((row) => Number(row.version)));
    for (const [index, statements] of MIGRATIONS.entries()) {
      const version = index + 1;
      if (done.has(version)) continue;
      await tx.script(statements);
      await tx.query("insert into schema_migrations (version) values ($1)", [version]);
    }
  });
}

/** A database time as an ISO string, for sending to the browser. */
export function iso(value: unknown): string {
  return value instanceof Date ? value.toISOString() : new Date(String(value)).toISOString();
}

export function isoOrNull(value: unknown): string | null {
  return value === null || value === undefined ? null : iso(value);
}
