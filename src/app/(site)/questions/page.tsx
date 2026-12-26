import { ClosingCall } from "@/components/site/PageParts";
import { Hardest, Topic } from "@/components/site/questions/Answers";
import { Ask } from "@/components/site/questions/Ask";
import { buildQuestionsPage } from "@/components/site/questions/resolve";
import { SourcesFold } from "@/components/site/SourcesFold";
import { TextLink } from "@/components/ui";
import { questions } from "@/content";
import { pageMetadata } from "@/lib/site";
import { accountsOpen } from "@/server/env";

export const metadata = pageMetadata({
  title: questions.meta.title,
  description: questions.meta.description,
  path: "/questions",
});

/**
 * /questions: any answer in ten seconds. A field that finds a question as you
 * type, the topics beside the list, and the hardest question already open.
 * src/content/questions.ts says where each answer comes from.
 */
export default function QuestionsPage() {
  const { hardest, topics, sources, count } = buildQuestionsPage(accountsOpen());
  const { intro, find, closing } = questions;

  return (
    <>
      <Ask
        intro={intro}
        field={find}
        count={count}
        topics={topics.map(({ anchor, title, questions: held }) => ({
          anchor,
          title,
          ids: held.map(({ id }) => id),
        }))}
        none={
          <div>
            <h2 className="type-h2 text-abyss">{find.none.title}</h2>
            <p className="type-lede mt-6 max-w-[34rem] text-abyss/90">{find.none.body}</p>
            <p className="mt-6">
              <TextLink href={find.none.link.href} className="inline-block py-1.5 font-medium text-abyss">
                {find.none.link.label}
              </TextLink>
            </p>
          </div>
        }
      >
        <Hardest question={hardest} sources={sources} />
        {topics.map((topic) => (
          <Topic key={topic.anchor} topic={topic} sources={sources} />
        ))}
      </Ask>

      <SourcesFold sources={sources} />

      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />
    </>
  );
}
