"use client";

import { type FormEvent, useState } from "react";
import { LIMITS, PERSON_ROLES, type Person, type PersonRole } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { asSentence } from "@/lib/format";
import type { PersonInput } from "@/server/actions/member";
import { ProblemMessage, useAction, useFields, usePortalActions } from "../actions";
import { ActionButton, ConfirmButton, Field, inputStyles, Options, Tick } from "../controls";
import { panel } from "../primitives";

/** What there is to say about someone. */
export type Fields = PersonInput & { role: PersonRole };

export type PersonDraft = {
  /** Only what they have changed, so what is saved elsewhere meanwhile shows through. */
  written: Partial<Fields>;
  /**
   * The names they may stand under: the one that stood here, and each that was sent since. Somebody else can
   * stand in their place by the time this is read again, or saved. Empty until someone new is sent.
   */
  about: string[];
  /** The id of someone new, given with the first thing said about them: sent twice, they are still added once. */
  id?: string;
};

/** What was written that is not so `there` already. */
export function changedFrom(there: PersonInput, written: Partial<Fields>): Partial<Fields> {
  return Object.fromEntries(
    Object.entries(written).filter(([key, value]) => value !== there[key as keyof Fields]),
  );
}

export function toFields(person: Person | null, first = false): Fields {
  return {
    name: person?.name ?? "",
    role: person?.role ?? "family",
    relationship: person?.relationship ?? "",
    email: person?.email ?? "",
    phone: person?.phone ?? "",
    knows: person?.knows ?? false,
    first: person?.first ?? first,
  };
}

/**
 * Adds someone, or changes someone when `person` is given. Whoever opens it
 * moves the focus into it: see `openForm` in PeopleView.
 */
export function PersonForm({
  person = null,
  draft,
  onDraft,
  calledFirst,
  onSaved,
  onRemoved,
  onCancel,
}: {
  person?: Person | null;
  /** What was written here and is not saved yet, if anything was. */
  draft: PersonDraft | undefined;
  onDraft: (draft: PersonDraft) => void;
  /** Who is called first at the moment, if anyone. */
  calledFirst: Person | null;
  /** What is saved: only what was changed about `person`, or all there is about someone new. */
  onSaved: (written: Partial<Fields>, person: Person | null) => void;
  onRemoved: (person: Person) => void;
  onCancel: (person: Person | null) => void;
}) {
  const { savePerson, removePerson } = usePortalActions();
  const written = draft?.written ?? {};
  const shown = toFields(person, calledFirst === null);
  const input = { ...shown, ...written };
  // The box ticks itself while this page knows of nobody who is called first. The server knows for certain, so it
  // hears of the box only when it was pressed.
  const added = { ...input, first: written.first };
  const names = draft?.about ?? (person ? [person.name] : []);
  /** Whether a save had no answer. What it carried may have got there all the same. */
  const [unsure, setUnsure] = useState(false);
  const save = useAction(
    savePerson,
    () => onSaved(person ? written : added, person),
    ({ unanswered }) => {
      if (unanswered) setUnsure(true);
      // Nobody stands under a name that was refused. Whoever does is someone else, added in another window.
      else if (draft) onDraft({ ...draft, about: names });
    },
  );
  const remove = useAction(removePerson, () => person && onRemoved(person));
  const { around, field, rest } = useFields(save.problem, ["name", "relationship", "phone", "email"]);
  const replaces = input.first && calledFirst && calledFirst.id !== person?.id ? calledFirst : null;

  function change(changes: Partial<Fields>) {
    // It holds still while it is saved.
    if (save.pending) return;
    const now = { ...written, ...changes };
    onDraft({
      about: names,
      ...(person ? null : { id: draft?.id ?? crypto.randomUUID() }),
      // What is put back as it was is not a change, unless something else may have got there.
      written: unsure ? now : changedFrom(shown, now),
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    remove.clear();
    const id = person?.id ?? draft?.id ?? crypto.randomUUID();
    // They may stand under the name in it from now on, also if no answer comes.
    const about = written.name ? [...new Set([...names, written.name])] : names;
    // About someone on the list, only what was changed here: the rest may be newer than this page shows.
    if (person) save.run(written, id, undefined, names);
    // Whoever is new is known by the name they are given here. Somebody else can have their id already.
    else save.run(added, id, added, about);
    if (draft) onDraft({ ...draft, ...(person ? null : { id }), about });
  }

  function line(name: "name" | "relationship" | "phone" | "email") {
    return {
      ...field(name),
      value: input[name],
      onChange: (event: { target: HTMLInputElement }) => change({ [name]: event.target.value }),
      className: inputStyles,
      maxLength: LIMITS[name],
      // These are someone else's details, so the browser must not offer the writer's own.
      autoComplete: "off",
    };
  }

  return (
    <form
      method="dialog"
      data-form={person?.id ?? "new"}
      noValidate
      onSubmit={submit}
      aria-label={person ? `Change ${person.name}` : "Add someone"}
      className={cn(panel, "grid scroll-my-4 gap-x-6 gap-y-5 sm:grid-cols-2")}
    >
      <Field label="Name" {...around("name")}>
        <input type="text" {...line("name")} />
      </Field>
      <Field label="Who they are to you" {...around("relationship")}>
        <input type="text" placeholder="Sister, old friend, estate lawyer" {...line("relationship")} />
      </Field>
      <Options
        className="sm:col-span-2"
        legend="Their part in your plan"
        options={PERSON_ROLES}
        chosen={[input.role]}
        short
        onChange={([role]) => change({ role })}
      />
      <Field label="Phone number" {...around("phone")}>
        <input type="tel" {...line("phone")} />
      </Field>
      <Field label="Email address" {...around("email")}>
        <input type="email" autoCapitalize="off" spellCheck={false} {...line("email")} />
      </Field>

      <div className="grid sm:col-span-2">
        <Tick checked={input.knows} onChange={(knows) => change({ knows })}>
          They know about my plan
        </Tick>
        <Tick checked={input.first} onChange={(first) => change({ first })}>
          Call them before anyone else
          {replaces ? (
            <span className="type-small block wrap-anywhere text-fathom">
              {asSentence(`This takes the place of ${replaces.name}`)}
            </span>
          ) : null}
        </Tick>
      </div>

      {/* While it asks whether to remove, nothing else stands beside the question. */}
      <div className="group flex flex-wrap items-center gap-3 sm:col-span-2">
        <ActionButton
          type="submit"
          className="group-has-[[role=group]]:hidden"
          busy={save.pending}
          busyLabel="Saving"
        >
          Save
        </ActionButton>
        {/* Not while it is saved: the answer would find another form in its place, and close that one. */}
        <ActionButton
          variant="quiet"
          className="group-has-[[role=group]]:hidden"
          busy={save.pending}
          onClick={() => onCancel(person)}
        >
          Cancel
        </ActionButton>
        {person ? (
          <ConfirmButton
            className="sm:not-[[role=group]]:ml-auto"
            size="md"
            label="Remove"
            context={person.name}
            question={`Remove ${person.name} from your list?`}
            confirmLabel="Remove"
            keepLabel="Keep"
            busy={remove.pending}
            busyLabel="Removing"
            onConfirm={() => {
              save.clear();
              remove.run(person.id, names);
            }}
          />
        ) : null}
      </div>
      <ProblemMessage problem={rest ?? remove.problem} className="sm:col-span-2" />
    </form>
  );
}
