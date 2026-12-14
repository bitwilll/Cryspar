import { DescentBand } from "@/components/site/DescentBand";
import { EvidenceLedger } from "@/components/site/EvidenceLedger";
import { Hero } from "@/components/site/Hero";
import { ContinuitySection } from "@/components/site/home/ContinuitySection";
import { FieldsSection } from "@/components/site/home/FieldsSection";
import { HowItWorksSection } from "@/components/site/home/HowItWorksSection";
import { LettersSection } from "@/components/site/home/LettersSection";
import { LineageSection } from "@/components/site/home/LineageSection";
import { LineSection } from "@/components/site/home/LineSection";
import { SectionLinks } from "@/components/site/home/parts";
import { QuestionsSection } from "@/components/site/home/QuestionsSection";
import { LEDGER_LIMIT, homeSources } from "@/components/site/home/sources";
import { SourcesSection } from "@/components/site/home/SourcesSection";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, Disclosure } from "@/components/site/PageParts";
import { AimTeasers } from "@/components/site/ResearchParts";
import { TierLedger } from "@/components/site/TierLedger";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { membership, research, science, site } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Cryspar — Cryopreservation after legal death",
  description:
    "Cryopreservation at −196 °C after legal death, gene-editing research and a legacy plan for the people you love. From US$1,000,000; Bitcoin accepted.",
  path: "/",
  absoluteTitle: true,
});

/*
 * The home page is one visit, told as one morning (strategy 3.2):
 * wonder (the hero); the reframe that makes hope reasonable (the moving line);
 * proof (the evidence); love, and a decision that holds either way (the two
 * futures a plan provides for); the whole path, so nothing about it is unknown
 * (how it works, in three parts), with its second part shown stage by stage
 * (the descent); momentum and Cryspar's own part (three fields, the research);
 * agency (letters forward); the words of members, once there are any; the
 * price, once the value is clear (membership); belonging (the lineage); the
 * hardest questions answered first (questions); the sources; and an end in
 * light (the closing).
 *
 * Dense sections carry a hairline above them. Airy ones, each with one idea
 * and room around it, do not.
 *
 * Every citation mark on the page is numbered from one list, `homeSources`,
 * shown at the foot of the page, so a number never stands for two sources.
 */
export default function HomePage() {
  return (
    <>
      <Hero />

      <LineSection />

      <Section id="evidence" aria-labelledby="evidence-title" rule>
        <SectionHeading id="evidence-title" title={science.evidence.title}>
          {science.evidence.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <EvidenceLedger
            established={science.ledger.established}
            frontier={science.ledger.frontier}
            sources={homeSources}
            basePath=""
            limit={LEDGER_LIMIT}
          />
        </div>
        <p className="type-body mt-10">
          <TextLink href={site.evidenceLink.href} className="font-medium">
            {site.evidenceLink.label}
          </TextLink>
        </p>
      </Section>

      <ContinuitySection />

      <HowItWorksSection />

      <DescentBand
        title={site.descentHeading.title}
        lede={site.descentHeading.lede}
        stages={science.stages}
        action={site.descentHeading.action}
        body={site.descentHeading.body}
      />

      <FieldsSection />

      <Section id="research" aria-labelledby="research-title" rule>
        <SectionHeading id="research-title" title={site.researchHeading.title}>
          {research.intro.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <AimTeasers aims={research.aims} />
        </div>
        <p className="type-body mt-10">
          <TextLink href={site.researchHeading.link.href} className="font-medium">
            {site.researchHeading.link.label}
          </TextLink>
        </p>
      </Section>

      <LettersSection />

      {/*
       * Testimonials, just before the prices: shown only once real members,
       * families or advisers have given their words and written consent
       * (src/content/voices.ts). Until then this renders nothing.
       */}
      <MemberVoices
        limit={3}
        title={site.voicesHeading.title}
        lede={site.voicesHeading.lede}
      />

      <Section id="membership" aria-labelledby="membership-title" rule>
        <SectionHeading id="membership-title" title={site.membershipHeading.title}>
          {site.membershipHeading.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <TierLedger tiers={membership.tiers} compact />
        </div>
        {/*
         * The terms, beside the prices, wherever the prices appear: the same
         * statement and the same size as on /membership, never folded away.
         */}
        <div className="mt-8">
          <Disclosure>{membership.disclosure}</Disclosure>
        </div>
        <SectionLinks
          links={[site.membershipHeading.link, site.membershipHeading.examples]}
          className="mt-10"
        />
      </Section>

      <LineageSection />

      <QuestionsSection />

      <SourcesSection />

      <ClosingCall secondary={site.closingSecondary} />
    </>
  );
}
