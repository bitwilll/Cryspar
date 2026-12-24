"use client";

import { useId } from "react";
import { Button } from "@/components/ui";
import { LETTER_TO, type LetterTo, LIMITS } from "@/lib/account/model";
import { Field, inputStyles, Options } from "../controls";
import type { LetterText } from "./words";

/** Who a letter is for, and the name on the envelope. */
export function Envelope({
  to,
  toName,
  names = [],
  onChange,
}: {
  to: LetterTo;
  toName: string;
  /** Names to choose from, for whoever would rather not type one. */
  names?: string[];
  onChange: (changes: Partial<Pick<LetterText, "to" | "toName">>) => void;
}) {
  const id = useId();
  return (
    <>
      <Options
        legend="Who is it for?"
        options={LETTER_TO}
        chosen={[to]}
        onChange={([next]) => onChange({ to: next })}
        // It lies on white paper, where a white answer would not show.
        className="[&_label]:hover:bg-haze/30 [&_label]:has-checked:bg-haze/45 [&_label]:has-checked:shadow-none"
      />
      {to === "family" ? (
        <div className="mt-5">
          <Field label="Their name, for the envelope" htmlFor={id}>
            <input
              id={id}
              type="text"
              name="toName"
              value={toName}
              maxLength={LIMITS.name}
              // Someone else's name, so the browser must not offer the writer's own.
              autoComplete="off"
              onChange={(event) => onChange({ toName: event.target.value })}
              className={inputStyles}
            />
          </Field>
          {names.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {names.map((name) => (
                <Button
                  key={name}
                  variant="quiet"
                  size="sm"
                  className="min-h-11 max-w-full"
                  aria-pressed={name === toName}
                  onClick={() => onChange({ toName: name })}
                >
                  <span className="truncate">{name}</span>
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
