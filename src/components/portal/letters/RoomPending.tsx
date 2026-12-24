import { cn } from "@/lib/cn";
import { Room } from "./Room";
import css from "./room.module.css";

/** The room for the moment before its letter arrives: the sheet, still blank. */
export function RoomPending() {
  return (
    <Room>
      <div role="status">
        <span className="sr-only">Loading</span>
        <div className={css.bar} />
        <div className="pt-2 sm:px-6 sm:pt-6 xl:pt-10">
          <div className={css.sleeve}>
            <div className={cn(css.sheet, "min-h-[80svh]")} />
          </div>
        </div>
      </div>
    </Room>
  );
}
