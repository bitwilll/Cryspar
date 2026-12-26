"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { type Problem, ProblemMessage } from "@/components/portal/actions";
import { Field, inputStyles, moveFocus, RoomLeft, useOnHide } from "@/components/portal/controls";
import { cn } from "@/lib/cn";

/**
 * For the one line a form cannot do without. `given` refuses an empty one
 * before anything is sent, and `missing` is the reason for its TextField.
 */
export function useNeeded(reason: string) {
  const [missing, setMissing] = useState<Problem | null>(null);
  useOnHide(() => setMissing(null));

  function given(value: string): boolean {
    const there = value.trim() !== "";
    setMissing(there ? null : { error: reason });
    return there;
  }

  return { missing, given };
}

/**
 * One line to type. When what was typed is refused, the reason stands under it
 * and is read out, and the line takes the focus. Typing takes the reason away.
 */
export function TextField({
  id,
  label,
  hint,
  value,
  problem = null,
  onChange,
  className,
  ...props
}: Omit<ComponentProps<"input">, "onChange"> & {
  id: string;
  label: string;
  value: string;
  hint?: string;
  /** Why it was refused, when it is this line that was. */
  problem?: Problem | null;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [answered, setAnswered] = useState<Problem | null>(null);
  const refusal = problem === answered ? null : problem;

  // An answer takes a moment, so a refusal can only be pointed out afterwards.
  useEffect(() => {
    if (refusal) moveFocus(input.current, { within: input.current?.form });
  }, [refusal]);

  return (
    <Field label={label} htmlFor={id}>
      <input
        autoComplete="off"
        {...props}
        ref={input}
        id={id}
        value={value}
        aria-invalid={refusal ? true : undefined}
        aria-describedby={`${id}-more`}
        onChange={(event) => {
          setAnswered(problem);
          onChange(event.target.value);
        }}
        className={cn(inputStyles, className)}
      />
      <div id={`${id}-more`}>
        <ProblemMessage problem={refusal} className="mt-2" />
        {props.maxLength ? <RoomLeft id={`${id}-left`} length={value.length} most={props.maxLength} /> : null}
        {hint ? <p className="type-label mt-1.5 font-normal text-fathom">{hint}</p> : null}
      </div>
    </Field>
  );
}

/** A few lines to type. What is pasted is cut where the box is full, so it says when that is near. */
export function TextBox({
  id,
  label,
  hint,
  value,
  maxLength,
  onChange,
  ...props
}: Omit<ComponentProps<"textarea">, "onChange"> & {
  id: string;
  label: ReactNode;
  hint?: string;
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="type-label mb-1.5 block text-abyss">
        {label}
      </label>
      <textarea
        rows={2}
        {...props}
        id={id}
        value={value}
        maxLength={maxLength}
        aria-describedby={`${id}-more`}
        onChange={(event) => onChange(event.target.value)}
        className="block w-full min-w-0 resize-y rounded-xl bg-white/90 px-4 py-3 leading-normal text-abyss ring-1 ring-inset ring-abyss/55 transition-shadow duration-200 hover:ring-abyss/80 forced-colors:border"
      />
      <div id={`${id}-more`}>
        <RoomLeft id={`${id}-left`} length={value.length} most={maxLength} />
        {hint ? <p className="type-label mt-1.5 font-normal text-fathom">{hint}</p> : null}
      </div>
    </div>
  );
}
