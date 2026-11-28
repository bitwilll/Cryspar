"use client";

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type Ref,
} from "react";
import { flushSync } from "react-dom";
import { PortalMark } from "@/components/art/portal/PortalMarks";
import { Reveal } from "@/components/art/Reveal";
import { Button, Check } from "@/components/ui";
import { cn } from "@/lib/cn";
import { bitwill, type Heir } from "@/lib/portal/sample";
import {
  newId,
  RESERVE_STEP,
  setReserveShare,
  updateHeirs,
  useCheckIn,
  useHeirs,
  useReserveShare,
} from "@/lib/portal/stores";
import {
  ConfirmButton,
  Field,
  inputStyles,
  StatusMessage,
  useNotice,
} from "./controls";
import { CheckInDays } from "./overview";
import { Day, figure, SignedHeading, Unit } from "./primitives";

const panel = "glass rounded-[1.25rem] p-5 sm:p-8 lg:p-10";

/* ───────────── Revival reserve ───────────── */

export function RevivalReserve() {
  const share = useReserveShare();
  const heirsShare = 100 - share;
  const sliderId = useId();
  const noteId = useId();
  // The bar only animates once the visitor moves the slider, not when saved data arrives.
  const [moved, setMoved] = useState(false);
  const barMotion = moved
    ? "transition-[flex-grow] duration-300 ease-calm motion-reduce:transition-none"
    : undefined;

  return (
    <section aria-labelledby="reserve-heading" className={panel}>
      <SignedHeading sign={<PortalMark name="reserve" play />}>
        <h2 id="reserve-heading" className="type-h3">
          Revival reserve
        </h2>
        <p className="type-body mt-2 max-w-[38rem] text-fathom">
          Part of your estate can go to your heirs now, and part can be held in
          trust in case you are revived. You choose the balance.
        </p>
      </SignedHeading>

      <dl className="mt-9 grid grid-cols-2 gap-6">
        <div>
          <dt className="type-small text-fathom">To your heirs now</dt>
          <dd className={cn(figure.large, "mt-2 text-abyss")}>
            {heirsShare}
            <Unit>%</Unit>
          </dd>
        </div>
        <div className="text-right">
          <dt className="type-small text-fathom">Held for you</dt>
          <dd className={cn(figure.large, "mt-2 text-abyss")}>
            {share}
            <Unit>%</Unit>
          </dd>
        </div>
      </dl>

      {/* The two parts, side by side. The figures above carry the meaning. */}
      <div aria-hidden="true" className="mt-6 flex h-3 gap-1">
        {heirsShare > 0 ? (
          <div
            className={cn("rounded-full bg-abyss/20", barMotion)}
            style={{ flexGrow: heirsShare, flexBasis: 0, minWidth: 6 }}
          />
        ) : null}
        {share > 0 ? (
          <div
            className={cn("rounded-full bg-tide", barMotion)}
            style={{ flexGrow: share, flexBasis: 0, minWidth: 6 }}
          />
        ) : null}
      </div>

      <div className="mt-9">
        <label htmlFor={sliderId} className="type-body block text-abyss">
          Share of your estate held in reserve for you
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={RESERVE_STEP}
          value={share}
          onChange={(event) => {
            setMoved(true);
            setReserveShare(Number(event.target.value));
          }}
          aria-valuetext={`${share}% held for you, ${heirsShare}% to your heirs now`}
          aria-describedby={noteId}
          className="range mt-3 h-11!"
          style={{ "--fill": `${share}%` } as CSSProperties}
        />
        <div
          aria-hidden="true"
          className="type-label mt-1 flex justify-between text-fathom"
        >
          <span>0%</span>
          <span>100%</span>
        </div>
      </div>

      <p id={noteId} className="type-small mt-6 max-w-[38rem] text-fathom">
        A planning figure for your conversation with counsel. Moving the slider
        moves nothing else.
      </p>
    </section>
  );
}

/* ───────────── Heirs ───────────── */

type Draft = { name: string; relationship: string; share: string };
type DraftErrors = Partial<Record<keyof Draft, string>>;

const EMPTY_DRAFT: Draft = { name: "", relationship: "", share: "" };

function checkDraft(draft: Draft): {
  errors: DraftErrors;
  heir?: Omit<Heir, "id">;
} {
  const errors: DraftErrors = {};
  const name = draft.name.trim();
  const relationship = draft.relationship.trim();
  const shareText = draft.share.trim();
  const share = Number(shareText);
  if (!name) errors.name = "Enter a name.";
  if (!shareText || !Number.isInteger(share) || share < 0 || share > 100) {
    errors.share = "Enter a whole number from 0 to 100.";
  }
  if (Object.keys(errors).length > 0) return { errors };
  return { errors, heir: { name, relationship, share } };
}

