import { SourceMarks } from "@/components/site/SourceMarks";
import type { Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { SOURCES_PATH, questionByText } from "./lookup";

/**
 * The question a visitor tends to ask at this point on the path, answered
 * where they ask it. The answer is membership.ts's own, word for word, found
 * by the question's exact wording; if that question has been reworded there,
 * nothing is shown rather than a stale answer.
 */
export function PartQuestion({
  question,
  sources,
  className,
}: {
  /** The exact `q` of a question in membership.ts. */
  question: string;
  /** The page's numbered source list, for any citation in the answer. */
  sources: Source[];
  className?: string;
}) {
  const item = questionByText(question);
  if (!item) return null;

  return (
    <div
      className={cn(
        "glass grid gap-x-10 gap-y-4 rounded-[1.25rem] p-7 sm:p-10 lg:grid-cols-12 lg:p-12",
        className,
      )}
    >
      <h3 className="font-serif text-[1.375rem] leading-[1.3] text-abyss sm:text-[1.5rem] lg:col-span-4">
        {item.q}
      </h3>
      <p className="type-body max-w-[40rem] text-abyss/90 lg:col-span-7 lg:col-start-6">
        {item.a}
        {item.sourceIds ? (
          <SourceMarks ids={item.sourceIds} sources={sources} basePath={SOURCES_PATH} />
        ) : null}
      </p>
    </div>
  );
}
