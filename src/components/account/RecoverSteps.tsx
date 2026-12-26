"use client";

import { type FormEvent, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useAction } from "@/components/portal/actions";
import { useWhen } from "@/components/portal/account/words";
import { ConfirmButton, Field, inputStyles, moveFocus, useOnHide } from "@/components/portal/controls";
import { cn } from "@/lib/cn";
import { loadAfresh } from "@/lib/account/load";
import type { PasskeyInfo } from "@/lib/account/model";
import { recoverWithNewPasskey, removePasskey, withConfirmation } from "@/lib/account/passkey";
import { useEarly } from "@/lib/early";
import { confirmRecoverySaved, createRecoveryCode, redeemRecoveryCode } from "@/server/actions/auth";
import { NoPasskeysHere } from "./AboutPasskeys";
import { useArrive } from "./Entrance";
import { FormProblem, Lede, MainButton, Title, Way, WayLink, Ways } from "./parts";
import { RecoveryCode } from "./RecoveryCode";
import { usePasskeysWork } from "./support";

/** Groups what is typed the way the code is printed. The server reads it however it is written. */
function grouped(typed: string): string {
  const plain = typed.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 20);
  return plain.match(/.{1,4}/g)?.join("-") ?? "";
}

type Step = "enter" | "passkey" | "save" | "older" | "renew" | "in-place";

/**
 * Getting back in: the code, a new passkey, a new code, and then what to do
 * with the passkeys from before, if there are any. Which step it is follows
 * from the session, so reloading the page loses nothing; `ahead` only holds
 * what this visit has already done.
 */
export function RecoverSteps({
  session,
  saved,
  name,
  home,
}: {
  session: "full" | "recovery" | null;
  /** Whether a signed-in person has a recovery code they said they saved. */
  saved: boolean;
  name: string;
  home: string;
}) {
  const [ahead, setAhead] = useState<"passkey" | "older" | null>(null);
  const [code, setCode] = useState<string | null>(null);
  /** Whether the code replaces one that has just been used. */
  const [spent, setSpent] = useState(false);
  const [older, setOlder] = useState<PasskeyInfo[]>([]);
  const [expired, setExpired] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const step: Step =
    ahead === "older"
      ? "older"
      : code
        ? "save"
        : session === "full"
          ? saved
            ? "in-place"
            : "renew"
          : ahead ?? (session === "recovery" && !expired ? "passkey" : "enter");

  /** Shows the next step and takes the reader to its heading. */
  function show(change: () => void) {
    flushSync(change);
    window.scrollTo({ top: 0, behavior: "instant" });
    top.current?.focus({ preventScroll: true });
  }

  return (
    <div ref={top} tabIndex={-1} className="outline-none">
      {step === "enter" ? (
        <EnterCode expired={expired} onAccepted={() => show(() => setAhead("passkey"))} />
      ) : step === "passkey" ? (
        <NewPasskey
          onDone={(next, before) =>
            show(() => {
              setCode(next);
              setSpent(true);
              setOlder(before);
            })
          }
          onExpired={() =>
            // The session has run out on the server too, so start again from there.
            show(() => {
              setExpired(true);
              setAhead(null);
            })
          }
        />
      ) : step === "save" && code ? (
        <SaveCode
          code={code}
          spent={spent}
          name={name}
          onSaved={() => (older.length > 0 ? show(() => setAhead("older")) : loadAfresh(home))}
        />
      ) : step === "older" ? (
        <OlderPasskeys passkeys={older} home={home} />
      ) : step === "renew" ? (
        <Renew home={home} onCode={(next) => show(() => setCode(next))} />
      ) : (
        <InPlace home={home} />
      )}
    </div>
  );
}

