import type { Metadata } from "next";
import { Faq } from "@/components/site/Faq";
import { AtTheTime } from "@/components/site/how-it-works/AtTheTime";
import { citedSources, question } from "@/components/site/how-it-works/cited";
import { InLife } from "@/components/site/how-it-works/InLife";
import { Meanwhile } from "@/components/site/how-it-works/Meanwhile";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall } from "@/components/site/PageParts";
import { PageOpening } from "@/components/site/Sections";
import { SourcesFold } from "@/components/site/SourcesFold";
import { ButtonLink, Section, TextLink } from "@/components/ui";
import { howItWorks, site } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ ...howItWorks.meta, path: "/how-it-works" });

export default function HowItWorksPage() {
  const { intro, questions, voices, closing } = howItWorks;
  const sources = citedSources();

  return (
    <>
      <PageOpening
        title={intro.title}
        lede={intro.lede}
        object={{ name: "figure-dawn", phone: "15rem" }}
        light={0.35}
      >
        <ButtonLink href={site.consultation.href}>{site.consultation.label}</ButtonLink>
        {/* A plain link: a jump within the page should not wait for the router. */}
        <a href={intro.link.href} className="link font-medium">
          {intro.link.label}
        </a>
      </PageOpening>

      <InLife />

      <AtTheTime sources={sources} />

      <Meanwhile />

      <Section aria-labelledby="questions-title" className="pt-10 pb-10 sm:pt-12 sm:pb-12 lg:pt-16 lg:pb-16">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="questions-title" className="type-h2">
              {questions.title}
            </h2>
            <TextLink href={questions.link.href} className="mt-6 inline-block font-medium">
              {questions.link.label}
            </TextLink>
          </div>
          <Faq
            className="lg:col-span-7 lg:col-start-6"
            items={questions.ask.flatMap((q) => question(q) ?? [])}
            sources={sources}
            basePath=""
          />
        </div>
      </Section>

      <MemberVoices title={voices.title} lede={voices.lede} />

      <SourcesFold sources={sources} />

      <ClosingCall {...closing} />
    </>
  );
}
