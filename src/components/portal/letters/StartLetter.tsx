"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type Ref, useState } from "react";
import { Button } from "@/components/ui";
import type { LetterTo, Person } from "@/lib/account/model";
import { ProblemMessage, useAction, useIsTour, usePortalActions } from "../actions";
import { ActionButton } from "../controls";
import { Envelope } from "./Envelope";
import { calledBy } from "./words";

/** How many people are offered by name. */
const OFFERED = 6;

/** An envelope before its letter: who it is for, and then straight to the page. */
export function StartLetter({
  people,
  ref,
  onCancel,
  className,
}: {
  people: Pick<Person, "name" | "role">[];
  ref: Ref<HTMLFormElement>;
  onCancel: () => void;
  className?: string;
}) {
  const base = useIsTour() ? "/tour" : "/portal";
  const router = useRouter();
  const { startLetter } = usePortalActions();
  const [envelope, setEnvelope] = useState<{ to: LetterTo; toName: string }>({ to: "family", toName: "" });
  const start = useAction(startLetter, ({ id }) => router.push(`${base}/letters/${id}`));
  const names = people.filter(({ role }) => role === "family" || role === "friend").map(({ name }) => calledBy(name));

  function submit(event: FormEvent) {
    event.preventDefault();
    start.run({ to: envelope.to, toName: envelope.to === "family" ? envelope.toName : "" });
  }

  return (
    <form ref={ref} method="dialog" aria-label="Write a letter" onSubmit={submit} className={className}>
      <Envelope
        {...envelope}
        names={[...new Set(names)].slice(0, OFFERED)}
        onChange={(changes) => setEnvelope({ ...envelope, ...changes })}
      />
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <ActionButton type="submit" busy={start.pending}>
          Begin the letter
        </ActionButton>
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </div>
      <ProblemMessage problem={start.problem} className="mt-3" />
    </form>
  );
}