function EnterCode({ expired, onAccepted }: { expired: boolean; onAccepted: () => void }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  useOnHide(() => setError(""));
  useEarly(form);

  /** Says what is wrong with the code and goes back to it. */
  function object(problem: string) {
    flushSync(() => {
      setChecking(false);
      setError(problem);
    });
    input.current?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (checking) return;
    if (!typed.trim()) {
      object("Enter the code from your page or file.");
      return;
    }
    setError("");
    setChecking(true);
    const result = await withConfirmation(() => redeemRecoveryCode(typed));
    if (result.ok) onAccepted();
    else object(result.error);
  }

  return (
    <>
      <Title>Find your way back in.</Title>
      <Lede>
        {expired
          ? "That took longer than twenty minutes, so enter your recovery code once more."
          : "Enter the recovery code you saved. Then this device makes you a new passkey."}
      </Lede>
      <form ref={form} method="dialog" onSubmit={submit} className="mt-8" noValidate>
        <Field label="Your recovery code" htmlFor={id} error={error} errorId={`${id}-error`}>
          <input
            ref={input}
            id={id}
            name="code"
            value={typed}
            placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            maxLength={80}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : `${id}-hint`}
            className={cn(
              inputStyles,
              "tabular h-14 text-[1.0625rem] font-medium tracking-[0.04em] uppercase placeholder:font-normal placeholder:text-abyss/40 sm:text-[1.1875rem]",
            )}
            onChange={({ target }) => {
              setError("");
              const atEnd = target.selectionStart === target.value.length;
              setTyped(atEnd ? grouped(target.value) : target.value);
            }}
          />
        </Field>
        <p id={`${id}-hint`} className="type-small mt-2 text-fathom">
          Twenty letters and numbers. Capitals, spaces and dashes do not matter.
        </p>
        <MainButton type="submit" className="mt-7" working={checking && "Checking your code"}>
          Continue
        </MainButton>
      </form>
      <Ways>
        <StillHaveIt />
        <Way question="No passkey and no code?">
          <WayLink href="/consultation">Talk with Cryspar</WayLink>
        </Way>
      </Ways>
    </>
  );
}

function StillHaveIt() {
  return (
    <Way question="Still have your passkey?">
      <WayLink href="/sign-in">Sign in</WayLink>
    </Way>
  );
}

function NewPasskey({
  onDone,
  onExpired,
}: {
  onDone: (code: string, older: PasskeyInfo[]) => void;
  onExpired: () => void;
}) {
  const works = usePasskeysWork();
  const arrive = useArrive();
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState("");
  useOnHide(() => setProblem(""));

  async function add() {
    setProblem("");
    setAsking(true);
    const result = await recoverWithNewPasskey();
    if (result.ok) {
      arrive();
      onDone(result.data.code, result.data.older);
    } else {
      setAsking(false);
      if (result.code === "signed-out") onExpired();
      else setProblem(result.error);
    }
  }

  return (
    <>
      <Title>Your code is right.</Title>
      <Lede>
        Now make a new passkey on this device. Every other device is signed out when you do.
      </Lede>
      {works ? (
        <MainButton className="mt-9" working={asking && "Waiting for your device"} onClick={add}>
          Make a new passkey
        </MainButton>
      ) : (
        <NoPasskeysHere />
      )}
      <FormProblem>{problem}</FormProblem>
      {/* A device that turns out to hold one after all makes no second one. */}
      <Ways>
        <StillHaveIt />
      </Ways>
    </>
  );
}

function SaveCode({
  code,
  spent,
  name,
  onSaved,
}: {
  code: string;
  spent: boolean;
  name: string;
  onSaved: () => void;
}) {
  const { run, pending, problem } = useAction(confirmRecoverySaved, onSaved);
  return (
    <>
      <Title>{spent ? "You are back in." : "Your way back in."}</Title>
      <Lede>
        {spent
          ? "The code you used is spent, so here is a new one."
          : "This recovery code replaces any you had before."}{" "}
        It is shown only now. Keep it where you will find it in ten years.
      </Lede>
      <RecoveryCode code={code} name={name} className="mt-8" />
      <MainButton className="mt-9" working={pending && "One moment"} onClick={() => run(code)}>
        I have saved it
      </MainButton>
      <FormProblem>{problem?.error}</FormProblem>
    </>
  );
}

