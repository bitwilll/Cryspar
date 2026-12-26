"use client";

import Link from "next/link";
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { SeaScene } from "@/components/art/sea/SeaScene";
import letter from "@/components/site/ConsultationForm.module.css";
import { keep, readKept } from "@/lib/account/kept";
import { LIMITS, type PlanAnswers } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import type { ConsultationInput } from "@/server/actions/member";
import {
  type Problem,
  ProblemMessage,
  useAction,
  useFields,
  useIsTour,
  usePortalActions,
} from "../actions";
import { ActionButton, FieldError, moveFocus, useNotice } from "../controls";
import { EmailAddress, PartHeader } from "../primitives";
import css from "./consultation.module.css";
import { OnDay } from "./OnDay";
import { type Standing, STATIONS } from "./standing";

/** The member as the form needs them: who asks, and what their plan already says. */
export type Asker = {
  name: string;
  email: string;
  country: PlanAnswers["country"];
  interest: PlanAnswers["interest"];
};

const INTERESTS = [
  { id: "", label: "Not sure yet" },
  { id: "horizon", label: "Horizon" },
  { id: "meridian", label: "Meridian" },
  { id: "continuum", label: "Continuum" },
];

/** The middle of each station's quarter of the water. */
const across = (station: number) => (2 * station + 1) / (2 * STATIONS.length);

/** The lights left behind at each station: one for every station before it. */
const BEHIND = STATIONS.map((_, now) =>
  Array.from({ length: now }, (_, station) => ({ x: across(station), depth: 0.34 })),
);

/**
 * The second half of the page: asking for a private consultation or, once
 * asked, where it stands. Both happen on the same shore. The sun is low while
 * nothing is asked; then it stands over the station the request has come to,
 * and higher at each one. The heading is the same element in both, so the
 * focus has somewhere to be when the letter gives way.
 */
export function Consultation({ standing, asker }: { standing: Standing | null; asker: Asker }) {
  const { requestConsultation } = usePortalActions();
  const placeRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [asked, setAsked] = useState(0);
  const { notice, announce } = useNotice();
  const request = useAction(requestConsultation, () => {
    keep(KEPT, "");
    // Whoever is writing a message above by now is not taken away from it.
    const moved = moveFocus(titleRef.current, { within: placeRef.current, preventScroll: true });
    if (moved) placeRef.current?.scrollIntoView();
    announce("Your request is with us.");
    setAsked(asked + 1);
  });
  const { title, text } = standing ? told(standing.at, standing.email ?? asker.email) : ASK;
  const now = STATIONS.findIndex(({ id }) => id === standing?.at);

  return (
    <section
      id="consultation"
      ref={placeRef}
      aria-labelledby="consultation-title"
      data-asked={standing ? "" : undefined}
      className={cn(
        css.place,
        "mt-14 grid gap-x-12 gap-y-9 lg:mt-16",
        !standing && "xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]",
      )}
    >
      <div>
        <PartHeader id="consultation-title" title={title} titleRef={titleRef}>
          {text}
        </PartHeader>
        <p role="status" className="sr-only">
          {notice?.text}
        </p>
      </div>
      {standing ? null : (
        <RequestForm
          asker={asker}
          onSend={request.run}
          sending={request.pending}
          problem={request.problem}
        />
      )}
      <div className={css.shore}>
        <SeaScene
          className="absolute inset-0"
          sunX={standing ? across(now) : 0.2}
          sunLift={0.12 + 0.12 * (now + 1)}
          warmth={0.35 + 0.08 * (now + 1)}
          lights={BEHIND[now]}
          birds={now === STATIONS.length - 1}
          pulse={asked}
          pulseAt={{ x: across(0), depth: 0.3 }}
        />
        {standing ? <Stations {...standing} /> : null}
      </div>
    </section>
  );
}

const ASK = {
  title: "One private conversation",
  text: "There is no obligation and nothing to sign. Ask every question you have, and bring anyone you like: your partner, your physician, your lawyer. Someone on Cryspar’s team reads your request and writes to you to find a time.",
};

function told(at: Standing["at"], email: string): { title: string; text: ReactNode } {
  switch (at) {
    case "new":
      return {
        title: "Your consultation is requested",
        text: (
          <>
            Someone on Cryspar’s team reads it and writes to <EmailAddress>{email}</EmailAddress> to find
            a time that suits you, and the people you would like with you.
          </>
        ),
      };
    case "contacted":
      return {
        title: "We are finding a time with you",
        text: "We have been in touch. Tell us when suits you and who you would like beside you, in your reply or in a message above.",
      };
    case "scheduled":
      return {
        title: "Your consultation is arranged",
        text: "Bring anyone you would like beside you, and every question you have. If the time no longer suits you, say so in a message above.",
      };
    case "held":
      return {
        title: "Your consultation was held",
        text: "Take as long as you need. Whatever you would like to ask next, write it above.",
      };
  }
}

/** The four stations, named at the water’s edge under their lights. */
function Stations({ at, askedAt }: Standing) {
  return (
    <ol className="type-label sm:type-small absolute inset-x-0 bottom-0 grid grid-cols-4 text-center">
      {STATIONS.map(({ id, label }) => (
        <li
          key={id}
          aria-current={id === at ? "step" : undefined}
          className={id === at ? "font-semibold!" : "font-normal! text-fathom"}
        >
          {label}
          {id === "new" && askedAt ? (
            <OnDay at={askedAt} className="type-label block font-normal! text-fathom" />
          ) : null}
        </li>
      ))}
    </ol>
  );
}

const optional = <span className={letter.optional}> (optional)</span>;

/** What the letter already says about them, in the hand they would write it in. */
const known = "font-serif text-[1.3125rem] leading-[1.4] text-abyss";

