import { Reveal } from "@/components/art/Reveal";
import { GuidedEdit } from "@/components/art/research/GuidedEdit";
import { HelixHorizon } from "@/components/art/research/HelixHorizon";
import { LimitMark } from "@/components/art/research/LimitMarks";
import { ClosingCall, Disclosure, PageIntro, SourceList } from "@/components/site/PageParts";
import { AimList } from "@/components/site/ResearchParts";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { research } from "@/content";
import { pageMetadata } from "@/lib/site";
import { site } from "@/content";

export const metadata = pageMetadata({
  title: "Gene-editing research",
  description:
    "The questions Cryspar’s gene-editing research is asking, how far the wider field has come, and what gene editing cannot do today.",
  path: "/research",
});

export default function ResearchPage() {
  return (
    <>
      <PageIntro
        title={research.intro.title}
        lede={research.intro.lede}
        art={<HelixHorizon play className="lg:w-[30rem]" />}
      />

      <Section id="primer" aria-labelledby="primer-title">
        <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          <h2 id="primer-title" className="type-h2 lg:col-span-5">
            What gene editing is
          </h2>
          <div className="prose-flow type-body max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:pt-3">
            {research.primer.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <Reveal
            as="figure"
            className="max-w-[26rem] lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:max-w-[28rem] lg:pt-4"
          >
            <GuidedEdit />
            <figcaption className="type-small mt-4 max-w-[22rem] text-fathom">
              A short guide made of RNA steers Cas9 to a chosen DNA sequence.
            </figcaption>
          </Reveal>
        </div>
      </Section>

      <Section id="questions" aria-labelledby="questions-title" rule>
        <SectionHeading id="questions-title" title="Four questions we are asking">
          These are directions, not results. Beside each one is how far the wider field has come,
          which is a different thing from how far we have.
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <AimList aims={research.aims} sources={research.sources} />
        </div>
      </Section>

      <Section id="limits" aria-labelledby="limits-title" rule>
        <SectionHeading id="limits-title" title="What gene editing cannot do today">
          It does not make revival possible. These limits are why.
        </SectionHeading>
        <Reveal as="ul" className="mt-14 grid border-b border-abyss/14 lg:mt-20 lg:grid-cols-3">
          {research.limits.map((limit, index) => (
            <li
              key={limit.title}
              className={
                index === 0
                  ? "border-t border-abyss/14 py-8 lg:pr-10"
                  : "border-t border-abyss/14 py-8 lg:border-l lg:px-10 lg:last:pr-0"
              }
            >
              <LimitMark index={index} order={index * 1.5} className="mb-5 size-14" />
              <h3 className="type-h3">{limit.title}</h3>
              <p className="type-body mt-3 text-fathom">{limit.body}</p>
            </li>
          ))}
        </Reveal>
      </Section>

      <Section id="principles" aria-labelledby="principles-title" rule>
        <SectionHeading id="principles-title" title="How the research is conducted">
          The rules we hold ourselves to, whatever the science turns out to allow.
        </SectionHeading>
        <ul className="mt-14 grid gap-x-10 border-b border-abyss/14 md:grid-cols-2 lg:mt-20">
          {research.principles.map((principle) => (
            <li key={principle.title} className="border-t border-abyss/14 py-8 lg:py-10">
              <h3 className="type-h3">{principle.title}</h3>
              <p className="type-body mt-3 max-w-[34rem] text-fathom">{principle.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="sources" aria-labelledby="sources-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="sources-title" className="type-h2">
              Sources
            </h2>
            <p className="type-small mt-5 max-w-[20rem] text-fathom">
              Publications and regulators’ announcements behind the statements above. Numbers match
              the marks in the text.
            </p>
            <p className="type-small mt-5">
              <TextLink href="/science">Read the science of preservation</TextLink>
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <SourceList sources={research.sources} />
            <div className="mt-14">
              <Disclosure>{site.disclosure}</Disclosure>
            </div>
          </div>
        </div>
      </Section>

      <ClosingCall />
    </>
  );
}