/** The passkeys from before still open the account. Only the person knows which are truly gone. */
function OlderPasskeys({ passkeys, home }: { passkeys: PasskeyInfo[]; home: string }) {
  const [left, setLeft] = useState(passkeys);
  const top = useRef<HTMLDivElement>(null);

  function removed(id: string) {
    flushSync(() => setLeft((all) => all.filter((passkey) => passkey.id !== id)));
    // The row with the button is gone, so focus moves to what stays.
    moveFocus(top.current);
  }

  return (
    <>
      <div ref={top} tabIndex={-1} className="outline-none">
        <Title>
          {left.length === 0
            ? "The door is yours alone."
            : left.length === 1
              ? "An older passkey still works."
              : "Your older passkeys still work."}
        </Title>
        <Lede>
          {left.length === 0
            ? "Two things open your account now: the passkey you have just made and, if you ever lose it, your new recovery code."
            : left.length === 1
              ? "If it is on a device you have lost or passed on, remove it. If the device is still yours, keep it."
              : "Remove any that are on a device you have lost or passed on. Keep those on devices that are still yours."}
        </Lede>
      </div>
      {left.length > 0 ? (
        <ul className="mt-8 border-b border-abyss/12" aria-label="Your older passkeys">
          {left.map((passkey) => (
            <OlderPasskey key={passkey.id} passkey={passkey} onRemoved={() => removed(passkey.id)} />
          ))}
        </ul>
      ) : null}
      <MainButton className="mt-9" onClick={() => loadAfresh(home)}>
        Open your portal
      </MainButton>
    </>
  );
}

/** One of them. Whoever removes several does not have to wait for the first. */
function OlderPasskey({ passkey, onRemoved }: { passkey: PasskeyInfo; onRemoved: () => void }) {
  const when = useWhen();
  const { run, pending, problem } = useAction(removePasskey, onRemoved);
  return (
    <li className="border-t border-abyss/12 py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-52">
          <p className="type-h4 text-abyss wrap-anywhere">{passkey.label}</p>
          <p className="type-small text-fathom">Last used {when(passkey.lastUsedAt)}</p>
        </div>
        <ConfirmButton
          label="Remove"
          context={passkey.label}
          question="Remove this passkey? It stops opening your account."
          confirmLabel="Remove it"
          keepLabel="Keep it"
          busy={pending}
          busyLabel="Removing"
          onConfirm={() => run(passkey.id)}
        />
      </div>
      <FormProblem>{problem?.error}</FormProblem>
    </li>
  );
}

function Renew({ home, onCode }: { home: string; onCode: (code: string) => void }) {
  const { run, pending, problem } = useAction(createRecoveryCode, ({ code }) => onCode(code));
  return (
    <>
      <Title>One thing is still open.</Title>
      <Lede>
        You are signed in, but your account has no recovery code you have saved. It is the only way
        back in if every passkey is lost.
      </Lede>
      <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
        <MainButton working={pending && "Making your code"} onClick={() => run()}>
          Show my recovery code
        </MainButton>
        <button
          type="button"
          className="link inline-flex min-h-11 items-center text-abyss"
          onClick={() => loadAfresh(home)}
        >
          Do this later
        </button>
      </div>
      <FormProblem>{problem?.error}</FormProblem>
    </>
  );
}

function InPlace({ home }: { home: string }) {
  return (
    <>
      <Title>You are already signed in.</Title>
      <Lede>
        There is nothing to recover. Your recovery code and your passkeys are looked after in your
        account.
      </Lede>
      <MainButton className="mt-9" onClick={() => loadAfresh(home)}>
        Open your portal
      </MainButton>
    </>
  );
}
