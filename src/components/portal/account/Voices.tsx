"use client";

import { type ReactNode, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui";
import { LIMITS, VOICE_CONSENT, type Voice, type VoiceState } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { ProblemMessage, useAction, useFields, usePortalActions } from "../actions";
import {
  ActionButton,
  ConfirmButton,
  Field,
  FieldError,
  inputStyles,
  Lit,
  moveFocus,
  pageStyles,
  RoomLeft,
  StatusMessage,
  useNotice,
} from "../controls";
import { panel } from "../primitives";
import { useBegun } from "../saving/useBegun";
import { useWhen } from "./words";

/** What they have begun to write and not sent yet. */
type Begun = Record<"quote" | "displayName" | "connection", string>;
const NEW = "new";

/**
 * A member's own words for the public site. What they have sent and where it
 * stands comes first; the form opens when it is asked for, and stays open as
 * long as there are words in it.
 */
export function Voices({ voices }: { voices: Voice[] }) {
  const [opened, setOpened] = useState(false);
  const { begun, put, forget } = useBegun<Begun>("voice");
  const writing = opened || NEW in begun;
  const { notice, announce, clear } = useNotice();
  const opener = useRef<HTMLButtonElement>(null);
  const place = useRef<HTMLDivElement>(null);

  const live = voices.filter(({ state }) => state === "submitted" || state === "published");
  const past = voices.filter(({ state }) => state === "declined" || state === "withdrawn");
  const waiting = live.some(({ state }) => state === "submitted");

  function withdrawn(from: Element | null) {
    announce("Withdrawn");
    moveFocus(place.current, { from });
  }

  function close(sent: boolean) {
    flushSync(() => {
      setOpened(false);
      forget(NEW);
      if (sent) announce("Sent");
    });
    // Not the button after sending: whoever is still writing would press it with the next space.
    moveFocus(sent ? place.current : opener.current);
  }

  return (
    <div ref={place} tabIndex={-1} className="max-w-[38rem] outline-none">
      {live.length > 0 ? (
        <ul className="mb-6 grid gap-7">
          {live.map((voice) => (
            <li key={voice.id}>
              <Withdrawable voice={voice} onWithdrawn={withdrawn} />
            </li>
          ))}
        </ul>
      ) : null}

      {writing ? (
        <VoiceForm
          begun={begun[NEW]}
          onChange={(words) => put(NEW, () => words)}
          focus={opened}
          replaces={waiting}
          onClose={close}
        />
      ) : null}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {writing ? null : (
          <Button
            ref={opener}
            variant="quiet"
            onClick={() => {
              clear();
              setOpened(true);
            }}
          >
            {live.length > 0 ? "Write something else" : "Write a few words"}
          </Button>
        )}
        <StatusMessage notice={notice} />
      </div>

      {past.length > 0 ? (
        <details className="mt-4">
          <summary className="link type-small inline-flex min-h-11 items-center">Earlier words</summary>
          <ul className="mt-3 grid gap-6">
            {past.map((voice) => (
              <li key={voice.id}>
                {voice.state === "declined" ? (
                  <Withdrawable voice={voice} onWithdrawn={withdrawn} />
                ) : (
                  <Quoted voice={voice} />
                )}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

/** Words that are published or still could be, with the way to take them back. */
function Withdrawable({
  voice,
  onWithdrawn,
}: {
  voice: Voice;
  onWithdrawn: (from: Element | null) => void;
}) {
  const { withdrawVoice } = usePortalActions();
  const { run, pending, problem } = useAction(withdrawVoice, (_, from) => onWithdrawn(from));

  return (
    <Quoted voice={voice}>
      <ConfirmButton
        label="Withdraw"
        context={`the words that begin “${voice.quote.split(/\s+/, 6).join(" ")}”`}
        question={
          voice.state === "published"
            ? "Withdraw these words? They leave the website at once."
            : "Take these words back? They will not be published."
        }
        confirmLabel="Withdraw"
        keepLabel="Keep"
        busy={pending}
        busyLabel="Withdrawing"
        onConfirm={() => run(voice.id)}
      />
      <ProblemMessage problem={problem} className="basis-full" />
    </Quoted>
  );
}

/** Words as they were sent, where they stand now, and beside that what can be done about them. */
function Quoted({ voice, children }: { voice: Voice; children?: ReactNode }) {
  const when = useWhen();
  const stands: Record<VoiceState, string> = {
    submitted: "Cryspar’s team reads it before anything is published.",
    published: `Published ${when(voice.publishedAt ?? voice.consentedAt)}. The website shows the latest twelve.`,
    declined: "Not on the website. Cryspar could still publish it, unless you withdraw it.",
    withdrawn: "Withdrawn by you.",
  };
  return (
    <figure>
      <blockquote className="font-serif text-[1.25rem] leading-[1.5] whitespace-pre-line wrap-anywhere">
        “{voice.quote}”
      </blockquote>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <figcaption className="type-small min-w-0 text-fathom">
          <span className="block wrap-anywhere">
            {voice.displayName}, {voice.connection}
          </span>
          {stands[voice.state]}
        </figcaption>
        {children}
      </div>
    </figure>
  );
}

function VoiceForm({
  begun,
  onChange,
  focus,
  replaces,
  onClose,
}: {
  begun: Begun | undefined;
  onChange: (words: Begun) => void;
  /** They have just opened it, and did not come back to it. */
  focus: boolean;
  replaces: boolean;
  onClose: (sent: boolean) => void;
}) {
  const id = useId();
  const { submitVoice } = usePortalActions();
  const { run, pending, problem } = useAction(submitVoice, () => onClose(true));
  const { around, field, rest } = useFields(problem, ["quote", "displayName", "connection", "consent"]);
  const consent = around("consent");

  function wordsIn(form: HTMLFormElement): Begun {
    const words = new FormData(form);
    const said = (name: keyof Begun) => String(words.get(name) ?? "");
    return { quote: said("quote"), displayName: said("displayName"), connection: said("connection") };
  }

  return (
    <form
      method="dialog"
      noValidate
      className={panel}
      onChange={(event) => onChange(wordsIn(event.currentTarget))}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        run({ ...wordsIn(form), consent: new FormData(form).has("consent") });
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="What would you tell someone who is wondering?"
          {...around("quote")}
          className="sm:col-span-2"
        >
          <textarea
            {...field("quote", `${id}-room`)}
            autoFocus={focus}
            maxLength={LIMITS.quote}
            // Whatever is written while they are on their way would go with the form.
            readOnly={pending}
            defaultValue={begun?.quote}
            className={cn(inputStyles, pageStyles, "min-h-36")}
          />
          <RoomLeft id={`${id}-room`} length={begun?.quote.length ?? 0} most={LIMITS.quote} />
        </Field>
        <Field label="The name to show" {...around("displayName")}>
          <input
            {...field("displayName", `${id}-name-hint`)}
            type="text"
            autoComplete="off"
            maxLength={LIMITS.name}
            readOnly={pending}
            defaultValue={begun?.displayName}
            className={inputStyles}
          />
          <p id={`${id}-name-hint`} className="type-label mt-1.5 text-fathom">
            Your full name, a first name or initials.
          </p>
        </Field>
        <Field label="Your connection to Cryspar" {...around("connection")}>
          <input
            {...field("connection", `${id}-connection-hint`)}
            type="text"
            autoComplete="off"
            maxLength={LIMITS.connection}
            readOnly={pending}
            defaultValue={begun?.connection}
            className={inputStyles}
          />
          <p id={`${id}-connection-hint`} className="type-label mt-1.5 text-fathom">
            Shown beside your words, so readers know where you stand.
          </p>
        </Field>
      </div>
      <label className="type-small mt-6 flex cursor-pointer items-start gap-3">
        <Lit type="checkbox" value="yes" {...field("consent")} />
        <span className="min-w-0 pt-px">{VOICE_CONSENT}</span>
      </label>
      <FieldError id={consent.errorId} className="pl-9">
        {consent.error}
      </FieldError>
      {replaces ? (
        <p className="type-small mt-4 text-fathom">These take the place of the words that are still waiting.</p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ActionButton type="submit" busy={pending} busyLabel="Sending">
          Send to Cryspar
        </ActionButton>
        <ActionButton variant="quiet" busy={pending} onClick={() => onClose(false)}>
          Cancel
        </ActionButton>
      </div>
      <ProblemMessage problem={rest} className="mt-3" />
    </form>
  );
}
