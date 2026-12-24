"use client";

import Link from "next/link";
import { type ReactNode, type RefObject, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { SeaPoint } from "@/components/art/sea/LiveSea";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Button } from "@/components/ui";
import type { Person, PersonRole } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { asSentence } from "@/lib/format";
import { mailto } from "@/lib/input";
import type { PersonInput } from "@/server/actions/member";
import { ProblemMessage, useAction, usePortalActions } from "../actions";
import { ActionButton, StatusMessage, useNotice } from "../controls";
import { Light } from "../Light";
import { EmailAddress, PageHeader, PartHeader } from "../primitives";
import css from "./people.module.css";
import { useBegun } from "../saving/useBegun";
import { type PersonDraft, PersonForm } from "./PersonForm";
import { describe, dialable } from "./words";

/** Where their lights lie: clear of the pane at the left, of the sun's path, and of the words below. */
const PLACES: ReadonlyArray<SeaPoint> = [
  { x: 0.44, depth: 0.42 },
  { x: 0.6, depth: 0.26 },
  { x: 0.34, depth: 0.22 },
  { x: 0.54, depth: 0.62 },
  { x: 0.9, depth: 0.4 },
  { x: 0.28, depth: 0.5 },
  { x: 0.67, depth: 0.46 },
  { x: 0.4, depth: 0.66 },
  { x: 0.5, depth: 0.17 },
  { x: 0.86, depth: 0.6 },
  { x: 0.95, depth: 0.22 },
  { x: 0.62, depth: 0.68 },
  { x: 0.25, depth: 0.3 },
  { x: 0.86, depth: 0.24 },
  { x: 0.69, depth: 0.62 },
  { x: 0.37, depth: 0.42 },
];

/** What a form is about: someone on the list, or someone new. */
const keyOf = (person: Person | null) => person?.id ?? "new";

/** In place of an id until the server's own list arrives. Until then there is nothing to be done with someone. */
const NEW = "new-";

/** The list as it is once `input` is saved: for one person, or for someone new. */
function withPerson(people: Person[], input: PersonInput, id: string | undefined): Person[] {
  const role = input.role as PersonRole;
  const rest = input.first ? people.map((person) => ({ ...person, first: false })) : people;
  const next = id
    ? rest.map((person) => (person.id === id ? { ...person, ...input, role } : person))
    : [...rest, { ...input, role, id: `${NEW}${people.length}`, updatedAt: "" }];
  return next.sort((a, b) => Number(b.first) - Number(a.first));
}

function toInput({ name, role, relationship, email, phone, knows, first }: Person): PersonInput {
  return { name, role, relationship, email, phone, knows, first };
}

function Reach({ person, className }: { person: Person; className?: string }) {
  const style = "link inline-flex min-h-11 max-w-full items-center py-1.5";
  if (!person.phone && !person.email) {
    return <p className={cn("flex min-h-11 items-center text-fathom", className)}>No way to reach them yet</p>;
  }
  return (
    <p className={cn("flex min-w-0 flex-wrap gap-x-7", className)}>
      {person.phone ? (
        <a href={dialable(person.phone)} className={cn(style, "tabular wrap-anywhere")}>
          {person.phone}
        </a>
      ) : null}
      {person.email ? (
        <a href={mailto(person.email)} className={style}>
          <EmailAddress>{person.email}</EmailAddress>
        </a>
      ) : null}
    </p>
  );
}

/** The two things most often said about someone, one press each, and the way to change the rest. */
function PersonActions({
  person,
  offerFirst,
  onSaved,
  onChange,
  inRow = false,
}: {
  person: Person;
  /** Nobody is called first yet, so anyone can be. */
  offerFirst: boolean;
  onSaved: (input: PersonInput) => void;
  onChange: () => void;
  /** In a row of the list, where "Change" stands beside the name on small screens. */
  inRow?: boolean;
}) {
  const { markPerson } = usePortalActions();
  // Only the mark is sent. What this page shows of them may be older than what is saved.
  const tell = useAction(markPerson, () => onSaved({ ...toInput(person), knows: true }));
  const choose = useAction(markPerson, () => onSaved({ ...toInput(person), first: true }));
  const arriving = person.id.startsWith(NEW);

  return (
    <div className={cn("flex flex-wrap items-center gap-2", inRow && "max-xl:contents xl:justify-end")}>
      <div className={cn("flex flex-wrap gap-2 empty:hidden", inRow && "max-xl:col-span-2 max-xl:col-start-2 max-xl:row-start-3")}>
        {offerFirst ? (
          <ActionButton
            size="sm"
            variant="quiet"
            busy={arriving || choose.pending}
            onClick={() => choose.run(person.id, "first")}
          >
            Call first
            <span className="sr-only">: {person.name}</span>
          </ActionButton>
        ) : null}
        {person.knows ? null : (
          <ActionButton
            size="sm"
            variant="quiet"
            busy={arriving || tell.pending}
            onClick={() => tell.run(person.id, "knows")}
          >
            I have told them
            <span className="sr-only">: {person.name}</span>
          </ActionButton>
        )}
      </div>
      <ActionButton
        size="sm"
        variant="quiet"
        className={inRow ? "max-xl:col-start-3 max-xl:row-start-1 max-xl:self-start" : undefined}
        data-change={person.id}
        busy={arriving}
        onClick={onChange}
      >
        Change
        <span className="sr-only"> {person.name}</span>
      </ActionButton>
      <ProblemMessage problem={tell.problem ?? choose.problem} className="col-span-2 col-start-2 basis-full" />
    </div>
  );
}

