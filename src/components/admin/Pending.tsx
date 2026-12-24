import { SeaScene } from "@/components/art/sea/SeaScene";
import { PagePending } from "@/components/portal/PagePending";
import { SUN } from "@/components/portal/overview/water";
import styles from "./overview.module.css";

/*
 * What a page of the admin portal shows before its contents arrive. Only
 * inside the team's frame: for anyone else the page is still deciding where
 * they belong, and there is nothing to announce.
 */

export function Pending() {
  return (
    <div className="hidden in-data-frame:block">
      <PagePending />
    </div>
  );
}

/** The overview opens on the sea, so it waits on the same water, before first light. */
export function OverviewPending() {
  return (
    <div role="status" className="hidden in-data-frame:block">
      <span className="sr-only">Loading</span>
      <div className={styles.opening}>
        <SeaScene className={styles.scene} sunX={SUN} sunLift={-0.2} warmth={0.7} birds={false} />
        <div className="h-[5.25rem] w-3/4 max-w-[34rem] rounded-2xl bg-white/25 lg:h-[4.5rem]" />
        <div className="mt-4 h-14 max-w-[24rem] rounded-xl bg-white/25 lg:mt-5 lg:h-7" />
        <div className="mt-7 h-12 w-44 rounded-full bg-white/45" />
      </div>
    </div>
  );
}
