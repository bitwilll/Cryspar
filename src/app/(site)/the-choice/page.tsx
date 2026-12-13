import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall } from "@/components/site/PageParts";
import { ChoiceIntro } from "@/components/site/the-choice/ChoiceIntro";
import { CostSection } from "@/components/site/the-choice/CostSection";
import { ExamplesSection } from "@/components/site/the-choice/ExamplesSection";
import { FuturesSection } from "@/components/site/the-choice/FuturesSection";
import { GroundworkSection } from "@/components/site/the-choice/GroundworkSection";
import { InLifeSection } from "@/components/site/the-choice/InLifeSection";
import { QuestionsSection } from "@/components/site/the-choice/QuestionsSection";
import { SourcesSection } from "@/components/site/the-choice/SourcesSection";
import { SOURCES_ID } from "@/components/site/the-choice/parts";
import { theChoice } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: theChoice.metaTitle,
  description: theChoice.description,
  path: "/the-choice",
});

/*
 * /the-choice, "Making the choice": the case for keeping the possibility
 * open, made honestly and in the conditional. The page runs from the
 * asymmetry (two futures, both provided for) through what can only be done
 * in life, what membership gives while you live, example plans, the cost and
 * the hard questions, to one conversation with no obligation.
 *
 * Other pages may link to /the-choice#examples. Testimonials appear only
 * through <MemberVoices />, which shows nothing until real, consented words
 * exist in src/content/voices.ts; the example plans are illustrations and are
 * kept apart from it.
 */
export default function TheChoicePage() {
  const {
    futures,
    groundwork,
    inLife,
    examples,
    cost,
    questions,
    sourcesHeading,
    closing,
  } = theChoice;

  return (
    <>
      <ChoiceIntro
        contents={[
          { id: futures.anchor, title: futures.title },
          { id: groundwork.anchor, title: groundwork.title },
          { id: inLife.anchor, title: inLife.title },
          { id: examples.anchor, title: examples.title },
          { id: cost.anchor, title: cost.title },
          { id: questions.anchor, title: questions.title },
          { id: SOURCES_ID, title: sourcesHeading.title },
        ]}
      />
      <FuturesSection />
      <GroundworkSection />
      <InLifeSection />
      <ExamplesSection />
      <CostSection />
      <QuestionsSection />

      {/*
       * Testimonials, after the questions and well apart from the example
       * plans: shown only once real members, families or advisers have given
       * their words and written consent. Until then this renders nothing.
       */}
      <MemberVoices title={theChoice.voices.title} lede={theChoice.voices.lede} />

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
