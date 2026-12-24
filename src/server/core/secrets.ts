import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/** A new unguessable token, safe in a URL or a cookie. */
export function newToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** What the database keeps instead of a token: enough to recognize it, useless to anyone who reads it. */
export function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function sameSecret(a: string, b: string): boolean {
  return timingSafeEqual(Buffer.from(hash(a), "hex"), Buffer.from(hash(b), "hex"));
}

/** No I, L, O or U: nothing that is misread or spells something. */
const LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function letters(count: number): string {
  // 256 is a multiple of 32, so taking the remainder keeps every letter equally likely.
  return Array.from(randomBytes(count), (byte) => LETTERS[byte % 32]).join("");
}

/** A recovery code: 100 bits, in five groups that are easy to copy by hand. */
export function newRecoveryCode(): string {
  return Array.from({ length: 5 }, () => letters(4)).join("-");
}

/** Reads a recovery code the way people write it: any case, any spacing, O for 0 and I or L for 1. */
export function normalizeRecoveryCode(typed: string): string | null {
  const plain = typed
    .toUpperCase()
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1")
    .replace(/[^0-9A-Z]/g, "");
  if (plain.length !== 20 || [...plain].some((letter) => !LETTERS.includes(letter))) return null;
  return plain.match(/.{4}/g)?.join("-") ?? null;
}

/** The reference a member can quote, for example CR-7F3K-92QM. */
export function newReference(): string {
  return `CR-${letters(4)}-${letters(4)}`;
}
