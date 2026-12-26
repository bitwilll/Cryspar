"use client";

import { LIMITS } from "@/lib/account/model";
import { ProblemMessage, useAction, useFields, usePortalActions } from "../actions";
import { ActionButton, Field, inputStyles, StatusMessage, useNotice } from "../controls";

export function Profile({ name, email }: { name: string; email: string }) {
  const { saveProfile } = usePortalActions();
  const { notice, announce, clear } = useNotice();
  const { run, pending, problem } = useAction(saveProfile, () => announce("Saved"));
  const { around, field, rest } = useFields(problem, ["name", "email"]);

  return (
    <form
      method="dialog"
      noValidate
      onChange={clear}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const written = { name: String(form.get("name")), email: String(form.get("email")) };
        clear();
        // Only what was changed here: the other may be newer than this page shows.
        run({
          name: written.name === name ? undefined : written.name,
          email: written.email === email ? undefined : written.email,
        });
      }}
    >
      <div className="grid max-w-[38rem] gap-5 sm:grid-cols-2">
        <Field label="Your name" {...around("name")}>
          <input
            {...field("name")}
            type="text"
            autoComplete="name"
            maxLength={LIMITS.name}
            defaultValue={name}
            className={inputStyles}
          />
        </Field>
        <Field label="Your email" {...around("email")}>
          <input
            {...field("email")}
            type="email"
            autoComplete="email"
            maxLength={LIMITS.email}
            defaultValue={email}
            className={inputStyles}
          />
        </Field>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <ActionButton type="submit" variant="quiet" busy={pending && !notice} busyLabel="Saving">
          Save
        </ActionButton>
        <StatusMessage notice={notice} />
      </div>
      <ProblemMessage problem={rest} className="mt-3" />
    </form>
  );
}
