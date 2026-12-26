"use client";

import { useRef } from "react";
import type { SessionInfo } from "@/lib/account/model";
import { ProblemMessage, useAction, usePortalActions } from "../actions";
import { ActionButton, moveFocus, StatusMessage, useNotice } from "../controls";
import { Light } from "../Light";
import { useWhen } from "./words";

export function Sessions({ sessions }: { sessions: SessionInfo[] }) {
  const { endOtherSessions } = usePortalActions();
  const { notice, announce, clear } = useNotice();
  const list = useRef<HTMLUListElement>(null);
  const { run, pending, problem } = useAction(endOtherSessions, ({ ended }, from) => {
    announce(ended === 1 ? "Signed out in one other place" : `Signed out in ${ended} other places`);
    // The button goes with the last of them, so focus moves to what stays.
    moveFocus(list.current, { from });
  });
  const when = useWhen();
  const here = sessions.filter((session) => session.current);
  const others = sessions.filter((session) => !session.current);

  return (
    <>
      <ul ref={list} tabIndex={-1} aria-label="Where you are signed in" className="outline-none">
        {[...here, ...others].map((session) => (
          <li
            key={session.id}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-t border-abyss/12 py-3.5 first:border-t-0 first:pt-0"
          >
            <Light lit={session.current} className="mt-[0.4rem]" />
            <div className="min-w-0">
              <p className="wrap-anywhere">{session.agent}</p>
              <p className="type-small text-fathom">
                {session.current
                  ? `This browser, signed in ${when(session.createdAt)}`
                  : `Last used ${when(session.lastSeenAt)}`}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        {others.length > 0 ? (
          <ActionButton
            variant="quiet"
            busy={pending && !notice}
            busyLabel="Signing out"
            onClick={() => {
              clear();
              run();
            }}
          >
            Sign out everywhere else
          </ActionButton>
        ) : notice ? null : (
          <p className="type-small text-fathom">You are signed in nowhere else.</p>
        )}
        <StatusMessage notice={notice} />
      </div>
      <ProblemMessage problem={problem} className="mt-3" />
    </>
  );
}
