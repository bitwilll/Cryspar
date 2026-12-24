"use client";

import { cn } from "@/lib/cn";
import { dayName, isoDay, useTimeZone, useToday } from "./when";

/** The day something happened, by the reader's own calendar: "Today", "October 16". */
export function OnDay({
  at,
  inSentence = false,
  className,
}: {
  at: string;
  /** After other words: "Updated today". */
  inSentence?: boolean;
  className?: string;
}) {
  const timeZone = useTimeZone();
  const today = useToday(timeZone);
  const name = dayName(isoDay(at, timeZone), today, false);
  return (
    <time
      dateTime={at}
      className={cn(
        "transition-opacity duration-200 motion-reduce:transition-none",
        !today && "opacity-0",
        className,
      )}
    >
      {inSentence ? name.replace(/^(To|Yester)day$/, (word) => word.toLowerCase()) : name}
    </time>
  );
}
