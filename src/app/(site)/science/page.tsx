import { Reveal } from "@/components/art/Reveal";
import { ColdBelow } from "@/components/art/science/ColdBelow";
import { ProblemMark } from "@/components/art/science/ProblemMarks";
import { DescentDetail } from "@/components/site/DescentBand";
import { EvidenceLedger } from "@/components/site/EvidenceLedger";
import { IceAndGlass } from "@/components/site/IceAndGlass";
import { ClosingCall, Disclosure, PageIntro, SourceList } from "@/components/site/PageParts";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { science } from "@/content";
import { pageMetadata } from "@/lib/site";
import { site } from "@/content";

export const metadata = pageMetadata({
  title: "The science of preservation",
  description:
    "How cryopreservation works: vitrification, the four cooling stages, what the published evidence supports and what nobody knows. With sources.",
  path: "/science",
});

export default function SciencePage() {
  return (
    <>
      <PageIntro
        title={science.intro.title}
        lede={science.intro.lede}
        art={<ColdBelow play className="lg:w-[26rem]" />}
      />

      <Section id="vitrification" aria-labelledby="vitrification-title">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="vitrification-title" className="type-h2">
              {science.vitrification.title}
            </h2>
            <div className="mt-12 max-w-[28rem]">
              <IceAndGlass />
            </div>
          </div>
          <div className="prose-flow type-body max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7 lg:pt-3">
            {science.vitrification.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </Section>

      <DescentDetail
        title="Four stages, in order"
        lede="Each stage is colder than the last, and each exists to protect the one after it. Nothing begins until legal death has been pronounced."
        stages={science.stages}
        sources={science.sources}
      />

      <Section id="evidence" aria-labelledby="evidence-title">
        <SectionHeading id="evidence-title" title={site.ledgerHeading.title}>
          {site.ledgerHeading.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <EvidenceLedger
            established={science.ledger.established}
            unknown={science.ledger.unknown}
            sources={science.sources}
          />
        </div>
      </Section>

      <Section id="open-problems" aria-labelledby="open-problems-title" rule>
        <SectionHeading id="open-problems-title" title="What revival would require">
          None of the following exists today. Preservation is a way to wait for it, not a substitute
          for it.
        </SectionHeading>
        <Reveal
          as="ul"
          className="mt-14 grid gap-x-10 border-b border-abyss/14 md:grid-cols-2 lg:mt-20"
        >
          {science.openProblems.map((problem, index) => (
            <li key={problem.title} className="border-t border-abyss/14 py-8 lg:py-10">
              <ProblemMark index={index} className="mb-5 block lg:size-14" />
              <h3 className="type-h3">{problem.title}</h3>
              <p className="type-body mt-3 max-w-[34rem] text-fathom">{problem.body}</p>
            </li>
          ))}
        </Reveal>
        <p className="type-body mt-10">
          <TextLink href="/research" className="font-medium">
            See the questions our gene-editing research is asking
          </TextLink>
        </p>
      </Section>

      <Section id="glossary" aria-labelledby="glossary-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <h2 id="glossary-title" className="type-h2 lg:col-span-4">
            Terms used on this page
          </h2>
          <dl className="grid gap-x-10 border-b border-abyss/14 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {science.glossary.map((entry) => (
              <div key={entry.term} className="border-t border-abyss/14 py-6">
                <dt className="type-h4">{entry.term}</dt>
                <dd className="type-small mt-2 text-fathom">{entry.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section id="sources" aria-labelledby="sources-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="sources-title" className="type-h2">
              Sources
            </h2>
            <p className="type-small mt-5 max-w-[20rem] text-fathom">
              Published sources behind the claims above. One is a preprint and is marked as such.
              Numbers match the marks in the text.
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <SourceList sources={science.sources} />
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
