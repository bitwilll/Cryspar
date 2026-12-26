"use client";

import { type ComponentProps, useId, useState } from "react";
import { Field, inputStyles, Tick } from "@/components/portal/controls";
import { tooLong } from "@/components/portal/letters/words";
import {
  FOR_WHOM,
  LETTER_TO,
  LIMITS,
  PACE,
  PERSON_ROLES,
  type PersonRole,
  type ReasonId,
  REASONS,
  suggestTier,
  TRAVEL,
} from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";
import { useLive } from "@/lib/live";
import { COUNTRIES } from "../countries";
import { RecoveryCode } from "../RecoveryCode";
import { Choice, Choices } from "./Choices";
import { Question, quietStyles, useFlow } from "./Question";
import type { Saving } from "./saving";
import type { ScreenId } from "./screens";
import styles from "./welcome.module.css";

/** What people write is set in the face their plan is set in. */
const written = cn(inputStyles, "h-14 font-serif text-[1.25rem]");

/**
 * Where someone writes at length. With words in it, it can only be read until the page is awake: React puts
 * those back, over whatever was written meanwhile. In an empty one it is heard (see useEarly).
 */
function Sheet(props: ComponentProps<"textarea">) {
  const live = useLive();
  return (
    <textarea
      aria-labelledby="question"
      readOnly={!live && props.value !== ""}
      className={cn(inputStyles, styles.sheet, "h-auto resize-y font-serif text-[1.25rem]")}
      {...props}
    />
  );
}

/** A field that stands alone does not need the whole line. */
const alone = "sm:max-w-[18rem]";

/** Said to whoever continues without an answer. One line on a phone, so the button stays where it is. */
const CHOOSE = "Choose a line, or skip this question.";
const WRITE = "Write a line, or skip this question.";

/* ───────────── 1. A name ───────────── */

function Name() {
  const id = useId();
  const { answers, change, onward } = useFlow();
  return (
    <Question
      title="What should we call you?"
      lede="Each answer puts a light on the water, and you can change any of them later."
      onContinue={() => {
        // The name standing there may only be our guess. Going on with it makes it their answer.
        change({ callName: answers.callName });
        onward();
      }}
    >
      <Field label="Your name, as you like to hear it" htmlFor={id} className={alone}>
        <input
          id={id}
          value={answers.callName}
          autoComplete="given-name"
          maxLength={LIMITS.callName}
          onChange={({ target }) => change({ callName: target.value })}
          className={written}
        />
      </Field>
    </Question>
  );
}

/* ───────────── 2. For whom ───────────── */

function Whom() {
  const { answers, change, onward, object } = useFlow();
  return (
    <Question
      title="Who is this plan for?"
      canSkip={!answers.forWhom}
      onContinue={() => (answers.forWhom ? onward() : object({ error: CHOOSE }))}
    >
      <Choices>
        {FOR_WHOM.map(({ id, label, hint }) => (
          <Choice
            key={id}
            name="whom"
            label={label}
            hint={hint}
            checked={answers.forWhom === id}
            onChange={() => change({ forWhom: id })}
          />
        ))}
      </Choices>
    </Question>
  );
}

/* ───────────── 3 and 4. Why, first in our words and then in theirs ───────────── */

function Reasons() {
  const { answers, change, onward, object } = useFlow();

  function choose(id: ReasonId, chosen: boolean) {
    change({
      reasons: REASONS.map((reason) => reason.id).filter((other) =>
        other === id ? chosen : answers.reasons.includes(other),
      ),
    });
  }

  return (
    <Question
      title="What brings you here?"
      lede="Choose every line that is true for you."
      canSkip={answers.reasons.length === 0}
      onContinue={() => (answers.reasons.length > 0 ? onward() : object({ error: CHOOSE }))}
    >
      <Choices describedBy="about-question">
        {REASONS.map(({ id, line }) => (
          <Choice
            key={id}
            type="checkbox"
            name="reasons"
            label={line}
            checked={answers.reasons.includes(id)}
            onChange={(chosen) => choose(id, chosen)}
          />
        ))}
      </Choices>
    </Question>
  );
}

const SAID: Record<Exclude<Saving, "saving">, string> = {
  idle: "",
  saved: "Saved",
  failed: "Not saved yet. It is sent again when you continue.",
};

