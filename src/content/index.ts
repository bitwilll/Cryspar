/**
 * The content modules as the pages should use them.
 *
 * Writers type an ordinary space before a unit ("−196 °C"). Here every string
 * is passed through once so the number and its unit can never be split across
 * two lines. Import content from "@/content", not from the individual files.
 */
import { hope as rawHope } from "./hope";
import { legacy as rawLegacy } from "./legacy";
import { membership as rawMembership } from "./membership";
import { research as rawResearch } from "./research";
import { science as rawScience } from "./science";
import { site as rawSite } from "./site";

const NBSP = " ";

function polishText(text: string): string {
  return text.replace(/(\d) (°C|mL|percent\b)/g, `$1${NBSP}$2`);
}

function polish<T>(value: T): T {
  if (typeof value === "string") return polishText(value) as T;
  if (Array.isArray(value)) return value.map((item) => polish(item)) as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, polish(item)]),
    ) as T;
  }
  return value;
}

export const site = polish(rawSite);
export const science = polish(rawScience);
export const research = polish(rawResearch);
export const membership = polish(rawMembership);
export const legacy = polish(rawLegacy);
export const hope = polish(rawHope);
