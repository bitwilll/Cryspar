import { NextMark, type NextMarkKind } from "@/components/art/hope/NextMarks";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { hope } from "@/content";
import { titleId } from "../HopeParts";

/* Each page keeps its own sign, matched by id, so a reordered list keeps its marks. */
const KIND: Record<string, NextMarkKind> = {
  "the-choice": "choice",
  "how-it-works": "steps",
  families: "family",
};
const FALLBACK: NextMarkKind[] = ["choice", "steps", "family"];

/**
 * 10. From hope to a plan: the end of the case, and three pages that turn
 * it into practice: the choice (/the-choice), every step (/how-it-works) and
 * the family's part (/families). Each page's name is its link, and the whole
 * entry answers to a click, so the target is generous. The sources and the
 * closing invitation follow.
 */
export function NextSection() {
  const { next } = hope;
  const id = titleId(next.anchor);

  return (
    <Section id={next.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={next.title}>
        {next.lede}
      </SectionHeading>

      {/*
       * Each entry opens with a hairline. No rule closes the list: the
       * sources' own rule follows it, and two hairlines would stack.
       */}
      <Reveal as="ul" className="mt-14 grid gap-x-10 lg:mt-20 lg:grid-cols-3">
        {next.items.map((item, index) => (
          <li key={item.id} className="relative border-t border-abyss/14 py-8 lg:py-10">
            <NextMark kind={KIND[item.id] ?? FALLBACK[index % FALLBACK.length]} index={index} />
            <h3 className="type-h3 mt-5">
              {/* The link's area covers the whole entry; its name is the page's name alone. */}
              <TextLink href={item.href} className="after:absolute after:inset-0">
                {item.title}
              </TextLink>
            </h3>
            <p className="type-small mt-3 max-w-[24rem] text-fathom">{item.body}</p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
