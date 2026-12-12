import type { ReactNode } from "react";
import { SourceMarks } from "@/components/site/SourceMarks";
import { TextLink } from "@/components/ui";
import type { HopeLink, HopeMoment } from "@/content/types";
import { cn } from "@/lib/cn";
import { homeSources } from "./sources";

/*
 * Shared pieces of the home sections that make the case for hope. Their words
 * come from hope.ts, which /hope renders too, so the two pages never disagree.
 * Callers set the outer spacing: these pieces set none of their own.
 */

/**
 * Citation marks on the home page, wherever their source is kept. They are
 * numbered from the page's own source list and jump to it, at the foot of the
 * page, so a number means the same source in every section.
 */
export function HomeMarks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={homeSources} basePath="" />;
}

/**
 * The line that closes a section: one sentence that says what the evidence
 * above it is. Same contrast as the text around it.
 */
export function CloseLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "max-w-[34rem] font-serif text-[1.375rem] leading-snug font-light text-abyss",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** The links that end a section, in a row that wraps. */
export function SectionLinks({ links, className }: { links: HopeLink[]; className?: string }) {
  return (
    <p className={cn("type-body flex flex-wrap gap-x-8 gap-y-3", className)}>
      {links.map((link) => (
        <TextLink key={link.href} href={link.href} className="font-medium">
          {link.label}
        </TextLink>
      ))}
    </p>
  );
}

/** "2009, 2017 and 2023". */
export function listYears(years: Array<number | string>): string {
  if (years.length < 2) return years.join("");
  return `${years.slice(0, -1).join(", ")} and ${years[years.length - 1]}`;
}

const momentColumns = {
  4: "sm:grid-cols-2 lg:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-6",
} as const;

/**
 * Dated moments, oldest first. On phones they stand on a rail down the left
 * edge, each year ticked onto it. From `sm` up they sit in columns under one
 * hairline, read left to right like the line drawn above them. The years are
 * the markers: this is a true sequence, so nothing is numbered.
 */
export function DatedMoments({
  moments,
  columns,
  className,
}: {
  moments: HopeMoment[];
  /** How many columns on wide screens: one per moment. */
  columns: keyof typeof momentColumns;
  className?: string;
}) {
  const ordered = [...moments].sort((a, b) => a.year - b.year);

  return (
    <ol
      className={cn(
        "grid gap-y-9 border-l border-abyss/14 pl-5",
        "sm:gap-x-8 sm:gap-y-10 sm:border-t sm:border-l-0 sm:pt-8 sm:pl-0",
        momentColumns[columns],
        className,
      )}
    >
      {ordered.map((moment) => {
        const year = moment.yearLabel ?? String(moment.year);
        return (
          <li key={moment.id} className="relative">
            {/* The tick that sets this year on the rail. Phones only. */}
            <span
              aria-hidden="true"
              className="absolute top-3.5 -left-5 h-px w-2.5 bg-abyss/40 sm:hidden"
            />
            <p
              aria-hidden="true"
              className="type-figure text-[1.75rem] leading-none text-abyss lg:text-[2rem]"
            >
              {year}
            </p>
            <h3 className="type-h4 mt-3 text-abyss">
              <span className="sr-only">{year}: </span>
              {moment.title}
            </h3>
            <p className="type-small mt-2 text-fathom">
              {moment.body}
              <HomeMarks ids={moment.sourceIds} />
            </p>
            {moment.scope ? <p className="type-label mt-2.5 text-fathom">{moment.scope}</p> : null}
          </li>
        );
      })}
    </ol>
  );
}
