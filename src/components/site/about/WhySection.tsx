import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, TextLink } from "@/components/ui";
import { about } from "@/content";
import type { AboutParagraph } from "@/content/types";

/**
 * Why Cryspar exists, in three short paragraphs: what people want, the
 * evidence that makes the possibility reasonable, and the work of keeping it
 * open. On wide screens the heading runs across the top and the paragraphs
 * start together under it: the first, set as a lede, on the left; the
 * evidence and the work on the right, so the page reads left to right in
 * order. Citation marks point to this page's own source list.
 */
export function WhySection() {
  const { why, sources } = about;
  const [want, ...rest] = why.paragraphs;

  const marks = (paragraph: AboutParagraph) => (
    <SourceMarks ids={paragraph.sourceIds} sources={sources} basePath="/about" />
  );

  return (
    <Section id="why" aria-labelledby="why-title">
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12 lg:gap-y-14">
        <h2 id="why-title" className="type-h2 max-w-[22ch] lg:col-span-8">
          {why.title}
        </h2>
        <p className="type-lede max-w-[34rem] text-abyss lg:col-span-5">
          {want.text}
          {marks(want)}
        </p>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="prose-flow type-body max-w-[38rem] text-abyss/90">
            {rest.map((paragraph) => (
              <p key={paragraph.text}>
                {paragraph.text}
                {marks(paragraph)}
              </p>
            ))}
          </div>
          <p className="mt-8">
            <TextLink href={why.link.href} className="font-medium text-abyss">
              {why.link.label}
            </TextLink>
          </p>
        </div>
      </div>
    </Section>
  );
}
