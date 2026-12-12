import { LetterForward } from "@/components/art/legacy/LetterForward";
import { OnePlanTwoBranches } from "@/components/art/legacy/OnePlanTwoBranches";
import { Reveal } from "@/components/art/Reveal";
import { Faq } from "@/components/site/Faq";
import {
  ContinuityColumns,
  InstrumentList,
  OutcomeList,
  PlanSteps,
  WhoHoldsWhat,
} from "@/components/site/LegacyParts";
import { ClosingCall, Disclosure, PageIntro, SourceList } from "@/components/site/PageParts";
import { ButtonLink, Section, SectionHeading, buttonStyles } from "@/components/ui";
import { legacy } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Legacy planning",
  description:
    "Wills, directives, non-custodial Bitcoin inheritance with BitWill, and a revival reserve: a plan for the people you love now, and for the future you hope to see.",
  path: "/legacy",
});

export default function LegacyPage() {
  const { bitwill, continuity, letters } = legacy;

  return (
    <>
      <PageIntro
        title={legacy.intro.title}
        lede={legacy.intro.lede}
        art={<OnePlanTwoBranches play className="lg:w-[22rem] xl:w-[28rem]" />}
      >
        <p className="type-small text-fathom">
          Bitcoin inheritance is delivered in partnership with{" "}
          <a href="https://bitwill.com" target="_blank" rel="noopener noreferrer" className="link text-abyss">
            BitWill
          </a>
          , a non-custodial inheritance firm operating since 2018.
        </p>
      </PageIntro>

      {/*
       * The two kinds of continuity open the section; the legal reasoning
       * behind them follows, for the reader and for their counsel.
       */}
      <Section id="premise" aria-labelledby="premise-title">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12">
          <h2 id="premise-title" className="type-h2 lg:col-span-5">
            Why a legacy plan has two parts
          </h2>
          <p className="type-lede max-w-[36rem] text-fathom lg:col-span-6 lg:col-start-7 lg:pt-2">
            {continuity.lede}
          </p>
        </div>
        <ContinuityColumns now={continuity.now} open={continuity.open} className="mt-14 lg:mt-20" />
        <div className="mt-16 grid gap-x-10 gap-y-6 lg:mt-24 lg:grid-cols-12">
          <h3 className="type-h3 lg:col-span-5">Where the law stands</h3>
          <div className="prose-flow type-body max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7">
            {legacy.premise.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </Section>

      <Section id="instruments" aria-labelledby="instruments-title" rule>
        <SectionHeading id="instruments-title" title="The four parts of a plan">
          Each part has a clear keeper, and none of them is asked to hold more than it should.
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <InstrumentList instruments={legacy.instruments} detailed />
        </div>
        <WhoHoldsWhat className="mt-16 lg:mt-24" />
      </Section>

      <Section id="bitwill" aria-labelledby="bitwill-title">
        <div className="glass rounded-[1.75rem] p-7 sm:p-12 lg:p-16">
          <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="bitwill-title" className="type-h2">
                {bitwill.title}
              </h2>
              <p className="type-lede mt-6 text-fathom">{bitwill.lede}</p>
              <a
                href="https://bitwill.com"
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ variant: "quiet", className: "mt-9" })}
              >
                Visit bitwill.com
              </a>
            </div>
            <ul className="lg:col-span-6 lg:col-start-7">
              {bitwill.principles.map((principle) => (
                <li
                  key={principle.title}
                  className="border-t border-abyss/12 py-6 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <h3 className="type-h4">{principle.title}</h3>
                  <p className="type-body mt-2 text-fathom">{principle.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <h3 className="type-h3 mt-14 border-t border-abyss/12 pt-10 lg:mt-20 lg:pt-14">
            How the plan is made
          </h3>
          <PlanSteps steps={bitwill.steps} />
        </div>
      </Section>

      <Section id="outcomes" aria-labelledby="outcomes-title" rule>
        <SectionHeading id="outcomes-title" title="A plan that holds, whatever comes">
          Built to work in every case, starting with the people you love.
        </SectionHeading>
        <OutcomeList outcomes={legacy.outcomes} />
      </Section>

      {/*
       * Letters: the one thing on this page a visitor can do today, in the
       * portal preview. The drawing stands first on wide screens; the words
       * come first everywhere else, and first for assistive technology.
       */}
      <Section id="letters" aria-labelledby="letters-title" rule>
        <div className="grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1">
            <h2 id="letters-title" className="type-h2 max-w-[18ch]">
              {letters.title}
            </h2>
            <p className="type-lede mt-6 max-w-[34rem] text-fathom">{letters.body}</p>
            <ButtonLink href="/dashboard/letters" variant="quiet" className="mt-9">
              {letters.action}
            </ButtonLink>
            <p className="type-small mt-4 max-w-[34rem] text-fathom">{letters.note}</p>
          </div>
          <Reveal className="max-w-[24rem] sm:max-w-[28rem] lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:max-w-none">
            <LetterForward />
          </Reveal>
        </div>
      </Section>

      <Section id="questions" aria-labelledby="questions-title" rule>
        <div className="grid gap-10 lg:grid-cols-12">
          <h2 id="questions-title" className="type-h2 lg:col-span-4">
            Questions your lawyer will ask
          </h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={legacy.faq} />
            <div className="mt-14">
              <Disclosure>{legacy.disclosure}</Disclosure>
            </div>
          </div>
        </div>
      </Section>

      {legacy.sources.length > 0 ? (
        <Section id="sources" aria-labelledby="sources-title" rule>
          <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
            <h2 id="sources-title" className="type-h2 lg:col-span-4">
              Sources
            </h2>
            <div className="lg:col-span-7 lg:col-start-6">
              <SourceList sources={legacy.sources} />
            </div>
          </div>
        </Section>
      ) : null}

      <ClosingCall />
    </>
  );
}
