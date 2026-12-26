"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

const isChoice = (field: Element): field is HTMLInputElement =>
  field instanceof HTMLInputElement && (field.type === "radio" || field.type === "checkbox");
const isText = (field: Element): field is HTMLInputElement | HTMLTextAreaElement =>
  field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement;

/** What a list came with. Where nothing in it is marked, that is the first line. */
const givenIn = ({ options }: HTMLSelectElement) =>
  ([...options].find((option) => option.defaultSelected) ?? options[0])?.value;

/** Makes React hear of what stands in a field as if it had been written or chosen just now. */
function tell(field: Element) {
  if (field instanceof HTMLSelectElement) {
    if (field.value !== givenIn(field)) field.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (isChoice(field)) {
    // Of a group of radio buttons only the one that was chosen has something to say.
    if (field.checked === field.defaultChecked || (field.type === "radio" && !field.checked)) return;
    field.checked = !field.checked;
    field.click();
  } else if (isText(field) && field.value !== field.defaultValue) {
    // React watches the field's own `value` and hears nothing of a value it knows already. So it is told
    // the old one, and the new one goes in past it.
    const { value } = field;
    field.value = field.defaultValue;
    // Or it was only the browser, which can spell an address in its own way.
    if (field.value === value) return;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set?.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

/**
 * Whether a browser may have filled this in by itself. It never does where the field or the form around it says
 * autocomplete="off", also when the field has a word of its own for what belongs in it. Lists and text boxes go
 * by the form alone.
 */
function mayBeOld(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  const own = field instanceof HTMLInputElement ? field.getAttribute("autocomplete") : null;
  return own !== "off" && field.form?.getAttribute("autocomplete") !== "off";
}

/** Shows what the page came with. */
function putBack(field: Element) {
  if (field instanceof HTMLSelectElement) field.value = givenIn(field) ?? "";
  else if (isChoice(field)) field.checked = field.defaultChecked;
  else if (isText(field)) field.value = field.defaultValue;
}

/**
 * On a slow connection a page can be written in before it is awake. A field
 * whose value React holds would drop that at the next key, and a choice would
 * be lit that nothing on the page knows of. So as soon as a form, or any other
 * part with fields in it, is awake, React hears of whatever stands there.
 *
 * After a reload or a step back it can also be the browser that has filled the
 * fields, with what stood there before. The page may know better by now, so
 * these go back, all but the one they are in already. Where fields belong
 * together, as a name and a number do, that would leave half of what was
 * written. So the browser is told to keep out there: autoComplete="off".
 *
 * A text box that came with words in it is beyond this: React puts them back
 * first. It can only be read until the page is awake (useLive).
 *
 * Once for each of them: a page that is left and shown again wakes a second
 * time, and by then React knows what stands in it.
 */
export function useEarly(part: RefObject<HTMLElement | null>) {
  const done = useRef(false);
  useLayoutEffect(() => {
    if (done.current) return;
    done.current = true;
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const again = visit?.type === "reload" || visit?.type === "back_forward";
    const theirs = document.activeElement;
    // Theirs comes first: putting back another button of its group would take their press away.
    const all =
      part.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        "input, select, textarea",
      ) ?? [];
    const fields = [...all].sort((a, b) => Number(b === theirs) - Number(a === theirs));
    for (const field of fields) (again && field !== theirs && mayBeOld(field) ? putBack : tell)(field);
  }, [part]);
}
