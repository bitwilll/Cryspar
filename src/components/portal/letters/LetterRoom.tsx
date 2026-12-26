"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ComponentProps, memo, type ReactNode, useDeferredValue, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { MotionSwitch } from "@/components/site/MotionToggle";
import { Button } from "@/components/ui";
import { type Letter, LETTER_TO, LIMITS, type Result } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/format";
import { useLive } from "@/lib/live";
import { NOT_SAVED, ProblemMessage, useAction, useIsTour, usePortalActions } from "../actions";
import { ActionButton, ConfirmButton, Dialog, StatusMessage, useNotice } from "../controls";
import { isoDay, useTimeZone } from "../messages/when";
import { OnPaper } from "../paper/OnPaper";
import type { Saving } from "../saving/useAutosave";
import { Envelope } from "./Envelope";
import { sayGone } from "./gone";
import { Room } from "./Room";
import css from "./room.module.css";
import { Seal } from "./Seal";
import { Unsaved } from "./Unsaved";
import { useLetter } from "./useLetter";
import { useSteadyPage } from "./useSteadyPage";
import { addressOf, asText, fileNameOf, greetingFor, KEPT, type LetterText, paragraphsOf, titleOf } from "./words";

/* Written and read in the same type, so that sealing a letter does not move a word of it. */
const title =
  "font-serif text-[clamp(1.875rem,1.45rem+1.7vw,2.625rem)] leading-[1.18] font-light tracking-[-0.015em] wrap-anywhere";
const body = "font-serif text-[1.1875rem] leading-[1.7] wrap-anywhere sm:text-[1.25rem]";
const tall = "min-h-[46svh]";

const DONE: Result = { ok: true, data: null };
const NOT_YET = "Your last words are not saved yet, so the letter stays open.";

/**
 * Where a letter is written: one sheet, and nothing around it. It saves
 * itself. Sealed, the same sheet lies in glass and is read as it will be
 * read; its writer can always open it again.
 */
