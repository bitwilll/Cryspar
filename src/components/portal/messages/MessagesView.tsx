"use client";

import { useState } from "react";
import type { Message } from "@/lib/account/model";
import { useAction, useIsTour, usePortalActions } from "../actions";
import { useOnHide } from "../controls";
import { PageHeader } from "../primitives";
import { type Asker, Consultation } from "./Consultation";
import type { Standing } from "./standing";
import { Thread } from "./Thread";

/** The first new letter, for the title: it stays there for the visit, also once it has been read. */
function useNews(messages: Message[]): Message | null {
  const [news, setNews] = useState<Message | null>(null);
  const first = messages.find(({ from, readAt }) => from === "team" && !readAt);
  if (first && first.id !== news?.id) setNews(first);
  useOnHide(() => setNews(null));
  return news;
}

function opening(messages: Message[], news: Message | null): { title: string; line: string } {
  if (news) {
    return {
      title: `${news.author || "Cryspar"} has written to you`,
      line: "Write back below, whenever it suits you.",
    };
  }
  if (messages.length === 0) {
    return {
      title: "Ask the question you came with",
      line: "About the science, the agreement, the cost, or how to tell your family. A person on Cryspar’s team reads it, and answers here.",
    };
  }
  return {
    title: "Write to us whenever you like",
    line: "A person on Cryspar’s team reads what you write, and answers here.",
  };
}

/**
 * Everything said between a member and Cryspar: the letters first, then the
 * private consultation, asked for here or on its way.
 */
export function MessagesView({
  messages,
  about = "",
  keep,
  standing,
  asker,
}: {
  messages: Message[];
  /** The document they come from, when they came to write about one. */
  about?: string;
  /** Where words that were not sent are kept. See Thread. */
  keep?: string;
  standing: Standing | null;
  asker: Asker;
}) {
  const { sendMessage, markMessagesRead } = usePortalActions();
  const tour = useIsTour();
  const [sent, setSent] = useState(0);
  const send = useAction(sendMessage, () => setSent((count) => count + 1));
  const read = useAction(markMessagesRead);
  const { title, line } = opening(messages, useNews(messages));

  return (
    <>
      <PageHeader title={title}>{line}</PageHeader>
      <Thread
        key={about}
        messages={messages}
        side="member"
        label="Write to Cryspar"
        hint="Please leave medical details for a conversation."
        onSend={send.run}
        sending={send.pending}
        sent={sent}
        problem={send.problem}
        draft={about ? `About “${about}”: ` : ""}
        keep={keep}
        onSeen={tour ? undefined : read.run}
      />
      <Consultation standing={standing} asker={asker} />
    </>
  );
}
