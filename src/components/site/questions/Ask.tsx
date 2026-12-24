"use client";

import {
  createContext,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { SeaScene } from "@/components/art/sea/SeaScene";
import type { SeaPoint } from "@/components/art/sea/LiveSea";
import { Container } from "@/components/ui";
import { cn } from "@/lib/cn";
import styles from "./Ask.module.css";
import { pointedTo } from "./OpenOnTarget";
import { find, type Entry, type Found, telling, words } from "./search";
import { TopicNav, type NavTopic } from "./TopicNav";

/** What the field has found, or null while nothing has been typed. */
const Asked = createContext<Found | null>(null);
export const useAsked = () => use(Asked);

/** Every question on the page, read from the page itself. */
function read(root: HTMLElement): Entry[] {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-question]"), (row) => ({
    id: row.id,
    asked: words(`${row.querySelector("[data-asked]")?.textContent} ${row.dataset.words ?? ""}`),
    answer: words(row.textContent ?? ""),
  }));
}

/** The name of the wash: the stylesheet gives it one of its own, as it does a class. */
const WASH = styles.asked;

/** Washes the words that were typed with light, in every question on show. A nicety: not every browser can. */
function light(root: HTMLElement, found: Found | null, text: string) {
  if (typeof Highlight === "undefined" || !CSS.highlights) return;
  const typed = found ? telling(text) : [];
  const ranges: Range[] = [];
  for (const id of typed.length && found ? found.ids : []) {
    const row = root.querySelector(`#${CSS.escape(id)}`);
    if (!row) continue;
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      for (const { 0: word, index } of node.data.matchAll(/[\p{L}\p{N}]+/gu)) {
        const [plain = ""] = words(word);
        if (!typed.some((one) => plain.startsWith(one))) continue;
        const range = new Range();
        range.setStart(node, index);
        range.setEnd(node, index + word.length);
        ranges.push(range);
      }
    }
  }
  if (ranges.length) CSS.highlights.set(WASH, new Highlight(...ranges));
  else CSS.highlights.delete(WASH);
}

/**
 * The whole of /questions above its sources: the title in the sky, a field
 * lying on the water, and under it every question. Typing hides the questions
 * that do not match, and a ring crosses the water each time the answer
 * changes. The questions themselves are the page's, rendered on the server
 * and passed in: without scripts they are all there, and there is no field.
 */
