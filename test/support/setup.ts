import type { Database } from "@/server/core/database";
import { migrate } from "@/server/core/database";
import { embedded } from "@/server/core/embedded";
import type { AuthSite } from "@/server/env";

export const site: AuthSite = { name: "Cryspar", id: "cryspar.com", origin: "https://cryspar.com" };

/** A fresh database in memory, with every migration applied. */
export async function freshDatabase(): Promise<Database> {
  const db = await embedded();
  await migrate(db);
  return db;
}

let people = 0;

/** An account made directly, for tests that are not about signing up. */
export async function person(
  db: Database,
  fields: { name?: string; role?: string; stage?: string } = {},
): Promise<{ id: string; name: string; reference: string }> {
  people += 1;
  const name = fields.name ?? `Person ${people}`;
  const [row] = await db.query<{ id: string; reference: string }>(
    `insert into users (handle, reference, name, email, role, stage)
     values ($1, $2, $3, $4, $5, $6) returning id, reference`,
    [
      `handle-${people}`,
      `CR-TEST-${String(people).padStart(4, "0")}`,
      name,
      `person${people}@example.com`,
      fields.role ?? "member",
      fields.stage ?? "exploring",
    ],
  );
  await db.query("insert into plans (user_id) values ($1)", [row.id]);
  return { id: row.id, name, reference: row.reference };
}
