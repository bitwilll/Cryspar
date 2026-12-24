"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { keep, readKept } from "@/lib/account/kept";
import { useIsTour } from "../actions";

type All<T> = Record<string, T>;

const never = () => () => {};

function parsed<T>(text: string): All<T> {
  try {
    return JSON.parse(text || "{}");
  } catch {
    return {};
  }
}

/**
 * What somebody has begun to write and not saved or sent yet, by the id of
 * what it is about. It stays in this tab until it is saved or given up:
 * closing a form, another page and a reload cost nobody a word. `name` tells
 * one place where something is written from another.
 */
export function useBegun<T>(name: string) {
  const tour = useIsTour();
  const text = useSyncExternalStore(
    never,
    () => (tour ? "" : readKept(name)),
    () => "",
  );
  const kept = useMemo(() => parsed<T>(text), [text]);
  const [now, setNow] = useState<All<T> | null>(null);

  useEffect(() => {
    if (now && !tour) keep(name, Object.keys(now).length > 0 ? JSON.stringify(now) : "");
  }, [name, now, tour]);

  /** Keeps what stands there now, worked out from what stood there before. */
  function put(id: string, next: (before: T | undefined) => T) {
    setNow((all) => ({ ...(all ?? kept), [id]: next((all ?? kept)[id]) }));
  }

  /** Lets go of it, once it is saved or given up. */
  function forget(id: string) {
    setNow((all) => Object.fromEntries(Object.entries(all ?? kept).filter(([key]) => key !== id)));
  }

  return { begun: now ?? kept, put, forget };
}
