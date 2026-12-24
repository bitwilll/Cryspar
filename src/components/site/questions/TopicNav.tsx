"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useAsked } from "./Ask";

export type NavTopic = { anchor: string; title: string; ids: string[] };

/** The topic being read: the one that crosses the upper part of the screen. */
function useCurrent(topics: NavTopic[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const crossing = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) crossing.add(target.id);
          else crossing.delete(target.id);
        }
        // Where one topic ends and the next begins, it is the next that is being read.
        setCurrent(topics.findLast(({ anchor }) => crossing.has(anchor))?.anchor ?? null);
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    for (const { anchor } of topics) {
      const section = document.getElementById(anchor);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [topics]);

  return current;
}

/**
 * The topics, each with how many questions it holds, or how many match what
 * was typed. On wide screens it stays beside the questions and shows where
 * the reader is; on phones it is a few links above them.
 */
export function TopicNav({ topics, className }: { topics: NavTopic[]; className?: string }) {
  const asked = useAsked();
  const current = useCurrent(topics);

  return (
    <nav aria-label="Topics" className={className}>
      <ul className="flex flex-wrap gap-x-7 lg:sticky lg:top-[calc(var(--header-h)+7rem)] lg:block">
        {topics.map(({ anchor, title, ids }) => {
          const holds = asked ? ids.filter((id) => asked.ids.has(id)).length : ids.length;
          return (
            <li key={anchor} hidden={holds === 0}>
              <a
                href={`#${anchor}`}
                aria-current={current === anchor ? "true" : undefined}
                className={cn(
                  "group block min-h-11 py-2 font-serif text-[1.1875rem] leading-snug transition-colors lg:text-[1.3125rem] lg:text-balance",
                  current === anchor ? "text-abyss" : "text-fathom hover:text-abyss",
                )}
              >
                <span
                  className={cn(
                    "underline decoration-1 underline-offset-[0.28em] transition-colors",
                    current === anchor
                      ? "decoration-tide"
                      : "decoration-tide/30 group-hover:decoration-tide lg:decoration-transparent",
                  )}
                >
                  {title}
                </span>
                {/* A space that does not break: the number stays with the last word. */}
                {"\u00a0"}
                <span className="tabular ml-1 font-sans text-[0.9375rem] text-fathom" aria-hidden="true">
                  {holds}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