/** Where this tab keeps a letter until it is sent, so that another page or a reload costs nobody a word. */
const KEPT = "consultation";

/** What a field of the letter came with, before they wrote in it. */
function given(field: Element | RadioNodeList | null): string {
  if (field instanceof HTMLSelectElement) {
    return [...field.options].find((option) => option.defaultSelected)?.value ?? "";
  }
  return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? field.defaultValue : "";
}

/**
 * Only their own words are kept. The country and the membership go on
 * following the plan until they write others, and consent is given when they
 * send it, not before.
 */
function keepLetter(form: HTMLFormElement) {
  const own = [...new FormData(form)].filter(
    ([name, value]) => name !== "consent" && value !== given(form.elements.namedItem(name)),
  );
  keep(KEPT, new URLSearchParams(own.map(([name, value]) => [name, String(value)])).toString());
}

/** Puts back what was kept, except into a field they have already written in again. */
function putBack(form: HTMLFormElement) {
  for (const [name, value] of new URLSearchParams(readKept(KEPT))) {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLSelectElement) field.value = value;
    else if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      if (field.value === field.defaultValue) field.value = value;
    }
  }
}

/** The letter of the public page, begun for someone we know. Its lines hold still while it is on its way. */
function RequestForm({
  asker,
  onSend,
  sending,
  problem,
}: {
  asker: Asker;
  onSend: (input: ConsultationInput) => void;
  sending: boolean;
  problem: Problem | null;
}) {
  const id = useId();
  const tour = useIsTour();
  const form = useRef<HTMLFormElement>(null);
  const { around, field, rest } = useFields(problem, ["phone", "country", "interest", "message", "consent"]);
  const message = around("message");
  const consent = around("consent");

  useEffect(() => {
    if (form.current && !tour) putBack(form.current);
  }, [tour]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    const said = (name: string) => String(data.get(name) ?? "");
    onSend({
      phone: said("phone"),
      country: said("country"),
      interest: said("interest"),
      message: said("message"),
      consent: data.has("consent"),
    });
  }

  return (
    <form
      ref={form}
      method="dialog"
      noValidate
      onChange={(event) => {
        if (!tour) keepLetter(event.currentTarget);
      }}
      onSubmit={send}
      className={cn(letter.sheet, "max-w-[38rem] px-6 pt-8 pb-9 sm:px-11 sm:pt-11 sm:pb-12")}
    >
      <p className="type-h3 text-[1.75rem]">Dear Cryspar,</p>
      <p className="mt-4 text-fathom wrap-anywhere">
        My name is <span className={known}>{asker.name}</span>, and my email address is{" "}
        <span className={known}>
          <EmailAddress>{asker.email}</EmailAddress>
        </span>
        .
      </p>
      {tour ? null : (
        <Link href="/portal/account" className="link type-small inline-flex min-h-11 items-center">
          Change your name or address
        </Link>
      )}

      <div className={letter.line}>
        <label htmlFor={around("phone").htmlFor}>My phone number is{optional}</label>
        <input
          {...field("phone")}
          type="tel"
          autoComplete="tel"
          maxLength={LIMITS.phone}
          readOnly={sending}
          placeholder=" "
          className={letter.write}
        />
      </div>
      <div className={letter.line}>
        <label htmlFor={around("country").htmlFor}>The country I live in is{optional}</label>
        <input
          {...field("country")}
          type="text"
          autoComplete="country-name"
          maxLength={LIMITS.country}
          readOnly={sending}
          defaultValue={asker.country}
          placeholder=" "
          className={letter.write}
        />
      </div>
      <div className={letter.line}>
        <label htmlFor={around("interest").htmlFor}>The membership I have in mind is</label>
        <select
          {...field("interest")}
          disabled={sending}
          defaultValue={INTERESTS.find((interest) => interest.id === asker.interest)?.id ?? ""}
          className={cn(letter.write, letter.choose)}
        >
          {INTERESTS.map((interest) => (
            <option key={interest.id} value={interest.id}>
              {interest.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        <label htmlFor={message.htmlFor} className="text-fathom">
          What I would like to ask, or you to know
          <span className="type-small"> (optional)</span>
        </label>
        <textarea
          {...field("message", `${id}-hint`)}
          rows={4}
          readOnly={sending}
          className={letter.page}
        />
        <FieldError id={message.errorId}>{message.error}</FieldError>
        <p id={`${id}-hint`} className="type-small mt-3 text-pretty text-fathom">
          Please leave medical details for the conversation itself.
        </p>
      </div>

      <label className="mt-8 flex items-start gap-3">
        <input
          {...field("consent", `${id}-status`)}
          type="checkbox"
          disabled={sending}
          className="mt-1 size-5 flex-none rounded-[0.2rem] accent-tide not-checked:aria-invalid:ring-2 not-checked:aria-invalid:ring-rose-ink"
        />
        <span>
          Cryspar may use these details to reply to me. See{" "}
          <Link href="/disclosures#privacy" className="link">
            how we handle them
          </Link>
          .
        </span>
      </label>
      <FieldError id={consent.errorId} className="pl-8">
        {consent.error}
      </FieldError>
      {/* The status of the procedure sits under the consent, in its size and colour, and asks for nothing. */}
      <p id={`${id}-status`} className="mt-2.5 pl-8">
        Cryopreservation is an experimental procedure carried out after legal death. Asking commits
        you to nothing.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <ActionButton type="submit" busy={sending} busyLabel="Sending your request">
          Request a private consultation
        </ActionButton>
        <p className="type-small text-fathom">No payment details, ever, on this form.</p>
      </div>
      <ProblemMessage problem={rest} className="mt-3" />
    </form>
  );
}
