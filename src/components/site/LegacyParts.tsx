import { HandOver } from "@/components/art/legacy/HandOver";
import { Reserve } from "@/components/art/legacy/Reserve";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Container, Section, SectionHeading, TextLink } from "@/components/ui";
import type { LegacyContent, LegacyFaqItem, Source } from "@/content/types";
import { beginLink } from "@/server/begin";
import { Faq } from "./Faq";
import { Disclosure } from "./PageParts";
import { Facts } from "./Sections";
import { SourceMarks } from "./SourceMarks";

/*
 * The sections of /legacy, in the order of the page. They render legacy.ts and
 * nothing else.
 */

const PATH = "/legacy";

/** Who keeps what: one paragraph the width of the page, whose first sentence is its heading. */
export function Keepers({ keepers }: { keepers: LegacyContent["keepers"] }) {
  return (
    <section aria-labelledby="keepers-title" className="pt-24 pb-10 sm:pt-28 lg:pt-36 lg:pb-14">
      <Container>
        <div className="max-w-[62rem] font-serif text-[clamp(1.875rem,1.3rem+2.4vw,3.25rem)] leading-[1.2] font-light tracking-[-0.016em] text-pretty">
          <h2 id="keepers-title" className="inline text-abyss">
            {keepers.title}
          </h2>{" "}
          <p className="inline text-tide">{keepers.body}</p>
        </div>
      </Container>
    </section>
  );
}

/** Bitcoin with BitWill: why a will is not enough, and how the hand-over runs. */
export function BitcoinSection({
  bitwill,
  sources,
}: {
  bitwill: LegacyContent["bitwill"];
  sources: Source[];
}) {
  const { line } = bitwill;
  return (
    <section id="bitwill" aria-labelledby="bitwill-title" className="overflow-x-clip py-20 sm:py-24 lg:py-32">
      <Container>
        <SectionHeading id="bitwill-title" title={bitwill.title}>
          <p>
            {bitwill.body.map(({ text, sourceIds }, index) => (
              <span key={text}>
                {index > 0 ? " " : null}
                {text}
                <SourceMarks ids={sourceIds} sources={sources} basePath={PATH} />
              </span>
            ))}
          </p>
        </SectionHeading>
      </Container>

      <HandOver className="mt-14 lg:mt-20" />

      <Container className="relative">
        <p className="-mt-6 font-serif text-[1.5rem] leading-[1.32] text-abyss xl:-mt-14 xl:grid xl:grid-cols-[14.5rem_20.5rem_15rem_1fr] xl:gap-x-6 xl:text-[1.625rem]">
          <span>{line.sign} </span>
          <span>{line.check} </span>
          <span>{line.quiet} </span>
          <span>{line.reach}</span>
        </p>

        <div className="mt-16 grid gap-x-10 gap-y-8 lg:mt-24 lg:grid-cols-12">
          <p className="type-h3 max-w-[30rem] text-pretty text-abyss lg:col-span-5">{bitwill.keys}</p>
          <div className="max-w-[38rem] lg:col-span-6 lg:col-start-7">
            <p className="type-body text-fathom">
              {bitwill.design.text}
              <SourceMarks ids={bitwill.design.sourceIds} sources={sources} basePath={PATH} />
            </p>
            <p className="type-body mt-5 text-fathom">{bitwill.included}</p>
            <TextLink href={bitwill.link.href} external className="mt-4 inline-flex min-h-11 items-center font-medium">
              {bitwill.link.label}
            </TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** The revival reserve: the line you draw, and what happens on either side of it. */
export function ReserveSection({ reserve }: { reserve: LegacyContent["reserve"] }) {
  const begin = beginLink();
  return (
    <Reserve
      id="reserve"
      labelledBy="reserve-title"
      picture={reserve.picture}
      sea={<SeaScene tone="deep" sunX={0.56} className="absolute inset-x-0 top-0 h-[52rem]" />}
      words={
        <Container>
          <div className="lg:max-w-[min(28.5rem,40%)]">
            <h2 id="reserve-title" className="type-h2 text-abyss">
              {reserve.title}
            </h2>
            <p className="type-lede mt-6 max-w-[34rem] text-balance text-fathom">{reserve.body}</p>
          </div>
        </Container>
      }
    >
      <div id="outcomes" className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
        {reserve.outcomes.map(({ title, body }) => (
          <div key={title}>
            <h3 className="font-serif text-[1.75rem] leading-[1.18] font-light tracking-[-0.01em] text-balance lg:text-[2.125rem]">
              {title}
            </h3>
            <p className="type-lede mt-4 max-w-[30rem] text-balance text-sky">{body}</p>
          </div>
        ))}
      </div>
      <p className="type-body mt-16 max-w-[40rem] text-sky lg:mt-24">
        {reserve.included} {reserve.begin}{" "}
        <TextLink href={begin.href} className="font-medium text-white">
          {begin.label}
        </TextLink>
      </p>
    </Reserve>
  );
}

/** What the law does today, as headlines. */
export function LawSection({ law, sources }: { law: LegacyContent["law"]; sources: Source[] }) {
  return (
    <Section id="law" aria-labelledby="law-title">
      <SectionHeading id="law-title" title={law.title}>
        {law.lede}
      </SectionHeading>
      <div className="mt-14 lg:mt-20">
        <Facts items={law.facts} sources={sources} basePath={PATH} />
      </div>
    </Section>
  );
}

/** What a family and a lawyer will ask, and the page's own advice note. */
export function QuestionsSection({ legacy }: { legacy: LegacyContent }) {
  const { questions, companies, faq, sources, disclosure } = legacy;
  const shown: LegacyFaqItem[] = questions.onPage.flatMap((q) => faq.filter((item) => item.q === q));

  return (
    <Section id="questions" aria-labelledby="questions-title" className="pt-0 sm:pt-0 lg:pt-0">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <h2 id="questions-title" className="type-h2 lg:col-span-5">
          {questions.title}
        </h2>
        <div className="lg:col-span-7 lg:row-span-2">
          <Faq items={[...shown, companies]} sources={sources} basePath={PATH} />
          <TextLink href={questions.link.href} className="mt-6 inline-flex min-h-11 items-center font-medium">
            {questions.link.label}
          </TextLink>
        </div>
        <div className="lg:col-span-4">
          <Disclosure>{disclosure}</Disclosure>
        </div>
      </div>
    </Section>
  );
}
