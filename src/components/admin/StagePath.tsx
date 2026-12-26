"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ProblemMessage, useAction } from "@/components/portal/actions";
import { ActionButton, moveFocus, StatusMessage, useNotice, useOnHide } from "@/components/portal/controls";
import { type Stage, STAGES } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { changeStage } from "@/server/actions/admin";
import { stageLabel } from "./words";

/**
 * Where someone is on the way to membership: four stops on one line, the
 * present one lit. The line runs down where there is no room for it to run
 * across. Choosing another stop shows what the member will read, and only then
 * offers to move them.
 */
export function StagePath({
  memberId,
  callName,
  stage,
}: {
  memberId: string;
  callName: string;
  stage: Stage;
}) {
  const [chosen, setChosen] = useState<Stage>(stage);
  // When the stage changes on the server, the choice starts from there again.
  const [from, setFrom] = useState(stage);
  if (from !== stage) {
    setFrom(stage);
    setChosen(stage);
  }
  const name = useId();
  /** Asks whether to move them, with the two buttons. */
  const question = useRef<HTMLDivElement>(null);
  const { notice, announce, clear } = useNotice();
  const { run, pending, problem, clear: clearProblem } = useAction(changeStage, (_, from) => {
    announce(`${callName} is now at “${stageLabel(chosen)}”`);
    // The question goes, with whichever of its buttons they are on.
    moveFocus(document.getElementById(`${name}-${chosen}`), { from, within: question.current });
  });
  useOnHide(() => setChosen(stage));

  const at = STAGES.findIndex(({ id }) => id === stage);
  const next = STAGES.find(({ id }) => id === chosen);
  const changing = chosen !== stage;

  function keep() {
    flushSync(() => setChosen(stage));
    clearProblem();
    document.getElementById(`${name}-${stage}`)?.focus();
  }

  return (
    <div className="@container">
      <fieldset className="min-w-0">
        <legend className="sr-only">Stage</legend>
        <div className="grid @lg:grid-cols-4">
          {STAGES.map(({ id, label }, index) => {
            const here = id === stage;
            return (
              <label
                key={id}
                className={cn(
                  "group relative flex min-h-11 cursor-pointer items-center gap-3.5 leading-snug transition-colors duration-200",
                  "@lg:flex-col @lg:items-start @lg:gap-2 @lg:pt-1 @lg:pr-3 @lg:pb-2",
                  here ? "font-semibold text-abyss" : "font-medium text-fathom hover:text-abyss",
                )}
              >
                <input
                  id={`${name}-${id}`}
                  type="radio"
                  name={name}
                  value={id}
                  checked={chosen === id}
                  onChange={() => {
                    if (pending) return;
                    clear();
                    clearProblem();
                    setChosen(id);
                  }}
                  className="peer sr-only"
                />
                {/* The line to the next stop, solid as far as they have come. */}
                {index < STAGES.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-1/2 left-[0.5625rem] h-full w-0.5 @lg:top-[0.8125rem] @lg:left-0 @lg:h-0.5 @lg:w-full",
                      index < at ? "bg-tide" : "bg-abyss/15",
                    )}
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative grid size-5 flex-none place-items-center rounded-full border-2 transition-colors duration-200",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-tide",
                    index <= at ? "border-tide" : "border-abyss/60 group-hover:border-abyss/85",
                    here ? "bg-dawn" : index < at ? "bg-tide" : "bg-white",
                  )}
                >
                  {chosen === id && !here ? (
                    <span className={cn("size-2 rounded-full", index < at ? "bg-white" : "bg-abyss")} />
                  ) : null}
                </span>
                <span>
                  {label}
                  {here ? <span className="sr-only">, where they are now</span> : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {changing && next ? (
        <div
          ref={question}
          className="glass mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[1.25rem] p-5 sm:px-6"
        >
          <p className="type-small max-w-[34rem] min-w-0 text-abyss">
            {callName} will read: “{next.meaning}”
            {stage === "member" ? " The website will stop calling them a member beside their own words." : null}
          </p>
          <div className="flex flex-wrap gap-2">
            <ActionButton
              variant="quiet"
              size="sm"
              className="min-h-11"
              busy={pending}
              busyLabel="Leave it"
              onClick={keep}
            >
              Leave it
            </ActionButton>
            <ActionButton
              size="sm"
              className="min-h-11"
              busy={pending}
              busyLabel="Moving"
              onClick={() => run(memberId, chosen)}
            >
              Move to “{next.label}”
            </ActionButton>
          </div>
        </div>
      ) : null}
      <ProblemMessage problem={problem} className="mt-3" />
      <StatusMessage notice={notice} className="not-empty:mt-3 empty:min-h-0" />
    </div>
  );
}
