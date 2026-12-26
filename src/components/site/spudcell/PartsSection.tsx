import type { CSSProperties } from "react";
import { Glass, type GlassName } from "@/components/art/glass/Glass";
import { Section, SectionHeading } from "@/components/ui";
import { spudcell } from "@/content";
import { Marks } from "./parts";

/**
 * What the cell is made of, loose, before it is put together: four things in
 * glass, each with its name. On phones each stands beside its words.
 */
export function PartsSection() {
  const { title, lede, items } = spudcell.parts;

  return (
    <Section aria-labelledby="parts-title">
      <SectionHeading id="parts-title" title={title}>
        {lede}
      </SectionHeading>
      <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 sm:gap-y-14 lg:mt-16 lg:grid-cols-4 lg:gap-x-10">
        {items.map(({ id, name, text, sourceIds }, index) => (
          <li
            key={id}
            className="grid grid-cols-[min(7rem,33%)_minmax(0,1fr)] items-center gap-x-5 max-[19.49rem]:gap-x-3 sm:block"
            style={{ "--adrift": index } as CSSProperties}
          >
            <Glass
              name={`part-${id}` satisfies GlassName}
              sizes="(min-width: 64rem) 16rem, (min-width: 40rem) 45vw, 7rem"
              className="adrift sm:max-w-[17rem]"
            />
            <div className="sm:mt-6">
              <h3 className="font-serif text-[1.5rem] leading-[1.2] text-balance text-abyss lg:text-[1.625rem]">
                {name}
              </h3>
              <p className="type-body mt-2 text-fathom lg:mt-3">
                {text}
                <Marks ids={sourceIds} />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
