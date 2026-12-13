import { Moorings } from "@/components/art/questions/Moorings";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, PageIntro } from "@/components/site/PageParts";
import { HardestLinks } from "@/components/site/questions/HardestLinks";
import { OpenOnTarget } from "@/components/site/questions/OpenOnTarget";
import { QuestionSources } from "@/components/site/questions/QuestionSources";
import { buildQuestionsPage } from "@/components/site/questions/resolve";
import { TopicIndex } from "@/components/site/questions/TopicIndex";
import { TopicSection } from "@/components/site/questions/TopicSection";
import { questions } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: questions.meta.title,
  description: questions.meta.description,
  path: "/questions",
});

/**
 * /questions, "All questions": every question the site answers, in seven
 * topics. The opening drawing sets seven sea marks on the water, one for
 * each topic; the hardest questions are linked from the top, the topics
 * follow with a sign each, and the numbered sources of the scientific
 * answers sit at the foot. Answers already given on /membership and /legacy
 * are those pages' own, found by their exact question text, and two come
 * from /the-choice by id (src/content/questions.ts says how), so “Will this
 * work?” reads here word for word as it does there. Member voices appear
 * before the sources once real, consented words exist.
 */
export default function QuestionsPage() {
  const page = buildQuestionsPage();
  const { intro, hardest, voices, sources, closing } = questions;

  return (
    <>
      <PageIntro
        title={intro.title}
        lede={intro.lede}
        art={<Moorings play className="lg:ml-auto lg:w-[24rem] xl:w-[27rem]" />}
      >
        <HardestLinks title={hardest.title} questions={page.hardest} />
      </PageIntro>

      <TopicIndex
        topics={page.topics}
        count={page.count}
        sources={{ title: sources.title, count: page.sources.length }}
      />

      {page.topics.map((topic) => (
        <TopicSection key={topic.id} topic={topic} />
      ))}

      <MemberVoices title={voices.title} lede={voices.lede} />

      <QuestionSources title={sources.title} lede={sources.lede} sources={page.sources} />

      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />

      <OpenOnTarget />
    </>
  );
}
