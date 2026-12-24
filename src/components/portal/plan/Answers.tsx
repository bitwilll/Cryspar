"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button, Check } from "@/components/ui";
import type { PlanAnswers } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { ProblemMessage, useAction, usePortalActions } from "../actions";
import { ActionButton, useOnHide } from "../controls";
import { panel } from "../primitives";
import { Control, QUESTIONS, type Question, said } from "./questions";

/**
 * The answers, one to a line, each changed where it stands. Opening another
 * one closes the last, unless something was changed in it: then it stays open
 * until that is saved or given up. The page holds those drafts, so the sheet
 * beside the list already reads as it would.
 */
export function Answers({
  answers,
  drafts,
  onDraft,
  onGiveUp,
  onSaved,
}: {
  answers: PlanAnswers;
  /** What some of them would become, by question. */
  drafts: { [question in Question]?: Partial<PlanAnswers> };
  onDraft: (question: Question, draft: Partial<PlanAnswers>) => void;
  onGiveUp: (question: Question) => void;
  onSaved: (question: Question, changes: Partial<PlanAnswers>) => void;
}) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  /** The one they opened last. */
  const [opened, setOpened] = useState<Question | null>(null);
  /** The answer that has just been saved, until another is opened or the page is left. */
  const [kept, setKept] = useState<Question | null>(null);
  useOnHide(() => setKept(null));

  const formOf = (question: Question) =>
    list.current?.querySelector<HTMLFormElement>(`[data-open="${question}"]`);

  function change(question: Question) {
    flushSync(() => {
      setKept(null);
      setOpened(question);
    });
    const form = formOf(question);
    const field =
      form?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input:checked, textarea") ??
      form?.querySelector("input");
    field?.focus();
    // Words go on from where they ended.
    if (field?.type.startsWith("text")) field.setSelectionRange(field.value.length, field.value.length);
  }

  /**
   * Does what closes an answer, and puts the focus back on the button that
   * opened it. Whoever has gone on to another one meanwhile stays there.
   */
  function close(question: Question, act: () => void) {
    const here = formOf(question)?.contains(document.activeElement);
    flushSync(() => {
      setOpened((now) => (now === question ? null : now));
      act();
    });
    if (here) list.current?.querySelector<HTMLElement>(`[data-change="${question}"]`)?.focus();
  }

  return (
    <>
      <ul ref={list} className="border-b border-abyss/12">
        {QUESTIONS.map(({ id: question, label }) => {
          const answer = said(question, answers);
          return (
            <li
              key={question}
              id={question === "ownWords" ? "why" : undefined}
              className="scroll-mt-10 border-t border-abyss/12"
            >
              {opened === question || drafts[question] ? (
                <OpenAnswer
                  question={question}
                  id={`${id}-${question}`}
                  answers={answers}
                  draft={drafts[question]}
                  onDraft={(draft) => onDraft(question, draft)}
                  onSaved={(changes) =>
                    close(question, () => {
                      onSaved(question, changes);
                      setKept(question);
                    })
                  }
                  onClose={() => close(question, () => onGiveUp(question))}
                />
              ) : (
                // The whole line takes the press.
                <div className="relative flex items-center justify-between gap-6 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <h3 className={answer ? "type-small text-fathom" : "type-h4 text-fathom"}>{label}</h3>
                      {kept === question ? (
                        <span
                          aria-hidden="true"
                          className="type-small inline-flex items-baseline gap-1 text-tide-deep transition-opacity duration-300 ease-calm motion-reduce:transition-none starting:opacity-0"
                        >
                          <Check className="self-center" />
                          Saved
                        </span>
                      ) : null}
                    </div>
                    {answer ? (
                      <p className="mt-0.5 line-clamp-8 font-serif text-[1.25rem] leading-[1.4] text-pretty wrap-anywhere sm:line-clamp-4">
                        {answer}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    variant="quiet"
                    size="sm"
                    data-change={question}
                    onClick={() => change(question)}
                    className="min-h-11 flex-none cursor-pointer after:absolute after:inset-0"
                  >
                    {answer ? "Change" : "Answer"}
                    <span className="sr-only">: {label}</span>
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {/* The word is on screen in the row it belongs to. This says it to a screen reader. */}
      <p role="status" className="sr-only">
        {kept ? "Saved" : null}
      </p>
    </>
  );
}

/**
 * One answer while it is being changed. Each brings its own action, so that
 * one still on its way to the server does not hold up the next.
 */
function OpenAnswer({
  question,
  id,
  answers,
  draft,
  onDraft,
  onSaved,
  onClose,
}: {
  question: Question;
  id: string;
  answers: PlanAnswers;
  /** What was changed and is not saved yet, if anything was. */
  draft: Partial<PlanAnswers> | undefined;
  onDraft: (draft: Partial<PlanAnswers>) => void;
  onSaved: (changes: Partial<PlanAnswers>) => void;
  onClose: () => void;
}) {
  const { updatePlan } = usePortalActions();
  const { run, pending, problem } = useAction(updatePlan, () => draft && onSaved(draft));

  return (
    <form
      data-open={question}
      method="dialog"
      className={cn(panel, "my-3")}
      onSubmit={(event) => {
        event.preventDefault();
        if (draft) run(draft);
        else onClose();
      }}
      onKeyDown={(event) => {
        // Once something has been changed, only Cancel gives it up.
        if (event.key === "Escape" && !draft) onClose();
      }}
    >
      <Control
        question={question}
        id={id}
        answers={{ ...answers, ...draft }}
        // It holds still while it is saved.
        onChange={(changes) => (pending ? undefined : onDraft(changes))}
      />
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ActionButton type="submit" busy={pending} busyLabel="Saving">
          Save
        </ActionButton>
        <ActionButton variant="quiet" busy={pending} onClick={onClose}>
          Cancel
        </ActionButton>
      </div>
      <ProblemMessage problem={problem} className="mt-3" />
    </form>
  );
}
