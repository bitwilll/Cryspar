import type { CSSProperties, ReactNode } from "react";
import { Glass, glass, type GlassName } from "@/components/art/glass/Glass";
import type { SeaPoint } from "@/components/art/sea/LiveSea";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Container } from "@/components/ui";
import type { Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { SourceMarks } from "./SourceMarks";

/*
 * The parts the public pages are built from. Each page is one visit to the
 * same shore: it opens on still water with one glass object standing on it,
 * goes below the surface at most once, and ends in light (ClosingCall).
 */

/** Where the words of an opening end on a wide screen: the column of its lede, and a little air. */
const WORDS_END = "(max(3rem, 50vw - 36rem) + 37.5rem)";

/** The family stands in the middle of its picture, and fills a little more than half of it. */
const FILLS: Partial<Record<GlassName, number>> = { family: 0.55 };

/** How much of its width, from the left, an object leaves open above it for the flock. */
const SKY: Partial<Record<GlassName, number>> = { "cell-dividing": 0.36 };

/**
 * How large an object stands in an opening, and where its middle is, unless
 * the page says otherwise: as tall as the sky under the header allows, never
 * wider than what the words leave, and never behind them. The flock flies in
 * the open sky between the two.
 */
function standingRoom(name: GlassName, sunX: number) {
  const breadth = ((glass[name].width / glass[name].height) * (FILLS[name] ?? 1)).toFixed(3);
  return {
    tall: `min(50svh, 28.5rem, (100vw - 1rem - ${WORDS_END}) / ${breadth})`,
    middle: `max(${WORDS_END} + var(--object-tall) * ${breadth} / 2, 50% + min(24vw, 24rem))`,
    flock: `calc(var(--object-x) - var(--object-tall) * ${breadth} * ${(0.5 - (SKY[name] ?? 0)).toFixed(2)} - 9.25rem - ${sunX * 100}%)`,
  };
}

/**
 * The opening of an inner page: the title in the sky, and the page's own
 * glass object standing on the sea beside it, mirrored in the water. On
 * phones the object stands under the words, in room made for it.
 *
 * `light` is the moment of the morning, from first light (0) to risen (1):
 * cooler pages open early, hopeful ones later.
 */
export function PageOpening({
  title,
  lede,
  object,
  light = 0.3,
  sunX = 0.6,
  mark,
  lights,
  low = false,
  children,
}: {
  title: string;
  lede: string;
  /**
   * Its height is a CSS length for wide screens; left out, it takes the room
   * there is. x: where its middle stands on wide screens, for an object much
   * wider than it is tall; phoneX: the same on phones.
   */
  object?: { name: GlassName; height?: string; phone?: string; x?: string; phoneX?: string };
  light?: number;
  sunX?: number;
  /** The source marks of a lede that states a fact. */
  mark?: ReactNode;
  /** Small steady lights on the water. */
  lights?: ReadonlyArray<SeaPoint>;
  /** A shorter opening, for a page whose text should begin at once. */
  low?: boolean;
  /** Buttons or links under the lede. */
  children?: ReactNode;
}) {
  const room = object ? standingRoom(object.name, sunX) : null;

  return (
    <header
      className={cn(
        "relative isolate [--sea-h:clamp(6rem,17svh,10.5rem)]",
        "[--figure-h:var(--object-phone)] [--figure-x:var(--object-phone-x)] lg:[--figure-h:var(--object-tall)] lg:[--figure-x:var(--object-x)]",
        // Between a tablet and a laptop there is no open sky beside the words.
        object && "lg:max-xl:[&_.sea-birds]:hidden xl:[--birds-x:var(--flock-x)] xl:[--birds-y:calc(100%-13rem)]",
      )}
      style={
        {
          "--object-tall": object?.height ?? room?.tall,
          "--object-phone": object?.phone ?? "13.5rem",
          "--object-x": object?.x ?? room?.middle,
          "--object-phone-x": object?.phoneX ?? "62%",
          "--flock-x": room?.flock,
        } as CSSProperties
      }
    >
      <SeaScene
        className="absolute inset-0"
        sunX={sunX}
        sunLift={light}
        warmth={light}
        lights={lights}
        birds={light > 0.45}
        figure={object ? { name: object.name } : false}
      />
      <Container
        className={cn(
          // On a phone every page's title starts at the same height, with or without an object under it.
          "relative flex flex-col pt-[calc(var(--header-h)+3rem)] lg:justify-center lg:pt-[calc(var(--header-h)+2rem)]",
          !low && "min-h-[min(44rem,84svh)]",
          object
            ? "pb-[calc(var(--sea-h)+var(--object-phone)+2.5rem)] lg:pb-[calc(var(--sea-h)+2rem)]"
            : "pb-[calc(var(--sea-h)+2.5rem)]",
        )}
      >
        <div className={object ? "lg:max-w-[40rem]" : "max-w-[52rem]"}>
          <h1 className="type-h1 text-abyss">{title}</h1>
          <p className="type-lede mt-7 max-w-[36rem] text-abyss/90">
            {lede}
            {mark}
          </p>
          {children ? (
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">{children}</div>
          ) : null}
        </div>
      </Container>
    </header>
  );
}

/** One sentence worth the whole width. At most one on a page. `after` is where it leads, if it leads anywhere. */
export function Statement({ id, after, children }: { id?: string; after?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="py-24 sm:py-32 lg:py-44">
      <Container>
        <p className="max-w-[24ch] font-serif text-[clamp(2.125rem,1.3rem+3.4vw,4rem)] leading-[1.12] font-light tracking-[-0.02em] text-balance text-abyss">
          {children}
        </p>
        {after ? <p className="type-lede mt-8 lg:mt-10">{after}</p> : null}
      </Container>
    </section>
  );
}

/**
 * Below the surface: dark water with light coming down through it, the full
 * width of the window. The one place on a page where the glass glows. At most
 * one on a page; text on it is white or sky.
 */
export function Deep({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className="on-deep relative isolate overflow-hidden bg-linear-to-b from-tide via-abyss via-45% to-trench text-white"
    >
      <SeaScene tone="deep" sunX={0.62} className="absolute inset-x-0 top-0 h-[min(46rem,100%)]" />
      <Container className={cn("relative py-24 sm:py-28 lg:py-36", className)}>{children}</Container>
    </section>
  );
}

/**
 * Words on one side, one large glass object on the other, no box around
 * either. The object is as tall as the text or taller, and may run past the
 * column towards the edge of the page.
 */
export function Split({
  glass,
  alt,
  side = "right",
  adrift = false,
  className,
  children,
}: {
  glass: GlassName;
  /** What the picture says, when it says something the words do not. */
  alt?: string;
  side?: "left" | "right";
  /** For something that floats, and does not stand. */
  adrift?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid items-center gap-x-10 gap-y-14 lg:grid-cols-12", className)}>
      <div className={cn("lg:col-span-5", side === "left" && "lg:order-2 lg:col-start-8")}>
        {children}
      </div>
      <div
        className={cn(
          "mx-auto w-full max-w-[26rem] lg:max-w-none",
          side === "right" ? "lg:col-span-6 lg:col-start-7 lg:-mr-10" : "lg:order-1 lg:col-span-6 lg:-ml-10",
        )}
      >
        <Glass
          name={glass}
          alt={alt}
          sizes="(min-width: 64rem) 42rem, 26rem"
          className={cn("mx-auto max-h-[30rem] object-contain lg:max-h-[38rem]", adrift && "adrift")}
        />
      </div>
    </div>
  );
}

export type Fact = {
  id: string;
  /** The year or the quantity the sentence turns on, set large beside it. */
  figure: string;
  /** One sentence that could be a headline. */
  text: string;
  /** Species, scale, or "preprint": a few words under the sentence. */
  scope?: string;
  sourceIds: string[];
};

/**
 * Facts as headlines: a year or a quantity, and one true sentence. The
 * sentence does the persuading, so nothing is wrapped around it. `large` is
 * for figures that carry the section by themselves.
 */
export function Facts({
  items,
  sources,
  basePath = "",
  large = false,
}: {
  items: ReadonlyArray<Fact>;
  /** The numbered source list of the page. */
  sources: Source[];
  basePath?: string;
  large?: boolean;
}) {
  return (
    <ol className="border-b border-abyss/14">
      {items.map(({ id, figure, text, scope, sourceIds }) => (
        <li
          key={id}
          className={cn(
            "grid gap-x-10 gap-y-3 border-t border-abyss/14 lg:grid-cols-12",
            large ? "py-8 lg:items-center lg:py-10" : "py-9 lg:py-12",
          )}
        >
          <p
            className={cn(
              "type-figure text-tide",
              large
                ? "text-[clamp(3.5rem,1.6rem+7vw,8rem)] leading-[0.95] tracking-[-0.035em] lg:col-span-7"
                : "text-[clamp(1.75rem,1.4rem+1.4vw,2.625rem)] leading-[1.15] lg:col-span-3",
            )}
          >
            {figure}
          </p>
          <div className={large ? "lg:col-span-5" : "lg:col-span-8 lg:col-start-5"}>
            <p
              className={cn(
                "font-serif leading-[1.2] font-light tracking-[-0.012em] text-balance text-abyss",
                large ? "text-[clamp(1.5rem,1.3rem+0.8vw,2rem)]" : "text-[clamp(1.5rem,1.2rem+1.4vw,2.375rem)]",
              )}
            >
              {text}
              <SourceMarks ids={sourceIds} sources={sources} basePath={basePath} />
            </p>
            {scope ? <p className="type-small mt-3 text-fathom">{scope}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
