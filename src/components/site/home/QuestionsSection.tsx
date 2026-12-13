import { FirstQuestion } from "@/components/art/home/FirstQuestion";
import { Reveal } from "@/components/art/Reveal";
import { Faq } from "@/components/site/Faq";
import { Section } from "@/components/ui";
import { site } from "@/content";
import { HomeMarks, SectionLinks } from "./parts";
import { homeQuestions, homeSources } from "./sources";

/**
 * The questions the home page answers, chosen by the membership content
 * itself: the ones that carry a `home` place, in that order. The hardest comes
 * first, answered directly; the warmest comes last. The answers are plain
 * text, so the publications they rest on are named under them, as marks
 * numbered like every other on the page. They jump to the page's source list,
 * which follows this section.
 */
export function QuestionsSection() {
  const questions = homeQuestions();

  // In the order of the source list, so the numbers run upward.
  const cited = homeSources
    .map((source) => source.id)
    .filter((id) => questions.some((item) => item.sourceIds?.includes(id)));

  return (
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
            {/* Every question first; then the family, where the answers end. One link to a line. */}
            <SectionLinks
              links={[site.faqHeading.link, site.faqHeading.families]}
              className="mt-6 max-w-[22rem] flex-col items-start"
            />
          </div>
          <Reveal className="hidden w-[15rem] flex-none sm:block lg:mt-14 lg:w-auto lg:max-w-[20rem]">
            <FirstQuestion />
          </Reveal>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <Faq items={questions} />
          {cited.length > 0 ? (
            <p className="type-small mt-8 text-fathom">
              {site.faqHeading.sources}
              <HomeMarks ids={cited} />
            </p>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
