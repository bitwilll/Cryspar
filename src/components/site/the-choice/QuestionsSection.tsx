import { Section, SectionHeading } from "@/components/ui";
import { theChoice } from "@/content";
import { ChoiceMarks, LinkRow, titleId } from "./parts";

/**
 * The hard questions, answered plainly and in full view: no accordions, so
 * nothing difficult is tucked away. Each answer comes first and is brief,
 * with a link to the page that answers it at length. "Why not wait?" is
 * answered gently and truthfully: you can, and nothing here hurries you.
 */
export function QuestionsSection() {
  const { questions } = theChoice;
  const id = titleId(questions.anchor);

  return (
    <Section id={questions.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={questions.title}>
        {questions.lede.fact}
        <ChoiceMarks ids={questions.lede.sourceIds} /> {questions.lede.text}
      </SectionHeading>

      <ul className="mt-14 border-b border-abyss/14 lg:mt-20">
        {questions.items.map((item) => {
          const questionId = `question-${item.id}`;
          return (
            <li
              key={item.id}
              className="grid gap-x-10 gap-y-3 border-t border-abyss/14 py-8 lg:grid-cols-12 lg:py-10"
            >
              <h3 id={questionId} className="type-h3 text-abyss lg:col-span-5">
                {item.q}
              </h3>
              <div className="lg:col-span-6 lg:col-start-7">
                <p className="type-body max-w-[36rem] text-fathom">{item.a}</p>
                {item.links.length > 0 ? <LinkRow links={item.links} className="mt-4" /> : null}
              </div>
            </li>
          );
        })}
      </ul>

      <LinkRow links={[questions.link]} className="mt-12 lg:mt-14" />
    </Section>
  );
}
