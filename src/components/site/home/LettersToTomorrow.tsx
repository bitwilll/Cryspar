"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import water from "@/components/art/home/water-either.webp";
import { Container, SectionHeading, TextLink } from "@/components/ui";
import { home } from "@/content/site";
import { cn } from "@/lib/cn";
import css from "./letters.module.css";

/** A folded paper boat, lit from the right, where the sun is. */
function PaperBoat() {
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <path d="M60 3 32 56H60Z" fill="#d3eaf8" />
      <path d="M60 3 88 56H60Z" fill="#fffaf0" />
      <path d="M3 31 60 55V79H27Z" fill="#f4fafe" />
      <path d="M117 31 60 55V79H93Z" fill="#fff1d2" />
      <path d="M3 31 60 55 27 79Z" fill="#b5ddf5" opacity=".5" />
      <path
        d="M60 3 32 43.2M60 3 88 43.2M60 3V55M3 31 60 55 117 31 93 79H27ZM60 55V79"
        fill="none"
        stroke="#1b6a94"
        strokeWidth="1"
        strokeLinejoin="round"
        opacity=".55"
      />
    </svg>
  );
}

/**
 * Five letters to a future nobody has seen, afloat as paper boats. Choosing a
 * boat brings it closer and opens its letter over the water. They are imagined
 * and say so beside every letter: these are never testimonials, which appear
 * only through <MemberVoices />.
 *
 * All five letters share one place, so the page keeps its height from one to
 * the next. Without scripts, and on paper, they stand one after another.
 */
export function LettersToTomorrow() {
  const { title, lede, note, choose, next, items, link } = home.letters;
  const [open, setOpen] = useState(0);
  const boats = useRef<Array<HTMLButtonElement | null>>([]);

  function onKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const to = {
      ArrowRight: (open + 1) % items.length,
      ArrowLeft: (open + items.length - 1) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setOpen(to);
    boats.current[to]?.focus();
  }

  return (
    <section aria-labelledby="letters-title" className={css.shore}>
      <div className={css.light} aria-hidden="true" />
      <div className={css.water} aria-hidden="true">
        <Image src={water} alt="" sizes="max(150vw, 88rem)" />
      </div>

      <Container className="relative">
        <SectionHeading id="letters-title" title={title}>
          {lede}
        </SectionHeading>

        <div className={css.letters}>
          {items.map(({ id, to, text }, index) => (
            <div
              key={id}
              id={`letter-${id}`}
              role="tabpanel"
              aria-labelledby={`boat-${id}`}
              className={css.letter}
              data-open={index === open || undefined}
            >
              <h3 className="font-serif text-[1.25rem] leading-[1.3] text-tide italic lg:text-[1.5rem]">{to}</h3>
              <p className="mt-4 max-w-[46rem] font-serif text-[clamp(1.5rem,1.2rem+1.3vw,2.25rem)] leading-[1.32] font-light tracking-[-0.01em] text-pretty text-abyss">
                {text}
              </p>
            </div>
          ))}
        </div>

        <p className="type-small mt-4 text-fathom">{note}</p>
        <p className="type-body mt-2 flex flex-wrap items-center gap-x-8">
          <button
            type="button"
            onClick={() => setOpen((open + 1) % items.length)}
            className={cn("link min-h-11 cursor-pointer font-medium text-abyss", css.next)}
          >
            {next}
          </button>
          <TextLink href={link.href} className="inline-flex min-h-11 items-center font-medium">
            {link.label}
          </TextLink>
        </p>
      </Container>

      <div role="tablist" aria-label={choose} className={css.fleet} onKeyDown={onKey}>
        {items.map(({ id, name }, index) => (
          <button
            key={id}
            ref={(node) => {
              boats.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`boat-${id}`}
            aria-controls={`letter-${id}`}
            aria-selected={index === open}
            tabIndex={index === open ? 0 : -1}
            onClick={() => setOpen(index)}
            className={css.boat}
          >
            <span className={css.hull}>
              <span className={cn("adrift", css.afloat)} style={{ "--adrift": index * 1.3 } as CSSProperties}>
                <PaperBoat />
              </span>
              <span className={css.mirror}>
                <PaperBoat />
              </span>
            </span>
            <span className={css.name}>{name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
