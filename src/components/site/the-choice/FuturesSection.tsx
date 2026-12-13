import { Reveal } from "@/components/art/Reveal";
import { FuturePlate, type Future } from "@/components/art/the-choice/TwoFutures";
import { Section, SectionHeading } from "@/components/ui";
import { theChoice } from "@/content";
import type { ChoiceFuture } from "@/content/types";
import { ChoiceMarks, CloseLine, LinkRow, titleId } from "./parts";

/** One future: its plate, the condition, and what the plan does in it. */
function FutureColumn({ kind, future }: { kind: Future; future: ChoiceFuture }) {
  return (
    <div>
      {/* Each plate is held near its canvas width so the pen stays at 1.5 px; both sit at the top of their column, so the two horizons share one height. */}
      <Reveal>
        <FuturePlate future={kind} className="max-w-[24rem]" />
      </Reveal>
      <h3 className="type-h3 mt-8 text-abyss">{future.title}</h3>
      <ul className="mt-6 space-y-6 border-t border-abyss/14 pt-6">
        {future.items.map((item) => (
          <li key={item.title}>
            <h4 className="type-h4 text-abyss">{item.title}</h4>
            <p className="type-body mt-2 max-w-[32rem] text-fathom">{item.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * What makes the second future worth keeping open: three facts about
 * preservation, each a number set large with its sourced sentence, in the
 * pattern of the figures that open /hope. They are about what the cold
 * already keeps, never about revival, and the link leads to the science.
 */
function Evidence() {
  const { evidence } = theChoice.futures;

  return (
    <div className="mt-16 border-t border-abyss/14 pt-10 lg:mt-20 lg:pt-14">
      <h3 className="type-h4 text-abyss">{evidence.title}</h3>
      <dl className="mt-8 grid gap-x-10 gap-y-9 sm:grid-cols-3 lg:gap-x-16">
        {evidence.figures.map((item) => (
          <div key={item.id}>
            <dt className="type-figure text-[2.25rem] leading-none text-abyss lg:text-[2.75rem]">
              {item.figure}
            </dt>
            <dd className="type-small mt-3.5 max-w-[22rem] text-pretty text-fathom">
              {item.text}
              <ChoiceMarks ids={item.sourceIds} />
            </dd>
          </div>
        ))}
      </dl>
      <LinkRow links={[evidence.link]} className="mt-10 lg:mt-12" />
    </div>
  );
}

/**
 * The asymmetry, the heart of the page. Two futures side by side, each under
 * its own plate: the same shore, the same plan, the same people provided
 * for, and in the second, one more line carried on toward the far horizon.
 * Neither carries a dawn, so neither future is the warmer one. Then the case
 * with no arrangement at all, and the section's one memorable line, which
 * asks for no view on the odds, only openness, and under it the facts
 * that make the second future worth keeping open. Both columns are set in
 * the same type at the same contrast: neither future is the fine print.
 */
export function FuturesSection() {
  const { futures } = theChoice;
  const id = titleId(futures.anchor);

  return (
    <Section id={futures.anchor} aria-labelledby={id}>
      <SectionHeading id={id} title={futures.title}>
        {futures.lede}
      </SectionHeading>

      <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:mt-20 lg:gap-x-16">
        <FutureColumn kind="never" future={futures.never} />
        <FutureColumn kind="open" future={futures.open} />
      </div>

      <div className="mt-16 grid gap-x-10 gap-y-10 border-t border-abyss/14 pt-10 lg:mt-20 lg:grid-cols-12 lg:pt-14">
        <div className="lg:col-span-5">
          <h3 className="type-h4 text-abyss">{futures.without.title}</h3>
          <p className="type-body mt-2 max-w-[30rem] text-fathom">{futures.without.body}</p>
        </div>
        <CloseLine className="lg:col-span-6 lg:col-start-7">{futures.close}</CloseLine>
      </div>

      <Evidence />
    </Section>
  );
}
