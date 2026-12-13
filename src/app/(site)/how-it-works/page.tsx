import { WholePath } from "@/components/art/how-it-works/WholePath";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, PageIntro, SourceList } from "@/components/site/PageParts";
import { AtTheTimeSection } from "@/components/site/how-it-works/AtTheTimeSection";
import { InLifeSection } from "@/components/site/how-it-works/InLifeSection";
import { LongTermSection } from "@/components/site/how-it-works/LongTermSection";
import { PartsOverview } from "@/components/site/how-it-works/PartsOverview";
import { citedSources } from "@/components/site/how-it-works/lookup";
import { Section } from "@/components/ui";
import { howItWorks } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: howItWorks.meta.title,
  description: howItWorks.meta.description,
  path: "/how-it-works",
});

/**
 * /how-it-works, "How it works": the whole path, from a first conversation
 * to long-term care, so that a visitor, their family and their counsel can
 * see every step before taking the first. The three parts at a glance, then
 * each in turn (#in-life, #at-the-time, #long-term), each closing with the
 * question people ask at that point. Built only from src/content/how-it-works.ts,
 * which restates membership.ts, legacy.ts and science.ts. The sources follow,
 * then members' own words once there are any, and the page ends with the
 * closing invitation.
 */
export default function HowItWorksPage() {
  const { intro, sourcesHeading, voices, closing } = howItWorks;
  const sources = citedSources();

  return (
    <>
      <PageIntro
        title={intro.title}
        lede={intro.lede}
        art={<WholePath play className="lg:w-[24rem] xl:w-[28rem]" />}
      />
      <PartsOverview />
      <InLifeSection sources={sources} />
      <AtTheTimeSection sources={sources} />
      <LongTermSection sources={sources} />

      {sources.length > 0 ? (
        <Section id="sources" aria-labelledby="sources-title" rule>
          <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="sources-title" className="type-h2">
                {sourcesHeading.title}
              </h2>
              <p className="type-small mt-5 max-w-[20rem] text-fathom">{sourcesHeading.lede}</p>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <SourceList sources={sources} />
            </div>
          </div>
        </Section>
      ) : null}

      {/* Real, consented words from voices.ts; nothing at all while that list is empty. */}
      <MemberVoices id="voices" title={voices.title} lede={voices.lede} limit={2} />

      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />
    </>
  );
}
