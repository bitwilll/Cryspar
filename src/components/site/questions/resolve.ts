import { legacy, membership, questions } from "@/content";
import type { FaqTopic, QuestionsLink, QuestionsTopicId, Source } from "@/content/types";

/** One question as /questions shows it, its answer already found. */
export type PageQuestion = {
  /** Its anchor on the page: "Will this work?" is #will-this-work. */
  id: string;
  q: string;
  a: string;
  words?: string;
  sourceIds: string[];
  link?: QuestionsLink;
  /** Show the membership prices, with the terms beside them, under the answer. */
  prices?: boolean;
};

export type PageTopic = {
  anchor: string;
  title: string;
  link: QuestionsLink;
  questions: PageQuestion[];
};

export type QuestionsPage = {
  /** The one that stands open at the top. It is in no topic. */
  hardest: PageQuestion;
  topics: PageTopic[];
  /** Every cited source, in order of first citation. */
  sources: Source[];
  count: number;
};

type Draft = Omit<PageQuestion, "id" | "sourceIds"> & { sourceIds?: string[] };

/** Where a question from membership.ts goes when no topic names it. */
const home: Record<FaqTopic, QuestionsTopicId> = {
  science: "science",
  membership: "membership",
  money: "membership",
  family: "family",
};

function warn(message: string) {
  if (process.env.NODE_ENV !== "production") console.warn(`/questions: ${message}`);
}

/** A readable anchor. The page's own anchors ("family", "sources") are never a whole question. */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Builds the page from src/content/questions.ts. Questions answered on
 * /membership and /legacy are found by their exact text, with those pages'
 * own answers and sources. One that no topic names is added to its nearest
 * topic, so none is ever left out. `accounts` is whether anyone can open one.
 */
export function buildQuestionsPage(accounts: boolean): QuestionsPage {
  const lists: Record<"membership" | "legacy", Draft[]> = {
    membership: membership.faq,
    legacy: legacy.faq,
  };
  const placed = new Set<Draft>();

  const drafts = questions.topics.map((topic) => ({
    topic,
    items: topic.items.flatMap((item): Draft[] => {
      if (!("from" in item)) {
        const { untilAccountsOpen, ...answer } = item;
        return [accounts || !untilAccountsOpen ? answer : { ...answer, a: `${answer.a} ${untilAccountsOpen}` }];
      }
      const answered = lists[item.from].find(({ q }) => q === item.q);
      if (!answered) {
        warn(`no question “${item.q}” in ${item.from}.faq`);
        return [];
      }
      placed.add(answered);
      const { q, a, sourceIds } = answered;
      return [{ q, a, sourceIds, words: item.words, link: item.link, prices: item.prices }];
    }),
  }));

  const add = (id: QuestionsTopicId, item: Draft) => {
    if (placed.has(item)) return;
    warn(`“${item.q}” is not placed in a topic`);
    drafts.find(({ topic }) => topic.id === id)?.items.push(item);
  };
  for (const item of membership.faq) add(home[item.topic], item);
  for (const item of legacy.faq) add("legacy", item);

  const topics = drafts.map(({ topic: { anchor, title, link }, items }) => ({
    anchor,
    title,
    link,
    questions: items.map(
      ({ sourceIds = [], ...item }): PageQuestion => ({ ...item, id: slug(item.q), sourceIds }),
    ),
  }));

  const all = topics.flatMap((topic) => topic.questions);
  const hardest = all.find(({ q }) => q === questions.hardest) ?? all[0];
  const inOrder = [hardest, ...all.filter((question) => question !== hardest)];

  const pool = new Map<string, Source>();
  for (const { sources } of [membership, legacy, questions]) {
    for (const source of sources) pool.set(source.id, source);
  }
  const cited = new Set(inOrder.flatMap(({ sourceIds }) => sourceIds));
  const sources = [...cited].flatMap((id) => {
    const source = pool.get(id);
    if (!source) warn(`no source with id “${id}”`);
    return source ? [source] : [];
  });

  return {
    hardest,
    topics: topics.map((topic) => ({
      ...topic,
      questions: topic.questions.filter((question) => question !== hardest),
    })),
    sources,
    count: all.length,
  };
}
