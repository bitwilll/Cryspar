"use client";

import { useSyncExternalStore } from "react";

/*
 * Days and times by the reader's own clock. The server cannot know that clock,
 * so until the page is awake these answer in UTC. A day can be shown at once;
 * a time had better wait, unseen, until there is a "today".
 */

const never = () => () => {};

/*
 * A page can stay open past midnight, and what it calls "today" is then
 * yesterday. One clock looks for everything that shows a day: once a minute,
 * and whenever someone comes back to the page, because a computer that slept
 * has missed its minutes.
 */
const showing = new Set<() => void>();
let day = "";
let clock: ReturnType<typeof setInterval> | undefined;

function look() {
  const now = new Date().toDateString();
  if (now === day) return;
  day = now;
  for (const tell of showing) tell();
}

function onNewDay(tell: () => void) {
  if (showing.size === 0) {
    day = new Date().toDateString();
    clock = setInterval(look, 60_000);
    document.addEventListener("visibilitychange", look);
  }
  showing.add(tell);
  return () => {
    showing.delete(tell);
    if (showing.size > 0) return;
    clearInterval(clock);
    document.removeEventListener("visibilitychange", look);
  };
}

export function useTimeZone(): string {
  return useSyncExternalStore(
    never,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "UTC",
  );
}

/** Today where the reader is, as an ISO day. Empty until the page is awake. */
export function useToday(timeZone: string): string {
  return useSyncExternalStore(
    onNewDay,
    () => isoDay(new Date().toISOString(), timeZone),
    () => "",
  );
}

/** The day a moment falls on in a time zone, as an ISO day. */
export function isoDay(at: string, timeZone: string): string {
  // Canada writes dates the ISO way.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(at));
}

/** "Today", "Yesterday", "Friday, November 27", with the year when it is another one. */
export function dayName(day: string, today: string, weekday = true): string {
  if (day === today) return "Today";
  const date = new Date(`${day}T00:00:00Z`);
  if (today && Date.parse(`${today}T00:00:00Z`) - date.getTime() === 86_400_000) return "Yesterday";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: weekday ? "long" : undefined,
    month: "long",
    day: "numeric",
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  }).format(date);
}

export function clockTime(at: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(
    new Date(at),
  );
}
