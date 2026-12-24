"use client";

import Link from "next/link";
import { useId } from "react";
import { type Problem, ProblemMessage } from "@/components/portal/actions";
import { ActionButton, ConfirmButton, type Notice, SegmentedChoice, StatusMessage } from "@/components/portal/controls";
import { Button } from "@/components/ui";
import { type Consultation, CONSULTATION_STATES, LIMITS } from "@/lib/account/model";
import { mailto } from "@/lib/input";
import { OpenHead } from "./Desk";
import { TextBox } from "./TextField";
import { When } from "./When";
import { dial, membershipLabel } from "./words";

/** What the team decides about a request: where it stands, and their own note. */
export type Decided = Pick<Consultation, "state" | "note">;

/** The ways to answer someone. Whoever has an account is sure to be reached in the portal. */
function Ways({ request: { memberId, email, phone } }: { request: Consultation }) {
  const number = dial(phone);
  const way = "link max-lg:inline-flex max-lg:min-h-11 max-lg:items-center";
  return (
    <ul aria-label="Ways to answer" className="mt-5 grid gap-1.5 leading-normal text-abyss wrap-anywhere">
      {memberId ? (
        <li>
          <Link href={`/admin/members/${memberId}#conversation`} className={way}>
            Write to them in the portal
          </Link>
        </li>
      ) : null}
      <li>
        <a href={mailto(email)} className={way}>
          {email}
        </a>
        <span className="type-label block font-normal text-fathom">As they gave it; not checked</span>
      </li>
      {phone ? (
        <li className="tabular">
          {number ? (
            <a href={number} className={way}>
              {phone}
            </a>
          ) : (
            phone
          )}
        </li>
      ) : null}
    </ul>
  );
}

/** One request in full: what they wrote, how to answer them, and where it stands. */
export function Request({
  request,
  decided,
  changed,
  onChange,
  hasNext,
  onSubmit,
  onRemove,
  busy,
  saving,
  notice,
  problem,
  removing,
  removeProblem,
}: {
  request: Consultation;
  decided: Decided;
  /** Something of it is not saved yet. */
  changed: boolean;
  onChange: (change: Partial<Decided>) => void;
  /** There is another request to go on to. */
  hasNext: boolean;
  onSubmit: (andGoOn: boolean) => void;
  onRemove: () => void;
  /** A change is on its way, to this request or to another one. */
  busy: boolean;
  saving: boolean;
  /** That it was saved. */
  notice: Notice;
  problem: Problem | null;
  removing: boolean;
  removeProblem: Problem | null;
}) {
  const id = useId();
  const { name, country, interest, message, memberId, createdAt } = request;
  const membership = membershipLabel(interest);
  const goOn = changed ? "Save and open the next" : "Open the next";
  // What is on its way stays as it is until the answer is there.
  const held = saving || removing;

  return (
    <>
      <OpenHead name={name} memberId={memberId}>
        Asked <When at={createdAt} inSentence="on" />
        {interest === "undecided" ? (
          ", undecided about the membership"
        ) : membership ? (
          <>
            , about <span className="text-abyss">{membership}</span>
          </>
        ) : null}
        .{" "}
        {country ? (
          <>
            Lives in <span className="text-abyss">{country}</span>.{" "}
          </>
        ) : null}
        {memberId ? null : "Sent without signing in."}
      </OpenHead>

      {message ? (
        <p className="mt-5 max-w-[34rem] font-serif text-[1.25rem] leading-[1.6] text-pretty whitespace-pre-wrap text-abyss wrap-anywhere">
          {message}
        </p>
      ) : (
        <p className="type-body mt-5 text-fathom">They left the message empty.</p>
      )}
      <Ways request={request} />

      <form
        method="dialog"
        aria-label="Where it stands"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(false);
        }}
        className="mt-6 grid gap-5 border-t border-abyss/15 pt-5"
      >
        <SegmentedChoice
          legend="Where it stands"
          showLegend
          options={CONSULTATION_STATES.map((state) => ({ value: state.id, label: state.label }))}
          value={decided.state}
          held={held}
          onChange={(state) => onChange({ state })}
        />
        <TextBox
          id={`${id}-note`}
          label={
            <>
              The team’s note <span className="font-normal text-fathom">(only the team sees it)</span>
            </>
          }
          rows={3}
          value={decided.note}
          maxLength={LIMITS.note}
          readOnly={held}
          onChange={(note) => onChange({ note })}
        />
        <div>
          <div className="flex flex-wrap items-center gap-3">
            {hasNext ? (
              <ActionButton
                variant={changed ? "primary" : "quiet"}
                busy={busy}
                busyLabel={saving ? "Saving" : goOn}
                className="min-w-48"
                onClick={() => onSubmit(true)}
              >
                {goOn}
              </ActionButton>
            ) : null}
            <Button
              type="submit"
              variant={changed && !hasNext ? "primary" : "quiet"}
              aria-disabled={busy || !changed || undefined}
              className="aria-disabled:cursor-default aria-disabled:opacity-55"
            >
              {saving && !hasNext ? "Saving" : "Save"}
            </Button>
            <StatusMessage notice={notice} />
          </div>
          {hasNext ? (
            <p className="type-small mt-2.5 text-fathom pointer-coarse:hidden">
              Ctrl or ⌘ with Enter {changed ? "saves and opens" : "opens"} the next.
            </p>
          ) : null}
          <ProblemMessage problem={problem} className="mt-3" />
        </div>
      </form>

      <div className="mt-8 border-t border-abyss/15 pt-5">
        <ConfirmButton
          label="Delete this request"
          question="Delete this request? It cannot be brought back."
          confirmLabel="Delete it"
          keepLabel="Keep it"
          busy={removing}
          busyLabel="Deleting it"
          onConfirm={onRemove}
        />
        <ProblemMessage problem={removeProblem} className="mt-3" />
      </div>
    </>
  );
}
