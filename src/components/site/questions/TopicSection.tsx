import { TopicMark } from "@/components/art/questions/TopicMarks";
import { Reveal } from "@/components/art/Reveal";
import { Container, TextLink } from "@/components/ui";
import { QuestionList } from "./QuestionList";
import type { PageTopic } from "./resolve";

/**
 * One topic: its sign, name and lede on the left, its questions on the
 * right. On wide screens the left column stays in view while the questions
 * scroll past, with the link to the page that covers the topic in depth. On
 * narrow screens that link follows the questions instead, so the questions
 * come first. The sections sit closer together than the site's usual ones:
 * they are parts of one page of answers, read one after another.
 */
export function TopicSection({ topic }: { topic: PageTopic }) {
  const titleId = `${topic.anchor}-title`;
  const link = (
    <TextLink href={topic.link.href} className="font-medium">
      {topic.link.label}
    </TextLink>
  );

  return (
    <section id={topic.anchor} aria-labelledby={titleId} className="py-12 sm:py-14 lg:py-16">
      <Container>
        <div className="mb-10 h-px bg-abyss/12 lg:mb-14" aria-hidden="true" />
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
              <Reveal className="-ml-1">
                <TopicMark topic={topic.id} className="size-14" />
              </Reveal>
              <h2 id={titleId} className="type-h2 mt-5">
                {topic.title}
              </h2>
              <p className="type-body mt-5 max-w-[24rem] text-fathom">{topic.lede}</p>
              <p className="type-body mt-6 hidden lg:block">{link}</p>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <QuestionList questions={topic.questions} />
            <p className="type-body mt-8 lg:hidden">{link}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
