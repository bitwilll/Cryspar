"use client";

import { useSyncExternalStore } from "react";

/**
 * A small localStorage-backed store for the member portal preview.
 *
 * Built on useSyncExternalStore so the first render matches the server (the
 * initial value) and the saved value arrives right after hydration, with no
 * setState-in-effect and no hydration mismatch.
 */
export function createLocalStore<T>(key: string, initial: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cached: T = initial;
  let memoryOnly = false;

  function read(): T {
    if (memoryOnly) return cached;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      memoryOnly = true;
      return cached;
    }
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      if (raw === null) {
        cached = initial;
      } else {
        try {
          cached = JSON.parse(raw) as T;
        } catch {
          cached = initial;
        }
      }
    }
    return cached;
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function set(next: T | ((previous: T) => T)) {
    const value =
      typeof next === "function" ? (next as (previous: T) => T)(read()) : next;
    const raw = JSON.stringify(value);
    cached = value;
    cachedRaw = raw;
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      memoryOnly = true;
    }
    notify();
  }

  function reset() {
    cached = initial;
    cachedRaw = null;
    try {
      window.localStorage.removeItem(key);
    } catch {
      memoryOnly = true;
    }
    notify();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function useStore(): T {
    return useSyncExternalStore(subscribe, read, () => initial);
  }

  return { useStore, set, reset, get: read };
}

/* The current time, to the minute. Null on the server and during hydration. */
let nowCache = 0;

function readNow(): number {
  const minute = Math.floor(Date.now() / 60_000) * 60_000;
  if (minute !== nowCache) nowCache = minute;
  return nowCache;
}

function subscribeNow(listener: () => void) {
  const id = window.setInterval(listener, 30_000);
  return () => window.clearInterval(id);
}

export function useNow(): number | null {
  return useSyncExternalStore<number | null>(subscribeNow, readNow, () => null);
}
