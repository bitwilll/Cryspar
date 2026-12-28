"use client";

import Link from "next/link";
import { type ReactNode, type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { SeaPoint } from "@/components/art/sea/LiveSea";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Button } from "@/components/ui";
import type { Person } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { asSentence } from "@/lib/format";
import { mailto } from "@/lib/input";
import { ProblemMessage, useAction, usePortalActions } from "../actions";
import { ActionButton, moveFocus, StatusMessage, useNotice } from "../controls";
import { Light } from "../Light";
import { Movable, PlaceOf } from "../Movable";
import { EmailAddress, PageHeader, PartHeader } from "../primitives";
import css from "./people.module.css";
import { useBegun } from "../saving/useBegun";
import { asKept, changedFrom, type Fields, isAbout, type PersonDraft, PersonForm, toFields } from "./PersonForm";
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

/**
 * The list once what was `written` is saved, about whoever has this `id`. As on the server, someone new is called
 * first when nobody else is and nothing was said about it.
 */
function withPerson(people: Person[], written: Partial<Fields>, id: string, isNew: boolean): Person[] {
  const rest = written.first ? people.map((person) => ({ ...person, first: false })) : people;
  const first = !people.some((person) => person.first);
  const next =
    isNew && !people.some((person) => person.id === id)
      ? [...rest, { ...toFields(null, first), ...asKept(written), id, updatedAt: "" }]
      : rest.map((person) => (person.id === id ? { ...person, ...asKept(written) } : person));
  return next.sort((a, b) => Number(b.first) - Number(a.first));
}

