import type { ReactNode } from "react";
import { SeaRise } from "@/components/art/sea/SeaRise";
import { ButtonLink, Container, TextLink } from "@/components/ui";
import { site } from "@/content";
import type { Source } from "@/content/types";

/**
 * The last thing on every page: an invitation, never a push. With no props it
 * shows the site’s closing. A page may give its own title, body and button
 * label, and a `secondary` text link set beside the consultation button.
 *
 * Every visit ends in the same morning: the water of the first screen, with
 * the sun risen and warmer over it. The panel's lower part is the sea, and the
 * words always end above it. From `lg` up the sun stands to the right of them;
 * below `lg` it has room of its own under them.
 */
export function ClosingCall({
  title = site.closing.title,
  body = site.closing.body,
  action = site.closing.action,
  secondary,
}: {
  title?: string;
  body?: string;
  action?: string;
  secondary?: { href: string; label: string };
}) {
  return (
    <section aria-labelledby="closing-title" className="pt-8 pb-10 sm:pt-12">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[1.75rem] px-7 max-[22rem]:px-4 pt-14 pb-[calc(var(--sea-h)+10rem)] [--sea-h:7rem] [--sun-move:5.5s] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-white/70 after:ring-inset sm:px-12 sm:pt-20 lg:px-16 lg:pb-[calc(var(--sea-h)+3.5rem)] lg:[--birds-x:5.5rem] lg:[--birds-y:9rem] xl:[--birds-x:-10rem] lg:[--sea-h:9rem]">
          <SeaRise className="absolute inset-0" sunX={0.76} sunLift={0.8} warmth={0.75} />
          <div className="relative">
            <h2 id="closing-title" className="type-h2 max-w-[17ch] whitespace-pre-line text-abyss">
              {title}
            </h2>
            <p className="type-lede mt-6 max-w-[34rem] text-abyss/90">{body}</p>
            {secondary ? (
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <ButtonLink href="/consultation">{action}</ButtonLink>
                <TextLink href={secondary.href} className="inline-flex min-h-11 items-center font-medium">
                  {secondary.label}
                </TextLink>
              </div>
            ) : (
              <ButtonLink href="/consultation" className="mt-9">
                {action}
              </ButtonLink>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

/**
 * A formal statement, set apart in the same type as the text around it. Only
 * for the terms beside the membership prices and a page’s own advice note (as
 * on /legacy). Not a general caution block: the experimental status appears
 * only where the house rules in src/content/types.ts allow.
 */
export function Disclosure({ children }: { children: ReactNode }) {
  return (
    <aside className="border-l-2 border-tide/60 pl-6">
      <p className="type-small max-w-[46rem] text-fathom">{children}</p>
    </aside>
  );
}

/** A numbered reference list. Numbers match the citation marks in the text. */
export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ol className="space-y-5 hyphens-none">
      {sources.map((source, index) => (
        <li
          key={source.id}
          id={`source-${source.id}`}
          className="type-small grid scroll-mt-28 grid-cols-[2rem_minmax(0,1fr)] text-fathom target:text-abyss"
        >
          <span className="tabular text-abyss">{index + 1}</span>
          <span>
            {source.authors} ({source.year}).{" "}
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-abyss"
            >
              {source.title}
            </a>
            {/[.?!…]$/.test(source.title) ? " " : ". "}
            {source.venue}.
          </span>
        </li>
      ))}
    </ol>
  );
}
