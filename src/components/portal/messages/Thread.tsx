"use client";

import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { LIMITS, type Message } from "@/lib/account/model";
import { keep as keepWords, readKept } from "@/lib/account/kept";
import { cn } from "@/lib/cn";
import { characters } from "@/lib/format";
import { paragraph } from "@/lib/input";
import { useLive } from "@/lib/live";
import { newest } from "@/lib/newest";
import { type Problem, ProblemMessage } from "../actions";
import { ActionButton, StatusMessage, useNotice, useOnHide } from "../controls";
import { clockTime, dayName, isoDay, useTimeZone, useToday } from "./when";

type Side = "member" | "team";

/** How many letters are open when none is new. */
const LATEST = 4;

/* The words, in the thread and in the box: what is typed looks like what will stand there. */
const words =
  "font-serif text-[1.1875rem] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere] @2xl:text-[1.25rem]";

/* Each side keeps its own column: theirs from the left edge, one's own set in from it. */
const theirs = "max-w-[34rem]";
const ours = "ml-8 @xl:ml-20 @3xl:ml-auto @3xl:w-full @3xl:max-w-[34rem]";

/* A row for each day and one for the box. What it is about stands in the margin when there is one. */
const row = "border-t border-abyss/12 pt-5 @3xl:grid @3xl:pt-7";

function unreadBy(side: Side, messages: Message[]): Message[] {
  return messages.filter((message) => message.from !== side && !message.readAt);
}

/** What a visit opens with: from which letter on, and which is the first new one. */
function opening(messages: Message[], side: Side): { from: string | null; fresh: string | null } {
  const fresh = unreadBy(side, messages)[0]?.id ?? null;
  // A new letter comes with the one before it, which it most likely answers.
  const start = fresh
    ? messages.findIndex(({ id }) => id === fresh) - 1
    : messages.length - LATEST;
  // Folding away one or two helps nobody.
  return { from: start < 3 ? null : messages[start].id, fresh };
}

function byDay(messages: Message[], timeZone: string): Array<{ day: string; letters: Message[] }> {
  const days: Array<{ day: string; letters: Message[] }> = [];
  for (const message of messages) {
    const day = isoDay(message.sentAt, timeZone);
    const last = days.at(-1);
    if (last?.day === day) last.letters.push(message);
    else days.push({ day, letters: [message] });
  }
  return days;
}

const never = () => () => {};

/** How many of their last letters are looked at for words that were sent. */
const LATELY = 5;

/**
 * What is in the box. With `keep` it also stays in this tab until it is sent,
 * so a reload or signing in again does not cost anyone their words. Words that
 * stand in one of their `last` letters were sent, even if nobody was here to
 * see it. Not only in the very last: another device can have written since.
 */
function useWords(
  draft: string,
  keep: string | undefined,
  last: string[],
): [string, (text: string) => void] {
  const stored = useSyncExternalStore(
    never,
    () => (keep ? readKept(keep) : ""),
    () => "",
  );
  const kept = last.includes(paragraph(stored, LIMITS.message)) ? "" : stored;
  const [typed, setTyped] = useState<string | null>(null);

  useEffect(() => {
    // What the box began with is no letter yet. Kept, it would stand there for the next document too.
    if (keep && typed !== null) keepWords(keep, typed.trim() === draft.trim() ? "" : typed);
  }, [keep, typed, draft]);

  // An empty box begins anew on the next visit: they may come from the same document once more.
  useOnHide(() => setTyped((words) => words || null));

  return [typed ?? (kept || draft), setTyped];
}

/**
 * The correspondence between a member and Cryspar's team, and the box to write
 * in. Both portals show it; `side` says whose screen this is, so that a
 * person's own words always stand on the same side.
 *
 * It is set like letters: the words first, signed at the end, the days in the
 * margin. Only the latest are open when there are many.
 */