/** Whether all that was written about them is saved. */
const isDone = (person: Person, { written }: PersonDraft) =>
  Object.keys(changedFrom(toFields(person), asKept(written))).length === 0;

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
  onSaved: (written: Partial<Fields>) => void;
  onChange: () => void;
  /** In a row of the list, where "Change" stands beside the name on small screens. */
  inRow?: boolean;
}) {
  const { markPerson } = usePortalActions();
  // Only the mark is sent. What this page shows of them may be older than what is saved.
  const tell = useAction(markPerson, () => onSaved({ knows: true }));
  const choose = useAction(markPerson, () => onSaved({ first: true }));

  return (
    <div className={cn("flex flex-wrap items-center gap-2", inRow && "max-xl:contents xl:justify-end")}>
      <div className={cn("flex flex-wrap gap-2 empty:hidden", inRow && "max-xl:col-span-2 max-xl:col-start-2 max-xl:row-start-3")}>
        {offerFirst ? (
          <ActionButton
            size="sm"
            variant="quiet"
            busy={choose.pending}
            onClick={() => choose.run(person.id, "first", [person.name])}
          >
            Call first
            <span className="sr-only">: {person.name}</span>
          </ActionButton>
        ) : null}
        {person.knows ? null : (
          <ActionButton
            size="sm"
            variant="quiet"
            busy={tell.pending}
            onClick={() => tell.run(person.id, "knows", [person.name])}
          >
            I have told them
            <span className="sr-only">: {person.name}</span>
          </ActionButton>
        )}
      </div>
      <Button
        size="sm"
        variant="quiet"
        className={cn("min-h-11", inRow && "max-xl:col-start-3 max-xl:row-start-1 max-xl:self-start")}
        data-change={person.id}
        onClick={onChange}
      >
        Change
        <span className="sr-only"> {person.name}</span>
      </Button>
      {/* On wide screens it stands in a column that is as wide as the buttons, and must not widen it for every
          row, by its words or by the gap before it. */}
      <ProblemMessage
        problem={tell.problem ?? choose.problem}
        className="col-span-2 col-start-2 basis-full xl:-ml-2 xl:contain-inline-size"
      />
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
  // An answer changes the list as it is by then. The server's own waits until nothing is on its way any more, so
  // what was saved between the press and its answer stands only here.
  const latest = useRef(people);
  useLayoutEffect(() => {
    latest.current = people;
  });

  /* The forms that are open: by the id of whom they are about, or as someone new. One with words in it stays open. */
  const [opened, setOpened] = useState<string[]>([]);
  // An older version of this page kept forms of another shape, under "people".
  const { begun, put, forget: drop } = useBegun<PersonDraft>("named");
  // The answer to adding someone can be lost on its way, and they are on the list all the same. The form for someone
  // new is about them from then on. It stays the same form, because they may be writing in it.
  const there = people.find(({ id }) => id === begun.new?.id);
  const late = there && isAbout(there, begun.new.about) ? there : undefined;
  if (there && !late) {
    // Or it is somebody else: a second tab can begin as a copy of this one, with the id in it. Whoever is written
    // here is still to be added, and gets another id.
    const { written } = begun.new;
    put("new", () => ({ about: [], written }));
  } else if (late && !opened.includes("new") && isDone(late, begun.new)) {
    // The page was loaded again since, and nothing is left to save.
    drop("new");
  }
  /** What a form is about: someone on the list, or someone new. */
  const keyOf = (person: Person | null) => (!person || person === late ? "new" : person.id);
  /** What was begun here and is not saved yet. */
  const draftOf = (person: Person | null): PersonDraft | undefined => begun[keyOf(person)];
  const isOpen = (person: Person | null) => opened.includes(keyOf(person)) || draftOf(person) !== undefined;
  const adding = isOpen(null) && !late;
  const [pulse, setPulse] = useState(0);
  /* What was done is said where it was done: with the first person, or at the list. */
  const above = useNotice();
  const below = useNotice();
  const page = useRef<HTMLDivElement>(null);
  /* A form can go from the list to the top, or back, while someone writes in it or it is being saved. */
  const forms = useRef(new Map<string, HTMLElement>());
  const title = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const add = useRef<HTMLButtonElement>(null);

  const first = people.find((person) => person.first) ?? null;
  const others = people.filter((person) => !person.first);
  const told = people.filter((person) => person.knows).length;
  const places = useMemo(() => PLACES.slice(0, told), [told]);
  const share = people.length ? told / people.length : 0;

  /** Something new begins, and what was said about the last thing would seem to be about this one. */
  function hush() {
    above.clear();
    below.clear();
  }

  function say(text: string, first: boolean) {
    // Only the other place is cleared: the same words twice in a row are heard twice.
    (first ? below : above).clear();
    (first ? above : below).announce(text);
  }

  /* Each of these is about one person, or about someone new when it is given nobody. */

  function openForm(person: Person | null) {
    hush();
    flushSync(() => setOpened((open) => [...open, keyOf(person)]));
    const form = page.current?.querySelector(`[data-form="${keyOf(person)}"]`);
    form?.scrollIntoView({ block: "nearest" });
    form?.querySelector("input")?.focus({ preventScroll: true });
  }

  /** Whatever is written in counts as opened, also when it was begun before the page was loaded again. */
  function write(person: Person | null, draft: PersonDraft) {
    const key = keyOf(person);
    hush();
    setOpened((open) => (open.includes(key) ? open : [...open, key]));
    put(key, () => draft);
  }

  function close(person: Person | null) {
    setOpened((open) => open.filter((id) => id !== keyOf(person)));
    drop(keyOf(person));
  }

  function returnFocus(person: Person | null) {
    moveFocus(person ? page.current?.querySelector<HTMLElement>(`[data-change="${person.id}"]`) : add.current);
  }

  function cancel(person: Person | null) {
    flushSync(() => close(person));
    returnFocus(person);
  }

  /** `marked` when it was one press beside their name, and not their form. That may have been opened since. */
  function settle(written: Partial<Fields>, before: Person | null, id: string, marked = false) {
    const { current: people } = latest;
    const next = withPerson(people, written, id, before === null);
    const { name, first } = next.find((person) => person.id === id) ?? toFields(before);
    flushSync(() => {
      setAhead({ of: saved, people: next });
      if (!marked) close(before);
      if (written.knows && !before?.knows) setPulse((count) => count + 1);
      const news = !before ? "is on your list" : written.knows && !before.knows ? "knows" : null;
      say(news ? `${name} ${news}` : "Saved", first || people.length === 0);
    });
    // Whoever is called first now stands in the title.
    if (before ? written.first && !before.first : first) moveFocus(title.current);
    else returnFocus(before);
  }

  function forget(person: Person) {
    const { current: people } = latest;
    const isFirst = people.some(({ id, first }) => first && id === person.id);
    flushSync(() => {
      setAhead({ of: saved, people: people.filter((other) => other.id !== person.id) });
      close(person);
      say(`${person.name} is no longer on your list`, isFirst || people.length === 1);
    });
    moveFocus(isFirst ? title.current : (heading.current ?? title.current));
  }

  const open = [...people.filter(isOpen), ...(adding ? [null] : [])];
  const formFor = (person: Person | null) => <PlaceOf key={keyOf(person)} id={keyOf(person)} all={forms} />;

  return (
    <div ref={page}>
      {open.map((person) => (
        <Movable key={keyOf(person)} id={keyOf(person)} all={forms}>
          <PersonForm
            person={person}
            draft={draftOf(person)}
            onDraft={(draft) => write(person, draft)}
            calledFirst={first}
            onSaved={settle}
            onRemoved={forget}
            onCancel={cancel}
          />
        </Movable>
      ))}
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
              // What was refused about whoever was first before is not said beside the next one.
              <PersonActions
                key={first.id}
                person={first}
                offerFirst={false}
                onSaved={(written) => settle(written, first, first.id, true)}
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
            {isOpen(null) ? null : (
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
                      onSaved={(written) => settle(written, person, person.id, true)}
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
