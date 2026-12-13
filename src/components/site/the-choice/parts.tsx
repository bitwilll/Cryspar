import type { ReactNode } from "react";
import { SourceMarks } from "@/components/site/SourceMarks";
import { TextLink } from "@/components/ui";
import { theChoice } from "@/content";
import type { ChoiceLink } from "@/content/types";
import { cn } from "@/lib/cn";

/*
 * Shared pieces of /the-choice, "Making the choice". The sections themselves
 * are in this folder; callers set the outer spacing, and these pieces set
 * none of their own.
 */

/** The id of a section's heading, made from the section's anchor. */
export function titleId(anchor: string): string {
  return `${anchor}-title`;
}

/** The anchor of the source list. Citation marks point to its entries, `#source-{id}`. */
export const SOURCES_ID = "sources";

/** Citation marks, numbered by this page's own source list, which sits at the foot of the page. */
export function ChoiceMarks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={theChoice.sources} basePath="" />;
}

/** The links that end a section, in a row that wraps. */
export function LinkRow({ links, className }: { links: ChoiceLink[]; className?: string }) {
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

/** A section's one memorable line, set large. Same contrast as the text around it. */
export function CloseLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "max-w-[34rem] font-serif text-[1.375rem] leading-snug font-light text-abyss sm:text-[1.5rem]",
        className,
      )}
    >
      {children}
    </p>
  );
}
