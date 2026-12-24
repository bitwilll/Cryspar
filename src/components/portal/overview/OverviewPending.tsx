import { SeaScene } from "@/components/art/sea/SeaScene";
import styles from "./overview.module.css";
import { SUN } from "./water";

/** The overview for the moment before it knows who is there: the same water, before first light. */
export function OverviewPending() {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div className={styles.opening}>
        <SeaScene className={styles.scene} sunX={SUN} sunLift={-0.2} warmth={0.7} birds={false} />
        <div className="h-[2.75rem] w-3/4 max-w-[30rem] rounded-2xl bg-white/25 lg:h-[4.5rem]" />
        <div className="mt-5 h-6 max-w-[34rem] rounded-xl bg-white/25" />
        <div className="mt-3 h-6 w-1/2 max-w-[18rem] rounded-xl bg-white/25" />
        <div className="mt-11 h-7 w-2/3 max-w-[22rem] rounded-xl bg-white/40" />
        <div className="mt-3 h-5 max-w-[28rem] rounded-xl bg-white/40" />
        <div className="mt-6 h-12 w-48 rounded-full bg-white/60" />
      </div>
    </div>
  );
}