export function LetterRoom({ letter: saved, callName }: { letter: Letter; callName: string }) {
  const { id } = saved;
  const tour = useIsTour();
  const list = `${tour ? "/tour" : "/portal"}/letters`;
  const router = useRouter();
  const actions = usePortalActions();
  const letter = useLetter(saved);
  const { text, sealedAt, saving } = letter;
  // Paper can wait for a pause: a long letter is a lot to lay out twice for every key.
  const paper = useDeferredValue(text);

  const bar = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const envelope = useRef<HTMLDialogElement>(null);
  const said = useRef<HTMLParagraphElement>(null);
  const { notice, announce, clear } = useNotice();
  const [byHand, setByHand] = useState(false);
  const promptId = useId();
  useSteadyPage(bar);

  /* A new letter opens with its greeting, which is saved once something follows it. */
  const [isNew] = useState(saved.body === "" && !saved.sealedAt);
  const [begun, setBegun] = useState(!isNew);
  const greeting = greetingFor(text, callName);
  const words = begun || text.body ? text.body : greeting;
  const written = words.trim() !== "" && words.trim() !== greeting.trim();
  const prompt = LETTER_TO.find((choice) => choice.id === text.to)?.prompt;

  function change(changes: Partial<LetterText>) {
    // What was copied is no longer the whole letter.
    clear();
    setByHand(false);
    letter.change(changes);
  }

  /** How often it was sealed during this visit. The light and the ring belong to that moment only. */
  const [pressed, setPressed] = useState(0);
  const seal = useAction(
    async (): Promise<Result> => {
      if (tour) return DONE;
      if (await letter.flush()) return actions.setLetterSealed(id, true);
      return { ok: false, error: NOT_YET };
    },
    () => {
      flushSync(() => {
        letter.setSealed(true);
        setPressed((count) => count + 1);
      });
      said.current?.focus({ preventScroll: true });
    },
  );
  const unseal = useAction(
    async (): Promise<Result> => (tour ? DONE : actions.setLetterSealed(id, false)),
    () => {
      flushSync(() => letter.setSealed(false));
      if (letter.elsewhere) letter.keepThese();
      box.current?.focus({ preventScroll: true });
    },
  );
  const remove = useAction(actions.removeLetter, () => {
    letter.forget();
    sayGone(titleOf(text));
    router.replace(list);
  });
  const anew = useAction(actions.startLetter, (started) => {
    letter.forget();
    router.replace(`${list}/${started.id}`);
  });

  /** The words that could not be saved when they last tried to leave. A second press leaves all the same. */
  const [warned, setWarned] = useState<LetterText | null>(null);
  async function leave() {
    if (await letter.flush()) router.push(list);
    else setWarned(text);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(asText({ ...text, body: words }));
      setByHand(false);
      announce("Copied");
    } catch {
      box.current?.select();
      clear();
      setByHand(true);
    }
  }

  function download() {
    const file = URL.createObjectURL(new Blob([asText(text)], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = file;
    link.download = fileNameOf(text);
    link.click();
    // Not at once: some browsers ask first whether to save, and read the file after that.
    window.setTimeout(() => URL.revokeObjectURL(file), 60_000);
  }

  function choose(act: () => void) {
    act();
    // The other window's letter may be a sealed one.
    (box.current ?? said.current)?.focus({ preventScroll: true });
  }

  const sealed = sealedAt !== null;

  return (
    <Room>
      <div
        ref={bar}
        className={cn(
          css.bar,
          "grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-4 xl:grid-cols-[1fr_48rem_1fr] xl:gap-x-0",
        )}
      >
        <Link
          href={list}
          onNavigate={(event) => {
            if (warned === text || !letter.unsaved()) return;
            event.preventDefault();
            void leave();
          }}
          className="link type-small inline-flex min-h-11 items-center self-start max-xl:ml-5 xl:mt-12 xl:mr-9 xl:justify-self-end"
        >
          Your letters
        </Link>
        <div className="max-xl:contents xl:col-start-3 xl:mt-12 xl:ml-9 xl:max-w-[17rem]">
          <p className="type-small tabular flex min-h-11 items-center text-fathom max-xl:mr-5 max-xl:justify-self-end">
            {saving.state === "saving" ? "Saving" : null}
            <span role="status" className={saving.state === "saving" ? "sr-only" : undefined}>
              {saveNote(saving, letter.caughtUp, tour)}
            </span>
          </p>
          <Unsaved
            saving={saving}
            elsewhere={letter.elsewhere}
            busy={unseal.pending || anew.pending}
            choices={{
              again: () => choose(() => void letter.flush()),
              keepThese: () => (letter.elsewhere?.done === "sealed" ? unseal.run() : choose(letter.keepThese)),
              keepThose: () => choose(letter.keepThose),
              startAnew: () => anew.run({ ...text }),
            }}
            onCopy={copy}
            onSignIn={() => box.current?.focus({ preventScroll: true })}
            className="max-xl:col-span-2 max-xl:w-full max-xl:max-w-[46rem] max-xl:justify-self-center"
          >
            <StatusMessage notice={notice} />
            <p role="status" className="type-small">
              {byHand ? "Your browser did not allow it. Select the letter and copy it by hand." : null}
            </p>
          </Unsaved>
        </div>
      </div>

      <div className="px-0 pt-2 sm:px-6 sm:pt-6 xl:pt-10">
        <div className={css.sleeve} data-sealed={sealed || undefined}>
          <article
            className={cn(css.sheet, "px-5 pt-9 pb-8 sm:px-14 sm:pt-16 sm:pb-12 lg:px-20")}
            onBlur={() => void letter.flush()}
            onKeyDown={(event) => {
              if (event.key !== "s" || !(event.metaKey || event.ctrlKey)) return;
              event.preventDefault();
              void letter.flush();
            }}
          >
            {sealed ? (
              <h1 className={title}>{titleOf(text)}</h1>
            ) : (
              <>
                <h1 className="sr-only">A letter {addressOf(text).replace(/^T/, "t")}</h1>
                <Sheet
                  aria-label="Title"
                  placeholder="A title, if you like"
                  maxLength={LIMITS.letterTitle}
                  enterKeyHint="next"
                  value={text.title}
                  onChange={(event) => change({ title: event.target.value.replace(/\s*\n\s*/g, " ") })}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    box.current?.focus();
                  }}
                  className={cn(title, "-my-1.5 after:py-1.5 *:py-1.5")}
                />
              </>
            )}
            <p className="mt-2 font-serif text-[1.125rem] text-fathom italic">
              {sealed ? (
                <span className="inline-flex min-h-11 items-center wrap-anywhere">{addressOf(text)}</span>
              ) : (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => envelope.current?.showModal()}
                  className="link min-h-11 text-left wrap-anywhere"
                >
                  {addressOf(text)}
                  <span className="sr-only">. Change who it is for.</span>
                </button>
              )}
            </p>

            <div className="mt-5 sm:mt-7">
              {sealed ? (
                <div className={cn(body, tall)}>
                  {paragraphsOf(text.body).map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-wrap">
                      {paragraph}
                    </p>
                  ))}
                </div>
              ) : (
                <Sheet
                  ref={box}
                  aria-label="The letter"
                  aria-describedby={written ? undefined : promptId}
                  autoFocus={isNew && !tour}
                  onFocus={({ currentTarget }) => {
                    if (!written) currentTarget.setSelectionRange(words.length, words.length);
                  }}
                  value={words}
                  onChange={(event) => {
                    setBegun(true);
                    change({ body: event.target.value });
                  }}
                  className={cn(body, tall)}
                >
                  {written ? null : (
                    <p className="pointer-events-none whitespace-pre-wrap text-fathom/85 italic">
                      <span className="invisible not-italic">{words}</span>
                      <span id={promptId}>{prompt}</span>
                    </p>
                  )}
                </Sheet>
              )}
            </div>

            <div className="mt-8 min-h-[8.25rem] pr-24 sm:min-h-[6.75rem] sm:pr-32">
              {sealed ? (
                <>
                  <p ref={said} tabIndex={-1} className="font-serif text-[1.125rem] outline-none">
                    Sealed on <SealedOn at={sealedAt} />
                  </p>
                  <ActionButton
                    variant="quiet"
                    size="sm"
                    className="mt-3"
                    busy={unseal.pending}
                    onClick={() => unseal.run()}
                  >
                    Open it again
                  </ActionButton>
                </>
              ) : written ? (
                <>
                  <ActionButton variant="quiet" busy={seal.pending} onClick={() => seal.run()}>
                    Seal this letter
                  </ActionButton>
                  <p className="type-small mt-3 max-w-[24rem] text-pretty text-fathom">
                    It closes, so that nothing is changed by accident. You can open it again whenever you like.
                  </p>
                </>
              ) : null}
              <ProblemMessage
                problem={seal.problem?.error === NOT_YET && letter.kept ? null : (seal.problem ?? unseal.problem)}
                className="mt-3"
              />
            </div>
          </article>

          {sealed ? (
            <div className="absolute right-6 bottom-0 size-24 translate-y-1/3 sm:right-14 sm:size-32">
              {pressed ? <span key={pressed} aria-hidden="true" className={css.ring} /> : null}
              <Seal
                className={cn(
                  "relative size-full",
                  pressed > 0 &&
                    "transition-[opacity,scale] duration-1000 ease-calm motion-reduce:transition-none starting:scale-75 starting:opacity-0",
                )}
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-[48rem] px-7 sm:mt-12 sm:px-10">
        <div className="flex flex-wrap items-center gap-2">
          {written ? (
            <>
              <Button variant="quiet" size="sm" className="min-h-11" onClick={() => window.print()}>
                Print
              </Button>
              <Button variant="quiet" size="sm" className="min-h-11" onClick={download}>
                Download as text
              </Button>
            </>
          ) : null}
          <ConfirmButton
            label="Delete"
            context="this letter"
            question="Delete this letter? It cannot be brought back."
            confirmLabel="Delete"
            keepLabel="Keep"
            busy={remove.pending}
            busyLabel="Deleting"
            onConfirm={() => remove.run(id)}
          />
          <span className="ml-auto pl-2">
            <MotionSwitch />
          </span>
        </div>
        <ProblemMessage problem={remove.problem ?? anew.problem} className="mt-3" />
        <p className="type-small mt-4 max-w-[30rem] text-pretty text-fathom">{KEPT}</p>
      </div>

      <Horizon sealed={sealed} pressed={pressed} />
      <Printed text={paper} />

      <Dialog dialogRef={envelope} title="On the envelope">
        <Envelope to={text.to} toName={text.toName} onChange={change} />
      </Dialog>
    </Room>
  );
}

