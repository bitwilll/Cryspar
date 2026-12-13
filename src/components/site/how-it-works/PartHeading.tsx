import type { ReactNode } from "react";
import { PartMark } from "@/components/art/how-it-works/PartMarks";
import { Reveal } from "@/components/art/Reveal";
import type { HowItWorksPart } from "@/content/types";

/**
 * The opening of one part of the path: its sign, its title (the same words
 * as its column in the overview), when it happens, and its lede.
 *
 * Without `art`, the lede sits to the right of the title on wide screens, as
 * a SectionHeading's does. With `art`, the lede follows the title and the
 * drawing takes the right-hand side.
 */
export function PartHeading({ part, art }: { part: HowItWorksPart; art?: ReactNode }) {
  const heading = (
    <>
      <Reveal>
        {/* Pulled left so the drawn sign, not its canvas, stands on the text's edge. */}
        <PartMark part={part.id} className="-ml-1.5 lg:size-14" />
      </Reveal>
      <h2 id={`${part.id}-title`} className="type-h2 mt-6 max-w-[16ch]">
        {part.title}
      </h2>
      <p className="type-label mt-3 text-fathom">{part.window}</p>
    </>
  );

  if (art) {
    return (
      <div className="grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          {heading}
          <p className="type-lede mt-8 max-w-[34rem] text-fathom">{part.lede}</p>
        </div>
        <div className="max-w-[24rem] sm:max-w-[28rem] lg:col-span-5 lg:col-start-8 lg:max-w-none">
          {art}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-6">{heading}</div>
      <p className="type-lede max-w-[36rem] text-fathom lg:col-span-5 lg:col-start-8">
        {part.lede}
      </p>
    </div>
  );
}
