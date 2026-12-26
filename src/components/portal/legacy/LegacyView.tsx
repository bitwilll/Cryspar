"use client";

import { type ReactNode, useId, useState } from "react";
import { TextLink } from "@/components/ui";
import { legacy as content } from "@/content/legacy";
import { isEmpty } from "@/lib/account/legacy";
import { type LegacyDraft, LIMITS, type Person } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { useLive } from "@/lib/live";
import { useScrollPast } from "@/lib/slide";
import { Field, inputStyles, Lit, pageStyles, RoomLeft } from "../controls";
import { PageHeader, PartHeader } from "../primitives";
import { SaveNote } from "../saving/SaveNote";
import { Draft } from "./Draft";
import { Heirs } from "./Heirs";
import css from "./legacy.module.css";
import { STEP, TwoShores } from "./TwoShores";
import { useDraft } from "./useDraft";

/** As much of it as the server keeps. */
const FALLBACK = 200;

type Part = "split" | "heirs" | "reserve" | "bitcoin" | "notes";

/**
 * A legacy plan in draft: what goes to the people someone loves now, and what
 * would wait for them. It opens on that one division, twenty lights on two
 * shores, and reads itself back as a paragraph to take to their own lawyer.
 */
export function LegacyView({
  legacy,
  updatedAt,
  people,
  name,
}: {
  legacy: LegacyDraft;
  updatedAt: string | null;
  /** From the people page, to be added by name. */
  people: Person[];
  /** Whose plan it is, for the printed page. */
  name: string;
}) {
  const { draft, change, saving, flush, choice, sharesWait } = useDraft(legacy, updatedAt);
  /** The part changed last. Whether it is saved is said there. */
  const [part, setPart] = useState<Part | null>(null);
  // What is typed before the page is awake would be lost, so until then it can only be read.
  const live = useLive();
  const id = useId();
  const { reserveShare, heirs, fallback, holdsBitcoin, notes } = draft;

  function set(at: Part, changes: Partial<LegacyDraft>) {
    setPart(at);
    change(changes);
  }

  const note = (at: Part, className?: string) => (
    <SaveNote
      saving={part === at ? saving : null}
      sharesWait={sharesWait}
      choice={choice}
      className={className}
    />
  );

  return (
    <>
      <PageHeader title="What goes now, and what waits" className="">
        A draft to take to your own lawyer: what goes to the people you love, and what would be kept for you, in
        case you return.
      </PageHeader>
      <TwoShores waiting={reserveShare / STEP} className="mt-3" />
      <Division share={reserveShare} onChange={(share) => set("split", { reserveShare: share })} onRelease={flush} />
      {note("split", "mt-2")}

      <div className="mt-14 grid gap-x-14 gap-y-16 lg:mt-16 lg:gap-y-20 xl:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] xl:items-start">
        {/* React's onBlur also hears the fields inside. */}
        <div className="grid min-w-0 gap-y-16 lg:gap-y-20" onBlur={flush}>
          <Section
            title="The people you love"
            text={
              reserveShare === 100
                ? "As the lights stand now, all of it waits, and nothing goes to anyone here."
                : "Who receives what goes now, and how much of it. Whole percentages are enough for a first meeting."
            }
          >
            <Heirs
              heirs={heirs}
              reserveShare={reserveShare}
              people={people}
              begun={!isEmpty(draft)}
              onChange={(next) => set("heirs", { heirs: next })}
            />
            {note("heirs", "mt-3")}
          </Section>

          <Section
            title="What would wait for you"
            text={
              reserveShare === 0
                ? "Nothing, as the lights stand now. That is a complete plan too."
                : `Your lawyer would set ${reserveShare}% aside in a long trust, in case you return. ${content.reserve.included} If it is never needed, it goes where you say now.`
            }
          >
            {reserveShare === 0 ? null : (
              <Field label="If it is never needed, it goes to" htmlFor={`${id}-fallback`} className="max-w-[34rem]">
                <input
                  id={`${id}-fallback`}
                  type="text"
                  autoComplete="off"
                  maxLength={FALLBACK}
                  readOnly={!live}
                  placeholder="A charity, a grandchild, the town library"
                  value={fallback}
                  onChange={(event) => set("reserve", { fallback: event.target.value })}
                  className={inputStyles}
                />
              </Field>
            )}
            {note("reserve", "mt-3")}
          </Section>

          <Section title="If some of it is Bitcoin">
            <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5 leading-6">
              <Lit
                type="checkbox"
                checked={holdsBitcoin}
                onChange={(event) => set("bitcoin", { holdsBitcoin: event.target.checked })}
              />
              <span>Part of what I leave is in Bitcoin</span>
            </label>
            {holdsBitcoin ? (
              <p className="type-body mt-3 max-w-[36rem] text-fathom">
                With BitWill, our partner, you sign ahead of time on your own device, and if you go quiet for longer
                than you said, what you signed is designed to reach the people you chose.{" "}
                <TextLink href="/legacy" className="text-abyss">
                  How that works
                </TextLink>
                . Leave keys, amounts and addresses out of this draft.
              </p>
            ) : null}
            {note("bitcoin", "mt-3")}
          </Section>

          <Section title="For the first meeting" text="What would you ask a lawyer first? Leave out passwords and account numbers.">
            <label htmlFor={`${id}-notes`} className="sr-only">
              Notes for the first meeting
            </label>
            <textarea
              id={`${id}-notes`}
              value={notes}
              maxLength={LIMITS.note}
              readOnly={!live}
              onChange={(event) => set("notes", { notes: event.target.value })}
              aria-describedby={`${id}-room`}
              className={cn(inputStyles, pageStyles, "min-h-36")}
            />
            <RoomLeft id={`${id}-room`} length={notes.length} most={LIMITS.note} />
            {note("notes", "mt-3")}
          </Section>
        </div>

        <Draft draft={draft} name={name} className="max-w-[38rem] min-w-0 xl:sticky xl:top-10" />
      </div>
    </>
  );
}

function Section({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <PartHeader title={title}>{text}</PartHeader>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** The two parts in figures, and the hand that moves the light from one shore to the other. */
function Division({
  share,
  onChange,
  onRelease,
}: {
  share: number;
  onChange: (share: number) => void;
  onRelease: () => void;
}) {
  const id = useId();
  const scrollPast = useScrollPast(() => share, onChange);
  const { control, half } = content.reserve.picture;
  const figure = "type-figure block text-[clamp(2.75rem,1.75rem_+_4vw,4.25rem)] leading-none text-abyss";
  return (
    <div>
      <div className="grid grid-cols-2 gap-x-6">
        <p className="text-[1.0625rem] leading-snug text-abyss">
          <span className={figure}>{100 - share}%</span>
          <span className="mt-2 block">goes to the people you love</span>
        </p>
        <p className="text-right text-[1.0625rem] leading-snug text-abyss">
          <span className={figure}>{share}%</span>
          <span className="mt-2 block">would wait for you</span>
        </p>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={STEP}
        value={share}
        aria-valuetext={`${100 - share}% goes to the people you love, ${share}% would wait for you`}
        onChange={(event) => onChange(Number(event.target.value))}
        onPointerUp={onRelease}
        {...scrollPast}
        className={cn(css.slider, "mt-4")}
      />
      <div className="type-small mt-1 flex flex-wrap justify-between gap-x-10 gap-y-1 text-fathom">
        <label htmlFor={id}>{control}</label>
        <p>{share >= 50 ? half : "Each light is a twentieth of everything you leave."}</p>
      </div>
    </div>
  );
}