/** Who can read this, and whether it has arrived, or in place of both why not all of it can. */
function Beneath({ children, saving, over }: { children: string; saving: Saving; over?: string }) {
  if (over) {
    return (
      <p role="status" className="type-small mt-2.5 text-rose-ink">
        {over}
      </p>
    );
  }
  return (
    <div className="type-small mt-2.5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 text-fathom">
      <p>{children}</p>
      <p
        role="status"
        className={
          saving === "failed" ? "col-span-2 text-rose-ink" : "min-w-13 text-right text-tide-deep"
        }
      >
        {saving === "saving" ? <span aria-hidden="true">Saving</span> : SAID[saving]}
      </p>
    </div>
  );
}

function Words() {
  const { answers, change, onward, object, saving } = useFlow();
  const left = LIMITS.ownWords - answers.ownWords.length;
  // Every answer is saved the same way, so an empty page would call the last one's arrival its own.
  const state = answers.ownWords || saving.words === "failed" ? saving.words : "idle";
  return (
    <Question
      title="How would you put it yourself?"
      lede="Why does this matter to you? One sentence is enough. It stands in your plan the way you write it."
      canSkip={!answers.ownWords.trim()}
      onContinue={() => (answers.ownWords.trim() ? onward() : object({ error: WRITE }))}
    >
      <Sheet
        aria-describedby="about-question"
        value={answers.ownWords}
        maxLength={LIMITS.ownWords}
        rows={5}
        onChange={({ target }) => change({ ownWords: target.value })}
      />
      <Beneath saving={state}>
        {left > 120
          ? "You and Cryspar’s team can read this."
          : `You and Cryspar’s team can read this. Room for ${left} more ${left === 1 ? "character" : "characters"}.`}
      </Beneath>
    </Question>
  );
}

/* ───────────── 5. Where life takes them ───────────── */

function Travels() {
  const id = useId();
  const { answers, change, onward, object } = useFlow();
  return (
    <Question
      title="Where does life take you?"
      lede="A standby team has to know where to reach you. This decides how far yours should be able to go."
      canSkip={!answers.travel}
      onContinue={() => (answers.travel ? onward() : object({ error: CHOOSE }))}
    >
      <Field label="The country you call home" htmlFor={id} className={cn(alone, "mb-6")}>
        <input
          id={id}
          value={answers.country}
          autoComplete="country-name"
          list={`${id}-countries`}
          maxLength={LIMITS.country}
          onChange={({ target }) => change({ country: target.value })}
          className={written}
        />
        <datalist id={`${id}-countries`}>
          {COUNTRIES.map((country) => (
            <option key={country} value={country} />
          ))}
        </datalist>
      </Field>
      <Choices describedBy="about-question">
        {TRAVEL.map(({ id, label, hint }) => (
          <Choice
            key={id}
            name="travel"
            label={label}
            hint={hint}
            checked={answers.travel === id}
            onChange={() => change({ travel: id })}
          />
        ))}
      </Choices>
    </Question>
  );
}

/* ───────────── 6. Someone to call ───────────── */