/**
 * The people who should know, and who is called before anyone else. The page
 * opens on that one name. Each person who knows about the plan is a light on
 * the water, and the sun stands higher the more of them do.
 */
export function PeopleView({ people: saved }: { people: Person[] }) {
  // What was just saved, shown until the server's own list arrives.
  const [ahead, setAhead] = useState<{ of: Person[]; people: Person[] } | null>(null);
  const people = ahead?.of === saved ? ahead.people : saved;

  /* The forms that are open: by the id of whom they are about, or as someone new. One with words in it stays open. */
  const [opened, setOpened] = useState<string[]>([]);
  const { begun, put, forget: drop } = useBegun<PersonDraft>("people");
  const isOpen = (person: Person | null) => opened.includes(keyOf(person)) || keyOf(person) in begun;
  const adding = isOpen(null);
  const [pulse, setPulse] = useState(0);
  /* What was done is said where it was done: with the first person, or at the list. */
  const above = useNotice();
  const below = useNotice();
  const page = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const add = useRef<HTMLButtonElement>(null);

  const first = people.find((person) => person.first) ?? null;
  const others = people.filter((person) => !person.first);
  const told = people.filter((person) => person.knows).length;
  const places = useMemo(() => PLACES.slice(0, told), [told]);
  const share = people.length ? told / people.length : 0;

  function say(text: string, first: boolean) {
    (first ? below : above).clear();
    (first ? above : below).announce(text);
  }

  /* Each of these is about one person, or about someone new when it is given nobody. */

  function openForm(person: Person | null) {
    flushSync(() => setOpened((open) => [...open, keyOf(person)]));
    const form = page.current?.querySelector(`[data-form="${keyOf(person)}"]`);
    form?.scrollIntoView({ block: "nearest" });
    form?.querySelector("input")?.focus({ preventScroll: true });
  }

  function close(person: Person | null) {
    setOpened((open) => open.filter((id) => id !== keyOf(person)));
    drop(keyOf(person));
  }

  function returnFocus(person: Person | null) {
    if (person) page.current?.querySelector<HTMLElement>(`[data-change="${person.id}"]`)?.focus();
    else add.current?.focus();
  }

  function cancel(person: Person | null) {
    flushSync(() => close(person));
    returnFocus(person);
  }

  function settle(input: PersonInput, before: Person | null) {
    flushSync(() => {
      setAhead({ of: saved, people: withPerson(people, input, before?.id) });
      close(before);
      if (input.knows && !before?.knows) setPulse((count) => count + 1);
      const news = !before ? "is on your list" : input.knows && !before.knows ? "knows" : null;
      say(news ? `${input.name} ${news}` : "Saved", input.first || people.length === 0);
    });
    // Whoever is called first now stands in the title.
    if (input.first && !before?.first) title.current?.focus();
    else returnFocus(before);
  }

  function forget(person: Person) {
    flushSync(() => {
      setAhead({ of: saved, people: people.filter((other) => other.id !== person.id) });
      close(person);
      say(`${person.name} is no longer on your list`, person.first || people.length === 1);
    });
    (person.first ? title.current : (heading.current ?? title.current))?.focus();
  }

  const formFor = (person: Person | null) => (
    <PersonForm
      person={person}
      draft={begun[keyOf(person)]}
      onDraft={(draft) => put(keyOf(person), () => draft)}
      calledFirst={first}
      onSaved={settle}
      onRemoved={forget}
      onCancel={cancel}
    />
  );

  return (
    <div ref={page}>
      <section className={css.opening}>
        <SeaScene
          className={cn(css.scene, "absolute inset-x-0 top-0 -z-1")}
          sunX={0.76}
          sunLift={0.04 + 0.3 * share}
          warmth={0.25 + 0.2 * share}
          lights={places}
          pulse={pulse}
        />
        {first ? (
          <FirstPerson
            person={first}
            title={title}
            changing={isOpen(first)}
            form={formFor(first)}
            actions={
              <PersonActions
                person={first}
                offerFirst={false}
                onSaved={(input) => settle(input, first)}
                onChange={() => openForm(first)}
              />
            }
          />
        ) : (
          <>
            <PageHeader title="Who should be called first?" titleRef={title} className="">
              {people.length
                ? "Choose one of the people below, and their name stands at the top of this page."
                : "Begin with the person you would want called before anyone else. A lawyer, a doctor and old friends can follow."}
            </PageHeader>
            {people.length ? null : adding ? (
              <div className="mt-8">{formFor(null)}</div>
            ) : (
              <Button ref={add} className="mt-7" onClick={() => openForm(null)}>
                Add someone
              </Button>
            )}
          </>
        )}
        <StatusMessage notice={above.notice} className="mt-4" />
      </section>

      <p className="font-serif text-[1.0625rem] leading-snug text-abyss italic">
        {told ? "Each light is someone who knows." : "A light appears here for each person who knows."}
      </p>

      {people.length ? (
        <section aria-labelledby="others" className="mt-14 lg:mt-16">
          <div className="grid grid-cols-1 items-end gap-x-10 gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto]">
            <PartHeader id="others" title={othersTitle(first, others)} titleRef={heading}>
              <AboutOthers first={first} others={others} />
            </PartHeader>
            {adding ? null : (
              <Button
                ref={add}
                variant={people.some(isOpen) ? "quiet" : "primary"}
                className="justify-self-start"
                onClick={() => openForm(null)}
              >
                Add someone
              </Button>
            )}
          </div>
          <StatusMessage notice={below.notice} className="mt-4" />
          {adding ? <div className="mt-4 mb-8">{formFor(null)}</div> : null}
          <ul className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 xl:grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1fr)_auto] xl:gap-x-6">
            {others.map((person) => (
              <li
                key={person.id}
                className="col-span-full grid grid-cols-subgrid items-start border-t border-abyss/12 py-4 last:border-b xl:items-center"
              >
                {isOpen(person) ? (
                  <div className="col-span-full">{formFor(person)}</div>
                ) : (
                  <>
                    <Light lit={person.knows} className="mt-[0.55rem] xl:mt-0" />
                    <div className="min-w-0">
                      <h3 className="type-h3 wrap-anywhere">{person.name}</h3>
                      <p className="type-small text-pretty wrap-anywhere text-fathom">
                        {describe(person)}
                        {person.knows ? <span className="sr-only">. Knows about your plan.</span> : ". Has not been told yet."}
                      </p>
                    </div>
                    <Reach person={person} className="type-small max-xl:col-span-2 max-xl:col-start-2" />
                    <PersonActions
                      inRow
                      person={person}
                      offerFirst={first === null}
                      onSaved={(input) => settle(input, person)}
                      onChange={() => openForm(person)}
                    />
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function FirstPerson({
  person,
  title,
  changing,
  form,
  actions,
}: {
  person: Person;
  title: RefObject<HTMLHeadingElement | null>;
  changing: boolean;
  form: ReactNode;
  actions: ReactNode;
}) {
  return (
    <>
      <PageHeader title={`Call ${person.name} first`} titleRef={title} className="">
        {asSentence(describe(person))} {person.knows ? "Knows about your plan." : <>Has not been told yet. {HOW_TO_TELL}</>}
      </PageHeader>
      {changing ? (
        <div className="mt-8">{form}</div>
      ) : (
        <>
          <Reach person={person} className="type-lede mt-2 text-abyss" />
          <div className="mt-4">{actions}</div>
        </>
      )}
    </>
  );
}

const HOW_TO_TELL = (
  <Link href="/families#talking" className="link text-abyss">
    How to begin that conversation
  </Link>
);

function othersTitle(first: Person | null, others: Person[]): string {
  if (!first) return "The people who should know";
  return others.length ? "The others who should know" : "Who else should know";
}

function AboutOthers({ first, others }: { first: Person | null; others: Person[] }) {
  if (others.length === 0) return "A lawyer, a doctor or an old friend can be here too.";
  if (others.every((person) => person.knows)) return "Everyone on this list knows about your plan.";
  return (
    <>
      It is easier to hear about this from you than to find it in a document.{" "}
      {/* The first person has it beside their name. */}
      {first && !first.knows ? null : HOW_TO_TELL}
    </>
  );
}
