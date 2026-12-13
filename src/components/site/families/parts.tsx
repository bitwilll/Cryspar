import { SourceMarks } from "@/components/site/SourceMarks";
import { TextLink } from "@/components/ui";
import { families } from "@/content";
import type { FamilyAnswer, FamilyLink } from "@/content/types";
import { cn } from "@/lib/cn";

/*
 * Shared pieces of /families, "For families". The sections themselves are in
 * this folder, one file each; the page puts them in order. Callers set the
 * outer spacing: these pieces set none of their own.
 */

/** The id of a section's heading, made from the section's anchor. */
export function titleId(anchor: string): string {
  return `${anchor}-title`;
}

/** Citation marks, numbered by families.sources, that jump to the list at the foot of the page. */
export function FamilyMarks({ ids }: { ids?: string[] }) {
  if (!ids || ids.length === 0) return null;
  return <SourceMarks ids={ids} sources={families.sources} basePath="/families" />;
}

/** The one link that ends a section: its next step, saying exactly where it goes. */
export function NextLink({ link, className }: { link: FamilyLink; className?: string }) {
  return (
    <p className={cn("type-body", className)}>
      <TextLink href={link.href} className="font-medium">
        {link.label}
      </TextLink>
    </p>
  );
}

/** The links that end a section, side by side, each saying exactly where it goes. */
export function LinkRow({ links, className }: { links: FamilyLink[]; className?: string }) {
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

/**
 * A question a family asks, answered where they would ask it, in the words of
 * the membership or legacy FAQ (see `FamilyAnswer`). Set as the site sets a
 * question answered in place: a glass panel, the question as its heading.
 * `wide` puts the question beside the answer on large screens, for a panel
 * that spans the page; otherwise the answer sits under it.
 */
export function AnswerPanel({
  answer,
  wide = false,
  className,
}: {
  answer: FamilyAnswer;
  wide?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass grid gap-x-10 gap-y-4 rounded-[1.25rem] p-7 sm:p-10",
        wide && "lg:grid-cols-12 lg:p-12",
        className,
      )}
    >
      <h3
        className={cn(
          "font-serif text-[1.375rem] leading-[1.3] text-balance text-abyss sm:text-[1.5rem]",
          wide && "lg:col-span-4",
        )}
      >
        {answer.q}
      </h3>
      <p
        className={cn(
          "type-body max-w-[40rem] text-abyss/90",
          wide && "lg:col-span-7 lg:col-start-6",
        )}
      >
        {answer.a}
        <FamilyMarks ids={answer.sourceIds} />
      </p>
    </div>
  );
}
