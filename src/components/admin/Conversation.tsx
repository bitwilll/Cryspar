"use client";

import { useRef, useState } from "react";
import { type Problem, ProblemMessage, useAction } from "@/components/portal/actions";
import { ActionButton, StatusMessage, useNotice } from "@/components/portal/controls";
import { Thread } from "@/components/portal/messages/Thread";
import type { Message } from "@/lib/account/model";
import { markMemberThreadRead, replyToMember } from "@/server/actions/admin";

/**
 * The conversation with one member and the box to answer in, at the desk and
 * in their file. Looking at it changes nothing: a member waits until someone
 * answers, or says that no answer is needed.
 *
 * Give it the member's id as its key, so that what is on its way stays with them.
 */
export function Conversation({
  memberId,
  name,
  callName,
  messages,
  emails,
  headingId,
  next,
  unsent = null,
  onStart,
  onUnsent,
  onSettled,
}: {
  memberId: string;
  name: string;
  callName: string;
  /** Oldest first. */
  messages: Message[];
  /** Whether an email tells the member that a reply is there. */
  emails: boolean;
  /** The heading this stands under. It takes the focus when the button that had it goes away. */
  headingId: string;
  /** Who waits after them, and the way there. */
  next?: { name: string; go: () => void };
  /** Why the last reply to them was not sent, when someone went away before that was known. */
  unsent?: Problem | null;
  /** Something is about to be sent. */
  onStart?: () => void;
  /** A reply was not sent. Whoever wrote it may be reading another conversation by now. */
  onUnsent?: (problem: Problem) => void;
  /** Someone said that no answer is needed. */
  onSettled?: () => void;
}) {
  const settleRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const { notice, announce, clear } = useNotice();
  const [sent, setSent] = useState(0);
  const send = useAction(replyToMember, () => setSent((count) => count + 1), onUnsent);
  const settle = useAction(markMemberThreadRead, () => {
    // The button goes now that there is nothing left to answer, and the focus must not go with it.
    if (document.activeElement === settleRef.current) {
      (nextRef.current ?? document.getElementById(headingId))?.focus();
    }
    onSettled?.();
    announce("Marked as answered");
  });
  const waiting = messages.some(({ from, readAt }) => from === "member" && !readAt);
  // What they write while someone answers has not been seen, so it goes on waiting.
  const seen = messages.at(-1)?.id;

  function start() {
    clear();
    onStart?.();
  }

  return (
    <>
      <Thread
        messages={messages}
        side="team"
        member={name}
        label={`Write to ${callName}`}
        hint={`They find it in their portal, signed with your name.${emails ? "" : " No email tells them."}`}
        keep={`admin-thread-${memberId}`}
        onSend={(body) => {
          start();
          send.run(memberId, body, seen);
        }}
        sending={send.pending}
        sent={sent}
        problem={send.problem ?? unsent}
        empty={<p className="type-body text-fathom">Nobody has written yet. You can begin.</p>}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 has-[button,p:not(:empty)]:mt-4">
        {waiting ? (
          <ActionButton
            ref={settleRef}
            variant="quiet"
            size="sm"
            className="min-h-11 lg:min-h-10"
            busy={settle.pending}
            busyLabel="Marking it"
            onClick={() => {
              start();
              if (seen) settle.run(memberId, seen);
            }}
          >
            No answer needed
          </ActionButton>
        ) : null}
        {next ? (
          <ActionButton
            ref={nextRef}
            variant="quiet"
            size="sm"
            className="min-h-11 max-w-full lg:min-h-10"
            busy={send.pending}
            onClick={next.go}
          >
            <span className="truncate">Next: {next.name}</span>
          </ActionButton>
        ) : null}
        <StatusMessage notice={notice} className="empty:min-h-0" />
      </div>
      <ProblemMessage problem={settle.problem} className="mt-3" />
    </>
  );
}
