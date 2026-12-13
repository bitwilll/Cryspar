import { SourceMarks } from "@/components/site/SourceMarks";
import type { QA, Source } from "@/content/types";
import { cn } from "@/lib/cn";

/** A question, and the ids of the sources its answer rests on, if any. */
type FaqItem = QA & { sourceIds?: string[] };

/**
 * Questions as native disclosure rows: keyboard and screen-reader friendly
 * with no script. Given the page's numbered source list, each answer ends
 * with the marks of its own sources, pointing to that list on `basePath`.
 * Without `sources`, answers show no marks.
 */
export function Faq({
  items,
  sources,
  basePath,
  className,
}: {
  items: FaqItem[];
  /** The page's numbered source list. */
  sources?: Source[];
  /** The page that holds that list. */
  basePath?: string;
  className?: string;
}) {
  return (
    <div className={cn("border-b border-abyss/14", className)}>
      {items.map((item) => (
        <details key={item.q} className="group border-t border-abyss/14">
          <summary className="flex list-none items-start justify-between gap-6 py-6 text-abyss">
            <span className="font-serif text-[1.3125rem] leading-[1.3] sm:text-[1.4375rem]">
              {item.q}
            </span>
            <span className="disclosure-mark mt-2.5 text-tide" aria-hidden="true" />
          </summary>
          <p className="type-body max-w-[44rem] pr-10 pb-8 text-fathom">
            {item.a}
            {sources && item.sourceIds ? (
              <SourceMarks ids={item.sourceIds} sources={sources} basePath={basePath} />
            ) : null}
          </p>
        </details>
      ))}
    </div>
  );
}
