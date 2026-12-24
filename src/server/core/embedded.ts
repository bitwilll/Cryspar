import "server-only";
import type { Database, Row } from "./database";

/**
 * The embedded Postgres (PGlite) that development and the tests use. It is a
 * development dependency: its name is kept from the bundler, so it is never
 * packed into a deployment.
 */

type Rows = { rows: unknown[] };
type Client = {
  query(text: string, values?: unknown[]): Promise<Rows>;
  exec(text: string): Promise<unknown>;
};
type Lite = Client & { transaction<T>(run: (tx: Client) => Promise<T>): Promise<T> };

function wrap(client: Client, transaction: Database["transaction"]): Database {
  return {
    async query<T extends Row>(text: string, values?: unknown[]) {
      return (await client.query(text, values)).rows as T[];
    },
    async script(text) {
      await client.exec(text);
    },
    transaction,
  };
}

/** Pass a folder to keep the data, or nothing for a database in memory. */
export async function embedded(folder?: string): Promise<Database> {
  const name = "@electric-sql/pglite";
  const { PGlite } = (await import(/* turbopackIgnore: true */ /* webpackIgnore: true */ name)) as {
    PGlite: { create(folder?: string): Promise<Lite> };
  };
  if (folder) {
    const { mkdir } = await import("node:fs/promises");
    await mkdir(folder, { recursive: true });
  }
  const lite = await PGlite.create(folder);
  return wrap(lite, (run) =>
    lite.transaction((client) => {
      const inside: Database = wrap(client, (nested) => nested(inside));
      return run(inside);
    }),
  );
}
