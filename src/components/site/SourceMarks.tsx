import Link from "next/link";
import { Fragment } from "react";
import type { Source } from "@/content/types";

/** Numbered citations that jump to the reference list of the page that holds the sources. */
export function SourceMarks({
  ids,
  sources,
  basePath = "/science",
}: {
  ids: string[];
  sources: Source[];
  /** The page whose reference list these marks point to. */
  basePath?: string;
}) {
  const marks = ids
    .map((id) => ({ id, number: sources.findIndex((source) => source.id === id) + 1 }))
    .filter((mark) => mark.number > 0);

  if (marks.length === 0) return null;

  return (
    <sup className="tabular ml-1 font-sans text-[0.6875rem] font-medium whitespace-nowrap">
      {marks.map((mark, index) => (
        <Fragment key={mark.id}>
          <Link
            href={`${basePath}#source-${mark.id}`}
            aria-label={`Source ${mark.number}`}
            className="rounded-sm px-0.5 underline decoration-current/40 underline-offset-2 hover:decoration-current"
          >
            {mark.number}
          </Link>
          {index < marks.length - 1 ? " " : null}
        </Fragment>
      ))}
    </sup>
  );
}
