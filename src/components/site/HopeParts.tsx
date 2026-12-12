import type { ReactNode } from "react";
import { SourceMarks } from "@/components/site/SourceMarks";
import { TextLink } from "@/components/ui";
import { hope } from "@/content";
import type { HopeLink, HopeMoment } from "@/content/types";
import { cn } from "@/lib/cn";

/*
 * Shared pieces of /hope, "Why hope is reasonable": the long-form case for
 * hope, built from the same module (src/content/hope.ts) as the home
 * sections, so the two never disagree. The sections themselves are in
 * ./hope/. Callers set the outer spacing: these pieces set none of their own.
 */

/** The id of a section's heading, made from the section's anchor. */
export function titleId(anchor: string): string {
  return `${anchor}-title`;
}

/** What a moment shows as its date: the year, or a label such as "2019 and 2022". */
export function yearOf(moment: HopeMoment): string {
  return moment.yearLabel ?? String(moment.year);
}

/**
 * Citation marks for the case for hope. They are numbered by hope.sources and
 * jump to the source list at the foot of /hope.
 */
export function HopeMarks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={hope.sources} basePath="/hope" />;
}

/**
 * The line that ends a section: one sentence that says what the evidence
 * above it is. Same contrast as the text around it, never smaller.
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

/** A short note on species, scale or kind of evidence, set under the result it qualifies. */
export function Scope({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("type-label text-fathom", className)}>{children}</p>;
}

/** The links that end a section, in a row that wraps. */
export function LinkRow({ links, className }: { links: HopeLink[]; className?: string }) {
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
