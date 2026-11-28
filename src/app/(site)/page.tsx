import { FirstQuestion } from "@/components/art/home/FirstQuestion";
import { KeptTogether } from "@/components/art/home/KeptTogether";
import { Reveal } from "@/components/art/Reveal";
import { DescentBand } from "@/components/site/DescentBand";
import { EvidenceLedger } from "@/components/site/EvidenceLedger";
import { Faq } from "@/components/site/Faq";
import { Hero } from "@/components/site/Hero";
import { InstrumentList } from "@/components/site/LegacyParts";
import { ClosingCall } from "@/components/site/PageParts";
import { PortalGlimpse } from "@/components/site/PortalGlimpse";
import { AimTeasers } from "@/components/site/ResearchParts";
import { TierLedger } from "@/components/site/TierLedger";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { legacy } from "@/content";
import { membership } from "@/content";
import { research } from "@/content";
import { science } from "@/content";
import { site } from "@/content";
import type { FaqTopic } from "@/content/types";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Cryspar — Cryopreservation after legal death",
  description:
    "Cryopreservation at −196 °C after legal death, and help planning what you leave behind. Revival is not promised. From $1,000,000; Bitcoin accepted.",
  path: "/",
  absoluteTitle: true,
});

/** The first questions a careful person asks, a few from each topic. */
function firstQuestions() {
  const quota: Record<FaqTopic, number> = { science: 2, money: 2, membership: 1, family: 1 };
  return membership.faq.filter((item) => {
    if (quota[item.topic] <= 0) return false;
    quota[item.topic] -= 1;
    return true;
  });
}

export default function HomePage() {
  return (
    <>
      <Hero />

      <Section id="evidence" aria-labelledby="evidence-title">
        <SectionHeading id="evidence-title" title={site.ledgerHeading.title}>
          {site.ledgerHeading.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <EvidenceLedger
            established={science.ledger.established}
            unknown={science.ledger.unknown}
            sources={science.sources}
            limit={3}
          />
        </div>
        <p className="type-body mt-10">
          <TextLink href="/science#evidence" className="font-medium">
            Read all of the evidence, with sources
          </TextLink>
        </p>
      </Section>

      <DescentBand
        title={site.descentHeading.title}
        lede={site.descentHeading.lede}
        stages={science.stages}
      />

      <Section id="research" aria-labelledby="research-title">
        <SectionHeading id="research-title" title={site.researchHeading.title}>
          {research.intro.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <AimTeasers aims={research.aims} />
        </div>
        <p className="type-body mt-10">
          <TextLink href="/research" className="font-medium">
            Read about the research program and its limits
          </TextLink>
        </p>
      </Section>

      <Section id="membership" aria-labelledby="membership-title" rule>
        <SectionHeading id="membership-title" title={site.membershipHeading.title}>
          {site.membershipHeading.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <TierLedger tiers={membership.tiers} compact />
        </div>
        <p className="type-body mt-10">
          <TextLink href="/membership" className="font-medium">
            Compare the three memberships in full
          </TextLink>
        </p>
      </Section>

      <Section id="legacy" aria-labelledby="legacy-title" rule>
        <SectionHeading id="legacy-title" title={site.legacyHeading.title}>
          {site.legacyHeading.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <InstrumentList instruments={legacy.instruments} />
        </div>
        <p className="type-body mt-10">
          <TextLink href="/legacy" className="font-medium">
            See how legacy planning works with BitWill
          </TextLink>
        </p>
      </Section>

      <Section id="portal" aria-labelledby="portal-title" rule>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h2 id="portal-title" className="type-h2">
              {site.portalHeading.title}
            </h2>
            <p className="type-lede mt-6 max-w-[30rem] text-fathom">{site.portalHeading.lede}</p>
            <Reveal className="mt-10 max-w-[25rem] lg:mt-12">
              <KeptTogether />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <PortalGlimpse />
          </div>
        </div>
      </Section>

      <Section id="questions" aria-labelledby="questions-title" rule>
        <div className="grid gap-10 lg:grid-cols-12">
          {/*
           * The drawing stands under the heading on wide screens and beside it
           * on tablets. On phones it is left out, so the heading stays next to
           * its questions.
           */}
          <div className="sm:max-lg:flex sm:max-lg:items-end sm:max-lg:justify-between sm:max-lg:gap-10 lg:col-span-4">
            <div>
              <h2 id="questions-title" className="type-h2">
                {site.faqHeading.title}
              </h2>
              <p className="type-body mt-6">
                <TextLink href="/membership#questions" className="font-medium">
                  Read every question
                </TextLink>
              </p>
            </div>
            <Reveal className="hidden w-[15rem] flex-none sm:block lg:mt-14 lg:w-auto lg:max-w-[20rem]">
              <FirstQuestion />
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={firstQuestions()} />
          </div>
        </div>
      </Section>

      <ClosingCall />
    </>
  );
}
