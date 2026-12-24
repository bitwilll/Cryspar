"use client";

import { dayName, isoDay, useTimeZone, useToday } from "@/components/portal/messages/when";
import { PageHeader } from "@/components/portal/primitives";
import { cn } from "@/lib/cn";
import type { Activity } from "@/server/core/admin";
import { Entry } from "./Entry";
import { Part } from "./Part";
import { When } from "./When";

function byDay(entries: Activity[], timeZone: string): Array<{ day: string; entries: Activity[] }> {
  const days: Array<{ day: string; entries: Activity[] }> = [];
  for (const entry of entries) {
    const day = isoDay(entry.at, timeZone);
    const last = days.at(-1);
    if (last?.day === day) last.entries.push(entry);
    else days.push({ day, entries: [entry] });
  }
  return days;
}

/** The log, day by day: who did what, and for whom. */
export function ActivityLog({
  entries,
  most,
}: {
  entries: Activity[];
  /** How many entries were asked for, to say so when there are older ones. */
  most: number;
}) {
  const timeZone = useTimeZone();
  const today = useToday(timeZone);
  return (
    <>
      <PageHeader title="Activity">
        What the team changed, newest first. Looking at something leaves no entry.
      </PageHeader>
      {entries.length === 0 ? (
        <p className="type-body max-w-[34rem] text-fathom">
          Nothing yet. The first change anyone makes here will be the first line.
        </p>
      ) : (
        <div className={cn("transition-opacity duration-200 motion-reduce:transition-none", !today && "opacity-0")}>
          {byDay(entries, timeZone).map(({ day, entries: lines }) => (
            <Part key={day} id={`day-${day}`} title={dayName(day, today)}>
              <ol className="-my-2.5 divide-y divide-abyss/10">
                {lines.map((entry) => (
                  <li key={entry.id} className="flex items-baseline gap-x-5 py-2.5 leading-normal text-fathom">
                    <When at={entry.at} show="time" className="type-small tabular w-[4.5rem] flex-none" />
                    <Entry entry={entry} />
                  </li>
                ))}
              </ol>
            </Part>
          ))}
        </div>
      )}
      {entries.length >= most ? (
        <p className="type-small border-t border-abyss/15 pt-4 text-fathom">
          These are the latest {most} entries. Older ones are kept.
        </p>
      ) : null}
    </>
  );
}
