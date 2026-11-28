"use client";

import { useSyncExternalStore } from "react";
import { createLocalStore, useNow } from "@/lib/local-store";
import { addDays, daysBetween, isIsoDay, localIsoDay } from "./dates";
import {
  bitwill,
  initialHeirs,
  initialReadiness,
  initialReserveShare,
  letterRecipients,
  readinessItems,
  type Heir,
  type Letter,
  type ReadinessId,
} from "./sample";

/**
 * Everything the visitor can change in the preview, kept in this browser only.
 *
 * Each store starts from the sample data. What comes back out of localStorage
 * is checked before it is used, so a stale or hand-edited value falls back to
 * the sample instead of breaking a page.
 */

const KEY = "cryspar.portal.v1";
const NO_LETTERS: Letter[] = [];

const readinessStore = createLocalStore<ReadinessId[]>(`${KEY}.readiness`, initialReadiness);
const reserveStore = createLocalStore<number>(`${KEY}.reserve`, initialReserveShare);
const heirsStore = createLocalStore<Heir[]>(`${KEY}.heirs`, initialHeirs);
const checkInStore = createLocalStore<string>(`${KEY}.check-in`, bitwill.lastCheckIn);
const lettersStore = createLocalStore<Letter[]>(`${KEY}.letters`, NO_LETTERS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/* ───────────── Readiness ───────────── */

function cleanReadiness(value: unknown): ReadinessId[] {
  if (!Array.isArray(value)) return initialReadiness;
  return readinessItems.map((item) => item.id).filter((id) => value.includes(id));
}

/** The ids of the readiness items that are in place, in checklist order. */
export function useReadiness(): ReadinessId[] {
  return cleanReadiness(readinessStore.useStore());
}

export function setReadiness(id: ReadinessId, inPlace: boolean) {
  readinessStore.set((stored) => {
    const rest = cleanReadiness(stored).filter((other) => other !== id);
    return inPlace ? [...rest, id] : rest;
  });
}

/* ───────────── Revival reserve ───────────── */

export const RESERVE_STEP = 5;

function cleanShare(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return initialReserveShare;
  const stepped = Math.round(value / RESERVE_STEP) * RESERVE_STEP;
  return Math.min(100, Math.max(0, stepped));
}

/** Share of the estate held in reserve for the member, 0–100. */
export function useReserveShare(): number {
  return cleanShare(reserveStore.useStore());
}

export function setReserveShare(share: number) {
  reserveStore.set(cleanShare(share));
}

/* ───────────── Heirs ───────────── */

function isHeir(value: unknown): value is Heir {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.relationship === "string" &&
    typeof value.share === "number" &&
    Number.isInteger(value.share) &&
    value.share >= 0 &&
    value.share <= 100
  );
}

/** Keeps the first entry for each id, so a doubled id cannot reach React keys or element ids. */
function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function cleanHeirs(value: unknown): Heir[] {
  return Array.isArray(value) ? uniqueById(value.filter(isHeir)) : initialHeirs;
}

export function useHeirs(): Heir[] {
  return cleanHeirs(heirsStore.useStore());
}

export function updateHeirs(update: (heirs: Heir[]) => Heir[]) {
  heirsStore.set((stored) => update(cleanHeirs(stored)));
}

/* ───────────── BitWill check-ins ───────────── */

export type CheckIn = {
  lastCheckIn: string;
  /** The day the dormancy window closes if nothing else is recorded. */
  dueOn: string;
  /** Days until then; negative once it has passed. Null until the clock is known. */
  daysLeft: number | null;
};

export function useCheckIn(): CheckIn {
  const stored: unknown = checkInStore.useStore();
  const now = useNow();
  const lastCheckIn = isIsoDay(stored) ? stored : bitwill.lastCheckIn;
  const dueOn = addDays(lastCheckIn, bitwill.dormancyWindowDays);
  const daysLeft = now === null ? null : daysBetween(localIsoDay(now), dueOn);
  return { lastCheckIn, dueOn, daysLeft };
}

export function recordCheckIn(day: string) {
  if (isIsoDay(day)) checkInStore.set(day);
}

/* ───────────── Letters ───────────── */

function isLetter(value: unknown): value is Letter {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.body === "string" &&
    isIsoDay(value.savedOn) &&
    letterRecipients.some((recipient) => recipient.id === value.to)
  );
}

function cleanLetters(value: unknown): Letter[] {
  return Array.isArray(value) ? uniqueById(value.filter(isLetter)) : NO_LETTERS;
}

/** Saved letters, newest first. */
export function useLetters(): Letter[] {
  return cleanLetters(lettersStore.useStore());
}

export function updateLetters(update: (letters: Letter[]) => Letter[]) {
  lettersStore.set((stored) => update(cleanLetters(stored)));
}

/* ───────────── Reset ───────────── */

let epoch = 0;
const epochListeners = new Set<() => void>();

function subscribeEpoch(listener: () => void) {
  epochListeners.add(listener);
  return () => {
    epochListeners.delete(listener);
  };
}

/**
 * Counts resets. The portal keys its pages on this number, so half-typed
 * drafts and open forms are cleared along with the saved changes.
 */
export function usePreviewEpoch(): number {
  return useSyncExternalStore(
    subscribeEpoch,
    () => epoch,
    () => 0,
  );
}

/** Put every store back to the sample data. */
export function resetPreview() {
  readinessStore.reset();
  reserveStore.reset();
  heirsStore.reset();
  checkInStore.reset();
  lettersStore.reset();
  epoch += 1;
  epochListeners.forEach((listener) => listener());
}

/* ───────────── Hydration ───────────── */

function subscribeNever() {
  return () => {};
}

/**
 * False on the server and during hydration, true afterwards. Lets a page hold
 * back an empty state until the saved value has had its chance to arrive.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/* ───────────── Ids ───────────── */

let sequence = 0;

/** A short unique id. Reads the clock, so call it from event handlers only. */
export function newId(prefix: string): string {
  sequence += 1;
  const random = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${Date.now().toString(36)}-${sequence.toString(36)}${random}`;
}
