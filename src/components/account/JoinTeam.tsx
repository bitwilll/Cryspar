"use client";

import { useState } from "react";
import { useAction } from "@/components/portal/actions";
import { leaveFor, leaving, loadAfresh } from "@/lib/account/load";
import { asSentence } from "@/lib/format";
import { acceptInvite } from "@/server/actions/admin";
import { signOut } from "@/server/actions/auth";
import { useArrive } from "./Entrance";
import { FormProblem, MainButton, Way, Ways } from "./parts";

/** Accepting an invitation under the account that is open here, or stepping out of it first. */
export function JoinTeam({ token, name }: { token: string; name: string }) {
  const arrive = useArrive();
  const { run, pending, problem } = useAction(acceptInvite, () => {
    arrive();
    loadAfresh("/admin");
  });
  const [state, setState] = useState<"in" | "leaving" | "failed">("in");

  function join() {
    setState("in");
    run(token);
  }

  async function change() {
    if (state === "leaving") return;
    setState("leaving");
    try {
      await leaving(signOut)();
    } catch {
      setState("failed");
      return;
    }
    leaveFor(`/invite/${token}`);
  }

  return (
    <>
      <MainButton className="mt-9" working={pending && "Joining the team"} onClick={join}>
        Join the team
      </MainButton>
      <FormProblem>
        {state === "failed"
          ? `${asSentence(`You are still signed in as ${name}`)} Check your connection, reload this page and try again.`
          : problem?.error}
      </FormProblem>
      <Ways>
        <Way question={`Not ${name}?`}>
          <button
            type="button"
            className="link inline-flex min-h-11 items-center text-abyss aria-disabled:cursor-progress"
            aria-disabled={state === "leaving"}
            onClick={change}
          >
            Use another account
          </button>
        </Way>
      </Ways>
    </>
  );
}