export function Thread({
  messages,
  side,
  label,
  hint,
  onSend,
  sending,
  sent,
  problem,
  member = "The member",
  empty,
  draft = "",
  keep,
  onSeen,
}: {
  /** Oldest first. */
  messages: Message[];
  side: Side;
  /** The label of the box, e.g. "Write to Cryspar". */
  label: string;
  /** A line under the label. */
  hint?: string;
  onSend: (body: string) => void;
  sending: boolean;
  /** How many have gone out from here. Each one empties the box. */
  sent: number;
  problem: Problem | null;
  /** On the team's side: the name under what the member wrote. */
  member?: string;
  /** What stands here before the first letter. */
  empty?: ReactNode;
  /** Words to begin with. The box takes the focus when there are any. */
  draft?: string;
  /** Keeps words that were not sent while this tab is open, under this name: one for each conversation. */
  keep?: string;
  /** Called with the last new letter when it has been on screen to its end. */
  onSeen?: (upTo: string) => void;
}) {
  const timeZone = useTimeZone();
  const today = useToday(timeZone);
  const id = useId();
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const firstRef = useRef<HTMLLIElement>(null);
  const endRef = useRef<HTMLParagraphElement>(null);

  /* What is open, and what is new. "New" stays for the visit, also once it is marked as read. */

  const [visit, setVisit] = useState(() => opening(messages, side));
  const unread = unreadBy(side, messages);
  if (unread.length > 0 && unread[0].id !== visit.fresh) {
    setVisit({ ...visit, fresh: unread[0].id });
  }
  const start = Math.max(0, messages.findIndex((message) => message.id === visit.from));
  const days = byDay(messages.slice(start), timeZone);

  function openAll() {
    flushSync(() => setVisit({ ...visit, from: null }));
    firstRef.current?.focus();
  }

  const lastUnread = unread.at(-1)?.id;
  const seen = useEffectEvent((upTo: string) => onSeen?.(upTo));
  useEffect(() => {
    const end = endRef.current;
    if (!lastUnread || !end) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver((entries) => {
      clearTimeout(timer);
      if (newest(entries).isIntersecting) timer = setTimeout(() => seen(lastUnread), 1000);
    });
    observer.observe(end);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [lastUnread]);

  /* The box. It empties when the letter has gone out and stands in the thread, and not before. */

  const written = messages.filter((message) => message.from === side).map(({ body }) => body);
  const [text, setText] = useWords(draft, keep, written.slice(-LATELY));
  const [refusal, setRefusal] = useState<Problem | null>(null);
  const [emptied, setEmptied] = useState(sent);
  const { notice, announce, clear } = useNotice();
  const live = useLive();
  const left = LIMITS.message - text.trim().length;
  const shown = refusal ?? problem;

  // A new letter in the thread is no sign of it: one sent again, because no answer came, may stand there already.
  if (sent !== emptied && !sending) {
    setEmptied(sent);
    setText("");
    announce("Sent");
  }

  useOnHide(() => {
    setVisit(opening(messages, side));
    setRefusal(null);
  });

  function refuse(error: string) {
    flushSync(() => setRefusal({ error }));
    // The page has moved to the reason, which stands right under the box.
    boxRef.current?.focus({ preventScroll: true });
  }

  function send(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    clear();
    if (!text.trim()) return refuse("Write something first.");
    if (left < 0) {
      return refuse(
        `This is ${characters(-left)} longer than one message can be. Shorten it, or send it as two.`,
      );
    }
    setRefusal(null);
    onSend(text.trim());
  }

  return (
    <div className="@container">
      {messages.length === 0 && empty ? <div className={cn(row, "pb-7")}>{empty}</div> : null}
      {start > 0 ? (
        <p className="type-small flex flex-wrap items-center gap-x-4 border-t border-abyss/12 py-2 text-fathom">
          {start} earlier messages
          <button type="button" onClick={openAll} className="link min-h-11 font-medium text-abyss">
            Read from the beginning
          </button>
        </p>
      ) : null}

      {days.map(({ day, letters }, dayIndex) => (
        <div
          key={day}
          className={cn(row, "pb-10 @3xl:grid-cols-[10.5rem_minmax(0,1fr)] @3xl:gap-x-6 @3xl:pb-12")}
        >
          <p id={`${id}-${day}`} className="type-h4 mb-6 self-start text-balance @3xl:sticky @3xl:top-8">
            {dayName(day, today)}
          </p>
          <ol aria-labelledby={`${id}-${day}`} className="grid gap-9">
            {letters.map((message, index) => {
              const own = message.from === side;
              const first = dayIndex === 0 && index === 0;
              const author =
                message.from === "member" ? (own ? "You" : member) : message.author || "Cryspar";
              return (
                <li
                  key={message.id}
                  ref={first ? firstRef : undefined}
                  tabIndex={first ? -1 : undefined}
                  className={cn("flex flex-col outline-none", own ? ours : theirs)}
                >
                  {message.id === visit.fresh ? (
                    <p className="type-label mb-2 flex items-center gap-1.5 text-tide-deep">
                      <span
                        aria-hidden="true"
                        className="-ml-1 size-6 rounded-full bg-[radial-gradient(closest-side,#fff_24%,var(--color-dawn)_46%,transparent)]"
                      />
                      New
                    </p>
                  ) : null}
                  {/* The signature is read first and seen last. */}
                  <p
                    ref={message.id === lastUnread ? endRef : undefined}
                    className="type-label order-last mt-3 text-fathom"
                  >
                    <span className="mr-1 text-abyss">{author}</span>{" "}
                    <time
                      dateTime={message.sentAt}
                      className={cn(
                        "font-normal transition-opacity duration-200 motion-reduce:transition-none",
                        !today && "opacity-0",
                      )}
                    >
                      {clockTime(message.sentAt, timeZone)}
                    </time>
                  </p>
                  <p className={cn(words, "text-pretty", own ? "text-fathom" : "text-abyss")}>{message.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      ))}

      <form
        method="dialog"
        id="write"
        onSubmit={send}
        className={cn(row, "scroll-mt-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] @3xl:gap-x-8")}
      >
        <div className="mb-4">
          <label htmlFor={`${id}-box`} className="type-h4 block">
            {label}
          </label>
          {hint ? (
            <p id={`${id}-hint`} className="type-small mt-1 text-fathom @3xl:mt-2">
              {hint}
            </p>
          ) : null}
        </div>
        <div>
          {/* Under the box lie the same words, unseen, so it is always as tall as they are. */}
          <div
            data-text={text}
            className={cn(
              words,
              "grid *:[grid-area:1/1] after:invisible after:min-h-[9.5rem] after:px-5 after:py-4 after:content-[attr(data-text)_'_'] after:[grid-area:1/1]",
            )}
          >
            <textarea
              ref={boxRef}
              id={`${id}-box`}
              name="body"
              value={text}
              rows={1}
              // Words typed before the page is awake would be lost, so until then it can only be read.
              readOnly={sending || !live}
              autoFocus={draft !== ""}
              onFocus={({ currentTarget: box }) => {
                if (draft && box.value === draft) box.setSelectionRange(draft.length, draft.length);
              }}
              onChange={(event) => {
                setText(event.target.value);
                setRefusal(null);
                clear();
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }}
              aria-invalid={refusal ? true : undefined}
              aria-describedby={
                cn(shown && `${id}-problem`, left < 400 && `${id}-left`, hint && `${id}-hint`) || undefined
              }
              className="w-full resize-none overflow-hidden rounded-[1.25rem] bg-white/90 px-5 py-4 text-abyss shadow-lift ring-1 ring-abyss/55 ring-inset transition-shadow duration-200 hover:ring-abyss/80 aria-invalid:ring-2 aria-invalid:ring-rose-ink forced-colors:border"
            />
          </div>
          <ProblemMessage problem={shown} id={`${id}-problem`} className="mt-1.5" />
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ActionButton
              type="submit"
              variant={text.trim() ? "primary" : "quiet"}
              busy={sending}
              busyLabel="Sending"
              className="min-w-24"
            >
              Send
            </ActionButton>
            {left < 400 ? (
              <p
                id={`${id}-left`}
                className={cn("type-small tabular", left < 0 ? "text-rose-ink" : "text-fathom")}
              >
                {left < 0 ? `${characters(-left)} too long` : `${characters(left)} left`}
              </p>
            ) : (
              <p className="type-small text-fathom pointer-coarse:hidden">
                Ctrl or ⌘ with Enter sends too.
              </p>
            )}
            <StatusMessage notice={notice} />
          </div>
        </div>
      </form>
    </div>
  );
}