function saveNote(saving: Saving, caughtUp: boolean, tour: boolean): string | null {
  if (tour) return NOT_SAVED;
  if (caughtUp) return "Changed in another window. This is the latest.";
  return "at" in saving && saving.at ? `Saved at ${saving.at}` : null;
}

/** One letter is one light. */
const LIT = [{ x: 0.52, depth: 0.42 }];

/** The end of the page: before sunrise while the letter is open, and first light once it is sealed. */
const Horizon = memo(function Horizon({ sealed, pressed }: { sealed: boolean; pressed: number }) {
  return (
    <SeaScene
      className={css.scene}
      birds={false}
      sunX={0.66}
      sunLift={sealed ? 0.1 : -0.2}
      warmth={0.6}
      lights={sealed ? LIT : undefined}
      pulse={pressed}
    />
  );
});

const Printed = memo(function Printed({ text }: { text: LetterText }) {
  return (
    <OnPaper className="font-serif text-[12pt] leading-[1.6]">
      <p className="text-[24pt] leading-[1.15] font-light wrap-anywhere">{titleOf(text)}</p>
      <p className="mt-2 italic wrap-anywhere">{addressOf(text)}</p>
      <div className="mt-8 wrap-anywhere">
        {paragraphsOf(text.body.trim()).map((paragraph, index) => (
          <p key={index} className="[orphans:3] [widows:3] whitespace-pre-wrap">
            {paragraph}
          </p>
        ))}
      </div>
    </OnPaper>
  );
});

/**
 * A text box as tall as its words, and without a frame. The words lie in it
 * once more, unseen, and give it its height, so nothing is measured and
 * nothing jumps. `children` lie under what is typed. Until the page is awake
 * it can only be read: what was typed before that would be lost.
 */
function Sheet({
  value,
  className,
  children,
  ...props
}: Omit<ComponentProps<"textarea">, "value"> & { value: string; children?: ReactNode }) {
  const live = useLive();
  return (
    <div
      data-text={value}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] *:[grid-area:1/1] after:invisible after:[grid-area:1/1] after:whitespace-pre-wrap after:content-[attr(data-text)_'_']",
        className,
      )}
    >
      {children}
      <textarea
        rows={1}
        readOnly={!live}
        value={value}
        className="w-full resize-none overflow-hidden bg-transparent wrap-anywhere caret-tide outline-none placeholder:text-fathom/85"
        {...props}
      />
    </div>
  );
}

function SealedOn({ at }: { at: string }) {
  const timeZone = useTimeZone();
  return <time dateTime={at}>{formatDay(isoDay(at, timeZone))}</time>;
}
