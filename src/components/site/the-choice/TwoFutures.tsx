import type { CSSProperties } from "react";
import { Reveal } from "@/components/art/Reveal";
import { Container, TextLink } from "@/components/ui";
import { theChoice } from "@/content";
import { cn } from "@/lib/cn";
import styles from "./TwoFutures.module.css";

/** A line that draws itself after `order` others. */
function Line({ d, order }: { d: string; order: number }) {
  return (
    <path d={d} pathLength={1} className="art-draw" style={{ "--art-i": order } as CSSProperties} />
  );
}

/**
 * What the two futures share, on lines that run on past the page, and under
 * them the one line that differs: it comes to a full stop, or it goes on into
 * the light. Every word is beside the drawing, so the drawing has no name.
 */
export function TwoFutures() {
  const { title, lede, either, never, open, reserve, link, life } = theChoice.futures;

  return (
    <section id="two-futures" aria-labelledby="futures-title" className="pt-20 sm:pt-24 lg:pt-28">
      <Container>
        <div className="grid gap-x-10 gap-y-5 lg:grid-cols-12 lg:items-end">
          <h2 id="futures-title" className="type-h2 lg:col-span-7">
            {title}
          </h2>
          <p className="type-lede max-w-[24.5rem] text-fathom lg:col-span-5">{lede}</p>
        </div>
        <h3 className="type-h3 mt-12 text-[1.75rem] lg:mt-16">{either.heading}</h3>
      </Container>

      <Reveal className={cn(styles.lines, "mt-1")}>
        <ul>
          {either.lines.map((line) => (
            <li key={line} className={styles.line}>
              {line}
            </li>
          ))}
        </ul>
        <svg viewBox="0 0 390 144" className={cn(styles.fork, styles.narrow)} aria-hidden="true">
          <Line order={1} d="M0 104 H204" />
          <Line order={5} d="M58 104 C140 104 190 40 420 22" />
          <circle cx="207" cy="104" r="4.5" className="art-fade fill-tide stroke-none" style={{ "--art-i": 9 } as CSSProperties} />
        </svg>
        <svg viewBox="0 0 1296 256" preserveAspectRatio="xMinYMid slice" className={cn(styles.fork, styles.wide)} aria-hidden="true">
          <Line order={1} d="M0 216 H470" />
          <Line order={5} d="M120 216 C470 216 700 96 2200 -150" />
          <circle cx="474" cy="216" r="7" className="art-fade fill-tide stroke-none" style={{ "--art-i": 9 } as CSSProperties} />
        </svg>
      </Reveal>

      {/* Positioned, so that the words stand before the light and not under it. */}
      <Container className="relative">
        <div className="mt-2 grid gap-x-10 gap-y-12 lg:mt-0 lg:grid-cols-12 lg:gap-y-14">
          <div className="lg:col-span-5">
            <h3 className="type-h3 text-[1.75rem]">{never.heading}</h3>
            <p className="type-lede mt-3 max-w-[30rem] text-fathom">{never.body}</p>
          </div>
          <div className="lg:col-span-5 lg:col-start-7">
            <h3 className="type-h3 text-[1.75rem]">{open.heading}</h3>
            <p className="type-lede mt-3 max-w-[30rem] text-fathom">{open.body}</p>
          </div>
          <p className="type-small max-w-[26rem] text-fathom max-lg:-mt-6 lg:col-span-5 lg:col-start-7 lg:row-start-2 lg:self-end lg:pb-1">
            {reserve}{" "}
            <TextLink href={link.href} className="font-medium text-abyss">
              {link.label}
            </TextLink>
            .
          </p>
          <p
            id="arranged-in-life"
            className="scroll-mt-32 font-serif text-[clamp(1.625rem,1.2rem+1.6vw,2.25rem)] leading-[1.2] font-light tracking-[-0.012em] text-balance lg:col-span-6 lg:col-start-1 lg:row-start-2"
          >
            {life}
          </p>
        </div>
      </Container>
    </section>
  );
}
