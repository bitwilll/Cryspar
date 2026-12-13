"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, ButtonLink, TextLink } from "@/components/ui";
import { cn } from "@/lib/cn";

const interests = [
  { value: "", label: "Not sure yet" },
  { value: "horizon", label: "Horizon" },
  { value: "meridian", label: "Meridian" },
  { value: "continuum", label: "Continuum" },
];

type Field = "name" | "email" | "consent";

type FormState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string; field?: Field };

const subscribeNever = () => () => {};

/** False in the server-rendered page, true once the page can respond to input. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/** The membership a visitor arrived asking about, read from ?tier= once the page is live. */
function useTierFromUrl(): string {
  return useSyncExternalStore(
    subscribeNever,
    () => {
      const tier = new URLSearchParams(window.location.search).get("tier") ?? "";
      return interests.some((interest) => interest.value === tier) ? tier : "";
    },
    () => "",
  );
}

function messageFor(status: number, code: unknown): { message: string; field?: Field } {
  if (code === "name") return { message: "Enter your name so we know who to reply to.", field: "name" };
  if (code === "email") {
    return { message: "Enter an email address we can reply to.", field: "email" };
  }
  if (code === "consent") {
    return { message: "Tick the box so we are allowed to reply to you.", field: "consent" };
  }
  if (code === "hidden_field") {
    return {
      message:
        "The request was not sent. Something filled in a hidden field on this form, often a form-filling extension. We have cleared it, so send the request again.",
    };
  }
  if (status === 503) {
    return { message: "Online requests are not switched on yet, so nothing was sent." };
  }
  return { message: "The request was not sent and nothing was saved. Try again in a moment." };
}

/* The resting edge is abyss at 55%: about 3.3:1 on the panel, enough to see where a field is. */
const fieldStyles =
  "mt-2 block w-full rounded-xl border border-abyss/55 bg-white/85 px-4 py-3 text-[1rem] text-abyss placeholder:text-fathom/70 transition-colors hover:border-abyss/80 focus:border-tide focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-tide/30 disabled:cursor-not-allowed disabled:border-abyss/30 disabled:bg-white/50";

