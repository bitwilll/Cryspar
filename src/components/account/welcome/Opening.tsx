import { cn } from "@/lib/cn";
import styles from "./welcome.module.css";

/** Stands where the plan will be, for the moment it takes to read it. */
export function Opening() {
  return (
    <div role="status" className={cn(styles.scene, styles.before)}>
      <span className="sr-only">Opening your plan</span>
    </div>
  );
}
