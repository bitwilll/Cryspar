import { LetterForward } from "@/components/art/legacy/LetterForward";
import { OnePlanTwoBranches } from "@/components/art/legacy/OnePlanTwoBranches";
import { Reveal } from "@/components/art/Reveal";
import {
  Cite,
  CompanyCase,
  ContinuityColumns,
  FutureCases,
  InstrumentList,
  MembershipPlans,
  PlanSteps,
  WhoHoldsWhat,
} from "@/components/site/LegacyParts";
import { Faq } from "@/components/site/Faq";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, Disclosure, PageIntro, SourceList } from "@/components/site/PageParts";
import { ButtonLink, Section, SectionHeading, TextLink, buttonStyles } from "@/components/ui";
import { legacy, membership } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Legacy planning",
  description:
    "A plan that provides for the people you love first, with your own counsel and BitWill, and keeps something waiting in case you return, as far as the law allows.",
  path: "/legacy",
});

/**
 * /legacy. The page leads with what the reader wants: the people they love,
 * provided for in either future. Then the law that shapes the plan, the parts
 * and who keeps each one, what each membership puts in place, BitWill, the
 * letters, and the questions a family and a lawyer will ask.
 *
 * Section ids other pages may link to: outcomes, premise, instruments,
 * memberships, bitwill, letters, questions, sources.
 */
export default function LegacyPage() {
  const { futures, continuity, bitwill, byMembership, letters, questions, closing, sources } = legacy;

  /* The comparison rows the page names, in its order. A row renamed on /membership simply drops out. */
  const planRows = byMembership.rows.flatMap((label) =>
    membership.comparison.filter((row) => row.label === label),
  );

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
       * The two futures come first: whichever one comes, the people you love
       * are provided for.
       */}
      <Section id="outcomes" aria-labelledby="outcomes-title">
        <SectionHeading id="outcomes-title" title={futures.title}>
          {futures.lede}
        </SectionHeading>
        <FutureCases cases={futures.cases} sources={sources} className="mt-14 lg:mt-20" />
        <div className="mt-10 grid gap-x-10 gap-y-5 lg:mt-12 lg:grid-cols-12">
          <p className="type-lede max-w-[40rem] text-abyss lg:col-span-7">{futures.note}</p>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-1.5">
            <TextLink href={futures.link.href} className="font-medium">
              {futures.link.label}
            </TextLink>
          </div>
        </div>
      </Section>

      {/*
       * The two kinds of continuity, then the legal reasoning behind them, for
       * the reader and for their counsel.
       */}
      <Section id="premise" aria-labelledby="premise-title" rule>
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12">
          <h2 id="premise-title" className="type-h2 lg:col-span-5">
            {continuity.title}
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
              <p key={paragraph.text}>
                {paragraph.text}
                <Cite ids={paragraph.sourceIds} sources={sources} />
              </p>
            ))}
          </div>
        </div>
      </Section>

      <Section id="instruments" aria-labelledby="instruments-title" rule>
        <SectionHeading id="instruments-title" title={legacy.instrumentsHeading.title}>
          {legacy.instrumentsHeading.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <InstrumentList instruments={legacy.instruments} sources={sources} detailed />
        </div>
        <WhoHoldsWhat className="mt-16 lg:mt-24" />
        <CompanyCase item={legacy.companies} sources={sources} className="mt-16 lg:mt-24" />
      </Section>

      <Section id="memberships" aria-labelledby="memberships-title" rule>
        <SectionHeading id="memberships-title" title={byMembership.title}>
          {byMembership.lede}
        </SectionHeading>
        <MembershipPlans tiers={membership.tiers} rows={planRows} className="mt-14 lg:mt-20" />
        <div className="mt-9 flex flex-wrap gap-x-8 gap-y-3">
          {byMembership.links.map((link) => (
            <TextLink key={link.href} href={link.href} className="font-medium">
              {link.label}
            </TextLink>
          ))}
        </div>
      </Section>

      <Section id="bitwill" aria-labelledby="bitwill-title">
        <div className="glass rounded-[1.75rem] p-7 sm:p-12 lg:p-16">
          <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="bitwill-title" className="type-h2">
                {bitwill.title}
              </h2>
              <p className="type-lede mt-6 text-fathom">
                {bitwill.lede}
                <Cite ids={bitwill.sourceIds} sources={sources} />
              </p>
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

      {/*
       * Letters: the one thing on this page a visitor can do today, in the
       * portal preview, and the conversation that comes before any letter.
       * The drawing stands first on wide screens; the words come first
       * everywhere else, and first for assistive technology.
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
            <div className="mt-10 max-w-[34rem] border-t border-abyss/12 pt-8">
              <p className="type-body text-abyss/90">{letters.family.text}</p>
              <TextLink href={letters.family.link.href} className="mt-3 inline-block font-medium">
                {letters.family.link.label}
              </TextLink>
            </div>
          </div>
          <Reveal className="max-w-[24rem] sm:max-w-[28rem] lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:max-w-none">
            <LetterForward />
          </Reveal>
        </div>
      </Section>

      {/* Consented words from members and their families. Renders nothing until there are some. */}
      <MemberVoices limit={2} />

      <Section id="questions" aria-labelledby="questions-title" rule>
        <div className="grid gap-10 lg:grid-cols-12">
          <h2 id="questions-title" className="type-h2 lg:col-span-4">
            {questions.title}
          </h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={legacy.faq} sources={sources} basePath="/legacy" />
            <TextLink href={questions.link.href} className="mt-8 inline-block font-medium">
              {questions.link.label}
            </TextLink>
            <div className="mt-14">
              <Disclosure>{legacy.disclosure}</Disclosure>
            </div>
          </div>
        </div>
      </Section>

      {sources.length > 0 ? (
        <Section id="sources" aria-labelledby="sources-title" rule>
          <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
            <h2 id="sources-title" className="type-h2 lg:col-span-4">
              Sources
            </h2>
            <div className="lg:col-span-7 lg:col-start-6">
              <SourceList sources={sources} />
            </div>
          </div>
        </Section>
      ) : null}

      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />
    </>
  );
}
