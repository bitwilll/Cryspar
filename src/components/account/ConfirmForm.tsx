"use client";

import { useState } from "react";
import { useOnHide } from "@/components/portal/controls";
import { loadAfresh } from "@/lib/account/load";
import { confirmItIsYou } from "@/lib/account/passkey";
import { NoPasskeysHere } from "./AboutPasskeys";
import { useArrive } from "./Entrance";
import { FormProblem, MainButton } from "./parts";
import { usePasskeysWork } from "./support";

export function ConfirmForm({ next }: { next: string }) {
  const works = usePasskeysWork();
  const arrive = useArrive();
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState("");
  useOnHide(() => setProblem(""));

  async function confirm() {
    setProblem("");
    setAsking(true);
    const result = await confirmItIsYou();
    if (result.ok) {
      arrive();
      loadAfresh(next);
    } else if (result.code === "signed-out") {
      loadAfresh(`/sign-in?next=${encodeURIComponent(next)}`);
    } else {
      setAsking(false);
      setProblem(result.error);
    }
  }

  if (!works) return <NoPasskeysHere />;
  return (
    <>
      <MainButton
        className="mt-9"
        working={asking && "Waiting for your device"}
        onClick={confirm}
      >
        Use your passkey
      </MainButton>
      <FormProblem>{problem}</FormProblem>
    </>
  );
}
