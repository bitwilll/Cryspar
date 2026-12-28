"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, ButtonLink, TextLink } from "@/components/ui";
import { cn } from "@/lib/cn";
import { characters } from "@/lib/format";
import { paragraph } from "@/lib/input";
import { useLive } from "@/lib/live";
import styles from "./ConsultationForm.module.css";

const interests = [
  { value: "", label: "Not sure yet" },
  { value: "horizon", label: "Horizon" },
  { value: "meridian", label: "Meridian" },
  { value: "continuum", label: "Continuum" },
];

/** The longest message the server takes. */
const MESSAGE = 4000;

type Field = "name" | "email" | "message" | "consent";

type FormState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string; field?: Field };

const never = () => () => {};

/** The membership a visitor arrived asking about, read from ?tier= once the page is live. */
function useTierFromUrl(): string {
  return useSyncExternalStore(
    never,
    () => {
      const tier = new URLSearchParams(window.location.search).get("tier") ?? "";
      return interests.some((interest) => interest.value === tier) ? tier : "";
    },
    () => "",
  );
}

/** What to say about a request that was refused, and in which line. `written` is the message that was in it. */
function messageFor(status: number, code: unknown, written: unknown): { message: string; field?: Field } {
  if (code === "name") return { message: "Enter your name so we know who to reply to.", field: "name" };
  if (code === "email") {
    return { message: "Enter an email address we can reply to.", field: "email" };
  }
  if (code === "message") {
    const over = characters(paragraph(written, Infinity).length - MESSAGE);
    return {
      message: `This is ${over} longer than a request can be. Shorten it, or tell us the rest when we reply.`,
      field: "message",
    };
  }
  if (code === "consent") {
    return { message: "Check the box so we are allowed to reply to you.", field: "consent" };
  }
  if (code === "hidden_field") {
    return {
      message:
        "The request was not sent. Something filled in a hidden field on this form, often a form-filling extension. We have cleared it, so send the request again.",
    };
  }
  if (status === 429) {
    return { message: "Several requests came from here in a short while. Try again in an hour." };
  }
  if (status === 503) {
    return { message: "Online requests are not open yet, so nothing was sent." };
  }
  return { message: "The request was not sent and nothing was saved. Try again in a moment." };
}

/** Whether letters typed now would land in it. */
const isWritten = (element: Element | null) =>
  element?.matches("textarea, select, input:not([type=checkbox])") ?? false;

const PROBLEM = "type-small scroll-mb-4 rounded-xl bg-rose-wash px-4 py-3 text-rose-ink";

/** Part of the label, and set at the far end of the line until something is written there. */
const optional = <span className={styles.optional}> (optional)</span>;

/**
 * The consultation request, written as a letter. The labels begin each line
 * and the visitor finishes it.
 */
