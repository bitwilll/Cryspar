"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

const isChoice = (field: Element): field is HTMLInputElement =>
  field instanceof HTMLInputElement && (field.type === "radio" || field.type === "checkbox");
const isText = (field: Element): field is HTMLInputElement | HTMLTextAreaElement =>
  field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement;

/** Makes React hear of what stands in a field as if it had been written or chosen just now. */
function tell(field: Element) {
  if (isChoice(field)) {
    // Of a group of radio buttons only the one that was chosen has something to say.
    if (field.checked === field.defaultChecked || (field.type === "radio" && !field.checked)) return;
    field.checked = !field.checked;
    field.click();
  } else if (isText(field) && field.value !== field.defaultValue) {
    // React watches the field's own `value` and hears nothing of a value it knows already. So it is told
    // the old one, and the new one goes in past it.
    const { value } = field;
    field.value = field.defaultValue;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set?.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

/** Shows what the page came with. */
function putBack(field: Element) {
  if (isChoice(field)) field.checked = field.defaultChecked;
  else if (isText(field)) field.value = field.defaultValue;
}

/**
 * On a slow connection a page can be written in before it is awake. A field
 * whose value React holds would drop that at the next key. So as soon as the
 * form is awake, React hears of whatever stands in it already.
 *
 * After a reload or a step back it can also be the browser that has filled the
 * fields, with what stood there before. The page may know better by now.
 *
 * Once for each form: a page that is left and shown again wakes a second time,
 * and by then React knows what stands in it.
 */
export function useEarly(form: RefObject<HTMLFormElement | null>) {
  const done = useRef(false);
  useLayoutEffect(() => {
    if (done.current) return;
    done.current = true;
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const again = visit?.type === "reload" || visit?.type === "back_forward";
    for (const field of form.current?.elements ?? []) (again ? putBack : tell)(field);
  }, [form]);
}
