import type { ReactNode } from "react";
import { Reveal } from "@/components/art/Reveal";
import { StillWater } from "@/components/art/StillWater";
import { ButtonLink, Container } from "@/components/ui";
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

/** The last thing on every page: an invitation, never a push. */
export function ClosingCall() {
  const { closing } = site;
  return (
    <section aria-labelledby="closing-title" className="pt-8 pb-10 sm:pt-12">
      <Container>
        <div className="relative overflow-hidden rounded-[1.75rem] bg-linear-to-b from-zenith/55 via-sky/50 to-white/70 px-7 py-14 ring-1 ring-white/80 ring-inset sm:px-12 sm:py-20 lg:px-16">
          <Reveal className="pointer-events-none absolute right-0 bottom-0 hidden w-[min(52%,34rem)] md:block">
            <StillWater />
          </Reveal>
          <div className="relative">
            <h2 id="closing-title" className="type-h2 max-w-[17ch] text-abyss">
              {closing.title}
            </h2>
            <p className="type-lede mt-6 max-w-[34rem] text-abyss/90">{closing.body}</p>
            <ButtonLink href="/consultation" className="mt-9">
              {closing.action}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** A plain statement of limits, set apart so it cannot be missed. */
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