export function ConsultationForm({ enabled }: { enabled: boolean }) {
  const [state, setState] = useState<FormState>({ status: "idle" });
  const hydrated = useHydrated();
  const tier = useTierFromUrl();
  const id = useId();
  const errorId = `${id}-error`;
  const statusId = `${id}-status`;
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);

  const sending = state.status === "sending";
  const errorField = state.status === "error" ? state.field : undefined;

  /* A result belongs to the visit that produced it: clear it when the page is left. */
  useLayoutEffect(() => {
    return () => setState({ status: "idle" });
  }, []);

  /* Take focus to the outcome, so it is seen and announced. */
  useEffect(() => {
    if (state.status === "sent") {
      sentRef.current?.focus();
    } else if (state.status === "error") {
      const target = state.field
        ? formRef.current?.querySelector<HTMLElement>(`[name="${state.field}"]`)
        : alertRef.current;
      target?.focus();
    }
  }, [state]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !enabled) return;

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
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
      setState({ status: "error", ...messageFor(response.status, body?.error) });
    } catch {
      setState({
        status: "error",
        message: "The request was not sent. Check your connection and try again.",
      });
    }
  }

  if (state.status === "sent") {
    return (
      <div className="glass rounded-[1.25rem] p-8 sm:p-10">
        <h2 ref={sentRef} tabIndex={-1} className="type-h3 outline-hidden">
          Request sent
        </h2>
        <p className="type-body mt-4 text-fathom">
          We will reply to <span className="text-abyss">{state.email}</span> to arrange a private
          conversation. Nothing else happens until you hear from us, and you owe us nothing.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href="/hope" variant="quiet">
            Read why hope is reasonable
          </ButtonLink>
          <TextLink href="/questions" className="type-small inline-flex min-h-11 items-center text-abyss">
            Read every question
          </TextLink>
        </div>
      </div>
    );
  }

  const describedBy = (field: Field) => (errorField === field ? errorId : undefined);

  return (
    /*
     * method="post" is a backstop: if the form is ever submitted before the
     * page is interactive, the fields must not end up in the address bar.
     */
    <form
      ref={formRef}
      method="post"
      onSubmit={send}
      className="glass rounded-[1.25rem] p-7 sm:p-10"
    >
      {!enabled ? (
        <p className="type-small mb-8 rounded-xl bg-amber-wash px-4 py-3 text-amber-ink" role="note">
          Online requests are not switched on yet. This form is shown so you can see what we ask;
          it cannot be sent.
        </p>
      ) : null}

      <fieldset disabled={!enabled} className="grid gap-6 sm:grid-cols-2">
        <legend className="sr-only">Your consultation request</legend>

        <div className="sm:col-span-2">
          <label htmlFor={`${id}-name`} className="type-label text-abyss">
            Full name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            aria-invalid={errorField === "name" || undefined}
            aria-describedby={describedBy("name")}
            className={fieldStyles}
          />
        </div>

        <div>
          <label htmlFor={`${id}-email`} className="type-label text-abyss">
            Email
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            aria-invalid={errorField === "email" || undefined}
            aria-describedby={describedBy("email")}
            className={fieldStyles}
          />
        </div>

        <div>
          <label htmlFor={`${id}-phone`} className="type-label text-abyss">
            Phone <span className="font-normal text-fathom">(optional)</span>
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            className={fieldStyles}
          />
        </div>

        <div>
          <label htmlFor={`${id}-country`} className="type-label text-abyss">
            Country of residence <span className="font-normal text-fathom">(optional)</span>
          </label>
          <input
            id={`${id}-country`}
            name="country"
            type="text"
            autoComplete="country-name"
            maxLength={80}
            className={fieldStyles}
          />
        </div>

        <div>
          <label htmlFor={`${id}-interest`} className="type-label text-abyss">
            Membership you are asking about
          </label>
          <select
            key={tier}
            id={`${id}-interest`}
            name="interest"
            defaultValue={tier}
            className={cn(fieldStyles, "appearance-none pr-10")}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%230b3954' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E\")",
              backgroundSize: "0.7rem",
              backgroundPosition: "right 1rem center",
              backgroundRepeat: "no-repeat",
            }}
          >
            {interests.map((interest) => (
              <option key={interest.value} value={interest.value}>
                {interest.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${id}-message`} className="type-label text-abyss">
            Anything you would like us to know{" "}
            <span className="font-normal text-fathom">(optional)</span>
          </label>
          <textarea
            id={`${id}-message`}
            name="message"
            rows={5}
            maxLength={4000}
            aria-describedby={`${id}-message-hint`}
            className={cn(fieldStyles, "resize-y")}
          />
          <p id={`${id}-message-hint`} className="type-small mt-2 text-fathom">
            Please leave medical details for the conversation itself.
          </p>
        </div>

        {/* Left empty by people; filled by scripts. If an extension fills it, the server refuses and the form says so. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${id}-ref`}>Leave this field empty</label>
          <input id={`${id}-ref`} name="hp_ref" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="sm:col-span-2">
          <label className="type-small flex items-start gap-3 text-abyss">
            <input
              type="checkbox"
              name="consent"
              required
              aria-invalid={errorField === "consent" || undefined}
              aria-describedby={
                errorField === "consent" ? `${statusId} ${errorId}` : statusId
              }
              className="mt-1 size-5 flex-none accent-tide"
            />
            <span>
              Cryspar may use these details to reply to me. See{" "}
              <Link href="/disclosures#privacy" className="link">
                how we handle them
              </Link>
              .
            </span>
          </label>
          {/*
           * One of the four places the site states the procedure’s status. It sits
           * under the consent, in the consent’s own size and colour, and it asks for
           * nothing: there is no second box to tick. Indented to the consent’s text.
           */}
          <p id={statusId} className="type-small mt-3 pl-8 text-abyss">
            Cryopreservation is an experimental procedure carried out after legal death. Asking
            commits you to nothing.
          </p>
        </div>
      </fieldset>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Not sendable until the page is interactive; stays focusable while sending. */}
        <Button
          type="submit"
          disabled={!enabled || !hydrated}
          aria-disabled={sending || undefined}
          className={cn(sending && "cursor-progress opacity-70")}
        >
          {sending ? "Sending your request" : "Request a private consultation"}
        </Button>
        <p className="type-small text-fathom">No obligation. No payment details, ever, on this form.</p>
      </div>

      {/* Always mounted, so the message is announced when its text arrives. */}
      <p
        id={errorId}
        ref={alertRef}
        role="alert"
        tabIndex={-1}
        className={cn(
          "type-small mt-5 rounded-xl px-4 py-3 outline-hidden",
          state.status === "error" ? "bg-rose-wash text-rose-ink" : "sr-only",
        )}
      >
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}
