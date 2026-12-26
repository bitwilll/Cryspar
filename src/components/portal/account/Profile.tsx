"use client";

import { type ChangeEvent, type FormEvent, startTransition, useRef, useState } from "react";
import { LIMITS } from "@/lib/account/model";
import { useEarly } from "@/lib/early";
import { ProblemMessage, useAction, useFields, usePortalActions } from "../actions";
import { ActionButton, Field, inputStyles, StatusMessage, useNotice } from "../controls";

type Lines = { name: string; email: string };

export function Profile(saved: Lines) {
  const { saveProfile } = usePortalActions();
  const { notice, announce, clear } = useNotice();
  const form = useRef<HTMLFormElement>(null);
  useEarly(form);
  /** What was written here and is not saved for certain. Where nothing was, the page follows what is saved. */
  const [written, setWritten] = useState<Partial<Lines>>({});
  /** Whether a save had no answer. What it carried may have got there all the same. */
  const [unsure, setUnsure] = useState(false);
  const { run, pending, problem } = useAction(
    saveProfile,
    () => {
      announce("Saved");
      setUnsure(false);
      // Together with the page that shows what is saved. What was written since it was sent stays.
      startTransition(() =>
        setWritten((now) => ({
          name: now.name === written.name ? undefined : now.name,
          email: now.email === written.email ? undefined : now.email,
        })),
      );
    },
    ({ unanswered }) => setUnsure((was) => was || unanswered === true),
  );
  const { around, field, rest } = useFields(problem, ["name", "email"]);
  const unsaved = written.name !== undefined || written.email !== undefined;

  function line(name: keyof Lines) {
    return {
      ...field(name),
      value: written[name] ?? saved[name],
      onChange: ({ target: { value } }: ChangeEvent<HTMLInputElement>) => {
        // What is put back as it was is not a change, unless something else may have got there.
        const same = value === saved[name] && !unsure;
        setWritten((now) => ({ ...now, [name]: same ? undefined : value }));
      },
      autoComplete: name,
      maxLength: LIMITS[name],
      className: inputStyles,
    };
  }

  return (
    <form
      ref={form}
      method="dialog"
      noValidate
      onChange={clear}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        clear();
        // Only what was changed here: the other may be newer than this page shows.
        run(written);
      }}
    >
      <div className="grid max-w-[38rem] gap-5 sm:grid-cols-2">
        <Field label="Your name" {...around("name")}>
          <input type="text" {...line("name")} />
        </Field>
        <Field label="Your email" {...around("email")}>
          <input type="email" {...line("email")} />
        </Field>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <ActionButton type="submit" variant="quiet" busy={pending && !notice} busyLabel="Saving">
          Save
        </ActionButton>
        <StatusMessage notice={unsaved ? null : notice} />
      </div>
      <ProblemMessage problem={rest} className="mt-3" />
    </form>
  );
}
