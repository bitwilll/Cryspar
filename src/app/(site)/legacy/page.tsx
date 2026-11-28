import { Faq } from "@/components/site/Faq";
import { InstrumentList } from "@/components/site/LegacyParts";
import { ClosingCall, Disclosure, PageIntro, SourceList } from "@/components/site/PageParts";
import { Section, SectionHeading, buttonStyles } from "@/components/ui";
import { legacy } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Legacy planning",
  description:
    "Wills, directives, non-custodial Bitcoin inheritance with BitWill, and a revival reserve: a plan meant to hold whether or not revival ever comes.",
  path: "/legacy",
});

export default function LegacyPage() {
  const { bitwill } = legacy;

  return (
    <>
      <PageIntro title={legacy.intro.title} lede={legacy.intro.lede}>
        <p className="type-small text-fathom">
          Bitcoin inheritance is delivered in partnership with{" "}
          <a href="https://bitwill.com" target="_blank" rel="noopener noreferrer" className="link text-abyss">
            BitWill
          </a>
          , a non-custodial inheritance firm operating since 2018.
        </p>
      </PageIntro>

      <Section id="premise" aria-labelledby="premise-title">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <h2 id="premise-title" className="type-h2 lg:col-span-5">
            The law will treat you as gone
          </h2>
          <div className="prose-flow type-body max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7 lg:pt-3">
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
          <ol className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {bitwill.steps.map((step, index) => (
              <li key={step.title}>
                <span className="type-figure block text-[2.25rem] leading-none text-tide">
                  {index + 1}
                </span>
                <h4 className="type-h4 mt-4">{step.title}</h4>
                <p className="type-small mt-2 text-fathom">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="outcomes" aria-labelledby="outcomes-title" rule>
        <SectionHeading id="outcomes-title" title="Three ways this can go">
          A plan is only finished when it holds in every one of them.
        </SectionHeading>
        <ul className="mt-14 grid border-b border-abyss/14 lg:mt-20 lg:grid-cols-3">
          {legacy.outcomes.map((outcome, index) => (
            <li
              key={outcome.title}
              className={
                index === 0
                  ? "border-t border-abyss/14 py-8 lg:pr-10"
                  : "border-t border-abyss/14 py-8 lg:border-l lg:px-10 lg:last:pr-0"
              }
            >
              <h3 className="type-h3">{outcome.title}</h3>
              <p className="type-body mt-3 text-fathom">{outcome.body}</p>
            </li>
          ))}
        </ul>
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
