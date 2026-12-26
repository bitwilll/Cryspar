"use client";

import Link from "next/link";
import { type ReactNode, useRef, useState } from "react";
import { Glass } from "@/components/art/glass/Glass";
import { type PlanAnswers, type Result, suggestTier } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { useEarly } from "@/lib/early";
import { formatUsd } from "@/lib/format";
import { ProblemMessage, useAction, usePortalActions } from "../actions";
import { Lit, StatusMessage, useNotice } from "../controls";
import { figure, PartHeader } from "../primitives";
import type { Arrangement } from "./tiers";

type Interest = NonNullable<PlanAnswers["interest"]>;

/**
 * Which of the three memberships fits what they have said, and why; then all
 * three with their prices, and the terms beside them. Until something is
 * signed they can say which one they have in mind.
 */
export function Arrangements({
  arrangements,
  terms,
  answers,
  settled,
  onSaved,
}: {
  arrangements: Arrangement[];
  terms: string;
  answers: PlanAnswers;
  /** The agreement is on the table or signed, so there is nothing left to choose here. */
  settled: boolean;
  onSaved: (changes: Partial<PlanAnswers>) => void;
}) {
  const { updatePlan } = usePortalActions();
  const { notice, announce } = useNotice();
  const [picked, setPicked] = useState<Interest | null>(null);
  const choices = useRef<HTMLFieldSetElement>(null);
  const { run, pending, problem } = useAction(
    async (interest: Interest): Promise<Result<Interest>> => {
      const result = await updatePlan({ interest });
      return result.ok ? { ok: true, data: interest } : result;
    },
    (interest) => {
      onSaved({ interest });
      announce("Saved");
    },
  );
  // Shown as chosen while it is being saved. If that is refused, the saved one comes back.
  const chosen = pending ? picked : answers.interest;
  const suggestion = suggestTier(answers);
  const fit = arrangements.find(({ id }) => id === suggestion?.tier);

  function choose(interest: Interest) {
    setPicked(interest);
    run(interest);
  }
  // One that was pressed before the page was awake is saved too, and not only shown as chosen.
  useEarly(choices);

  function about() {
    if (!suggestion) return "Say who the plan is for and how you live, and this page suggests one.";
    return settled
      ? `${suggestion.because} Your agreement is what counts: it says which one is yours and what it covers.`
      : `${suggestion.because} It is a suggestion, and yours to overrule.`;
  }

  const three = arrangements.map(({ id, name, audience, priceUsd, priceIsFrom }) => (
    <Line key={id} id={id} chosen={chosen} onChoose={settled ? undefined : choose}>
      <span className="min-w-0 flex-1 basis-56">
        <span className="type-h4 block">{name}</span>
        <span className="type-small block text-fathom">{audience}</span>
      </span>
      <span className={figure.small}>
        {priceIsFrom ? "From " : ""}
        {formatUsd(priceUsd)}
      </span>
    </Line>
  ));

  return (
    <section id="membership" aria-labelledby="membership-title" className="mt-20 scroll-mt-10 lg:mt-28">
      <div className="grid grid-cols-1 items-center gap-x-12 gap-y-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <PartHeader
          id="membership-title"
          title={fit ? `${fit.name} fits what you have told us` : "The arrangement that fits"}
        >
          {about()}
        </PartHeader>
        {fit ? (
          <div className="mx-auto w-52 max-w-full xl:w-72">
            <Glass name={`tier-${fit.id}`} sizes="(min-width: 80rem) 18rem, 13rem" />
          </div>
        ) : null}
      </div>

      <div className="mt-8 grid gap-x-12 gap-y-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          {settled ? (
            <ul className="border-b border-abyss/12">{three}</ul>
          ) : (
            <fieldset ref={choices} className="min-w-0">
              <legend className="type-body mb-3">Which one do you have in mind?</legend>
              <ul className="border-b border-abyss/12">
                {three}
                <Line id="undecided" chosen={chosen} onChoose={choose}>
                  I am still deciding
                </Line>
              </ul>
            </fieldset>
          )}
          <StatusMessage notice={notice} className="mt-3" />
          <ProblemMessage problem={problem} />
        </div>
        <div className={cn("type-small max-w-[38rem] text-fathom", !settled && "xl:pt-10")}>
          <p>{terms}</p>
          <Link href="/membership" className="link mt-3 inline-flex min-h-11 items-center text-abyss">
            Compare the three memberships
          </Link>
        </div>
      </div>
    </section>
  );
}

/** One line of the list. While there is a choice to make, all of it takes the press. */
function Line({
  id,
  chosen,
  onChoose,
  children,
}: {
  id: Interest;
  chosen: Interest | null;
  onChoose?: (id: Interest) => void;
  children: ReactNode;
}) {
  const line = "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-abyss/12 py-4";
  if (!onChoose) return <li className={line}>{children}</li>;
  return (
    <li>
      <label className={cn(line, "relative cursor-pointer pl-10")}>
        <Lit
          type="radio"
          name="interest"
          value={id}
          checked={chosen === id}
          onChange={() => onChoose(id)}
          className="absolute top-[1.0625rem] left-0"
        />
        {children}
      </label>
    </li>
  );
}
