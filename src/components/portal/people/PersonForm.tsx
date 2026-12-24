"use client";

import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui";
import { LIMITS, PERSON_ROLES, type Person, type PersonRole } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { asSentence } from "@/lib/format";
import type { PersonInput } from "@/server/actions/member";
import { ProblemMessage, useAction, useFields, usePortalActions } from "../actions";
import { ActionButton, ConfirmButton, Field, inputStyles, Lit, Options } from "../controls";
import { panel } from "../primitives";

type Fields = PersonInput & { role: PersonRole };

/** Only what they have touched, so what is saved elsewhere meanwhile shows through. */
export type PersonDraft = Partial<Fields>;

function toFields(person: Person | null, first: boolean): Fields {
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
  onSaved: (input: PersonInput, person: Person | null) => void;
  onRemoved: (person: Person) => void;
  onCancel: (person: Person | null) => void;
}) {
  const { savePerson, removePerson } = usePortalActions();
  const input = { ...toFields(person, calledFirst === null), ...draft };
  const save = useAction(savePerson, () => onSaved(input, person));
  const remove = useAction(removePerson, () => person && onRemoved(person));
  const { around, field, rest } = useFields(save.problem, ["name", "relationship", "phone", "email"]);
  const replaces = input.first && calledFirst && calledFirst.id !== person?.id ? calledFirst : null;

  function change(changes: PersonDraft) {
    // It holds still while it is saved.
    if (!save.pending) onDraft({ ...draft, ...changes });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    save.run(input, person?.id);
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
        <Button
          variant="quiet"
          className="group-has-[[role=group]]:hidden"
          onClick={() => onCancel(person)}
        >
          Cancel
        </Button>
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
            onConfirm={() => remove.run(person.id)}
          />
        ) : null}
      </div>
      <ProblemMessage problem={rest ?? remove.problem} className="sm:col-span-2" />
    </form>
  );
}

function Tick({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5 leading-6">
      <Lit type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="min-w-0">{children}</span>
    </label>
  );
}
