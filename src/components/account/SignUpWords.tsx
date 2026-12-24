"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { safeNext } from "@/lib/account/routes";
import { Lede, Title } from "./parts";

function Words({ invited }: { invited: boolean }) {
  return invited ? (
    <>
      <Title>Create your account.</Title>
      <Lede>
        Your device makes a passkey, so there is no password. Then you can join Cryspar’s team.
      </Lede>
    </>
  ) : (
    <>
      <Title>Begin your plan.</Title>
      <Lede>
        Your device makes a passkey, so there is no password. Then come ten quiet questions, about
        four minutes.
      </Lede>
    </>
  );
}

function WordsForWhoeverComes() {
  const next = safeNext(useSearchParams().get("next"));
  return <Words invited={Boolean(next?.startsWith("/invite/"))} />;
}

/** What the account is for. Someone the team has invited comes for that, and not for a plan. */
export function SignUpWords() {
  return (
    <Suspense fallback={<Words invited={false} />}>
      <WordsForWhoeverComes />
    </Suspense>
  );
}
