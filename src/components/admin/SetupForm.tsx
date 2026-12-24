"use client";

import { type FormEvent, useId, useState } from "react";
import { mainStyles } from "@/components/account/parts";
import { ProblemMessage, useAction } from "@/components/portal/actions";
import { ActionButton } from "@/components/portal/controls";
import { loadAfresh } from "@/lib/account/load";
import { cn } from "@/lib/cn";
import { claimOwnership } from "@/server/actions/admin";
import { TextField, useNeeded } from "./TextField";

/** Where the first owner types the setup code. */
export function SetupForm() {
  const [code, setCode] = useState("");
  const [opening, setOpening] = useState(false);
  const id = useId();
  const { missing, given } = useNeeded("Type the setup code.");
  const { run, pending, problem } = useAction(claimOwnership, () => {
    setOpening(true);
    loadAfresh("/admin");
  });
  const wrong = problem?.field === "code";

  function claim(event: FormEvent) {
    event.preventDefault();
    if (given(code)) run(code);
  }

  return (
    <form method="dialog" noValidate onSubmit={claim} className="mt-8">
      <TextField
        id={id}
        label="The setup code"
        value={code}
        autoCapitalize="none"
        spellCheck={false}
        problem={missing ?? (wrong ? problem : null)}
        onChange={setCode}
      />
      <ActionButton
        type="submit"
        busy={pending || opening}
        busyLabel={opening ? "Opening the admin portal" : "Checking"}
        className={cn(mainStyles, "mt-6")}
      >
        Become the owner
      </ActionButton>
      <ProblemMessage problem={wrong ? null : problem} className="mt-4" />
    </form>
  );
}
