"use client";

import { type ReactNode, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/*
 * For a part of the page that can come to stand elsewhere on it while it is in
 * use, as a form does when its person goes from the list to the top. React
 * would make it anew there, and then it knows nothing of what is under way in
 * it or was refused, and the cursor is lost. So <Movable> draws it into an
 * element of its own and never goes anywhere itself, and <PlaceOf> takes that
 * element in, wherever it belongs at the moment.
 */

/** The elements by the id of what is in them. Whoever shows both parts holds it: useRef(new Map()). */
export type Movables = RefObject<Map<string, HTMLElement>>;

/** Draws the part itself. It has to come before every place it can stand in. */
export function Movable({ id, all, children }: { id: string; all: Movables; children: ReactNode }) {
  const [element] = useState(() => document.createElement("div"));
  useLayoutEffect(() => {
    const { current: elements } = all;
    elements.set(id, element);
    return () => {
      elements.delete(id);
    };
  }, [id, all, element]);
  return createPortal(children, element);
}

/** Where it stands at the moment. */
export function PlaceOf({ id, all }: { id: string; all: Movables }) {
  const place = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = all.current.get(id);
    if (!element) return;
    place.current?.append(element);
    goOnWriting(element);
    return () => rememberCursor(element);
  }, [id, all]);
  return <div ref={place} />;
}

/* An element that is taken out of the page loses the cursor, also when it comes right back in. */

let cursor: { field: HTMLInputElement; from: number | null; to: number | null } | null = null;

function rememberCursor(element: HTMLElement) {
  const field = document.activeElement as HTMLInputElement | null;
  if (!field || !element.contains(field)) return;
  // Only a line of text has a place in it to go back to. An email address gives none away.
  cursor = { field, from: field.selectionStart ?? null, to: field.selectionEnd ?? null };
  // Its new place takes it in at once, or there is none.
  queueMicrotask(() => {
    cursor = null;
  });
}

function goOnWriting(element: HTMLElement) {
  if (!cursor || !element.contains(cursor.field)) return;
  const { field, from, to } = cursor;
  field.focus();
  if (from !== null) field.setSelectionRange(from, to);
}
