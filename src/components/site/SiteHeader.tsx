import { beginLink } from "@/server/begin";
import { accountsOpen } from "@/server/env";
import { HeaderBar } from "./HeaderBar";

/** The header of every public page. What it offers members depends on the deployment, so that is read here. */
export function SiteHeader() {
  return <HeaderBar begin={beginLink()} accounts={accountsOpen()} />;
}
