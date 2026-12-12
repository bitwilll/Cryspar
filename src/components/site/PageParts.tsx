import type { ReactNode } from "react";
import { Morning } from "@/components/art/hope/Morning";
import { Reveal } from "@/components/art/Reveal";
import { ButtonLink, Container, TextLink } from "@/components/ui";
import { site } from "@/content";
import type { Source } from "@/content/types";

/**
 * The opening of an inner page: a title in the sky and one paragraph under it.
 * `art` is the page's opening drawing; it sits beside the text on wide
 * screens and under it on narrow ones.
 */
export function PageIntro({
  title,
  lede,
  art,
  children,
}: {
  title: string;
  lede: string;
  art?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="pt-[calc(var(--header-h)+4.5rem)] pb-4 sm:pt-[calc(var(--header-h)+6.5rem)]">
      <Container>
        <div className="grid items-end gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className={art ? "lg:col-span-7" : "lg:col-span-12"}>
            <h1 className="type-h1 max-w-[18ch] text-abyss">{title}</h1>
            <p className="type-lede mt-7 max-w-[40rem] text-abyss/90">{lede}</p>
            {children ? <div className="mt-9">{children}</div> : null}
          </div>
          {art ? (
            <div className="max-w-[22rem] sm:max-w-[26rem] lg:col-span-5 lg:w-full lg:max-w-none lg:justify-self-end lg:pb-2">
              {art}
            </div>
          ) : null}
        </div>
      </Container>
    </header>
  );
}

/**
 * The last thing on every page: an invitation, never a push. With no props it
 * shows the site’s closing. A page may give its own title, body and button
 * label, and a `secondary` text link set beside the consultation button.
 *
 * Every visit ends in the same morning, at every size: the closing drawing,
 * with a warm glow behind it (never behind the heading). Below `lg` the
 * drawing follows the words in the flow, set into the panel’s lower right
 * corner (on a phone it spans the panel); from `lg` up it sits in that corner
 * beside them. The words are stacked above it, so it never covers them.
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
        <div className="relative overflow-hidden rounded-[1.75rem] bg-linear-to-b from-zenith/55 via-sky/50 to-white/70 px-7 py-14 ring-1 ring-white/80 ring-inset sm:px-12 sm:py-20 lg:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-radial-[at_70%_95%] from-sunrise/30 via-dawn/20 to-transparent to-70% lg:bg-radial-[at_74%_78%]"
          />
          <div className="relative z-10">
            <h2 id="closing-title" className="type-h2 max-w-[17ch] text-abyss">
              {title}
            </h2>
            <p className="type-lede mt-6 max-w-[34rem] text-abyss/90">{body}</p>
            {secondary ? (
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <ButtonLink href="/consultation">{action}</ButtonLink>
                <TextLink href={secondary.href} className="font-medium">
                  {secondary.label}
                </TextLink>
              </div>
            ) : (
              <ButtonLink href="/consultation" className="mt-9">
                {action}
              </ButtonLink>
            )}
          </div>
          {/* Out to the panel’s edges below `lg`, so the drawing meets its right and bottom sides. */}
          <div className="pointer-events-none relative -mx-7 mt-10 -mb-14 sm:-mx-12 sm:-mb-20 lg:absolute lg:right-0 lg:bottom-0 lg:m-0 lg:w-[min(52%,34rem)]">
            <Reveal className="ml-auto max-w-[25rem] lg:max-w-none">
              <Morning />
            </Reveal>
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
    <ol className="space-y-5">
      {sources.map((source, index) => (
        <li
          key={source.id}
          id={`source-${source.id}`}
          className="type-small grid scroll-mt-28 grid-cols-[2rem_1fr] text-fathom target:text-abyss"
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
            . {source.venue}.
          </span>
        </li>
      ))}
    </ol>
  );
}
