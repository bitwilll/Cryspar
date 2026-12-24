import type { CSSProperties } from "react";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { ButtonLink, Container, TextLink } from "@/components/ui";
import { site } from "@/content";
import { beginLink } from "@/server/begin";
import { HomeMarks } from "./home/parts";
import { MotionToggle } from "./MotionToggle";

/**
 * The first screen: the words in the sky, the low sun, and the glass figure
 * standing on the horizon beside them, over live water (SeaScene). The figure
 * keeps clear of the words: on wide screens it stands to the right of the
 * headline, on phones on the horizon under the buttons, in room made for it.
 *
 * On wide screens the words need about 43rem. The sea takes what is left of
 * the screen under them, so that its line of text and the pause control are in
 * sight at once on a laptop too.
 */
export function Hero() {
  const { hero } = site;
  const begin = beginLink();

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate [--sea-h:clamp(11rem,27svh,19rem)] xl:[--sea-h:clamp(11rem,calc(100svh-43.25rem),min(27svh,19rem))]"
    >
      <SeaScene figure="right" className="absolute inset-0" />

      <div className="relative flex min-h-[max(36rem,calc(100svh-var(--sea-h)))] flex-col justify-end pt-[calc(var(--header-h)+2.25rem)] pb-38 min-[33rem]:pb-50 md:pt-[calc(var(--header-h)+3rem)] md:pb-28 lg:pb-14">
        <Container>
          <h1 id="hero-title" className="type-display text-abyss">
            {hero.titleLines.map((line, index) => (
              <span key={line} className="rise block" style={{ "--i": index } as CSSProperties}>
                {line}{" "}
              </span>
            ))}
          </h1>

          <p
            className="rise type-lede mt-7 max-w-[35rem] text-abyss/90"
            style={{ "--i": 3.4 } as CSSProperties}
          >
            {hero.lede}
          </p>

          <div
            className="rise mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            style={{ "--i": 4.4 } as CSSProperties}
          >
            <ButtonLink href={site.consultation.href}>{hero.primary}</ButtonLink>
            <TextLink href={begin.href} className="inline-flex min-h-11 items-center font-medium">
              {begin.label}
            </TextLink>
          </div>
        </Container>
      </div>

      {/*
       * The sea band holds one true line of hope, with its source, numbered
       * from the home page's source list like every other mark on the page.
       */}
      <div className="relative flex h-(--sea-h) items-center">
        <Container>
          <p
            className="rise max-w-[25rem] font-serif text-[1.1875rem] leading-[1.45] font-light text-abyss italic sm:text-[1.3125rem]"
            style={{ "--i": 6 } as CSSProperties}
          >
            {hero.band.lines.map((line, index) => (
              <span key={line} className="block">
                {line}
                {index === hero.band.lines.length - 1 ? (
                  <span className="not-italic">
                    <HomeMarks ids={[...hero.band.sourceIds]} />
                  </span>
                ) : null}
              </span>
            ))}
          </p>
        </Container>
      </div>

      <MotionToggle />
    </section>
  );
}
