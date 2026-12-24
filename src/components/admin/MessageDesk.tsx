"use client";

import { useRouter } from "next/navigation";
import { startTransition, useId, useOptimistic, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Problem } from "@/components/portal/actions";
import { PageHeader } from "@/components/portal/primitives";
import { ButtonLink } from "@/components/ui";
import type { Message } from "@/lib/account/model";
import { calledBy } from "@/lib/account/names";
import type { ThreadRow } from "@/server/core/admin";
import { stepBack, useStepped } from "./address";
import { Conversation } from "./Conversation";
import { Desk, type DeskEntry, goToList, goToOpen, isWide, OpenHead } from "./Desk";
import { UnreadCount, Unsaved } from "./rows";
import { peopleAre } from "./words";

const PAGE = "/admin/messages";

/** `unsent` says that the last reply to them never left. */
function toEntry(thread: ThreadRow, unsent: boolean): DeskEntry {
  const { memberId, name, preview, from, asks, unread, sentAt, waitingSince } = thread;
  return {
    id: memberId,
    name,
    at: waitingSince ?? sentAt,
    line: asks ?? (from === "team" ? `We wrote: ${preview}` : preview),
    // That one message waits is what the group they stand in says.
    mark: unsent ? <Unsaved>Not sent</Unsaved> : unread > 1 ? <UnreadCount count={unread} /> : null,
  };
}

/**
 * Every conversation with a member: first the ones who wait for an answer,
 * the longest wait on top, then the rest. One is open beside the list and can
 * be answered where it stands.
 */
export function MessageDesk({
  threads: listed,
  chosen,
  open,
  emails,
}: {
  threads: ThreadRow[];
  /** Whose conversation someone opened. */
  chosen: string | null;
  /** The conversation that is open: the chosen one, or the first that waits. */
  open: { memberId: string; messages: Message[] } | null;
  /** Whether an email tells a member that a reply is there. */
  emails: boolean;
}) {
  const router = useRouter();
  // The list answers at once; the letters follow when the server has sent them.
  const [asked, setAsked] = useOptimistic(chosen);
  const [threads, settled] = useOptimistic(listed, (all, memberId: string) =>
    all.map((thread) => (thread.memberId === memberId ? { ...thread, unread: 0 } : thread)),
  );
  // Replies that were not sent, by member. The conversation itself may be closed by the time that is known.
  const [unsent, setUnsent] = useState<Record<string, Problem | null>>({});
  const listRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const steppedRef = useStepped();
  const headingId = useId();

  const waiting = threads.filter(({ unread }) => unread > 0);
  const answered = threads.filter(({ unread }) => unread === 0);
  const current = threads.find(({ memberId }) => memberId === (asked ?? open?.memberId));
  const others = waiting.filter((thread) => thread !== current);
  const next = others.find((thread) => waiting.indexOf(thread) > waiting.indexOf(current!)) ?? others[0];
  const arrived = open !== null && open.memberId === current?.memberId;

  function go(memberId: string | null, step: boolean) {
    startTransition(() => {
      setAsked(memberId);
      const address = memberId ? `${PAGE}?open=${memberId}` : PAGE;
      if (step) router.push(address, { scroll: false });
      else router.replace(address, { scroll: false });
    });
  }

  function show(memberId: string, enter: boolean) {
    if (memberId !== asked) {
      const step = enter && !isWide() && chosen === null;
      if (step) steppedRef.current = true;
      flushSync(() => go(memberId, step));
    }
    if (enter) goToOpen(paneRef.current);
  }

  function leave() {
    if (chosen === null || !steppedRef.current) return go(null, false);
    steppedRef.current = false;
    startTransition(async () => {
      setAsked(null);
      await new Promise<void>(stepBack);
    });
  }

  function toList() {
    const from = current?.memberId;
    if (!isWide()) flushSync(leave);
    goToList(listRef.current, from);
  }

  return (
    <>
      <div className={asked ? "max-xl:sr-only" : undefined}>
        <PageHeader title="Messages">
          {threads.length > 0 ? `${peopleAre(waiting.length)} waiting for an answer.` : "Nobody has written yet."}
        </PageHeader>
      </div>

      {threads.length === 0 ? (
        <div className="max-w-[34rem]">
          <p className="type-body text-fathom">
            When a member writes from their portal, the conversation appears here. To write first,
            open their file.
          </p>
          <ButtonLink href="/admin/members" variant="quiet" className="mt-5">
            See the members
          </ButtonLink>
        </div>
      ) : (
        <Desk
          label="Conversations"
          back="All conversations"
          groups={[
            { title: "Waiting", threads: waiting },
            { title: "Answered", threads: answered },
          ]
            .filter(({ threads }) => threads.length > 0)
            .map(({ title, threads }) => ({
              title,
              entries: threads.map((thread) => toEntry(thread, Boolean(unsent[thread.memberId]))),
            }))}
          open={current?.memberId}
          chosen={asked !== null}
          onOpen={show}
          onBack={toList}
          listRef={listRef}
          paneRef={paneRef}
          busy={current !== undefined && !arrived}
        >
          {current ? (
            <>
              <OpenHead id={headingId} name={current.name} memberId={current.memberId}>
                Reference <span className="tabular">{current.reference}</span>
              </OpenHead>
              <div className="mt-6">
                {arrived ? (
                  <Conversation
                    key={open.memberId}
                    memberId={open.memberId}
                    name={current.name}
                    callName={calledBy(current.name, current.callName)}
                    messages={open.messages}
                    emails={emails}
                    headingId={headingId}
                    next={next && { name: next.name, go: () => show(next.memberId, true) }}
                    unsent={unsent[open.memberId]}
                    onUnsent={(problem) => setUnsent((all) => ({ ...all, [open.memberId]: problem }))}
                    onStart={() => {
                      setUnsent((all) => ({ ...all, [open.memberId]: null }));
                      // Once answered it is no longer the first that waits, so from here on it is the chosen one.
                      if (chosen === null) go(open.memberId, false);
                    }}
                    onSettled={() => startTransition(() => settled(open.memberId))}
                  />
                ) : (
                  <p className="type-body border-t border-abyss/14 pt-5 text-fathom transition-opacity delay-300 duration-200 motion-reduce:transition-none starting:opacity-0">
                    Opening the conversation
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="type-body pt-1.5 text-fathom max-xl:hidden">
              Open a conversation to read it again.
            </p>
          )}
        </Desk>
      )}
    </>
  );
}
