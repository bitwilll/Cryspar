import { hope, legacy, membership, questions, research, science } from "@/content";
import type {
  FaqTopic,
  QuestionsLink,
  QuestionsTopic,
  QuestionsTopicId,
  Source,
} from "@/content/types";

/** One question as /questions shows it, its answer and sources already found. */
export type PageQuestion = {
  /** The question's anchor on the page. */
  id: string;
  q: string;
  a: string;
  /** In the order the answer cites them, numbered as in the list at the foot. */
  sources: Array<{ source: Source; number: number }>;
  link?: QuestionsLink;
  /** Show the membership prices, with the terms beside them, under the answer. */
  prices?: boolean;
};

export type PageTopic = Omit<QuestionsTopic, "items"> & { questions: PageQuestion[] };

export type QuestionsPage = {
  topics: PageTopic[];
  /** Every cited source, in order of first citation: entry n is source n. */
  sources: Source[];
  /** The hardest questions, as anchors on the page. */
  hardest: Array<{ id: string; q: string }>;
  count: number;
};

type Answered = { q: string; a: string; sourceIds?: string[] };
type Drafted = Answered & { link?: QuestionsLink; prices?: boolean };

/** Where a question from membership.ts goes when no topic names it. */
const membershipHome: Record<FaqTopic, QuestionsTopicId> = {
  science: "science",
  membership: "membership",
  money: "membership",
  family: "family",
};

function warn(message: string) {
  if (process.env.NODE_ENV !== "production") console.warn(`/questions: ${message}`);
}

/** A readable anchor from a question: "Will this work?" becomes "will-this-work". */
function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Builds the page from src/content/questions.ts. Questions answered on
 * /membership and /legacy are found by their exact text, so their answers
 * and sources are those pages' own. Any question there that no topic names
 * is added at the end of its nearest topic, so none is ever left out.
 * Sources are looked up by id across the site's source lists, used exactly
 * as they are there, and numbered in order of first citation.
 */
export function buildQuestionsPage(): QuestionsPage {
  const pool = new Map<string, Source>();
  for (const list of [membership.sources, science.sources, hope.sources, research.sources, legacy.sources]) {
    for (const source of list) {
      const known = pool.get(source.id);
      if (!known) pool.set(source.id, source);
      else if (JSON.stringify(known) !== JSON.stringify(source)) {
        warn(`source “${source.id}” is not the same in every module that lists it`);
      }
    }
  }

  const used = { membership: new Set<string>(), legacy: new Set<string>() };
  const drafts = questions.topics.map((topic) => {
    const items: Drafted[] = [];
    for (const item of topic.items) {
      if ("from" in item) {
        const list: Answered[] = item.from === "membership" ? membership.faq : legacy.faq;
        const found = list.find((entry) => entry.q === item.q);
        if (!found) {
          warn(`no question “${item.q}” in ${item.from}.faq`);
          continue;
        }
        used[item.from].add(found.q);
        items.push({
          q: found.q,
          a: found.a,
          sourceIds: found.sourceIds,
          link: item.link,
          prices: item.prices === true,
        });
      } else {
        items.push(item);
      }
    }
    return { topic, items };
  });

  const topicOf = (id: QuestionsTopicId) => drafts.find((draft) => draft.topic.id === id);
  for (const entry of membership.faq) {
    if (used.membership.has(entry.q)) continue;
    warn(`“${entry.q}” is not placed in a topic`);
    topicOf(membershipHome[entry.topic])?.items.push(entry);
  }
  for (const entry of legacy.faq) {
    if (used.legacy.has(entry.q)) continue;
    warn(`“${entry.q}” is not placed in a topic`);
    topicOf("legacy")?.items.push(entry);
  }

  // Ids the page already uses for itself, so no question's anchor can take one.
  const reserved = new Set([
    "content",
    "sources",
    "topics",
    "hardest",
    "voices",
    ...questions.topics.map((t) => t.anchor),
  ]);
  const ids = new Set<string>();
  const anchorFor = (q: string) => {
    let base = slug(q) || "question";
    if (reserved.has(base)) base = `${base}-question`;
    let id = base;
    for (let n = 2; ids.has(id); n += 1) id = `${base}-${n}`;
    ids.add(id);
    return id;
  };

  const cited: Source[] = [];
  const numberOf = (id: string) => {
    const source = pool.get(id);
    if (!source) {
      warn(`no source with id “${id}”`);
      return null;
    }
    let index = cited.indexOf(source);
    if (index === -1) index = cited.push(source) - 1;
    return { source, number: index + 1 };
  };

  const topics: PageTopic[] = drafts.map(({ topic, items }) => ({
    id: topic.id,
    anchor: topic.anchor,
    title: topic.title,
    lede: topic.lede,
    link: topic.link,
    questions: items.map((item) => ({
      id: anchorFor(item.q),
      q: item.q,
      a: item.a,
      sources: (item.sourceIds ?? [])
        .map(numberOf)
        .filter((mark): mark is NonNullable<typeof mark> => mark !== null),
      link: item.link,
      prices: item.prices,
    })),
  }));

  const all = topics.flatMap((topic) => topic.questions);
  const hardest = questions.hardest.questions
    .map((q) => all.find((question) => question.q === q))
    .filter((question): question is PageQuestion => question !== undefined)
    .map(({ id, q }) => ({ id, q }));

  return { topics, sources: cited, hardest, count: all.length };
}
