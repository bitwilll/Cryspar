import "server-only";
import { site } from "@/content/site";
import { accountsOpen } from "./env";

/**
 * The smaller first step, wherever a page offers it: beginning a plan in an
 * account, or, on a deployment whose accounts are not open yet, a walk
 * through a sample one. Never a link to a closed door.
 */
export function beginLink(): { href: string; label: string } {
  return accountsOpen() ? site.begin : site.portal;
}
