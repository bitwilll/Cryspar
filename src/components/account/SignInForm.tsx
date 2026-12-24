"use client";

import { useState } from "react";
import { useOnHide } from "@/components/portal/controls";
import { loadAfresh } from "@/lib/account/load";
import { signIn } from "@/lib/account/passkey";
import { safeNext } from "@/lib/account/routes";
import { NoPasskeysHere } from "./AboutPasskeys";
import { useArrive } from "./Entrance";
import { opening } from "./home";
import { FormProblem, MainButton } from "./parts";
import { usePasskeysWork } from "./support";

export function SignInForm() {
  const arrive = useArrive();
  const works = usePasskeysWork();
  const [working, setWorking] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  useOnHide(() => setProblem(""));

  async function enter() {
    setProblem("");
    setWorking("Waiting for your device");
    const next = safeNext(new URLSearchParams(window.location.search).get("next"));
    const result = await signIn(next ?? undefined);
    if (result.ok) {
      setWorking(opening(result.data.next));
      arrive();
      loadAfresh(result.data.next);
    } else {
      setWorking(null);
      setProblem(result.error);
    }
  }

  if (!works) return <NoPasskeysHere />;
  return (
    <>
      <MainButton className="mt-9" working={working} onClick={enter}>
        Sign in with your passkey
      </MainButton>
      <FormProblem>{problem}</FormProblem>
    </>
  );
}
