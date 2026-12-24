import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/art/Reveal";
import egg from "@/components/art/hope/glass/egg.webp";
import kidney from "@/components/art/hope/glass/kidney.webp";
import tissue from "@/components/art/hope/glass/tissue.webp";
import worm from "@/components/art/hope/glass/worm.webp";
import { Section } from "@/components/ui";
import { hope } from "@/content";
import type { HopeKept } from "@/content/types";
import { cn } from "@/lib/cn";
import css from "./ColdSection.module.css";
import { HopeMarks } from "./parts";

const mm = (value: number) => ({ "--mm-tall": value }) as CSSProperties;

/** What a lens shows of the three that are too small to see. */
const SEEN: Partial<Record<HopeKept["id"], StaticImageData>> = { egg, worm, tissue };

/**
 * The thing itself, at the scale of everything else in the section. The first
 * three all but vanish at it, so each has a lens: two lines run from where it
 * lies to what the lens shows.
 */
function Drawn({ id, mm: size }: Pick<HopeKept, "id" | "mm">) {
  const seen = SEEN[id];
  if (!seen) {
    return (
      <Image src={kidney} alt="" sizes="(min-width: 64rem) 8rem, 4rem" className={css.kidney} style={mm(size)} draggable={false} />
    );
  }
  return (
    <span className={css.finder}>
      <svg viewBox="0 0 144 136" fill="none" className={css.lens}>
        <path d="M10 126 26.2 47.9A59 59 0 0 0 89.4 118.8Z" className={cn(css.rays, "art-fade")} />
        <path pathLength={1} d="M10 126 26.2 47.9" className="art-draw" />
        <path pathLength={1} d="M10 126 89.4 118.8" className="art-draw" />
        <circle cx="84" cy="60" r="59" className={css.glass} />
      </svg>
      <Image src={seen} alt="" sizes="(min-width: 64rem) 7rem, 4rem" className={cn(css.seen, "art-fade")} draggable={false} />
      <svg viewBox="0 0 20 20" className={css.true} style={mm(size)} fill="none">
        {id === "worm" ? (
          <path d="M1 9.5c2-5 5-5 7 0s4 7 7 4 3-7 4-10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        ) : (
          <circle cx="10" cy="10" r="10" fill="currentColor" />
        )}
      </svg>
    </span>
  );
}

/**
 * What has already been to deep cold and come back working, smallest first and
 * all to one scale: `--mm` in the stylesheet is the size of a millimeter.
 */
export function ColdSection() {
  const { anchor, title, lede, items, whole } = hope.cold;
  const small = items.slice(0, -1);
  const large = items[items.length - 1];

  return (
    <Section id={anchor} aria-labelledby="cold-title" className={css.scale}>
      <div className="grid gap-x-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="cold-title" className="type-h1 max-w-[12ch]">
            {title}
          </h2>
          <p className="type-lede mt-6 max-w-[31rem] text-fathom">{lede}</p>

          <ol className="mt-10 lg:mt-12">
            {small.map((item) => (
              <li key={item.id} className={css.row}>
                <span aria-hidden="true">
                  <Reveal as="span" className="grid w-full justify-items-center">
                    <Drawn id={item.id} mm={item.mm} />
                  </Reveal>
                </span>
                <Words item={item} />
              </li>
            ))}
          </ol>
        </div>

        <figure className={cn("lg:col-span-6", css.large)}>
          <Image
            src={kidney}
            alt="A kidney in clear glass, with its vessels branching through it in white."
            sizes="(min-width: 64rem) 34rem, 17rem"
            className={css.kidney}
            style={mm(large.mm)}
            draggable={false}
          />
          <figcaption>
            <Words item={large} />
          </figcaption>
        </figure>
      </div>

      <p className={css.whole}>{whole}</p>
    </Section>
  );
}

function Words({ item }: { item: HopeKept }) {
  return (
    <div>
      <p className={css.name}>
        {item.name} <span className={css.size}>{item.size}</span>
      </p>
      <p className="type-body mt-1.5 max-w-[27rem] text-fathom">
        {item.text}
        <HopeMarks ids={item.sourceIds} />
        {item.scope ? <span className="mt-1 block type-small">{item.scope}</span> : null}
      </p>
    </div>
  );
}
