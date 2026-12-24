"use client";

import {
  clockTime,
  dayName,
  isoDay,
  useTimeZone,
  useToday,
} from "@/components/portal/messages/when";
import { cn } from "@/lib/cn";

/** "Today", "Yesterday", "December 22", and the year when it is another one. */
function shortDay(day: string, today: string): string {
  const name = dayName(day, today);
  if (name === "Today" || name === "Yesterday") return name;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: today && day.slice(0, 4) !== today.slice(0, 4) ? "numeric" : undefined,
  }).format(new Date(`${day}T00:00:00Z`));
}

/**
 * When something happened, by the reader's own clock: "Today, 2:05 PM". It
 * holds its place unseen until the page is awake and knows that clock. The
 * full date and the time zone are in the title.
 */
export function When({
  at,
  show = "both",
  inSentence = false,
  className,
}: {
  at: string;
  /** "since" is the time when it was today and the day when it was earlier: "since 2:05 PM", "since yesterday". */
  show?: "both" | "day" | "time" | "since";
  /** "yesterday" instead of "Yesterday". With "on", a date reads "on December 22". */
  inSentence?: boolean | "on";
  className?: string;
}) {
  const timeZone = useTimeZone();
  const today = useToday(timeZone);
  const name = shortDay(isoDay(at, timeZone), today);
  const near = name === "Today" || name === "Yesterday";
  const day = !inSentence ? name : near ? name.toLowerCase() : inSentence === "on" ? `on ${name}` : name;
  const time = clockTime(at, timeZone);
  const text = {
    both: `${day}, ${time}`,
    day,
    time,
    since: name === "Today" ? time : day,
  }[show];
  return (
    <time
      dateTime={at}
      title={
        today
          ? new Intl.DateTimeFormat("en-US", {
              timeZone,
              dateStyle: "full",
              timeStyle: "long",
            }).format(new Date(at))
          : undefined
      }
      className={cn(
        "transition-opacity duration-200 motion-reduce:transition-none",
        !today && "opacity-0",
        className,
      )}
    >
      {text}
    </time>
  );
}
