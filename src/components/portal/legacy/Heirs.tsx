"use client";

import { type ComponentProps, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui";
import { named } from "@/lib/account/legacy";
import { type Heir, LIMITS, type Person } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { useLive } from "@/lib/live";
import { ConfirmButton, Field, inputStyles } from "../controls";
import { divided, ofTheWhole, sumInWords, total } from "./words";

/** How many people are offered by name. The others are a line to type. */
const OFFERED = 4;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** What stands in the field, as a whole share: "33.3" and "33,3" are 33. Null where it cannot be one. */
function shareOf(text: string): number | null {
  if (!/^\d*[.,]?\d*$/.test(text)) return null;
  const share = Math.round(Number(text.replace(",", ".")) || 0);
  return share <= 100 ? share : null;
}

/** A share in whole percent. While they are in the field it shows what they typed, so that "7.5" does not become 75. */
function ShareInput({
  share,
  onShare,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "onBlur"> & {
  share: number;
  onShare: (share: number) => void;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={6}
      value={typed !== null && shareOf(typed) === share ? typed : share}
      onFocus={(event) => event.target.select()}
      onChange={(event) => {
        const text = event.target.value.replace(/[^\d.,]/g, "");
        const next = shareOf(text);
        // A key that would make more than the whole changes nothing.
        if (next === null) return;
        setTyped(text);
        onShare(next);
      }}
      onBlur={() => setTyped(null)}
    />
  );
}

/** Who receives what goes now: a name, who they are, and their part of it. */
export function Heirs({
  heirs,
  reserveShare,
  people,
  begun,
  onChange,
}: {
  heirs: Heir[];
  reserveShare: number;
  /** Whether the draft says anything yet. Until it does, adding someone is the thing to do here. */
  begun: boolean;
  /** Family and friends from the people page, offered by name. */
  people: Person[];
  onChange: (heirs: Heir[]) => void;
}) {
  const live = useLive();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLParagraphElement>(null);
  const sum = total(named(heirs));
  const offered = people
    .filter(({ role, name }) => (role === "family" || role === "friend") && !heirs.some((heir) => same(heir.name, name)))
    .slice(0, OFFERED);
  const full = heirs.length >= LIMITS.heirs;
  const even = divided(heirs);
  const uneven = heirs.length > 1 && heirs.some(({ share }, index) => share !== even[index].share);

  function append({ name, relationship }: Pick<Heir, "name" | "relationship">) {
    const heir = { id: crypto.randomUUID(), name, relationship, share: Math.max(0, 100 - total(heirs)) };
    flushSync(() => onChange([...heirs, heir]));
    // With the name already there, the share is what is left to say.
    box.current?.querySelector<HTMLInputElement>(`[data-heir="${heir.id}"] [name="${name ? "share" : "name"}"]`)?.focus();
  }

  function change(heir: Heir, changes: Partial<Heir>) {
    onChange(heirs.map((other) => (other.id === heir.id ? { ...other, ...changes } : other)));
  }

  function remove(heir: Heir) {
    flushSync(() => onChange(heirs.filter((other) => other.id !== heir.id)));
    add.current?.focus();
  }

  function divide() {
    flushSync(() => onChange(even));
    // The button has gone, now that there is nothing left to even out.
    summary.current?.focus({ preventScroll: true });
  }

  return (
    <div ref={box} className="@container">
      {heirs.length ? (
        <ul className="grid gap-y-7 @[34rem]:gap-y-4">
          {heirs.map((heir, index) => {
            const field = (name: "name" | "relationship") => ({
              id: `${id}-${heir.id}-${name}`,
              name,
              value: heir[name],
              maxLength: LIMITS[name],
              // The same as the rest of the page: until it is awake it can only be read.
              readOnly: !live,
              autoComplete: "off",
              className: inputStyles,
              onChange: (event: { target: HTMLInputElement }) => change(heir, { [name]: event.target.value }),
            });
            // One line of labels stands over the list where it is wide enough for the fields to share a row.
            const label = (text: string) => <span className={cn(index > 0 && "@[34rem]:sr-only")}>{text}</span>;
            return (
              <li
                key={heir.id}
                data-heir={heir.id}
                className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-start gap-x-3 gap-y-3 @[34rem]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_6rem_auto]"
              >
                <Field label={label("Name")} htmlFor={`${id}-${heir.id}-name`} className="@max-[34rem]:col-span-2">
                  <input type="text" {...field("name")} />
                </Field>
                <Field label={label("Who they are to you")} htmlFor={`${id}-${heir.id}-relationship`}>
                  <input type="text" {...field("relationship")} />
                </Field>
                <Field label={label("Share")} htmlFor={`${id}-${heir.id}-share`}>
                  <span className="relative block">
                    <ShareInput
                      id={`${id}-${heir.id}-share`}
                      name="share"
                      share={heir.share}
                      readOnly={!live}
                      onShare={(share) => change(heir, { share })}
                      aria-invalid={sum > 100 || undefined}
                      aria-describedby={`${id}-sum`}
                      className={cn(inputStyles, "tabular pr-9 text-right")}
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-fathom">
                      %
                    </span>
                  </span>
                </Field>
                <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 @[34rem]:contents">
                  <div
                    className={cn(
                      "has-[[role=group]]:col-span-full",
                      index === 0 ? "@[34rem]:mt-[1.6875rem]" : "@[34rem]:mt-2",
                    )}
                  >
                    {heir.name.trim() ? (
                      <ConfirmButton
                        label="Remove"
                        context={heir.name}
                        question={`Take ${heir.name.trim()} out of this draft?`}
                        confirmLabel="Remove"
                        keepLabel="Keep"
                        onConfirm={() => remove(heir)}
                      />
                    ) : (
                      <Button variant="quiet" size="sm" className="min-h-11" onClick={() => remove(heir)}>
                        Remove<span className="sr-only"> this line</span>
                      </Button>
                    )}
                  </div>
                  {reserveShare > 0 && heir.name.trim() && heir.share > 0 ? (
                    <p className="type-small tabular text-fathom @[34rem]:col-span-2 @[34rem]:col-start-3 @[34rem]:-mt-1.5 @[34rem]:pl-1">
                      {ofTheWhole(heir.share, reserveShare)} of everything
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <p
        ref={summary}
        id={`${id}-sum`}
        role="status"
        tabIndex={-1}
        className={cn("type-body mt-5 outline-none first:mt-0", sum > 100 ? "text-rose-ink" : "text-abyss")}
      >
        {sumInWords(heirs)}
      </p>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {full ? (
          <p className="type-small basis-full text-fathom">
            A draft holds {LIMITS.heirs} people. Take one out to add another.
          </p>
        ) : (
          <>
            {offered.map((person, index) => (
              <Button
                key={person.id}
                variant={begun || index > 0 ? "quiet" : "primary"}
                size="sm"
                className="min-h-11 max-w-full"
                onClick={() => append(person)}
              >
                <span className="truncate">Add {person.name}</span>
              </Button>
            ))}
            <Button
              ref={add}
              variant={begun || offered.length ? "quiet" : "primary"}
              size="sm"
              className="min-h-11"
              onClick={() => append({ name: "", relationship: "" })}
            >
              {offered.length || heirs.length ? "Add someone else" : "Add someone"}
            </Button>
          </>
        )}
        {uneven ? (
          <Button variant="quiet" size="sm" className="min-h-11" onClick={divide}>
            Divide equally
          </Button>
        ) : null}
      </div>
    </div>
  );
}