function FirstPerson() {
  const id = useId();
  const { person, named, describe, keepPerson, dropPerson, onward, object, busy, trouble } = useFlow();
  // Nobody is asked for these here. Once they were said in the portal they are shown, or they would
  // pass unseen to whoever is written over the name.
  const [told] = useState({ relationship: person.relationship !== "", knows: person.knows });
  const nameless = !person.name.trim();
  const missing = named ? "Write their name, or name nobody for now." : "Write their name, or skip this question.";
  function about(field: string) {
    if (trouble?.field !== field) return null;
    // After “Finish later” it is the server that misses the name, and it cannot know the ways out of this page.
    return field === "name" && nameless ? missing : trouble.error;
  }
  return (
    <Question
      title="Who should we call first?"
      lede="One person you trust, for the day it is needed. Nobody is contacted now. You decide when they hear about it."
      canSkip={nameless}
      // Someone who is named already stays on the plan until that is taken back.
      skip={named ? "Name nobody for now" : undefined}
      // Also when no answer came: they may be on the list all the same.
      onSkip={() => onward(dropPerson)}
      onContinue={() => (nameless ? object({ field: "name", error: missing }) : onward(keepPerson))}
    >
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Field label="Their name" htmlFor={`${id}-name`} error={about("name")} errorId={`${id}-name-error`}>
          <input
            id={`${id}-name`}
            name="name"
            value={person.name}
            autoComplete="off"
            maxLength={LIMITS.name}
            // The page goes on as soon as the answer is there, and would cut short whoever is begun meanwhile.
            readOnly={busy}
            aria-invalid={about("name") ? true : undefined}
            aria-describedby={about("name") ? `${id}-name-error` : undefined}
            onChange={({ target }) => describe({ name: target.value })}
            className={written}
          />
        </Field>
        <Field label="Who they are to you" htmlFor={`${id}-role`}>
          <select
            id={`${id}-role`}
            value={person.role}
            aria-disabled={busy || undefined}
            onChange={({ target }) => describe({ role: target.value as PersonRole })}
            className={cn(written, styles.choose)}
          >
            {PERSON_ROLES.map((role) => (
              <option key={role.id} value={role.id}>
                {role.label}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Phone, if you have it here"
          htmlFor={`${id}-phone`}
          error={about("phone")}
          errorId={`${id}-phone-error`}
        >
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            value={person.phone}
            autoComplete="off"
            maxLength={LIMITS.phone}
            readOnly={busy}
            aria-invalid={about("phone") ? true : undefined}
            aria-describedby={about("phone") ? `${id}-phone-error` : undefined}
            onChange={({ target }) => describe({ phone: target.value })}
            className={inputStyles}
          />
        </Field>
        <Field
          label="Email, if you have it here"
          htmlFor={`${id}-email`}
          error={about("email")}
          errorId={`${id}-email-error`}
        >
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            value={person.email}
            autoComplete="off"
            maxLength={LIMITS.email}
            readOnly={busy}
            aria-invalid={about("email") ? true : undefined}
            aria-describedby={about("email") ? `${id}-email-error` : undefined}
            onChange={({ target }) => describe({ email: target.value })}
            className={inputStyles}
          />
        </Field>
        {told.relationship ? (
          <Field label="Who they are, in your words" htmlFor={`${id}-relationship`}>
            <input
              id={`${id}-relationship`}
              value={person.relationship}
              autoComplete="off"
              maxLength={LIMITS.relationship}
              readOnly={busy}
              onChange={({ target }) => describe({ relationship: target.value })}
              className={inputStyles}
            />
          </Field>
        ) : null}
        {told.knows ? (
          <Tick checked={person.knows} onChange={(knows) => describe({ knows })} className="self-end">
            They know about my plan
          </Tick>
        ) : null}
      </div>
    </Question>
  );
}

/* ───────────── 7. A first letter ───────────── */

function LetterFor() {
  const id = useId();
  const { letter, write, onward, object } = useFlow();
  return (
    <Question
      title="Is there something you would want said?"
      lede="A first letter can be one line today and a page next year. Who would it be for?"
      canSkip={!letter.to}
      onContinue={() => (letter.to ? onward() : object({ error: CHOOSE }))}
    >
      <Choices describedBy="about-question">
        {LETTER_TO.map((to) => (
          <Choice
            key={to.id}
            name="letter"
            label={to.label}
            checked={letter.to === to.id}
            onChange={() => write({ to: to.id })}
          />
        ))}
      </Choices>
      {letter.to === "family" ? (
        <Field
          label="Their name"
          htmlFor={`${id}-name`}
          className={cn(
            alone,
            "mt-5 transition-opacity duration-300 ease-calm motion-reduce:transition-none starting:opacity-0",
          )}
        >
          <input
            id={`${id}-name`}
            value={letter.toName}
            autoComplete="off"
            maxLength={LIMITS.name}
            onChange={({ target }) => write({ toName: target.value })}
            className={written}
          />
        </Field>
      ) : null}
    </Question>
  );
}

function LetterPage() {
  const { letter, write, onward, object, keepLetter, saving } = useFlow();
  const to = LETTER_TO.find((choice) => choice.id === letter.to) ?? LETTER_TO[0];
  const name = to.id === "family" ? letter.toName.trim() : "";
  const over = letter.body.length > LIMITS.letterBody ? tooLong(letter.body.length) : undefined;

  function goOn() {
    if (!letter.body.trim()) object({ error: WRITE });
    else if (over) object({ error: "Shorten it a little to go on." });
    else onward(keepLetter);
  }

  return (
    <Question
      title={name ? `What should ${name} hear from you?` : to.prompt}
      canSkip={!letter.body.trim()}
      onContinue={goOn}
    >
      <Sheet value={letter.body} rows={8} onChange={({ target }) => write({ body: target.value })} />
      <Beneath saving={saving.letter} over={over}>
        Your letters are kept in your account; Cryspar’s team has no screen that opens them. From
        your portal you can print this one, and leave a signed copy with your lawyer.
      </Beneath>
    </Question>
  );
}

/* ───────────── 8. An arrangement ───────────── */

function Arrangements() {
  const { answers, change, onward, object, tiers, terms } = useFlow();
  const fit = suggestTier(answers);
  const suggested = tiers.find(({ id }) => id === fit?.tier);
  return (
    <Question
      title="Which arrangement fits?"
      lede={
        suggested && fit
          ? `From what you have said, ${suggested.name} comes closest. ${fit.because} Choosing here agrees to nothing.`
          : "The preservation is the same in all three. What changes is how far standby reaches, how much help you have and who is covered. Choosing here agrees to nothing."
      }
      canSkip={!answers.interest}
      onContinue={() => (answers.interest ? onward() : object({ error: CHOOSE }))}
    >
      <Choices describedBy="about-question terms">
        {tiers.map(({ id, name, apart, priceUsd, priceIsFrom }) => (
          <Choice
            key={id}
            name="arrangement"
            label={name}
            hint={apart}
            checked={answers.interest === id}
            onChange={() => change({ interest: id })}
            end={
              <span className="type-figure text-[1.1875rem] leading-[1.3] text-abyss sm:text-[1.25rem]">
                {priceIsFrom ? "from " : ""}
                {formatUsd(priceUsd)}
              </span>
            }
          />
        ))}
        <Choice
          name="arrangement"
          label="I am still deciding"
          checked={answers.interest === "undecided"}
          onChange={() => change({ interest: "undecided" })}
        />
      </Choices>
      <p id="terms" className="type-small mt-4 text-fathom">
        Prices are in US dollars. {terms}
      </p>
    </Question>
  );
}

/* ───────────── 9. A way back in ───────────── */

function WayBackIn() {
  const { code, codeKept, showCode, confirmCode, onward, fullName, busy } = useFlow();

  if (code) {
    return (
      <Question
        title="Keep a way back in."
        lede="This is your recovery code, shown only now. It is the only way in if every passkey is lost."
        action="I have saved it"
        byButtonOnly
        onContinue={() => onward(() => confirmCode(code))}
      >
        <RecoveryCode code={code} name={fullName} />
        <p className="type-small mt-5 text-pretty text-fathom">
          Later, add a second passkey on another device. You can do that on your account page.
        </p>
      </Question>
    );
  }

  if (codeKept) {
    return (
      <Question
        title="Keep a way back in."
        lede="You have saved a recovery code. It is the only way in if every passkey is lost, so keep it where you will find it in ten years."
        onContinue={() => onward()}
      >
        <button
          type="button"
          // Not disabled, which would lose the focus while the device asks.
          className={cn(quietStyles, "text-balance aria-disabled:cursor-progress aria-disabled:opacity-55")}
          aria-disabled={busy}
          onClick={showCode}
        >
          Make a new code, which replaces the old one
        </button>
      </Question>
    );
  }

  return (
    <Question
      title="Keep a way back in."
      lede="Your passkey opens your account. If every device that holds it is ever lost, a recovery code is the only way in. It is shown once, so have a pen or a printer near."
      action="Show my recovery code"
      canSkip
      skip="Skip this for now"
      onContinue={showCode}
    />
  );
}

/* ───────────── 10. How they would like to go on ───────────── */

function PaceOf() {
  const { answers, change, onward, object } = useFlow();
  return (
    <Question
      title="How would you like to go on?"
      lede="No pace is the wrong one. This decides what you see next."
      canSkip={!answers.pace}
      onContinue={() => (answers.pace ? onward() : object({ error: CHOOSE }))}
    >
      <Choices describedBy="about-question">
        {PACE.map(({ id, label }) => (
          <Choice
            key={id}
            name="pace"
            label={label}
            checked={answers.pace === id}
            onChange={() => change({ pace: id })}
          />
        ))}
      </Choices>
    </Question>
  );
}

export const QUESTIONS: Record<Exclude<ScreenId, "begun">, () => React.JSX.Element> = {
  name: Name,
  whom: Whom,
  reasons: Reasons,
  words: Words,
  travel: Travels,
  person: FirstPerson,
  letter: LetterFor,
  page: LetterPage,
  arrangement: Arrangements,
  key: WayBackIn,
  pace: PaceOf,
};