function HeirFields({
  idPrefix,
  draft,
  errors,
  onChange,
  nameRef,
}: {
  idPrefix: string;
  draft: Draft;
  errors: DraftErrors;
  onChange: (draft: Draft) => void;
  nameRef?: Ref<HTMLInputElement>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_7rem]">
      <Field
        label="Name"
        htmlFor={`${idPrefix}-name`}
        error={errors.name}
        errorId={`${idPrefix}-name-error`}
      >
        <input
          ref={nameRef}
          id={`${idPrefix}-name`}
          autoComplete="off"
          value={draft.name}
          onChange={(event) => onChange({ ...draft, name: event.target.value })}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${idPrefix}-name-error` : undefined}
          className={inputStyles}
        />
      </Field>
      <Field label="Relationship" htmlFor={`${idPrefix}-relationship`}>
        <input
          id={`${idPrefix}-relationship`}
          autoComplete="off"
          value={draft.relationship}
          onChange={(event) =>
            onChange({ ...draft, relationship: event.target.value })
          }
          className={inputStyles}
        />
      </Field>
      <Field
        label="Share %"
        htmlFor={`${idPrefix}-share`}
        error={errors.share}
        errorId={`${idPrefix}-share-error`}
      >
        <input
          id={`${idPrefix}-share`}
          inputMode="numeric"
          autoComplete="off"
          value={draft.share}
          onChange={(event) =>
            onChange({ ...draft, share: event.target.value })
          }
          aria-invalid={errors.share ? true : undefined}
          aria-describedby={
            errors.share ? `${idPrefix}-share-error` : undefined
          }
          className={cn(inputStyles, "tabular")}
        />
      </Field>
    </div>
  );
}

function sharesSummary(total: number): string {
  if (total === 100)
    return "Shares total 100%. Everything that goes to your heirs now is assigned.";
  if (total < 100)
    return `Shares total ${total}%, so ${100 - total}% is not yet assigned to anyone.`;
  return `Shares total ${total}%, which is ${total - 100}% more than there is to give.`;
}

export function Heirs() {
  const heirs = useHeirs();
  const [editing, setEditing] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editErrors, setEditErrors] = useState<DraftErrors>({});
  const [addDraft, setAddDraft] = useState<Draft>(EMPTY_DRAFT);
  const [addErrors, setAddErrors] = useState<DraftErrors>({});
  const { notice, announce } = useNotice();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const editNameRef = useRef<HTMLInputElement>(null);
  const addNameRef = useRef<HTMLInputElement>(null);
  const formId = useId();

  const total = heirs.reduce((sum, heir) => sum + heir.share, 0);

  function startEditing(heir: Heir) {
    flushSync(() => {
      setEditing(heir.id);
      setEditDraft({
        name: heir.name,
        relationship: heir.relationship,
        share: String(heir.share),
      });
      setEditErrors({});
    });
    editNameRef.current?.focus();
  }

  function stopEditing(id: string) {
    flushSync(() => setEditing(null));
    document.getElementById(`edit-${id}`)?.focus();
  }

  function saveEdit(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const { errors, heir } = checkDraft(editDraft);
    flushSync(() => setEditErrors(errors));
    if (!heir) {
      event.currentTarget
        .querySelector<HTMLInputElement>('[aria-invalid="true"]')
        ?.focus();
      return;
    }
    const previous = heirs.find((other) => other.id === id)?.share ?? 0;
    updateHeirs((list) =>
      list.map((other) => (other.id === id ? { ...other, ...heir } : other)),
    );
    announce(`Heir saved. ${sharesSummary(total - previous + heir.share)}`);
    stopEditing(id);
  }

  function remove(heir: Heir) {
    flushSync(() =>
      updateHeirs((list) => list.filter((other) => other.id !== heir.id)),
    );
    const rest = heirs.length - 1;
    announce(
      rest > 0
        ? `${heir.name} removed. ${sharesSummary(total - heir.share)}`
        : `${heir.name} removed`,
    );
    headingRef.current?.focus();
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { errors, heir } = checkDraft(addDraft);
    flushSync(() => setAddErrors(errors));
    if (!heir) {
      addNameRef.current?.form
        ?.querySelector<HTMLInputElement>('[aria-invalid="true"]')
        ?.focus();
      return;
    }
    updateHeirs((list) => [...list, { id: newId("heir"), ...heir }]);
    setAddDraft(EMPTY_DRAFT);
    announce(`Heir added. ${sharesSummary(total + heir.share)}`);
    addNameRef.current?.focus();
  }

  return (
    <section aria-labelledby="heirs-heading" className={panel}>
      <SignedHeading
        sign={
          <Reveal as="span" className="block">
            <PortalMark name="heirs" />
          </Reveal>
        }
      >
        <h2
          id="heirs-heading"
          ref={headingRef}
          tabIndex={-1}
          className="type-h3 outline-none"
        >
          Heirs
        </h2>
        <p className="type-body mt-2 max-w-[38rem] text-fathom">
          Who receives the part of your estate that goes to heirs now. Shares are
          of that part.
        </p>
      </SignedHeading>

      {heirs.length === 0 ? (
        <p className="type-body mt-8 text-abyss">
          No heirs are listed yet. Add the first below.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-abyss/10 border-y border-abyss/10">
          {heirs.map((heir) =>
            editing === heir.id ? (
              <li key={heir.id} className="py-5">
                <form
                  aria-label={`Edit ${heir.name}`}
                  noValidate
                  onSubmit={(event) => saveEdit(event, heir.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") stopEditing(heir.id);
                  }}
                >
                  <HeirFields
                    idPrefix={`${formId}-edit`}
                    draft={editDraft}
                    errors={editErrors}
                    onChange={setEditDraft}
                    nameRef={editNameRef}
                  />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="submit" size="sm" className="min-h-11">
                      Save heir
                    </Button>
                    <Button
                      variant="quiet"
                      size="sm"
                      className="min-h-11"
                      onClick={() => stopEditing(heir.id)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </li>
            ) : (
              <li
                key={heir.id}
                className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4"
              >
                <div className="min-w-0 flex-1 basis-40">
                  <p className="type-body break-words text-abyss">
                    {heir.name}
                  </p>
                  <p className="type-small break-words text-fathom">
                    {heir.relationship || "Relationship not given"}
                  </p>
                </div>
                <p className={cn(figure.small, "text-abyss")}>
                  {heir.share}
                  <Unit>%</Unit>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    id={`edit-${heir.id}`}
                    variant="quiet"
                    size="sm"
                    className="min-h-11"
                    onClick={() => startEditing(heir)}
                  >
                    Edit<span className="sr-only"> {heir.name}</span>
                  </Button>
                  <ConfirmButton
                    label="Remove"
                    context={heir.name}
                    question={`Remove ${heir.name}?`}
                    keepLabel="Keep"
                    confirmLabel="Remove"
                    onConfirm={() => remove(heir)}
                  />
                </div>
              </li>
            ),
          )}
        </ul>
      )}

      {/* Not a live region: saved heirs replace the sample on load, and changes are
          announced with the confirmation instead. */}
      <p className="type-body mt-5 text-abyss">
        {heirs.length === 0 ? null : sharesSummary(total)}
      </p>

      <form
        noValidate
        onSubmit={add}
        aria-labelledby={`${formId}-add-heading`}
        className="mt-8 border-t border-abyss/10 pt-7"
      >
        <h3 id={`${formId}-add-heading`} className="type-h4">
          Add an heir
        </h3>
        <div className="mt-4">
          <HeirFields
            idPrefix={`${formId}-add`}
            draft={addDraft}
            errors={addErrors}
            onChange={setAddDraft}
            nameRef={addNameRef}
          />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Button type="submit">Add heir</Button>
          <StatusMessage notice={notice} />
        </div>
      </form>
    </section>
  );
}

/* ───────────── BitWill ───────────── */

export function BitWillCheckIn() {
  const { lastCheckIn, dueOn, daysLeft } = useCheckIn();

  return (
    <div>
      <dl className="grid gap-6 sm:grid-cols-3">
        <div>
          <dt className="type-label text-fathom">Dormancy window</dt>
          <dd className={cn(figure.small, "mt-1 text-abyss")}>
            {bitwill.dormancyWindowDays} days
          </dd>
        </div>
        <div>
          <dt className="type-label text-fathom">Last check-in</dt>
          <dd className={cn(figure.small, "mt-1 text-abyss")}>
            <Day day={lastCheckIn} />
          </dd>
        </div>
        <div>
          <dt className="type-label text-fathom">Next check-in due</dt>
          <dd className="mt-1">
            <CheckInDays daysLeft={daysLeft} />
            <span className="type-small block text-fathom">
              By <Day day={dueOn} />
            </span>
          </dd>
        </div>
      </dl>
      <p className="type-small mt-6 max-w-[38rem] text-fathom">
        Check-ins are made with BitWill. This portal shows their status and cannot record one.
      </p>
    </div>
  );
}

export function BitWillSteps() {
  return (
    <ol className="grid gap-3 sm:grid-cols-4 sm:gap-2">
      {bitwill.steps.map((step, index) => (
        <li
          key={step}
          className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2 sm:border-t-2 sm:border-tide sm:pt-3"
        >
          <span
            aria-hidden="true"
            className="grid size-6 flex-none place-items-center rounded-full bg-tide text-white"
          >
            <Check className="size-3.5" />
          </span>
          <span className="type-small text-abyss">
            <span className="sr-only">Step {index + 1}, done: </span>
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}
