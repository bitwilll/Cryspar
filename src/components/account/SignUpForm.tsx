"use client";

import { type FormEvent, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Field, inputStyles, useOnHide } from "@/components/portal/controls";
import { loadAfresh } from "@/lib/account/load";
import { LIMITS } from "@/lib/account/model";
import { signUp } from "@/lib/account/passkey";
import { safeNext } from "@/lib/account/routes";
import { isEmail, line } from "@/lib/input";
import { NoPasskeysHere } from "./AboutPasskeys";
import { useArrive } from "./Entrance";
import { opening } from "./home";
import { FormProblem, MainButton } from "./parts";
import { usePasskeysWork } from "./support";

type Problems = { name?: string; email?: string; form?: string };

/** What can be said at once, in the server's own words. The server looks at both again. */
function lookAt(name: string, email: string): Problems {
  return {
    name: line(name, LIMITS.name).length < 2 ? "Please enter your name." : undefined,
    email: isEmail(line(email, LIMITS.email))
      ? undefined
      : "Please enter an email address we can reach you at.",
  };
}

export function SignUpForm() {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const arrive = useArrive();
  const works = usePasskeysWork();
  const [working, setWorking] = useState<string | null>(null);
  const [problems, setProblems] = useState<Problems>({});
  useOnHide(() => setProblems({}));

  /** Says what stands in the way and goes to the first field it is about. */
  function object(found: Problems) {
    flushSync(() => {
      setWorking(null);
      setProblems(found);
    });
    form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }

  async function begin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name"));
    const email = String(data.get("email"));
    const found = lookAt(name, email);
    if (found.name || found.email) {
      object(found);
      return;
    }
    setProblems({});
    setWorking("Waiting for your device");
    const result = await signUp({ name, email });
    if (!result.ok) {
      const field = result.field === "name" || result.field === "email" ? result.field : "form";
      object({ [field]: result.error });
      return;
    }
    // Whoever was invited goes back to the invitation; everyone else begins their plan.
    const asked = safeNext(new URLSearchParams(window.location.search).get("next"));
    const next = asked?.startsWith("/invite/") ? asked : result.data.next;
    setWorking(opening(next));
    arrive();
    loadAfresh(next);
  }

  /** What a field says about itself, until it is written in again. */
  const about = (field: "name" | "email") => ({
    "aria-invalid": problems[field] ? true : undefined,
    "aria-describedby": problems[field] ? `${id}-${field}-error` : undefined,
    onInput: () => {
      if (problems[field]) setProblems((now) => ({ ...now, [field]: undefined }));
    },
  });

  if (!works) return <NoPasskeysHere />;
  return (
    <form method="dialog" ref={form} noValidate onSubmit={begin} className="mt-8">
      <Field
        label="Your name"
        htmlFor={`${id}-name`}
        error={problems.name}
        errorId={`${id}-name-error`}
      >
        <input
          id={`${id}-name`}
          name="name"
          autoComplete="name"
          maxLength={LIMITS.name}
          className={inputStyles}
          {...about("name")}
        />
      </Field>
      <Field
        label="Your email address"
        htmlFor={`${id}-email`}
        error={problems.email}
        errorId={`${id}-email-error`}
        className="mt-5"
      >
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={LIMITS.email}
          className={inputStyles}
          {...about("email")}
        />
      </Field>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
        <MainButton type="submit" working={working}>
          Create your account
        </MainButton>
        <p className="type-small text-fathom">
          <span className="sm:block">Free to open.</span> Nothing is agreed or owed.
        </p>
      </div>
      <FormProblem>{problems.form}</FormProblem>
    </form>
  );
}
