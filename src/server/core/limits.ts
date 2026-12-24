import "server-only";
import type { Database } from "./database";
import { hash } from "./secrets";

/**
 * Counts attempts in fixed windows, in the database, so the count holds across
 * every server instance. Addresses are kept only as salted hashes, and for no
 * longer than a day.
 */
const RULES = {
  /** Offering a passkey prompt: sign-up, sign-in, adding a passkey. */
  ceremony: { most: 40, seconds: 600 },
  /**
   * Accounts that were really made. An answer that fails its checks does not
   * count. A family or an office often shares one address.
   */
  "sign-up": { most: 20, seconds: 3600 },
  /**
   * Generous, because a hospital or a hotel shares one address and a stranger
   * there must not be able to lock everyone out. The code itself holds: it has
   * a hundred random bits.
   */
  recovery: { most: 100, seconds: 3600 },
  setup: { most: 8, seconds: 3600 },
  consultation: { most: 6, seconds: 3600 },
  /** How often one address may be sent the confirmation of a request. */
  acknowledgement: { most: 1, seconds: 86_400 },
  message: { most: 30, seconds: 3600 },
  letter: { most: 60, seconds: 3600 },
  voice: { most: 10, seconds: 3600 },
} as const;

export type LimitName = keyof typeof RULES;

/** True while the attempt is allowed. `who` is an address or an account id. */
export async function allow(db: Database, name: LimitName, who: string): Promise<boolean> {
  const { most, seconds } = RULES[name];
  await db.query("delete from rate_limits where window_start < now() - interval '1 day'");
  const [meta] = await db.query<{ value: string }>("select value from app_meta where key = 'salt'");
  const key = hash(`${meta?.value ?? ""}:${name}:${who}`);
  const [row] = await db.query<{ count: number }>(
    `insert into rate_limits (key, window_start, count)
     values ($1, to_timestamp(floor(extract(epoch from now()) / $2::float8) * $2::float8), 1)
     on conflict (key, window_start) do update set count = rate_limits.count + 1
     returning count`,
    [key, seconds],
  );
  const count = row?.count ?? 1;
  // Noted once, when it is reached, and never for whom.
  if (count === most + 1) console.warn(`A limit was reached (${name})`);
  return count <= most;
}

/** How long to wait, in words, for someone who reached a limit. */
export function waitFor(name: LimitName): string {
  return RULES[name].seconds > 900 ? "Please try again in an hour." : "Please wait a few minutes.";
}

/**
 * The address to count by. A home or an office has a whole block of IPv6
 * addresses to itself, so the block counts as one.
 */
export function network(address: string): string {
  const plain = address.trim().toLowerCase().split("%")[0];
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(plain);
  if (mapped) return mapped[1];
  if (!plain.includes(":")) return plain;
  const [head, tail] = plain.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const middle = plain.includes("::") ? Array(Math.max(0, 8 - start.length - end.length)).fill("0") : [];
  return [...start, ...middle, ...end].slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

/** Clears sessions and invitations that have run out. Called now and then, so no scheduler is needed. */
export async function sweep(db: Database): Promise<void> {
  await db.query("delete from sessions where expires_at < now()");
  await db.query("delete from invites where expires_at < now() - interval '30 days'");
}
