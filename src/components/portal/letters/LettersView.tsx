"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Glass } from "@/components/art/glass/Glass";
import { Button } from "@/components/ui";
import type { Person } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { useIsTour } from "../actions";
import { StatusMessage, useNotice, useOnHide } from "../controls";
import { OnDay } from "../messages/OnDay";
import { PageHeader } from "../primitives";
import { takeGone } from "./gone";
import css from "./letters.module.css";
import { Seal } from "./Seal";
import { StartLetter } from "./StartLetter";
import { addressOf, KEPT, type ListedLetter, saysWho, titleOf } from "./words";

/** The letters someone keeps: the open ones as sheets on a pile, the sealed ones in glass. */
export function LettersView({
  letters,
  people,
}: {
  letters: ListedLetter[];
  /** Family and friends are offered by name when a letter is begun. */
  people: Pick<Person, "name" | "role">[];
}) {
  const [starting, setStarting] = useState(false);
  const write = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { notice, announce } = useNotice();
  useOnHide(() => setStarting(false));

  /** After a letter was deleted: the button that did it went with its page, so the focus goes to this one's title. */
  const arrive = useEffectEvent(() => {
    const title = takeGone();
    if (title === null) return;
    announce(`“${title}” is deleted`);
    heading.current?.focus({ preventScroll: true });
  });
  useEffect(() => arrive(), []);

  const latest = [...letters].sort((a, b) => since(b).localeCompare(since(a)));
  const open = latest.filter(({ sealedAt }) => !sealedAt);
  const sealed = latest.filter(({ sealedAt }) => sealedAt);
  const none = letters.length === 0;

  function start() {
    flushSync(() => setStarting(true));
    form.current?.querySelector("input")?.focus();
  }

  function cancel() {
    flushSync(() => setStarting(false));
    write.current?.focus();
  }

  return (
    <div className="grid gap-y-10 xl:grid-cols-[minmax(0,22.5rem)_minmax(0,1fr)] xl:gap-x-16">
      <div className="self-start xl:sticky xl:top-16">
        <PageHeader
          title={none ? "Write the letter they will keep" : "What only you can say"}
          titleRef={heading}
          className=""
        >
          {none
            ? "Three lines are enough: what you are proud of, where the recipe cards are, what you would say on an ordinary day."
            : "Letters for someone you love, for whoever is there one day, or for yourself."}
        </PageHeader>
        <StatusMessage notice={notice} className={notice ? "mt-5" : "sr-only"} />
        {starting ? null : (
          <Button ref={write} className="mt-7" onClick={start}>
            {none ? "Write your first letter" : "Write a letter"}
          </Button>
        )}
        <p className="type-small mt-7 max-w-[30rem] text-pretty text-fathom">{KEPT}</p>
      </div>

      <div className="min-w-0 xl:pt-3">
        {starting ? (
          <StartLetter
            ref={form}
            people={people}
            onCancel={cancel}
            className={cn(
              css.sheet,
              "transition-opacity duration-300 ease-calm motion-reduce:transition-none starting:opacity-0",
              letters.length > 0 && "mb-10",
            )}
          />
        ) : none ? (
          <Glass
            name="letter"
            sizes="(min-width: 80rem) 36rem, (min-width: 40rem) 30rem, 90vw"
            eager
            className="mx-auto w-full max-w-[30rem] xl:max-w-[36rem]"
          />
        ) : null}

        {open.length ? (
          <section>
            <h2 className="sr-only">Still open</h2>
            <ul className={css.pile}>
              {open.map((letter) => (
                <li key={letter.id}>
                  <OpenLetter letter={letter} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {sealed.length ? (
          <section className={cn(open.length > 0 && "mt-14")}>
            <h2 className="type-h3">Sealed</h2>
            <ul className="mt-5 grid gap-8">
              {sealed.map((letter) => (
                <li key={letter.id}>
                  <SealedLetter letter={letter} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

/** When it was sealed, or last changed. */
function since({ sealedAt, updatedAt }: ListedLetter): string {
  return sealedAt ?? updatedAt;
}

function OpenLetter({ letter }: { letter: ListedLetter }) {
  return (
    <article className={css.sheet}>
      <Heading letter={letter}>
        <span className="sr-only">Last changed </span>
        <OnDay at={letter.updatedAt} />
      </Heading>
      <p className={cn(css.opening, "mt-2.5 font-serif text-[1.125rem] leading-[1.6] wrap-anywhere text-fathom")}>
        {letter.opening.trim() || "Nothing written yet"}
      </p>
    </article>
  );
}

function SealedLetter({ letter }: { letter: ListedLetter }) {
  return (
    <div className={css.sleeve}>
      <article className={css.sheet}>
        <Heading letter={letter}>
          Sealed <OnDay at={since(letter)} inSentence />
        </Heading>
      </article>
      <Seal className={css.seal} />
    </div>
  );
}

function Heading({ letter, children }: { letter: ListedLetter; children: ReactNode }) {
  const base = useIsTour() ? "/tour" : "/portal";
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h3 className="type-h3 min-w-0 wrap-anywhere">
        <Link href={`${base}/letters/${letter.id}`} className={css.whole}>
          {titleOf(letter)}
        </Link>
      </h3>
      <p className="type-small tabular text-fathom">{children}</p>
      {saysWho(letter) ? null : (
        <p className="basis-full font-serif text-[1.0625rem] wrap-anywhere text-fathom italic">{addressOf(letter)}</p>
      )}
    </div>
  );
}
