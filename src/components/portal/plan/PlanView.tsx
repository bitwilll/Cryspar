"use client";

import { useState } from "react";
import { PlanCard } from "@/components/account/PlanCard";
import { ButtonLink } from "@/components/ui";
import type { PlanAnswers, Viewer } from "@/lib/account/model";
import { PageHeader } from "../primitives";
import { useBegun } from "../saving/useBegun";
import { Answers } from "./Answers";
import { Arrangements } from "./Arrangements";
import { hasBegun } from "./questions";
import type { Arrangement } from "./tiers";
import { Wishes } from "./Wishes";

/**
 * The plan as one sheet to read, and beside it the answers it is made of.
 * Below: which arrangement fits, and what they would like to happen.
 */
export function PlanView({
  viewer: { stage, callName, onboarded, onboardingStep },
  answers: saved,
  wishes,
  updatedAt,
  person,
  letter,
  arrangements,
  terms,
}: {
  viewer: Pick<Viewer, "stage" | "callName" | "onboarded" | "onboardingStep">;
  answers: PlanAnswers;
  wishes: string;
  /** When the plan was last changed. */
  updatedAt: string;
  /** Who is called first. */
  person: string | null;
  /** What their first letter is called. */
  letter: string | null;
  arrangements: Arrangement[];
  terms: string;
}) {
  // What was just saved, shown until the server sends its own answers again.
  const [ahead, setAhead] = useState<Partial<PlanAnswers> | null>(null);
  const [known, setKnown] = useState(saved);
  if (known !== saved) {
    setKnown(saved);
    setAhead(null);
  }
  const given = { ...saved, ...ahead };
  // Until they say what to call them, it is the name the portal greets them by.
  const answers = { ...given, callName: given.callName || callName };
  const { begun, put, forget } = useBegun<Partial<PlanAnswers>>("plan");
  const draft: Partial<PlanAnswers> = Object.assign({}, ...Object.values(begun));
  const settled = stage === "agreement" || stage === "member";

  const keep = (changes: Partial<PlanAnswers>) => setAhead((now) => ({ ...now, ...changes }));

  return (
    <>
      <PageHeader title="Your plan" className={onboarded ? undefined : "mb-7"}>
        {onboarded
          ? "Your answers on one page, to change whenever you like."
          : "This page fills with your own words as you answer a few questions. It takes four quiet minutes."}
        {settled ? null : " Nothing is agreed or owed."}
      </PageHeader>
      {onboarded ? null : (
        <ButtonLink href="/welcome" className="mb-10">
          {hasBegun(onboardingStep, given) ? "Carry on" : "Begin your plan"}
        </ButtonLink>
      )}

      <div className="grid gap-x-14 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] xl:items-start">
        <PlanCard
          answers={{ ...answers, ...draft }}
          person={person}
          letter={letter}
          className="xl:sticky xl:top-10 xl:col-start-2 xl:row-start-1"
        />
        <section aria-labelledby="answers-title" className="min-w-0 xl:col-start-1 xl:row-start-1">
          <h2 id="answers-title" className="sr-only">
            Your answers
          </h2>
          <Answers
            answers={answers}
            drafts={begun}
            onDraft={(question, changes) => put(question, () => changes)}
            onGiveUp={forget}
            onSaved={(question, changes) => {
              keep(changes);
              forget(question);
            }}
          />
        </section>
      </div>

      <Arrangements
        arrangements={arrangements}
        terms={terms}
        answers={{ ...answers, ...draft }}
        settled={settled}
        onSaved={keep}
      />
      <Wishes wishes={wishes} updatedAt={updatedAt} />
    </>
  );
}
