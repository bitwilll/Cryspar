import type { CSSProperties } from "react";
import { HeroFigure } from "@/components/art/home/HeroFigure";
import { HeroSky } from "@/components/art/home/HeroSky";
import { ButtonLink, Container, TextLink } from "@/components/ui";
import { site } from "@/content";
import { HomeMarks } from "./home/parts";
import { MotionToggle } from "./MotionToggle";

/* A small seeded generator: the water must be identical on server and client. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 100) / 100;

const SUN_X = 66;

/** Light on still water: short and dense at the horizon, long and sparse near the shore. */
const glints = (() => {
  const random = seeded(196);
  return Array.from({ length: 58 }, (_, index) => {
    const depth = Math.pow(random(), 1.7);
    const spread = 5 + depth * 44;
    const offset = (random() - 0.5) * spread;
    const nearness = 1 - Math.abs(offset) / (spread / 2);
    const peak = 0.28 + nearness * 0.62;
    const duration = 5 + random() * 8;
    return {
      key: index,
      style: {
        left: `${round(SUN_X + offset)}%`,
        top: `${round(1.5 + depth * 84)}%`,
        width: `${round(1.4 + depth * 9 + random() * 3)}%`,
        height: `${round(1 + depth * 2.2)}px`,
        "--o-max": round(peak),
        "--o-min": round(peak * 0.22),
        "--dur": `${round(duration)}s`,
        "--delay": `${round(-random() * duration)}s`,
        "--drift": `${round((random() - 0.5) * 1.4)}rem`,
      } as CSSProperties,
    };
  });
})();

function Horizon() {
  return (
    <div className="horizon" aria-hidden="true">
      <div className="horizon-sky" />
      <div className="horizon-glow" />
      <div className="horizon-sea">
        {glints.map((glint) => (
          <span key={glint.key} className="glint" style={glint.style} />
        ))}
      </div>
      <HeroSky />
      <div className="horizon-line" />
      <HeroFigure />
    </div>
  );
}

export function Hero() {
  const { hero } = site;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate [--sea-h:clamp(11rem,27svh,19rem)]"
    >
      <Horizon />

      <div className="relative flex min-h-[max(36rem,calc(100svh-var(--sea-h)))] flex-col justify-end pt-[calc(var(--header-h)+3rem)] pb-14">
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
            <TextLink href={hero.secondary.href} className="font-medium">
              {hero.secondary.label}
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
