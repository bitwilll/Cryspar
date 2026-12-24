/** Cleaning for text that people type into forms. Used on the server, before anything is stored or sent. */

/** Invisible marks that change the direction of text, and can make one name read as another. */
const BIDI = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

/**
 * What real addresses are made of. A comma, a semicolon, a question mark and
 * a percent sign are left out: hardly anyone has one in an address, and in a
 * mail link or a Reply-To header they can add recipients.
 */
const EMAIL = /^[\p{L}\p{N}.!#$&'*+/=^_`{|}~-]+@(?:[\p{L}\p{N}-]+\.)+[\p{L}\p{N}-]{2,}$/u;

/** At most `max` long, and never half an emoji, which the database refuses to store. */
export function cut(value: string, max: number): string {
  return value.slice(0, max).replace(/\p{Surrogate}/gu, "");
}

/** A single-line value: control characters and line breaks become spaces. */
export function line(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  const text = value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(BIDI, "")
    .replace(/\s+/g, " ")
    .trim();
  return cut(text, max);
}

/** Free text: line breaks are kept, other control characters are removed. */
export function paragraph(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  const text = value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(BIDI, "")
    .trim();
  return cut(text, max);
}

export function isEmail(value: string): boolean {
  return EMAIL.test(value);
}

/** Digits enough to dial, in any country's way of writing them. An extension or a note may follow. */
export function isPhone(value: string): boolean {
  return !value.includes("@") && (value.match(/\p{Nd}/gu)?.length ?? 0) >= 5;
}

/**
 * The inbox an address leads to, for counting what is sent to it. Many mail
 * services ignore what follows a plus sign, and Gmail ignores dots as well, so
 * one inbox answers to any number of addresses.
 */
export function inboxOf(address: string): string {
  const at = address.lastIndexOf("@");
  const domain = address.slice(at + 1).toLowerCase();
  const name = address.slice(0, at).toLowerCase().split("+")[0];
  return domain === "gmail.com" || domain === "googlemail.com"
    ? `${name.replaceAll(".", "")}@gmail.com`
    : `${name}@${domain}`;
}

/** A link that opens a new email to this address and can say nothing else. */
export function mailto(address: string): string {
  return `mailto:${encodeURIComponent(address).replace("%40", "@")}`;
}

type Choice = string | { readonly id: string };
type IdOf<C extends Choice> = C extends { readonly id: infer Id } ? Id : C;

/** The value when it is one of the allowed ids, otherwise null. */
export function oneOf<const C extends Choice>(
  value: unknown,
  allowed: readonly C[],
): IdOf<C> | null {
  for (const item of allowed) {
    const id = typeof item === "string" ? item : item.id;
    if (id === value) return id as IdOf<C>;
  }
  return null;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Lower case only, as the database writes them, so that comparing two ids as text is always right. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Ids come back from the browser, so check their shape before they reach a query. */
export function isId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}