export function Ask({
  intro,
  field: copy,
  topics,
  count,
  none,
  children,
}: {
  intro: { title: string; lede: string };
  field: { label: string; placeholder: string };
  topics: NavTopic[];
  count: number;
  /** Shown when no question matches. */
  none: ReactNode;
  children: ReactNode;
}) {
  const fieldId = useId();
  const page = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const entries = useRef<Entry[] | null>(null);
  /** The one row the field has opened by itself. */
  const opened = useRef<HTMLDetailsElement | null>(null);
  /** Where the page goes once the list has changed. */
  const next = useRef<HTMLElement | null>(null);
  /** The address already followed, so coming back to the page keeps what was typed. */
  const followed = useRef("");

  const [asked, setAsked] = useState<Found | null>(null);
  const [focused, setFocused] = useState(false);
  const [ring, setRing] = useState<{ count: number; from?: SeaPoint }>({ count: 0 });

  /** One ring from under the field, if it still lies on the water. */
  function answer() {
    const water = page.current?.querySelector(".sea-water")?.getBoundingClientRect();
    const field = input.current?.getBoundingClientRect();
    if (!water || !field) return;
    const x = (field.left + field.width / 2 - water.left) / water.width;
    const depth = (field.top + field.height / 2 - water.top) / water.height;
    if (depth < 1) setRing(({ count }) => ({ count: count + 1, from: { x, depth } }));
  }

  function ask(text: string) {
    const root = list.current;
    if (!root) return;
    entries.current ??= read(root);
    const found = find(entries.current, text);
    const changed = found?.ids.size !== asked?.ids.size || [...(found?.ids ?? [])].some((id) => !asked?.ids.has(id));

    setAsked(found);
    light(root, found, text);

    // A single answer needs no second press. What was opened here is closed again.
    const [only] = found?.ids.size === 1 ? found.ids : [];
    const row = only ? root.querySelector<HTMLDetailsElement>(`details#${CSS.escape(only)}`) : null;
    if (opened.current && opened.current !== row) {
      opened.current.open = false;
      opened.current = null;
    }
    if (row && !row.open) {
      row.open = true;
      opened.current = row;
    }

    if (changed) {
      answer();
      // The first answer comes up to stand right under the field.
      if (found) next.current = root;
    }
  }

  useLayoutEffect(() => {
    next.current?.scrollIntoView();
    next.current = null;
  }, [asked]);

  function clear() {
    if (input.current) input.current.value = "";
    ask("");
  }

  useEffect(() => {
    /** A link to one question shows it, whatever was typed before. True when the address names one. */
    const follow = () => {
      const { hash } = window.location;
      if (hash === followed.current) return false;
      followed.current = hash;
      const target = pointedTo(hash);
      if (!target || !list.current?.contains(target)) return false;
      if (target.closest("[hidden]")) {
        next.current = target;
        clear();
      }
      return true;
    };
    const led = follow();
    // Typed before the page could listen, or kept by the browser through a reload.
    if (input.current?.value && !asked) {
      if (led) input.current.value = "";
      else ask(input.current.value);
    }
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
    // Once each time the page is shown: all of it reads what is there at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    // To the first answer: also puts the keyboard of a phone away.
    list.current
      ?.querySelector<HTMLElement>(":is(details, section):not([hidden]) > summary, [data-question]:not([hidden]) a")
      ?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !input.current?.value) return;
    event.preventDefault();
    clear();
  }

  const shown = asked ? asked.ids.size : count;

  return (
    <Asked value={asked}>
      <div ref={page} className={styles.page}>
        <header className="relative isolate">
          <SeaScene
            className="absolute inset-0"
            sunX={0.86}
            sunLift={0.36}
            warmth={0.3}
            pulse={ring.count}
            pulseAt={ring.from}
          />
          <Container className={cn("relative", styles.words)}>
            <h1 className="type-h1 text-abyss">{intro.title}</h1>
            <p className="type-lede mt-6 max-w-[36rem] text-abyss/90">{intro.lede}</p>
            <label htmlFor={fieldId} className={cn("type-lede mt-10 inline-block text-abyss", styles.live)}>
              {copy.label}
            </label>
          </Container>
        </header>

        <div className={cn("relative z-30", styles.live, styles.float, (focused || asked) && styles.held)}>
          <Container>
            <form
              role="search"
              // Sent before the page can listen, it goes nowhere: the words never reach the address.
              method="dialog"
              onSubmit={onSubmit}
              className={cn(
                "flex h-16 max-w-[46rem] items-center gap-4 rounded-full pr-3 pl-7 sm:h-[4.75rem] sm:pr-4 sm:pl-9",
                styles.glass,
              )}
            >
              <input
                ref={input}
                id={fieldId}
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder={copy.placeholder}
                aria-describedby={`${fieldId}-count`}
                onChange={(event) => ask(event.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={onKeyDown}
                className="h-full min-w-0 flex-1 bg-transparent font-serif text-[1.25rem] font-light text-abyss outline-none placeholder:text-fathom sm:text-[1.625rem]"
              />
              <p
                id={`${fieldId}-count`}
                role="status"
                className={cn("type-small tabular flex-none text-fathom", !asked && "sm:mr-5")}
              >
                {asked ? (
                  <>
                    {shown} <span className="sr-only">{shown === 1 ? "question matches," : "questions match,"}</span> of {count}
                  </>
                ) : (
                  <span className="max-sm:sr-only">{count} questions</span>
                )}
              </p>
              {asked ? (
                <button
                  type="button"
                  onClick={() => {
                    clear();
                    input.current?.focus();
                  }}
                  className="h-11 flex-none rounded-full px-4 font-medium text-abyss transition-colors hover:bg-abyss/6"
                >
                  Clear
                </button>
              ) : null}
            </form>
          </Container>
        </div>

        <Container className="pt-8 pb-8 sm:pt-16 lg:pt-20">
          <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
            <TopicNav topics={topics} className={cn("lg:col-span-3", asked && "max-lg:hidden")} />
            <div ref={list} className={cn("lg:col-span-8 lg:col-start-5", styles.list, asked && styles.found)}>
              {asked && !asked.exact && shown > 0 ? (
                <p className="type-lede mb-10 text-fathom">
                  No question holds every word. {shown === 1 ? "This one comes" : "These come"} closest.
                </p>
              ) : null}
              {asked && shown === 0 ? none : null}
              {children}
            </div>
          </div>
        </Container>
      </div>
    </Asked>
  );
}

/** Shows its children while one of `ids` is among what was found. */
export function WhenAsked({
  ids,
  as: Tag = "section",
  children,
  ...rest
}: {
  ids: ReadonlyArray<string>;
  as?: "section" | "details";
  children: ReactNode;
  id: string;
  className?: string;
  "aria-labelledby"?: string;
  "data-question"?: "";
  "data-words"?: string;
}) {
  const asked = useAsked();
  return (
    <Tag hidden={asked ? !ids.some((id) => asked.ids.has(id)) : false} {...rest}>
      {children}
    </Tag>
  );
}
