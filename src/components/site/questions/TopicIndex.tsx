import type { ReactNode } from "react";
import { SourcesMark, TopicMark } from "@/components/art/questions/TopicMarks";
import { Reveal } from "@/components/art/Reveal";
import { Container } from "@/components/ui";
import type { PageTopic } from "./resolve";

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** A count in words up to ten, as the site writes small numbers. */
function inWords(count: number): string {
  return WORDS[count] ?? String(count);
}

/** A count as an index entry gives it, in words up to ten, with a capital: "Five questions". */
function counted(count: number, one: string, many: string): string {
  if (count === 1) return `One ${one}`;
  return `${inWords(count).replace(/^./, (letter) => letter.toUpperCase())} ${many}`;
}

/** One entry of the index: its sign, its name and what it holds, linked to its section. */
function Entry({
  href,
  sign,
  title,
  count,
}: {
  href: string;
  sign: ReactNode;
  title: string;
  count: string;
}) {
  return (
    <li className="border-b border-abyss/14">
      <a href={href} className="group flex items-start gap-4 py-4">
        {sign}
        <span className="min-w-0">
          <span className="type-h4 block text-abyss underline decoration-transparent decoration-1 underline-offset-[0.22em] transition-colors group-hover:decoration-tide/60">
            {title}
          </span>
          <span className="type-small block text-fathom">{count}</span>
        </span>
      </a>
    </li>
  );
}

/**
 * The topics at the top of the page: each with its sign, its name and how
 * many questions it holds, linked to its section. The numbered sources at
 * the foot come last, so a reader who wants the evidence first can go
 * straight to it, and the eight entries fill the grid at every width. The
 * signs draw one after another, along the list.
 */
export function TopicIndex({
  topics,
  count,
  sources,
}: {
  topics: PageTopic[];
  count: number;
  /** The source list at the foot: its title and how many it holds. Left out when there are none. */
  sources: { title: string; count: number };
}) {
  return (
    <Container>
      <nav aria-labelledby="topics-title" className="mt-14 border-t border-abyss/14 pt-7 lg:mt-20">
        <p id="topics-title" className="type-label text-fathom">
          {count} questions, in {inWords(topics.length)} topics
        </p>
        <Reveal as="ol" className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((topic, index) => (
            <Entry
              key={topic.id}
              href={`#${topic.anchor}`}
              sign={<TopicMark topic={topic.id} order={index * 0.8} className="size-12" />}
              title={topic.title}
              count={counted(topic.questions.length, "question", "questions")}
            />
          ))}
          {sources.count > 0 ? (
            <Entry
              href="#sources"
              sign={<SourcesMark order={topics.length * 0.8} className="size-12" />}
              title={sources.title}
              count={counted(sources.count, "publication", "publications")}
            />
          ) : null}
        </Reveal>
      </nav>
    </Container>
  );
}
