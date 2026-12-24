"use client";

import { dayName, isoDay, useTimeZone, useToday } from "../messages/when";

/** A moment as it reads inside a sentence, by the reader's own clock: "today", "on Friday, November 27". */
export function useWhen(): (at: string) => string {
  const timeZone = useTimeZone();
  const today = useToday(timeZone);
  return (at) => {
    const name = dayName(isoDay(at, timeZone), today);
    return name === "Today" || name === "Yesterday" ? name.toLowerCase() : `on ${name}`;
  };
}