export function ConsultationForm({ enabled }: { enabled: boolean }) {
  const [state, setState] = useState<FormState>({ status: "idle" });
  const live = useLive();
  const tier = useTierFromUrl();
  const id = useId();
  /** Whatever tells them how it went has this id: the reason of a refusal, or "Request sent". */
  const outcomeId = `${id}-outcome`;
  const statusId = `${id}-status`;
  const formRef = useRef<HTMLFormElement>(null);
  const interestRef = useRef<HTMLSelectElement>(null);
  /** The membership whose link they followed last, and the line it was written into. */
  const arrived = useRef<{ tier: string; line: HTMLSelectElement } | null>(null);
  /** What had the focus when they sent it. */
  const askedFrom = useRef<Element | null>(null);

  const sending = state.status === "sending";
  const errorField = state.status === "error" ? state.field : undefined;

  /*
   * A result belongs to the visit that saw it: clear it when the page is left.
   * What is on its way goes on, and says so when they come back.
   */
  useLayoutEffect(() => {
    return () => setState((now) => (now.status === "sending" ? now : { status: "idle" }));
  }, []);

  /*
   * The membership they came to ask about is written into its line once. From
   * then on the line is theirs: what they choose stays, also when they have been
   * to another page, until they follow the link of another membership. After
   * "Request sent" there is a new form, with a new line in it.
   */
  useLayoutEffect(() => {
    const line = interestRef.current;
    const before = arrived.current?.line === line ? arrived.current?.tier : null;
    if (!line || !tier || tier === before) return;
    // What they chose before the page was awake, or the browser has put back, is theirs too.
    if (before || line.value === "") line.value = tier;
    arrived.current = { tier, line };
  }, [tier, state]);

  /*
   * Take the focus to the outcome, so it is announced, and the page to where
   * it can be read. A refusal does not take the focus from another line they
   * have gone on to in the meantime, but they see it: nothing else would tell
   * them that their request was not sent.
   */
  useEffect(() => {
    const outcome = document.getElementById(outcomeId);
    if (!outcome) return;
    const line = errorField ? formRef.current?.querySelector<HTMLElement>(`[name="${errorField}"]`) : null;
    const now = document.activeElement;
    if (now === askedFrom.current || !isWritten(now)) {
      (line ?? outcome).focus({ preventScroll: true });
    }
    // In a moment, and from a standstill. Whoever was on another page when the answer came finds it when they come
    // back, and the browser is about to take them to where they left this page, when it still looked different.
    const moment = window.setTimeout(() => {
      window.scrollTo({ top: window.scrollY, behavior: "instant" });
      outcome.scrollIntoView({ block: "nearest" });
    });
    return () => window.clearTimeout(moment);
  }, [state, errorField, outcomeId]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !enabled) return;

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    askedFrom.current = document.activeElement;
    setState({ status: "sending" });

    try {
      const response = await fetch("/api/consultation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        setState({ status: "sent", email: String(data.email ?? "") });
        return;
      }
      const body: { error?: unknown } | null = await response.json().catch(() => null);
      if (body?.error === "hidden_field") {
        // Clear what an extension put there, so a second attempt can go through.
        const hidden = form.elements.namedItem("hp_ref");
        if (hidden instanceof HTMLInputElement) hidden.value = "";
      }
      setState({ status: "error", ...messageFor(response.status, body?.error, data.message) });
    } catch {
      setState({
        status: "error",
        message: "The request was not sent. Check your connection and try again.",
      });
    }
  }

  if (state.status === "sent") {
    return (
      <div className={cn(styles.sheet, "px-6 py-10 sm:px-11 sm:py-14")}>
        <h2 id={outcomeId} tabIndex={-1} className="type-h2 scroll-mt-12 scroll-mb-40 outline-hidden">
          Request sent
        </h2>
        <p className="type-lede mt-5 text-fathom">
          We will reply to{" "}
          <span className="[overflow-wrap:anywhere] text-abyss">{state.email}</span> to arrange a private
          conversation. Nothing else happens until you hear from us, and you owe us nothing.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href="/hope" variant="quiet">
            Why hope is reasonable
          </ButtonLink>
          <TextLink href="/questions" className="inline-flex min-h-11 items-center font-medium">
            Read every question
          </TextLink>
        </div>
      </div>
    );
  }

  const describedBy = (field: Field) => (errorField === field ? outcomeId : undefined);
  /** What is wrong with one line stands right under it, and is said aloud. The page scrolls far enough to see both. */
  const wrong = (field: Field) =>
    state.status === "error" && state.field === field ? (
      <p id={outcomeId} role="alert" className={cn(PROBLEM, "mt-3 scroll-mt-30")}>
        {state.message}
      </p>
    ) : null;

  return (
    /*
     * method="post" is a backstop: if the form is ever submitted before the
     * page is interactive, the fields must not end up in the address bar.
     */
    <form
      ref={formRef}
      method="post"
      onSubmit={send}
      className={cn(styles.sheet, "px-6 pt-8 pb-9 sm:px-11 sm:pt-11 sm:pb-12")}
    >
      {!enabled ? (
        <p className="type-small mb-8 rounded-xl bg-amber-wash px-4 py-3 text-amber-ink" role="note">
          Online requests are not open yet. This form is here so you can see what we ask. It cannot
          be sent.
        </p>
      ) : null}

      {/* The lines hold still while it is on its way: what is written then would be in nobody’s request. */}
      <fieldset disabled={!enabled} className="min-w-0">
        <legend className="sr-only">Your consultation request</legend>
        <p className="type-h3 mb-3 text-[1.75rem]">Dear Cryspar,</p>

        <div className={styles.line}>
          <label htmlFor={`${id}-name`}>My name is</label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            readOnly={sending}
            aria-invalid={errorField === "name" || undefined}
            aria-describedby={describedBy("name")}
            className={styles.write}
          />
        </div>
        {wrong("name")}

        <div className={styles.line}>
          <label htmlFor={`${id}-email`}>My email address is</label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            readOnly={sending}
            aria-invalid={errorField === "email" || undefined}
            aria-describedby={describedBy("email")}
            className={styles.write}
          />
        </div>
        {wrong("email")}

        <div className={styles.line}>
          <label htmlFor={`${id}-phone`}>My phone number is{optional}</label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            readOnly={sending}
            placeholder=" "
            className={styles.write}
          />
        </div>

        <div className={styles.line}>
          <label htmlFor={`${id}-country`}>The country I live in is{optional}</label>
          <input
            id={`${id}-country`}
            name="country"
            type="text"
            autoComplete="country-name"
            maxLength={80}
            readOnly={sending}
            placeholder=" "
            className={styles.write}
          />
        </div>

        <div className={styles.line}>
          <label htmlFor={`${id}-interest`}>The membership I have in mind is</label>
          <select
            ref={interestRef}
            id={`${id}-interest`}
            name="interest"
            disabled={sending}
            className={cn(styles.write, styles.choose)}
          >
            {interests.map((interest) => (
              <option key={interest.value} value={interest.value}>
                {interest.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 print:break-inside-avoid">
          <label htmlFor={`${id}-message`} className="text-fathom">
            What I would like to ask, or you to know
            <span className="type-small"> (optional)</span>
          </label>
          <textarea
            id={`${id}-message`}
            name="message"
            rows={4}
            readOnly={sending}
            aria-invalid={errorField === "message" || undefined}
            aria-describedby={cn(describedBy("message"), `${id}-message-hint`)}
            className={styles.page}
          />
          {wrong("message")}
          <p id={`${id}-message-hint`} className="type-small mt-3 text-fathom">
            Please leave medical details for the conversation itself.
          </p>
        </div>

        {/* Left empty by people; filled by scripts. If an extension fills it, the server refuses and the form says so. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${id}-ref`}>Leave this field empty</label>
          <input id={`${id}-ref`} name="hp_ref" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="mt-8">
          <label className="flex items-start gap-3 text-abyss">
            <input
              type="checkbox"
              name="consent"
              required
              disabled={sending}
              aria-invalid={errorField === "consent" || undefined}
              aria-describedby={
                errorField === "consent" ? `${statusId} ${outcomeId}` : statusId
              }
              className="mt-0.5 size-6 flex-none accent-tide"
            />
            <span>
              Cryspar may use these details to reply to me. See{" "}
              <Link href="/disclosures#privacy" className="link">
                how we handle them
              </Link>
              .
            </span>
          </label>
          {wrong("consent")}
          {/*
           * One of the four places the site states the procedure’s status. It sits
           * under the consent, in the consent’s own size and colour, and it asks for
           * nothing: there is no second box to tick. Indented to the consent’s text.
           */}
          <p id={statusId} className="mt-2.5 pl-9 text-abyss">
            Cryopreservation is an experimental procedure carried out after legal death. Asking
            commits you to nothing.
          </p>
        </div>
      </fieldset>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Not sendable until the page is interactive; stays focusable while sending. */}
        <Button
          type="submit"
          disabled={!enabled || !live}
          aria-disabled={sending || undefined}
          className={cn(styles.send, sending && "cursor-progress opacity-70")}
        >
          {sending ? "Sending your request" : "Request a private consultation"}
        </Button>
        <p className="type-small text-fathom">No obligation. No payment details, ever, on this form.</p>
        <noscript>
          <p className="type-small text-fathom">
            Sending needs JavaScript, which is turned off in this browser.
          </p>
        </noscript>
      </div>

      {/* What went wrong with the whole. Always mounted, so it is announced when its text arrives. */}
      <p
        id={state.status === "error" && !state.field ? outcomeId : undefined}
        role="alert"
        tabIndex={-1}
        className={state.status === "error" && !state.field ? cn(PROBLEM, "mt-5 scroll-mt-4 outline-hidden") : "sr-only"}
      >
        {state.status === "error" && !state.field ? state.message : ""}
      </p>
    </form>
  );
}
