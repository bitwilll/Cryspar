import { AboutHero } from "@/components/art/about/AboutHero";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, PageIntro } from "@/components/site/PageParts";
import { BeliefsSection } from "@/components/site/about/BeliefsSection";
import { PartnerSection } from "@/components/site/about/PartnerSection";
import { PracticesSection } from "@/components/site/about/PracticesSection";
import { SourcesSection } from "@/components/site/about/SourcesSection";
import { WhySection } from "@/components/site/about/WhySection";
import { WorkSection } from "@/components/site/about/WorkSection";
import { about } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: about.meta.title,
  description: about.meta.description,
  path: "/about",
  // The title already names Cryspar, so it takes no " — Cryspar" suffix.
  absoluteTitle: true,
});

/**
 * /about: trust, built from what the rest of the site already says. Why
 * Cryspar exists, what it does, what it believes, how it works and who it
 * works with, each linked to where the site sets it out in full. Testimonials
 * appear only through MemberVoices, which shows nothing until consented words
 * are added to src/content/voices.ts.
 */
export default function AboutPage() {
  const { intro, voices, closing } = about;

  return (
    <>
      <PageIntro
        title={intro.title}
        lede={intro.lede}
        art={<AboutHero play className="lg:w-[24rem] xl:w-[29rem]" />}
      />
      <WhySection />
      <WorkSection />
      <BeliefsSection />
      <PracticesSection />
      <PartnerSection />
      {/* Before the sources and the invitation: what members say, once they have said it on the record. */}
      <MemberVoices title={voices.title} lede={voices.lede} />
      <SourcesSection />
      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />
    </>
  );
}
